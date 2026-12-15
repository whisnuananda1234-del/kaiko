import { notFound } from "next/navigation";
import { loadModule, loadModuleSummaries } from "@/content/lessons";
import { ModuleGate } from "@/learning/ModuleGate";
import { Player } from "@/learning/Player";

export const dynamic = "force-dynamic";

export default async function LessonPage({ params, searchParams }: {
  params: Promise<{ lesson: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const [{ lesson }, { preview }] = await Promise.all([params, searchParams]);
  const entry = loadModule(lesson);
  if (!entry) notFound();
  if (process.env.NODE_ENV === "development" && preview === "1")
    return <Player key={entry.id} lesson={entry.lesson} stageId={entry.stageId} preview />;
  return <ModuleGate key={entry.id} lesson={entry.lesson} modules={loadModuleSummaries()} />;
}
