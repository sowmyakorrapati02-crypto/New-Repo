import { EMPTY_DOC_CONTENT, type DocumentEntity } from "@/domain/document";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type DbDocument = {
  id: string;
  owner_id: string;
  title: string;
  content: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

function mapDocument(row: DbDocument): DocumentEntity {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    content: row.content,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function getOwnedAndSharedDocuments(userId: string) {
  const supabase = await createSupabaseServerClient();

  const [ownedRes, sharedRes] = await Promise.all([
    supabase
      .from("documents")
      .select("*")
      .eq("owner_id", userId)
      .order("updated_at", { ascending: false }),
    supabase
      .from("document_shares")
      .select("documents(*)")
      .eq("shared_with", userId)
      .order("created_at", { ascending: false }),
  ]);

  if (ownedRes.error) throw new Error(ownedRes.error.message);
  if (sharedRes.error) throw new Error(sharedRes.error.message);

  const sharedDocuments = (sharedRes.data ?? [])
    .flatMap((row) => {
      const candidate = (row as { documents: DbDocument | DbDocument[] | null }).documents;
      if (!candidate) return [];
      return Array.isArray(candidate) ? candidate : [candidate];
    })
    .map((row) => mapDocument(row));

  return {
    owned: (ownedRes.data ?? []).map((row) => mapDocument(row as DbDocument)),
    shared: sharedDocuments,
  };
}

export async function createDocumentForUser(userId: string, title: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("documents")
    .insert({
      owner_id: userId,
      title,
      content: EMPTY_DOC_CONTENT,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return mapDocument(data as DbDocument);
}
