---
title: "Decision Trees"
date: 2026-12-03
order: 41
description: ""
tags: []
stage: classical-ml
draft: false
---

A decision tree makes a prediction by asking a series of yes/no questions about the features, each one depending on the answer to the last. It is a flowchart, and each final box, called a leaf, holds a prediction. The questions aren't written by hand. They are learned from the data, one at a time, by picking the question that best separates the examples.

[Naive Bayes](/posts/naive-bayes/) assumed that each feature says something on its own, and a linear model adds up one weight per feature in the same way. Neither can express that a feature matters only when another one has a certain value, unless someone builds a product feature by hand. A tree learns such interactions by itself, because each question is asked only on one branch of the previous answers.

## A tree of questions

The running example is a bank deciding whether a loan applicant will repay. Each of 120 past applicants is described by two features, their yearly income and the share of their income that already goes to debt payments. 50 of them defaulted (failed to repay) and 70 repaid. The data is made up, from a rule where defaults are common when debt payments take more than about 40 % of income, and also when income is low and debt payments take more than about 20 %. The risky region is L-shaped, and no straight line, the only boundary [logistic regression](/posts/linear-models/) can draw on these two features, can trace it.

The tree learned from these 120 applicants starts with the question "are debt payments below 40 % of income?". For those who answer yes, the next question is "is income below 35k?", and for those with low income it asks "are debt payments below 20 %?". An applicant with an income of 30k and debt payments at 25 % answers yes, yes and no, and lands in a leaf where 9 of 10 past applicants defaulted.

This makes trees popular in lending, where a bank often has to explain a rejection. The tree gives the reason directly, as the path of answers that led to the leaf.

## Learning one split

Each question splits a group of applicants in two. A good question makes both halves purer, so that each is mostly defaults or mostly repayments. [Entropy](/posts/entropy/) measures exactly that. A group with half defaults has 1 bit of entropy, the most uncertain it can be, and a group with only one kind has 0.

Before any question, 50 of the 120 applicants defaulted, and the entropy is 0.98 bits. The question "debt below 40 %?" sends 81 applicants left, 17 of whom defaulted, and 39 right, 33 of whom defaulted. The left group has an entropy of 0.74 bits and the right group 0.62 bits. Weighting each by its size gives the entropy after the split:

$$
\frac{81}{120} \times 0.74 + \frac{39}{120} \times 0.62 = 0.70 \text{ bits}
$$

The split lowers the entropy by 0.28 bits. This drop is called the information gain, and it is how much the answer to the question tells you about the label.

Training means trying every possible question and keeping the one with the lowest entropy after the split. For a number feature, the candidates are thresholds halfway between neighbouring values, so with 120 applicants there are up to 119 thresholds per feature. The best one on debt reaches 0.70 bits, and the best one on income only 0.85, so the root asks about debt. Then the same search repeats inside each half, with only the applicants who ended up there.

<figure>
<div class="linear-maps single"><tree-plot label="Top left: 120 loan applicants plotted by income and the share of income going to debt payments, blue dots for repaid and red for defaulted. A yellow line sweeps across the region being split, first along income and then along debt, while curves below and to the right trace the entropy after splitting at each position. The lowest point is marked, the region splits in two and a question appears in the tree at the bottom. The first split is debt below 40 %, lowering the entropy from 0.98 to 0.70 bits, then income below 35k on the low-debt side, and so on for seven splits until the tree has depth 3."></tree-plot></div>
<figcaption>Each split is found by trying every threshold on both features and keeping the one with the lowest entropy afterwards. The entropy panels are rescaled for each split.</figcaption>
</figure>

The curves show that the choice isn't arbitrary. For the root, the income curve never gets below 0.85 bits, while the debt curve dips to 0.70 at 40 %. On the low-debt side, the dip moves to the income axis at 35k, because there, income is what separates the defaults. The 7 splits of the depth-3 tree take 7 such searches.

Entropy here is closely tied to the [cross-entropy loss](/posts/linear-models/). A leaf predicts the share of defaults among its training applicants as the probability of default, 9 of 10 for the leaf above. The average cross-entropy of that prediction over the applicants in the leaf is exactly the leaf's entropy. So a split that lowers the entropy lowers the tree's cross-entropy on the training data, the same loss that logistic regression minimizes.

The search is greedy. It picks the best split now and never goes back to change it, even if a different first split would have allowed a better tree later. Finding the best tree of all is far too slow, and the greedy tree is usually good enough.

## Regression trees

For a number target, the same search uses squared error instead of entropy. A leaf predicts the average of its training examples, and the best split is the one that makes the total squared error of the two halves smallest.

An example is the [60 made-up house sales](/posts/k-nearest-neighbors/) that kNN priced, each with a size, a distance to the city centre and a price. Predicting their average price for every house leaves a large squared error. The best first question is "is the size below 115.5 m²?". The 31 smaller houses average 183 thousand euros and the 29 larger ones 352 thousand, and the squared error drops to 31 % of what it was. The best question about the distance to the centre would only bring it to 82 %. A regression tree's prediction is a step function, one flat value per leaf.

## How deep to grow

Nothing stops the splitting until every leaf is pure. On the loan data, that takes 23 leaves, and the tree gets all 120 training applicants right. It has also carved out small regions around single applicants who defaulted against the odds.

![Two panels with the same 120 applicants. Left: the depth-3 tree divides the plane into a few large rectangles, red above 40 % debt and in the low-income corner above 20 % debt, blue elsewhere. Training accuracy 87.5 %, test accuracy 88.5 %. Right: the fully grown tree adds many small rectangles around single points, with jagged borders. Training accuracy 100 %, test accuracy 81.2 %](./figures/shallow-vs-deep.svg "The depth-3 tree finds the real pattern. The fully grown tree also fits the noise and does worse on new applicants.")

Measured on 2,000 new applicants, the depth-3 tree gets 88.5 % right and the fully grown tree only 81.2 %. This is [overfitting](/posts/overfitting-and-generalization/) again, and depth plays the role that $k$ played in kNN. A shallow tree has high bias, and a deep tree has high variance.

The common limits are a maximum depth, a minimum number of examples per leaf, and pruning, which grows the full tree and then removes the splits that don't help on validation data. As usual, the right setting is chosen by [cross-validation](/posts/evaluating-models/).

## Strengths and weaknesses

Trees are easy to read, and each prediction comes with its reason. They need no feature scaling, since a question compares one feature with a threshold and never mixes features in a distance, unlike kNN. They handle category features like the type of a loan as naturally as numbers, and they find interactions like the L-shape on their own.

Their boundaries are always made of steps parallel to the axes, so a diagonal boundary needs many small steps. The bigger problem is that trees are unstable. A small change in the training data can change the first split, and with it everything below, so two similar datasets can give very different trees. In the language of the [bias-variance tradeoff](/posts/the-bias-variance-tradeoff/), a single deep tree has very high variance.

## Summary

A decision tree is a flowchart of questions learned from data. Each split is found by trying every feature and threshold and keeping the one that makes the two halves purest, measured by entropy for classes and squared error for numbers, and the search repeats inside each half. Lowering the entropy is the same as lowering the cross-entropy loss on the training data. Grown fully, a tree memorizes its training data, so its depth is limited and chosen by cross-validation. Trees are readable and need no scaling, but their boundaries are axis-aligned steps, and a small change in the data can change the whole tree.
