import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatDraftResponseText, missingFromReview } from "@/lib/drafts";

describe("draft responses", () => {
  it("lists missing checklist items and errors", () => {
    const missing = missingFromReview({
      checklist: [
        { id: "integrations", label: "Intégrations ou « none »", ok: false, required: true, hint: "" },
        { id: "setup", label: "Étapes d'installation", ok: true, required: true, hint: "" },
      ],
      errors: [{ path: "slug", message: "Slug invalide." }],
      blocked: [],
    });
    assert.deepEqual(missing, ["Intégrations ou « none »", "Slug invalide."]);
  });

  it("formats readable text with score", () => {
    const text = formatDraftResponseText(
      {
        file: null,
        errors: [],
        blocked: [],
        warnings: [],
        hash: null,
        score: 70,
        checklist: [{ id: "integrations", label: "Intégrations ou « none »", ok: false, required: true, hint: "" }],
      },
      "https://agenticsfoundry.com/publish/d/abc",
    );
    assert.match(text, /Score : 70\/100/);
    assert.match(text, /publish\/d\/abc/);
    assert.match(text, /Intégrations ou « none »/);
  });
});