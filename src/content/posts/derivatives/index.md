---
title: "Derivatives"
date: 2026-11-30
order: 9
description: ""
tags: []
stage: foundations
draft: false
---

The derivative of a function tells how fast the function changes at one point. On the graph of $y = f(x)$, it is the slope of the curve at that point, meaning how many steps up the curve goes for each step to the right. A positive derivative means the curve is rising, a negative one means it is falling, and a large number means it changes quickly.

For a straight line this is easy, because the slope is the same everywhere. The line $y = 3x + 1$ goes up 3 for every step to the right, at every point. A curve is harder. The graph of $f(x) = x^2$ is almost flat near 0 and gets steeper and steeper further out, so its slope is different at every point. The derivative pins down that slope at a single point.

## From two points to one

The slope between two points on the curve is easy to calculate, as the rise divided by the run. Take the point at $x = 3$ and a second point a small step $h$ further, at $x = 3 + h$. The line through the two points has slope

$$
\frac{f(3 + h) - f(3)}{h}
$$

For $f(x) = x^2$ and a step of $h = 1$, this is $(16 - 9)/1 = 7$. That is the average slope between $x = 3$ and $x = 4$, but the curve is steeper at 4 than at 3, so it is not yet the slope at 3. The fix is to make the step smaller:

| Step $h$ | Slope between the two points |
| ---: | ---: |
| 1 | 7 |
| 0.1 | 6.1 |
| 0.01 | 6.01 |
| 0.001 | 6.001 |

As $h$ shrinks, the second point slides towards the first, and the slope settles on 6. The algebra shows why. $(3 + h)^2 - 9 = 6h + h^2$, so the slope is $6 + h$, and when $h$ goes to zero, what is left is exactly 6. The line through the two points has turned into the tangent line, the line that just touches the curve at $x = 3$.

<figure>
<div class="linear-maps single">
<curve-plot mode="secant" fn="x*x" at="3" h="2" view="-0.5,5.5,-2,26" label="The curve y = x squared, with a line through the points at x = 3 and x = 3 + h. As h shrinks from 2 towards 0, the line turns into the tangent at x = 3 and its slope settles on 6"></curve-plot>
</div>
<figcaption>As the step h shrinks, the line through two points of the curve turns into the tangent, and its slope settles on the derivative, 6.</figcaption>
</figure>

This is the definition of the derivative. The value that the slope settles on as $h$ goes to zero is called a limit, and the derivative of $f$ at $x$ is

$$
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
$$

The same steps work at any point, not only at 3. In general $(x + h)^2 - x^2 = 2xh + h^2$, so the slope is $2x + h$, and the derivative of $x^2$ is $2x$. At $x = 3$ that is 6, at $x = 0$ it is 0, where the curve is flat, and at $x = -1$ it is $-2$, where the curve is falling.

## The derivative as a function

Since the derivative has a value at every point, it is a function of its own, written $f'(x)$. Another common notation is $\frac{df}{dx}$, which comes from the rise over the run, a tiny change in $f$ divided by a tiny change in $x$. Both mean the same thing.

Working out a limit every time would be slow, but a few rules cover most functions. The most useful is the power rule:

$$
\frac{d}{dx} x^n = n x^{n-1}
$$

So the derivative of $x^2$ is $2x$, as above, the derivative of $x^3$ is $3x^2$, and the derivative of $x$ is 1, the slope of the line $y = x$. A constant doesn't change at all, so its derivative is 0. The [exponential](/posts/functions/) $e^x$ is its own derivative, so at every point the slope of its graph equals its height.

Two more rules make it possible to combine these. The derivative of a sum is the sum of the derivatives, and multiplying a function by a number multiplies its derivative by the same number:

$$
\begin{aligned}
(f + g)' &= f' + g' \\
(c \, f)' &= c \, f'
\end{aligned}
$$

These are exactly the two rules of a [linear transformation](/posts/linear-transformations/), only for functions instead of vectors. So taking the derivative is itself a linear operation. In practice this means a function can be split into pieces, each piece differentiated on its own, and the results added back up. For example, the derivative of $3x^2 + 5x - 2$ is $3 \cdot 2x + 5 \cdot 1 - 0 = 6x + 5$.

## What the derivative tells

The sign of the derivative tells which way the function is going. Where $f'(x)$ is positive the function is rising, where it is negative the function is falling, and where it is zero the curve is momentarily flat.

Take $f(x) = (x - 2)^2 + 1$, which is $x^2 - 4x + 5$ written out. By the rules above, its derivative is $f'(x) = 2x - 4$. For $x$ below 2 the derivative is negative and the curve goes down, for $x$ above 2 it is positive and the curve goes up, and at $x = 2$ it is exactly zero. So the curve turns around at $x = 2$, and the lowest value of the function is $f(2) = 1$.

<figure>
<div class="linear-maps single">
<curve-plot mode="slide" fn="(x-2)**2+1" df="2*(x-2)" from="0.2" to="3.8" view="-0.5,4.5,-0.5,6" label="The tangent line sliding along the curve y = (x − 2)² + 1. Its slope is negative left of x = 2, zero at x = 2, and positive to the right"></curve-plot>
</div>
<figcaption>The tangent slides along the curve. Its slope is negative while the curve falls, zero at the bottom, and positive while the curve rises.</figcaption>
</figure>

This gives a way to find the lowest or highest point of a function without drawing it. At a smooth minimum or maximum the curve is flat, so it must be at a point where $f'(x) = 0$. Solve that equation, and the candidates are found. A flat point is not always a minimum, though. It can also be a maximum, like the top of $-x^2$, or neither, like $x^3$ at 0, which flattens out for a moment and then keeps rising.

The derivative of the derivative, written $f''(x)$ and called the second derivative, tells these cases apart. It measures how the slope itself changes, so it shows which way the curve bends. For $(x - 2)^2 + 1$, $f''(x) = 2$, which is positive, so the slope keeps increasing and the curve bends upwards like a bowl. A flat point on an upward bend is a minimum.

## Zooming in

There is one more way to see the derivative, and it is the most useful one. Zoom in on a smooth curve at any point, and the closer you look, the straighter it gets. Close enough, the curve can't be told apart from its tangent line.

<figure>
<div class="linear-maps single">
<curve-plot mode="zoom" fn="x*x" df="2*x" at="1" zoom="30" view="0,2,-0.5,2.5" label="Zooming in 30 times on the curve y = x squared at x = 1. The curve straightens until it lies on top of its dashed tangent line"></curve-plot>
</div>
<figcaption>Zoomed in far enough, the curve x² at x = 1 lies on top of its tangent line, the dashed line with slope 2.</figcaption>
</figure>

So near a point $x$, a small step $h$ changes the function by about the derivative times the step:

$$
f(x + h) \approx f(x) + f'(x) \, h
$$

For $f(x) = x^2$ at $x = 1$, this says $f(1 + h) \approx 1 + 2h$. With $h = 0.1$, the estimate is 1.2 and the true value is 1.21. With $h = 0.01$, the estimate is 1.02 and the true value is 1.0201. The error is $h^2$, so it shrinks much faster than the step itself, which is why the line fits better and better the closer you look.

The derivative is the best straight-line description of a function near a point. A complicated curve is hard to work with, but a straight line is easy, and near any point the derivative says which line to use.

## Summary

The derivative of a function at a point is the slope of its graph there. It is the value that the slope between two points of the curve settles on as the second point slides towards the first. The derivative of $x^n$ is $n x^{n-1}$, the derivative of $e^x$ is $e^x$, and a sum of functions is differentiated piece by piece. The function rises where its derivative is positive and falls where it is negative, and a smooth minimum or maximum can only be at a point where the derivative is zero. The second derivative shows which way the curve bends. Near a point, the function is close to a straight line, $f(x + h) \approx f(x) + f'(x) \, h$.
