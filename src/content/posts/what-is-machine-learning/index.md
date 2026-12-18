---
title: "Introduction to Machine Learning"
date: 2026-12-03
order: 32
description: ""
tags: []
stage: classical-ml
draft: false
---

Machine learning is a way of building programs where the behaviour comes from examples instead of from rules a person writes. You show the program many inputs together with the right answers, and it adjusts itself until its own answers match. The [optimization problems](/posts/optimization-problems/) so far always started from a function to minimise that was simply given. In machine learning, that function comes from data. It measures how wrong the program's answers are on the examples, and minimising it is the learning. The foundations notes gave the language of vectors, functions and derivatives, the statistics notes a way to reason about noisy data, and this note puts all three together.

## Programs written by hand

A normal program is a list of rules. Someone who understands the task writes down exactly what the computer should do for each input, step by step. To compute the mean of 1,000 numbers, the rule is simple: add them up and divide by 1,000. The person writing the program knows the answer method, and the computer just follows it fast and without mistakes.

This works well as long as someone can say what the rules are. Sorting a list, computing taxes or finding the shortest route on a map all have rules that can be written down, even if they are long.

Now try to write the rules for recognising a handwritten 7. To a computer, a small 28 × 28 pixel image is just 784 numbers, one brightness value per pixel, so it is a [vector](/posts/vectors/) with 784 entries. The program has to decide from those 784 numbers whether they show a 7.

A first try could be "a horizontal stroke at the top, and a diagonal stroke going down to the left". But people write a 7 with a short top or a long one, slanted or upright, with a line across the middle or without it, thick or thin, small in a corner or filling the whole image. Shift the same 7 by two pixels and almost all of the 784 numbers change. Every rule needs exceptions, the exceptions need their own exceptions, and a 1 or a 4 can still pass all of them.

The problem is that people recognise a 7 without knowing how they do it. The knowledge is there, but it can't be written down as steps. The same goes for telling a cat from a dog in a photo, understanding speech, or guessing which word comes next in a sentence. The raw pixels stay a problem for a while, too. The simpler learning methods of the next notes find raw brightness values hard to use, and work best when a person first turns them into a few more telling numbers, such as whether the digit has a closed loop. Learning those numbers from the pixels as well is what [deep learning](/posts/multilayer-perceptron/) adds.

## Learning from examples

Writing down the answers is easy, though. Anyone can look at 10,000 images and label each one "7" or "not 7". Machine learning turns the problem around. Instead of rules, you give the program examples with their answers, and the program finds the rules itself.

Simply put, the person no longer writes the method. They choose a family of possible methods with adjustable numbers in it, and the computer tunes those numbers until the method gets the examples right. That tuning is the learning.

## Data

The examples are the data, a list of pairs $(\mathbf{x}, y)$. The input $\mathbf{x}$ is a vector of features (the measured numbers that describe one example), like the 784 pixel values of an image. The target $y$ is the right answer for that input.

When the target is a number, like the price of a house or tomorrow's temperature, the task is called regression. When the target is a category, like 7 or not 7, cat or dog, the task is called classification. Both work the same way, and only the loss changes, as shown below. In unsupervised learning there is no target at all, and the task is to find structure in the inputs alone, such as groups of similar examples.

The running example here is the [data used for SGD](/posts/stochastic-gradient-descent/): 1,000 points scattered around the line $y = 1 + 0.5t$, with $t$ between $-1$ and $2$ and normal noise with standard deviation 0.5. Each input is a single number $t$, and each target is the $y$ that was measured with it. Seen this way, it is a regression problem, predicting $y$ from $t$.

Besides the data, learning needs three things, a model, a loss and a way to train, and each one comes from an earlier stage.

## The model, from the foundations

A model is a [function](/posts/functions/) that takes an input and gives a prediction, $\hat{y} = f_\theta(\mathbf{x})$. The hat marks a prediction, and $\theta$ collects the parameters, the adjustable numbers inside the function. Choosing the model means choosing the family of functions, and learning means choosing the parameters within it.

For the running example, the model is a straight line, $\hat{y} = c + mt$, with two parameters $\theta = (c, m)$. Each choice of $c$ and $m$ is a different line, and the family contains all of them.

With many features, the line becomes a weighted sum of all of them, $\hat{y} = w_1 x_1 + \dots + w_d x_d + b$, which is the [dot product](/posts/the-dot-product/) $\mathbf{w} \cdot \mathbf{x} + b$. For a whole dataset at once, it becomes one [matrix](/posts/matrices/) times a vector, exactly the $A\mathbf{x}$ of [least squares](/posts/least-squares/), where each row of $A$ holds the features of one example and the vector multiplying it holds the weights. Larger models chain many such steps, but they are still functions built from vectors and matrices. This is why the linear algebra came first.

## The loss, from statistics

A loss is a single number that says how wrong the model's predictions are on the data. The smaller it is, the better the model fits. For the running example, the natural loss is the mean squared miss:

$$
L(c, m) = \frac{1}{n} \sum_{i=1}^{n} (c + m t_i - y_i)^2
$$

Squaring is not an arbitrary choice. By [maximum likelihood](/posts/maximum-likelihood-estimation/), if the noise around the line is normal, the line that makes the data most likely is the one with the smallest sum of squared misses. So minimising this loss is the same as finding the most likely line.

For classification, the model gives a probability for each class, and the loss is the [cross-entropy](/posts/entropy/), the average surprise of the model at the true labels. A model that gives the right class probability 0.9 is surprised a little, and one that gives it 0.01 is surprised a lot. Minimising the cross-entropy is again maximum likelihood. So the loss is not something made up for machine learning, since it comes straight from probability.

## Training, from optimization

Training means finding the parameters with the smallest loss:

$$
\hat\theta = \arg\min_\theta L(\theta)
$$

That is exactly an [optimization problem](/posts/optimization-problems/), with the parameters as the input and the loss as the objective function. For the straight line, least squares even has a formula for the answer. For almost every other model it doesn't, and the minimum has to be found by searching.

The search is [gradient descent](/posts/gradient-descent/). Compute the gradient of the loss with respect to the parameters, take a small step against it, and repeat. The loss is an average over the data, so a random batch gives a cheap estimate of the gradient, which is [stochastic gradient descent](/posts/stochastic-gradient-descent/), and [momentum and Adam](/posts/momentum-and-adam/) make the steps steadier. The SGD note already trained this exact model on this exact data, and found $c = 1.00$ and $m = 0.52$, close to the true line $1 + 0.5t$.

Put together, model, loss and optimizer form a loop. The data goes into the model, the predictions go into the loss together with the targets, the gradient of the loss goes to the optimizer, and the optimizer updates the parameters of the model. Then the same thing happens again with the next batch.

![A loop diagram with four boxes. Data, pairs (x, y), labelled Statistics: a sample from a distribution. An arrow with the inputs x goes to Model, ŷ = f_θ(x), highlighted in yellow and labelled Foundations: functions, vectors, matrices. An arrow with the predictions ŷ goes to Loss, how wrong ŷ is, labelled Statistics: likelihood, cross-entropy. A curved arrow brings the targets y from Data to Loss. From Loss, an arrow with the gradient ∇L goes to Optimizer, θ ← θ − η∇L, labelled Optimization: gradient descent, SGD, Adam, and an arrow with the new θ goes from Optimizer back up to Model](./figures/learning-loop.svg "The training loop. Each piece comes from an earlier stage, and the loop repeats until the loss stops going down.")

## New data is what counts

A small training loss is not the goal, though. Nobody needs a program that predicts the targets they already have. The point is to predict the targets of new inputs, images that nobody has labelled yet, or tomorrow's temperature. How well a model does on new data from the same source is called generalization.

Here statistics comes back a second time. The data is a sample from some [distribution](/posts/random-variables-and-distributions/), and new data will come from the same one. What you really want to minimise is the [expected loss](/posts/expectation-and-variance/) over that whole distribution, but you can't compute it, because you only have the sample. The training loss is an estimate of it, an average over the data you happen to have.

By the [law of large numbers](/posts/sampling-and-the-law-of-large-numbers/), an average over a sample settles on the expected value. But this only holds for a fixed choice of parameters. Training picks the parameters that make the training loss small on this particular sample, so the training loss of the trained model is too optimistic. The model has been fitted to the noise of this sample as well as to the pattern underneath.

How bad this gets depends on how flexible the model is. Take only 8 of the 1,000 points as training data, and keep the other 992 as new points. A straight line has 2 parameters and can't follow the noise much. A polynomial of degree 7 has 8 parameters, and with 8 points it can go exactly through every one of them.

![Two panels with the same 8 dark training points and many faint grey new points around the line y = 1 + 0.5t. Left: a straight line fitted to the training points, passing through the middle of the grey cloud, with training error 0.21 and error on new points 0.27. Right: a degree-7 polynomial passing exactly through all 8 training points, swinging up to almost 4 near t = 1.8 and diving below −1 at the right edge, with training error 0.00 and error on new points 0.68](./figures/train-vs-new.svg "Both models fitted to the same 8 points. The curve has zero training error, but on new points it is more than twice as bad as the line.")

The curve has a training error of exactly 0, and the line has 0.21. Judged by the training data, the curve is perfect. On the 992 new points, the line has an error of 0.27 and the curve 0.68. Since the noise has variance $0.5^2 = 0.25$, no model can get below about 0.25 on new points, so the line is close to the best possible and the curve is far from it. The curve has learned the 8 points, not the pattern.

This is why the training loss can't be trusted to judge a model. The honest check is a test set, data held back from training and used only once, at the end, to estimate the error on new data. The test error is an average over new points, so the law of large numbers works for it again.

## One recipe, many methods

Every method in machine learning follows the same recipe, and they differ in the pieces they use. The next notes go through them in an order where each one fixes a limit of the one before. [Linear models](/posts/linear-models/) come first, a weighted sum of the features, simple and fast, but they can only draw straight boundaries. [Nearest neighbours](/posts/k-nearest-neighbors/) and [decision trees](/posts/decision-trees/) follow any shape of boundary, but they can only use the features they are given, and with many raw numbers, like the pixels of a large photo, they lose their footing. [Neural networks](/posts/multilayer-perceptron/) chain many weighted sums with simple functions in between, learn their own features, and are trained with exactly the gradient descent from the optimization notes.

Whatever the model, the same question about new data comes up. A model that is too simple misses the pattern, and one that is too flexible learns the noise, as the curve above did. Choosing a model that generalizes well is the main problem of machine learning, much more than reaching the minimum of the training loss.

Seen this way, machine learning is statistics with a computer doing the fitting, and it is sometimes called statistical learning for that reason. A machine learning model is a statistical model, a function with parameters plus an assumption about the noise, and training is estimating its parameters from a sample. The models get much larger than a straight line, but there is nothing more mysterious about them than that.

## Summary

Simply put, machine learning builds a program from examples instead of hand-written rules, which is needed whenever people can give the answers but not the method, like recognising a handwritten 7. Besides the data, it has three pieces. The model is a function $f_\theta$ with adjustable parameters, built from vectors and matrices. The loss measures how wrong the predictions are, and comes from maximum likelihood, as squared error or cross-entropy. Training minimises the loss with gradient descent and its variants. And what counts in the end is generalization, the expected loss on new data, which the training loss underestimates and a separate test set measures.
