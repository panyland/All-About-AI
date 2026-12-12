# An agent as a tool: the lead agent's loop on the left writes a tool call that starts another agent. The harness
# runs a second loop with a fresh context, and that loop's last turn comes back to the lead as the tool result.
from _diagram import BLUE, FROZEN, INK, MUTED, ORANGE, PURPLE, arrow, box, finish, note
from plotstyle import plt, save

fig, ax = plt.subplots(figsize=(7.8, 3.7))
# the lead's loop
ax.add_patch(plt.Rectangle((0.25, 0.55), 3.5, 3.25, facecolor="white", edgecolor=INK, lw=1.4))
note(ax, 2.0, 3.5, "the lead agent", color=INK, fontsize=10.5)
box(ax, 2.0, 2.75, 2.5, 0.7, "language model", face=FROZEN, fontsize=9.5)
box(ax, 2.0, 1.45, 2.5, 0.7, "harness", fontsize=9.5)
arrow(ax, (1.6, 2.4), (1.6, 1.8))
arrow(ax, (2.4, 1.8), (2.4, 2.4))
note(ax, 2.0, 0.85, "its own context", fontsize=8.5)
# the subagent's loop
ax.add_patch(plt.Rectangle((6.3, 0.55), 4.35, 3.25, facecolor="white", edgecolor=ORANGE, lw=1.6))
note(ax, 8.47, 3.5, "a subagent", color=INK, fontsize=10.5)
box(ax, 7.6, 2.75, 2.2, 0.7, "language model", face=FROZEN, fontsize=9.5)
box(ax, 7.6, 1.45, 2.2, 0.7, "harness", fontsize=9.5)
arrow(ax, (7.2, 2.4), (7.2, 1.8))
arrow(ax, (8.0, 1.8), (8.0, 2.4))
box(ax, 9.85, 1.45, 1.2, 0.7, "tools", fontsize=9.5)
ax.annotate("", xy=(9.25, 1.45), xytext=(8.7, 1.45), arrowprops=dict(arrowstyle="<|-|>", color=INK, lw=1.3,
                                                                     shrinkA=0, shrinkB=0, mutation_scale=10))
note(ax, 8.47, 0.85, "a fresh context: system prompt, tools, the brief", fontsize=8.5)
# the call and the result
arrow(ax, (3.25, 1.62), (6.3, 1.62), color=ORANGE, lw=1.6)
note(ax, 5.0, 2.03, "tool call:\nstart_agent ( role , brief )", color=ORANGE, fontsize=9)
arrow(ax, (6.3, 1.25), (3.25, 1.25), color=PURPLE, lw=1.6)
note(ax, 5.0, 0.85, "tool result:\nthe subagent's last turn", color=PURPLE, fontsize=9)
finish(ax, (0, 10.9), (0.35, 4.0))
save(fig, __file__)
