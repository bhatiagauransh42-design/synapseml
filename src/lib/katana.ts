export type KatanaModuleId =
  | "foundation"
  | "core"
  | "edge"
  | "mastery"
  | "mastery-quant";
export type KatanaPart = "hilt" | "blade" | "edge" | "full" | "engraving";

export interface KatanaStageMeta {
  stage: 1 | 2 | 3 | 4 | 5;
  moduleId: KatanaModuleId;
  part: KatanaPart;
  moduleTitle: string;
  partTitle: string;
  japaneseName: string;
  badgeTitle: string;
  badgeIcon: string;
  goal: string;
  visualDescription: string;
}

export const KATANA_STAGES: KatanaStageMeta[] = [
  {
    stage: 1,
    moduleId: "foundation",
    part: "hilt",
    moduleTitle: "Module 1: The Foundation (Prerequisites)",
    partTitle: "Stage 1: The Tsuka & Tsuba (Hilt & Guard)",
    japaneseName: "柄と鍔",
    badgeTitle: "Apprentice Smith",
    badgeIcon: "🛡️",
    goal: "Build the mental models needed for ML without heavy jargon.",
    visualDescription: "A wrapped tsuka hilt and gilt tsuba guard appear on the study board.",
  },
  {
    stage: 2,
    moduleId: "core",
    part: "blade",
    moduleTitle: "Module 2: The Core (Classical Machine Learning)",
    partTitle: "Stage 2: The Sunobe (Rough Forged Blade)",
    japaneseName: "素延べ",
    badgeTitle: "Blade Forger",
    badgeIcon: "⚒️",
    goal: "Understand how models learn from structured data.",
    visualDescription: "A rough, unpolished steel blade is attached with initial forging sparks.",
  },
  {
    stage: 3,
    moduleId: "edge",
    part: "edge",
    moduleTitle: "Module 3: The Edge (Deep Learning & Modern AI)",
    partTitle: "Stage 3: The Shiage (Polished & Tempered Edge)",
    japaneseName: "仕上げ",
    badgeTitle: "Edge Sharpener",
    badgeIcon: "🔥",
    goal: "Grasp the mechanics of modern, unstructured data AI.",
    visualDescription: "The blade gleams with a tempered hamon line as the edge is sharpened.",
  },
  {
    stage: 4,
    moduleId: "mastery",
    part: "full",
    moduleTitle: "Module 4: The Mastery (MLOps, Systems & Interviews)",
    partTitle: "Stage 4: The Koshirae (Fully Mounted Masterpiece)",
    japaneseName: "拵え",
    badgeTitle: "Master Swordsmith",
    badgeIcon: "🏆",
    goal: "Bridge the gap between theoretical knowledge and real-world production.",
    visualDescription: "The Synapse Katana rests mounted on a temple stand with a golden aura.",
  },
  {
    stage: 5,
    moduleId: "mastery-quant",
    part: "engraving",
    moduleTitle: "Module 5: Quant Trading, Crypto Math & Competitive Programming",
    partTitle: "Stage 5: The Hamon & Secret Engraving (Quant, Algo & Math Mastery)",
    japaneseName: "彫物と刃文",
    badgeTitle: "Grandmaster of the Blade",
    badgeIcon: "⚔️",
    goal: "Master algorithmic trading, options Greeks, DeFi AMM math, and competitive algorithms.",
    visualDescription: "Glowing mathematical runes are engraved along the blade with a brilliant final aura.",
  },
];

export interface KatanaNoteSummary {
  id: string;
  slug: string;
  title: string;
  module: KatanaModuleId;
  katanaPart: KatanaPart;
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedTime: string;
}

export interface KatanaModuleProgress {
  meta: KatanaStageMeta;
  totalCount: number;
  completedCount: number;
  percent: number;
  unlocked: boolean;
}

export interface KatanaOverallProgress {
  stages: KatanaModuleProgress[];
  unlockedStage: 0 | 1 | 2 | 3 | 4 | 5;
  earnedBadges: KatanaStageMeta[];
  totalNotes: number;
  totalCompleted: number;
  overallPercent: number;
  isMasterComplete: boolean;
}

export function computeKatanaProgress(
  completedIds: string[],
  notesByModule: Record<KatanaModuleId, KatanaNoteSummary[]>
): KatanaOverallProgress {
  const completedSet = new Set(completedIds);

  const stages: KatanaModuleProgress[] = KATANA_STAGES.map((meta) => {
    const notes = notesByModule[meta.moduleId] ?? [];
    const totalCount = notes.length;
    const completedCount = notes.filter(
      (n) => completedSet.has(n.id) || completedSet.has(n.slug)
    ).length;
    const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
    const unlocked = totalCount > 0 && completedCount >= totalCount;
    return { meta, totalCount, completedCount, percent, unlocked };
  });

  let unlockedStage: 0 | 1 | 2 | 3 | 4 | 5 = 0;
  for (const s of stages) {
    if (s.unlocked) {
      unlockedStage = s.meta.stage;
    }
  }

  const earnedBadges = stages.filter((s) => s.unlocked).map((s) => s.meta);
  const totalNotes = stages.reduce((sum, s) => sum + s.totalCount, 0);
  const totalCompleted = stages.reduce((sum, s) => sum + s.completedCount, 0);
  const overallPercent =
    totalNotes > 0 ? Math.round((totalCompleted / totalNotes) * 100) : 0;
  const isMasterComplete =
    totalNotes > 0 && stages.every((s) => s.unlocked);

  return {
    stages,
    unlockedStage,
    earnedBadges,
    totalNotes,
    totalCompleted,
    overallPercent,
    isMasterComplete,
  };
}
