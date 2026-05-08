type SupabaseSetupAlertProps = {
  missingVars: string[];
};

export function SupabaseSetupAlert({ missingVars }: SupabaseSetupAlertProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4">
      <div className="w-full max-w-2xl rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-zinc-900">Supabase setup required</h1>
        <p className="mt-2 text-sm text-zinc-600">
          Add the missing variables in <code>.env.local</code>, then refresh the page.
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-6 text-sm text-zinc-700">
          {missingVars.map((envVar) => (
            <li key={envVar}>
              <code>{envVar}</code>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
