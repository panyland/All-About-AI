"""Computes every number quoted in the AI agents post and writes _results.json. Nothing is trained.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

chain:   the probability that a task of n steps goes through with no mistake, when each step goes right with
         probability p, independently: p ** n. For p = 0.95 and p = 0.99.
reading: the model is run once per step and reads the whole context each time. If every step adds the same amount of
         text, run k reads k parts, so n runs read 1 + 2 + ... + n parts in total."""
import json
from pathlib import Path

ns = list(range(1, 101))
out = {
    "chain": {"n": ns, "p95": [0.95 ** n for n in ns], "p99": [0.99 ** n for n in ns]},
    "reading": {"runs7": sum(range(1, 8)), "runs50": sum(range(1, 51))},
}
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
for n in (7, 20, 50, 100):
    print(n, round(0.95 ** n, 3), round(0.99 ** n, 3))
print(out["reading"])
