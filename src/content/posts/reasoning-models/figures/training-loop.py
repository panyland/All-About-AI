# How a reasoning model is trained: a problem with a known answer goes into the model, the model writes its thinking
# and an answer, a checking program compares the answer with the known one, and the reward scales a policy gradient
# step on the whole text. One attempt at the note's example, which gets reward 1.
from _diagram import BLUE, INK, MUTED, PURPLE, TRAINED, arrow, box, elbow, finish, note
from plotstyle import plt, save

fig, ax = plt.subplots(figsize=(7.8, 4.3))
box(ax, 1.3, 3.6, 2.2, 1.0, "problem\nwhat is 23 × 17 + 5 ?", edge=BLUE, lw=1.6, fontsize=9.5)
arrow(ax, (2.4, 3.6), (3.0, 3.6))
box(ax, 4.1, 3.6, 2.2, 1.0, "language model\nbeing trained", face=TRAINED, fontsize=10)
arrow(ax, (5.2, 3.6), (5.8, 3.6))
box(ax, 7.55, 3.6, 3.5, 1.9, "", fontsize=9.5)
note(ax, 7.55, 4.3, "thinking, not checked", color=INK, fontsize=10)
note(ax, 7.55, 3.72, "23 × 10 = 230 .  23 × 7 = 161 .\n230 + 161 = 391 .  391 + 5 = 396 .", fontsize=9)
ax.plot([5.95, 9.15], [3.2, 3.2], color=MUTED, lw=0.9)
note(ax, 7.55, 2.93, "answer:  396", color=INK, fontsize=10)
# only the answer goes to the checker
arrow(ax, (7.55, 2.65), (7.55, 1.75))
note(ax, 7.7, 2.2, "only the answer", fontsize=9, ha="left")
box(ax, 7.55, 1.2, 2.6, 1.1, "checker, a program\nis the answer 396 ?", fontsize=10)
elbow(ax, [(1.3, 3.1), (1.3, 0.35), (7.55, 0.35), (7.55, 0.65)], color=MUTED, dashed=True)
note(ax, 3.2, 0.55, "the known answer, 396", fontsize=9)
arrow(ax, (6.25, 1.2), (5.25, 1.2))
box(ax, 4.55, 1.2, 1.4, 0.8, "reward 1", fontsize=10)
elbow(ax, [(4.1, 1.6), (4.1, 3.1)], color=PURPLE, lw=1.8)
note(ax, 3.95, 2.35, "policy gradient step:\nthe thinking and the answer\nbecome more likely", color=PURPLE, fontsize=9, ha="right")
finish(ax, (0, 10.9), (0.1, 4.75))
save(fig, __file__)
