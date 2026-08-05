import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { getServerUser } from "@/lib/services/session";

export const metadata = { title: "로그인" };

export default async function LoginPage() {
  const user = await getServerUser();
  if (user) redirect("/questions");

  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}