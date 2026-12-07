"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  Globe,
  Search,
  Table2,
} from "lucide-react";
import {
  CURATED_WEB_RESOURCES,
  FOUNDATIONAL_BOOKS,
  RESEARCH_PLATFORMS,
} from "@/data/resources";
import {
  ALGORITHM_MATRIX,
  PROJECT_BLUEPRINTS,
  PYTHON_TRACK_DATA,
  SCANNED_ML_LIBRARIES,
} from "@/data/scannedKnowledgeBase";
import { cn } from "@/lib/utils";

type VaultTab =
  | "libraries"
  | "algorithms"
  | "python-tracks"
  | "projects"
  | "directory";

export default function ResourcesPage() {
  const [activeTab, setActiveTab] = useState<VaultTab>("libraries");
  const [searchQuery, setSearchQuery] = useState("");
  const [libCategory, setLibCategory] = useState<string>("All");

  const libCategories = [
    "All",
    "Deep Learning",
    "Tabular & Classical ML",
    "Data & Vectorization",
    "NLP & LLM Agents",
    "Vector Search & RAG",
    "Computer Vision",
    "MLOps, Tuning & XAI",
  ];

  const filteredLibs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return SCANNED_ML_LIBRARIES.filter((lib) => {
      const catMatch = libCategory === "All" || lib.category === libCategory;
      const textMatch =
        !q ||
        lib.name.toLowerCase().includes(q) ||
        lib.summary.toLowerCase().includes(q) ||
        lib.whenToUse.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [libCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="border-b border-[var(--border)] pb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-mono text-amber-400 mb-3">
          <Database className="h-3.5 w-3.5" />
          <span>蔵 · Scanned Knowledge Vault (12+ Authoritative Sources)</span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Scanned Python, ML Libraries & Study Notes Vault
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--muted-foreground)]">
          Extracted structured data from <span className="text-[var(--foreground)]">ml-tooling/best-of-ml-python</span>,{" "}
          <span className="text-[var(--foreground)]">ujjwalkarn/Machine-Learning-Tutorials</span>,{" "}
          <span className="text-[var(--foreground)]">josephmisiti/awesome-machine-learning</span>,{" "}
          <span className="text-[var(--foreground)]">ashishpatel26/500-AI-Projects</span>,{" "}
          <span className="text-[var(--foreground)]">Kaggle</span>,{" "}
          <span className="text-[var(--foreground)]">FreeCodeCamp</span>,{" "}
          <span className="text-[var(--foreground)]">Real Python</span>,{" "}
          <span className="text-[var(--foreground)]">Machine Learning Mastery</span>, and Official Docs.
        </p>

        {/* Tab Bar */}
        <div className="mt-6 flex flex-wrap gap-2">
          {[
            { id: "libraries", label: `ML Libraries (${SCANNED_ML_LIBRARIES.length})`, Icon: Cpu },
            { id: "algorithms", label: `Algorithm Matrix (${ALGORITHM_MATRIX.length})`, Icon: Table2 },
            { id: "python-tracks", label: "Python & Kaggle/FCC", Icon: Code2 },
            { id: "projects", label: "500+ Project Blueprints", Icon: FolderGit2 },
            { id: "directory", label: "All 12 Sources & Books", Icon: Globe },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id as VaultTab)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all",
                activeTab === id
                  ? "bg-red-600 text-white shadow-sm"
                  : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: SCANNED ML LIBRARIES */}
      {activeTab === "libraries" && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {libCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setLibCategory(c)}
                  className={cn(
                    "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                    libCategory === c
                      ? "bg-amber-500 text-black font-semibold"
                      : "border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter libraries..."
                className="bg-transparent text-xs outline-none w-44"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLibs.map((lib) => (
              <div
                key={lib.name}
                className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 space-y-3 hover:border-amber-500/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400">
                      {lib.category}
                    </span>
                    <h3 className="text-base font-bold">{lib.name}</h3>
                  </div>
                  <span className="rounded bg-[var(--muted)] px-2 py-0.5 text-[10px] font-mono text-[var(--muted-foreground)]">
                    {lib.installCmd}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-[var(--foreground)]/85">
                  {lib.summary}
                </p>
                <div className="text-xs text-[var(--muted-foreground)]">
                  <strong className="text-emerald-400">When to use:</strong>{" "}
                  {lib.whenToUse}
                </div>
                <pre className="rounded-lg bg-[#0b0b10] border border-[var(--border)] p-2.5 text-[11px] font-mono text-amber-200 overflow-x-auto">
                  {lib.snippet}
                </pre>
                <div className="text-[10px] font-mono text-[var(--muted-foreground)]">
                  Scanned from: {lib.sourceRepo}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: ALGORITHM COMPLEXITY & CHEAT MATRIX */}
      {activeTab === "algorithms" && (
        <section className="space-y-4">
          <div className="overflow-x-auto rounded-2xl border border-[var(--border)] bg-[var(--card)]">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--muted)]/50">
                  <th className="p-3.5 font-semibold">Algorithm</th>
                  <th className="p-3.5 font-semibold">Train Time</th>
                  <th className="p-3.5 font-semibold">Predict Time</th>
                  <th className="p-3.5 font-semibold">Bias / Variance</th>
                  <th className="p-3.5 font-semibold">Key Hyperparameters</th>
                  <th className="p-3.5 font-semibold">Trade-offs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]/60">
                {ALGORITHM_MATRIX.map((alg) => (
                  <tr key={alg.name} className="hover:bg-[var(--muted)]/25">
                    <td className="p-3.5 font-semibold text-amber-300">
                      <div>{alg.name}</div>
                      <div className="text-[10px] font-mono text-[var(--muted-foreground)]">
                        {alg.family}
                      </div>
                    </td>
                    <td className="p-3.5 font-mono">{alg.timeComplexityTrain}</td>
                    <td className="p-3.5 font-mono">{alg.timeComplexityPredict}</td>
                    <td className="p-3.5">{alg.biasVariance}</td>
                    <td className="p-3.5 font-mono text-[11px]">
                      {alg.keyHyperparams.join(", ")}
                    </td>
                    <td className="p-3.5 max-w-xs space-y-1">
                      <div className="text-emerald-400">+ {alg.pros}</div>
                      <div className="text-rose-400">- {alg.cons}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: PYTHON & KAGGLE / FREECODECAMP CURRICULA */}
      {activeTab === "python-tracks" && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PYTHON_TRACK_DATA.map((track) => (
            <div
              key={track.platform}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-4"
            >
              <div>
                <span className="rounded bg-red-600/15 border border-red-500/25 px-2 py-0.5 text-[10px] font-mono text-red-400">
                  {track.platform}
                </span>
                <h3 className="mt-2 text-base font-bold">{track.track}</h3>
              </div>

              <div>
                <div className="text-xs font-semibold text-amber-400 mb-1.5">
                  Core Topics Scanned
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--foreground)]/85">
                  {track.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-semibold text-emerald-400 mb-1.5">
                  Hands-On Projects
                </div>
                <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--muted-foreground)]">
                  {track.projects.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>

              <pre className="rounded-xl bg-[#0b0b10] border border-[var(--border)] p-3 text-[11px] font-mono text-emerald-300 overflow-x-auto">
                {track.codeRecipe}
              </pre>
            </div>
          ))}
        </section>
      )}

      {/* TAB 4: PROJECT BLUEPRINTS */}
      {activeTab === "projects" && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROJECT_BLUEPRINTS.map((bp) => (
            <div
              key={bp.title}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[10px] font-mono text-amber-400">
                  {bp.domain}
                </span>
                <span className="text-[10px] font-mono text-[var(--muted-foreground)]">
                  {bp.source}
                </span>
              </div>
              <h3 className="text-base font-bold">{bp.title}</h3>
              <p className="text-xs leading-relaxed text-[var(--foreground)]/85">
                {bp.architectureSummary}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {bp.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded bg-[var(--muted)] px-2 py-0.5 text-[11px] font-mono text-amber-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* TAB 5: FULL DIRECTORY OF 12 SOURCES, BOOKS & RESEARCH */}
      {activeTab === "directory" && (
        <div className="space-y-8">
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-400">
              <Globe className="h-4 w-4" />
              <span>All 12 Curated Python, Library & ML Note Sources</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CURATED_WEB_RESOURCES.map((res) => (
                <a
                  key={res.name}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-emerald-500/50 transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400">
                        {res.group}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                    </div>
                    <h3 className="mt-1 text-sm font-semibold group-hover:text-emerald-400">
                      {res.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-[var(--muted-foreground)] leading-relaxed">
                      {res.description}
                    </p>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {res.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-[var(--muted)] px-2 py-0.5 text-[10px] font-mono text-[var(--muted-foreground)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </a>
              ))}
            </div>
          </section>

          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
              <BookOpen className="h-4 w-4" />
              <span>Foundational Textbooks & Research Platforms</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {FOUNDATIONAL_BOOKS.map((book) => (
                <a
                  key={book.title}
                  href={book.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 hover:border-amber-500/50 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold">{book.title}</h3>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
                  </div>
                  <div className="text-xs font-mono text-[var(--muted-foreground)] mt-0.5">
                    {book.author}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-2">
                    {book.description}
                  </p>
                </a>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {RESEARCH_PLATFORMS.map((plat) => (
                <a
                  key={plat.name}
                  href={plat.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-3 hover:border-red-500/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <FlaskConical className="h-3.5 w-3.5 text-red-400" />
                      {plat.name}
                    </span>
                    <ExternalLink className="h-3 w-3 text-[var(--muted-foreground)]" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
