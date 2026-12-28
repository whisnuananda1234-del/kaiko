import type { Assignment, Venue } from "@/learning/model";
import type { Pose } from "./assets";
import { profileFor } from "./profiles";

const venuePoses = {
  courtyard: "greeting",
  "produce-stall": "explaining",
  park: "greeting",
  street: "explaining",
  "cafe-counter": "restaurant",
  "hotel-desk": "hospitality",
  "guest-corridor": "hospitality",
  "clothing-stall": "reading",
  transit: "explaining",
} satisfies Record<Venue, Pose>;

export function venuePose(venue?: Venue): Pose {
  return venue ? venuePoses[venue] : "restaurant";
}

const scenarioCast = ["qingqing", "mingming", "pingping"] as const;

export function scenarioPartner(assignment: Assignment) {
  const id = scenarioCast.find((candidate) =>
    candidate !== assignment.guide && candidate !== assignment.coach
  );
  if (!id) throw new Error("Scenario partner needs a separate character");
  return profileFor(id);
}
