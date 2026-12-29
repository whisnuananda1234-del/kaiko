import type { StageId } from "@/theme/stages";
import type { Access, SectionId } from "./sections";
import type { Venue } from "@/learning/model";

export const stages: readonly { id: StageId; title: string; objective: string }[] = [
  { id: 1, title: "Mandarin Essentials", objective: "Introduce yourself and handle a simple purchase." },
  { id: 2, title: "Daily Conversation", objective: "Make everyday plans and give or follow simple directions." },
  { id: 3, title: "Restaurant & F&B", objective: "Order a meal and serve customers in Mandarin." },
  { id: 4, title: "Hospitality", objective: "Check in at a hotel and respond to practical guest requests." },
  { id: 5, title: "Practical Mandarin", objective: "Discuss a purchase and confirm transportation details." },
];

export type CurriculumModule = {
  id: string;
  stageId: StageId;
  title: string;
  number: number;
  prerequisite?: string;
  section: SectionId;
  access: Access;
};
export type ModuleSummary = CurriculumModule & {
  shortTitle: string;
  objective: string;
  activityCount: number;
  xp: number;
  venue?: Venue;
  assignment: { guide: "qingqing" | "pingping" | "mingming" };
};
