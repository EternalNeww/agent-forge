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
