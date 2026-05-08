import { redirect } from "next/navigation";
import { SupabaseSetupAlert } from "@/components/supabase-setup-alert";
import { LoginForm } from "@/components/login-form";
import { getMissingSupabaseEnvVars, hasSupabaseClientEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  if (!hasSupabaseClientEnv()) {
    return <SupabaseSetupAlert missingVars={getMissingSupabaseEnvVars()} />;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect("/");

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-md">
        <LoginForm />
      </div>
    </main>
  );
}
