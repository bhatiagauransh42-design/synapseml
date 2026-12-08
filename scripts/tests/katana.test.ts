import test from "node:test";
import assert from "node:assert/strict";
import { computeKatanaProgress, type KatanaModuleId, type KatanaNoteSummary } from "../../src/lib/katana.ts";

const MOCK_NOTES: Record<KatanaModuleId, KatanaNoteSummary[]> = {
  foundation: [
    { id: "note-a", slug: "a", title: "A", module: "foundation", katanaPart: "hilt", difficulty: "beginner", estimatedTime: "15 mins" },
    { id: "note-b", slug: "b", title: "B", module: "foundation", katanaPart: "hilt", difficulty: "beginner", estimatedTime: "15 mins" },
  ],
  core: [
    { id: "note-c", slug: "c", title: "C", module: "core", katanaPart: "blade", difficulty: "intermediate", estimatedTime: "20 mins" },
  ],
  edge: [
    { id: "note-d", slug: "d", title: "D", module: "edge", katanaPart: "edge", difficulty: "intermediate", estimatedTime: "20 mins" },
  ],
  mastery: [
    { id: "note-e", slug: "e", title: "E", module: "mastery", katanaPart: "full", difficulty: "advanced", estimatedTime: "25 mins" },
  ],
  "mastery-quant": [
    { id: "note-f", slug: "f", title: "F", module: "mastery-quant", katanaPart: "engraving", difficulty: "advanced", estimatedTime: "25 mins" },
  ],
};

test("Katana progression starts at Stage 0 with zero completions", () => {
  const res = computeKatanaProgress([], MOCK_NOTES);
  assert.equal(res.unlockedStage, 0);
  assert.equal(res.earnedBadges.length, 0);
  assert.equal(res.isMasterComplete, false);
});

test("Stage 1 (Apprentice Smith) unlocks at 100% Foundation completion", () => {
  const res = computeKatanaProgress(["note-a", "b"], MOCK_NOTES);
  assert.equal(res.stages[0].unlocked, true);
  assert.equal(res.unlockedStage, 1);
  assert.equal(res.earnedBadges[0].badgeTitle, "Apprentice Smith");
  assert.equal(res.isMasterComplete, false);
});

test("100% completion across all 5 modules unlocks Grandmaster of the Blade & certificate", () => {
  const res = computeKatanaProgress(["note-a", "note-b", "note-c", "note-d", "note-e", "note-f"], MOCK_NOTES);
  assert.equal(res.unlockedStage, 5);
  assert.equal(res.earnedBadges.length, 5);
  assert.equal(res.earnedBadges[4].badgeTitle, "Grandmaster of the Blade");
  assert.equal(res.overallPercent, 100);
  assert.equal(res.isMasterComplete, true);
});
