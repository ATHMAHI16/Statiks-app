import { CURATED_CS_CORE_MODULES, CURATED_DSA_TOPICS } from "@/data/statiksSeed";
import { PlannerConfig, PlannerDay, PlannerTask } from "@/types/statiks";

const QUANT_PRIORITY_DSA_IDS = new Set([
  "DSA-04",
  "DSA-22",
  "DSA-25",
  "DSA-26",
  "DSA-19",
  "DSA-21",
]);

const QUANT_PRIORITY_CS_IDS = new Set(["CS-22", "CS-23", "CS-24"]);

export function buildAdaptivePlan(config: PlannerConfig): PlannerDay[] {
  const minPhase =
    config.level === "Beginner: Phase 1-5"
      ? 1
      : config.level === "Intermediate: Phase 2-5"
        ? 2
        : 3;

  let dsaPool = CURATED_DSA_TOPICS.filter((t) => {
    const phaseNum = Number(t.phase.match(/Phase (\d)/)?.[1] ?? 1);
    return phaseNum >= minPhase;
  });

  if (config.focus === "Quant & Math-Heavy CP") {
    const prioritized = dsaPool.filter((t) => QUANT_PRIORITY_DSA_IDS.has(t.id));
    const rest = dsaPool.filter((t) => !QUANT_PRIORITY_DSA_IDS.has(t.id));
    dsaPool = [...prioritized, ...rest];
  }

  let csPool = [...CURATED_CS_CORE_MODULES];
  if (config.focus === "Quant & Math-Heavy CP") {
    const prioritizedCs = csPool.filter((m) => QUANT_PRIORITY_CS_IDS.has(m.id));
    const restCs = csPool.filter((m) => !QUANT_PRIORITY_CS_IDS.has(m.id));
    csPool = [...prioritizedCs, ...restCs];
  }

  const baseTasksPerDay =
    config.dailyHours === "2 hrs/day"
      ? 2
      : config.dailyHours === "3-4 hrs/day"
        ? 3
        : 4;

  const days: PlannerDay[] = [];
  let dsaIdx = 0;
  let csIdx = 0;

  for (let d = 1; d <= config.durationDays; d++) {
    const tasks: PlannerTask[] = [];

    // Pure CP Contest cadence every 4th day + Upsolve on every 5th day
    if (config.focus === "Pure Competitive Programming" && d % 4 === 0) {
      tasks.push({
        id: `plan-d${d}-contest`,
        title: `Rated / Virtual CP Contest (${d % 8 === 0 ? "Codeforces Div.2" : "AtCoder / LC"})`,
        subtitle: "Full 2-hour live/virtual simulation — zero hints",
        category: "CP Contest",
        url: "https://clist.by/",
        urlLabel: "CLIST",
        completed: false,
      });
    } else if (config.focus === "Pure Competitive Programming" && d > 1 && d % 4 === 1) {
      tasks.push({
        id: `plan-d${d}-upsolve`,
        title: "+2 Contest Upsolve Protocol",
        subtitle: "Upsolve at least 2 unsolved problems from yesterday's round",
        category: "Upsolve",
        url: "https://codeforces.com/problemset",
        urlLabel: "Codeforces",
        completed: false,
      });
    }

    // Quant brainteaser / EV drill every 3rd day for Quant focus
    if (config.focus === "Quant & Math-Heavy CP" && d % 3 === 0) {
      tasks.push({
        id: `plan-d${d}-quant`,
        title: "Quant Probability & EV Drill (QuantFest 2027)",
        subtitle: "2 Expectation/Markov problems + 1 mental math sprint",
        category: "CP Speed",
        url: "https://stat110.hsites.harvard.edu/strategic-practice-problems",
        urlLabel: "Stat 110",
        completed: false,
      });
    }

    // CS Core every 2nd day if enabled
    if (config.includeCsCore && d % 2 === 0 && csPool.length > 0) {
      const mod = csPool[csIdx % csPool.length];
      csIdx += 1;
      tasks.push({
        id: `plan-d${d}-cs-${mod.id}`,
        title: `${mod.id}: ${mod.module_name}`,
        subtitle: `Drill: ${mod.drill}`,
        category: "CS Core",
        url: mod.book_url,
        urlLabel: mod.book_label,
        completed: false,
      });
    }

    // Fill remaining slots with DSA & Speed drills
    while (tasks.length < baseTasksPerDay) {
      const topic = dsaPool[dsaIdx % dsaPool.length];
      dsaIdx += 1;

      const isSpeedSlot =
        tasks.length === baseTasksPerDay - 1 &&
        config.dailyHours !== "2 hrs/day" &&
        d % 2 === 1;

      if (isSpeedSlot) {
        tasks.push({
          id: `plan-d${d}-speed-${dsaIdx}`,
          title: `35-Min Zero-Hint Speed Drill (${topic.id})`,
          subtitle: `Solve 2 rated problems on ${topic.topic}`,
          category: "CP Speed",
          url: topic.ref_url,
          urlLabel: topic.ref_label,
          completed: false,
        });
      } else {
        tasks.push({
          id: `plan-d${d}-dsa-${topic.id}-${dsaIdx}`,
          title: `${topic.id}: ${topic.topic}`,
          subtitle: topic.tip ? `Tip: ${topic.tip}` : topic.subtopics,
          category: "DSA",
          url: topic.ref_url,
          urlLabel: topic.ref_label,
          completed: false,
        });
      }
    }

    days.push({
      dayNumber: d,
      tasks,
    });
  }

  return days;
}
