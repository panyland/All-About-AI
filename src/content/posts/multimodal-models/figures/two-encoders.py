# Two encoders and one shared space: an image goes through the image encoder and its caption through the text
# encoder, each gives one vector, and the cosine similarity of the two vectors says how well they match.
from _blobs import render
from _diagram import BLUE, INK, MUTED, ORANGE, TRAINED, arrow, box, elbow, finish, note
from plotstyle import plt, save

fig, ax = plt.subplots(figsize=(7.8, 3.3))
# the image and its caption
ax.imshow(render(7.5, 2.5, 0), cmap="gray_r", vmin=0, vmax=1, extent=(0.55, 1.75, 2.45, 3.65), interpolation="nearest")
ax.add_patch(plt.Rectangle((0.55, 2.45), 1.2, 1.2, fill=False, edgecolor=BLUE, lw=1.6))
note(ax, 1.15, 3.9, "image", color=INK, fontsize=10)
box(ax, 1.15, 1.0, 2.0, 0.7, "“a small circle”", edge=ORANGE, lw=1.6, fontsize=10)
note(ax, 1.15, 1.6, "its caption", color=INK, fontsize=10)
arrow(ax, (1.85, 3.05), (2.75, 3.05))
arrow(ax, (2.2, 1.0), (2.75, 1.0))
box(ax, 4.15, 3.05, 2.7, 1.1, "image encoder\ntransformer on 16 patches", face=TRAINED, fontsize=9.5)
box(ax, 4.15, 1.0, 2.7, 1.1, "text encoder\ntransformer on 3 tokens", face=TRAINED, fontsize=9.5)
arrow(ax, (5.55, 3.05), (6.3, 3.05))
arrow(ax, (5.55, 1.0), (6.3, 1.0))
box(ax, 7.0, 3.05, 1.3, 0.7, "one vector", edge=BLUE, lw=1.6, fontsize=9.5)
box(ax, 7.0, 1.0, 1.3, 0.7, "one vector", edge=ORANGE, lw=1.6, fontsize=9.5)
elbow(ax, [(7.7, 3.05), (9.2, 3.05), (9.2, 2.55)])
elbow(ax, [(7.7, 1.0), (9.2, 1.0), (9.2, 1.5)])
box(ax, 9.2, 2.025, 2.2, 0.95, "cosine similarity\nhigh for a true pair", fontsize=9.5)
note(ax, 4.15, 2.03, "both trained together", fontsize=9)
finish(ax, (0, 10.9), (0.3, 4.2))
save(fig, __file__)
