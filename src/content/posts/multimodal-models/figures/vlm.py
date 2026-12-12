# How a language model is given an image: the image encoder turns the 16 patches into 16 vectors, a projection layer
# maps them to the size of the language model's token vectors, and they are placed in the context in front of the
# question. The language model reads the whole row and writes the answer.
from _blobs import render
from _diagram import BLUE, FROZEN, INK, MUTED, ORANGE, TRAINED, arrow, box, elbow, finish, note
from plotstyle import plt, save

fig, ax = plt.subplots(figsize=(7.8, 4.6))
ax.imshow(render(7.5, 4.0, 0), cmap="gray_r", vmin=0, vmax=1, extent=(0.3, 1.5, 3.75, 4.95), interpolation="nearest")
ax.add_patch(plt.Rectangle((0.3, 3.75), 1.2, 1.2, fill=False, edgecolor=BLUE, lw=1.6))
note(ax, 0.9, 5.2, "image", color=INK, fontsize=10)
arrow(ax, (1.6, 4.35), (2.15, 4.35))
box(ax, 3.15, 4.35, 2.0, 1.0, "image encoder\nfrozen", face=FROZEN, fontsize=10)
arrow(ax, (4.15, 4.35), (5.45, 4.35))
note(ax, 4.8, 4.72, "16 patch\nvectors", fontsize=8.5)
box(ax, 6.45, 4.35, 2.0, 1.0, "projection\ntrained", face=TRAINED, fontsize=10)
note(ax, 7.65, 4.35, "one linear layer, maps each\nvector to the size of the language\nmodel's token vectors", fontsize=8.5, ha="left")
# the context row
Y = 2.55
elbow(ax, [(6.45, 3.85), (6.45, 3.45), (2.9, 3.45), (2.9, Y + 0.42)], color=BLUE)
xs = [0.5 + 0.3 * k for k in range(16)]
for x in xs:
    ax.add_patch(plt.Rectangle((x - 0.12, Y - 0.3), 0.24, 0.6, facecolor="#d5e8f3", edgecolor=BLUE, lw=1.0))
ax.plot([0.3, 0.3, 5.2, 5.2], [Y - 0.42, Y - 0.52, Y - 0.52, Y - 0.42], color=BLUE, lw=1.0)
note(ax, 2.75, Y - 0.75, "16 image vectors, in the place of <image>", color=BLUE, fontsize=9)
words = ["what", "shape", "is", "this", "?"]
wx = [5.85, 6.85, 7.65, 8.35, 9.0]
ww = [0.8, 0.95, 0.5, 0.7, 0.4]
for x, w, s in zip(wx, ww, words):
    box(ax, x, Y, w, 0.6, s, edge=ORANGE, lw=1.2, fontsize=9.5)
ax.plot([5.4, 5.4, 9.25, 9.25], [Y - 0.42, Y - 0.52, Y - 0.52, Y - 0.42], color=ORANGE, lw=1.0)
note(ax, 7.3, Y - 0.75, "the question, as token vectors", color=ORANGE, fontsize=9)
note(ax, 10.05, Y, "the\ninput", color=INK, fontsize=9.5)
# the language model
arrow(ax, (4.8, Y - 0.95), (4.8, 1.35))
box(ax, 4.8, 0.85, 2.6, 1.0, "language model\nfrozen", face=FROZEN, fontsize=10)
arrow(ax, (6.1, 0.85), (7.0, 0.85))
box(ax, 7.9, 0.85, 1.8, 0.7, "a circle .", fontsize=10)
finish(ax, (0, 10.9), (0.25, 5.45))
save(fig, __file__)
