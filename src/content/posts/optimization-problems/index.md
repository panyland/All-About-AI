---
title: "Optimization Problems"
date: 2026-12-03
order: 26
description: ""
tags: []
stage: optimization
draft: false
---

An optimization problem asks for the input that makes some function as small or as large as possible. Two of the earlier notes already solved one without calling it that. [Least squares](/posts/least-squares/) looked for the line with the smallest sum of squared misses, and [maximum likelihood](/posts/maximum-likelihood-estimation/) looked for the parameter value with the largest likelihood. Both had a formula for the answer, which is the lucky exception. Most optimization problems don't have one.

## Two problems seen before

For least squares, four points $(0, 1)$, $(1, 2)$, $(2, 2)$ and $(3, 4)$ were fitted with a line $y = c + mt$. Every choice of $c$ and $m$ gives a sum of squared misses,

$$
f(c, m) = (c - 1)^2 + (c + m - 2)^2 + (c + 2m - 2)^2 + (c + 3m - 4)^2
$$

and the best line is the one where this sum is smallest. That was $c = 0.9$ and $m = 0.9$, with a sum of $0.70$. No other line gets below $0.70$.

For maximum likelihood, 10 images held 7 cats and 3 dogs, and the log-likelihood of a cat probability $p$ was

$$
\ln L(p) = 7 \ln p + 3 \ln(1 - p)
$$

The estimate was the $p$ where this is largest, $\hat p = 0.7$.

The two problems look different, one about lines and one about probabilities, one a minimum and one a maximum. But they have the same shape. There is a number to compute, some values you are free to choose, and the task is to choose them so that the number is as small or as large as it can be.

## The parts of an optimization problem

Every optimization problem has the same parts:

- **The objective function** $f$, the number to make small or large. Least squares has the sum of squared misses, maximum likelihood the log-likelihood. When it is minimised, it is also called the loss or the cost.
- **The variables**, the values you are free to change. Here they are usually parameters, like $c$ and $m$ or $p$, and they are collected into one vector $\theta$ (theta). For least squares $\theta = (c, m)$, for the cat example $\theta = p$.
- **The solution**, the value of $\theta$ where $f$ is smallest, written $\hat\theta$.

Written out, a minimisation problem is

$$
\hat\theta = \arg\min_{\theta} f(\theta)
$$

read "the argument that minimises $f$". The argument is the input, so $\arg\min$ is the place where the minimum is, not the minimum itself. For least squares, $\arg\min f = (0.9, 0.9)$ and $\min f = 0.70$. Both are useful, but the one you usually want is $\hat\theta$. The fitted line is $(0.9, 0.9)$, and $0.70$ only says how well it fits.

## Maximising is minimising

A maximum of $f$ is a minimum of $-f$. Flip a curve upside down, and its highest point becomes its lowest point, at the same input. So

$$
\arg\max_{\theta} f(\theta) = \arg\min_{\theta} \big(-f(\theta)\big)
$$

and every maximisation problem can be written as a minimisation problem. By convention, optimization is written as minimisation, so maximum likelihood becomes minimising the negative log-likelihood:

$$
\hat p = \arg\min_p \big(-7 \ln p - 3 \ln(1 - p)\big)
$$

At $\hat p = 0.7$ its value is $6.11$, and every other $p$ gives more. This negative log-likelihood, divided by the number of images, is the [cross-entropy](/posts/entropy/) (in natural log units rather than bits) between the data and the guess. So maximum likelihood is also a cross-entropy minimisation, and least squares, as the negative log-likelihood under normal noise, is one too. All of them are the same kind of problem, find the $\theta$ that makes a loss as small as possible.

## Local and global minima

The smallest value of $f$ over all possible inputs is the global minimum. A local minimum is a point that is lower than everything near it, but not necessarily lower than everything. A local minimum is the bottom of a valley, and the global minimum is the bottom of the deepest valley.

Take $f(\theta) = \theta^4 - 4\theta^2 + \theta$. It has two valleys. The one on the left goes down to about $-5.44$ at $\theta \approx -1.47$, and the one on the right only to $-2.62$ at $\theta \approx 1.35$. Both bottoms are local minima, but only the left one is the global minimum. Between them is a hilltop, a local maximum.

![The curve f(θ) = θ⁴ − 4θ² + θ with two valleys and a hill between them. A dot at the bottom of the deep left valley is labelled global minimum, a dot at the top of the hill local maximum, and a dot at the bottom of the shallower right valley local minimum. A short dashed horizontal line at each dot shows that the curve is flat there](./figures/local-global.svg "The curve is flat at all three points, but only one of them is the global minimum.")

At all three points the curve is flat, so its derivative is zero. A [zero derivative](/posts/derivatives/) only says that the curve is flat. It can be a minimum, a maximum, or neither, and here it is two minima and one maximum. Solving $f'(\theta) = 0$ gives the candidates, and to find the global minimum, you compare their values.

The two earlier problems were kinder. The sum of squared misses and the negative log-likelihood each had exactly one flat point, and it was the global minimum. That made them easy, but most functions don't behave that way.

## Where the minimum can be

With several variables, the same idea uses the [gradient](/posts/partial-derivatives-and-the-gradient/). At a minimum there is no direction that goes down, so every partial derivative must be zero:

$$
\nabla f(\hat\theta) = \mathbf{0}
$$

For least squares, setting the two partial derivatives of $f(c, m)$ to zero gives two linear equations, and they are exactly the [normal equations](/posts/least-squares/#the-normal-equations).

A zero gradient is necessary but not enough. In two dimensions, there is a new kind of flat point that one dimension doesn't have. A saddle goes up in one direction and down in another, like a mountain pass. Walking along the ridge, the pass is the lowest point, and walking from one valley to the other, it is the highest point. The gradient is zero there, but it is neither a minimum nor a maximum.

![Contour lines of a function of θ₁ and θ₂ with two bowls, a deep one on the left and a shallower one on the right. The global minimum is at the centre of the left bowl, the local minimum at the centre of the right bowl, and the saddle in between, where two contour lines cross](./figures/two-dips-saddle.svg "Two valleys and a pass between them. The gradient is zero at all three points, but only the left one is the global minimum.")

So $\nabla f = \mathbf{0}$ gives the candidates, the same as $f'(\theta) = 0$ in one dimension. In one dimension, the second derivative told a minimum from a maximum. In several dimensions, the gradient alone can't tell a minimum from a maximum or a saddle, and something that plays the role of the second derivative is needed.

## When there's no formula

For least squares and the cat example, $\nabla f = \mathbf{0}$ could be solved by hand. In most problems it can't. Even the curve above needs the roots of $4\theta^3 - 8\theta + 1 = 0$, and with thousands of parameters and a more complicated $f$, there is no formula to write down at all.

What remains is to search. Start from a guess for $\theta$, find a nearby value with a smaller $f$, move there and repeat. The gradient says which way is downhill, so each step can go against it, as [maximum likelihood](/posts/maximum-likelihood-estimation/) already suggested. Such a search stops at a flat point, but it can't see the whole landscape. Started in the right valley of the curve above, it ends at the local minimum at $\theta \approx 1.35$ and never finds the deeper one on the left.

## Summary

An optimization problem asks for the input $\hat\theta$ that makes an objective function $f$ as small as possible, $\hat\theta = \arg\min_\theta f(\theta)$. Maximising is the same as minimising $-f$, so least squares, maximum likelihood and cross-entropy are all minimisation problems. At a minimum, the gradient is zero, but so it is at maxima and saddles, and a local minimum is not always the global one. Least squares and maximum likelihood had formulas for the answer. Most problems don't, and the minimum has to be found by searching.
