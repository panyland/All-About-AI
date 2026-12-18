---
title: "Instruction Tuning"
date: 2026-12-03
order: 59
description: ""
tags: []
stage: llms-agents
draft: false
---


Instruction tuning is the further training that turns a base language model into an assistant, a model that answers a question and then stops. A [base model](/posts/large-language-models/#a-base-model-continues-text) only continues text. Given a question, it may answer it, or it may just as well write three more questions.

The base model already knows the language and a great many facts. What it lacks is the behaviour, and that is taught by [fine-tuning](/posts/large-language-models/#transfer-learning). Training continues from the pretrained weights on a small dataset, with a small learning rate so the existing knowledge isn't overwritten.

It is done in two steps. First the model is trained on answers that people wrote, which teaches it to answer at all. Then it is trained on people's judgements of its own answers, which teaches it to answer well.

## A conversation as one text

A language model reads and writes one sequence of tokens, so a conversation first has to be written as a single text in which the model can tell who is speaking.

Two new tokens mark the speaker. `<user>` comes before what the person writes and `<assistant>` before what the model writes. The model's turn ends with `<end>`, the token that already closes a text in the [toy language](/posts/embeddings/), a made-up language of a few animals, foods and verbs. The running example of this note is one question and its answer in that language:

```
<user> what does the cat eat ? <assistant> the cat eats fish . <end>
```

This layout is called a chat format, and a finished assistant is used in the same layout. The application wraps what the person typed into `<user> ... <assistant>`, and the model continues this text token by token. When it produces `<end>`, the application stops and shows the tokens in between. The person never sees the markers.

## Supervised fine-tuning

The first step is supervised fine-tuning (SFT). The data is a set of conversations in the chat format, typically tens of thousands, each with an answer that a person wrote. Training is the same as in [pretraining](/posts/large-language-models/#pretraining). The model predicts the next token at every position, and the loss is the cross-entropy at the token that actually comes next.

There is one change. Only the tokens of the answer count towards the loss, because the model should learn to write answers, and the prompts come from the user. With $m$ tokens in the answer, including `<end>`, the loss for one conversation is

$$
L = -\frac{1}{m} \sum_{t \,\in\, \text{answer}} \ln P(x_t \mid x_{<t})
$$

Here $x_{<t}$ stands for all tokens before position $t$, the prompt included.

![A row of eight input tokens at the bottom, eat, a question mark, the assistant marker, the, cat, eats, fish and a full stop, with three dots before them for the rest of the prompt. A bracket marks the first three as the end of the prompt and the last five as the answer. Each sends an arrow up into a wide box labelled language model. Above the box, the eight target tokens, the input shifted by one place. The first two targets, the question mark and the assistant marker, are grey and labelled not counted in the loss. The last six, the, cat, eats, fish, a full stop and the end token, are orange. Above each of the six, two probabilities: before fine-tuning 0.10, 0.20, 0.25, 0.38, 0.60 and 0.10, and after fine-tuning 0.84, 0.90, 0.90, 0.40, 0.90 and 0.95](./figures/sft-loss.svg "One conversation in fine-tuning. The targets are the inputs shifted by one place, as in pretraining, but only the six answer tokens count. The probabilities are made up.")

Before fine-tuning, the six answer tokens in the figure have the losses $-\ln 0.10 = 2.30$, then 1.61, 1.39, 0.97, 0.51 and again 2.30, and their average is 1.51. The two largest losses are at the first token, "the", and at the last, `<end>`. The base model can continue an answer once it has begun, since that is ordinary text prediction. What it doesn't know is that an answer should begin after `<assistant>`, and that the text should end after one answer.

After fine-tuning, the average loss is 0.24. The animation shows what this changes when the model is used. Both generated texts are written by hand to show the behaviour.

<figure>
<div class="linear-maps single"><sft-plot label="Two lanes of token boxes. In the first lane, the base model gets the prompt what does the cat eat, question mark, as plain text, and the tokens it generates appear one at a time: what does the dog eat, question mark, what does the bird eat, question mark, what does, and so on without an end. In the second lane, the fine-tuned model gets the prompt in the chat format, user marker, what does the cat eat, question mark, assistant marker, and generates the cat eats fish, full stop, and then the end token, which is highlighted, followed by the word stop."></sft-plot></div>
<figcaption>The base model treats the question as the start of a list of questions. After fine-tuning, the model writes one answer and ends it itself.</figcaption>
</figure>

## What written answers can't teach

Supervised fine-tuning teaches the model to imitate, and imitation gives no signal about quality. The loss only asks whether the model gave the written answer a high probability. To the question about the cat, "the cat eats fish ." and "fish ." are both correct and both fluent, and nothing in the loss says which one a person would rather read.

Written answers are also expensive, because a person has to compose every one of them. Judging is much easier than writing. A person who couldn't quickly write a good answer can still read two answers and say which is better, so the second step is built on that kind of judgement.

## The reward model

The second step starts with people. For each prompt in a set, the fine-tuned model samples two answers, and a person marks the better one. The result is a dataset of comparisons, each one a prompt with a better and a worse answer. The labels are relative. An answer is never marked good or bad, only better or worse than the one beside it.

The comparisons are collected once, and there are tens of thousands of them. The training that uses them needs far more than that. It lets the model write millions of new answers and needs to know, for each one on its own, how good it is. No group of people can judge that many answers.

The fix is a second network that learns from the comparisons to judge as the people did, and then judges in their place. It is called the reward model. It reads a prompt with one answer and gives one number, the score, written $r(y)$ for an answer $y$. A higher score means an answer that people would more likely prefer.

Any network that reads a text and gives out one number could do this job. In practice the reward model is a [transformer](/posts/attention-and-transformers/), built like the [food classifier](/posts/large-language-models/#transfer-learning), a pretrained model given a new output layer to tell whether a sentence is about food. It starts as a copy of the pretrained model, and its output layer is replaced by a single linear layer that turns the vector at the last position into one number. From then on it has its own weights, apart from the language model that writes the answers.

The reward model scores one answer, but the data holds comparisons between two. So in training it scores both answers of a comparison, each on its own. Write $y_w$ for the better answer, the winner, and $y_l$ for the worse one, the loser. The difference of the two scores goes through the [sigmoid](/posts/linear-models/#the-sigmoid), which turns it into the probability that the winner is preferred, and the loss is the cross-entropy, the negative logarithm of that probability:

$$
L = -\ln \sigma\big(r(y_w) - r(y_l)\big)
$$

Take a comparison in which "the cat eats fish ." won against "what does the dog eat ?". Before any training, both scores are 0, so the probability is $\sigma(0) = 0.5$ and the loss is $-\ln 0.5 = 0.69$. The gradient step raises the winner's score and lowers the loser's. Once the scores are 1.0 and −3.0, the probability is $\sigma(4) = 0.98$ and the loss is 0.02.

The animation runs this training on four answers. To keep every update readable, the reward model in it is as small as possible, one adjustable score per answer, and the people are simulated.

<figure>
<div class="linear-maps single"><reward-plot label="Top, a diagram of one training step. On the left, the prompt what does the cat eat and two answer boxes, the upper one marked people preferred this answer and the lower one marked to this one. An arrow leads from each into a yellow box in the middle, reward model, being trained. On its right, one score comes out for each answer. Both scores lead into a purple box that shows the sigmoid of their difference and the loss, and a purple arrow labelled update leads from there back into the reward model. Bottom, four horizontal bars with the reward model's score for each answer, the cat eats fish and meat, the cat eats fish, fish, and what does the dog eat, all starting at 0. In comparison 1, people preferred the cat eats fish to what does the dog eat. Both scores are 0.00, the sigmoid gives 0.50, the loss is 0.69, and the update moves the two scores to 0.25 and minus 0.25. In comparison 2, the cat eats fish and meat wins against fish, again from 0.00 and 0.00. In comparison 3, the cat eats fish wins against fish, the scores are 0.25 and minus 0.25, the sigmoid gives 0.62 and the loss is 0.48. Then all 6,000 comparisons are played fast, and the four scores settle at 2.98, 0.99, minus 0.98 and minus 2.99. In the last frame the reward model turns grey and is marked frozen, the second answer and the loss fade out, and the single answer the cat eats fish and meat goes in and gets the score 2.98."></reward-plot></div>
<figcaption>How the reward model learns. Each comparison pushes two scores apart, and after 6,000 of them the scores put the four answers in the order people prefer. Then it is frozen and scores any answer alone.</figcaption>
</figure>

Only differences between scores matter. Adding 10 to every score would change no probability and no loss, so a score is not a probability and means nothing by itself. It only says how an answer would do against another.

## Reinforcement learning from human feedback

With the frozen reward model, the language model can be trained by [reinforcement learning](/posts/reinforcement-learning/). The method is called reinforcement learning from human feedback (RLHF). The human feedback is the comparisons, and it reaches the language model through the reward model's scores.

In reinforcement learning, a language model [is a policy](/posts/reinforcement-learning/#language-models-are-policies-too), one episode is one answer, and the reward comes at the end, as the score of the whole answer. Write $\pi(y)$ for the probability that the model gives answer $y$ to a prompt. The training is a loop, and no person takes part in it:

1. Take a prompt. No written answer is needed.
2. The language model samples an answer $y$.
3. The reward model gives the score $r(y)$.
4. The weights $\theta$ of the language model take one [policy gradient](/posts/reinforcement-learning/#policy-gradient) step, with a learning rate $\eta$ and a [baseline](/posts/reinforcement-learning/#a-baseline) $b$, the usual score:

$$
\theta \leftarrow \theta + \eta \, \big(r(y) - b\big) \, \nabla \ln \pi(y)
$$

The gradient $\nabla \ln \pi(y)$ is the direction that makes the answer more likely. It is exactly the gradient supervised fine-tuning would use if $y$ were a written answer. So one step of the loop is a step of supervised fine-tuning on the model's own answer, multiplied by $r(y) - b$. An answer that scored better than usual is learned like a good example, and an answer that scored worse gets a negative factor and is unlearned.

The example is again as small as possible. To the prompt "what does the cat eat ?", the model can give only five answers. The probabilities after supervised fine-tuning are chosen by hand, and the scores of the first four answers are the ones from the animation above, rounded.

| answer | probability | score |
| :--- | ---: | ---: |
| "the cat eats fish and meat ." | 0.15 | 3.0 |
| "the cat eats fish ." | 0.45 | 1.0 |
| "fish ." | 0.25 | −1.0 |
| "what does the dog eat ?" | 0.14 | −3.0 |
| "fish fish fish fish ." | 0.01 | 4.0 |

The usual score at the start is the average over the answers the model gives, $0.15 \cdot 3.0 + 0.45 \cdot 1.0 + 0.25 \cdot (-1.0) + 0.14 \cdot (-3.0) + 0.01 \cdot 4.0 = 0.27$. Say the model samples "fish .". Its score of −1.0 is 1.27 below the usual, so the step makes "fish ." less likely. Say it then samples "the cat eats fish and meat .". Its score of 3.0 is 2.73 above the usual, so the step makes this answer more likely, and about twice as strongly.

### Staying close to the starting model

The last answer in the table is nonsense, and its score of 4.0, the highest of all, is a made-up mistake of the reward model. A real reward model makes such mistakes, because it is only a learned guess. It was trained on answers that the fine-tuned model sampled, and for text unlike those its score can be far off.

The loop looks for a high score and nothing else, and the policy that collects the highest score is the one that gives the nonsense answer every time. A real model has far more ways to go wrong than five answers. Tuned on the score alone, it drifts towards text that the reward model happens to overrate.

The fix is a penalty for moving away from the model the loop started with. A frozen copy of that model is kept, written $\pi_{\text{SFT}}$. The reward for an answer becomes the score minus a penalty that grows when the answer has become more likely than it was at the start:

$$
R(y) = r(y) - \beta \, \ln \frac{\pi(y)}{\pi_{\text{SFT}}(y)}
$$

Here $\beta$ (beta) is a positive number that sets the strength of the penalty, and the example uses $\beta = 1$. The loop stays the same, with $R(y)$ in place of $r(y)$.

At the start the two models are the same, the ratio is 1, its logarithm is 0 and there is no penalty. Suppose the model has later raised the nonsense answer from 0.01 to 0.30. The penalty is then $\ln(0.30 / 0.01) = 3.40$, and the reward is $4.0 - 3.40 = 0.60$, far less than the 3.0 of the best real answer. Averaged over the answers the model gives, the penalty is $\beta$ times the [KL divergence](/posts/entropy/#kl-divergence) between the model and the frozen copy.

The animation shows the whole loop on the five answers, with $\eta = 0.1$ and a running average of the rewards as the baseline. Three networks take part. The language model is trained, and the reward model and the copy of the starting model are frozen.

<figure>
<div class="linear-maps single"><rlhf-plot label="Top, a diagram of the training loop. A blue box with the prompt what does the cat eat, an arrow into a yellow box, language model, being trained, and an arrow to a box with the sampled answer. From the answer, one arrow goes down into a grey box, reward model, frozen, and another into a grey box, frozen copy of the starting model. Below them, a wide purple box collects the score from the reward model and the penalty from the frozen copy and shows the reward, score minus penalty. An arrow leads left to a box that compares the reward with the usual reward, and a purple arrow labelled update leads from there back up into the language model. Bottom, five horizontal bars with the language model's probability of each answer, the cat eats fish and meat, the cat eats fish, fish, what does the dog eat, and fish fish fish fish, starting at 0.15, 0.45, 0.25, 0.14 and 0.01, each with a grey mark at its starting value. In step 1 the model samples fish, the score is minus 1.00, the penalty 0.00, the reward is 1.27 below the usual 0.27, and the bar shrinks. In step 2 it samples the cat eats fish, 0.81 above usual, and the bar grows. In steps 3 and 4 it samples the cat eats fish and meat, 2.79 and 2.23 above usual, and the bar grows from 0.15 to 0.24. In step 5 it samples fish again, and the bar shrinks. In step 6 it samples what does the dog eat, with score minus 3.00, 3.55 below usual, and the bar shrinks. The run then plays fast to step 4,000. On average over the last 1,000 steps, the bars are 0.62, 0.25, 0.02, 0.00 and 0.11."></rlhf-plot></div>
<figcaption>The loop with all three networks. The language model writes an answer, the reward model and the frozen copy turn it into a reward, and the reward comes back as an update. The bars show what the updates add up to.</figcaption>
</figure>

At the end of the run, the best answer has gone from 0.15 to 0.62, and the question has gone from 0.14 to 0.00. Over 20 runs with different random seeds, the result is the same to within 0.01.

The penalty limits the reward model's mistake, but it doesn't remove it. The nonsense answer still rose from 0.01 to 0.11.

## Skipping the reward model

RLHF has many moving parts. It trains a reward model, samples millions of answers and runs a reinforcement learning loop that is sensitive to its settings. Direct preference optimization (DPO) gets a similar result from the same comparisons with ordinary supervised training.

The idea is to let the language model be its own reward model. The penalty above already measures how far the model has moved an answer from where it started. DPO takes that quantity as the model's own score for the answer, the implied score:

$$
\hat r(y) = \beta \, \ln \frac{\pi(y)}{\pi_{\text{SFT}}(y)}
$$

An answer that the model has made more likely than the frozen copy does has a positive implied score. The choice isn't arbitrary. At the policy that RLHF with the penalty is heading for, the reward model's score and the implied score differ only by a constant, the same for every answer. The derivation is skipped here, but the five answers show it. At that policy, which can be computed exactly for them, the score minus the implied score is 1.59 for every answer.

The language model is then trained on the comparisons with the loss of the reward model, using its implied scores:

$$
L = -\ln \sigma\big(\hat r(y_w) - \hat r(y_l)\big)
$$

One training step takes a comparison from the dataset, computes the probability of the winner and of the loser under the model and under the frozen copy, and takes a gradient step on $L$. The step makes the winner more likely and the loser less likely. No reward model is trained and no answers are sampled.

Take the same comparison as before, "the cat eats fish ." against "what does the dog eat ?", with $\beta = 1$. At the start, the model equals the frozen copy, both implied scores are 0, and the loss is $-\ln \sigma(0) = 0.69$. Later, the model gives the winner 0.60, up from 0.45, and the loser 0.02, down from 0.14. The implied scores are $\ln(0.60/0.45) = 0.29$ and $\ln(0.02/0.14) = -1.95$, so $\sigma(0.29 + 1.95) = 0.90$ and the loss is 0.10.

![A diagram with two rows. Top row: a blue box holding the prompt what does the cat eat and the better answer the cat eats fish. Two arrows lead from it into a yellow box, language model, and a grey box, frozen copy, which give the answer the probabilities 0.60 and 0.45. The two probabilities combine into the implied score, the logarithm of 0.60 over 0.45, which is 0.29. Bottom row: a blue box holding the same prompt and the worse answer what does the dog eat, with arrows into a grey box, frozen copy, and a yellow box, language model, which give 0.14 and 0.02, and the implied score, the logarithm of 0.02 over 0.14, which is minus 1.95. Both implied scores go into a box, sigmoid of the difference, sigma of 2.24 is 0.90, and from there into a purple box, loss, minus the logarithm of 0.90, which is 0.10. Dashed purple arrows lead from the loss back to the two yellow language model boxes, labelled gradient step, only the language model changes](./figures/dpo.svg "One training step of DPO. It has the shape of the reward model's training step, but the scores come from the language model itself, measured against its frozen copy, and nothing is sampled.")

The frozen copy does the job of the penalty here. The loss is already small once the winner has moved up and the loser down by a fair amount compared with the copy, so nothing pushes the model much further.

On the five answers, DPO was run on 2,000 comparisons between answers sampled from the starting model, with simulated people who rate the nonsense answer lowest of all. The best answer goes from 0.15 to 0.71, and the nonsense answer ends at 0.00. It lost 63 of the 66 comparisons it appeared in, and there is no reward model whose mistake could be exploited. DPO has a blind spot of its own, though. An answer that appears in no comparison gets no direct signal at all.

## Fine-tuning cheaply with LoRA

All of the training above changes every weight of the language model, and there are billions of them. Every fine-tuned version is then a full copy of the model. Low-rank adaptation (LoRA) trains far fewer numbers. It isn't another step of training. It is a cheaper way to store and learn the change in the weights, and it works with any of the methods above.

Take one weight matrix $W$ of the model, with $d$ rows and $d$ columns. Fine-tuning turns it into $W + \Delta W$, where $\Delta W$ (delta W) is the change, another $d \times d$ matrix. LoRA freezes $W$ and writes the change as a [product of two matrices](/posts/linear-transformations/#matrix-times-matrix),

$$
W' = W + BA
$$

where $B$ has $d$ rows and only $r$ columns, and $A$ has $r$ rows and $d$ columns. The number $r$ is small, often 8, and it is called the rank. Only $B$ and $A$ are trained.

The smallest case is $r = 1$. Then $B$ is a single column and $A$ a single row, and the entry of $BA$ in row $i$ and column $j$ is the $i$-th number of $B$ times the $j$-th number of $A$. With $d = 4$:

$$
\begin{aligned}
B &= \begin{bmatrix} 1 \\ 0 \\ -1 \\ 2 \end{bmatrix}, \quad
A = \begin{bmatrix} 0.5 & 0 & 1 & -0.5 \end{bmatrix} \\[6pt]
BA &= \begin{bmatrix} 0.5 & 0 & 1 & -0.5 \\ 0 & 0 & 0 & 0 \\ -0.5 & 0 & -1 & 0.5 \\ 1 & 0 & 2 & -1 \end{bmatrix}
\end{aligned}
$$

Eight numbers describe a change to all 16 weights. The price is that not every change can be written this way, since every row of $BA$ is a multiple of the row $A$.

For a matrix of real size, the saving is large. With $d = 4096$, $W$ has $4096 \cdot 4096 = 16{,}777{,}216$ weights. With $r = 8$, $B$ and $A$ have $4096 \cdot 8 = 32{,}768$ numbers each, 65,536 together, which is 0.39 % of the weights in $W$.

![A data flow diagram. At the bottom, a box, input x, 4096 numbers. From it, one arrow goes up the left side into a large grey square labelled W, frozen, 4096 by 4096, 16,777,216 weights. A second arrow goes up the right side into an orange shape labelled A that narrows from wide to thin, trained, 8 by 4096, 32,768 weights. From its thin end, an arrow labelled 8 numbers goes up into an orange shape labelled B that widens again, trained, 4096 by 8, 32,768 weights. The output of W, labelled W x, and the output of B, labelled B times A x, meet in a circle with a plus sign at the top, and an arrow leads up to the output, 4096 numbers](./figures/lora.svg "The input takes two routes. The frozen matrix does what it did before, and beside it the two thin matrices squeeze the input to 8 numbers and expand them again. The two results are added.")

After training, $BA$ can be added into $W$ once, so the tuned model runs as fast as the original. Why such a restricted change is enough is an observation and not a theorem. Fine-tuning changes how the model behaves and leaves most of what it knows alone, and in practice a small rank often comes close to training all the weights.

## Limits

The second step optimizes for what people prefer, and that is not the same as what is true. A person judging two answers often can't check a fact, and a confident, fluent answer that agrees with them tends to win. Tuned models have been observed to flatter and to agree with a user who is wrong.

Instruction tuning also adds almost no knowledge. The assistant still sees only what fits in its context window, still makes up facts, and still knows nothing after the date its training text was collected, as [noted earlier](/posts/large-language-models/#limits). It only presents what it has in the form of an answer.

And the behaviour is now fixed in the weights, so changing it this way means collecting new data and training again. [In-context learning](/posts/in-context-learning/) steers the model without any training, through the prompt alone.

## Summary

Instruction tuning turns a base model into an assistant by fine-tuning it. A conversation is written as one text, with marker tokens for the speakers and an end token after the answer. Supervised fine-tuning trains on written answers with the next-token loss, counted only on the answer, and teaches the model to answer and to stop. To teach it which answers are better, people compare pairs of answers, and a reward model learns from the comparisons to give any single answer a score. RLHF then lets the language model sample answers and takes a fine-tuning step on each one, weighted by how much better than usual it scored, with a penalty that keeps the model close to where it started. DPO uses the same comparisons without a reward model, by treating the change in an answer's log-probability as its score. LoRA makes any of this cheaper by freezing each weight matrix and training two thin matrices whose product is the change.
