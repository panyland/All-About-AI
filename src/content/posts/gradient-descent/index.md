---
title: "Gradient Descent"
date: 2026-12-03
order: 28
description: ""
tags: []
stage: optimization
draft: false
---

Gradient descent finds a minimum by walking downhill in small steps. Start from a guess, compute the gradient, take a step against it, and repeat. This is the search that an [optimization problem](/posts/optimization-problems/) needs when it has no formula for the answer. This note writes it down as a rule, runs it, and looks at the one choice that decides whether it works, the size of the steps.

## The rule

The [gradient](/posts/partial-derivatives-and-the-gradient/) points in the direction where $f$ grows fastest, so $-\nabla f$ points in the direction where it falls fastest. Gradient descent steps that way, again and again:

$$
\theta_{k+1} = \theta_k - \eta \, \nabla f(\theta_k)
$$

Here $\theta_k$ is the guess after $k$ steps, and $\eta$ (eta) is the step size, a fixed positive number you choose. Each step moves against the gradient by $\eta$ times its length, so the steps are long where the function is steep and short where it is flat. At a minimum the gradient is zero, and the steps stop by themselves.

## One dimension first

With one variable, the gradient is the [derivative](/posts/derivatives/). Take the parabola $f(x) = (x - 2)^2 + 1$, whose minimum is at $x = 2$. Its derivative is $f'(x) = 2(x - 2)$. Start at $x_0 = 0$ with step size $\eta = 0.25$:

| step $k$ | $x_k$ | $f(x_k)$ | $f'(x_k)$ |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 5 | $-4$ |
| 1 | 1 | 2 | $-2$ |
| 2 | 1.5 | 1.25 | $-1$ |
| 3 | 1.75 | 1.0625 | $-0.5$ |
| 4 | 1.875 | 1.0156 | $-0.25$ |
| 5 | 1.9375 | 1.0039 | $-0.125$ |

The first step is $x_1 = 0 - 0.25 \cdot (-4) = 1$. The derivative is negative, so the step goes to the right, towards the minimum. Each step halves the distance to 2, and the steps get shorter on their own as the curve flattens out.

![The curve (x − 2)² + 1 with gradient descent steps starting at x = 0. Arrows go from x₀ = 0 to x₁ = 1 to x₂ = 1.5 and on, each step half as long as the one before, closing in on the minimum at x = 2](./figures/steps-1d.svg "Each step halves the distance to the minimum. The steps shrink by themselves because the slope does.")

## Why each step goes down

Zoomed in close enough, a function [looks flat](/posts/partial-derivatives-and-the-gradient/#the-gradient), $f(\theta + \mathbf{h}) \approx f(\theta) + \nabla f \cdot \mathbf{h}$. A gradient descent step is $\mathbf{h} = -\eta \nabla f$, so

$$
f(\theta - \eta \nabla f) \approx f(\theta) - \eta \, \nabla f \cdot \nabla f = f(\theta) - \eta \, \|\nabla f\|^2
$$

A squared length is never negative, so as long as the gradient isn't zero, the step lowers $f$. The catch is the word "approximately". The flat picture only holds close to $\theta$, so the promise only holds for a small enough step. How small is small enough depends on how much the function bends.

## The step size

Too small a step size and the search crawls. Too large and each step overshoots the minimum, lands on the other side, and may end up higher than it started.

[Convexity](/posts/convexity/) gives the exact limit. Take a parabola with curvature $a$, so $f''(x) = a$ and the slope at distance $d$ from the minimum is $a d$. One step moves by $\eta a d$, which leaves a distance of

$$
d - \eta a d = (1 - \eta a)\, d
$$

Every step multiplies the distance by the same factor $1 - \eta a$. For $(x - 2)^2 + 1$, $a = 2$ and $\eta = 0.25$, so the factor is $0.5$, which is the halving in the table. The factor decides everything:

- **Between 0 and 1** ($\eta < 1/a$): the search moves steadily towards the minimum, slowly if the factor is close to 1.
- **Between $-1$ and 0** ($1/a < \eta < 2/a$): each step overshoots, so the search zig-zags from side to side, but it still closes in.
- **Below $-1$** ($\eta > 2/a$): each step overshoots by more than the last, and the search blows up.

So gradient descent converges only if $\eta < 2/a$. A sharper bend needs a smaller step.

![Four panels with the parabola x², each with gradient descent steps starting at x = −1.6. With η = 0.05 the steps creep down one side. With η = 0.4 the second step is almost at the bottom. With η = 0.9 the steps jump from side to side, closing in slowly. With η = 1.1 the first step lands higher on the other side, and the next one leaves the plot](./figures/step-sizes-1d.svg "The same curve, x², with curvature 2, so the limit is η < 1. Below the limit the search closes in, above it every step makes things worse.")

With several variables, the function bends differently in different directions, and the eigenvalues of the Hessian are those curvatures. The step size is the same in every direction, so the sharpest bend, the largest eigenvalue, sets the limit, $\eta < 2/\lambda_{\max}$. The flattest direction, the smallest eigenvalue, then gets the smallest factor of progress per step and decides how long the search takes.

The animation shows this on the bowl $f(x, y) = x^2 + 3y^2$. Its Hessian has eigenvalues 2 and 6, so the limit is $\eta < 2/6 \approx 0.33$. With $\eta = 0.02$ the search crawls, with $0.12$ it walks straight to the bottom, with $0.3$ it zig-zags across the steep $y$ direction, and with $0.36$ the zig-zag grows until it flies off the bowl.

<figure>
<div class="linear-maps single">
<gd-plot label="A bowl-shaped surface f = x² + 3y² seen from above at an angle, with its contour ellipses on a floor underneath. A red ball takes gradient descent steps from the same corner four times. With step size 0.02 it crawls slowly down. With 0.12 it walks smoothly to the bottom. With 0.3 it zig-zags across the narrow direction of the bowl before settling. With 0.36 the zig-zag grows with every step until the ball leaves the bowl"></gd-plot>
</div>
<figcaption>Gradient descent on x² + 3y² with four step sizes. Too small crawls, too big zig-zags, and above 2/6 the steps blow up. Drag the figure to turn it.</figcaption>
</figure>

## A real problem

The line fit through $(0, 1)$, $(1, 2)$, $(2, 2)$ and $(3, 4)$ has the sum of squared misses $f(c, m)$ as its objective. The normal equations solve it with a formula, but gradient descent can solve it without one.

The gradient comes from the partial derivatives of the four squared misses, and it can be written as $2A^T(A\theta - \mathbf{b})$ with the matrix $A$ of [least squares](/posts/least-squares/). At the start $\theta_0 = (0, 0)$, it is $(-18, -36)$. The [Hessian](/posts/convexity/#least-squares-is-convex) of $f$ has eigenvalues 33.6 and 2.4, so the limit is $\eta < 2/33.6 \approx 0.06$. With $\eta = 0.05$:

| step | $c$ | $m$ | $f(c, m)$ |
| ---: | ---: | ---: | ---: |
| 0 | 0 | 0 | 25.0 |
| 1 | 0.900 | 1.800 | 12.04 |
| 2 | 0.360 | 0.540 | 6.01 |
| 5 | 0.766 | 1.156 | 1.28 |
| 10 | 0.779 | 0.929 | 0.729 |
| 20 | 0.869 | 0.914 | 0.701 |
| 50 | 0.899 | 0.900 | 0.700 |

The first step overshoots badly, to a slope of 1.8, and the next one swings back. That is the zig-zag across the steep direction, since $\eta = 0.05$ is close to the limit. After 50 steps, the search has found the same $c = 0.9$ and $m = 0.9$ that the normal equations gave.

![Left: the sum of squared misses f(c, m) as a 3D surface, a long narrow valley, with gradient descent steps from (0, 0) that zig-zag across the valley and settle at its lowest point (0.9, 0.9). Right: distance above the minimum against the step number on a log scale for three step sizes. With η = 0.05 it falls fast, with η = 0.01 it drops at first and then falls slowly, and with η = 0.06 it grows](./figures/line-fit-descent.svg "Gradient descent on the line fit. Just under the limit (η = 0.05) is fastest, a small step (η = 0.01) crawls along the flat direction of the valley, and just over the limit (η = 0.06) blows up.")

The step size 0.06 is only a little over the limit, and the search slowly blows up. With 0.01, it is safe but slow. After the first few steps, the steep direction is done, and what is left is the flat direction, where each step only removes $0.01 \cdot 2.4 \approx 2.4\,\%$ of the remaining distance. After 100 steps, it is still not at the minimum.

## When to stop

Gradient descent never reaches the minimum exactly. Each step only shrinks the distance by a factor, so there is always a little left. In practice the search stops when the gradient is nearly zero, for example when its length is below 0.001, or when $f$ hardly changes from one step to the next, or after a fixed number of steps.

## When the function isn't convex

Gradient descent only sees the slope where it stands. On a convex function that is enough, because downhill always leads to the global minimum. On the [curve with two valleys](/posts/optimization-problems/#local-and-global-minima), $\theta^4 - 4\theta^2 + \theta$, it isn't.

![The curve θ⁴ − 4θ² + θ with two runs of gradient descent. One starts at θ = 0 and goes left, down into the deep valley at θ ≈ −1.47. The other starts at θ = 0.3 and goes right, into the shallower valley at θ ≈ 1.35](./figures/two-starts.svg "Two starts only 0.3 apart end in different valleys. Gradient descent finds the bottom of whichever valley it starts in.")

Started at $\theta = 0$, the slope is $f'(0) = 1$, so the search goes left and ends at the global minimum. Started at $\theta = 0.3$, just on the other side of the hilltop, the slope is negative, so it goes right and ends at the local minimum $\theta \approx 1.35$, where it stops for good. The gradient there is zero, and nothing in the rule says that a deeper valley exists. A common fix is to run the search from several starting points and keep the best result, but that only makes it more likely to find the global minimum, it doesn't guarantee it.

## Summary

Gradient descent repeats $\theta_{k+1} = \theta_k - \eta \nabla f(\theta_k)$, a step downhill whose length follows the slope. A small enough step always lowers $f$. On a curve with curvature $a$, each step multiplies the distance to the minimum by $1 - \eta a$, so the step size must stay below $2/a$, and with several variables, below $2/\lambda_{\max}$ of the Hessian. The flattest direction decides how long it takes. On a convex function such as least squares, it finds the global minimum from any start. On other functions, it finds the bottom of the valley it starts in.
