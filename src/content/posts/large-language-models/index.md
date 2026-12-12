---
title: "Large Language Models"
date: 2026-12-03
order: 56
description: ""
tags: []
stage: deep-learning
draft: false
---


A large language model (LLM) is a transformer trained on a huge amount of text to predict the next token. Given "the cat eats", it gives a probability to every token that could come next. Picking one of them, adding it to the text and repeating writes new text one token at a time. Everything such a model can do comes from this one task, done at a very large scale.

The [previous note](/posts/attention-and-transformers/) built the transformer but never trained it on text and never wrote anything with it. This note does both. The model here doesn't answer questions yet. It only continues a text, and [instruction tuning](/posts/instruction-tuning/) later turns it into an assistant.

## Predicting the next token

The task is to give, for the tokens of a text so far, a probability to every token that could come next. For now, a token is a word. A network was [already trained](/posts/embeddings/) on this task, but it predicted the next word from the current word alone. A language model predicts it from all the words before.

The model is the transformer with a way in and a way out.

1. Each token is looked up in the [embedding matrix](/posts/embeddings/), and its [position vector](/posts/attention-and-transformers/#positional-encoding) is added.
2. The vectors pass through the stack of [transformer blocks](/posts/attention-and-transformers/#the-transformer-block), with the [causal mask](/posts/attention-and-transformers/#the-causal-mask) in every attention layer, so each position takes in only itself and the positions before it.
3. After the last block, each position has one vector $\mathbf{h}$. An output layer turns it into one score per token of the vocabulary, and a [softmax](/posts/linear-models/) turns the scores into probabilities:

$$
\mathbf{p} = \text{softmax}(W\mathbf{h} + \mathbf{b})
$$

This is the output layer the [embeddings note](/posts/embeddings/) used on a single word's embedding. The matrix $W$ has one row per token, so the score of a token is the [dot product](/posts/the-dot-product/) of its row with $\mathbf{h}$, plus its entry of $\mathbf{b}$.

Take the position of "eats" in "the cat eats". After the last block, its vector has taken in "the", "cat" and "eats". Say the model is tiny and the vector has two numbers, $\mathbf{h} = (2, 1)$, the row of $W$ for "fish" is $(1, 1)$, the row for "meat" is $(1, 0.4)$, and $\mathbf{b}$ is zero. All of these are made up. The score of "fish" is $1 \cdot 2 + 1 \cdot 1 = 3.0$, and the score of "meat" is $1 \cdot 2 + 0.4 \cdot 1 = 2.4$. A token whose row points the same way as $\mathbf{h}$ gets a high score.

Say the vocabulary has 10 tokens and the other eight scores are 1.9, 1.5, 1.3, 1.0, 0.6, 0.3, 0.0 and −0.8. In the softmax, $e^{3.0} = 20.1$, and all ten exponentials add up to 53.3, so "fish" gets $20.1 / 53.3 = 0.38$ and "meat" gets 0.21. These are the model's probabilities for the token after "the cat eats".

Every position makes such a prediction in the same pass. The vector at position $t$ has taken in the tokens up to $t$, and it gives the probabilities for the token at position $t + 1$.

![A row of four input tokens at the bottom, the, cat, eats and fish, in blue boxes. Each sends an arrow up into a wide box labelled transformer blocks, causal mask. Inside the box, thin lines connect each input position to its own output position and to all later ones, never to earlier ones. From each position an arrow leads up into a second, thin box, output layer and softmax, labelled a probability for every token. Above it, four target tokens in orange boxes, cat, eats, fish and a full stop, the input shifted by one. Above each target, the probability the model gives it, 0.20, 0.25, 0.38 and 0.60](./figures/next-token-training.svg "One sentence gives one prediction per position. The targets are the inputs shifted by one place, and the causal mask makes sure no position sees its own target.")

## Pretraining

Training this model on huge amounts of raw text is called pretraining. The figure above already shows one training example. The input is a piece of text, and the target at each position is the token that actually comes next, so the targets are the inputs shifted by one place. No one labels anything, because every text provides its own labels.

At one position, the loss is the [cross-entropy](/posts/entropy/), the negative logarithm of the probability the model gave to the true next token. This is the loss of [classification with a softmax](/posts/linear-models/). Each position is a classification problem whose classes are all the tokens in the vocabulary. The first token has nothing before it, so it is given and not predicted. With $n$ predicted tokens, the loss for the text is the average

$$
L = -\frac{1}{n} \sum_{t} \ln P(x_t \mid x_{<t})
$$

where $x_t$ is the token at position $t$ and $x_{<t}$ stands for all tokens before it.

In the figure, the model gives the four true next tokens the probabilities 0.20, 0.25, 0.38 and 0.60, all made up. The four losses are $-\ln 0.20 = 1.61$, $-\ln 0.25 = 1.39$, $-\ln 0.38 = 0.97$ and $-\ln 0.60 = 0.51$, and the loss for this sentence is their average, 1.12.

Minimizing this loss is [maximum likelihood](/posts/maximum-likelihood-estimation/). By the [product rule](/posts/probability/), the probability of the whole sentence after "the" is the product of the four next-token probabilities, $0.20 \cdot 0.25 \cdot 0.38 \cdot 0.60 = 0.0114$. The logarithm turns this product into the sum of the four losses, so a small loss means the model gives the training text a high probability.

One training step takes a mini-batch of text pieces and runs them through the model, which gives a prediction at every position of every piece. The loss is averaged over all of them, and [backpropagation](/posts/backpropagation/) and a gradient step, usually with [Adam](/posts/momentum-and-adam/), update all the weights, from the embedding matrix through the blocks to the output layer.

The training text is a large share of the public text on the internet plus books, articles and program code, adding up to trillions of tokens. It is cut into pieces of a fixed maximum length. Reading that much is only practical because a transformer computes all positions of a piece in parallel, where an [RNN](/posts/recurrent-neural-networks/) would read them one after another.

The loss is often reported as perplexity, $e^{L}$. It turns the loss back into a number of choices. A model that spreads its probability evenly over $k$ tokens has loss $\ln k$ and perplexity $k$. The example sentence has perplexity $e^{1.12} = 3.06$, so the model is on average as unsure as if it were choosing among 3 equally likely tokens.

Size is what makes these models work. Studies from 2020 on found that the test loss falls smoothly and predictably as the number of parameters, the amount of text and the computation grow together. Large models today have billions to hundreds of billions of parameters, and training one takes thousands of graphics cards for weeks or months.

## Generating text

A trained model writes with a loop. It starts from a text, called the prompt, say "the cat eats". The model gives a prediction at every position, but only the one at the last position is new, the probabilities for the token after "eats". One token is picked from them, say "fish", and appended, and "the cat eats fish" goes through the model again. The loop goes on until the model produces an end token or reaches a length limit.

The simplest way to pick is greedy decoding, always taking the most likely token. It is predictable, but it tends to give dull text that gets stuck repeating a phrase, since a phrase that was the most likely one once is often the most likely one again a few tokens later.

The other way is to [sample](/posts/random-variables-and-distributions/) the next token from the distribution, like drawing a new example from any [generative model](/posts/autoencoders/). After "the cat eats", "fish" then comes out 38 % of the time, so each run can give a different text.

Plain sampling has the opposite problem. Most of the probability sits on a few sensible tokens, but thousands of unlikely tokens each have a tiny probability, and together they have a real chance of being picked. One odd token can send the rest of the text in a strange direction. Three common settings reshape the distribution before sampling.

Temperature divides every score $z_i$ by a number $T$ before the softmax:

$$
p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}
$$

With $T = 1$, nothing changes. A $T$ below 1 stretches the differences between the scores, so the likely tokens get even more likely, and as $T$ goes towards 0, sampling turns into greedy decoding. A $T$ above 1 shrinks the differences, so the distribution gets flatter and the text more varied and more error-prone.

Top-k sampling keeps only the $k$ most likely tokens, sets the others to 0 and renormalizes, so the kept probabilities add up to 1 again. Top-p sampling, also called nucleus sampling, keeps the smallest set of most likely tokens whose probabilities add up to at least $p$, and renormalizes those. The animation shows all three on the ten scores from the example above.

<figure>
<div class="linear-maps single"><llm-sampling-plot label="A bar chart of next-token probabilities after the cat eats, for 10 tokens: fish, meat, cheese, the, seeds, mouse, a, milk, bird and a full stop. At temperature 1, fish has 0.38, meat 0.21, cheese 0.13, the 0.08, seeds 0.07, mouse 0.05, a 0.03, milk 0.03, bird 0.02 and the full stop 0.01. The temperature first falls to 0.5, where fish rises to 0.65 and meat to 0.20 while the rest shrink towards 0, then rises to 2, where the bars flatten, fish 0.22 and the full stop 0.03, then returns to 1. Next, top-k with k equal to 3 highlights fish, meat and cheese, greys out and zeroes the other 7, and renormalizes the three to 0.53, 0.29 and 0.18. Last, top-p with p equal to 0.9 adds tokens from the most likely down with a running total, 0.38, 0.58, 0.71, 0.79, 0.86 and 0.91, stops after 6 tokens, zeroes the other 4 and renormalizes the 6, fish to 0.41."></llm-sampling-plot></div>
<figcaption>Temperature sharpens or flattens the whole distribution. Top-k and top-p cut off the unlikely tail and share its probability among the tokens that are left.</figcaption>
</figure>

Lowering the temperature to 0.5 lifts "fish" from 0.38 to 0.65, while raising it to 2 lets even the full stop come out now and then. With $k = 3$, only "fish", "meat" and "cheese" can be picked.

Top-p adapts to the shape of the distribution, and top-k doesn't. With $p = 0.9$, the distribution at $T = 1$ keeps 6 tokens, but the sharper one at $T = 0.5$ reaches 0.9 after only 3. When the model is sure, few tokens remain, and when many continuations are reasonable, many remain.

## Tokens

Until now, a token was a word. Words make a poor choice in practice. A language has hundreds of thousands of words, plus names, numbers, typos and new words every day, and any word missing from the vocabulary can't be read or written at all. Single characters fix that, since a few hundred of them cover almost every text, but then a sentence becomes a very long sequence, and each token carries little meaning on its own.

Subword tokens sit in between. Common words get a token of their own, and rare words are built from a few pieces. The usual way to find the pieces is byte-pair encoding (BPE). It starts with single characters and then repeats one step. Count every pair of neighbouring tokens in the training text, and merge the most frequent pair into a new token. Each merge adds one token to the vocabulary and makes the text shorter.

Here is BPE run for real on a tiny corpus of 12 sentences in the toy language, with a few word forms added that aren't among its 19 words, such as "cats", "birds" and "chase". Two of the sentences are "the cats chase the birds" and "the dog eats meat". Each word starts with a marker `_` for the space in front of it, so the start of a word stays different from the middle. The table shows the first 14 merges.

| step | merged pair | new token | times in the text |
| ---: | :--- | :--- | ---: |
| 1 | `h` + `e` | `he` | 19 |
| 2 | `_` + `t` | `_t` | 18 |
| 3 | `_t` + `he` | `_the` | 18 |
| 4 | `a` + `t` | `at` | 15 |
| 5 | `_` + `c` | `_c` | 11 |
| 6 | `s` + `e` | `se` | 10 |
| 7 | `e` + `at` | `eat` | 8 |
| 8 | `_c` + `at` | `_cat` | 7 |
| 9 | `_` + `eat` | `_eat` | 6 |
| 10 | `_` + `m` | `_m` | 5 |
| 11 | `_` + `b` | `_b` | 4 |
| 12 | `_b` + `i` | `_bi` | 4 |
| 13 | `_bi` + `r` | `_bir` | 4 |
| 14 | `_bir` + `d` | `_bird` | 4 |

After 14 merges, the corpus is 124 tokens long instead of 257 symbols. The most frequent word, "the", became one token within three steps, and "cat", "eat" and "bird" followed.

The pieces are found by counting alone, and some of them make sense. "cats" becomes `_cat` `s`, "birds" becomes `_bird` `s` and "eats" becomes `_eat` `s`, so the plural and the verb ending get split off without anyone saying what an ending is. Others don't make sense. "meat" becomes `_m` `eat`, because "eat" is frequent and "meat" contains it. BPE knows nothing about meaning, only about which letters often stand side by side.

A new text is tokenized by applying the same merges in the same order. A word that isn't in these 12 sentences, like "likes", simply stays in smaller pieces, here single letters, `_` `l` `i` `k` `e` `s`. Nothing is ever unknown, because every word can be spelled with the alphabet.

Real tokenizers do the same on a large amount of text, with tens of thousands of merges, and the vocabulary ends up with roughly 50,000 to 200,000 tokens. In English, a common word is usually one token, and on average a token is about three quarters of a word.

## A base model continues text

A model straight out of pretraining is called a base model. It continues text the way its training data would. Given the start of a story, it writes more story, and given a list, it adds items. Given a question, it may answer it, but it may just as well write three more questions, because in its training text a question is often followed by more questions. A base model continues text. It is not an assistant that follows instructions, and it takes further training to make it one.

## Transfer learning

Further training works well because a pretrained model has learned far more than the task asked for. To predict the next token well across trillions of tokens, the model has to pick up spelling, grammar, which words mean similar things, facts that appear often, and some of the reasoning that links one sentence to the next. All of that is stored in its weights, and it can be reused for other tasks. Reusing a model trained on one task for another is [transfer learning](/posts/embeddings/), the idea shown earlier with a CNN's last hidden layer.

The usual way is fine-tuning. Start from the pretrained weights instead of random ones, and continue training on a small labelled dataset for the new task, usually with a small [learning rate](/posts/training-neural-networks/) so the existing knowledge isn't overwritten.

Say the task is to tell whether a sentence is about food. A new output layer reads the vector at the last position, the only one that has taken in the whole sentence through the causal mask, and gives two probabilities. A few hundred labelled sentences can be enough, where a model trained from scratch would need far more.

## Limits

The model can only take in a limited amount of text. The largest number of tokens it can take in at once is called its context window, and it is the maximum length of the pieces the model was trained on. The length is fixed before training, since the table of position vectors has one row per position, and the cost of attention [grows with the square](/posts/attention-and-transformers/) of the length.

Everything counts towards the window, the prompt and the tokens the model has written so far, because each new token is appended to the same text. When the text reaches the limit, the oldest part has to be dropped or shortened before the model can go on, and what was dropped no longer exists for the model. Context windows have grown from about a thousand tokens in early models to hundreds of thousands or more, but they remain a hard limit.

The model also makes up facts. It is trained to produce probable text, not true text. When the training data contained a fact many times, the probable continuation is usually the true one. When it didn't, the model still produces a fluent continuation with the same confident tone. Asked for the source of a quote, for example, it may name a book and a page that don't exist.

Its knowledge is frozen at training time. The model knows only what was in its training text, up to the date the text was collected, and it has no way of noticing that its information is out of date.

And the model only predicts text. It never acts, and nothing in pretraining tells it whether an answer was useful, only which token came next. Learning from the outcome of actions is [reinforcement learning](/posts/reinforcement-learning/).

Everything the model takes in is also text. The [next note](/posts/multimodal-models/) shows how an image gets in as well.

## Summary

A large language model is a transformer with a causal mask and an output layer that gives a probability to every token. The vector at each position predicts the token at the next one. Pretraining minimizes the cross-entropy of the true next token at every position of a huge amount of text, which needs no labels and makes the training text as probable as possible. Text is generated one token at a time, by sampling from the prediction at the last position, reshaped by temperature, top-k or top-p, and appending the result. Tokens are subwords found by byte-pair encoding, which merges the most frequent pairs. On the toy corpus, it found `_the`, `_cat`, `_eat` and `_bird` and split "cats" into `_cat` `s`. A base model continues text rather than following instructions, but it can be fine-tuned for new tasks with little data. It sees only what fits in its context window, it can produce fluent falsehoods, and its knowledge stops at its training data.
