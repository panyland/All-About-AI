# Under the hood of one run of the model inside the agent loop (run 5 of the note's example): what is in the context,
# and how the model turns it into its next turn, one token at a time.
from _diagram import BLUE, FROZEN, INK, MUTED, ORANGE, PURPLE, arrow, box, elbow, finish, note
from plotstyle import plt, save

GREY = "#8a929c"
fig, ax = plt.subplots(figsize=(7.8, 5.3))
# the context, as a stack of parts
note(ax, 2.35, 5.75, "the context of run 5", color=INK, fontsize=10.5)
parts = [(5.15, "system prompt and tool descriptions", GREY, "written once, by whoever built the agent"),
         (4.25, "the task", BLUE, "written by the person"),
         (3.35, "runs 1 to 4: calls and results", ORANGE, "written by the model and by the harness"),
         (2.45, "the text of stats.py", PURPLE, "the result of the last call")]
for y, name, col, sub in parts:
    box(ax, 2.35, y, 4.1, 0.55, name, edge=col, lw=1.6, fontsize=9.5)
    note(ax, 2.35, y - 0.42, sub, fontsize=8)
ax.plot([4.6, 4.75, 4.75, 4.6], [5.45, 5.45, 2.0, 2.0], color=MUTED, lw=1.1)
arrow(ax, (4.75, 3.75), (5.5, 3.75))
# the model
ax.add_patch(plt.Rectangle((5.55, 1.65), 3.75, 4.0, facecolor=FROZEN, edgecolor=INK, lw=1.4, zorder=0))
note(ax, 7.42, 5.4, "the language model", color=INK, fontsize=10.5)
steps = [(4.75, "every token becomes\na vector"), (3.75, "transformer blocks:\nattention reads the whole context"),
         (2.75, "a probability for\nevery possible next token"), (1.98, "one token is picked")]
hs = [0.7, 0.7, 0.7, 0.45]
for (y, s), h in zip(steps, hs):
    box(ax, 7.42, y, 3.3, h, s, fontsize=9)
for (y1, _), (y2, _), h1, h2 in zip(steps, steps[1:], hs, hs[1:]):
    arrow(ax, (7.42, y1 - h1 / 2), (7.42, y2 + h2 / 2))
# the picked token is added to the context, and the model runs again
elbow(ax, [(9.07, 1.98), (10.0, 1.98), (10.0, 4.75), (9.12, 4.75)], color=ORANGE, lw=1.6)
note(ax, 10.15, 3.4, "added to\nthe text,\nand again", color=ORANGE, fontsize=8.5, ha="left")
# what comes out
arrow(ax, (7.42, 1.65), (7.42, 1.2))
box(ax, 5.45, 0.75, 10.3, 0.8, "", edge=ORANGE, lw=1.6)
note(ax, 0.5, 0.92, "what run 5 writes, token by token:", color=INK, fontsize=9, ha="left")
note(ax, 0.5, 0.58, "<think> the sum is divided by one too few . </think> <tool_call> edit_file ( stats.py , … ) <end>",
     color=INK, fontsize=8.6, ha="left", family="monospace")
finish(ax, (0, 10.95), (0.25, 6.0))
save(fig, __file__)
