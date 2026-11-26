import type { Application } from "@/db/schema";
import type { ApplicationFormInput } from "@/lib/validations/application";
import { toDateInputValue } from "@/lib/format";

export const emptyFormValues: ApplicationFormInput = {
  company: "",
  role: "",
  url: "",
  status: "saved",
  salaryMin: "",
  salaryMax: "",
  location: "",
  source: "",
  notes: "",
  appliedAt: "",
  followUpAt: "",
};

// Inputs can't hold null, so missing values become empty strings.
export function toFormValues(application: Application): ApplicationFormInput {
  return {
    company: application.company,
    role: application.role,
    url: application.url ?? "",
    status: application.status,
    salaryMin: application.salaryMin ?? "",
    salaryMax: application.salaryMax ?? "",
    location: application.location ?? "",
    source: application.source ?? "",
    notes: application.notes ?? "",
    appliedAt: toDateInputValue(application.appliedAt),
    followUpAt: toDateInputValue(application.followUpAt),
  };
}
