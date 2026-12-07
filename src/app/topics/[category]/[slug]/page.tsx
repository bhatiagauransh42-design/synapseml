import React from "react";
import { notFound } from "next/navigation";
import {
  getAdjacentTopics,
  getAllTopics,
  getTopicBySlug,
} from "@/data/curriculum";
import { loadTopicMdx } from "@/lib/mdx";
import { TopicSplitLayout } from "@/components/shell/TopicSplitLayout";
import { PracticeEngine } from "@/components/practice/PracticeEngine";
import { ReferenceResources } from "@/components/resources/ReferenceResources";

export async function generateStaticParams() {
  return getAllTopics().map((t) => ({
    category: t.category,
    slug: t.slug,
  }));
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const meta = getTopicBySlug(category, slug);
  if (!meta) {
    notFound();
  }

  let mdxData;
  try {
    mdxData = await loadTopicMdx(category, slug);
  } catch {
    notFound();
  }

  const { frontmatter, headings, compiledContent } = mdxData;
  const { prev, next } = getAdjacentTopics(category, slug);

  return (
    <TopicSplitLayout
      slug={slug}
      stageNumber={meta.topic.stageNumber}
      title={frontmatter.title || meta.topic.title}
      categoryTitle={`${meta.categoryGroup.kanji} · ${meta.categoryGroup.number}. ${meta.categoryGroup.title}`}
      readingTime={meta.topic.readingTime}
      badge={meta.topic.badge}
      crispSummary={frontmatter.crispSummary}
      pointsToRemember={frontmatter.pointsToRemember ?? []}
      headings={headings}
      prevTopic={prev}
      nextTopic={next}
    >
      {compiledContent}

      {frontmatter.questions && frontmatter.questions.length > 0 && (
        <PracticeEngine questions={frontmatter.questions} />
      )}

      <ReferenceResources category={category} />
    </TopicSplitLayout>
  );
}
