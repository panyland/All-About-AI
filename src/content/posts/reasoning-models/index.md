---
title: "Reasoning Models"
date: 2026-12-03
order: 61
description: ""
tags: []
stage: llms-agents
draft: false
---

A reasoning model is a language model that writes out its working before it answers. It first produces a stretch of text in which it goes through the question step by step, called the thinking, and only then the answer. This makes it much better at questions that take several steps, such as a calculation, a proof or a program.

The [previous note](/posts/in-context-learning/) ended with the context, the one text that holds everything the model knows about a conversation. So far, people and the application wrote that text. Here the model writes a part of it for itself.

## One token, one pass

A language model produces one token at a time, and each token comes out of one pass through the network, a fixed stack of [transformer layers](/posts/attention-and-transformers/). The number of layers doesn't depend on the question. The model does the same amount of computation for every token, whether the token is easy or hard to get right.

Take this question, written in the [chat format](/posts/instruction-tuning/#a-conversation-as-one-text). To keep the example small, every number and every sign counts as one token.

```
<user> what is 23 × 17 + 5 ? <assistant>
```

The right answer is 396, because $23 \times 17 = 391$ and $391 + 5 = 396$. If the model answers at once, the very next token is the answer. For that token to be right, the multiplication and the addition both have to be done inside a single pass.

A model that can't do this doesn't stop, and it doesn't say so. It outputs the most probable token as always, which is a number that looks like an answer:

```
<user> what is 23 × 17 + 5 ? <assistant> 401 . <end>
```

The 401 is made up for this example. A large model gets a calculation of this size right in one pass, because it has many layers. The same thing happens to it with questions that take more steps than one pass can hold, and the wrong answer then looks just as confident as a right one.

## Writing the steps out

The fix is to let the model write the intermediate results down before it answers. Since $17 = 10 + 7$, the multiplication can be split into two easy ones, and the whole calculation becomes four steps:

```
23 × 10 = 230 .
23 × 7 = 161 .
230 + 161 = 391 .
391 + 5 = 396 .
```

Each step is one small operation, which a single pass can do. And each result, once it is written, is a token in the text like any other. Every later pass can read it with [attention](/posts/attention-and-transformers/), the same way it reads the question. Step 3 doesn't work out 230 and 161 again. It finds them in the text.

<figure>
<div class="linear-maps single"><reasoning-plot label="At the top, the question in a blue box: what is 23 × 17 + 5 ? Below it, an area for what the model writes, and an answer box at the bottom. On the right, a counter of the tokens written, with one pass through the network for each. First the model answers at once: arrows lead from 23, 17 and 5 in the question straight to the answer box, no steps are written, the answer is 401, marked wrong, it is 396, and the counter shows 2. Then the model writes four steps, one at a time. Step 1, 23 × 10 = 230, with arrows from 23 and 17 in the question. Step 2, 23 × 7 = 161, with arrows from 23 and 17 in the question. Step 3, 230 + 161 = 391, with arrows from the results of steps 1 and 2. Step 4, 391 + 5 = 396, with arrows from the result of step 3 and from the 5 in the question. The counter rises by 6 with every step, to 24. Finally an arrow leads from the result of step 4 to the answer box, which shows 396, marked right, and the counter shows 26."></reasoning-plot></div>
<figcaption>Answered at once, both operations have to fit into one pass. Written out, each step is one small operation on numbers that already stand in the text, and the arrows show where each number is read from.</figcaption>
</figure>

The written text works as the model's scratch paper. It also means that the amount of computation is no longer fixed. The direct answer "401 ." was 2 tokens, so 2 passes. The four steps are 24 tokens and the answer "396 ." is 2 more, so 26 passes, 13 times as many. A harder question gets more steps, and with them more passes.

Writing the steps before the answer is called chain of thought. An ordinary assistant already does it when the prompt asks for it, for example with "think step by step" after the question. This is an instruction in the prompt, as [seen earlier](/posts/in-context-learning/#a-task-given-by-examples). The assistant can follow it because its pretraining text held many worked solutions, so steps followed by a result are a probable continuation.

Two things are missing. The assistant writes steps only when asked. And it has only learned what worked solutions look like, since nothing in its training ever checked whether its steps led to the right answer.

## Training a model to think

A reasoning model is trained to write its steps on its own, before every answer, and to write steps that lead to right answers.

The chat format gets two more markers. `<think>` opens the thinking and `</think>` closes it. The conversation is still one text, broken over four lines here to fit:

```
<user> what is 23 × 17 + 5 ? <assistant>
<think> 23 × 10 = 230 . 23 × 7 = 161 .
230 + 161 = 391 . 391 + 5 = 396 . </think>
396 . <end>
```

The model writes everything after `<assistant>`, including the `</think>`, so it decides itself how long to think. The application shows the person the part after `</think>`. The thinking is usually hidden or folded away.

[Supervised fine-tuning](/posts/instruction-tuning/#supervised-fine-tuning) could teach this layout, but people would have to write the thinking for a huge number of problems. The model would also learn to copy the way people write their steps down, and those are not necessarily the steps that work best for the model.

The thinking is trained with [reinforcement learning](/posts/reinforcement-learning/) instead, and nobody writes a single step. The language model is the [policy](/posts/reinforcement-learning/#language-models-are-policies-too), one episode is one attempt at a problem, and the reward comes at the end. The training needs only problems whose answers can be checked, such as maths problems with a known result or programming tasks with tests the code has to pass. It is a loop:

1. Take a problem with a known answer.
2. The model samples a text $y$, its thinking and its answer.
3. A checker compares the answer with the known one. The reward $r(y)$ is 1 if they agree and 0 if not.
4. The weights $\theta$ take one [policy gradient](/posts/reinforcement-learning/#policy-gradient) step, with a learning rate $\eta$ and a [baseline](/posts/reinforcement-learning/#a-baseline) $b$, the usual reward:

$$
\theta \leftarrow \theta + \eta \, \big(r(y) - b\big) \, \nabla \ln \pi(y)
$$

This is the update of [RLHF](/posts/instruction-tuning/#reinforcement-learning-from-human-feedback), and $\pi(y)$ is again the probability that the model writes $y$. Only the source of the reward is new. There, a reward model predicted what people would prefer. Here, the checker is a short program that compares two answers. Its reward is exact and costs almost nothing, so the loop can run over millions of problems.

![A diagram of the training loop. A blue box, problem, what is 23 × 17 + 5 ?, sends an arrow into a yellow box, language model, being trained. An arrow leads from the model to a large box with two parts. The upper part, thinking, not checked, holds the four steps 23 × 10 = 230, 23 × 7 = 161, 230 + 161 = 391, 391 + 5 = 396. The lower part holds answer: 396. An arrow labelled only the answer leads down to a box, checker, a program, is the answer 396 ? A dashed arrow labelled the known answer, 396, leads from the problem to the checker. An arrow leads from the checker to a box, reward 1, and a purple arrow leads from the reward back up to the model, labelled policy gradient step: the thinking and the answer become more likely](./figures/training-loop.svg "One round of the loop. The checker sees only the answer, and the reward then acts on the whole text, the thinking included.")

Say the model makes four attempts at the example. The attempts are made up to show the cases.

| attempt | thinking | answer | reward $r$ | $r - b$ |
| :--- | :--- | ---: | ---: | ---: |
| A | the four steps above | 396 | 1 | +0.5 |
| B | none | 401 | 0 | −0.5 |
| C | four steps, with the slip 23 × 7 = 141 | 376 | 0 | −0.5 |
| D | two steps, 23 × 17 = 391 and 391 + 5 = 396 | 396 | 1 | +0.5 |

The baseline is the average reward of the four, $b = (1 + 0 + 0 + 1) / 4 = 0.5$. Attempts A and D get the factor $+0.5$, so every token of their thinking and their answer becomes more likely, as if the text were a written example in supervised fine-tuning. Attempts B and C get $-0.5$ and become less likely.

The reward never says how to think. It doesn't have to. Attempts with careful steps are right more often than attempts without, so over many problems the tokens of careful steps are pushed up more often than they are pushed down. Whatever else leads to right answers is reinforced the same way, for example checking a result, or dropping an approach that leads nowhere and starting again.

The reward is also blunt. In attempt C, the first step was right, and it is pushed down together with the slip. This is the [credit assignment](/posts/reinforcement-learning/#credit-assignment) problem again, and it evens out the same way, because a right step shows up in rewarded attempts more often than in unrewarded ones.

The training doesn't start from nothing. It starts from an assistant that can already write steps when asked, so some attempts are right from the first round on. A model whose attempts were all wrong would get the reward 0 every time and learn nothing.

## Thinking longer, and several times

Thinking has a price. In the example the model wrote 13 times as many tokens as the direct answer needed, and a real reasoning model can write thousands of thinking tokens before an answer of a few sentences. Every one of them takes a pass through the network, has to be waited for, and takes up room in the [context window](/posts/in-context-learning/#the-system-prompt-and-the-context). Many applications therefore set a limit on the number of thinking tokens, higher for hard questions and lower for easy ones.

A second way to spend more computation is to ask several times. The model [samples](/posts/large-language-models/#generating-text) its tokens, so the same question gives a different thinking each time, sometimes with a slip in it. The model is run several times on the same question, and the most common answer is taken. Five attempts that end in 396, 396, 376, 396 and 401 give 396. The attempts vote like the trees of a [random forest](/posts/random-forests-and-boosting/).

How much this helps can be worked out. Say one attempt is right with probability 0.6, a made-up number, and the attempts are independent. In the worst case all wrong attempts agree on the same wrong answer, and the vote is right only when more than half of the attempts are right. The number of right attempts among five is [binomial](/posts/expectation-and-variance/#binomial), so the probability of three or more is

$$
\begin{aligned}
P(\text{vote is right}) &= \binom{5}{3} \, 0.6^3 \cdot 0.4^2 + \binom{5}{4} \, 0.6^4 \cdot 0.4 + 0.6^5 \\
&= 0.346 + 0.259 + 0.078 = 0.68
\end{aligned}
$$

![A line plot. The horizontal axis is the number of sampled answers, from 1 to 41, odd numbers only. The vertical axis is the probability that the vote is right, from 0.5 to 1. A dashed horizontal line at 0.60 marks one attempt. The blue curve starts at 0.60 for one answer, rises quickly at first, to 0.68 at 5 answers and 0.79 at 15, and then more slowly, to 0.90 at 41](./figures/vote.svg "The probability that the most common answer is right, when one attempt is right 60 % of the time. More attempts help, but each further one helps less.")

Five attempts lift the 0.6 to 0.68 and fifteen lift it to 0.79, at 5 and 15 times the cost. Wrong answers usually differ from each other, as 376 and 401 did, so a real vote does somewhat better than this worst case.

The calculation rests on the attempts failing independently, and they often don't. When the model misreads the question, it misreads it in every attempt, and the vote is wrong however many attempts there are.

## Limits

A slip early in the thinking carries through. In attempt C, the wrong 141 was read by the next step like any other number in the text, and the two steps after it were done correctly on a wrong value. Longer thinking gives a slip more places to happen.

The thinking is also not a reliable record of how the answer came about. The checker only ever saw the answer, so the training pushed towards thinking that ends in right answers, and nothing in it required the written steps to be the true reason for the answer. A model can write a tidy chain of steps and still give an answer that came from somewhere else.

The reward exists only where an answer can be checked. A program can check a number or run a test, but it can't check whether a summary is fair or a piece of advice is good. A reasoning model is used for such questions too, in the hope that the habit of working in steps carries over, but it was never rewarded for them directly.

And thinking only rearranges what the model already has, its weights and its context. It doesn't supply a fact the model never saw, and the model still does every calculation with the network itself, with no way to look something up or run a program.

Putting facts the model never saw into its context is the subject of the [next note](/posts/retrieval-augmented-generation/).

## Summary

A language model does a fixed amount of computation per token, so a question that takes several steps can fail when the answer has to come at once. Writing the steps out fixes this, because every written result becomes part of the text that the next step reads, and the computation grows with the length of the thinking. In the example, a direct answer took 2 passes and the answer with four written steps took 26. A reasoning model is trained to think like this on its own, by reinforcement learning on problems with checkable answers: a program gives the reward 1 for a right answer, and the policy gradient makes the thinking that led to it more likely. More thinking and several sampled answers buy more accuracy at a higher cost. The written thinking can carry a slip to the answer, and it isn't a guaranteed account of what the network computed.
