import fs from "node:fs/promises";
import path from "node:path";
import React from "react";
import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import type { TocHeading } from "@/components/shell/TopicSplitLayout";
import { TheoryBlock } from "@/components/mdx/TheoryBlock";
import { DefinitionBox } from "@/components/mdx/DefinitionBox";
import { CodeTerminal } from "@/components/mdx/CodeTerminal";
import { LinearRegressionVisualizer } from "@/components/visualizers/LinearRegressionVisualizer";
import { GradientDescentVisualizer } from "@/components/visualizers/GradientDescentVisualizer";
import { NeuralNetworkMLPVisualizer } from "@/components/visualizers/NeuralNetworkMLPVisualizer";
import { SystemArchitectureFlow } from "@/components/systems/SystemArchitectureFlow";
import { AgentLoopVisualizer } from "@/components/agentic/AgentLoopVisualizer";
import {
  PracticeEngine,
  type PracticeQuestion,
} from "@/components/practice/PracticeEngine";
import { ReferenceResources } from "@/components/resources/ReferenceResources";

export interface TopicFrontmatter {
  title: string;
  crispSummary: string;
  pointsToRemember: string[];
  questions?: PracticeQuestion[];
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    return extractText(props.children);
  }
  return "";
}

export function extractHeadingsFromMdx(source: string): TocHeading[] {
  const lines = source.split(/\r?\n/);
  const headings: TocHeading[] = [];
  let inCodeFence = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (match) {
      const level = match[1].length;
      const rawText = match[2].replace(/`/g, "").trim();
      headings.push({
        id: slugifyHeading(rawText),
        text: rawText,
        level,
      });
    }
  }
  return headings;
}

const mdxComponents = {
  TheoryBlock,
  DefinitionBox,
  CodeTerminal,
  LinearRegressionVisualizer,
  GradientDescentVisualizer,
  NeuralNetworkMLPVisualizer,
  SystemArchitectureFlow,
  AgentLoopVisualizer,
  PracticeEngine,
  ReferenceResources,
  h2: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const id = slugifyHeading(extractText(children));
    return (
      <h2
        id={id}
        className="mt-10 mb-4 scroll-mt-20 border-b border-[var(--border)] pb-2 text-xl sm:text-2xl font-bold tracking-tight text-[var(--foreground)]"
        {...props}
      >
        {children}
      </h2>
    );
  },
  h3: ({ children, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => {
    const id = slugifyHeading(extractText(children));
    return (
      <h3
        id={id}
        className="mt-7 mb-3 scroll-mt-20 text-lg font-semibold tracking-tight text-[var(--foreground)]"
        {...props}
      >
        {children}
      </h3>
    );
  },
  p: ({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement>) => (
    <p
      className="my-3 text-[15.5px] leading-8 text-[var(--foreground)]/90"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }: React.HTMLAttributes<HTMLUListElement>) => (
    <ul
      className="my-3 list-disc pl-6 space-y-2 text-[15px] leading-7 text-[var(--foreground)]/90"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: React.HTMLAttributes<HTMLOListElement>) => (
    <ol
      className="my-3 list-decimal pl-6 space-y-2 text-[15px] leading-7 text-[var(--foreground)]/90"
      {...props}
    >
      {children}
    </ol>
  ),
  table: ({ children, ...props }: React.HTMLAttributes<HTMLTableElement>) => (
    <div className="my-6 overflow-x-auto rounded-xl border border-[var(--border)]">
      <table className="w-full text-left text-xs sm:text-sm" {...props}>
        {children}
      </table>
    </div>
  ),
  th: ({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <th
      className="border-b border-[var(--border)] bg-[var(--muted)]/60 px-4 py-2.5 font-semibold text-[var(--foreground)]"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }: React.HTMLAttributes<HTMLTableCellElement>) => (
    <td
      className="border-b border-[var(--border)]/60 px-4 py-2.5 text-[var(--foreground)]/85"
      {...props}
    >
      {children}
    </td>
  ),
  blockquote: ({
    children,
    ...props
  }: React.HTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      className="my-5 border-l-4 border-indigo-500 bg-indigo-500/5 px-4 py-3 text-sm italic text-[var(--foreground)]/85 rounded-r-lg"
      {...props}
    >
      {children}
    </blockquote>
  ),
};

export async function loadTopicMdx(category: string, slug: string) {
  const filePath = path.join(
    process.cwd(),
    "src",
    "content",
    category,
    `${slug}.mdx`
  );

  const raw = await fs.readFile(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = data as TopicFrontmatter;
  const headings = extractHeadingsFromMdx(content);

  // Append Practice Engine & Reference Resources headings to TOC
  if (frontmatter.questions && frontmatter.questions.length > 0) {
    headings.push({
      id: "practice-engine",
      text: "Practice Engine",
      level: 2,
    });
  }
  headings.push({
    id: "reference-resources",
    text: "Reference Resources",
    level: 2,
  });

  const { content: compiledContent } = await compileMDX({
    source: content,
    components: mdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeKatex],
      },
    },
  });

  return {
    frontmatter,
    headings,
    compiledContent,
  };
}

export async function loadKbNoteMdx(slug: string) {
  const filePath = path.join(process.cwd(), "content", "notes", `${slug}.mdx`);
  const raw = await fs.readFile(filePath, "utf8");
  const { data, content } = matter(raw);
  const frontmatter = data as TopicFrontmatter & {
    difficulty?: string;
    estimated_time?: string;
    modules?: string[];
    topics?: string[];
    prerequisites?: string[];
    why_it_matters?: string;
  };
  const headings = extractHeadingsFromMdx(content);

  const { content: compiledContent } = await compileMDX({
    source: content,
    components: mdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeKatex],
      },
    },
  });

  return {
    frontmatter,
    headings,
    compiledContent,
  };
}

export async function compileMarkdownContent(markdown: string) {
  const { content } = await compileMDX({
    source: markdown,
    components: mdxComponents,
    options: {
      mdxOptions: {
        format: "md",
        remarkPlugins: [remarkGfm, remarkMath],
        rehypePlugins: [rehypeKatex],
      },
    },
  });
  return content;
}
