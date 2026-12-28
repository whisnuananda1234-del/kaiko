import Link from "next/link";
import { Check, LockKeyhole, Play } from "lucide-react";
import { Pengyou } from "@/components/Pengyou";
import { venuePose } from "@/pengyou/casting";
import { profileFor } from "@/pengyou/profiles";
import { stages, type ModuleSummary } from "@/content/catalog";
import { canEnterModule, type SummaryProgress } from "@/learning/progress";
import type { StageId } from "@/theme/stages";

function pathStatus(module: ModuleSummary, record: SummaryProgress, available: boolean) {
  if (record.completed) return { state: "complete", label: "Review", Icon: Check };
  if (!available) return { state: "locked", label: "Locked", Icon: LockKeyhole };
  const percent = Math.round((100 * record.finished) / module.activityCount);
  return { state: "now", label: record.cursor ? percent + "%" : "Start", Icon: Play };
}

export function CoursePath({ modules, records, activeStage, expanded }: {
  modules: ModuleSummary[];
  records: SummaryProgress[];
  activeStage: StageId;
  expanded: boolean;
}) {
  const visible = stages.filter((stage) => expanded || stage.id === activeStage);
  return visible.map((stage) => {
    const stageModules = modules.filter((module) => module.stageId === stage.id);
    if (!stageModules.length) return null;
    const completed = stageModules.filter((module) => records[module.number - 1].completed).length;
    return (
      <section className="unit course-unit" key={stage.id} data-stage={stage.id} aria-label={stage.title}>
        <div className="unit-title">
          <h3>Stage {stage.id} · {stage.title}</h3>
          <span>
            {completed === stageModules.length
              ? "Stage complete"
              : `${completed} / ${stageModules.length} modules`}
          </span>
        </div>
        {expanded && <p className="unit-note">{stage.objective}</p>}
        <ol className={expanded ? "trail expanded" : "trail"}>
          {stageModules.map((module) => {
            const index = module.number - 1;
            const available = canEnterModule(modules, records, index);
            const { state, label, Icon } = pathStatus(module, records[index], available);
            const content = (
              <>
                <i><Icon size={17} strokeWidth={2.5} /></i>
                <Pengyou
                  className="path-companion"
                  profile={profileFor(module.assignment.guide)}
                  pose={state === "complete" ? "celebrating" : venuePose(module.venue)}
                  sizes="64px"
                  decorative
                />
                <span>
                  {module.title}
                  {expanded && <small lang="id">{module.objective}</small>}
                </span>
                {expanded && <b>{label}</b>}
              </>
            );
            return (
              <li className={state} key={module.id}>
                {available ? (
                  <Link href={"/learn/" + module.id} aria-label={module.title + ", " + label}>
                    {content}
                  </Link>
                ) : (
                  <button disabled aria-label={module.title + ", locked"}>{content}</button>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    );
  });
}
