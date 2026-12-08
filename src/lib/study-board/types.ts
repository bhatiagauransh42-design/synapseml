export type ChalkColor = "ivory" | "gold" | "vermilion" | "jade";

export interface ChalkParam {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  group?: string;
}

export interface ChalkStep {
  id: string;
  title: string;
  explanation: string;
}

export interface ChalkRenderCache {
  slateCanvas?: HTMLCanvasElement;
  slateWidth?: number;
  slateHeight?: number;
  brushCanvas?: HTMLCanvasElement;
  brushPattern?: CanvasPattern | null;
  [key: string]: unknown;
}

export interface ChalkAnimationModule {
  id: string;
  title: string;
  subtitle: string;
  topicSlug: string;
  defaultParams: Record<string, number>;
  params: ChalkParam[];
  steps: ChalkStep[];
  drawStep: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    stepIndex: number,
    stepProgress: number,
    params: Record<string, number>,
    eraserProgress: number,
    cache: ChalkRenderCache
  ) => void;
}
