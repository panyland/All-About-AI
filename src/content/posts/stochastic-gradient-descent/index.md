---
title: "Stochastic Gradient Descent"
date: 2026-12-03
order: 29
description: ""
tags: []
stage: optimization
draft: false
---

Stochastic gradient descent (SGD) is gradient descent with an estimated gradient. Each step uses a small random batch of the data, not all of it, which makes a step far cheaper but also noisy. [Gradient descent](/posts/gradient-descent/) computes the exact gradient at every step, which is fine for four data points. With a million, every step would go through all million of them, and SGD is the way around that.

## The gradient is an average

Most objective functions are an average over the data. Take 1,000 points scattered around the line $y = 1 + 0.5t$, with $t$ between $-1$ and $2$ and normal noise with standard deviation 0.5, and fit a line $y = c + mt$ by [least squares](/posts/least-squares/). Using the mean of the squared misses, which has its minimum at the same place as the sum,

$$
f(c, m) = \frac{1}{n} \sum_{i=1}^{n} (c + m t_i - y_i)^2
$$

with $n = 1000$. The best line is $c = 1.00$ and $m = 0.52$, close to the true line but not exactly on it, and the smallest mean squared miss is $f_{\min} = 0.264$, about the noise variance $0.5^2$. The negative log-likelihood from [maximum likelihood](/posts/maximum-likelihood-estimation/) has the same form, an average of one term per data point.

The derivative of a sum is the sum of the derivatives, so the gradient of an average is the average of the gradients. Each point has its own gradient, from its own squared miss $f_i = (c + m t_i - y_i)^2$:

$$
\nabla f = \frac{1}{n} \sum_{i=1}^{n} \nabla f_i, \qquad \nabla f_i = 2 (c + m t_i - y_i) \, (1, \, t_i)
$$

Each $\nabla f_i$ says which way point $i$ alone would like the line to move. The full gradient is the average of all 1,000 of these wishes, so one step of gradient descent needs all 1,000 of them. That is the cost that grows with the data.

## A batch gives an estimate

By the [law of large numbers](/posts/sampling-and-the-law-of-large-numbers/), the average of 1,000 numbers can be estimated from a random sample of them. SGD does exactly that. Pick a random batch $B$ of $b$ points, and average only their gradients:

$$
g_B = \frac{1}{b} \sum_{i \in B} \nabla f_i
$$

The batch gradient $g_B$ is a random vector, since a different batch gives a different one. Its [expected value](/posts/expectation-and-variance/) is the full gradient, because a randomly chosen point's gradient is, on average, the average of all of them. So $g_B$ is right on average, and the only problem is its spread.

The spread shrinks like the [standard error](/posts/central-limit-theorem/), $\sigma / \sqrt{b}$. At the starting guess $c = -1$, $m = 2$, the full gradient is $(-2.50, 0.96)$. The batch gradients scatter around it with these standard deviations:

| batch size $b$ | spread in $c$ | spread in $m$ |
| ---: | ---: | ---: |
| 1 | 2.77 | 2.39 |
| 10 | 0.87 | 0.75 |
| 100 | 0.26 | 0.23 |

Each 10 times larger batch makes the spread about $\sqrt{10} \approx 3.2$ times smaller. With a single point, the estimate often points the wrong way altogether. With 100 points, it is close to the true gradient, at a tenth of the cost.

![Three contour plots of f(c, m) with the starting point (−1, 2) and the minimum near (1, 0.5). From the starting point, a thick blue arrow shows the true downhill direction, and 40 thin red arrows show the downhill directions estimated from 40 random batches. With batches of 1 the red arrows point all over the place, with 10 they fan out around the blue arrow, and with 100 they nearly cover it](./figures/batch-gradients.svg "Downhill directions estimated from random batches, against the true one in blue. The estimates scatter around the truth, and a 10 times larger batch makes the scatter about 3 times smaller.")

## The algorithm

SGD is gradient descent with $g_B$ in place of $\nabla f$:

$$
\theta_{k+1} = \theta_k - \eta \, g_{B_k}
$$

with a new batch $B_k$ at every step. In practice the batches aren't drawn completely at random. The data is shuffled once, then split into batches in order, so every point is used once before any point is used again. One pass through all the data is called an epoch. With 1,000 points and batches of 10, an epoch is 100 steps, and costs as much as a single step of gradient descent.

That comparison is the whole idea. Per step, SGD is worse than gradient descent, because its direction is noisy. Per point used, it can be far better, because it takes 100 steps for the price of one.

<figure>
<div class="linear-maps single">
<sgd-plot label="The bowl-shaped surface of a line-fitting objective, with gradient descent in blue and SGD with batches of 10 in red, both starting from the same corner. In the first part, both take one step at a time: the blue path walks smoothly to the bottom, while the red path wobbles around it and jitters near the bottom. In the second part, SGD takes 100 steps for every gradient descent step, so both use the same number of points: the red path races to the bottom and jitters there, while the blue path has only taken a few steps"></sgd-plot>
</div>
<figcaption>Gradient descent (blue) against SGD with batches of 10 (red). Step for step, SGD wobbles. Point for point, it reaches the bottom long before gradient descent, and then keeps jittering around it. Drag the figure to turn it.</figcaption>
</figure>

## Why it pays off

The fair comparison is by the number of points used, since that is what the work is. With the same step size $\eta = 0.25$ for all three:

![Distance above the minimum against the number of points used, both on log scales. Gradient descent falls steadily from 1.7 at 1,000 points to about 0.01 at 10,000 points and keeps falling. SGD with batches of 10, in red, drops to about 0.01 within the first 100 points and stays around there. SGD with batches of 100, in yellow, drops later, after about 1,000 points, and levels off lower, around 0.001. The SGD curves are drawn as smoothed lines over their faint, jagged raw values](./figures/progress-by-points.svg "SGD gets close to the minimum with a fraction of the work, but then stays noisy (the faint lines are the raw values, the thick ones smoothed). Gradient descent is slow to start but keeps closing in.")

After 1,000 points, gradient descent has taken one step and is still 1.7 above the minimum. In the same work, SGD with batches of 10 has taken 100 steps and is within about 0.01 of it. Gradient descent needs about 10,000 points to get that close.

The reason is that far from the minimum, precision doesn't matter much. Every point agrees roughly on which way is downhill, so a noisy estimate of the direction is almost as good as the exact one, and much cheaper. A step in roughly the right direction now beats a step in exactly the right direction 100 times later.

## The price: it never settles

Look at the end of the curves. Gradient descent keeps getting closer, but SGD stops improving and jitters at a fixed level. The reason is that near the minimum, the true gradient shrinks towards zero, but the noise in the batch gradient doesn't. At the minimum, the points still disagree, each one wants the line moved its own way, and only their average is zero. A batch of 10 gives an average that isn't zero, so every step moves the line a little, in a random direction.

So SGD doesn't stop at the minimum but wanders around in a small region near it. The size of the region depends on the step size and the batch size:

![Three plots zoomed in close to the minimum, each showing 1,000 positions visited by SGD after it has reached the bottom. With step size 0.25 and batches of 10, the positions form a wide cloud. With step size 0.05 and batches of 10, the cloud is much smaller. With step size 0.25 and batches of 100, it is also much smaller](./figures/noise-region.svg "Where SGD wanders once it has reached the bottom. A smaller step or a larger batch keeps it closer to the minimum.")

A smaller step moves less per noisy estimate, and a larger batch makes the estimate less noisy, and both shrink the region. Both also cost something. A small step makes the early progress slow, and a large batch makes every step expensive. The usual answer is to start with a large step to get close fast, and then lower it over time to settle down, which is called a step size schedule.

## Summary

SGD replaces the exact gradient, an average over all the data, with the average over a small random batch. The estimate is right on average, and its spread shrinks like $1/\sqrt{b}$ with the batch size $b$. Each step is noisy, but so cheap that SGD gets close to the minimum with a small fraction of the work gradient descent needs. Near the minimum, the noise doesn't go away, so SGD keeps wandering in a small region around it, and a smaller step size or a larger batch keeps that region small.
