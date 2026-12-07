import React from "react";
import Link from "next/link";
import { BookOpen, Compass, ExternalLink, FlaskConical, Globe } from "lucide-react";
import {
  CURATED_WEB_RESOURCES,
  FOUNDATIONAL_BOOKS,
  RESEARCH_PLATFORMS,
} from "@/data/resources";
import { getRecommendedResourcesForModule } from "@/lib/kb-data";

interface ReferenceResourcesProps {
  category: string;
}

export function ReferenceResources({ category }: ReferenceResourcesProps) {
  const recommendedHub = getRecommendedResourcesForModule(category, 6);
  const relevantBooks = FOUNDATIONAL_BOOKS.filter((b) =>
    b.categories.includes(category)
  );
  const booksToShow =
    relevantBooks.length > 0 ? relevantBooks : FOUNDATIONAL_BOOKS.slice(0, 3);

  const relevantWeb = CURATED_WEB_RESOURCES.filter((r) =>
    r.categories.includes(category)
  );
  const webToShow =
    relevantWeb.length > 0 ? relevantWeb : CURATED_WEB_RESOURCES.slice(0, 4);

  return (
    <section
      id="reference-resources"
      className="my-10 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 space-y-6"
    >
      <div className="border-b border-[var(--border)] pb-3">
        <h2 className="text-lg font-bold tracking-tight">
          Reference Resources & Research Integration
        </h2>
        <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
          Authoritative textbooks, curated Python/ML repositories, and research platforms for deeper study.
        </p>
      </div>

      {/* Books & Literature */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-3">
          <BookOpen className="h-3.5 w-3.5" />
          <span>Foundational Textbooks & Literature</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {booksToShow.map((book) => (
            <a
              key={book.title}
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5 hover:border-indigo-500/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-semibold group-hover:text-indigo-400 transition-colors">
                  {book.title}
                </h3>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
              </div>
              <div className="text-xs font-mono text-[var(--muted-foreground)] mt-0.5">
                {book.author}
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-2 leading-relaxed">
                {book.description}
              </p>
            </a>
          ))}
        </div>
      </div>

      {/* Curated Websites, Libraries & GitHub Notes */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
          <Globe className="h-3.5 w-3.5" />
          <span>Curated Python, Library & ML Note Repositories</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {webToShow.map((res) => (
            <a
              key={res.name}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5 hover:border-emerald-500/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-mono uppercase text-emerald-400">
                    {res.group}
                  </span>
                  <h3 className="text-sm font-semibold group-hover:text-emerald-400 transition-colors">
                    {res.name}
                  </h3>
                </div>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--muted-foreground)]" />
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-1.5 leading-relaxed">
                {res.description}
              </p>
            </a>
          ))}
        </div>
      </div>

      {/* Research Platforms */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-3">
          <FlaskConical className="h-3.5 w-3.5" />
          <span>Research Platforms & Case Study Benchmarks</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {RESEARCH_PLATFORMS.map((plat) => (
            <a
              key={plat.name}
              href={plat.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3 hover:border-amber-500/50 transition-colors"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-semibold group-hover:text-amber-400 transition-colors">
                  {plat.name}
                </span>
                <ExternalLink className="h-3 w-3 shrink-0 text-[var(--muted-foreground)]" />
              </div>
              <p className="text-[11px] text-[var(--muted-foreground)] mt-1 line-clamp-2">
                {plat.description}
              </p>
            </a>
          ))}
        </div>
      </div>
      {/* Knowledge Hub Recommended Resources */}
      {recommendedHub.length > 0 && (
        <div>
          <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#c9a24d] mb-3">
            <span className="flex items-center gap-2">
              <Compass className="h-3.5 w-3.5" />
              <span>Recommended Hub Notes, Repos & Papers ({category})</span>
            </span>
            <Link href="/explore" className="text-[11px] hover:underline">
              Explore Full Database →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendedHub.map((item) => {
              const href = item.url.startsWith("/topics/")
                ? item.url
                : `/resources/${encodeURIComponent(item.id)}`;
              return (
                <Link
                  key={item.id}
                  href={href}
                  className="group rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-3.5 hover:border-[#c9a24d]/60 transition-colors"
                >
                  <div className="text-[10px] font-mono uppercase text-[#c9a24d]">
                    {item.type.replace("_", " ")} · {item.difficulty} · {item.source}
                  </div>
                  <h3 className="text-sm font-semibold group-hover:text-[#c9a24d] mt-1 line-clamp-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1 line-clamp-2">
                    {item.summary}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
