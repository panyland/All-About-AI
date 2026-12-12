# The same two scores on a small and a large benchmark: the solved shares of agent A (0.70) and agent B (0.76) with
# their 95 % confidence intervals, on 100 tasks and on 2,000 tasks (_experiments.py).
import json
from pathlib import Path

from plotstyle import INK, MUTED, plt, save

R = json.loads(Path(__file__).with_name("_results.json").read_text())["interval"]
BLUE, ORANGE = "#0072b2", "#d55e00"
fig, ax = plt.subplots(figsize=(7, 3.3))
rows = [("100", "A", 3.0, BLUE), ("100", "B", 2.4, ORANGE), ("2000", "A", 1.0, BLUE), ("2000", "B", 0.4, ORANGE)]
for n, name, y, col in rows:
    d = R[n][name]
    ax.plot([d["low"], d["high"]], [y, y], color=col, lw=3, solid_capstyle="butt")
    ax.plot([d["share"]], [y], "o", color=col, markersize=7)
    ax.text(d["high"] + 0.008, y, f"agent {name}: {d['low']:.2f} to {d['high']:.2f}", va="center", ha="left", color=INK,
            fontsize=10)
ax.text(0.555, 3.55, "100 tasks", color=INK, fontsize=11, va="center")
ax.text(0.555, 1.55, "2,000 tasks", color=INK, fontsize=11, va="center")
ax.set_xlim(0.55, 1.0)
ax.set_ylim(0, 3.9)
ax.set_yticks([])
ax.set_xticks([0.6, 0.7, 0.8, 0.9])
ax.spines["left"].set_visible(False)
ax.grid(axis="y", visible=False)
ax.set_xlabel("share of tasks solved")
save(fig, __file__)
