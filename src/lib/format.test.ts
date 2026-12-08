import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { engagementLabel, frCount } from "@/lib/format";

describe("french counts", () => {
  it("pluralizes zero and one", () => {
    assert.equal(frCount(0, "copie", "copies"), "0 copies");
    assert.equal(frCount(1, "copie", "copies"), "1 copie");
    assert.equal(frCount(2, "agent", "agents"), "2 agents");
    assert.equal(frCount(0, "j'aime", "j'aime"), "0 j'aime");
    assert.equal(frCount(1, "j'aime", "j'aime"), "1 j'aime");
  });

  it("keeps j'aime in the engagement line", () => {
    assert.equal(engagementLabel({ copies: 1, forks: 0, likes: 0 }), "1 copie · 0 forks · 0 j'aime");
  });
});
