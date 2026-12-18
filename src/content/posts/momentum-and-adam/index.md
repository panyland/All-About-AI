---
title: "Momentum and Adam"
date: 2026-12-03
order: 30
description: ""
tags: []
stage: optimization
draft: false
---

Momentum and adaptive step sizes are two changes to gradient descent that help it through narrow valleys, and Adam combines both. In [gradient descent](/posts/gradient-descent/), one step size has to serve every direction at once. The steepest direction sets the limit, and the flattest direction then crawls. Momentum fixes this by remembering past steps, and adaptive step sizes by giving every parameter its own step size.

## Narrow valleys

Take the bowl $f(x, y) = x^2 + 25y^2$, with its minimum at $(0, 0)$. Its [Hessian](/posts/convexity/#the-hessian) has eigenvalues 2 and 50, so across the valley, in the $y$ direction, it bends 25 times as sharply as along it. The contour lines are long, thin ellipses.

The ratio of the largest to the smallest eigenvalue is called the condition number, $\kappa = \lambda_{\max} / \lambda_{\min}$. It says how narrow the valley is. A round bowl has $\kappa = 1$, this one has $\kappa = 25$, and the four-point line fit that [gradient descent](/posts/gradient-descent/#a-real-problem) solved had $33.6 / 2.4 \approx 14$.

Gradient descent can't use a step size above $2/\lambda_{\max} = 0.04$ here, or the steps across the valley blow up. With $\eta = 0.038$, just under the limit, each step multiplies the distance across the valley by $1 - 0.038 \cdot 50 = -0.9$, a zig-zag that barely shrinks, and the distance along the valley by $1 - 0.038 \cdot 2 = 0.924$, which is slow. Starting from $(-3, 0.7)$, where $f = 21.25$, gradient descent needs 44 steps to get $f$ below 0.01.

In general, the factor along the flat direction is about $1 - 2/\kappa$, so the number of steps grows in proportion to $\kappa$. A valley 100 times narrower takes about 100 times more steps.

## Momentum

Momentum keeps a running direction $v$, which adds up the gradients of past steps, and steps along it:

$$
v_{k+1} = \beta \, v_k + \nabla f(\theta_k), \qquad \theta_{k+1} = \theta_k - \eta \, v_{k+1}
$$

The number $\beta$ between 0 and 1 says how much of the old direction is kept, typically 0.8 or 0.9. With $\beta = 0$, it is plain gradient descent. The steps behave like a heavy ball rolling down the valley. It doesn't turn the moment the slope changes, because it carries speed from before.

The running sum treats the two directions differently. Along the valley, the gradient points the same way step after step, so the terms add up. If the gradient stayed at 1, $v$ would grow to $1 + \beta + \beta^2 + \dots = 1/(1 - \beta)$, which is 5 for $\beta = 0.8$. Across the valley, the gradient flips sign with every zig-zag, so the terms mostly cancel, and $v$ stays at about half the size of a single gradient.

So momentum makes the steps along the valley about 5 times longer, while it calms the zig-zag across it. On the narrow bowl, with $\eta = 0.03$ and $\beta = 0.8$, it gets $f$ below 0.01 in 34 steps, against 44 for gradient descent. The gain grows with the condition number. With well-chosen $\eta$ and $\beta$, gradient descent needs steps in proportion to $\kappa$, momentum only in proportion to $\sqrt{\kappa}$, so for $\kappa = 10\,000$ the difference is a factor of 100.

Momentum also helps with [stochastic gradient descent](/posts/stochastic-gradient-descent/). $v$ adds up past gradients, and in a sum of noisy batch gradients part of the noise cancels, the same way the zig-zag cancels.

## Adaptive step sizes

The other fix is to stop using one step size for every direction. Across the valley the gradient is large, so the step there should be small, and along the valley it is small, so the step should be large. Adaptive methods do this for each parameter separately, by dividing its gradient by a running average of the gradient's own size.

For each parameter, keep a running average $s$ of its squared gradient, and divide by its square root:

$$
s_{k+1} = \beta_2 \, s_k + (1 - \beta_2) \, g_k^2, \qquad \theta_{k+1} = \theta_k - \eta \, \frac{g_k}{\sqrt{s_{k+1}}}
$$

Here $g_k$ is one component of the gradient, and $\sqrt{s}$ is roughly its typical size. Dividing by it turns every component into a number of size about 1, so every parameter moves by about $\eta$ per step, whether its gradient is large or small.

At the start $(-3, 0.7)$, the gradient is $(-6, 35)$. Gradient descent with $\eta = 0.038$ steps by $(0.23, -1.33)$, almost straight across the valley. After dividing each component by its own size, the step is $\eta \cdot (1, -1)$, which points much more along the valley. In effect, the scaling makes the narrow valley look round.

One limit is that the scaling works one parameter at a time. It fits valleys that line up with the parameters, like this one. If the valley runs diagonally, the steep and flat directions are mixes of $x$ and $y$, and scaling $x$ and $y$ separately helps much less.

## Adam

Adam puts the two ideas together. It keeps a running average $m$ of the gradient, as momentum does, and a running average $s$ of the squared gradient, as above, for every parameter, and steps by their ratio:

$$
\begin{aligned}
m_{k} &= \beta_1 \, m_{k-1} + (1 - \beta_1) \, g_k \\
s_{k} &= \beta_2 \, s_{k-1} + (1 - \beta_2) \, g_k^2 \\
\theta_{k} &= \theta_{k-1} - \eta \, \frac{\hat m_k}{\sqrt{\hat s_k} + \epsilon}
\end{aligned}
$$

The hats are a start-up correction. Both averages start at 0, so in the first steps they are too small, and dividing by $1 - \beta_1^k$ and $1 - \beta_2^k$ makes up for that. The tiny $\epsilon$, such as $10^{-8}$, only prevents division by zero. The usual settings are $\beta_1 = 0.9$ and $\beta_2 = 0.999$.

The ratio $\hat m / \sqrt{\hat s}$ is about 1 in size when the gradient keeps its sign and smaller when it jumps around, so each parameter moves by at most about $\eta$ per step. That makes the step size easy to choose. It doesn't depend on how large the gradients happen to be, which is a big part of why Adam is the usual first choice in practice.

## The three side by side

The animation runs all three on the narrow bowl from the same start, one step at a time.

<figure>
<div class="linear-maps single">
<momentum-plot label="A long, narrow valley-shaped surface with three paths from the same corner. Gradient descent, in blue, zig-zags across the valley in many small steps and crawls along it. Momentum, in yellow, also swings across at first but moves along the valley in longer strides, overshoots the bottom a little and settles. Adam, in red, heads down the valley in a smooth curve, reaches the bottom first, then circles around it for a while"></momentum-plot>
</div>
<figcaption>Gradient descent (blue), momentum (yellow) and Adam (red) on f = x² + 25y². Gradient descent zig-zags, momentum strides along the valley, and Adam takes the most direct route but then circles the minimum. Drag the figure to turn it.</figcaption>
</figure>

![Three contour plots of the narrow valley, each with 30 steps from (−3, 0.7). Gradient descent zig-zags across the valley in shrinking steps. Momentum swings across a few times in longer strides and reaches the bottom, overshooting slightly. Adam curves smoothly down the valley, overshoots past the minimum to x ≈ 0.8 and turns back](./figures/three-paths.svg "The first 30 steps of each method, seen from above.")

Each one has its own pattern. Gradient descent wastes almost all of its movement on the zig-zag. Momentum moves along the valley in long strides, but its speed also carries it past the bottom, and it swings back and forth a few times before it settles. Adam takes the most direct route and is at $f = 0.054$ after 10 steps, when gradient descent is still at 3.3. But Adam keeps moving by about $\eta$ per step even near the minimum, because its scaling cancels the shrinking of the gradient, so it overshoots and circles.

The usual fix for the circling is the same as for the noise in SGD. Lower $\eta$ over time with a step size schedule, so the steps shrink once the search is close.

## Limits

None of the three is best everywhere. The settings here were picked by hand for this bowl, and with other settings the order changes. Momentum with too large a $\beta$ or $\eta$ swings around the minimum for a long time. Adam with a fixed $\eta$ never settles exactly. Plain gradient descent, at the right step size, is slow but steady. These methods were made for problems with many parameters and noisy gradients, where adapting the step to each parameter matters much more than on a two-parameter bowl.

## Summary

A narrow valley, with a large condition number $\kappa = \lambda_{\max}/\lambda_{\min}$, forces gradient descent into small steps, and it then needs a number of steps in proportion to $\kappa$. Momentum adds up past gradients, so steps along the valley grow and the zig-zag across it cancels. Adaptive step sizes divide each parameter's gradient by its typical size, so every parameter moves by about $\eta$, and the valley looks round. Adam combines both, with a correction for the first steps, and its step size is easy to choose, which makes it the usual default.
