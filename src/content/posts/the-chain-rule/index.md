---
title: "The Chain Rule"
date: 2026-11-30
order: 10
description: ""
tags: []
stage: foundations
draft: false
---

The chain rule gives the [derivative](/posts/derivatives/) of one function applied after another, which is called [composition](/posts/functions/). First $g$ turns $x$ into $u = g(x)$, then $f$ turns $u$ into $y = f(u)$, and together they make $y = f(g(x))$. The derivative of each function alone is known, and the question is what the derivative of the whole chain is.

The answer comes from thinking of derivatives as rates. Say $g$ changes 3 times as fast as its input, so a small step in $x$ moves $u$ three times as far. And say $f$ changes 2 times as fast as its input, so a small step in $u$ moves $y$ twice as far. Then a small step in $x$ moves $u$ three times as far, and that moves $y$ twice as far again, so $y$ moves $3 \times 2 = 6$ times as far as $x$. The rates multiply.

<figure>
<div class="linear-maps single">
<rate-chain rates="3,2" names="x,u,y" links="u = g(x),y = f(u)" label="Three number lines for x, u and y. A dot moves 1 step along the x line. Its image on the u line moves 3 steps in the same time, and its image on the y line moves 6 steps"></rate-chain>
</div>
<figcaption>While x moves 1 step, u = g(x) moves 3 steps and y = f(u) moves 6. Each link multiplies the speed, so the whole chain changes 3 × 2 = 6 times as fast as x.</figcaption>
</figure>

## The rule

For curves, the rates are the derivatives, and they depend on the point. $g$ changes at the rate $g'(x)$ at the point $x$. $f$ changes at the rate $f'(u)$ at the point $u = g(x)$ where it is used. Multiply the two:

$$
\frac{d}{dx} f(g(x)) = f'(g(x)) \cdot g'(x)
$$

In words, the derivative of the outer function, taken at the inner function's value, times the derivative of the inner function. With the $\frac{dy}{dx}$ [notation](/posts/derivatives/), the rule looks almost too simple:

$$
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}
$$

It reads as if the $du$ cancels like in a fraction. That is not a proof, since $dy$ and $du$ are not ordinary numbers, but it is a good way to remember the rule.

## Why the rates multiply

The reason is [zooming in](/posts/derivatives/). Close enough to a point, a smooth function looks like a straight line, and its derivative is the slope of that line. So near $x$, $g$ acts like "multiply a small step by $g'(x)$", and near $u = g(x)$, $f$ acts like "multiply a small step by $f'(u)$". Doing one after the other multiplies the step by both slopes, which is exactly what the figure shows.

This is the same idea as the [matrix product](/posts/linear-transformations/), where applying $B$ and then $A$ is the single transformation $AB$. Here each "matrix" is one number, a slope, and applying one slope after another multiplies them.

## Examples

Take $y = (3x + 1)^2$. The inner function is $u = 3x + 1$, with derivative 3, and the outer function is $y = u^2$, with derivative $2u$. So

$$
\frac{dy}{dx} = 2u \cdot 3 = 2(3x + 1) \cdot 3 = 6(3x + 1)
$$

At $x = 1$, this gives $6 \cdot 4 = 24$. A quick check with the slope between two close points gives the same, since $y(1) = 16$ and $y(1.001) = 4.003^2 = 16.024009$, so the slope is about $0.024 / 0.001 = 24$.

The same steps work for any chain. For $y = e^{x^2}$, the inner function $x^2$ has derivative $2x$, and the outer function $e^u$ has derivative $e^u$, so the derivative is $e^{x^2} \cdot 2x$. For $y = \ln(x^2 + 1)$, the inner function has derivative $2x$, and the outer function $\ln u$ has derivative $1/u$, so the derivative is $\frac{2x}{x^2 + 1}$.

## Longer chains

Nothing changes when there are more links. For three functions one after another, $y = f(g(h(x)))$, a small step in $x$ is multiplied by the slope of $h$, then by the slope of $g$, then by the slope of $f$, each taken at the point where that function is used. The derivative of the whole chain is the product of one slope per link.

Take $y = e^{(3x + 1)^2}$ at $x = 0$. It has three links, multiplying by 3 and adding 1, then squaring, then taking the exponential. The calculation goes in two passes. First go forwards through the chain and find the value after each link:

| Link | Value at $x = 0$ | Slope of the link there |
| --- | ---: | ---: |
| $u = 3x + 1$ | 1 | 3 |
| $v = u^2$ | 1 | $2u = 2$ |
| $y = e^v$ | $e \approx 2.718$ | $e^v \approx 2.718$ |

Multiplying the slopes gives $3 \cdot 2 \cdot 2.718 \approx 16.3$. The slope of each link depends on the value going into it, which is why the forward pass comes first.

This works however long the chain is. A function built from a hundred simple steps is differentiated the same way, with one forward pass to get the values then one slope per step, all multiplied together. The derivative of a chain is the product of the derivatives of its links.
