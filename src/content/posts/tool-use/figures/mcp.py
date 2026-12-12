# The Model Context Protocol: one application, with the language model inside it, connected to three MCP servers
# that each offer a tool. The application asks every server which tools it has and passes on the model's tool calls.
from _diagram import BLUE, FROZEN, INK, MUTED, ORANGE, PURPLE, arrow, box, finish, note
from plotstyle import plt, save

fig, ax = plt.subplots(figsize=(7.8, 4.3))
# the application, with the model inside
box(ax, 1.75, 2.9, 3.0, 2.6, "", lw=1.6)
note(ax, 1.75, 3.9, "application", color=INK, fontsize=10.5)
note(ax, 1.75, 3.55, "the MCP client", fontsize=9)
box(ax, 1.75, 2.45, 2.2, 0.9, "language model", face=FROZEN, fontsize=10)
note(ax, 1.75, 1.85, "sees only text", fontsize=8.5)
# the servers
servers = [(4.1, "calculator", "a calculator program"), (2.9, "search", "the notes"), (1.7, "send_message", "a mail account")]
for y, tool, behind in servers:
    ax.annotate("", xy=(6.05, y), xytext=(3.3, y), arrowprops=dict(arrowstyle="<|-|>", color=PURPLE, lw=1.6,
                                                                    shrinkA=0, shrinkB=0, mutation_scale=11))
    box(ax, 7.2, y, 2.2, 0.85, f"MCP server\n{tool}", edge=PURPLE, lw=1.6, fontsize=9.5)
    arrow(ax, (8.35, y), (8.95, y), color=MUTED)
    note(ax, 9.05, y, behind, ha="left", fontsize=9)
note(ax, 4.68, 4.32, "MCP", color=PURPLE, fontsize=10)
# the two exchanges
note(ax, 0.25, 0.85, "1.  The application asks each server for its tools: names, descriptions, arguments.", color=INK,
     fontsize=9.5, ha="left")
note(ax, 0.25, 0.45, "2.  When the model writes a call, the application sends it to the right server and gets the result.",
     color=INK, fontsize=9.5, ha="left")
finish(ax, (0, 10.9), (0.15, 4.75))
save(fig, __file__)
