import { describe, expect, it } from "vitest";
import { createDocumentSchema } from "./validators";

describe("createDocumentSchema", () => {
  it("rejects empty titles and accepts valid ones", () => {
    expect(createDocumentSchema.safeParse({ title: "" }).success).toBe(false);
    expect(createDocumentSchema.safeParse({ title: "Project Plan" }).success).toBe(true);
  });
});
