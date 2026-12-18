---
title: "The Bias-Variance Tradeoff"
date: 2026-12-03
order: 36
description: ""
tags: []
stage: classical-ml
draft: false
---

The bias-variance tradeoff splits the test error of a model into three parts. Bias is how far the model's average prediction is from the truth. Variance is how much the prediction changes when the model is trained on a different training set. Noise is the randomness in the data itself, which no model can remove. The test error [forms a U](/posts/overfitting-and-generalization/) against model complexity, and this note explains where the U comes from.

The word bias here has nothing to do with the bias term $b$ of a [linear model](/posts/linear-models/). It means a systematic error, the same kind of error a [biased sample](/posts/sampling-and-the-law-of-large-numbers/) makes.

## Two ways to miss

A training set is a random sample. Draw a different one from the same source and the trained model comes out a little different, and so do its predictions. So for any input, the prediction is a [random variable](/posts/random-variables-and-distributions/), with a mean and a spread over all the training sets the model could have seen.

Picture each prediction as a dart. The bullseye is the true value, and each dart is the prediction of a model trained on a different training set.

![Four dartboards in a 2 by 2 grid, each with 25 red dots and a blue cross at their average. Top left, low bias and low variance: a tight cluster on the bullseye. Top right, low bias and high variance: dots scattered widely, but centred on the bullseye. Bottom left, high bias and low variance: a tight cluster up and to the right of the bullseye. Bottom right, high bias and high variance: dots scattered widely around a point off the bullseye](./figures/dartboard.svg "Each dot is one model's prediction, trained on a different training set, and the cross is their average. Bias is how far the cross is from the bullseye, variance is how widely the dots spread.")

Bias is the distance from the average of the darts, the blue cross, to the bullseye. Variance is how widely the darts spread around their own average. The two are separate. A model can hit the same wrong spot every time (bottom left), or scatter all over a board whose centre is right (top right). Only the top left board is good, and in practice you see only one dart, since you train one model on one training set.

## Many training sets, many fits

Take the setup that showed [overfitting](/posts/overfitting-and-generalization/), the curve $y = \sin(3t) + 0.5t$, 20 training points and noise with standard deviation 0.3. But this time draw 500 different training sets of 20 points, and fit a polynomial of each degree to every one of them. For each degree, that gives 500 curves instead of one.

<figure>
<div class="linear-maps single"><bias-variance-plot label="10 faint red polynomial fits, each to a different training set of 20 points, their average in blue and the true S-shaped curve dashed, as the degree steps from 1 to 15. At degree 1 the red lines are almost the same straight line, and their average misses the S. Around degree 3 to 10 the red lines hug the true curve and the blue average lies on it. At high degrees the red lines swing wildly, especially near the ends, while the blue average still follows the true curve."></bias-variance-plot></div>
<figcaption>Each degree fitted to many different training sets. The gap between the blue average and the dashed truth is the bias, the spread of the red fits is the variance.</figcaption>
</figure>

At degree 1, all the straight lines look almost the same, so the variance is small. But they all miss the S-shape in the same way, and so does their average, so the bias is large. Each line is a dart from the bottom left board.

At degree 3, the average fit lies right on the true curve, so the bias is almost gone. The fits spread a little more than the straight lines did, but they all stay close to the truth.

At degree 15, the average of the 500 fits is still close to the true curve. But the single fits swing wildly, each one in its own direction, depending on where the noise happened to push the 20 points. The variance is two hundred times larger than at degree 1. These are the darts of the top right board, centred on the bullseye and scattered all over it.

## The decomposition

The three parts add up exactly. Take one input $t$ with true value $f(t)$. A new data point there is $y = f(t) + \varepsilon$, where $\varepsilon$ is the noise with variance $\sigma^2$. The model's prediction $\hat{y}(t)$ depends on the training set, and its average over all training sets is $E[\hat{y}(t)]$. The [expected](/posts/expectation-and-variance/) squared error at $t$ is then

$$
E\big[(y - \hat{y}(t))^2\big] = \underbrace{\big(f(t) - E[\hat{y}(t)]\big)^2}_{\text{bias}^2} + \underbrace{\operatorname{Var}\big(\hat{y}(t)\big)}_{\text{variance}} + \underbrace{\sigma^2}_{\text{noise}}
$$

The reasoning goes in three steps. First, split the error into three pieces, $y - \hat{y} = \varepsilon + (f - E[\hat{y}]) + (E[\hat{y}] - \hat{y})$, the noise, the miss of the average and the miss of this model compared to the average. Second, square the sum and take the expectation. Third, notice that the cross terms average to zero. The noise has mean zero and is independent of the training set, so every term with $\varepsilon$ in it vanishes. The last cross term is $(f - E[\hat{y}])$ times $(E[\hat{y}] - \hat{y})$, where the first factor is a fixed number and the second averages to zero by definition. What remains are the three squares, and their expectations are the squared bias, the [variance](/posts/expectation-and-variance/) and the noise variance.

Averaging over all inputs $t$ gives the test error. For the polynomials, with $\sigma^2 = 0.3^2 = 0.09$:

| degree | bias² | variance | noise | test error |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 0.173 | 0.009 | 0.090 | 0.272 |
| 3 | 0.003 | 0.016 | 0.090 | 0.110 |
| 12 | 0.000 | 0.100 | 0.090 | 0.190 |
| 15 | 0.006 | 1.890 | 0.090 | 1.987 |

The test errors differ a little from those of the single fits to this setup, which came from one particular training set, one dart, while these are averages over 500.

## Why it is a tradeoff

A more flexible model can follow more shapes, so its average fit gets closer to the truth and the bias goes down. But the same freedom lets it follow the noise of each training set, so the fits differ more from set to set and the variance goes up. From degree 1 to 3 the bias falls far more than the variance grows, so the test error drops. From degree 3 on there is almost no bias left to remove, and every extra degree only adds variance. The sum of a falling curve and a rising curve is the U.

This gives [underfitting and overfitting](/posts/overfitting-and-generalization/) an exact meaning. Underfitting is high bias, a model that is wrong in the same way whatever the training set. Overfitting is high variance, a model whose fit depends on the noise of the particular sample. The bottom of the U is where the two are balanced, not where either one is zero.

It also explains why the training error can't see overfitting. Each model is fitted to its own training set, noise included, so its errors on that set look small. The variance only shows up on new data, where the noise is different.

And it explains the learning curve, the plot of the errors against the number of training points. With more training points, the noise in different points cancels out more, so each fit lands closer to the average fit and the variance shrinks. The bias doesn't change, since a straight line misses the S-shape however much data it gets. That is why the degree-15 polynomial was fine with 400 points, while a straight line would stay at its squared bias of 0.173 forever.

## What moves each part

The decomposition tells you which way to push. A model with high bias needs more flexibility, like a higher degree or better features. A model with high variance needs more data, a less flexible model, or some way to keep the parameters from following the noise, which is what [regularization](/posts/regularization/) does. Averaging the predictions of many models trained on different samples also lowers variance, the idea behind [random forests](/posts/random-forests-and-boosting/), for the same reason a [sample mean](/posts/sampling-and-the-law-of-large-numbers/) varies less than a single value. The noise stays whatever you do.

## Limits

The decomposition can't be computed on real data. It needs the true function and many independent training sets, and in practice you have one training set and no true function. So it is a way to think about errors, not a tool you run. The gap between training and validation error from the previous note is the practical stand-in, a large gap points to variance, and two high errors close together point to bias.

The clean U is also not the whole story. Very large neural networks, with far more parameters than training points, often have both low bias and low variance, and their test error can fall again past the point where they fit the training data perfectly. This is called double descent, and it is not fully understood yet. The decomposition itself still holds, since it is just algebra. Only the idea that variance must keep rising with the number of parameters breaks down.

## Summary

A model can miss in two ways. It can be wrong on average, which is bias, or it can depend too much on the particular training set, which is variance. The expected test error is the squared bias plus the variance plus the noise. More flexibility lowers bias and raises variance, and the test error is lowest where the two balance, at the bottom of the U. Underfitting is high bias and overfitting is high variance. More data lowers variance but not bias, and nothing lowers the noise.
