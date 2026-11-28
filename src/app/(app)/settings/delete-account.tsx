"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trash2Icon } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { deleteAccountSchema, type DeleteAccountInput } from "@/lib/validations/auth";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export function DeleteAccount() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DeleteAccountInput>({ resolver: zodResolver(deleteAccountSchema), defaultValues: { password: "" } });

  async function onSubmit(values: DeleteAccountInput) {
    setServerError(null);
    // The password proves it's really you, not someone at an unlocked laptop.
    const { error } = await authClient.deleteUser({ password: values.password });
    if (error) {
      if (error.code === "INVALID_PASSWORD") setError("password", { message: "Wrong password" });
      else setServerError(error.message ?? "Could not delete your account.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          reset();
          setServerError(null);
        }
      }}
    >
      <AlertDialogTrigger render={<Button variant="destructive" />}>
        <Trash2Icon /> Delete my account
      </AlertDialogTrigger>
      <AlertDialogContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete your account?</AlertDialogTitle>
            <AlertDialogDescription>
              All your applications and their history will be gone for good. Download your data first if you
              want to keep it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <FormField
            id="delete-password"
            label="Your password"
            type="password"
            autoComplete="current-password"
            autoFocus
            error={errors.password?.message}
            {...register("password")}
          />
          {serverError && (
            <p role="alert" className="text-sm text-destructive">
              {serverError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={isSubmitting}>
              Cancel
            </AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={isSubmitting}>
              {isSubmitting ? "Deleting…" : "Delete forever"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
