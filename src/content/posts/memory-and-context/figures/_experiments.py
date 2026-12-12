"""Computes every number quoted in the memory and context post and writes _results.json. Nothing is trained, and the
token counts of the agent's context are made up.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

cache:    a text of 5 tokens under the causal mask. Row t of the attention grid has t cells (token t looks at tokens
          1 to t). Without a cache, writing token t recomputes rows 1 to t; with it, only row t.
runs:     the 7 runs of the agent in the AI agents post, each adding one part to the context: parts processed
          without and with the cache.
context:  the made-up token counts of the animation: system prompt and tools, task, eight steps, then compaction
          into a summary that keeps the last two steps."""
import json
from pathlib import Path

T = 5
row = lambda t: t
without_step = sum(row(t) for t in range(1, T + 1))
steps = [90, 110, 80, 120, 100, 90, 110, 70]
system, task, summary = 150, 20, 80
before = system + task + sum(steps)
after = system + summary + sum(steps[-2:])
out = {
    "cache": {"tokens": T, "cells_last_without": without_step, "cells_last_with": row(T),
              "cells_total_without": sum(sum(row(s) for s in range(1, t + 1)) for t in range(1, T + 1)),
              "cells_total_with": without_step},
    "runs": {"n": 7, "without": sum(range(1, 8)), "with": 7},
    "context": {"window": 1000, "system": system, "task": task, "steps": steps, "summary": summary, "before": before,
                "after": after},
}
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
print(out)
