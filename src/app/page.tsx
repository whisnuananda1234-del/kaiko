import { Dashboard } from "@/dashboard/Dashboard";
import { loadModuleSummaries } from "@/content/lessons";

export const dynamic = "force-dynamic";
export default function Home() {
  return <Dashboard modules={loadModuleSummaries()} />;
}
