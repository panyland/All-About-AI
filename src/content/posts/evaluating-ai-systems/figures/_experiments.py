"""Computes every number quoted in the evaluating AI systems post and writes _results.json. Nothing is measured: the
solved shares of the two agents are made up, and this script works out their confidence intervals.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

interval:  agent A solves 70 % and agent B 76 % of a benchmark. For n = 100 and n = 2,000 tasks, the standard error
           sqrt(p (1 - p) / n) of each share and the 95 % confidence interval, share +- 1.96 standard errors."""
import json
from math import sqrt
from pathlib import Path

SHARES = {"A": 0.70, "B": 0.76}
out = {"interval": {}}
for n in (100, 2000):
    out["interval"][str(n)] = {}
    for name, p in SHARES.items():
        se = sqrt(p * (1 - p) / n)
        out["interval"][str(n)][name] = dict(share=p, solved=round(p * n), se=se, half=1.96 * se, low=p - 1.96 * se,
                                             high=p + 1.96 * se)
        print(n, name, round(se, 4), round(1.96 * se, 3), round(p - 1.96 * se, 3), round(p + 1.96 * se, 3))
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
