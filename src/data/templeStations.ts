export interface StationHotspotLink {
  targetStationId: string;
  label: string;
  /** Yaw/pitch in radians on the source panorama */
  yaw: number;
  pitch: number;
  /** Pre-rendered flight clip from this station to target */
  flightVideoUrl: string;
  flightPosterUrl: string;
}

export interface InWorldMark {
  id: string;
  kind: "lantern" | "bell" | "ema";
  yaw: number;
  pitch: number;
  title: string;
  subtitle: string;
  topicSlug?: string;
  targetStationId?: string;
}

export interface TempleStation {
  id: string;
  order: number;
  kanji: string;
  name: string;
  japaneseName: string;
  sectionTitle: string;
  categorySlug: string;
  description: string;
  /** Camera position in temple coordinates (src/layout.js) */
  cam: [number, number, number];
  /** Locked shadow frustum [x, y, z, radius] */
  shadow: [number, number, number, number];
  /** Initial viewing yaw/pitch (radians) matching incoming clip's final frame */
  initialYaw: number;
  initialPitch: number;
  /** Next station hotspot */
  nextLink?: StationHotspotLink;
  /** Featured topic slugs in this station */
  topicSlugs: string[];
  /** In-world lesson & plaque marks anchored in the panorama */
  inWorldMarks?: InWorldMark[];
}

export const TEMPLE_STATIONS: TempleStation[] = [
  {
    id: "overview",
    order: 0,
    kanji: "序",
    name: "Precinct Overview",
    japaneseName: "全景",
    sectionTitle: "Golden Temple Sanctuary",
    categorySlug: "python-libraries",
    description:
      "High above the south-east eaves at golden hour — the Five-Storey Pagoda, Main Hall, Arched Bridge, and Lotus Pond spread below.",
    cam: [54, 20, 42],
    shadow: [10, 2, 6, 85],
    initialYaw: -0.78,
    initialPitch: -0.14,
    nextLink: {
      targetStationId: "chumon",
      label: "Enter Chūmon — South Gate",
      yaw: -0.92,
      pitch: -0.26,
      flightVideoUrl: "",
      flightPosterUrl: "",
    },
    topicSlugs: [],
    inWorldMarks: [
      {
        id: "overview-chumon",
        kind: "lantern",
        yaw: -1.18,
        pitch: -0.28,
        title: "01 · Chūmon — South Gate",
        subtitle: "Python, Data Tooling & Foundations",
        targetStationId: "chumon",
      },
      {
        id: "overview-bridge",
        kind: "ema",
        yaw: -0.95,
        pitch: -0.3,
        title: "02 · Taiko-bashi — Arched Bridge",
        subtitle: "Linear Algebra, Calculus & Probability",
        targetStationId: "bridge",
      },
      {
        id: "overview-pavilion",
        kind: "lantern",
        yaw: -0.44,
        pitch: -0.42,
        title: "03 · East Viewing Pavilion",
        subtitle: "Classical ML, Ensembles & Kaggle",
        targetStationId: "pavilion",
      },
      {
        id: "overview-pagoda",
        kind: "bell",
        yaw: -1.02,
        pitch: -0.08,
        title: "04 · Gojū-no-tō — Five-Storey Pagoda",
        subtitle: "Deep Learning, Transformers & LLMs",
        targetStationId: "pagoda",
      },
      {
        id: "overview-hondo",
        kind: "ema",
        yaw: -0.64,
        pitch: -0.18,
        title: "05 · Hondō — Main Hall Sanctum",
        subtitle: "Agentic AI, RAG, MCP & Swarms",
        targetStationId: "hondo",
      },
      {
        id: "overview-shoro",
        kind: "bell",
        yaw: -0.24,
        pitch: -0.2,
        title: "06 · Shōrō — Bell Tower Overlook",
        subtitle: "MLOps, Safety & System Design",
        targetStationId: "shoro",
      },
    ],
  },
  {
    id: "chumon",
    order: 1,
    kanji: "壱",
    name: "Chūmon — South Gate",
    japaneseName: "中門",
    sectionTitle: "Foundations: Python & Scientific Computing",
    categorySlug: "python-libraries",
    description:
      "Enter through the vermilion South Gate into the sunlit precinct. Master Pythonic data engineering, NumPy broadcasting, and PyTorch autograd.",
    cam: [10, 1.7, 50],
    shadow: [10, 2, 30, 65],
    initialYaw: 0,
    initialPitch: 0.02,
    nextLink: {
      targetStationId: "bridge",
      label: "Walk to Arched Bridge (Mathematics)",
      yaw: 0,
      pitch: 0.02,
      flightVideoUrl: "/temple/flights/chumon_to_bridge.mp4",
      flightPosterUrl: "/temple/flights/chumon_to_bridge_poster.jpg",
    },
    topicSlugs: ["python-foundations", "numpy-pandas", "pytorch-internals"],
    inWorldMarks: [
      {
        id: "mark-python",
        kind: "lantern",
        yaw: 0.0,
        pitch: 0.28,
        title: "1.1 Python Foundations",
        subtitle: "16 min · Hanging Bronze Lantern",
        topicSlug: "python-foundations",
      },
      {
        id: "mark-numpy",
        kind: "ema",
        yaw: 0.54,
        pitch: 0.03,
        title: "1.2 NumPy & Pandas",
        subtitle: "18 min · East Gate Ema Plaque",
        topicSlug: "numpy-pandas",
      },
      {
        id: "mark-pytorch",
        kind: "bell",
        yaw: -0.52,
        pitch: 0.02,
        title: "1.3 PyTorch Internals",
        subtitle: "18 min · West Gilt Fitting",
        topicSlug: "pytorch-internals",
      },
    ],
  },
  {
    id: "bridge",
    order: 2,
    kanji: "弐",
    name: "Taiko-bashi — Arched Bridge",
    japaneseName: "太鼓橋",
    sectionTitle: "Mathematics: Linear Algebra, Calculus & Probability",
    categorySlug: "mathematics",
    description:
      "Stand at the crown of the vermilion bridge above the mirror lotus pond. Explore SVD, Jacobians, Hessians, and KL Divergence.",
    cam: [10, 3.2, 16],
    shadow: [10, 2, 10, 65],
    initialYaw: 0,
    initialPitch: -0.02,
    nextLink: {
      targetStationId: "pavilion",
      label: "Glide to East Pavilion (Core ML)",
      yaw: 1.54,
      pitch: -0.02,
      flightVideoUrl: "/temple/flights/bridge_to_pavilion.mp4",
      flightPosterUrl: "/temple/flights/bridge_to_pavilion_poster.jpg",
    },
    topicSlugs: ["linear-algebra", "calculus-optimization", "probability-stats"],
    inWorldMarks: [
      {
        id: "mark-linalg",
        kind: "bell",
        yaw: -0.45,
        pitch: 0.05,
        title: "2.1 Linear Algebra & SVD",
        subtitle: "16 min · West Giboshi Finial",
        topicSlug: "linear-algebra",
      },
      {
        id: "mark-calc",
        kind: "lantern",
        yaw: 0.02,
        pitch: 0.08,
        title: "2.2 Calculus & Hessians",
        subtitle: "15 min · Bridge Crown Axis",
        topicSlug: "calculus-optimization",
      },
      {
        id: "mark-prob",
        kind: "ema",
        yaw: 0.48,
        pitch: -0.06,
        title: "2.3 Probability & Stats",
        subtitle: "17 min · East Lotus Pond",
        topicSlug: "probability-stats",
      },
    ],
  },
  {
    id: "pavilion",
    order: 3,
    kanji: "参",
    name: "East Viewing Pavilion",
    japaneseName: "東屋",
    sectionTitle: "Core Machine Learning",
    categorySlug: "core-ml",
    description:
      "From the timber veranda over the lotus beds, study Linear Regression, Gradient Descent contours, and XGBoost ensembles.",
    cam: [45, 2.5, 18],
    shadow: [25, 2, 12, 65],
    initialYaw: -1.35,
    initialPitch: 0.01,
    nextLink: {
      targetStationId: "pagoda",
      label: "Cross Plaza to 5-Storey Pagoda (Deep Learning)",
      yaw: -1.24,
      pitch: 0.04,
      flightVideoUrl: "/temple/flights/pavilion_to_pagoda.mp4",
      flightPosterUrl: "/temple/flights/pavilion_to_pagoda_poster.jpg",
    },
    topicSlugs: ["linear-regression", "gradient-descent", "trees-ensembles"],
    inWorldMarks: [
      {
        id: "mark-linreg",
        kind: "ema",
        yaw: -1.1,
        pitch: -0.05,
        title: "3.1 Linear Regression",
        subtitle: "15 min · Pavilion Veranda Rail",
        topicSlug: "linear-regression",
      },
      {
        id: "mark-gd",
        kind: "lantern",
        yaw: -1.55,
        pitch: 0.06,
        title: "3.2 Gradient Descent",
        subtitle: "16 min · Stone Lantern Across Pond",
        topicSlug: "gradient-descent",
      },
      {
        id: "mark-trees",
        kind: "bell",
        yaw: -0.75,
        pitch: 0.14,
        title: "3.3 Trees & XGBoost",
        subtitle: "17 min · Pavilion Eave Bell",
        topicSlug: "trees-ensembles",
      },
    ],
  },
  {
    id: "pagoda",
    order: 4,
    kanji: "肆",
    name: "Gojū-no-tō — Five-Storey Pagoda",
    japaneseName: "五重塔",
    sectionTitle: "Deep Learning & Neural Networks",
    categorySlug: "deep-learning",
    description:
      "Across the mirror lotus pond toward the five-storey pagoda and crimson maples, master Multi-Layer Perceptrons, Backpropagation, and Transformer Attention.",
    cam: [-8, 2.8, 10],
    shadow: [-24, 8, -4, 75],
    initialYaw: -0.92,
    initialPitch: 0.22,
    nextLink: {
      targetStationId: "hondo",
      label: "Ascend to Main Hall (Agentic AI)",
      yaw: 0.62,
      pitch: 0.06,
      flightVideoUrl: "/temple/flights/pagoda_to_hondo.mp4",
      flightPosterUrl: "/temple/flights/pagoda_to_hondo_poster.jpg",
    },
    topicSlugs: ["mlp-backprop", "transformers-attention"],
    inWorldMarks: [
      {
        id: "mark-mlp",
        kind: "lantern",
        yaw: -0.98,
        pitch: 0.08,
        title: "4.1 MLP & Backprop",
        subtitle: "16 min · Pagoda Lower Storeys",
        topicSlug: "mlp-backprop",
      },
      {
        id: "mark-trans",
        kind: "bell",
        yaw: -0.88,
        pitch: 0.34,
        title: "4.2 Transformers & Attention",
        subtitle: "18 min · Five-Storey Spire",
        topicSlug: "transformers-attention",
      },
    ],
  },
  {
    id: "hondo",
    order: 5,
    kanji: "伍",
    name: "Hondō — Main Hall Sanctum",
    japaneseName: "本堂",
    sectionTitle: "Agentic AI & Scanned Knowledge Vault",
    categorySlug: "agentic-ai",
    description:
      "At the threshold of the Main Hall and golden Amida Buddha, explore ReAct tool-calling loops, multi-agent orchestration, and the Knowledge Vault.",
    cam: [10, 2.8, -11],
    shadow: [10, 4, -18, 65],
    initialYaw: 0,
    initialPitch: 0.12,
    nextLink: {
      targetStationId: "shoro",
      label: "Continue to Bell Tower Overlook (ML System Design)",
      yaw: 1.15,
      pitch: 0.02,
      flightVideoUrl: "/temple/flights/hondo_to_shoro.mp4",
      flightPosterUrl: "/temple/flights/hondo_to_shoro_poster.jpg",
    },
    topicSlugs: ["react-agent-loops", "multi-agent-rag"],
    inWorldMarks: [
      {
        id: "mark-react",
        kind: "lantern",
        yaw: -0.18,
        pitch: 0.12,
        title: "5.1 ReAct & Tool Loops",
        subtitle: "16 min · Sanctum Hanging Lantern",
        topicSlug: "react-agent-loops",
      },
      {
        id: "mark-rag",
        kind: "ema",
        yaw: 0.22,
        pitch: 0.1,
        title: "5.2 Multi-Agent & RAG",
        subtitle: "18 min · Karahafu Porch Plaque",
        topicSlug: "multi-agent-rag",
      },
    ],
  },
  {
    id: "shoro",
    order: 6,
    kanji: "六",
    name: "Shōrō — Bell Tower Overlook",
    japaneseName: "鐘楼",
    sectionTitle: "ML System Design & Case Studies",
    categorySlug: "ml-system-design",
    description:
      "Overlooking the entire Golden Temple precinct, architect Netflix-scale RecSys, sub-50ms Fraud Detection, Enterprise RAG, and Dynamic ETA.",
    cam: [40, 4.5, -24],
    shadow: [18, 3, -16, 75],
    initialYaw: -1.25,
    initialPitch: 0,
    topicSlugs: [
      "recommendation-system",
      "case-study-fraud-detection",
      "case-study-enterprise-rag",
      "case-study-dynamic-eta",
    ],
    inWorldMarks: [
      {
        id: "mark-recsys",
        kind: "bell",
        yaw: -1.1,
        pitch: 0.15,
        title: "6.1 RecSys (Netflix)",
        subtitle: "18 min · Shōrō Bronze Bell",
        topicSlug: "recommendation-system",
      },
      {
        id: "mark-fraud",
        kind: "lantern",
        yaw: -1.5,
        pitch: 0.0,
        title: "6.2 Fraud Detection",
        subtitle: "16 min · Main Hall Overlook",
        topicSlug: "case-study-fraud-detection",
      },
      {
        id: "mark-erag",
        kind: "ema",
        yaw: -0.8,
        pitch: -0.04,
        title: "6.3 Enterprise RAG",
        subtitle: "17 min · Precinct North Axis",
        topicSlug: "case-study-enterprise-rag",
      },
      {
        id: "mark-eta",
        kind: "lantern",
        yaw: -1.75,
        pitch: -0.06,
        title: "6.4 Dynamic ETA",
        subtitle: "16 min · Pagoda Horizon",
        topicSlug: "case-study-dynamic-eta",
      },
    ],
  },
];

export function getStationById(id: string): TempleStation | undefined {
  return TEMPLE_STATIONS.find((s) => s.id === id);
}
