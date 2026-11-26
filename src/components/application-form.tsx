"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ApplicationActionResult } from "@/actions/applications";
import type { ExtractedApplication } from "@/lib/ai/extract-application";
import {
  APPLICATION_STATUSES,
  STATUS_LABELS,
} from "@/lib/application-status";
import {
  applicationSchema,
  type ApplicationFormInput,
  type ApplicationInput,
} from "@/lib/validations/application";
import { AutofillPanel } from "@/components/autofill-panel";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const statusItems = APPLICATION_STATUSES.map((value) => ({
  value,
  label: STATUS_LABELS[value],
}));

const emptyValues: ApplicationFormInput = {
  company: "",
  role: "",
  url: "",
  status: "saved",
  salaryMin: "",
  salaryMax: "",
  location: "",
  notes: "",
  appliedAt: "",
  followUpAt: "",
};

type ApplicationFormProps = {
  action: (input: unknown) => Promise<ApplicationActionResult>;
  defaultValues?: ApplicationFormInput;
  submitLabel?: string;
  showAutofill?: boolean;
};

export function ApplicationForm({
  action,
  defaultValues = emptyValues,
  submitLabel = "Save application",
  showAutofill = false,
}: ApplicationFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormInput, unknown, ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    defaultValues,
  });

  async function onSubmit(values: ApplicationInput) {
    setServerError(null);
    const result = await action(values);
    if (!result) return;

    if (result.fieldErrors) {
      for (const [field, messages] of Object.entries(result.fieldErrors)) {
        if (messages?.[0]) {
          setError(field as keyof ApplicationFormInput, { message: messages[0] });
        }
      }
    }
    if (result.error) setServerError(result.error);
  }

  function handleAutofill(data: ExtractedApplication) {
    // Only touch fields the AI actually found, so it never wipes what you typed.
    for (const [field, value] of Object.entries(data)) {
      if (value === null || value === "") continue;
      setValue(field as keyof ApplicationFormInput, value, { shouldDirty: true, shouldValidate: true });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      {showAutofill && <AutofillPanel onFill={handleAutofill} />}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField
          id="company"
          label="Company"
          error={errors.company?.message}
          {...register("company")}
        />
        <FormField
          id="role"
          label="Role"
          error={errors.role?.message}
          {...register("role")}
        />
      </div>

      <FormField
        id="url"
        label="Job posting URL"
        type="url"
        placeholder="https://"
        error={errors.url?.message}
        {...register("url")}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="status">Status</Label>
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <Select
                items={statusItems}
                value={field.value}
                onValueChange={(value) => value && field.onChange(value)}
              >
                <SelectTrigger id="status" className="w-full" onBlur={field.onBlur}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.status && (
            <p className="text-sm text-destructive">{errors.status.message}</p>
          )}
        </div>
        <FormField
          id="location"
          label="Location"
          placeholder="Remote, Berlin…"
          error={errors.location?.message}
          {...register("location")}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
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

      <div className="grid gap-5 sm:grid-cols-2">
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
          aria-invalid={!!errors.notes}
          {...register("notes")}
        />
        {errors.notes && (
          <p className="text-sm text-destructive">{errors.notes.message}</p>
        )}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
