import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { gradientDescentConcept } from "../../src/data/concepts/gradient-descent.ts";
import { validateConcept } from "../../src/lib/concepts/validate.ts";

const CONCEPTS = [gradientDescentConcept];

test("all concepts pass 9-section schema validation and Python reference tests", () => {
  assert.ok(CONCEPTS.length >= 1);

  for (const concept of CONCEPTS) {
    validateConcept(concept);

    execFileSync("python", ["-c", concept.mainCode.scratchCode], { stdio: "pipe" });
    execFileSync("python", ["-c", concept.mainCode.libraryCode], { stdio: "pipe" });

    for (const q of concept.practice) {
      const script = [q.referenceSolution, ...q.tests.map((t) => t.code)].join("\n");
      execFileSync("python", ["-c", script], { stdio: "pipe" });
    }
  }
});
