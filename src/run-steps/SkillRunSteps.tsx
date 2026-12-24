import { useEffect, useState } from "react";
import { StatusMark, type StatusMarkStatus } from "../status-mark/StatusMark";
import "./SkillRunSteps.css";

// Running output per skill: generic placeholder step labels. Each row shows
// its "-ing" label while running and the completed label once its Status Mark
// turns green. Steps surface one by one, every circle linked by a dotted line.
const SUB_WINDOW_MS = 4000; // one sub-skill's share of the run (SUB_SKILL_MS in App)

interface RunStep { run: string; done: string }

import { SKILLS } from "../data";

const GROUPS: Record<number, RunStep[][]> = Object.fromEntries(
  SKILLS.map((sk) => [
    sk.n,
    sk.subs.map((sub) => sub.steps.map((st) => ({ run: st.name, done: st.name }))),
  ]),
);

function Row({ s, st }: { s: RunStep; st: StatusMarkStatus }) {
  return (
    <div className={`rs-step ${st}`}>
      <StatusMark status={st} size={15} />
      <span>{st === "done" ? s.done : s.run}</span>
    </div>
  );
}

export function SkillRunSteps({ skillNo, subIdx }: { skillNo: number; subIdx: number }) {
  const groups = GROUPS[skillNo] ?? [];
  const runningGroup = subIdx < groups.length ? subIdx : -1; // -1: past the last working sub-skill, all done
  const group = runningGroup >= 0 ? groups[runningGroup] : null;
  const [done, setDone] = useState(0);
  useEffect(() => { setDone(0); }, [skillNo, runningGroup]);
  useEffect(() => {
    if (!group || done >= group.length) return;
    const t = window.setTimeout(() => setDone(d => Math.min(d + 1, group.length)), SUB_WINDOW_MS / group.length);
    return () => window.clearTimeout(t);
  }, [done, runningGroup, skillNo]);

  return (
    <div className="runsteps">
      {groups.flatMap((g, gi) => {
        if (runningGroup >= 0 && gi > runningGroup) return []; // surfaces one by one
        if (runningGroup === -1 || gi < runningGroup) {
          return g.map((s) => <Row key={s.run} s={s} st="done" />);
        }
        return g.slice(0, Math.min(done + 1, g.length)).map((s, k) => (
          <Row key={s.run} s={s} st={k < done ? "done" : "running"} />
        ));
      })}
    </div>
  );
}
