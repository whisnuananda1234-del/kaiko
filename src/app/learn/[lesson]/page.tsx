import { AccountFrame } from "@/account/AccountFrame";
import { currentAccount } from "@/server/supabase/server";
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
  const modules = loadModuleSummaries();
  if (process.env.NODE_ENV === "development" && preview === "1") {
    const index = modules.findIndex((module) => module.id === entry.id);
    return <Player key={entry.id} lesson={entry.lesson} stageId={entry.stageId} endsStage={modules[index + 1]?.stageId !== entry.stageId} preview />;
  }
  const account = await currentAccount();
  if (account.state === "unavailable") return <AccountFrame title="Saved progress is unavailable" pose="encouraging">
    <p>Your account connection is temporarily unavailable. Reload this page to retry.</p>
  </AccountFrame>;
  return <ModuleGate key={entry.id} lesson={entry.lesson} modules={modules} />;
}
