# An image as a sequence: the 16x16 blob image cut into 16 patches of 4x4 pixels, one patch on the edge of the circle
# with its 16 pixel values, and the vector of three numbers a hand-chosen matrix W makes of it (_experiments.py).
import json
from pathlib import Path

from _blobs import render
from _diagram import BLUE, INK, MUTED, ORANGE, arrow, note
from plotstyle import plt, save

R = json.loads(Path(__file__).with_name("_results.json").read_text())["patch"]
img = render(7.5, 4.0, 0)
fig, ax = plt.subplots(figsize=(7.8, 3.3))
# the image with its patch grid, drawn in a 4x4 square at (0.3, 0.5)
X0, Y0, S = 0.3, 0.45, 3.2
ax.imshow(img, cmap="gray_r", vmin=0, vmax=1, extent=(X0, X0 + S, Y0, Y0 + S), interpolation="nearest", zorder=1)
for k in range(5):
    ax.plot([X0 + k * S / 4] * 2, [Y0, Y0 + S], color=ORANGE, lw=1.1, zorder=2)
    ax.plot([X0, X0 + S], [Y0 + k * S / 4] * 2, color=ORANGE, lw=1.1, zorder=2)
n = 1
for i in range(4):
    for j in range(4):
        dark = img[i * 4:(i + 1) * 4, j * 4:(j + 1) * 4].mean() > 0.5
        ax.text(X0 + j * S / 4 + 0.09, Y0 + S - i * S / 4 - 0.09, str(n), ha="left", va="top", fontsize=7.5,
                color="white" if dark else MUTED, zorder=3)
        n += 1
r, c = R["row"], R["col"]
px, py = X0 + c * S / 4, Y0 + S - (r + 1) * S / 4
ax.add_patch(plt.Rectangle((px, py), S / 4, S / 4, fill=False, edgecolor=BLUE, lw=2.6, zorder=4))
note(ax, X0 + S / 2, Y0 + S + 0.28, "16 × 16 pixels, cut into 16 patches", color=INK, fontsize=10)
# the patch, enlarged, with its pixel values
Q0, QY, C = 4.5, 1.05, 0.5
arrow(ax, (px + S / 4 + 0.05, py + S / 8), (Q0 - 0.12, QY + 2 * C), color=BLUE)
for i in range(4):
    for j in range(4):
        v = R["pixels"][i][j]
        ax.add_patch(plt.Rectangle((Q0 + j * C, QY + (3 - i) * C), C, C, facecolor=str(1 - v), edgecolor=MUTED, lw=0.6))
        ax.text(Q0 + (j + 0.5) * C, QY + (3.5 - i) * C, f"{v:.2f}".rstrip("0").rstrip(".") if v not in (0, 1) else str(int(v)),
                ha="center", va="center", fontsize=8, color="white" if v > 0.5 else INK)
ax.add_patch(plt.Rectangle((Q0, QY), 4 * C, 4 * C, fill=False, edgecolor=BLUE, lw=2))
note(ax, Q0 + 2 * C, QY + 4 * C + 0.28, "patch 6, its 16 pixel values", color=INK, fontsize=10)
# the vector
VX = 8.15
arrow(ax, (Q0 + 4 * C + 0.12, QY + 2 * C), (VX - 0.55, QY + 2 * C))
note(ax, (Q0 + 4 * C + VX - 0.45) / 2, QY + 2 * C + 0.22, "$W$", color=INK, fontsize=12)
labels = ["how dark", "right half minus left half", "bottom half minus top half"]
for k, v in enumerate(R["vector"]):
    y = QY + 2 * C + (1 - k) * 0.55
    ax.add_patch(plt.Rectangle((VX - 0.4, y - 0.24), 0.8, 0.48, facecolor="white", edgecolor=INK, lw=1.2))
    ax.text(VX, y, f"{v:.2f}", ha="center", va="center", fontsize=10, color=INK)
    note(ax, VX + 0.52, y, labels[k], ha="left", fontsize=8.5)
note(ax, VX, QY + 4 * C + 0.28, "its vector", color=INK, fontsize=10)
ax.set_xlim(0, 10.9)
ax.set_ylim(0.2, 4.2)
ax.set_aspect("equal")
ax.axis("off")
fig.subplots_adjust(left=0, right=1, bottom=0, top=1)
save(fig, __file__)
