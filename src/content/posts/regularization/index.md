---
title: "Regularization"
date: 2026-12-03
order: 37
description: ""
tags: []
stage: classical-ml
draft: false
---

Regularization means adding a penalty for large parameters to the loss, so that a flexible model can't use all of its freedom to follow the noise. A flexible model has little [bias but a lot of variance](/posts/the-bias-variance-tradeoff/). Regularization keeps the flexible model and pulls its variance down, at the cost of a little bias.

## Large weights are a sign of overfitting

Take the [degree-15 polynomial](/posts/overfitting-and-generalization/) fitted to 20 noisy points around an S-shaped curve. Its training error was 0.012 and its test error 2.242, worse than a straight line.

The weights of that fit tell what went wrong. The degree-3 fit, which did best, has weights no larger than 2.9. The degree-15 fit has weights up to 14,509, with signs that alternate from one power of $t$ to the next. Huge positive and negative terms cancel each other almost exactly, and what is left over bends the curve through every training point. Between the points and near the ends, the cancellation breaks down, and the curve swings far away from the data.

A smooth curve doesn't need weights like that. So instead of making the model less flexible, you can tell it directly that large weights are expensive.

## Ridge

Ridge regression adds the sum of the squared weights to the [least squares](/posts/least-squares/) loss:

$$
L(\mathbf{w}) = \sum_{i=1}^{n} (y_i - \hat{y}_i)^2 + \lambda \sum_{j=1}^{d} w_j^2
$$

The first term rewards fitting the data, the second punishes large weights. The squared misses are summed here, not [averaged as before](/posts/what-is-machine-learning/), which only changes the scale of $\lambda$ by the factor $n$. The constant $w_0$ is left out of the penalty, because it only moves the whole curve up or down. Minimizing $L$ now means finding a balance. A weight only grows large if it reduces the squared error by more than its penalty costs.

The number $\lambda$ (lambda) sets how much the penalty counts. With $\lambda = 0$ it is plain least squares. A large $\lambda$ makes every weight expensive, so they all shrink towards zero, and the curve flattens out.

<figure>
<div class="linear-maps single"><ridge-plot label="20 dark training points and many faint test points around a dashed S-shaped curve, with a red degree-15 polynomial fit as lambda steps down from 100 to 0. At lambda 100 the curve is almost flat. Around lambda 0.1 to 0.001 it follows the dashed curve smoothly. At the smallest lambdas it starts to wiggle through the training points, and at lambda 0 it swings far out near the ends."></ridge-plot></div>
<figcaption>The same degree-15 polynomial with a penalty that gets weaker step by step. Only λ changes, not the degree.</figcaption>
</figure>

The animation keeps the degree at 15 and only turns down $\lambda$. At $\lambda = 100$ the curve is nearly flat, and the model underfits, because the penalty doesn't let it bend. At $\lambda = 0.01$ the curve follows the S-shape, and the test error drops to 0.107, almost as low as the degree-3 fit's 0.101. Below that, the curve starts to chase the points again, and at $\lambda = 0$ it is back to the wild swings of the unpenalized fit.

This is the same U that the test error forms against the degree, but turned by a different dial. There, the degree set the flexibility, in whole steps. Here, $\lambda$ sets it smoothly, and the model keeps all 16 of its parameters. In bias-variance terms, a larger $\lambda$ means more bias and less variance.

## Choosing λ

The data can't choose $\lambda$ through the loss itself, because the loss is always lowest at $\lambda = 0$, where nothing holds the fit back. So $\lambda$ is a hyperparameter, a setting that is chosen before training rather than learned during it. The degree of the polynomial was one too.

It is chosen the same way as the degree, on a [validation set](/posts/overfitting-and-generalization/). Fit the model for many values of $\lambda$, compare their errors on the validation set, and keep the best one. With 20 validation points from the same source, the best value is $\lambda = 0.006$. Its test error is 0.106, against 2.242 without the penalty, and its largest weight is 3.1 instead of 14,509.

## Lasso

Lasso regression uses the absolute values of the weights instead of their squares:

$$
L(\mathbf{w}) = \sum_{i=1}^{n} (y_i - \hat{y}_i)^2 + \lambda \sum_{j=1}^{d} |w_j|
$$

The difference looks small, but it changes what happens to the weights. Ridge makes all weights smaller but almost never exactly zero. Lasso sets many of them to exactly zero, and so it drops those features from the model completely. For the degree-15 polynomial, with $\lambda$ chosen on the validation set, lasso keeps 6 of the 15 powers of $t$ and sets the other 9 to zero. Its test error is 0.106, the same as ridge.

The reason shows up with two weights, through [constrained optimization](/posts/constrained-optimization/). Minimising the squared error under the constraint $w_1^2 + w_2^2 \le c$, the weights inside a circle, gives a Lagrangian of exactly the ridge form, the error plus a multiple of $\sum w_j^2$. So the penalty is a constraint in disguise, $\lambda$ plays the role of the Lagrange multiplier, and a larger $\lambda$ goes with a smaller circle. For lasso, the allowed region $|w_1| + |w_2| \le c$ is a diamond. The squared error forms a bowl around the unpenalized fit, and the penalized fit is where the smallest contour of the bowl touches the region.

The penalty also has a Bayesian reading. Least squares is [maximum likelihood](/posts/maximum-likelihood-estimation/) with normal noise, and a normal [prior](/posts/bayesian-inference/) centred at 0 on each weight adds exactly a multiple of $w_j^2$ to the negative log-posterior. So the ridge fit is the peak of the posterior under a prior that says weights are probably small, and $\lambda$ sets how strongly.

![Two panels, each with axes w1 and w2, a red dot at the unpenalized fit up and to the right, and elliptical contours around it. Left, ridge: a yellow circle around the origin, and the red contour touches it at a blue dot where both weights are positive. Right, lasso: a yellow diamond with corners on the axes, and the red contour touches it at the corner on the w1 axis, where w2 is exactly zero](./figures/l1-l2-geometry.svg "The penalized fit (blue) is where the error contours first touch the allowed region. The circle has no corners, so both weights stay non-zero. The diamond's corners lie on the axes, so the fit often lands where one weight is exactly zero.")

The circle is round everywhere, so the contour can touch it anywhere, and both weights usually stay non-zero. The diamond has corners, and they stick out towards the contours. So the contour usually touches a corner first, and every corner lies on an axis, where one of the weights is zero. With many weights, the diamond has many corners and edges, and lasso often ends up with many zeros.

Ridge shrinks every weight a little, and lasso removes some weights entirely. Lasso is useful when you expect only a few of many features to matter, because it tells you which ones.

## Beyond the penalty

A penalty on the weights is the most direct form of regularization, but anything that keeps a model from fitting the noise of its training set does the same job. [Early stopping](/posts/training-neural-networks/), ending gradient descent before the training error reaches its minimum, keeps the weights from growing large. Averaging many models trained on different samples lowers the variance, as [random forests](/posts/random-forests-and-boosting/) do. More data, or slightly altered copies of the existing data, makes the noise harder to memorise.

One practical point applies to all penalties. Scale the features to similar ranges first, because the penalty treats every weight the same, and a feature measured in large units would otherwise get off cheaply.

## Summary

Regularization lets a model stay flexible but makes it pay for large weights. An overfitted model typically has huge weights that cancel each other to pass through the noise. Ridge adds $\lambda \sum w_j^2$ to the loss and shrinks all weights, and lasso adds $\lambda \sum |w_j|$ and sets some of them to exactly zero. The hyperparameter $\lambda$ moves the model along the U, from underfitting at large values to overfitting at zero, and it is chosen on a validation set. For the degree-15 polynomial, the penalty brought the test error from 2.242 down to 0.106.
