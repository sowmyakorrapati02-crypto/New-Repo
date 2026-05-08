"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createDocumentForUser } from "@/application/document-service";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  createDocumentSchema,
  renameDocumentSchema,
  shareDocumentSchema,
  uploadDocumentSchema,
} from "@/lib/validators";

export async function createDocumentAction(formData: FormData) {
  const parsed = createDocumentSchema.safeParse({
    title: formData.get("title"),
  });
  if (!parsed.success) throw new Error("Invalid title");

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const doc = await createDocumentForUser(user.id, parsed.data.title);
  revalidatePath("/");
  redirect(`/documents/${doc.id}`);
}

export async function renameDocumentAction(formData: FormData) {
  const parsed = renameDocumentSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
  });
  if (!parsed.success) throw new Error("Invalid input");

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase
    .from("documents")
    .update({ title: parsed.data.title })
    .eq("id", parsed.data.id)
    .eq("owner_id", user.id);

  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function shareDocumentAction(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const parsed = shareDocumentSchema.safeParse({
    id: formData.get("id"),
    email,
  });
  if (!parsed.success) throw new Error("Invalid input");

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: recipient, error: recipientError } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", parsed.data.email)
    .single();

  if (recipientError || !recipient) throw new Error("Recipient not found.");

  const { error } = await supabase.from("document_shares").insert({
    document_id: parsed.data.id,
    owner_id: user.id,
    shared_with: recipient.id,
  });
  if (error && error.code !== "23505") throw new Error(error.message);
  revalidatePath("/");
}

export async function uploadDocumentAction(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File)) throw new Error("File missing.");
  if (!/\.(txt|md)$/i.test(file.name)) {
    throw new Error("Only .txt and .md files are supported.");
  }
  if (file.size > 1_000_000) {
    throw new Error("File too large. Maximum size is 1MB.");
  }

  const content = await file.text();
  const title = file.name.replace(/\.(txt|md)$/i, "") || "Imported document";

  const parsed = uploadDocumentSchema.safeParse({ title, content });
  if (!parsed.success) throw new Error("Invalid file content.");

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("documents")
    .insert({
      owner_id: user.id,
      title: parsed.data.title,
      content: {
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: content }] }],
      },
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  revalidatePath("/");
  redirect(`/documents/${data.id}`);
}
