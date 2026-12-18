import { expect, it, vi } from "vitest";
import { autosaveDelay, canAutosave } from "@/lib/cms/draft-editor";
import { matchesMedia, previewPath } from "@/components/admin/media-picker";

vi.mock("@/app/admin/actions", () => ({ uploadAsset: vi.fn() }));

it("waits to autosave until the draft is initialized, valid, dirty, and idle", () => {
  const ready = { revision: "saved-draft", dirty: true, valid: true, saving: false, error: "" };
  expect(autosaveDelay).toBeGreaterThanOrEqual(750);
  expect(canAutosave(ready)).toBe(true);
  for (const blocked of [{ revision: null }, { dirty: false }, { valid: false }, { saving: true }, { error: "Conflict" }]) {
    expect(canAutosave({ ...ready, ...blocked })).toBe(false);
  }
});

it("filters document choices by field and keeps managed previews on the authenticated route", () => {
  const pdf = { id: "certificate", type: "application/pdf", name: "Cloud Certificate.pdf" };
  expect(matchesMedia(pdf, " CLOUD ", true)).toBe(true);
  expect(matchesMedia(pdf, "cloud", false)).toBe(false);
  expect(matchesMedia(pdf, "missing", true)).toBe(false);
  expect(previewPath("/api/media/file")).toBe("/api/media/file?draft=1");
  expect(previewPath("/images/me/portrait.jpg")).toBe("/images/me/portrait.jpg");
});
