import { matrixLinearTransformAnimation } from "./animations/matrix-linear-transform.ts";
import type { ChalkAnimationModule } from "./types.ts";

export const STUDY_BOARD_REGISTRY: readonly ChalkAnimationModule[] = [
  matrixLinearTransformAnimation,
];

export function getStudyBoardById(id: string): ChalkAnimationModule | undefined {
  return STUDY_BOARD_REGISTRY.find((entry) => entry.id === id);
}

export function getStudyBoardByTopicSlug(topicSlug: string): ChalkAnimationModule | undefined {
  return STUDY_BOARD_REGISTRY.find((entry) => entry.topicSlug === topicSlug);
}
