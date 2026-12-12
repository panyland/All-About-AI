# Why long tasks are hard: the probability that every step of a task goes right, against the number of steps, when
# one step goes right 95 % or 99 % of the time (_experiments.py).
import json
from pathlib import Path

from plotstyle import INK, MUTED, plt, save

R = json.loads(Path(__file__).with_name("_results.json").read_text())["chain"]
BLUE, ORANGE = "#0072b2", "#d55e00"
fig, ax = plt.subplots(figsize=(7, 3.7))
ax.plot(R["n"], R["p99"], color=BLUE)
ax.plot(R["n"], R["p95"], color=ORANGE)
ax.text(40, 0.76, "each step right 99 % of the time", color=BLUE, fontsize=10.5)
ax.text(30, 0.29, "each step right 95 % of the time", color=ORANGE, fontsize=10.5)
for n, key, col, dy in ((20, "p95", ORANGE, 10), (20, "p99", BLUE, 10), (100, "p99", BLUE, 10)):
    v = R[key][n - 1]
    ax.plot([n], [v], "o", color=col, markersize=5)
    ax.annotate(f"{v:.2f}", (n, v), xytext=(6 if n < 100 else -4, dy), textcoords="offset points",
                ha="left" if n < 100 else "right", color=INK, fontsize=10)
ax.set_xticks([1, 20, 40, 60, 80, 100])
ax.set_ylim(0, 1.02)
ax.set_xlabel("number of steps in the task")
ax.set_ylabel("probability that every step is right")
save(fig, __file__)
