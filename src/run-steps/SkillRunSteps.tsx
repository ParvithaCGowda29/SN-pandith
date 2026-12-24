import { useEffect, useState } from "react";
import { StatusMark, type StatusMarkStatus } from "../status-mark/StatusMark";
import "./SkillRunSteps.css";

// One compact horizontal line of the agent's steps above the record: the step
// name, with a tick once it is done. Keeps the table high on the pane.
import { SKILLS } from "../data";

interface RunStep { name: string }

const STEPS: Record<number, RunStep[]> = Object.fromEntries(
  SKILLS.map((sk) => [sk.n, sk.subs.map((sub) => ({ name: sub.name }))]),
);

const STEP_MS = 4000; // one step's share of the run (SUB_SKILL_MS in App)

export function SkillRunSteps({ skillNo, subIdx }: { skillNo: number; subIdx: number }) {
  const steps = STEPS[skillNo] ?? [];
  const running = subIdx < steps.length ? subIdx : -1;
  const [tick, setTick] = useState(false);
  useEffect(() => { setTick(false); }, [skillNo, running]);
  useEffect(() => {
    if (running < 0) return;
    const t = window.setTimeout(() => setTick(true), STEP_MS * 0.8);
    return () => window.clearTimeout(t);
  }, [running, skillNo]);

  return (
    <div className="runsteps">
      {steps.map((s, i) => {
        const st: StatusMarkStatus = running === -1 || i < running ? "done" : i > running ? "pending" : tick ? "done" : "running";
        return (
          <div key={s.name} className={"rs-step " + st}>
            <StatusMark status={st} size={13} />
            <span className="rs-n">{s.name}</span>
          </div>
        );
      })}
    </div>
  );
}
