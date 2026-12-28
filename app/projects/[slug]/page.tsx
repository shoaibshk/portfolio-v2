import StudyBody from "../../study";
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
  return <StudyBody source={item} />;
}
