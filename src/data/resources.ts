export interface BookResource {
  title: string;
  author: string;
  description: string;
  url: string;
  categories: string[];
}

export interface CuratedWebResource {
  name: string;
  group: "Python Programming" | "Python Libraries" | "ML Notes & GitHub Repos";
  url: string;
  description: string;
  tags: string[];
  categories: string[];
}

export interface ResearchPlatform {
  name: string;
  url: string;
  description: string;
  searchTemplate?: string;
}

export const FOUNDATIONAL_BOOKS: BookResource[] = [
  {
    title: "Pattern Recognition and Machine Learning",
    author: "Christopher M. Bishop",
    description:
      "The gold-standard Bayesian and probabilistic treatment of core ML, linear models, graphical models, and EM.",
    url: "https://www.microsoft.com/en-us/research/people/cmbishop/prml-book/",
    categories: ["mathematics", "core-ml", "deep-learning"],
  },
  {
    title: "Deep Learning",
    author: "Ian Goodfellow, Yoshua Bengio, Aaron Courville",
    description:
      "Comprehensive mathematical foundation for MLPs, backpropagation, optimization, CNNs, and sequence models.",
    url: "https://www.deeplearningbook.org/",
    categories: ["mathematics", "core-ml", "deep-learning"],
  },
  {
    title: "Mathematics for Machine Learning",
    author: "Marc Peter Deisenroth, A. Aldo Faisal, Cheng Soon Ong",
    description:
      "Bridges pure linear algebra, vector calculus, and probability directly to PCA, GMMs, and SVMs.",
    url: "https://mml-book.github.io/",
    categories: ["mathematics", "core-ml"],
  },
  {
    title: "Designing Machine Learning Systems",
    author: "Chip Huyen",
    description:
      "End-to-end production ML engineering: feature stores, data drift, continuous training, and latency trade-offs.",
    url: "https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/",
    categories: ["ml-system-design", "agentic-ai", "python-libraries"],
  },
  {
    title: "Probabilistic Machine Learning: An Introduction",
    author: "Kevin P. Murphy",
    description:
      "Modern unified reference covering statistics, optimization, deep learning, and decision theory.",
    url: "https://probml.github.io/pml-book/book1.html",
    categories: ["mathematics", "core-ml", "deep-learning"],
  },
  {
    title: "Python Data Science Handbook",
    author: "Jake VanderPlas",
    description:
      "Essential guide to IPython, NumPy vectorization, Pandas DataFrames, Matplotlib, and Scikit-Learn.",
    url: "https://jakevdp.github.io/PythonDataScienceHandbook/",
    categories: ["python-libraries", "core-ml"],
  },
];

export const CURATED_WEB_RESOURCES: CuratedWebResource[] = [
  // Best Websites for Python Programming
  {
    name: "Kaggle",
    group: "Python Programming",
    url: "https://www.kaggle.com/learn",
    description:
      "Ideal for data-centric Python. Free, interactive micro-courses on Python, Pandas, and ML, plus a massive community sharing Notebooks and datasets.",
    tags: ["Interactive", "Notebooks", "Datasets"],
    categories: ["python-libraries", "core-ml", "deep-learning"],
  },
  {
    name: "Python.org Official Documentation",
    group: "Python Programming",
    url: "https://docs.python.org/3/",
    description:
      "The official documentation and Beginner's Guide—the most accurate reference for core Python syntax, data structures, and built-in modules.",
    tags: ["Official Docs", "Reference"],
    categories: ["python-libraries"],
  },
  {
    name: "FreeCodeCamp",
    group: "Python Programming",
    url: "https://www.freecodecamp.org/learn/",
    description:
      "Extensive, free, project-based certifications including a 300-hour Scientific Computing and Data Analysis with Python curriculum.",
    tags: ["Certification", "Projects", "Free"],
    categories: ["python-libraries", "mathematics"],
  },
  {
    name: "LearnPython.org",
    group: "Python Programming",
    url: "https://www.learnpython.org/",
    description:
      "Interactive, browser-based environment to practice basic and advanced Python syntax immediately without local installation.",
    tags: ["Browser IDE", "Interactive"],
    categories: ["python-libraries"],
  },

  // Best Resources for Python Libraries
  {
    name: "ml-tooling/best-of-ml-python",
    group: "Python Libraries",
    url: "https://github.com/ml-tooling/best-of-ml-python",
    description:
      "A highly curated, weekly-updated GitHub repository ranking over 900 Python libraries specifically for machine learning and data science.",
    tags: ["GitHub", "900+ Libraries", "Ranked"],
    categories: ["python-libraries", "core-ml", "ml-system-design"],
  },
  {
    name: "Real Python",
    group: "Python Libraries",
    url: "https://realpython.com/",
    description:
      "Widely considered the gold standard for in-depth, high-quality tutorials on Python internals, NumPy, Pandas, and Matplotlib.",
    tags: ["Tutorials", "NumPy", "Pandas"],
    categories: ["python-libraries"],
  },
  {
    name: "Official Library Docs (Scikit-Learn, PyTorch, TensorFlow)",
    group: "Python Libraries",
    url: "https://pytorch.org/docs/stable/index.html",
    description:
      "Structured like textbooks with extensive tutorial sections and API guarantees that often outperform third-party courses.",
    tags: ["PyTorch", "Scikit-Learn", "TensorFlow"],
    categories: ["python-libraries", "core-ml", "deep-learning"],
  },

  // Best Websites & GitHub Repos for ML Notes
  {
    name: "ujjwalkarn/Machine-Learning-Tutorials",
    group: "ML Notes & GitHub Repos",
    url: "https://github.com/ujjwalkarn/Machine-Learning-Tutorials",
    description:
      "Comprehensive GitHub repository collecting machine learning and deep learning tutorials, articles, and detailed study notes.",
    tags: ["GitHub", "Study Notes", "Deep Learning"],
    categories: ["mathematics", "core-ml", "deep-learning"],
  },
  {
    name: "Towards Data Science (Medium)",
    group: "ML Notes & GitHub Repos",
    url: "https://towardsdatascience.com/",
    description:
      "Premier publication for data science concepts, filled with study notes, math breakdowns, and intuitive explanations of complex algorithms.",
    tags: ["Articles", "Math Breakdowns"],
    categories: ["core-ml", "deep-learning", "agentic-ai", "ml-system-design"],
  },
  {
    name: "Machine Learning Mastery",
    group: "ML Notes & GitHub Repos",
    url: "https://machinelearningmastery.com/",
    description:
      "Created by Jason Brownlee; famous for its top-down, practical approach to applied ML with plain-English notes and step-by-step code templates.",
    tags: ["Applied ML", "Code Templates"],
    categories: ["core-ml", "python-libraries", "deep-learning"],
  },
  {
    name: "josephmisiti/awesome-machine-learning",
    group: "ML Notes & GitHub Repos",
    url: "https://github.com/josephmisiti/awesome-machine-learning",
    description:
      "A massive curated list of machine learning frameworks, libraries, and production software organized by programming language.",
    tags: ["GitHub", "Frameworks", "Awesome List"],
    categories: ["core-ml", "ml-system-design", "python-libraries"],
  },
  {
    name: "ashishpatel26/500-AI-Machine-learning-Projects",
    group: "ML Notes & GitHub Repos",
    url: "https://github.com/ashishpatel26/500-AI-Machine-learning-Deep-learning-Computer-vision-NLP-Projects-with-code",
    description:
      "Over 500 ML, Deep Learning, Computer Vision, and NLP projects with full source code for learning by reading real implementations.",
    tags: ["GitHub", "500+ Projects", "Source Code"],
    categories: ["deep-learning", "core-ml", "agentic-ai", "ml-system-design"],
  },
];

export const RESEARCH_PLATFORMS: ResearchPlatform[] = [
  {
    name: "arXiv (cs.LG / stat.ML)",
    url: "https://arxiv.org/list/cs.LG/recent",
    description:
      "Preprint server for the latest breakthroughs in machine learning, optimization, and foundation models.",
  },
  {
    name: "Papers With Code",
    url: "https://paperswithcode.com/",
    description:
      "Free, open resource connecting ML research papers directly with official GitHub code and SOTA benchmark leaderboards.",
  },
  {
    name: "Hugging Face Hub & Papers",
    url: "https://huggingface.co/papers",
    description:
      "Open-source ecosystem for transformers, datasets, agent frameworks, and daily curated ML research papers.",
  },
  {
    name: "Google Scholar",
    url: "https://scholar.google.com/",
    description:
      "Citation graph and academic search engine for tracing seminal ML papers and empirical system design studies.",
  },
];
