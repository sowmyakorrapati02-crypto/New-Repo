export type DocumentJson = Record<string, unknown>;

export type DocumentEntity = {
  id: string;
  ownerId: string;
  title: string;
  content: DocumentJson;
  createdAt: string;
  updatedAt: string;
};

export type SharedDocumentEntity = DocumentEntity & {
  sharedWithEmail: string;
};

export const EMPTY_DOC_CONTENT: DocumentJson = {
  type: "doc",
  content: [{ type: "paragraph" }],
};
