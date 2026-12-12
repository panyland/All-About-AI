---
title: "Multi-Agent Systems"
date: 2026-12-03
order: 66
description: ""
tags: []
stage: llms-agents
draft: false
---

A multi-agent system is several agents working on one job. One of them, the lead agent, splits the job into parts, hands each part to another agent, and puts the results together. Each agent has its own context.

The [previous note](/posts/memory-and-context/#limits) ended on the reason for it. One agent has one context, and a large job has parts that have little to do with each other. All of them crowd into the same window, and what one part left behind gets in the way of the next.

## An agent as a tool

Nothing new has to be built for this. An [agent](/posts/ai-agents/#the-harness) is a loop that takes a task, works until it is done, and ends with a turn of text. From the outside, that is what a [tool](/posts/tool-use/#a-call-is-just-text) is, something that takes an input and gives a result back. So the lead agent gets one more tool in its list:

```
start_agent ( role , brief ) :
starts another agent and returns its report .
```

The brief is the task for the other agent, written by the lead. When the lead writes this call, its harness doesn't run a small program. It starts a second loop, with a new and empty context that holds a system prompt for the role, that role's tools, and the brief. The second agent, called a subagent, works through its own calls and results. Its last turn, the one without a tool call, goes back to the lead as the tool result.

![A diagram. On the left a box, the lead agent, with a language model and a harness inside it, joined by two arrows, and the note its own context. On the right an orange-framed box, a subagent, with its own language model and harness joined by two arrows, a tools box connected to its harness, and the note a fresh context: system prompt, tools, the brief. An orange arrow leads from the lead's harness to the subagent, labelled tool call: start_agent ( role , brief ). A purple arrow leads back, labelled tool result: the subagent's last turn](./figures/agent-as-tool.svg "To the lead agent, another agent is a tool. The call carries the brief, and the result is the last thing the subagent wrote.")

The lead sees only that last turn. Everything the subagent read and tried on the way stays in the subagent's context, which is thrown away when it finishes. For the lead, a subagent that read twenty web pages costs one short tool result.

## One job, four agents

The example is a small job with unlike parts. The person asks for a web page that explains the [law of large numbers](/posts/sampling-and-the-law-of-large-numbers/), with a chart.

The lead has three roles to start, and each has its own tools.

- The **researcher** can search the web, open pages and write a file of notes. It finds what the page should say.
- The **builder** can read and write files and run code. It writes the page and the code that draws the chart.
- The **reviewer** can open the finished page and take a screenshot of it. It looks at the result the way a reader would.

The numbers in the animation are made up. Every context window is 1,000 tokens, as in the [previous note](/posts/memory-and-context/#when-the-window-is-full).

<figure>
<div class="linear-maps single"><multi-agent-plot label="At the top, the lead agent with its context as a bar, a window of 1,000 tokens. Below, three columns, researcher, builder and reviewer, each with its own context bar, the brief it was given and the report it sends back. At the bottom, the files of the project, shared by all agents. The person gives the lead a task. The lead starts the researcher and the builder at the same time. The researcher's brief is to find a definition and a coin example and write notes.md, and its context fills to 800 tokens. The builder's brief is to chart the share of heads over 1,000 tosses and save chart.png, and its context fills to 500 tokens. Both report in one sentence, their contexts are thrown away, and notes.md and chart.png appear among the files. The lead starts the builder again, to write page.html from notes.md with chart.png in it, 700 tokens, and page.html appears. The lead starts the reviewer, to open page.html, look at it and report any problems. Its context of 530 tokens includes a screenshot of 200 tokens, and it reports that two labels on the chart overlap. The lead starts the builder a third time to move the labels apart, 400 tokens, and the reviewer a second time, 480 tokens, which finds no problems. The lead's own context grows by a brief and a report of 30 tokens each per start and ends at 530 of 1,000 tokens."></multi-agent-plot></div>
<figcaption>One job done by a lead agent and three kinds of subagent. Each start gets a fresh context and leaves only a short report with the lead. The work itself is passed on through the files.</figcaption>
</figure>

The job takes six starts, in five rounds.

1. The lead starts the researcher and the builder at the same time. The researcher writes a definition and a coin-tossing example to `notes.md`. The builder writes code that tosses a coin 1,000 times, plots the share of heads, and saves the plot as `chart.png`.
2. The lead starts the builder again, to write `page.html` from the notes and the chart.
3. The lead starts the reviewer, which reports that two labels on the chart overlap.
4. The lead starts the builder a third time, to move the labels apart.
5. The lead starts the reviewer again, and it finds no problems.

Then the lead tells the person that the page is ready.

Two things in this run are worth a closer look.

A subagent remembers nothing. The builder of step 2 is a new start with an empty context, and it knows nothing of the builder that drew the chart. So the brief has to say everything it needs, including the names of the files. The work itself is handed on through the files, which all agents share. This is [memory outside the context](/posts/memory-and-context/#remembering-across-conversations) again, used between agents.

The reviewer works with an image. Its tool returns the screenshot, and the picture goes into its context as [patch vectors](/posts/multimodal-models/#giving-the-image-to-the-language-model), next to the text:

```
<assistant> <tool_call> screenshot ( page.html ) <end>
<tool_result> <image>
<assistant> two labels on the chart overlap . <end>
```

The builder could not have found this. It wrote the code that draws the chart, and the code was correct. The fault only shows in the picture, and the builder never looked at it. The same loop that fixed a function with text tools is here working with a search, with code, and with an image, and the only thing that changed from agent to agent is the list of tools.

## Why split the work

The first reason is the context. Had one agent done the whole job, its context would have held the system prompt and the task, 170 tokens, and the work of all six starts, 2,330 tokens. That is 2,500 tokens, two and a half windows, so it would have needed at least two [compactions](/posts/memory-and-context/#when-the-window-is-full) and lost detail at each. With the work split, the largest context is the researcher's, with 800 tokens. The lead's context gets only a brief and a report of 30 tokens each per start, and it ends at 530.

The second is time. The researcher and the first builder don't depend on each other, so they run at the same time. If the research takes 4 minutes and the chart 3, both are done after 4 minutes and not after 7. Only independent parts gain from this. The page couldn't be written before the notes existed.

The third is a second pair of eyes. The reviewer's context holds the finished page and nothing of how it was made. An agent that reviews its own work reads it with all its own reasoning still in the context, and tends to see what it meant to make. A fresh context sees only what is there.

## What it costs

Splitting the work uses more tokens. Every subagent reads its own system prompt, tool descriptions and brief. Added up, the seven contexts of the example hold 3,940 tokens, against 2,500 for the single agent, about 1.6 times as many.

Every hand-over loses something. A brief is the lead's short account of what is needed, and a report is the subagent's short account of what it did. Both are summaries, with the weakness a [compaction summary](/posts/memory-and-context/#when-the-window-is-full) has. If the lead's brief in step 4 had said only "fix the chart", the builder would have had to guess what was wrong with it.

The lead also can't check what it is told. It believes "no problems found" without having seen the screenshot. A wrong report from one agent becomes a fact in the lead's context, and it is passed on in the next brief.

And agents that work at the same time can get in each other's way. The researcher and the builder were given different files to write. Had both been told to write `page.html`, one would have overwritten the other's work.

## Limits

A small job is better done by one agent. Fixing the [`mean` function](/posts/ai-agents/#one-run-step-by-step) took seven steps in one context, and splitting it up would only have added briefs, reports and cost.

The split has to be a good one, and the lead makes it before the work has shown what is hard. Parts that turn out to depend on each other were split wrongly, and the agents then work from guesses about each other's results.

More agents also means more that happens unseen. Each one [acts](/posts/tool-use/#reading-computing-and-acting) through its own tools, and the person sees only what the lead reports at the end, which is one more summary. How to tell whether such a system did its job well is [its own subject](/posts/evaluating-ai-systems/), and so is [keeping it from doing harm](/posts/ai-safety-and-alignment/).

## Summary

A multi-agent system is a lead agent that hands parts of a job to other agents. Starting an agent is a tool call. The call carries a brief, the subagent works in a fresh context of its own, and its last turn comes back as the tool result. In the example, a researcher, a builder and a reviewer made a page in six starts, with a search, with code and with a screenshot that showed a fault the code couldn't. Splitting keeps every context small, 800 tokens at most where a single agent would have needed 2,500, lets independent parts run at the same time, and gives the work a reader with a fresh context. It costs more tokens in total, about 1.6 times as many here, and every brief and report is a summary that can leave out or get wrong what the next agent needed.
