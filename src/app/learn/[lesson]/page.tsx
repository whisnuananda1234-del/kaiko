import { AccountFrame } from "@/account/AccountFrame";
import { currentAccount } from "@/server/supabase/server";
import { notFound } from "next/navigation";
import { loadModule, loadModuleSummaries } from "@/content/lessons";
import { ModuleGate } from "@/learning/ModuleGate";
import { restaurantParts } from "@/content/sections";
import { Player } from "@/learning/Player";

export const dynamic = "force-dynamic";

export default async function LessonPage({ params, searchParams }: {
  params: Promise<{ lesson: string }>;
  searchParams: Promise<{ preview?: string; part?: string; review?: string }>;
}) {
  const [{ lesson }, { preview, part: requestedPart, review }] = await Promise.all([params, searchParams]);
  const entry = loadModule(lesson);
  if (!entry) notFound();
  const modules = loadModuleSummaries();
  const part = lesson === "restaurant" ? restaurantParts.find((item) => String(item.number) === requestedPart) : undefined;
  if (requestedPart && !part) notFound();
  if (process.env.NODE_ENV === "development" && preview === "1") {
    return <Player key={entry.id} lesson={entry.lesson} stageId={entry.stageId} preview />;
  }
  const account = await currentAccount();
  if (account.state === "unavailable") return <AccountFrame title="Saved progress is unavailable" pose="encouraging">
    <p>Your account connection is temporarily unavailable. Reload this page to retry.</p>
  </AccountFrame>;
  return <ModuleGate key={entry.id + (requestedPart ?? "") + (review ?? "")} lesson={entry.lesson} modules={modules} part={part} review={review === "1"} />;
}
