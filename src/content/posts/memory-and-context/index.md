---
title: "Memory and Context"
date: 2026-12-03
order: 65
description: ""
tags: []
stage: llms-agents
draft: false
---

Memory, for an agent, is whatever lets it use something from earlier, from an earlier step of the task or from an earlier conversation. The model itself keeps nothing between two runs. Its only memory is its [context](/posts/in-context-learning/#the-system-prompt-and-the-context), the one text it is given each time.

That leaves an agent with [two problems](/posts/ai-agents/#limits). The context grows with every step and is read again in full on every run, and at some point the context window is full. This note is about what is done about both, and about how anything survives the end of a conversation.

## Rereading is cheap

In its seven runs, the [coding agent](/posts/ai-agents/#one-run-step-by-step), a model that fixed a bug in a function called `mean` by calling tools in a loop, read 28 parts of context, because each run read everything before it again. Most of that work is the same every time, and it doesn't have to be redone.

The reason is the [causal mask](/posts/attention-and-transformers/#the-causal-mask). Under it, a token only looks at the tokens before it, so nothing that comes later can change what an earlier token computes. When a token is added at the end of a text, the [keys and values](/posts/attention-and-transformers/#queries-keys-and-values) of all earlier tokens stay exactly as they were, in every layer.

So they are stored. For each token that has been processed, the model keeps its keys and values, and this store is called the KV cache. A new token computes only its own query, key and value, and compares its query with the stored keys.

![Two attention grids side by side, for the five tokens the, cat, eats, fish and a full stop. Each row is the token that looks and each column a token it looks at. Under the causal mask the grid is a triangle, with 1 cell in the first row and 5 in the last, 15 cells in all. Left, without a cache: every row again, all 15 cells are orange, 15 cells computed. Right, with the cache: only the new row, the first four rows are grey and the fifth row, the full stop, is orange, 5 cells computed, 10 not needed again](./figures/kv-cache.svg "The attention grid when the fifth token is processed. Without a cache, all five rows are computed again. With it, the keys and values of the first four tokens are stored, so only the new row is computed.")

In the figure, the fifth token of a text is being processed. Without a cache, all five rows of the grid are computed, $1 + 2 + 3 + 4 + 5 = 15$ cells. With the cache, only the new row is, 5 cells.

The cache can be kept from one run of the agent to the next. Run 5 starts with exactly the text of run 4, followed by one new result, so everything up to that result is already stored. Each part of the context is then processed once, 7 parts in all instead of 28. What still grows is the new row. Every new token compares its query with every stored key, so a longer context still makes each token cost more.

The cache only holds as long as the beginning of the text doesn't change. If one token near the start is changed or removed, every token after it has looked at something that is no longer there, and everything from that point on has to be computed again. This is why a harness only ever adds to the end of the context, and why reusing an unchanged beginning costs less. Use of a model is paid for by the token, and tokens read from the cache are offered at a lower price than new ones.

## When the window is full

The cache makes a long context cheaper. It doesn't make the [context window](/posts/large-language-models/#limits) larger. Say the window is 1,000 tokens, a made-up size to keep the numbers small, and say the agent has a longer job this time. After fixing `mean`, it is to add a `median` and a `variance` function to `stats.py`, each with a test. The system prompt and the tool descriptions take 150, the task 20, and each step adds its call and its result. After eight steps the context holds 940 tokens, and the next step won't fit.

The simplest fix is [dropping the oldest part](/posts/in-context-learning/#the-system-prompt-and-the-context). For an agent that is a bad trade, because the oldest part holds the task itself and what has already been tried.

The usual fix is compaction. The harness asks the model to write a summary of the work so far, with what was asked, what has been done and what is left to do. Then it starts a new context with the system prompt, the summary and the last few steps word for word. Everything else is thrown away.

```
summary of the work so far . the test for mean failed because mean
divided by len(xs) - 1 . this is fixed in stats.py . median was added
and its test passes . left to do : add variance , with a test .
```

In the example, the summary is 80 tokens, and it stands in for the task and the first six steps, which took 610. The context goes from 940 tokens to 410, and the agent goes on.

<figure>
<div class="linear-maps single"><context-plot label="A horizontal bar stands for a context window of 1,000 tokens, with a counter of the tokens in it. Below the bar, a box for a notes file on disk, outside the context. At the start the bar holds the system prompt and tools, 150 tokens, and the task, 20. Eight steps are added one after another, each a tool call with its result, and the counter rises to 940 of 1,000, nearly full. Then compaction: the bar now holds the system prompt and tools, a summary of 80 tokens and steps 7 and 8, 410 tokens in all. Three more steps bring it to 720. Then a line appears in the notes file: mean and median are in stats.py, run the tests after every edit. Finally a new conversation starts: the bar holds only the system prompt and tools, the notes, 40 tokens, and a new task, 210 tokens in all, and the notes file is unchanged."></context-plot></div>
<figcaption>The context of an agent over a long task. It fills with steps, is compacted into a summary, and fills again. A new conversation starts empty, apart from the notes that were written to a file.</figcaption>
</figure>

Compaction has a price. The summary is shorter because it leaves things out, and what it leaves out is gone. The model writes it the way it writes everything, as probable text, so it can drop the one detail that turns out to matter later, or state something slightly wrong. The new context also has a new beginning, so the cache is lost and has to be built once more.

## Remembering across conversations

When a conversation ends, its context is gone. The next one starts with the system prompt and the tool descriptions and nothing else. The weights haven't changed either, since nothing was trained. So an agent that fixed `mean` yesterday knows nothing about the project today.

The fix follows from everything above. What should last has to be written down somewhere outside the model and put into the context again later. There is no other way in.

The agent can write the notes itself. It already has a tool that [edits files](/posts/ai-agents/#the-task-and-the-tools), so it can keep a file of things worth knowing next time:

```
mean and median are in stats.py . run the tests after every edit .
```

At the start of the next conversation, the harness loads this file into the context, or the agent reads it with a tool. The model then has the notes in front of it and uses them like any other text in its context.

A person can write such a file too. Many coding agents look for a file of standing instructions in the project, with how the tests are run, which conventions the code follows, and what not to touch, and the harness puts it into the context at every start. It works like a [system prompt](/posts/in-context-learning/#the-system-prompt-and-the-context) that belongs to the project.

When there are too many notes to load them all, they are searched. The notes are cut into chunks and stored with their vectors, and only the ones that fit the task are brought in, which is [retrieval](/posts/retrieval-augmented-generation/) again.

In all of these, the model stays exactly the same. What looks like an agent remembering is text that was written down in one conversation and read in another.

## Limits

A summary loses detail, and nobody knows beforehand which detail will be needed. After a compaction, an agent may repeat a step it had already tried, or forget a restriction the person gave at the start.

A stored note can be wrong or out of date, and the model reads it as it reads everything in its context. If the project has changed since the note was written, the agent may act on the note anyway.

A fuller context is also not a better one. Text that has nothing to do with the current step gets in the way of the text that does, and models tend to use the start and the end of a very long context better than its middle. A good harness keeps the context small, and it does so for the sake of the answers, not only for the cost.

And it is still one context. A large job has parts that have little to do with each other, and all of them crowd into the same window. Giving each part to an agent of its own, with its own context, is what a [multi-agent system](/posts/multi-agent-systems/) does.

## Summary

An agent's only memory is its context. Reading it again on every run is affordable because of the KV cache, which stores the keys and values of the tokens already processed, so that only new tokens are computed, 5 cells instead of 15 for the fifth token of the example. The cache holds only while the beginning of the context stays unchanged. When the window is full, compaction has the model write a summary that replaces the older steps, which frees room and loses detail. In the example the context went from 940 tokens to 410. Nothing carries over to a new conversation by itself. What should last is written to a file, by the agent or by a person, and loaded into the context again.
