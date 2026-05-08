import Link from "next/link";
import { redirect } from "next/navigation";
import { FileText, Plus, Upload } from "lucide-react";
import { getOwnedAndSharedDocuments } from "@/application/document-service";
import { signOutAction } from "@/app/actions/auth-actions";
import {
  createDocumentAction,
  renameDocumentAction,
  uploadDocumentAction,
} from "@/app/actions/document-actions";
import { SupabaseSetupAlert } from "@/components/supabase-setup-alert";
import { getMissingSupabaseEnvVars, hasSupabaseClientEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default function Home() {
  return <HomeServer />;
}

async function HomeServer() {
  if (!hasSupabaseClientEnv()) {
    return <SupabaseSetupAlert missingVars={getMissingSupabaseEnvVars()} />;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const docs = await getOwnedAndSharedDocuments(user.id);

  return (
    <main className="min-h-screen bg-[#f1f3f4]">
      <div className="mx-auto max-w-7xl px-3 py-3 md:px-6 md:py-4">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="rounded-md bg-blue-50 p-1.5 text-blue-600">
              <FileText className="h-4 w-4" />
            </div>
            <h1 className="text-base font-medium text-zinc-800 md:text-lg">Docs</h1>
          </div>
          <form action={signOutAction}>
            <button className="rounded-full border border-zinc-300 px-4 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50">
              Sign out
            </button>
          </form>
        </header>
        <section className="grid gap-4 md:grid-cols-[320px_1fr]">
          <aside className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
            <form action={createDocumentAction} className="space-y-2">
              <input
                name="title"
                required
                maxLength={120}
                placeholder="New document title"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              />
              <button className="flex w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700">
                <Plus className="h-4 w-4" />
                Create document
              </button>
            </form>
            <form action={uploadDocumentAction} className="space-y-2">
              <input
                type="file"
                name="file"
                accept=".txt,.md,text/plain,text/markdown"
                required
                className="w-full text-sm"
              />
              <p className="text-xs text-zinc-500">Supported: .txt, .md (max 1MB)</p>
              <button className="flex w-full items-center justify-center gap-2 rounded-full border border-zinc-300 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                <Upload className="h-4 w-4" />
                Upload .txt/.md
              </button>
            </form>
            <div>
              <h2 className="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                Owned
              </h2>
              <ul className="space-y-2">
                {docs.owned.map((doc) => (
                  <li key={doc.id} className="rounded-xl border border-zinc-200 p-2 hover:bg-zinc-50">
                    <Link href={`/documents/${doc.id}`} className="block text-sm font-medium text-zinc-800">
                      {doc.title}
                    </Link>
                    <form action={renameDocumentAction} className="mt-2 flex gap-2">
                      <input type="hidden" name="id" value={doc.id} />
                      <input
                        name="title"
                        placeholder="Rename"
                        className="min-w-0 flex-1 rounded-md border border-zinc-300 px-2 py-1 text-xs focus:border-blue-400 focus:outline-none"
                      />
                      <button className="rounded-md border border-zinc-300 px-2 py-1 text-xs hover:bg-zinc-100">
                        Save
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="mb-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                Shared with me
              </h2>
              <ul className="space-y-2">
                {docs.shared.map((doc) => (
                  <li key={doc.id} className="rounded-xl border border-zinc-200 p-2 hover:bg-zinc-50">
                    <Link href={`/documents/${doc.id}`} className="block text-sm text-zinc-700">
                      {doc.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
          <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
            <p className="text-zinc-500">
              Select a document from the sidebar to start editing.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
