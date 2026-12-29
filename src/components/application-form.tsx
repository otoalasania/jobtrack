"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronRightIcon } from "lucide-react";
import type { ApplicationActionResult } from "@/actions/applications";
import type { ExtractedApplication } from "@/lib/ai/extract-application";
import { emptyFormValues } from "@/lib/application-form-values";
import { todayInputValue } from "@/lib/format";
import {
  applicationSchema,
  type ApplicationFormInput,
  type ApplicationInput,
} from "@/lib/validations/application";
import { AutofillPanel } from "@/components/autofill-panel";
import { FormField } from "@/components/form-field";
import { StatusSelect } from "@/components/status-select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Shown as you type in Source; anything else can still be typed in.
const SOURCE_SUGGESTIONS = [
  "LinkedIn",
  "Indeed",
  "Glassdoor",
  "Company website",
  "Referral",
  "Recruiter",
  "Job fair",
];

// Fields hidden under "More details" until you need them.
const extraFields = ["location", "salaryMin", "salaryMax", "appliedAt", "followUpAt", "notes"] as const;

type ApplicationFormProps = {
  action: (input: unknown) => Promise<ApplicationActionResult>;
  defaultValues?: ApplicationFormInput;
  submitLabel?: string;
  showAutofill?: boolean;
  onSuccess?: () => void;
  onCancel?: () => void;
  // Extra buttons on the left of the footer, e.g. delete.
  footerStart?: React.ReactNode;
  // Shown under the fields, inside the scrolling area, e.g. the status history.
  afterFields?: React.ReactNode;
};

export function ApplicationForm({
  action,
  defaultValues = emptyFormValues,
  submitLabel = "Save",
  showAutofill = false,
  onSuccess,
  onCancel,
  footerStart,
  afterFields,
}: ApplicationFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showMore, setShowMore] = useState(() =>
    extraFields.some((field) => defaultValues[field] !== "" && defaultValues[field] != null),
  );

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormInput, unknown, ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues,
  });

  // An error in a hidden field would be invisible, so open the section.
  const extraHasError = extraFields.some((field) => errors[field]);
  const moreOpen = showMore || extraHasError;

  async function onSubmit(values: ApplicationInput) {
    setServerError(null);
    const result = await action(values);

    if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) {
          setError(field as keyof ApplicationFormInput, { message: messages[0] });
        }
      }
    }
    if (result.error) setServerError(result.error);
    if (result.ok) onSuccess?.();
  }

  function handleAutofill(data: ExtractedApplication) {
    // Only touch fields the AI actually found, so it never wipes what you typed.
    for (const [field, value] of Object.entries(data)) {
      if (value === null || value === "") continue;
      setValue(field as keyof ApplicationFormInput, value, { shouldDirty: true, shouldValidate: true });
      if ((extraFields as readonly string[]).includes(field)) setShowMore(true);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="grid flex-1 content-start gap-5 overflow-y-auto px-5 pb-6">
        {showAutofill && <AutofillPanel onFill={handleAutofill} />}

        <FormField
          id="company"
          label="Company"
          placeholder="e.g. Spotify"
          autoFocus={!showAutofill && !defaultValues.company}
          error={errors.company?.message}
          {...register("company")}
        />
        <FormField
          id="role"
          label="Role"
          placeholder="e.g. Frontend Developer"
          error={errors.role?.message}
          {...register("role")}
        />

        <div className="grid gap-2">
          <Label htmlFor="status">Status</Label>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <StatusSelect
                id="status"
                value={field.value ?? "saved"}
                onBlur={field.onBlur}
                onChange={(status) => {
                  field.onChange(status);
                  // Moving to "Applied" usually means today, so save a click.
                  if (status === "applied" && !getValues("appliedAt")) {
                    setValue("appliedAt", todayInputValue());
                  }
                }}
              />
            )}
          />
        </div>

        <FormField
          id="url"
          label="Job link"
          type="url"
          placeholder="https://"
          error={errors.url?.message}
          {...register("url")}
        />

        <FormField
          id="source"
          label="Source"
          placeholder="Where did you find it?"
          list="source-suggestions"
          error={errors.source?.message}
          {...register("source")}
        />
        <datalist id="source-suggestions">
          {SOURCE_SUGGESTIONS.map((source) => (
            <option key={source} value={source} />
          ))}
        </datalist>

        <div className="grid gap-5">
          <button
            type="button"
            onClick={() => setShowMore(!moreOpen)}
            aria-expanded={moreOpen}
            className="flex min-h-11 w-full flex-wrap items-center gap-x-2 border bg-secondary px-3 py-1.5 text-left text-sm font-bold text-secondary-foreground hover:bg-row-hover"
          >
            <ChevronRightIcon className={`size-4 transition-transform ${moreOpen ? "rotate-90" : ""}`} />
            More details
            <span className="font-normal">(location, salary, dates, notes)</span>
          </button>

          {/* Kept mounted when closed so the values stay registered with the form. */}
          <div hidden={!moreOpen} className="grid gap-5">
            <FormField
              id="location"
              label="Location"
              placeholder="Remote, Berlin…"
              error={errors.location?.message}
              {...register("location")}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                id="salaryMin"
                label="Min salary"
                type="number"
                inputMode="numeric"
                min={0}
                error={errors.salaryMin?.message}
                {...register("salaryMin")}
              />
              <FormField
                id="salaryMax"
                label="Max salary"
                type="number"
                inputMode="numeric"
                min={0}
                error={errors.salaryMax?.message}
                {...register("salaryMax")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                id="appliedAt"
                label="Applied on"
                type="date"
                error={errors.appliedAt?.message}
                {...register("appliedAt")}
              />
              <FormField
                id="followUpAt"
                label="Follow up on"
                type="date"
                error={errors.followUpAt?.message}
                {...register("followUpAt")}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                rows={4}
                placeholder="Recruiter name, interview prep, anything useful…"
                aria-invalid={!!errors.notes}
                {...register("notes")}
              />
              {errors.notes && <p className="text-sm text-destructive">{errors.notes.message}</p>}
            </div>
          </div>
        </div>

        {serverError && (
          <p role="alert" className="border border-destructive bg-card p-3 text-sm text-destructive">
            {serverError}
          </p>
        )}

        {afterFields}
      </div>

      <div className="flex items-center gap-2 border-t bg-secondary px-5 py-4">
        {footerStart}
        <div className="ml-auto flex gap-3">
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
