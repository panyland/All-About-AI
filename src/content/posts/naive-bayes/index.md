---
title: "Naive Bayes"
date: 2026-12-03
order: 40
description: ""
tags: []
stage: classical-ml
draft: false
---

Naive Bayes is a classifier that applies [Bayes' theorem](/posts/bayes-theorem/) with many clues at once, assuming that the clues are independent once the class is known. [kNN](/posts/k-nearest-neighbors/) loses its footing when there are many features, most of them uninformative. Text is exactly that case, since an email can be described by which of 100,000 words it contains, and naive Bayes handles it with ease. With two clues about an image, missing metadata and a square size, Bayes' theorem moved the probability that the image was AI-generated from 0.05 to 0.88. Naive Bayes is the same step with thousands of clues, and with the probabilities learned from data.

## A spam filter made of words

The classic use is spam filtering. Each word in an email is a clue. Words like "free", "winner" and "unsubscribe" are much more common in spam, and words like "meeting", "attached" and "tomorrow" are more common in normal email. None of them decides alone, but together they usually point clearly one way.

For an email with the words $w_1, \dots, w_n$, Bayes' theorem gives

$$
P(\text{spam} \mid w_1, \dots, w_n) \propto P(\text{spam}) \, P(w_1, \dots, w_n \mid \text{spam})
$$

where $\propto$ means "proportional to". The denominator is the same for both classes, so it can be left out and fixed at the end by making the two probabilities add up to 1.

The hard part is the likelihood $P(w_1, \dots, w_n \mid \text{spam})$, the probability of this exact combination of words in a spam email. Almost every email is a combination never seen before, so it can't be counted. The naive assumption replaces it with a product of single words:

$$
P(w_1, \dots, w_n \mid \text{spam}) \approx P(w_1 \mid \text{spam}) \, P(w_2 \mid \text{spam}) \cdots P(w_n \mid \text{spam})
$$

This is the product rule for [independent events](/posts/probability/), applied within one class. The words are assumed independent among spam emails, not overall, which is called conditional independence. Once you know an email is spam, seeing "free" tells you nothing more about whether "winner" appears too. The same is done for normal email.

The email is treated as a bag of words. Only which words appear counts, not their order, so "not free" and "free, not" look the same to the model.

## Training is counting

Every number the model needs comes from counting the training emails. Say there are 1,000 of them, 400 spam and 600 normal. The prior is the share of spam, $P(\text{spam}) = 400 / 1000 = 0.4$. Each likelihood is the share of emails in a class that contain the word:

| word | spam emails with it | normal emails with it | $P(w \mid \text{spam})$ | $P(w \mid \text{normal})$ |
| --- | ---: | ---: | ---: | ---: |
| free | 200 | 30 | 0.50 | 0.05 |
| meeting | 8 | 120 | 0.02 | 0.20 |
| tomorrow | 20 | 120 | 0.05 | 0.20 |
| attached | 12 | 150 | 0.03 | 0.25 |

There is no loss to minimize and no gradient descent. One pass over the data fills the table, even for a vocabulary of 100,000 words and millions of emails. These counts are also the [maximum likelihood estimates](/posts/maximum-likelihood-estimation/) of the probabilities, so counting is the training.

## Reading an email

Take the email "Free pizza at the team meeting tomorrow, slides attached". Four of its words are in the table. The spam score is the prior times the likelihoods under spam, and the normal score is the same under normal email:

$$
\begin{aligned}
\text{spam:} \quad & 0.4 \times 0.50 \times 0.02 \times 0.05 \times 0.03 = 0.000006 \\
\text{normal:} \quad & 0.6 \times 0.05 \times 0.20 \times 0.20 \times 0.25 = 0.0003
\end{aligned}
$$

Making them add up to 1 gives $P(\text{spam}) = 0.000006 / 0.000306 \approx 0.02$. The email is normal, despite the "free".

It helps to watch this happen one word at a time. Each word multiplies the odds of spam by the ratio of its two likelihoods. "Free" is 10 times as common in spam, so it multiplies the [odds](/posts/linear-models/) by 10. "Meeting" is 10 times as common in normal email, so it divides them by 10.

![Five bars for the probability that the email is spam: 0.40 for the prior, 0.87 after the word free, which multiplies the odds by 10, then 0.40 after meeting (odds times 0.1), 0.14 after tomorrow (times 0.25) and 0.02 after attached (times 0.12). A dashed line marks 0.5](./figures/word-by-word.svg "Each word updates the probability of spam. “Free” pushes it up to 0.87, and the three work words bring it down to 0.02.")

After "free" alone, the email looks like spam, with a probability of 0.87. Each of the next three words pulls it back down, and the order in which the words are taken doesn't change the result, since multiplication doesn't care about order.

The log-odds make this even simpler. Taking the logarithm turns each multiplication into an addition, so the log-odds of spam are the prior's log-odds plus one number for each word in the email. That is a weighted sum of word features, the same form as [logistic regression](/posts/linear-models/). So naive Bayes draws the same straight boundary in the log-odds, and its gain isn't a new shape. It is where the weights come from. Naive Bayes counts them, one word at a time, which is fast and works from little data even with a huge vocabulary, while logistic regression trains all of them together by minimizing a loss.

## Two practical fixes

**Logarithms.** A real email has hundreds of words, and the product of hundreds of small probabilities [shrinks very fast](/posts/probability/). With 300 words at around 0.01 each, the product is $10^{-600}$, far below the smallest number a computer can store, about $10^{-308}$. Both scores become exactly 0 and can't be compared. Adding log-probabilities instead of multiplying probabilities keeps the numbers in a normal range, and the class with the larger sum wins.

**Smoothing.** Say the word "lottery" appeared in 30 spam emails and in no normal ones. Then $P(\text{lottery} \mid \text{normal}) = 0$, and any email containing "lottery" gets a normal score of exactly 0, whatever else it says. One word vetoes all the others, only because the training data happened to be missing it. The fix is to add 1 to every count, called Laplace smoothing. A word either appears in an email or doesn't, so 1 is added to both outcomes, and the 600 normal emails count as 602. The estimate becomes $(0 + 1) / (600 + 2) \approx 0.0017$ instead of 0. Adding 1 to both outcomes is the [flat prior](/posts/bayesian-inference/) of Bayesian inference, under which 3 cats in 3 images give a posterior mean of 4/5 instead of 1. Here 0 of 600 gives 1/602 instead of 0. That is still small, so "lottery" still points strongly to spam, but it can be outvoted.

## Why naive works

The independence assumption is clearly false. "Click" and "here" appear together, and so do "meeting" and "agenda". Naive Bayes counts such pairs as two separate pieces of evidence, so it is too sure of itself, and its probabilities often come out very close to 0 or 1.

But a classifier only has to put the right class on top. Counting the same evidence twice exaggerates the scores, and yet it often doesn't change which one is larger. That is why naive Bayes classifies much better than its probabilities deserve. It is fast, needs little data, and works well for text, where the number of features is huge. Its probabilities shouldn't be taken at face value, though, and with enough data, models that learn how features interact usually do better. It also only ever sees the bag of words, so word order and context, which often decide what a sentence means, are lost before training even starts.

For number features, like a size or a temperature, there is nothing to count. Gaussian naive Bayes uses a [normal distribution](/posts/random-variables-and-distributions/) for each feature and class instead, with its mean and standard deviation estimated from the training data, and the rest works the same way.

## Summary

Naive Bayes is Bayes' theorem with many clues, assuming that the clues are independent within each class. Training is counting, the prior from the share of each class and the likelihoods from the share of each class that has each feature. A prediction multiplies the prior by the likelihoods, in practice by adding logarithms, and adding 1 to every count stops unseen words from vetoing the rest. The assumption is false and makes the probabilities overconfident, but the class ranking is often still right, which makes naive Bayes a fast, simple and strong choice for text.
