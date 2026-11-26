import { z } from "zod";
import { APPLICATION_STATUSES } from "@/lib/application-status";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalText = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const optionalSalary = z.preprocess(
  emptyToUndefined,
  z.coerce
    .number({ error: "Enter a number" })
    .int("Use whole numbers")
    .nonnegative("Must be 0 or more")
    .optional(),
);

const optionalDate = z.preprocess(
  emptyToUndefined,
  z.coerce.date({ error: "Enter a valid date" }).optional(),
);

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Company is required").max(200),
    role: z.string().trim().min(1, "Role is required").max(200),
    url: z.preprocess(emptyToUndefined, z.url("Enter a valid URL").optional()),
    status: z.enum(APPLICATION_STATUSES).default("saved"),
    salaryMin: optionalSalary,
    salaryMax: optionalSalary,
    location: optionalText(200),
    source: optionalText(100),
    notes: optionalText(5000),
    appliedAt: optionalDate,
    followUpAt: optionalDate,
  })
  .refine(
    (data) =>
      data.salaryMin === undefined ||
      data.salaryMax === undefined ||
      data.salaryMin <= data.salaryMax,
    { message: "Max salary must be at least min salary", path: ["salaryMax"] },
  );

export type ApplicationFormInput = z.input<typeof applicationSchema>;
export type ApplicationInput = z.output<typeof applicationSchema>;
