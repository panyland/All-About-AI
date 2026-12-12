# Two ways to write the same internal vector (0.6, 0.8) as a sum of feature directions: as 0.6 "animal" plus 0.8
# "food", or as 1.0 "fish". Both rebuild the vector exactly; the second uses one feature (_experiments.py).
from plotstyle import INK, MUTED, origin_axes, plt, save

BLUE, ORANGE, PURPLE = "#0072b2", "#d55e00", "#a0478f"
fig, axes = plt.subplots(1, 2, figsize=(7.4, 3.6))


def arr(ax, a, b, color, lw=2.6, ls="-"):
    ax.annotate("", xy=b, xytext=a, arrowprops=dict(arrowstyle="-|>", color=color, lw=lw, linestyle=ls,
                                                      shrinkA=0, shrinkB=0, mutation_scale=13))


for ax, sparse in zip(axes, (False, True)):
    ax.set_xlim(-0.12, 1.5)
    ax.set_ylim(-0.12, 1.12)
    ax.set_xticks([0.5, 1.0])
    ax.set_yticks([0.5, 1.0])
    ax.set_aspect("equal")
    origin_axes(ax, xlabel="", ylabel="")
    ax.plot([0.6], [0.8], "o", color=INK, markersize=7, zorder=5)
    ax.text(0.64, 0.84, "the vector (0.6, 0.8)", color=INK, fontsize=9.5, ha="left", va="bottom")
    if sparse:
        arr(ax, (0, 0), (0.6, 0.8), PURPLE)
        ax.text(0.42, 0.36, "1.0 × fish", color=PURPLE, fontsize=10, ha="left")
        ax.set_title("one feature, amounts add up to 1.0", fontsize=10.5)
    else:
        arr(ax, (0, 0), (0.6, 0), BLUE)
        arr(ax, (0.6, 0), (0.6, 0.8), ORANGE)
        ax.text(0.3, 0.05, "0.6 × animal", color=BLUE, fontsize=10, ha="center", va="bottom")
        ax.text(0.64, 0.4, "0.8 × food", color=ORANGE, fontsize=10, ha="left", va="center")
        ax.set_title("two features, amounts add up to 1.4", fontsize=10.5)
fig.subplots_adjust(wspace=0.25)
save(fig, __file__)
