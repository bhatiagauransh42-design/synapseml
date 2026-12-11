import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { gradientDescentConcept } from "../../src/data/concepts/gradient-descent.ts";
import { PYTHON_BASICS_CONCEPTS } from "../../src/data/concepts/python-basics.ts";
import { INTERMEDIATE_PYTHON_DSA_CONCEPTS } from "../../src/data/concepts/intermediate-python-dsa.ts";
import { NUMPY_PANDAS_VIZ_CONCEPTS } from "../../src/data/concepts/numpy-pandas-viz.ts";
import { MATHEMATICS_CORE_CONCEPTS } from "../../src/data/concepts/mathematics-core.ts";
import { CLASSICAL_ML_CONCEPTS } from "../../src/data/concepts/classical-ml.ts";
import { DEEP_LEARNING_CONCEPTS } from "../../src/data/concepts/deep-learning.ts";
import { TRANSFORMERS_LLMS_MLOPS_CONCEPTS } from "../../src/data/concepts/transformers-llms-mlops.ts";
import { QUANT_TRADING_CONCEPTS } from "../../src/data/concepts/quant-trading.ts";
import { CURRICULUM_MAP, CURRICULUM_TRACKS } from "../../src/data/concepts/curriculum-map.ts";
import { validateConcept } from "../../src/lib/concepts/validate.ts";

const CONCEPTS = [
  ...PYTHON_BASICS_CONCEPTS,
  ...INTERMEDIATE_PYTHON_DSA_CONCEPTS,
  ...NUMPY_PANDAS_VIZ_CONCEPTS,
  ...MATHEMATICS_CORE_CONCEPTS,
  gradientDescentConcept,
  ...CLASSICAL_ML_CONCEPTS,
  ...DEEP_LEARNING_CONCEPTS,
  ...TRANSFORMERS_LLMS_MLOPS_CONCEPTS,
  ...QUANT_TRADING_CONCEPTS,
];

test("all concepts pass 9-section schema validation and Python reference tests", () => {
  assert.equal(CONCEPTS.length, CURRICULUM_MAP.length, "Concept count must match CURRICULUM_MAP");
  const slugSet = new Set(CONCEPTS.map((c) => c.slug));
  assert.equal(slugSet.size, CURRICULUM_MAP.length, "Duplicate concept slug found");
  for (const node of CURRICULUM_MAP) {
    assert.ok(slugSet.has(node.slug), `Missing concept implementation for ${node.slug}`);
  }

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

test("curriculum map covers all 8 tracks and forms a valid prerequisite DAG", () => {
  assert.equal(CURRICULUM_TRACKS.length, 8);
  const bySlug = new Map(CURRICULUM_MAP.map((n) => [n.slug, n]));
  assert.equal(bySlug.size, CURRICULUM_MAP.length, "Duplicate slug in CURRICULUM_MAP");

  for (const track of CURRICULUM_TRACKS) {
    assert.ok(
      CURRICULUM_MAP.some((n) => n.track === track.id),
      `Track ${track.id} has no concepts`
    );
  }

  for (const node of CURRICULUM_MAP) {
    for (const pre of node.prerequisites) {
      const preNode = bySlug.get(pre);
      assert.ok(preNode, `Missing prerequisite ${pre} for ${node.slug}`);
      assert.ok(
        preNode.order < node.order,
        `Prerequisite ${pre} (order ${preNode.order}) must precede ${node.slug} (order ${node.order})`
      );
    }
  }
});
