---
title: "Overfitting and Generalization"
date: 2026-12-03
order: 35
description: ""
tags: []
stage: classical-ml
draft: false
---

Overfitting is when a model fits the training data too closely, so it learns the noise of that particular sample along with the pattern, and does worse on new data. Underfitting is the opposite, a model too simple to follow the pattern at all. A [linear model](/posts/linear-models/) can bend a straight line by adding features like $t^2$, and nothing stops you from adding $t^3$, $t^4$ and more. Each one makes the model more flexible, and a [degree-7 curve](/posts/what-is-machine-learning/) fitted to 8 points shows where that ends, perfect on its 8 training points and more than twice as bad as a line on new ones. This note looks at why that happens and what controls how well a model [generalizes](/posts/what-is-machine-learning/), how well it does on new data.

## Too simple and too flexible

Take 20 training points around the curve $y = \sin(3t) + 0.5t$, with $t$ between $-1$ and $1$ and normal noise with standard deviation 0.3. Another 2,000 points from the same source serve as the test set. The errors below are mean squared errors.

Fit polynomials of growing degree by least squares. A polynomial of degree $d$ is $\hat{y} = w_0 + w_1 t + w_2 t^2 + \dots + w_d t^d$, a [linear model](/posts/linear-models/) with the powers of $t$ as features, so it has $d + 1$ parameters. A higher degree means a more flexible model, one that can bend in more places.

<figure>
<div class="linear-maps single"><overfit-plot label="Left: 20 dark training points and many faint test points around a dashed S-shaped curve, with a red polynomial fit that changes as the degree steps from 1 to 15. At degree 1 it is a straight line, around degree 3 it follows the dashed curve, and at high degrees it wiggles through the training points and swings far out near the ends. Right: training error in black and test error in red against the degree, on a log scale. The training error keeps falling. The test error falls to its lowest at degree 3, stays low for a while, and then shoots up after degree 11."></overfit-plot></div>
<figcaption>The same 20 points fitted with polynomials of degree 1 to 15. The training error only goes down, but the test error goes down and then back up.</figcaption>
</figure>

A straight line, degree 1, can't follow the S-shape. Its training error is 0.246 and its test error 0.262, both high and close to each other. The model underfits. It is wrong in the same way on the training data and on new data, because it is too stiff for the pattern.

At degree 3 the curve follows the S-shape. The training error drops to 0.079 and the test error to 0.101, the lowest of all degrees. The noise has variance $0.3^2 = 0.09$, and no model can predict new points better than that, because the noise in a new point is unknown by definition. So degree 3 is close to the best possible.

From there, the training error keeps falling, to 0.012 at degree 15, while the test error goes the other way, to 2.242, worse than the straight line. The degree-15 curve has 16 parameters for 20 points. It has enough freedom to pass close to almost every point, and it uses that freedom to follow the noise, with wild swings between the points and near the ends.

The noise in the training data is random and won't show up the same way in new data. Any part of the model that was fitted to it is useless for prediction, and usually harmful. The training error can't tell the two apart, because to the training error, fitting noise and fitting the pattern look the same.

## Error against complexity

The right panel of the animation shows the general picture. As the model gets more flexible, the training error goes down, almost always, because a more flexible model can do at least as well as a simpler one on the same data. The test error first goes down as the model becomes able to follow the pattern, and then back up as it starts to follow the noise. Plotted against complexity, the test error has the shape of a U.

The best model sits at the bottom of the U, not where the training error is lowest. Left of the bottom, the model underfits, and both errors are high. Right of it, the model overfits, and the gap between the training error and the test error grows. That gap is the clearest sign of overfitting. A small training error with a large test error means the model has memorised its sample.

Complexity here means how many different shapes the model can take. For polynomials, the degree measures it directly, and in general the number of parameters is a good first guess. But it is not the whole story, as the last section shows.

## More data helps

Overfitting depends on the model and the data together. The same degree-15 polynomial that failed on 20 points does fine with enough of them. With many points, the noise in different points pulls the curve in different directions and mostly cancels out, much like the noise in a [sample mean](/posts/sampling-and-the-law-of-large-numbers/). Only the pattern, which all points share, is left for the model to follow.

![Training error in black and test error in red for a degree-15 polynomial against the number of training points, from 18 to 400, both axes on a log scale. The test error starts above 4 at 18 points, drops steeply to about 0.12 at 40 points, and then slowly approaches the dashed noise line at 0.09. The training error starts near 0.01 and rises towards the same line from below](./figures/learning-curve.svg "The degree-15 polynomial with more and more training points, median over 300 random training sets. The two errors close in on the noise level from both sides.")

This plot is called a learning curve. Each point is the median over 300 random training sets, so at 20 points it shows a typical training set rather than the one particular set above. The test error falls to 0.092 at 400 points, almost at the noise level of 0.09. The training error rises at the same time, because with more points the model can no longer go through all of them. The two errors meet at the noise level from opposite sides.

So whether a model overfits depends on how flexible it is compared to how much data there is. Sixteen parameters are far too many for 20 points and no problem for 400. When the two curves are still far apart, more data is likely to help. When they have met, more data won't change much, and only a better model can.

## Choosing the complexity without cheating

The obvious way to choose the degree is to fit all of them and keep the one with the smallest test error. But then the test set has been used to make a choice, and its error is no longer an honest estimate. The chosen degree is the one that happened to do best on these particular test points, partly by luck, so its test error is too optimistic. It is the same problem as with the training error, one level up.

The fix is a third set of data. The training set fits the parameters of each model. The validation set compares the fitted models and picks one, like the degree. The test set is used only once, at the very end, on the one chosen model, to estimate how it will do on new data.

![A bar split into three parts. Training set, 60 %, fits the parameters. Validation set, 20 %, highlighted in yellow, chooses the model. Test set, 20 %, in pink, measures it once, at the end](./figures/data-splits.svg "A common way to split the data. Each part is used for one job only.")

The shares vary, and 60, 20 and 20 % is a common choice. With little data, setting aside 40 % hurts, and [cross-validation](/posts/evaluating-models/) reuses the same points for both training and validation. The rule stays the same, though. Anything used to make a decision about the model can't be used to judge the final result.

## Limits

The U-shape is a useful guide, but it is not a law. The number of parameters is a rough measure of complexity, and some models with many parameters behave as if they had far fewer. Very large neural networks can memorise their whole training set and still generalize well, which the [bias-variance tradeoff](/posts/the-bias-variance-tradeoff/) comes back to. The basic lesson holds anyway, since the only way to know how a model does on new data is to measure it on data it hasn't seen.

## Summary

A model generalizes when it does well on new data, not only on the data it was trained on. A model that is too simple underfits, with high training and test error. A model that is too flexible overfits, with a small training error but a large test error, because it has learned the noise along with the pattern. Against complexity, the training error keeps falling while the test error forms a U, and the best model is at its bottom. More data lets a flexible model generalize, because the noise cancels out and only the pattern remains. Choices like the degree are made on a separate validation set, so that the test set stays an honest estimate of the final error.
