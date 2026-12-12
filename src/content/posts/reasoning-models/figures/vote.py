# Sampling several answers and taking the most common one: the probability that the vote is right against the number
# of attempts, when one attempt is right 60 % of the time (binomial sum from _experiments.py).
import json
from pathlib import Path

from plotstyle import INK, MUTED, plt, save

R = json.loads(Path(__file__).with_name("_results.json").read_text())["vote"]
BLUE = "#0072b2"
fig, ax = plt.subplots(figsize=(7, 3.6))
ax.axhline(R["p"], color=MUTED, lw=1.1, linestyle=(0, (4, 3)))
ax.text(41, R["p"] - 0.012, "one attempt, 0.60", ha="right", va="top", color=MUTED, fontsize=10)
ax.plot(R["n"], R["right"], color=BLUE, marker="o", markersize=4)
for n in (5, 15, 41):
    v = R["right"][R["n"].index(n)]
    ax.annotate(f"{v:.2f}", (n, v), xytext=(0, 8), textcoords="offset points", ha="center", color=INK, fontsize=10)
ax.set_xticks([1, 5, 11, 15, 21, 31, 41])
ax.set_ylim(0.5, 1.0)
ax.set_xlabel("number of sampled answers")
ax.set_ylabel("probability the vote is right")
save(fig, __file__)
