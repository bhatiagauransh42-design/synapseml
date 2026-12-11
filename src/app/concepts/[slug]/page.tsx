import React from "react";
import { notFound } from "next/navigation";
import { getAllConcepts, getConceptBySlug } from "@/data/concepts";
import { ConceptLessonEngine } from "@/components/concepts/ConceptLessonEngine";

export function generateStaticParams() {
  return getAllConcepts().map((c) => ({ slug: c.slug }));
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const concept = getConceptBySlug(slug);
  if (!concept) notFound();

  return <ConceptLessonEngine slug={concept.slug} />;
}
