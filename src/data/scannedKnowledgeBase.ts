export interface LibraryEntry {
  name: string;
  category:
    | "Deep Learning"
    | "Tabular & Classical ML"
    | "Data & Vectorization"
    | "NLP & LLM Agents"
    | "Vector Search & RAG"
    | "Computer Vision"
    | "MLOps, Tuning & XAI";
  sourceRepo: string;
  installCmd: string;
  summary: string;
  whenToUse: string;
  snippet: string;
}

export interface AlgorithmCheatEntry {
  name: string;
  family: "Supervised" | "Ensemble" | "Unsupervised" | "Deep Learning";
  timeComplexityTrain: string;
  timeComplexityPredict: string;
  biasVariance: string;
  keyHyperparams: string[];
  pros: string;
  cons: string;
  sourceRef: string;
}

export interface PythonTrackModule {
  platform: "Kaggle Learn" | "FreeCodeCamp" | "Python.org" | "Real Python" | "LearnPython.org";
  track: string;
  topics: string[];
  projects: string[];
  codeRecipe: string;
}

export interface ProjectBlueprint {
  title: string;
  domain: "Tabular & FinTech" | "NLP & LLM" | "Computer Vision" | "Time Series" | "Recommender";
  stack: string[];
  source: string;
  architectureSummary: string;
}

export const SCANNED_ML_LIBRARIES: LibraryEntry[] = [
  {
    name: "PyTorch",
    category: "Deep Learning",
    sourceRepo: "ml-tooling/best-of-ml-python · Official Docs",
    installCmd: "pip install torch torchvision",
    summary: "Dynamic define-by-run tensor computation with CUDA acceleration, Autograd, and torch.compile JIT.",
    whenToUse: "Custom neural architectures, Transformers, GNNs, and research-to-production training.",
    snippet: "model = torch.compile(MyTransformer().cuda())",
  },
  {
    name: "JAX",
    category: "Deep Learning",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install jax jaxlib",
    summary: "Composable function transformations (jit, grad, vmap, pmap) over XLA for TPU/GPU clusters.",
    whenToUse: "High-speed scientific ML, RL rollouts, and custom vmap/grad physics-informed networks.",
    snippet: "grad_fn = jax.jit(jax.grad(loss_fn))",
  },
  {
    name: "TensorFlow / Keras",
    category: "Deep Learning",
    sourceRepo: "Official Docs · awesome-machine-learning",
    installCmd: "pip install tensorflow",
    summary: "Production ecosystem with SavedModel, TFX pipelines, and multi-backend Keras 3.",
    whenToUse: "Edge deployment (TFLite), browser inference (TF.js), and enterprise TFX pipelines.",
    snippet: "model = keras.Sequential([keras.layers.Dense(64, activation='relu')])",
  },
  {
    name: "Scikit-Learn",
    category: "Tabular & Classical ML",
    sourceRepo: "Official User Guide · Machine Learning Mastery",
    installCmd: "pip install scikit-learn",
    summary: "Unified Estimator/Transformer API for regression, classification, clustering, PCA, and Pipelines.",
    whenToUse: "Baseline modeling, tabular ML, cross-validation, and leak-free preprocessing pipelines.",
    snippet: "pipe = make_pipeline(StandardScaler(), LogisticRegression(C=1.0))",
  },
  {
    name: "XGBoost",
    category: "Tabular & Classical ML",
    sourceRepo: "ml-tooling/best-of-ml-python · awesome-machine-learning",
    installCmd: "pip install xgboost",
    summary: "Regularized second-order gradient boosted decision trees with GPU histogram splitting.",
    whenToUse: "Structured/tabular competitions, fraud scoring, credit risk, and ranking.",
    snippet: "xgb.XGBClassifier(tree_method='hist', n_estimators=500, learning_rate=0.05)",
  },
  {
    name: "LightGBM",
    category: "Tabular & Classical ML",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install lightgbm",
    summary: "Leaf-wise tree growth with GOSS and Exclusive Feature Bundling for ultra-fast training on 10M+ rows.",
    whenToUse: "Large-scale tabular datasets with high cardinality and tight training latency budgets.",
    snippet: "lgb.LGBMRegressor(num_leaves=63, colsample_bytree=0.8)",
  },
  {
    name: "CatBoost",
    category: "Tabular & Classical ML",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install catboost",
    summary: "Symmetric oblivious trees with ordered target statistics for native categorical feature handling.",
    whenToUse: "Datasets dominated by raw categorical features without manual one-hot encoding.",
    snippet: "CatBoostClassifier(cat_features=['merchant_id', 'country'])",
  },
  {
    name: "NumPy",
    category: "Data & Vectorization",
    sourceRepo: "Real Python · FreeCodeCamp",
    installCmd: "pip install numpy",
    summary: "Contiguous C-backed N-dimensional arrays, broadcasting, and BLAS/LAPACK linear algebra.",
    whenToUse: "Every numerical computation, custom loss functions, SVD, and matrix transformations.",
    snippet: "U, S, Vt = np.linalg.svd(X, full_matrices=False)",
  },
  {
    name: "Pandas",
    category: "Data & Vectorization",
    sourceRepo: "Kaggle Learn · FreeCodeCamp · Real Python",
    installCmd: "pip install pandas",
    summary: "Expressive DataFrames for ETL, time-series resampling, groupby aggregations, and SQL-like joins.",
    whenToUse: "Exploratory Data Analysis (EDA), feature engineering on datasets < 10GB.",
    snippet: "df.groupby('user_id', as_index=False)['amount'].agg(['mean', 'std'])",
  },
  {
    name: "Polars",
    category: "Data & Vectorization",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install polars",
    summary: "Rust-powered, multi-threaded Apache Arrow DataFrame engine with lazy query optimization.",
    whenToUse: "10x–30x faster ETL than Pandas on large Parquet files.",
    snippet: "pl.scan_parquet('events/*.parquet').filter(pl.col('amount') > 0).collect()",
  },
  {
    name: "Hugging Face Transformers",
    category: "NLP & LLM Agents",
    sourceRepo: "ml-tooling/best-of-ml-python · Hugging Face",
    installCmd: "pip install transformers accelerate",
    summary: "Standard interface for 500k+ pretrained LLMs, vision transformers, tokenizers, and LoRA/PEFT.",
    whenToUse: "Fine-tuning, embeddings, cross-encoder reranking, and multimodal inference.",
    snippet: "AutoModelForCausalLM.from_pretrained('meta-llama/Meta-Llama-3-8B')",
  },
  {
    name: "vLLM",
    category: "NLP & LLM Agents",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install vllm",
    summary: "High-throughput LLM serving engine with PagedAttention and continuous batching.",
    whenToUse: "Production LLM inference requiring high QPS and low Time-To-First-Token (TTFT).",
    snippet: "llm = LLM(model='Qwen/Qwen2.5-7B-Instruct', quantization='fp8')",
  },
  {
    name: "SpaCy",
    category: "NLP & LLM Agents",
    sourceRepo: "awesome-machine-learning · Real Python",
    installCmd: "pip install spacy",
    summary: "Industrial-strength Cython NLP pipeline for tokenization, NER, POS tagging, and dependency parsing.",
    whenToUse: "Fast deterministic entity extraction, PII redaction, and document preprocessing.",
    snippet: "nlp = spacy.load('en_core_web_sm'); doc = nlp(text)",
  },
  {
    name: "FAISS",
    category: "Vector Search & RAG",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install faiss-cpu",
    summary: "Meta AI's C++/CUDA library for billion-scale HNSW, IVF-PQ, and exact similarity search.",
    whenToUse: "In-process embedding retrieval and Two-Tower candidate generation.",
    snippet: "index = faiss.IndexHNSWFlat(128, 32); index.add(embeddings)",
  },
  {
    name: "Qdrant / Chroma",
    category: "Vector Search & RAG",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install qdrant-client chromadb",
    summary: "Production vector databases supporting HNSW + payload pre-filtering (RBAC) and hybrid sparse/dense search.",
    whenToUse: "Enterprise RAG requiring metadata ACL filtering and persistent storage.",
    snippet: "client.query_points(collection_name='docs', query=vec, limit=10)",
  },
  {
    name: "OpenCV & Albumentations",
    category: "Computer Vision",
    sourceRepo: "ml-tooling/best-of-ml-python · awesome-machine-learning",
    installCmd: "pip install opencv-python albumentations",
    summary: "Real-time C++ image/video transforms and fast stochastic augmentation pipelines.",
    whenToUse: "Object detection, segmentation, and medical imaging preprocessing.",
    snippet: "aug = A.Compose([A.RandomCrop(256, 256), A.HorizontalFlip(p=0.5)])",
  },
  {
    name: "MLflow & Weights & Biases",
    category: "MLOps, Tuning & XAI",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install mlflow wandb",
    summary: "Experiment tracking, artifact lineage, model registry, and evaluation dashboards.",
    whenToUse: "Reproducible training runs, hyperparameter comparisons, and production model promotion.",
    snippet: "with mlflow.start_run(): mlflow.log_metric('val_auc', 0.942)",
  },
  {
    name: "Optuna",
    category: "MLOps, Tuning & XAI",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install optuna",
    summary: "Define-by-run Bayesian hyperparameter optimization (TPE) with median pruning.",
    whenToUse: "Automated hyperparameter search for XGBoost, LightGBM, and PyTorch.",
    snippet: "study = optuna.create_study(direction='maximize'); study.optimize(obj, n_trials=50)",
  },
  {
    name: "SHAP",
    category: "MLOps, Tuning & XAI",
    sourceRepo: "ml-tooling/best-of-ml-python",
    installCmd: "pip install shap",
    summary: "Game-theoretic Shapley values with exact TreeSHAP in polynomial time for model explainability.",
    whenToUse: "Regulatory FinTech/Healthcare auditing and debugging feature attribution.",
    snippet: "explainer = shap.TreeExplainer(xgb_model); shap_values = explainer(X_test)",
  },
];

export const ALGORITHM_MATRIX: AlgorithmCheatEntry[] = [
  {
    name: "Linear / Ridge Regression",
    family: "Supervised",
    timeComplexityTrain: "O(nd² + d³) or O(k·nd)",
    timeComplexityPredict: "O(d)",
    biasVariance: "High Bias / Low Variance",
    keyHyperparams: ["alpha (L2 λ)", "fit_intercept"],
    pros: "Closed-form global optimum, interpretable coefficients, ultra-fast inference.",
    cons: "Cannot capture non-linear interactions without manual feature crosses.",
    sourceRef: "ujjwalkarn/Machine-Learning-Tutorials · Machine Learning Mastery",
  },
  {
    name: "Logistic Regression",
    family: "Supervised",
    timeComplexityTrain: "O(k·nd)",
    timeComplexityPredict: "O(d)",
    biasVariance: "High Bias / Low Variance",
    keyHyperparams: ["C (1/λ)", "penalty (l1/l2)", "class_weight"],
    pros: "Well-calibrated probabilities via log-loss; ideal baseline for binary classification.",
    cons: "Assumes linear decision boundary in feature space.",
    sourceRef: "Scikit-Learn User Guide · Machine Learning Mastery",
  },
  {
    name: "Support Vector Machine (RBF Kernel)",
    family: "Supervised",
    timeComplexityTrain: "O(n²·d) to O(n³)",
    timeComplexityPredict: "O(n_sv · d)",
    biasVariance: "Low Bias / Tunable Variance",
    keyHyperparams: ["C", "gamma", "kernel"],
    pros: "Strong margin maximization in high-dimensional small/medium datasets.",
    cons: "Does not scale beyond ~100k rows; probabilities require Platt scaling.",
    sourceRef: "ujjwalkarn/Machine-Learning-Tutorials",
  },
  {
    name: "Random Forest",
    family: "Ensemble",
    timeComplexityTrain: "O(M · n log n · √d)",
    timeComplexityPredict: "O(M · depth)",
    biasVariance: "Low Variance / Moderate Bias",
    keyHyperparams: ["n_estimators", "max_depth", "max_features"],
    pros: "Parallelizable, invariant to feature scaling, resistant to overfitting.",
    cons: "Large model memory footprint; weaker than GBDT on subtle tabular residuals.",
    sourceRef: "Kaggle Learn · Machine Learning Mastery",
  },
  {
    name: "XGBoost / LightGBM",
    family: "Ensemble",
    timeComplexityTrain: "O(M · n · d · bins)",
    timeComplexityPredict: "O(M · depth)",
    biasVariance: "Low Bias / Controlled Variance",
    keyHyperparams: ["learning_rate", "max_depth", "subsample", "reg_lambda"],
    pros: "SOTA on tabular data, handles missing values natively, second-order Newton splits.",
    cons: "Sensitive to overfitting noisy targets if learning_rate/depth are untuned.",
    sourceRef: "ml-tooling/best-of-ml-python · Towards Data Science",
  },
  {
    name: "K-Means Clustering",
    family: "Unsupervised",
    timeComplexityTrain: "O(k · n · d · iters)",
    timeComplexityPredict: "O(k · d)",
    biasVariance: "N/A (Centroid Partition)",
    keyHyperparams: ["n_clusters (k)", "init='k-means++'"],
    pros: "Simple, fast quantization (used inside IVF vector indexes).",
    cons: "Assumes spherical equal-variance clusters; sensitive to outliers.",
    sourceRef: "Scikit-Learn User Guide",
  },
  {
    name: "Transformer (Self-Attention)",
    family: "Deep Learning",
    timeComplexityTrain: "O(T² · d + T · d²)",
    timeComplexityPredict: "O(T · d) per token (KV-cache)",
    biasVariance: "Very Low Bias / Scales with Data",
    keyHyperparams: ["d_model", "n_heads", "n_layers", "dropout"],
    pros: "Parallelizable training, O(1) path length across long sequences.",
    cons: "Quadratic memory without FlashAttention; requires large data/compute.",
    sourceRef: "PyTorch Docs · ujjwalkarn/Machine-Learning-Tutorials",
  },
];

export const PYTHON_TRACK_DATA: PythonTrackModule[] = [
  {
    platform: "FreeCodeCamp",
    track: "Scientific Computing & Data Analysis with Python (300h)",
    topics: [
      "Control Flow, Functions, Try/Except Error Handling",
      "OOP (Classes, Inheritance, Encapsulation) & Regular Expressions",
      "NumPy Vectorization, Boolean Indexing & Matrix Stats",
      "Pandas Cleaning, GroupBy, Joins, Matplotlib & Seaborn",
    ],
    projects: [
      "Arithmetic Formatter & Time Calculator",
      "Budget App (OOP) & Probability Calculator",
      "Demographic Data Analyzer & Medical Data Visualizer",
      "Sea Level Predictor (scipy.stats linear regression)",
    ],
    codeRecipe: `import pandas as pd\nfrom scipy.stats import linregress\n\nres = linregress(df["Year"], df["CSIRO Adjusted Sea Level"])\npred_2050 = res.slope * 2050 + res.intercept`,
  },
  {
    platform: "Kaggle Learn",
    track: "Pandas & Intro to Machine Learning Micro-Courses",
    topics: [
      "Creating, Reading, Writing CSV/JSON & loc/iloc Indexing",
      "Summary Functions, .map(), .apply(), .groupby() & Missing Values",
      "train_test_split, MAE Validation & Underfitting vs Overfitting",
      "Decision Trees, Random Forests & Kaggle Competition Pipelines",
    ],
    projects: [
      "Titanic Survival Prediction Pipeline",
      "Housing Prices Cross-Validation & Tree Depth Tuning",
    ],
    codeRecipe: `from sklearn.ensemble import RandomForestRegressor\nfrom sklearn.metrics import mean_absolute_error\n\nrf = RandomForestRegressor(n_estimators=200, random_state=42).fit(X_tr, y_tr)\nprint("Val MAE:", mean_absolute_error(y_val, rf.predict(X_val)))`,
  },
  {
    platform: "Real Python",
    track: "In-Depth Python Internals, NumPy & Pandas Mastery",
    topics: [
      "Generators, Iterators, Context Managers & Decorators",
      "NumPy Strides, Broadcasting & Vectorized Ufuncs",
      "Idiomatic Pandas Method Chaining (.assign, .pipe, .query)",
    ],
    projects: [
      "Zero-Copy Memory-Mapped Array Processing",
      "Clean Method-Chained Feature Engineering Pipeline",
    ],
    codeRecipe: `clean_df = (\n    raw_df.dropna(subset=["price"])\n          .assign(log_price=lambda d: np.log1p(d["price"]))\n          .query("log_price > 0")\n)`,
  },
  {
    platform: "Python.org",
    track: "Official Standard Library & Beginner's Guide",
    topics: [
      "collections (Counter, defaultdict, deque), itertools, functools",
      "dataclasses, typing (Protocol, TypeVar, Iterator), pathlib",
      "asyncio, concurrent.futures & memory profiling",
    ],
    projects: [
      "Type-Safe ML Config Loader with dataclasses",
      "Streaming JSONL Corpus Tokenizer with itertools.islice",
    ],
    codeRecipe: `from collections import Counter\nfrom itertools import islice\n\ntop_tokens = Counter(tok for row in islice(stream, 10_000) for tok in row.split()).most_common(50)`,
  },
];

export const PROJECT_BLUEPRINTS: ProjectBlueprint[] = [
  {
    title: "Real-Time Credit Card Fraud Detector",
    domain: "Tabular & FinTech",
    stack: ["XGBoost", "SHAP", "Kafka", "Redis", "FastAPI"],
    source: "ashishpatel26/500-AI-Projects · Machine Learning Mastery",
    architectureSummary: "Handles 0.1% class imbalance with scale_pos_weight, Flink velocity windows, and TreeSHAP reason codes.",
  },
  {
    title: "Hybrid Enterprise RAG Knowledge Copilot",
    domain: "NLP & LLM",
    stack: ["Hugging Face", "Qdrant", "BM25", "vLLM", "RAGAS"],
    source: "ml-tooling/best-of-ml-python · Towards Data Science",
    architectureSummary: "Pre-filtered RBAC retrieval combining sparse BM25 + dense embeddings via RRF and Cross-Encoder reranking.",
  },
  {
    title: "Real-Time Defect & PPE Vision Inspector",
    domain: "Computer Vision",
    stack: ["PyTorch", "YOLOv8", "Albumentations", "ONNX Runtime"],
    source: "ashishpatel26/500-AI-Projects",
    architectureSummary: "Quantized INT8 ONNX model running edge camera inference at 60 FPS with Albumentations augmentation.",
  },
  {
    title: "Multi-Horizon Demand & Energy Forecaster",
    domain: "Time Series",
    stack: ["LightGBM", "Polars", "Optuna", "MLflow"],
    source: "Machine Learning Mastery · Kaggle Learn",
    architectureSummary: "Lag/rolling-window features with TimeSeriesSplit CV and Pinball quantile intervals (p10/p50/p90).",
  },
  {
    title: "Two-Tower Personalized Content Recommender",
    domain: "Recommender",
    stack: ["PyTorch", "FAISS HNSW", "Feast", "Redis"],
    source: "Towards Data Science · awesome-machine-learning",
    architectureSummary: "Decoupled user/item encoders with LogQ in-batch negatives, HNSW retrieval, and MMR slate diversity.",
  },
];
