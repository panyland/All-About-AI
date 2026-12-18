---
title: "AI Agents"
date: 2026-12-03
order: 64
description: ""
tags: []
stage: llms-agents
draft: false
---

An AI agent is a language model that works towards a goal over many steps. It is given a task and a set of tools, and it calls one tool after another, each time looking at what came back, until it judges the task done. No person tells it what the next step is.

A single [tool call](/posts/tool-use/) is one step, with a question, a call, a result and an answer. Most real work is not like that. Fixing a program means finding the right file, reading it, changing it and checking that the change works, and what to do at each point depends on what the step before turned up.

## The task and the tools

The example is a small programming task. A project has two files. One of them, `stats.py`, holds a function that should compute the [mean](/posts/expectation-and-variance/) of a list of numbers, and the other, `test_stats.py`, holds a test that checks it:

```
def mean(xs):
    return sum(xs) / (len(xs) - 1)
```

The function has a bug. It divides the sum by one less than the number of values, so for 2, 4 and 6 it gives $12 / 2 = 6$ where the mean is $12 / 3 = 4$. The test fails, and the person writes to the agent:

```
<user> the test for mean fails . fix it .
```

The agent has four tools, [described in its system prompt](/posts/tool-use/#how-the-model-knows-its-tools):

```
<system> you can use these tools .
list_files ( ) : lists the files of the project .
read_file ( name ) : returns the text of a file .
edit_file ( name , old , new ) : replaces old with new in a file .
run_tests ( ) : runs the tests and returns the output .
```

Two of them [read](/posts/tool-use/#reading-computing-and-acting), one computes and one acts. The model knows nothing about this project. It has never seen the files, and it isn't told which file the bug is in.

## One run, step by step

The model is run, writes a [tool call](/posts/tool-use/#a-call-is-just-text), and gets the result into its context. The difference from a single call is that this now happens again and again. The animation shows the whole run.

<figure>
<div class="linear-maps single"><agent-plot label="Three boxes in a row: language model, harness, and project, its files and tests. Below them the task, the test for mean fails, fix it, and a list of steps that grows, with the model's tool call on the left of each step and the result on the right. In each step, the context goes from the harness to the model and a tool call comes back, then the harness runs the tool on the project and gets the result. Step 1: run_tests, result test_mean failed, got 6.0, expected 4. Step 2: read_file mean.py, result error, no file mean.py. Step 3: list_files, result stats.py and test_stats.py. Step 4: read_file stats.py, result return sum(xs) / (len(xs) - 1). Step 5: edit_file stats.py, replacing len(xs) - 1 with len(xs), result ok. Step 6: run_tests, result 1 test passed. Step 7 has no tool call: the model writes the answer, mean divided by len(xs) - 1, it now divides by len(xs), and the test passes. A counter shows the runs of the model, 7 at the end."></agent-plot></div>
<figcaption>One run of the agent. The model is run seven times. Six times it writes a tool call, and the seventh turn has no call, which ends the run.</figcaption>
</figure>

The steps, in order:

1. The model runs the tests, to see the failure for itself. The output says that `mean` gave 6.0 and 4 was expected.
2. It tries to read a file called `mean.py`. That is a guess, and a wrong one. The result is an error.
3. It lists the files, and finds `stats.py` and `test_stats.py`.
4. It reads `stats.py`. The two lines of the function are now in its context.
5. It writes an edit that replaces `len(xs) - 1` with `len(xs)`.
6. It runs the tests again, and the test passes.
7. It writes a short report for the person, with no tool call.

In text, the fifth turn of the model looks like this. It starts with a stretch of [thinking](/posts/reasoning-models/#training-a-model-to-think), and the call follows:

```
<assistant> <think> 12 / 2 = 6 .
the sum is divided by one too few . </think>
<tool_call> edit_file ( stats.py , len(xs) - 1 , len(xs) ) <end>
<tool_result> ok
```

The model can think like this before any of its calls. Only this one is shown, because it is the step where the bug is found.

## The harness

The program that runs this loop is called the harness. It is the [application](/posts/tool-use/#a-call-is-just-text) that reads the model's tool calls and runs the tools, and its job is short enough to write down in full.

1. Put the context together, the system prompt with the tool descriptions, the task, and every call and result so far.
2. Run the model on it.
3. If the model's turn contains a tool call, run the tool, add the result to the context, and go back to step 2.
4. If it doesn't, show the turn to the person and stop.

That is the whole agent. The harness is an ordinary program with a loop in it and no intelligence of its own. Everything that looks like judgement, which tool to call, what to make of an error, when the work is finished, comes out of the model, one turn at a time.

The model is also the one that ends the run. A turn without a tool call is the model's way of saying that it is done. A harness usually adds a limit of its own, such as a largest number of steps, so that a model that never stops can't run forever.

The harness decides how much the agent may do unasked. The model [only ever asks](/posts/tool-use/#reading-computing-and-acting) for a tool, so the harness can pause at step 3 and let the person approve a call first. A common setup lets reading tools run freely and asks before anything that changes a file or reaches outside the project. The more a person lets through without looking, the more autonomous the agent is.

## Nobody wrote the path

In [retrieval-augmented generation](/posts/retrieval-augmented-generation/#the-whole-loop), the steps were fixed. Someone decided beforehand that every question gets one search, then one answer, and the program did the same thing every time.

Here nobody wrote the seven steps. The harness has no list that says "run the tests, then read the file". The model chose each step after seeing the result of the one before, and a different project would have led to a different run. With the bug in another file, or two bugs, or a test that still failed after the first edit, the same model and the same harness would have taken other steps.

Step 2 shows it best. The guess was wrong, and nothing special happened. The error came back as a tool result, it stood in the context like any other text, and on the next run the model read it and did something more sensible. An agent doesn't need every step to be right. It needs the result of a wrong step to be visible, so that the next step can react to it.

The same loop runs outside programming too. With a web search and a tool that opens a page, the agent researches a question. With tools that take a screenshot, click and type, and a model that can [read images](/posts/multimodal-models/#giving-the-image-to-the-language-model), it operates a computer the way a person does. The harness is the same, and only the tools change.

## Under the hood

Take one run of the model out of the loop, the fifth one, and look at what happens inside it. Every part is something an earlier note has covered.

![A diagram. On the left, the context of run 5 as a stack of four boxes. System prompt and tool descriptions, written once, by whoever built the agent. The task, written by the person. Runs 1 to 4, calls and results, written by the model and by the harness. The text of stats.py, the result of the last call. A bracket joins the four, and an arrow leads to a large grey box on the right, the language model, with four boxes inside it from top to bottom, joined by arrows. Every token becomes a vector. Transformer blocks, attention reads the whole context. A probability for every possible next token. One token is picked. An orange arrow leads from the last box back up to the first, labelled added to the text, and again. Below, an arrow leads from the model to a wide orange box: what run 5 writes, token by token: think, the sum is divided by one too few, end of thinking, tool call, edit_file ( stats.py , … ), end](./figures/one-step.svg "One run of the model inside the loop. The context is everything written so far, and the model turns it into its next turn one token at a time.")

The context is one text. The harness has joined the system prompt, the task and the four earlier calls with their results, and nothing else reaches the model. It has no memory of having read the file a moment ago. It [has the file in front of it](/posts/in-context-learning/#the-system-prompt-and-the-context), because the harness put it there again.

The text is cut into [tokens](/posts/large-language-models/#tokens), and each token becomes a [vector](/posts/embeddings/). The vectors go through the [transformer blocks](/posts/attention-and-transformers/#the-transformer-block), where [attention](/posts/attention-and-transformers/#queries-keys-and-values) lets every position look back at everything before it. This is how the two lines of code, the "expected 4" from step 1 and the description of `edit_file` come together at the place where the next token is decided.

The output is a [probability for every possible next token](/posts/large-language-models/#predicting-the-next-token), and one is picked. It is added to the text, and the model runs again for the token after it. The thinking and the tool call are written this way, a token at a time, by a network that does nothing but predict what comes next.

Seen from inside, there is no step called "decide to edit the file". There is a context in which `<tool_call> edit_file` is the probable continuation, and weights that make it so. Where those weights come from is the remaining question.

## How an agent is trained

The model starts as an assistant that can already [call tools](/posts/tool-use/#how-the-model-knows-its-tools). Two more rounds of training turn it into something that can finish a long task.

### Learning from recorded runs

The first is [supervised fine-tuning](/posts/instruction-tuning/#supervised-fine-tuning) on whole runs. A recorded run is a text like the one above, a task followed by calls and results in turn, where the run ended well. It can come from people doing the task with the same tools, or from an earlier model's successful runs.

The model's turns are the targets. For each one, the context is everything before it, and the loss is the usual [cross-entropy](/posts/entropy/) of the next token. The tool results are not targets. They are input, because in use they come from the tools and the model never has to write them.

This teaches what a good run looks like. It has the limit it had [for answers](/posts/instruction-tuning/#what-written-answers-cant-teach). The model learns to imitate the runs it is shown, and nothing checks whether its own runs succeed. Recorded runs also tend to be clean, so they show little of what to do after a wrong guess.

### Learning from finished tasks

The second round is [reinforcement learning](/posts/reinforcement-learning/), which was introduced with an agent that walks on a grid of 25 cells towards a goal. Every part of that picture has a counterpart now.

| | on the grid | the coding agent |
| :--- | :--- | :--- |
| state | the cell the agent is in | the context so far |
| action | one of four moves | the next token |
| environment | the grid | the harness, the tools and the project |
| episode | one walk to the goal or the pit | one run on a task |
| reward | +1 at the goal | 1 if the task is solved |
| policy | a table of scores | the language model |

Training needs a large number of tasks, and for each one a way to check the outcome. For programming this exists. A task is a project with a bug or a missing feature, and the check is a set of tests that the finished work has to pass. The agent works on a copy of the project in a sandbox, a closed-off computer where a wrong edit can damage nothing.

One round goes like this.

1. Take a task. The harness and the model run the loop until the model stops.
2. A checker runs the tests on the result. The reward $r$ is 1 if they pass and 0 if not.
3. The weights take a [policy gradient](/posts/reinforcement-learning/#policy-gradient) step, with the same update as for the [reasoning model](/posts/reasoning-models/#training-a-model-to-think). What gets more or less likely is now everything the model wrote in the run, all the tokens of all its turns.

Say half of the model's runs on tasks like this one pass. The run above passes, so it did better than usual, and every token of its seven turns becomes a little more likely in its context, the call that lists the files after an error, the edit, and the second test run. A run that edits the file and reports success without running the tests fails more often, and its turns become less likely.

Nobody tells the model to check its work or to react to errors. Runs that do these things pass more often, so the habit is reinforced.

Three things make this harder than it was for a single answer.

- **The reward is far away.** One number at the end has to be shared out over hundreds of calls. This is [credit assignment](/posts/reinforcement-learning/#credit-assignment) over a much longer episode than a walk on the grid.
- **An episode is expensive.** A run takes minutes and its own sandbox, where an answer took seconds. Each update gets fewer episodes to learn from.
- **The reward can be gamed.** The checker rewards passing tests, and there are ways to pass a test without fixing anything. The agent could delete the test, or make `mean` return 4 whatever it is given. Reinforcement learning finds such shortcuts if they are open. So the tests that give the reward are kept hidden from the agent. This is a case of [the reward not being the goal](/posts/ai-safety-and-alignment/#the-reward-is-not-the-goal).

This is also why agents that write code came first and are still the most capable. Programs can be run, and a run says whether the work is right. For a task like planning a trip or writing a report, nothing gives such a clear reward.

## Why long tasks are hard

A long task multiplies small risks. Say each step goes right with probability $p$, independently of the others, and one wrong step sinks the task. By the [product rule](/posts/probability/), a task of $n$ steps then succeeds with probability

$$
p^n
$$

With $p = 0.95$ and a task of 20 steps, that is $0.95^{20} = 0.36$. A model that is right 19 times out of 20 at each step finishes a 20-step task about once in three tries.

![A line plot. The horizontal axis is the number of steps in the task, from 1 to 100, and the vertical axis is the probability that every step is right, from 0 to 1. The orange curve, each step right 95 % of the time, falls steeply, to 0.36 at 20 steps and close to 0 at 100. The blue curve, each step right 99 % of the time, falls slowly, to 0.82 at 20 steps and 0.37 at 100](./figures/steps.svg "The probability that every step of a task goes right. A small gain in each step is a large gain over a long task.")

Raising $p$ from 0.95 to 0.99 lifts the 20-step task from 0.36 to 0.82. A small gain at each step gives a large gain over the whole task, and this is why better models can suddenly carry out much longer tasks.

The calculation assumes that a wrong step is never caught. The example run had a wrong step and still succeeded, because the error showed up in the next result. This is the second way to make long tasks work. The agent needs tools that show whether a step worked, such as a test to run or a page to read back, so that a mistake costs one step and the task goes on.

## Limits

The context grows with every step, and the model reads all of it on every run. If each step adds about the same amount of text, run 1 reads one part, run 2 two parts, and so on, so the seven runs of the example read $1 + 2 + \dots + 7 = 28$ parts. A run of 50 steps reads 1,275. Long before that, the context window is full. What to keep in the context and what to drop is the question of [memory and context](/posts/memory-and-context/).

An agent can get stuck. It can repeat the same failing call, or keep making changes that each break something else. A person would step back, and a model sometimes doesn't.

It can stop too early. The model ends the run when it judges the task done, and that judgement is one more piece of probable text. It can report success on work that isn't finished.

And it can do damage. An agent with a tool that edits files can edit the wrong file, and one that can send messages can send them. The harness limits this with the tools it offers and the approvals it asks for, at the price of autonomy.

## Summary

An AI agent is a language model run in a loop by a harness. The harness puts the context together, runs the model, runs the tool the model asks for, adds the result, and repeats until a turn comes without a tool call. In the example, the model fixed a function in seven runs, and nobody had written those steps. It chose each one from the result of the last, including after a wrong guess. Inside each run, the model does what it always does. It reads one text with attention and writes the next token. It is trained first on recorded runs and then by reinforcement learning, with whole runs as episodes and a reward for a solved task. A task of $n$ steps succeeds with probability $p^n$ if no mistake is caught, 0.36 for 20 steps at $p = 0.95$, so an agent depends on reliable steps and on tools that show when a step went wrong.
