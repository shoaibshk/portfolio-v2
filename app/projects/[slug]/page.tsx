import { work } from "../../work";
import { notFound } from "next/navigation";
export const generateStaticParams = () => work.map(({ slug }) => ({ slug }));
export default async function Study({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = work.find((p) => p.slug === slug);
  if (!item) notFound();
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
      <a href="mailto:iamshoaibshk@gmail.com">Contact Shoaib ↗</a>
    </main>
  );
}
