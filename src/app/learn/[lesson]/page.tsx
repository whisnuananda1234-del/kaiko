import { notFound } from "next/navigation";
import { catalog } from "@/content/catalog";
import { Player } from "@/learning/Player";

export function generateStaticParams() {
  return catalog.map(({ lesson }) => ({ lesson: lesson.id }));
}
export default async function LessonPage({
  params,
}: {
  params: Promise<{ lesson: string }>;
}) {
  const { lesson } = await params;
  const data = catalog.find((item) => item.lesson.id === lesson);
  if (!data) notFound();
  return <Player lesson={data.lesson} stageId={data.stageId} />;
}
