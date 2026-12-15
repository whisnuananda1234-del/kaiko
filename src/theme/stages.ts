export const stageIds = [1, 2, 3, 4, 5] as const;
export type StageId = (typeof stageIds)[number];

export const beginnerStage = 1 as const satisfies StageId;

export const stageColors: Record<StageId, string> = {
  1: "Purple",
  2: "Blue",
  3: "Orange",
  4: "Teal",
  5: "Coral",
};
