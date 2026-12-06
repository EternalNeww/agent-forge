import { describeRoutine, type BuildFile, type Routine, type Schedule } from "@/lib/build-spec";

export type FlowCard = {
  order: number;
  actor: string;
  sentence: string;
  via: string | null;
  condition: string | null;
};

export function scheduleLabel(schedule: Schedule, routines: Routine[] = []) {
  const scheduled = routines.find((routine) => routine.trigger.type === "schedule" && (routine.trigger.cadence || routine.trigger.cron));
  if (scheduled) return `${describeRoutine(scheduled).when} · ${scheduled.name}`;
  if (schedule.frequency) return schedule.frequency;
  if (schedule.events.length) return schedule.events.join(" · ");
  if (schedule.cron) return schedule.cron;
  if (schedule.manual) return "Déclenchement manuel";
  return null;
}

export function flowFromBuild(build: BuildFile): FlowCard[] {
  if (build.workflow.length === 0) {
    return [
      {
        order: 1,
        actor: build.agents[0]?.name ?? build.name,
        sentence: build.summary,
        via: null,
        condition: null,
      },
    ];
  }
  return build.workflow.map((step) => ({
    order: step.order,
    actor: step.actor || step.title,
    sentence: step.detail,
    via: step.via ?? null,
    condition: step.condition ?? null,
  }));
}

function humanizeName(name: string) {
  const cleaned = name.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return name;
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function isSkillDump(build: BuildFile) {
  const names = new Set([
    ...build.skills.map((skill) => skill.name.toLowerCase()),
    ...build.routines.map((routine) => routine.name.toLowerCase()),
  ]);
  const steps = build.workflow.filter((step) => !/^brancher les comptes$/i.test(step.title.trim()));
  if (steps.length === 0) return true;
  const matched = steps.filter((step) => names.has(step.title.toLowerCase())).length;
  return matched / steps.length >= 0.5;
}

function linksAgents(build: BuildFile) {
  const ids = new Set(build.agents.flatMap((agent) => [agent.id.toLowerCase(), agent.name.toLowerCase()]));
  return build.connections.some((link) => {
    const from = link.from.toLowerCase();
    const to = link.to.toLowerCase();
    return from !== to && ids.has(from) && ids.has(to);
  });
}

export function ficheStory(build: BuildFile):
  | { kind: "flow"; steps: FlowCard[] }
  | { kind: "capabilities"; items: string[] }
  | { kind: "none" } {
  const multi = build.agents.length > 1 || linksAgents(build);
  if (multi && build.workflow.length > 0 && !isSkillDump(build)) {
    const steps = build.workflow
      .filter((step) => !/^brancher les comptes$/i.test(step.title.trim()))
      .slice(0, 6)
      .map((step, index) => ({
        order: index + 1,
        actor: step.title || step.actor || "Étape",
        sentence: step.detail,
        via: step.via ?? null,
        condition: step.condition ?? null,
      }));
    if (steps.length > 0) return { kind: "flow", steps };
  }
  const items = build.skills.slice(0, 6).map((skill) => humanizeName(skill.name));
  if (items.length > 0) return { kind: "capabilities", items };
  return { kind: "none" };
}

export function publicInstructions(text: string) {
  if (/complete system prompt[\s\S]{0,160}was not published/i.test(text)) return null;
  if (/prompt système complet/i.test(text)) return null;
  if (/What it already knows/i.test(text)) return null;
  const trimmed = text.trim();
  return trimmed.length > 0 ? trimmed : null;
}
