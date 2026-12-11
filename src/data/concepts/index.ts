import { validateConcept } from "@/lib/concepts/validate";
import type { ConceptDefinition } from "@/lib/concepts/types";
import { gradientDescentConcept } from "./gradient-descent";
import { PYTHON_BASICS_CONCEPTS } from "./python-basics";

export const CONCEPT_REGISTRY: readonly ConceptDefinition[] = [
  ...PYTHON_BASICS_CONCEPTS,
  gradientDescentConcept,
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
