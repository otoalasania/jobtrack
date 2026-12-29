import { SignupForm } from "./signup-form";

export const metadata = {
  title: "Sign up",
  description: "Create a free JobTrack account. Import your spreadsheet and track every job application in one place.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return <SignupForm />;
}
