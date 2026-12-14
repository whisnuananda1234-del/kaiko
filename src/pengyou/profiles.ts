export type PengyouId = "qingqing" | "pingping" | "mingming";

export type Pose =
  | "welcome"
  | "encourage"
  | "celebrate"
  | "listen"
  | "retry"
  | "happy"
  | "thinking"
  | "confused";
export type Artwork = { src: string; alt: string; silhouette?: string };

export type PengyouProfile = {
  id: PengyouId;
  name: string;
  identity: string;
  personality: string;
  artwork: Artwork;
  poses?: Partial<Record<Pose, Artwork>>;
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
    artwork: {
      src: "/pengyou/qingqing.png",
      alt: "Qing Qing waving with a blue scarf and brown mitten",
    },
    ...pending,
  },
  {
    id: "pingping",
    name: "Ping Ping",
    identity: "The persistent robed-leader",
    personality: "Persistent",
    artwork: {
      src: "/pengyou/pingping.png",
      alt: "Ping Ping wearing a flowing red cape with a blue clasp",
    },
    ...pending,
  },
  {
    id: "mingming",
    name: "Ming Ming",
    identity: "The wise Panda",
    personality: "Wise",
    artwork: {
      src: "/pengyou/mingming.png",
      alt: "Ming Ming in a patterned red sweater and scarf",
    },
    ...pending,
  },
];

export type ClassAssignment = { classId: string; pengyouId: PengyouId };
export const classAssignments: readonly ClassAssignment[] = [];
