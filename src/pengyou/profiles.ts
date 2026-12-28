export type PengyouId = "qingqing" | "pingping" | "mingming";

export type PengyouProfile = {
  id: PengyouId;
  name: string;
  identity: string;
  personality: string;
  teachingStyle: string | null;
  voice: string | null;
  learningResponsibilities: readonly string[] | null;
  aiInstructionKey: string | null;
};

// Null means pending approval. No fallback persona or instructional role.
const pending = {
  teachingStyle: null,
  voice: null,
  learningResponsibilities: null,
  aiInstructionKey: null,
};

export const profiles: readonly PengyouProfile[] = [
  {
    id: "qingqing",
    name: "Qing Qing",
    identity: "The cheerful scarf-wearer",
    personality: "Cheerful",
    ...pending,
  },
  {
    id: "pingping",
    name: "Ping Ping",
    identity: "The persistent robed-leader",
    personality: "Persistent",
    ...pending,
  },
  {
    id: "mingming",
    name: "Ming Ming",
    identity: "The wise Panda",
    personality: "Wise",
    ...pending,
  },
];

export function profileFor(id: PengyouId) {
  const profile = profiles.find((candidate) => candidate.id === id);
  if (!profile) throw new Error("Unknown Pengyou: " + id);
  return profile;
}

export type ClassAssignment = { classId: string; pengyouId: PengyouId };
export const classAssignments: readonly ClassAssignment[] = [];
