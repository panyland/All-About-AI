---
title: "Partial Derivatives and the Gradient"
date: 2026-11-30
order: 11
description: ""
tags: []
stage: foundations
draft: false
---

A [derivative](/posts/derivatives/) says how fast a function of one number changes. But many functions take several numbers in, like the [bowl](/posts/functions/)

$$
f(x, y) = x^2 + 3y^2
$$

Its graph is a surface over the $x$–$y$ plane, steeper in the $y$ direction than in the $x$ direction. The question is still how fast $f$ changes. The new part is that the answer depends on which way you move.

## Partial derivatives

The simplest way to start is to move along one axis at a time. Hold $y$ fixed, so that $f$ becomes an ordinary function of $x$ alone, and take its ordinary derivative. This is the partial derivative of $f$ with respect to $x$, written $\frac{\partial f}{\partial x}$, with a curly $\partial$ to show that the other variables are held still.

For $f(x, y) = x^2 + 3y^2$, holding $y$ fixed makes $3y^2$ a constant, whose derivative is 0, so

$$
\frac{\partial f}{\partial x} = 2x, \qquad \frac{\partial f}{\partial y} = 6y
$$

At the point $(1, 1)$, these are 2 and 6. Moving a small step in the $x$ direction, $f$ rises about 2 times as fast as the step, and in the $y$ direction about 6 times as fast. On the graph, holding $y = 1$ fixed cuts the surface along a curve, and $\frac{\partial f}{\partial x}$ is the slope of that curve.

![A bowl-shaped surface f = x² + 3y², with the curve where y = 1 highlighted, and the tangent line with slope 2 at the point (1, 1)](./figures/surface-slice.svg "Holding y = 1 fixed cuts the surface along a curve. The partial derivative with respect to x is the slope of that curve, 2 at the point (1, 1).")

The rules for derivatives work as before, as long as the other variables are treated as constants. For $f(x, y) = x^2 y + y$, the partial derivative with respect to $x$ is $2xy$, and with respect to $y$ it is $x^2 + 1$.

## The gradient

Collect all the partial derivatives into one vector, and the result is called the gradient, written $\nabla f$ (read "grad f"):

$$
\nabla f = \left( \frac{\partial f}{\partial x}, \, \frac{\partial f}{\partial y} \right)
$$

For $f(x, y) = x^2 + 3y^2$, $\nabla f = (2x, 6y)$, so at $(1, 1)$ the gradient is $(2, 6)$. Like the derivative, the gradient is different at every point, so it can be drawn as a small arrow at each point of the plane.

The gradient plays the same role as the derivative does when zooming in. Near a point, a small step $\mathbf{h} = (h_1, h_2)$ changes $f$ by about $\frac{\partial f}{\partial x} h_1 + \frac{\partial f}{\partial y} h_2$, which is a [dot product](/posts/the-dot-product/):

$$
f(\mathbf{x} + \mathbf{h}) \approx f(\mathbf{x}) + \nabla f \cdot \mathbf{h}
$$

For example, from $(1, 1)$ to $(1.1, 1.05)$ the step is $(0.1, 0.05)$, so the estimate is $4 + (2, 6) \cdot (0.1, 0.05) = 4 + 0.2 + 0.3 = 4.5$. The true value is $1.1^2 + 3 \cdot 1.05^2 = 4.5175$, close for such a quick calculation. Zoomed in close enough, the curved surface looks like a flat, tilted plane, and the gradient says how it tilts.

## The steepest way up

The dot product in the formula says how much $f$ changes for a step in any direction. Take a step of length 1 in the direction of a unit vector $\mathbf{u}$. As a [dot product](/posts/the-dot-product/), the change is

$$
\nabla f \cdot \mathbf{u} = \|\nabla f\| \cos \theta
$$

where $\theta$ is the angle between the step and the gradient. The cosine is largest, 1, when $\theta = 0$, so $f$ grows fastest in the direction of the gradient itself, at the rate $\|\nabla f\|$. At $(1, 1)$ that rate is $\|(2, 6)\| = \sqrt{40} \approx 6.3$, steeper than either axis direction alone.

The other directions follow from the same formula:

- **Along the gradient**, $\theta = 0$: the steepest way up.
- **Against the gradient**, $\theta = 180°$: the steepest way down, in the direction $-\nabla f$.
- **Perpendicular to the gradient**, $\theta = 90°$: no change at all. These directions follow the [contour lines](/posts/functions/#vectors-in-numbers-or-vectors-out), where $f$ keeps the same value.

![Contour lines of f = x² + 3y² as nested ellipses, with small gradient arrows pointing outwards everywhere. At the point (1, 1), a long arrow points uphill along the gradient (2, 6), another points downhill, and a dashed line along the contour is marked flat](./figures/contour-gradient.svg "The gradient points straight uphill, across the contour lines. Against it is the steepest way down, and along a contour line the function doesn't change.")

So the gradient always crosses the contour lines at a right angle, and it is longest where the contour lines are closest together, where the surface is steepest. At the bottom of the bowl, $(0, 0)$, the gradient is $(0, 0)$. There is no way up or down that is steeper than any other, and as with a zero derivative in one dimension, that is where a minimum or maximum can be.

## Any number of variables

Nothing here depends on there being only two variables. A function of $n$ numbers, $f: \mathbb{R}^n \to \mathbb{R}$, has $n$ partial derivatives, one for each variable, and its gradient is a vector with $n$ components. A function of 1000 variables has a gradient with 1000 components, and it still points in the direction where the function grows fastest, even though nobody can draw it.

The gradient is the derivative for functions of many variables. It is a vector that points straight uphill, its length says how steep the climb is, and its dot product with any step says how much the function changes along that step.
