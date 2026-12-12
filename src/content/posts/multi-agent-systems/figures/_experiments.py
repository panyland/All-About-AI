"""Computes every number quoted in the multi-agent systems post and writes _results.json. Nothing is trained or
measured: the token counts and minutes of the example are made up, and this script only adds them up.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

job:   a lead agent and six starts of three kinds of subagent (researcher, builder, reviewer). Every context begins
       with a system prompt and tool descriptions (150 tokens). The lead's context also holds the task (20) and, for
       every start, a brief (30) and a report (30). A subagent's context holds its brief (30) and its own work.
       Compared with one agent that does all the work in a single context."""
import json
from pathlib import Path

SYSTEM, TASK, BRIEF, REPORT, WINDOW = 150, 20, 30, 30, 1000
# (agent, work tokens, of which a screenshot, minutes)
STARTS = [("researcher", 620, 0, 4), ("builder", 320, 0, 3), ("builder", 520, 0, 3), ("reviewer", 350, 200, 2),
          ("builder", 220, 0, 2), ("reviewer", 300, 200, 2)]
sub = [SYSTEM + BRIEF + w for _, w, _, _ in STARTS]
lead = SYSTEM + TASK + len(STARTS) * (BRIEF + REPORT)
single = SYSTEM + TASK + sum(w for _, w, _, _ in STARTS)
out = {"job": dict(window=WINDOW, system=SYSTEM, task=TASK, brief=BRIEF, report=REPORT,
                   starts=[dict(agent=a, work=w, screenshot=s, minutes=m, context=SYSTEM + BRIEF + w)
                           for a, w, s, m in STARTS],
                   lead=lead, largest_sub=max(sub), total=lead + sum(sub), single=single,
                   ratio=(lead + sum(sub)) / single, parallel_minutes=max(STARTS[0][3], STARTS[1][3]),
                   serial_minutes=STARTS[0][3] + STARTS[1][3])}
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
print({k: v for k, v in out["job"].items() if k != "starts"}, sub)
