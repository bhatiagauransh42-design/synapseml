import { validateConcept } from "@/lib/concepts/validate";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { gradientDescentConcept } from "./gradient-descent";
import { PYTHON_BASICS_CONCEPTS } from "./python-basics";
import { INTERMEDIATE_PYTHON_DSA_CONCEPTS } from "./intermediate-python-dsa";
import { NUMPY_PANDAS_VIZ_CONCEPTS } from "./numpy-pandas-viz";
import { MATHEMATICS_CORE_CONCEPTS } from "./mathematics-core";
import { CLASSICAL_ML_CONCEPTS } from "./classical-ml";
import { DEEP_LEARNING_CONCEPTS } from "./deep-learning";
import { TRANSFORMERS_LLMS_MLOPS_CONCEPTS } from "./transformers-llms-mlops";
import { QUANT_TRADING_CONCEPTS } from "./quant-trading";

export const CONCEPT_REGISTRY: readonly ConceptDefinition[] = [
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

// Enforce build-time failure if any concept is missing any of the 9 required sections
for (const concept of CONCEPT_REGISTRY) {
  validateConcept(concept);
}

export function getAllConcepts(): readonly ConceptDefinition[] {
  return CONCEPT_REGISTRY;
}

export function getConceptBySlug(slug: string): ConceptDefinition | undefined {
  return CONCEPT_REGISTRY.find((c) => c.slug === slug);
}
