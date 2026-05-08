"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import { Bold, Heading1, Heading2, Italic, List, ListOrdered, UnderlineIcon } from "lucide-react";

type DocumentEditorProps = {
  documentId: string;
  initialContent: Record<string, unknown>;
};

export function DocumentEditor({ documentId, initialContent }: DocumentEditorProps) {
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved");
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endpoint = useMemo(() => `/api/documents/${documentId}`, [documentId]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Placeholder.configure({ placeholder: "Start writing..." }),
    ],
    content: initialContent,
    immediatelyRender: false,
    onUpdate: ({ editor: currentEditor }) => {
      setStatus("saving");
      const content = currentEditor.getJSON();
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        const response = await fetch(endpoint, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        });
        setStatus(response.ok ? "saved" : "error");
      }, 700);
    },
  });

  useEffect(() => {
    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      editor?.destroy();
    };
  }, [editor]);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-2 text-sm text-zinc-500">
        <span>Rich text editor</span>
        <span>
          {status === "saving" ? "Saving..." : status === "error" ? "Save failed" : "Saved"}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1 border-b border-zinc-200 px-3 py-1.5 text-sm text-zinc-600">
        {["File", "Edit", "View", "Insert", "Format", "Tools", "Help"].map((item) => (
          <button
            key={item}
            type="button"
            className="rounded-md px-2 py-1 hover:bg-zinc-100"
            aria-label={`${item} menu`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1 border-b border-zinc-200 bg-zinc-50 px-3 py-2">
        <ToolbarButton
          icon={<Bold className="h-4 w-4" />}
          isActive={editor?.isActive("bold")}
          onClick={() => editor?.chain().focus().toggleBold().run()}
        />
        <ToolbarButton
          icon={<Italic className="h-4 w-4" />}
          isActive={editor?.isActive("italic")}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
        />
        <ToolbarButton
          icon={<UnderlineIcon className="h-4 w-4" />}
          isActive={editor?.isActive("underline")}
          onClick={() => editor?.chain().focus().toggleUnderline().run()}
        />
        <ToolbarButton
          icon={<Heading1 className="h-4 w-4" />}
          isActive={editor?.isActive("heading", { level: 1 })}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
        />
        <ToolbarButton
          icon={<Heading2 className="h-4 w-4" />}
          isActive={editor?.isActive("heading", { level: 2 })}
          onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
        />
        <ToolbarButton
          icon={<List className="h-4 w-4" />}
          isActive={editor?.isActive("bulletList")}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
        />
        <ToolbarButton
          icon={<ListOrdered className="h-4 w-4" />}
          isActive={editor?.isActive("orderedList")}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
        />
      </div>
      <div className="bg-[#f1f3f4] p-4 md:p-6">
        <div className="mx-auto min-h-[820px] w-full max-w-[850px] rounded-sm border border-zinc-200 bg-white px-10 py-12 shadow-[0_1px_2px_rgba(0,0,0,0.08)] md:px-16">
          <EditorContent editor={editor} className="prose max-w-none" />
        </div>
      </div>
    </div>
  );
}

type ToolbarButtonProps = {
  icon: ReactNode;
  isActive?: boolean;
  onClick: () => void;
};

function ToolbarButton({ icon, isActive, onClick }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-2 py-1 text-xs ${
        isActive
          ? "border-blue-200 bg-blue-100 text-blue-700"
          : "border-transparent bg-transparent text-zinc-700 hover:bg-zinc-200"
      }`}
    >
      {icon}
    </button>
  );
}
