import { bayesTheoremAnimation } from "./animations/bayes-theorem.ts";
import { eigenvectorsAnimation } from "./animations/eigenvectors.ts";
import { gradientDescentAnimation } from "./animations/gradient-descent.ts";
import { katanaForgingAnimation } from "./animations/katana-forging.ts";
import { matrixLinearTransformAnimation } from "./animations/matrix-linear-transform.ts";
import { svdAnimation } from "./animations/svd.ts";
import type { ChalkAnimationModule } from "./types.ts";

export const STUDY_BOARD_REGISTRY: readonly ChalkAnimationModule[] = [
  matrixLinearTransformAnimation,
  eigenvectorsAnimation,
  svdAnimation,
  gradientDescentAnimation,
  bayesTheoremAnimation,
  katanaForgingAnimation,
];

export function getStudyBoardById(id: string): ChalkAnimationModule | undefined {
  return STUDY_BOARD_REGISTRY.find((entry) => entry.id === id);
}

export function getStudyBoardByTopicSlug(topicSlug: string): ChalkAnimationModule | undefined {
  return STUDY_BOARD_REGISTRY.find((entry) => entry.topicSlug === topicSlug);
}
