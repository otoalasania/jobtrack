"use client";

import { useFormStatus } from "react-dom";
import { PlayIcon } from "lucide-react";
import { startDemo } from "@/actions/demo";
import { Button } from "@/components/ui/button";

function SubmitButton({ size }: { size?: "default" | "lg" }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" size={size} disabled={pending}>
      <PlayIcon /> {pending ? "Setting up your demo…" : "Try the demo"}
    </Button>
  );
}

export function DemoButton({ size = "lg" }: { size?: "default" | "lg" }) {
  return (
    <form action={startDemo}>
      <SubmitButton size={size} />
    </form>
  );
}
