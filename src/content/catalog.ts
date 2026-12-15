import type { Course, Unit } from "@/learning/model";
import { beginnerStage } from "@/theme/stages";
import { restaurant } from "./restaurant";

export const diningUnit: Unit = {
  id: "dining",
  title: "At the restaurant",
  stageId: beginnerStage,
  lessons: [restaurant],
};

export const course: Course = {
  id: "first-steps",
  title: "Mandarin for beginners",
  units: [diningUnit],
};
export const catalog = course.units.flatMap(({ stageId, lessons }) =>
  lessons.map((lesson) => ({ lesson, stageId })),
);
