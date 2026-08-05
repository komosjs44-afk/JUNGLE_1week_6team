import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import SignupForm from "@/components/auth/SignupForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "회원가입" };

export default async function SignupPage() {
  const user = await getServerUser();
  if (user) redirect("/questions");

  return (
    <AuthShell>
      <SignupForm />
    </AuthShell>
  );
}