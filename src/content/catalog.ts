import type { Course } from "@/learning/model";
import { restaurant } from "./restaurant";

export const course: Course = {
  id: "first-steps",
  title: "Mandarin for beginners",
  units: [{ id: "dining", title: "At the restaurant", lessons: [restaurant] }],
};
export const catalog = course.units.flatMap((unit) => unit.lessons);
