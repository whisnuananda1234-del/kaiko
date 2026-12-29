import { notFound } from "next/navigation";
import { loadModuleSummaries } from "@/content/lessons";
import { sections, type SectionId } from "@/content/sections";
import { SectionJourney } from "@/dashboard/SectionJourney";

export default async function JourneyPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  return <SectionJourney section={section as SectionId} modules={loadModuleSummaries()} />;
}
