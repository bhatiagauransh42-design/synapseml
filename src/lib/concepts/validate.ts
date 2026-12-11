import type { ConceptDefinition } from "./types";

/**
 * Strict build-time validator for every ConceptDefinition.
 * Throws an Error if any of the 9 required sections or quality thresholds are missing.
 */
export function validateConcept(concept: ConceptDefinition): void {
  const prefix = `[Concept Validation Failed: ${concept.slug || "unknown"}]`;

  if (!concept.slug || !concept.title) {
    throw new Error(`${prefix} Missing slug or title.`);
  }
  // 1. Theory
  if (
    !concept.theory?.intuition?.trim() ||
    !concept.theory?.realExample?.trim() ||
    !concept.theory?.formalIdea?.trim() ||
    !concept.theory?.mathLatex?.length
  ) {
    throw new Error(`${prefix} Section 1 (theory) is incomplete.`);
  }
  // 2. Diagrams
  if (!Array.isArray(concept.diagrams) || concept.diagrams.length < 1) {
    throw new Error(`${prefix} Section 2 (diagrams) must have at least 1 diagram.`);
  }
  // 3. Flowchart
  if (!concept.flowchart?.nodes?.length || !concept.flowchart?.edges?.length) {
    throw new Error(`${prefix} Section 3 (flowchart) must have nodes and edges.`);
  }
  // 4. Pseudocode
  if (!Array.isArray(concept.pseudocode) || concept.pseudocode.length < 3) {
    throw new Error(`${prefix} Section 4 (pseudocode) must have numbered lines.`);
  }
  // 5. Interactive Animation
  if (
    !concept.animation?.params?.length ||
    typeof concept.animation.computeTrace !== "function" ||
    typeof concept.animation.drawFrame !== "function"
  ) {
    throw new Error(`${prefix} Section 5 (animation) is incomplete.`);
  }
  // 6. Main Code
  if (!concept.mainCode?.scratchCode?.trim() || !concept.mainCode?.libraryCode?.trim()) {
    throw new Error(`${prefix} Section 6 (mainCode) must provide both scratch and library code.`);
  }
  // 7. Applied Questions
  if (!Array.isArray(concept.appliedQuestions) || concept.appliedQuestions.length < 3) {
    throw new Error(`${prefix} Section 7 (appliedQuestions) must have at least 3 solved problems.`);
  }
  // 8. Practice
  if (!Array.isArray(concept.practice) || concept.practice.length < 5) {
    throw new Error(`${prefix} Section 8 (practice) must have at least 5 practice problems.`);
  }
  for (const q of concept.practice) {
    if (!q.hint?.trim() || !q.referenceSolution?.trim() || q.tests.length < 2) {
      throw new Error(`${prefix} Practice question "${q.id}" must include hint, referenceSolution, and >=2 tests.`);
    }
    const hasVisible = q.tests.some((t) => !t.hidden);
    const hasHidden = q.tests.some((t) => Boolean(t.hidden));
    if (!hasVisible || !hasHidden) {
      throw new Error(`${prefix} Practice question "${q.id}" must include both visible and hidden tests.`);
    }
  }
  // 9. Wrap-up
  if (
    !concept.wrapUp?.commonMistakes?.length ||
    !concept.wrapUp?.quiz?.length ||
    !concept.wrapUp?.cheatSheet?.length ||
    !concept.wrapUp?.interviewQuestions?.length ||
    !concept.wrapUp?.sources?.length
  ) {
    throw new Error(`${prefix} Section 9 (wrapUp) is incomplete.`);
  }
}
