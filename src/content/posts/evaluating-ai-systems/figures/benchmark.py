# What a benchmark is: a set of tasks, each given to the system under test, a checker for each result, and the share
# of solved tasks as the score. The system under test is the whole agent: model, harness and tools.
from _diagram import BLUE, FROZEN, INK, MUTED, ORANGE, PURPLE, arrow, box, elbow, finish, note
from plotstyle import plt, save

fig, ax = plt.subplots(figsize=(7.8, 2.9))
box(ax, 1.25, 1.75, 2.0, 1.3, "100 tasks\nnever used\nin training", edge=BLUE, lw=1.6, fontsize=9.5)
arrow(ax, (2.25, 1.75), (2.95, 1.75))
note(ax, 2.6, 2.05, "one at\na time", fontsize=8)
ax.add_patch(plt.Rectangle((3.0, 0.85), 3.0, 1.8, facecolor="white", edgecolor=INK, lw=1.4))
note(ax, 4.5, 2.4, "the system under test", color=INK, fontsize=9.5)
box(ax, 3.75, 1.75, 1.2, 0.6, "model", face=FROZEN, fontsize=9)
box(ax, 5.1, 1.75, 1.3, 0.6, "harness", fontsize=9)
box(ax, 4.5, 1.15, 1.3, 0.45, "tools", fontsize=9)
arrow(ax, (6.0, 1.75), (6.7, 1.75))
note(ax, 6.35, 2.0, "result", fontsize=8)
box(ax, 7.6, 1.75, 1.7, 1.0, "checker\nsolved or not", fontsize=9.5)
arrow(ax, (8.45, 1.75), (9.1, 1.75))
box(ax, 9.9, 1.75, 1.5, 1.0, "score\n70 of 100", edge=PURPLE, lw=1.6, fontsize=9.5)
finish(ax, (0, 10.9), (0.6, 2.9))
save(fig, __file__)
