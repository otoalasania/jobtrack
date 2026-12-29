import { LoginForm } from "./login-form";

export const metadata = {
  title: "Log in",
  description: "Log in to JobTrack to see your job applications, statuses and follow-ups.",
  alternates: { canonical: "/login" },
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { reset } = await searchParams;
  return <LoginForm passwordReset={reset === "1"} />;
}
