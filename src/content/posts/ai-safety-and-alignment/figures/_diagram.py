"""Shared drawing helpers for the diagrams of the AI safety and alignment post: boxes, arrows and the colours that mean
the same thing in every figure. Yellow is a model being trained, grey is a frozen model, blue frames text that goes
into a model, orange marks what people do."""
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

INK, MUTED, BLUE, ORANGE, PURPLE = "#2b2e33", "#5d6570", "#0072b2", "#d55e00", "#a0478f"
TRAINED, FROZEN = "#f4e3b0", "#d9dce1"


def box(ax, x, y, w, h, text="", face="white", edge=INK, lw=1.4, fontsize=10.5, color=INK, **kw):
    """A rounded box centred at (x, y) with centred text."""
    ax.add_patch(FancyBboxPatch((x - w / 2, y - h / 2), w, h, boxstyle="round,pad=0.02,rounding_size=0.1",
                                facecolor=face, edgecolor=edge, lw=lw))
    if text:
        ax.text(x, y, text, ha="center", va="center", fontsize=fontsize, color=color, linespacing=1.2, **kw)


def arrow(ax, a, b, color=INK, lw=1.3, dashed=False, rad=0.0):
    ax.add_patch(FancyArrowPatch(a, b, arrowstyle="-|>", mutation_scale=11, color=color, lw=lw, shrinkA=0, shrinkB=0,
                                 linestyle=(0, (4, 3)) if dashed else "-", connectionstyle=f"arc3,rad={rad}"))


def elbow(ax, points, color=INK, lw=1.3, dashed=False):
    """A path through the points with an arrowhead on the last segment."""
    xs, ys = zip(*points[:-1])
    ax.plot(xs, ys, color=color, lw=lw, linestyle=(0, (4, 3)) if dashed else "-", solid_capstyle="butt")
    arrow(ax, points[-2], points[-1], color=color, lw=lw, dashed=dashed)


def note(ax, x, y, text, color=MUTED, fontsize=9.5, ha="center", va="center", **kw):
    ax.text(x, y, text, ha=ha, va=va, fontsize=fontsize, color=color, linespacing=1.2, **kw)


def finish(ax, xlim, ylim):
    ax.set_xlim(*xlim)
    ax.set_ylim(*ylim)
    ax.set_aspect("equal")
    ax.axis("off")
    ax.figure.subplots_adjust(left=0, right=1, bottom=0, top=1)  # the diagram fills the figure
