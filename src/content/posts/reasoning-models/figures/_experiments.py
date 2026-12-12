"""Computes every number quoted in the reasoning models post and writes _results.json. Nothing is trained.
Run: OMP_NUM_THREADS=1 python3 _experiments.py

vote:    the model answers the same question n times and the most common answer is taken. Each attempt is right
         with probability p = 0.6, independently, and in the worst case all wrong attempts agree, so the vote is
         right exactly when more than half of the attempts are right. That probability is a binomial sum.
tokens:  the number of tokens the running example writes with and without steps (every number and sign is one
         token)."""
import json
from math import comb
from pathlib import Path

P = 0.6


def majority(n, p=P):
    return sum(comb(n, k) * p**k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))


ns = list(range(1, 42, 2))
steps = ["23 × 10 = 230 .", "23 × 7 = 161 .", "230 + 161 = 391 .", "391 + 5 = 396 ."]
answer = "396 ."
thinking = sum(len(s.split()) for s in steps)
out = {
    "vote": {"p": P, "n": ns, "right": [majority(n) for n in ns]},
    "tokens": {"thinking": thinking, "answer": len(answer.split()), "total": thinking + len(answer.split())},
}
Path(__file__).with_name("_results.json").write_text(json.dumps(out, indent=1))
for n in (1, 5, 15, 41):
    print(n, round(majority(n), 4))
print(out["tokens"])
