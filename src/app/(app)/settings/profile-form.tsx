"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authClient } from "@/lib/auth-client";
import { profileSchema, type ProfileInput } from "@/lib/validations/auth";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";

export function ProfileForm({ name }: { name: string }) {
  const router = useRouter();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileInput>({ resolver: zodResolver(profileSchema), defaultValues: { name } });

  async function onSubmit(values: ProfileInput) {
    setMessage(null);
    // Better Auth validates and saves it on the server for the signed-in user only.
    const { error } = await authClient.updateUser({ name: values.name });
    if (error) {
      setMessage({ ok: false, text: error.message ?? "Could not save your name." });
      return;
    }
    reset(values);
    setMessage({ ok: true, text: "Saved." });
    // The header shows your name, so fetch the page again.
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
      <FormField id="name" label="Name" autoComplete="name" error={errors.name?.message} {...register("name")} />
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? "Saving…" : "Save"}
        </Button>
        {message && (
          <p role="status" className={`text-sm ${message.ok ? "text-muted-foreground" : "text-destructive"}`}>
            {message.text}
          </p>
        )}
      </div>
    </form>
  );
}
