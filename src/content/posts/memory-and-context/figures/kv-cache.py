# The KV cache: the attention grid of a five-token text under the causal mask, at the moment the fifth token is
# processed. Left, without a cache every row is computed again. Right, with the cache the keys and values of the
# first four tokens are stored, so their rows are not needed again and only the new row is computed.
from plotstyle import INK, MUTED, plt, save

ORANGE, STORED = "#f2b48a", "#d9dce1"
TOKENS = ["the", "cat", "eats", "fish", "."]
fig, axes = plt.subplots(1, 2, figsize=(7.8, 3.5))
titles = ["without a cache: every row again", "with the cache: only the new row"]
counts = ["15 cells computed", "5 cells computed, 10 not needed again"]
for ax, cached, title, count in zip(axes, (False, True), titles, counts):
    for i in range(5):
        for j in range(i + 1):
            new = (not cached) or i == 4
            ax.add_patch(plt.Rectangle((j, 4 - i), 1, 1, facecolor=ORANGE if new else STORED, edgecolor="white", lw=2))
        ax.text(-0.25, 4.5 - i, TOKENS[i], ha="right", va="center", fontsize=10.5, color=INK,
                fontweight="bold" if i == 4 else "normal")
        ax.text(i + 0.5, 5.2, TOKENS[i], ha="center", va="bottom", fontsize=10.5, color=INK)
    ax.text(2.5, 6.15, title, ha="center", va="bottom", fontsize=11, color=INK)
    ax.text(2.5, -0.35, count, ha="center", va="top", fontsize=10, color=MUTED)
    ax.text(-1.45, 2.5, "the token that looks", ha="center", va="center", rotation=90, fontsize=9, color=MUTED)
    ax.set_xlim(-1.8, 5.6)
    ax.set_ylim(-1.0, 6.9)
    ax.set_aspect("equal")
    ax.axis("off")
fig.subplots_adjust(left=0.01, right=0.99, bottom=0.01, top=0.99, wspace=0.05)
save(fig, __file__)
