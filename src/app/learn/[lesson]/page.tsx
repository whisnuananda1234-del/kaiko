import { notFound } from "next/navigation";
import { catalog } from "@/content/catalog";
import { Player } from "@/learning/Player";

export function generateStaticParams() {
  return catalog.map(({ id }) => ({ lesson: id }));
}
export default async function LessonPage({
  params,
}: {
  params: Promise<{ lesson: string }>;
}) {
  const { lesson } = await params;
  const data = catalog.find((item) => item.id === lesson);
  if (!data) notFound();
  return <Player lesson={data} />;
}
