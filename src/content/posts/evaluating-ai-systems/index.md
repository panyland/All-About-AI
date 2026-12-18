---
title: "Evaluating AI Systems"
date: 2026-12-03
order: 67
description: ""
tags: []
stage: llms-agents
draft: false
---

Evaluating an AI system means measuring how well it does its job, on tasks it was not trained on. The result is a number that can be compared, between two models, two harnesses or two versions of the same agent.

An [agent](/posts/ai-agents/#the-harness) is a system of a model, a harness that runs it in a loop, and tools. What is left is to tell how well it works. For a classifier this is simple. Every test example has one right label, and the [accuracy](/posts/evaluating-models/) is the share the model gets right. An agent doesn't give a label. It gives a changed project, a web page or an answer of several paragraphs, and it may reach it by a different path every time.

## A benchmark

The standard tool is a benchmark, a fixed set of tasks with a way to check each result. For a [coding agent](/posts/ai-agents/#the-task-and-the-tools), which fixes a program by reading files, editing them and running tests, a task is a project with a bug and a description of it, and the check is a set of tests that the fixed project has to pass. The score is the share of tasks that were solved.

![A diagram from left to right. A blue box, 100 tasks, never used in training. An arrow labelled one at a time leads into a frame, the system under test, which holds three boxes, model, harness and tools. An arrow labelled result leads to a box, checker, solved or not, and from there an arrow leads to a purple box, score, 70 of 100](./figures/benchmark.svg "A benchmark. Every task goes through the whole system, a checker decides whether it was solved, and the score is the share of solved tasks.")

The checker is the same kind of program that gave the reward in [training](/posts/ai-agents/#learning-from-finished-tasks). The difference is in what the number is used for. In training it changes the weights. Here nothing is changed, and the tasks must be ones the model has never been trained on, for the reason a [test set](/posts/overfitting-and-generalization/#choosing-the-complexity-without-cheating) is kept apart.

What is tested is the whole system. The same model solves more tasks with a better harness, better tool descriptions or a larger limit on steps, so a score belongs to a model together with everything around it.

## When no program can check

Tests can check code. No test can check the [web page](/posts/multi-agent-systems/#one-job-four-agents) that a lead agent with a researcher, a builder and a reviewer built to explain the law of large numbers, with a chart. Whether its explanation is correct and its chart can be read is a matter of looking at it. Two things are done instead.

People can judge. The criteria are written down first, so that every result is judged the same way. For the page they could be these three.

1. The definition of the law of large numbers is correct.
2. The example fits the definition.
3. Every label on the chart can be read.

A person looks at each page and answers yes or no to each. This is the most trusted check and the slowest, and two people don't always give the same answers.

A language model can judge. A second model, the judge, gets the result and one criterion at a time, and answers in the same way. For the first version of the page and the third criterion:

```
<user> <image> can every label on the chart be read ?
<assistant> no . two labels overlap . <end>
```

This is fast enough for thousands of results. But the judge is a model and can be wrong, so its answers are first compared with people's on a sample. Say people and the judge both go through 50 pages, and the judge gives the same answer as the people on 46 of them, 92 %. Whether that is good enough depends on what the score is used for. If it is, the judge does the rest alone. The numbers are made up.

## A score is an estimate

A benchmark is a sample of tasks, and another sample would give another score. So a score needs a [confidence interval](/posts/hypothesis-testing-and-confidence-intervals/#confidence-intervals), exactly as the share of cats in a sample of images did.

Say agent A solves 70 of 100 tasks, a share of $\hat p = 0.70$. The standard error of a share from $n$ tasks is

$$
\operatorname{SE} = \sqrt{\frac{\hat p \,(1 - \hat p)}{n}} = \sqrt{\frac{0.70 \cdot 0.30}{100}} = 0.046
$$

and the 95 % interval is $0.70 \pm 1.96 \cdot 0.046$, from 0.61 to 0.79. Agent B solves 76 of the same 100 tasks, and its interval runs from 0.68 to 0.84.

![A plot of four horizontal intervals over the share of tasks solved, from 0.6 to 0.9. On 100 tasks, agent A has a dot at 0.70 with an interval from 0.61 to 0.79, and agent B a dot at 0.76 with an interval from 0.68 to 0.84. The two intervals overlap over most of their length. On 2,000 tasks, agent A has the same dot at 0.70 with an interval from 0.68 to 0.72, and agent B the dot at 0.76 with an interval from 0.74 to 0.78. These two intervals don't overlap](./figures/intervals.svg "The same two scores on 100 tasks and on 2,000. On the small benchmark the intervals overlap, and on the large one they are clearly apart.")

On 100 tasks, the two intervals overlap over most of their length. B scored six points more, and the benchmark is too small to say that B is the better agent. Overlap is only a rough check. Both agents ran the same tasks, so a sharper comparison goes task by task and counts the tasks that only one of the two solved, and it can tell two agents apart with fewer tasks. With the same shares on 2,000 tasks, the intervals are 0.68 to 0.72 and 0.74 to 0.78, and the difference is real. The width shrinks as $1 / \sqrt{n}$, so 20 times as many tasks make the interval about 4.5 times narrower.

There is a second source of noise. The model [samples](/posts/large-language-models/#generating-text) its tokens, so the same agent can solve a task in one run and fail it in the next. A careful evaluation runs every task several times and reports the average.

## What a score leaves out

A benchmark can leak. Its tasks are usually public, and public text ends up in the training data of the next model. A model that has seen a task and its solution can score well by remembering, which is [leakage](/posts/evaluating-models/#leakage) on the scale of the whole web. New benchmarks keep their checks hidden, or are made of tasks newer than the model.

A benchmark measures its own tasks. A high score on bug fixes in well-tested projects says little about work on a large, untidy project with no tests, and the tasks that are easy to check are not always the ones people need done. Once a benchmark is the number everyone tries to raise, systems also get tuned to its quirks.

A solved task is not the whole story either. Two agents can solve the same share of tasks while one takes five times as many steps, or costs five times as much. And a check sees only what it checks. A test that passes doesn't show whether the agent also changed something it shouldn't have, and that is a question of [AI safety](/posts/ai-safety-and-alignment/).

## Summary

An AI system is evaluated on a benchmark, a set of tasks it was never trained on, each with a check, and the score is the share solved. The score belongs to the whole system, the model with its harness and tools. Where no program can check a result, people judge it against written criteria, or a second model does after its answers have been compared with people's. A score is an estimate from a sample of tasks. 70 solved of 100 gives an interval from 0.61 to 0.79, too wide to tell it from 76 of 100, and the same shares on 2,000 tasks are clearly apart. A score can be inflated by tasks that leaked into training, and it says nothing about cost or about what the check doesn't look at.
