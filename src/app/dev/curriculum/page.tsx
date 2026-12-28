import Link from "next/link";
import { notFound } from "next/navigation";
import { Pengyou } from "@/components/Pengyou";
import { venuePose } from "@/pengyou/casting";
import { profileFor } from "@/pengyou/profiles";
import { stages } from "@/content/catalog";
import { loadModuleSummaries } from "@/content/lessons";
import "@/dashboard/dashboard.css";

export const dynamic = "force-dynamic";

export default function CurriculumPreview() {
  if (process.env.NODE_ENV !== "development") notFound();
  const modules = loadModuleSummaries();

  return (
    <div className="dash">
      <main className="bound curriculum-preview">
        <h1>Curriculum preview</h1>
        <p>Open any module in Mock mode. Preview progress resets when you leave.</p>
        {stages.map((stage) => (
          <section className="dash-block" key={stage.id} data-stage={stage.id}>
            <h2>Stage {stage.id} · {stage.title}</h2>
            {modules.filter((module) => module.stageId === stage.id).map((module) => (
              <Link className="unit-summary" href={`/learn/${module.id}?preview=1`} key={module.id}>
                <Pengyou profile={profileFor(module.assignment.guide)} pose={venuePose(module.venue)} sizes="64px" decorative />
                <strong>{module.number}. {module.title}</strong>
                <span>{module.activityCount} activities</span>
              </Link>
            ))}
          </section>
        ))}
      </main>
    </div>
  );
}
