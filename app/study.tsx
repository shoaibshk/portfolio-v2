"use client";
import { useCopy } from "./content";
import { Contact } from "./contact";
import type { work } from "./work";
export default function StudyBody({
  source,
}: {
  source: (typeof work)[number];
}) {
  const copy = useCopy(),
    slug = source.slug,
    item = { ...source };
  for (const k of [
    "title",
    "summary",
    "problem",
    "approach",
    "outcome",
    "tools",
    "context",
  ] as const)
    item[k] = copy[slug + k] || source[k];
  return (
    <main className="study">
      <a href="/#work">← All projects</a>
      <section>
        <small>
          {item.context} / {item.area}
        </small>
        <h1>{item.title}</h1>
        <strong>{item.summary}</strong>
      </section>
      <h2>The challenge</h2>
      <p>{item.problem}</p>
      <h2>My approach</h2>
      <p>{item.approach}</p>
      <h2>
        {slug === "quickplate" || slug === "squeegy" ? "Next test" : "Outcome"}
      </h2>
      <p>{item.outcome}</p>
      <section>{item.tools}</section>
      <Contact label="Contact Shoaib" className="primary" />
    </main>
  );
}
