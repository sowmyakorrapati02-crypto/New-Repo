import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Share2 } from "lucide-react";
import { DocumentEditor } from "@/components/document-editor";
import { shareDocumentAction } from "@/app/actions/document-actions";
import { SupabaseSetupAlert } from "@/components/supabase-setup-alert";
import { getMissingSupabaseEnvVars, hasSupabaseClientEnv } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!hasSupabaseClientEnv()) {
    return <SupabaseSetupAlert missingVars={getMissingSupabaseEnvVars()} />;
  }

  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: doc } = await supabase
    .from("documents")
    .select("*")
    .eq("id", id)
    .single();

  if (!doc) notFound();

  if (doc.owner_id !== user.id) {
    const { data: share } = await supabase
      .from("document_shares")
      .select("id")
      .eq("document_id", doc.id)
      .eq("shared_with", user.id)
      .single();
    if (!share) notFound();
  }

  return (
    <main className="min-h-screen bg-[#f1f3f4] p-3 md:p-4">
      <div className="mx-auto max-w-6xl space-y-4">
        <header className="space-y-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-lg font-medium text-zinc-800 md:text-xl">{doc.title}</h1>
            <Link
              href="/"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100"
            >
              <ChevronLeft className="h-4 w-4" />
              Back to documents
            </Link>
          </div>
          {doc.owner_id === user.id ? (
            <form action={shareDocumentAction} className="flex flex-wrap gap-2">
              <input type="hidden" name="id" value={doc.id} />
              <input
                type="email"
                name="email"
                required
                placeholder="Share with email"
                className="w-64 rounded-full border border-zinc-300 px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
              />
              <button className="inline-flex items-center gap-2 rounded-full border border-zinc-300 px-3 py-2 text-sm text-zinc-700 hover:bg-zinc-50">
                <Share2 className="h-4 w-4" />
                Share
              </button>
            </form>
          ) : null}
        </header>
        <DocumentEditor documentId={doc.id} initialContent={doc.content} />
      </div>
    </main>
  );
}
