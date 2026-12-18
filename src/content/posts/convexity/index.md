---
title: "Convexity"
date: 2026-12-03
order: 27
description: ""
tags: []
stage: optimization
draft: false
---

A convex function is shaped like a bowl. It can be steep or flat, round or stretched, but it only ever bends upwards, so it has no second valley for a minimum to hide in. That makes convexity the most useful property an objective function can have. For a convex function, every local minimum is the global minimum, and a search that keeps going downhill can't get stuck in the wrong place.

The sum of squared misses of least squares and the negative log-likelihood each have [exactly one flat point](/posts/optimization-problems/), and it is the global minimum. Both are convex, and that is the reason. To see why, and to check convexity for any function, you need to know how a function bends, and that is what the second derivative measures.

## The second derivative

The [derivative](/posts/derivatives/) of a function is its slope. The second derivative, written $f''(x)$, is the derivative of the derivative, so it says how fast the slope itself changes as you move to the right.

Take $f(x) = x^2$. Its slope is $f'(x) = 2x$, which is $-2$ at $x = -1$, $0$ at $x = 0$ and $2$ at $x = 1$. The slope keeps increasing, and its derivative is $f''(x) = 2$. For $-x^2$ it is the other way round, the slope goes from $2$ to $0$ to $-2$, and $f''(x) = -2$. For a straight line, the slope never changes, and $f'' = 0$.

![Three curves with tangent lines at x = −1, 0 and 1. Left: x², whose tangent slopes −2, 0 and 2 increase, so the curve bends up. Middle: −x², whose slopes 2, 0 and −2 decrease, so the curve bends down. Right: a straight line with slope 0.6 everywhere, so it doesn't bend](./figures/bending.svg "The numbers are the slopes of the tangent lines. When the slope increases from left to right, the curve bends up, and when it decreases, the curve bends down.")

So the sign of $f''$ tells which way the curve bends. Where $f'' > 0$, the curve bends up like a bowl, and where $f'' < 0$, it bends down like a hill. The size of $f''$ says how sharply. This is called the curvature.

The bend also explains why the second derivative tells a minimum from a maximum. Zooming in on a curve gives the [tangent line](/posts/derivatives/#zooming-in), $f(x + h) \approx f(x) + f'(x) h$. Adding the bend gives a closer fit:

$$
f(x + h) \approx f(x) + f'(x)\,h + \tfrac{1}{2} f''(x)\,h^2
$$

At a flat point $f'(x) = 0$, so the middle term disappears, and what is left is $\tfrac{1}{2} f''(x) h^2$. If $f'' > 0$, this is positive for every step $h$, whether to the left or the right, so every step goes up and the point is a minimum. If $f'' < 0$, every step goes down and the point is a maximum.

For the [curve with two valleys](/posts/optimization-problems/#local-and-global-minima), $f(\theta) = \theta^4 - 4\theta^2 + \theta$, $f''(\theta) = 12\theta^2 - 8$. At its three flat points:

| $\theta$ | $f''(\theta)$ | type |
| ---: | ---: | --- |
| $-1.47$ | $18.0$ | minimum |
| $0.13$ | $-7.8$ | maximum |
| $1.35$ | $13.8$ | minimum |

The second derivative sorts the flat points, but it can't say which minimum is the global one. For that, you still have to compare their values.

## Convex functions

A function is convex if the straight line between any two points on its graph never goes below the graph. A bowl passes this test, wherever you put the two points. A curve with two valleys fails it, because a line from one valley to the other cuts under the hill between them.

![Left: the negative log-likelihood −7 ln p − 3 ln(1 − p), a single valley with its lowest point at p = 0.7, and a straight line between two points on the curve that stays above it. Right: the curve θ⁴ − 4θ² + θ with two valleys, and a straight line from one valley to the other that passes under the hill, with the area where the curve is above the line shaded](./figures/chord.svg "A convex function stays below every straight line between two of its points. The curve with two valleys doesn't.")

For a smooth function, there is a simpler test. A function is convex if $f''(x) \ge 0$ everywhere, so it never bends down. For the negative log-likelihood of 7 cats and 3 dogs, $f(p) = -7 \ln p - 3 \ln(1 - p)$, the derivatives are

$$
f'(p) = -\frac{7}{p} + \frac{3}{1 - p}, \qquad f''(p) = \frac{7}{p^2} + \frac{3}{(1 - p)^2}
$$

Both terms of $f''$ are positive numbers divided by squares, so $f''(p) > 0$ for every $p$ between 0 and 1. The function is convex.

The reason convexity guarantees a global minimum follows from this. If $f'' \ge 0$, the slope never decreases. A slope that only increases can pass through zero only once, going from negative to positive, so the function goes down, flattens out and then goes up, with no second valley anywhere. The one flat point is the bottom of the only valley, so it is the global minimum.

## Second partial derivatives

Most objective functions have several variables, and the first derivatives of such functions are the [partial derivatives](/posts/partial-derivatives-and-the-gradient/). The second derivatives work the same way. Take a partial derivative, and then take a partial derivative of that.

For the bowl $f(x, y) = x^2 + 3y^2$, the partial derivatives are $\frac{\partial f}{\partial x} = 2x$ and $\frac{\partial f}{\partial y} = 6y$. Differentiating each again with respect to the same variable gives

$$
\frac{\partial^2 f}{\partial x^2} = 2, \qquad \frac{\partial^2 f}{\partial y^2} = 6
$$

These are the curvatures along the two axes. The bowl bends 3 times as sharply in the $y$ direction as in the $x$ direction, which is why it is steeper that way.

![The bowl f = x² + 3y² as a 3D surface, with two curves through its lowest point: the cut along the x axis, a wide parabola with second derivative 2, and the cut along the y axis, a narrower parabola with second derivative 6](./figures/axis-curvature.svg "Cutting the bowl along each axis gives an ordinary curve, and the second partial derivative is that curve's curvature.")

With two variables, there is also a new kind of second derivative. Differentiate $\frac{\partial f}{\partial x}$ with respect to $y$ instead, and you get a mixed partial derivative, which says how the slope in the $x$ direction changes as you move in the $y$ direction. For $x^2 + 3y^2$ it is 0, because the $x$-slope $2x$ doesn't depend on $y$ at all. For $f(x, y) = x^2 + xy + y^2$ it is not:

$$
\frac{\partial f}{\partial x} = 2x + y, \qquad \frac{\partial^2 f}{\partial y \, \partial x} = 1
$$

Taking the derivatives in the other order, first $y$ and then $x$, gives the same answer, $\frac{\partial f}{\partial y} = x + 2y$ and then 1. For the smooth functions in this blog, the order never matters.

## The Hessian

The gradient collects all the first partial derivatives into a vector. The Hessian collects all the second partial derivatives into a matrix, one entry for every pair of variables. For $f(x, y) = x^2 + xy + y^2$,

$$
H = \begin{pmatrix} \frac{\partial^2 f}{\partial x^2} & \frac{\partial^2 f}{\partial x \, \partial y} \\[4pt] \frac{\partial^2 f}{\partial y \, \partial x} & \frac{\partial^2 f}{\partial y^2} \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}
$$

The diagonal holds the curvatures along the axes, and the off-diagonal entries are the mixed derivatives. Because the order doesn't matter, the two mixed entries are equal, so the Hessian is always symmetric. With $n$ variables, it is an $n \times n$ matrix.

The Hessian does in several dimensions what $f''$ did in one. The close fit near a point becomes

$$
f(\mathbf{x} + \mathbf{h}) \approx f(\mathbf{x}) + \nabla f \cdot \mathbf{h} + \tfrac{1}{2}\, \mathbf{h} \cdot H \mathbf{h}
$$

At a point where the gradient is zero, the middle term disappears again, and $\tfrac{1}{2}\, \mathbf{h} \cdot H\mathbf{h}$ decides what happens. If it is positive for every step $\mathbf{h}$, every direction goes up and the point is a minimum. But unlike $f'' h^2$, it can be positive in some directions and negative in others, so the question is how to read off its sign from the matrix.

## Curvature in every direction

The answer is the [eigenvectors](/posts/eigenvectors-and-eigenvalues/). The Hessian above is the matrix from the eigenvectors note, with eigenvectors $(1, 1)$ and $(1, -1)$ and eigenvalues 3 and 1. Step along an eigenvector $\mathbf{u}$ of length 1, $\mathbf{h} = t\mathbf{u}$, and $H\mathbf{h} = \lambda t \mathbf{u}$, so

$$
\tfrac{1}{2}\, \mathbf{h} \cdot H\mathbf{h} = \tfrac{1}{2} \lambda t^2
$$

This has exactly the form of the one-dimensional $\tfrac{1}{2} f'' h^2$. So each eigenvalue is the curvature along its eigenvector. Along $(1, 1)$, the function $x^2 + xy + y^2$ bends with curvature 3, and along $(1, -1)$ with curvature 1.

Because the Hessian is symmetric, its eigenvectors are perpendicular, and any step is a mix of them, $\mathbf{h} = a\mathbf{u}_1 + b\mathbf{u}_2$. The two directions don't interfere, and $\mathbf{h} \cdot H\mathbf{h} = \lambda_1 a^2 + \lambda_2 b^2$. So the signs of the eigenvalues decide everything:

- **All eigenvalues positive**: every direction bends up, and the flat point is a minimum, the bottom of a bowl.
- **All eigenvalues negative**: every direction bends down, and it is a maximum.
- **Mixed signs**: some directions bend up and some down, and it is a saddle.

![Two 3D surfaces with curves drawn through the origin along the eigenvector directions (1, 1) and (1, −1). Left: the bowl x² + xy + y², where both curves bend up, with curvatures 3 and 1. Right: the saddle x² + 3xy + y², where the curve along (1, 1) bends up with curvature 5 and the curve along (1, −1) bends down with curvature −1](./figures/bowl-saddle-3d.svg "Along each eigenvector of the Hessian, the surface is an ordinary curve whose curvature is the eigenvalue. In the saddle, one of them bends down.")

![Contour plots of two functions, each with the eigenvectors of its Hessian drawn as arrows from the origin along (1, 1) and (1, −1). Left: x² + xy + y², tilted ellipses around the origin, with eigenvalues 3 and 1. Right: x² + 3xy + y², contours that open away from the origin like a pass, with eigenvalues 5 along (1, 1) and −1 along (1, −1)](./figures/bowl-saddle.svg "The eigenvalues of the Hessian are the curvatures along its eigenvectors. Both positive gives a bowl, and one negative gives a saddle.")

Change the $xy$ term to $3xy$, and the Hessian becomes $\begin{pmatrix} 2 & 3 \\ 3 & 2 \end{pmatrix}$, with the same eigenvectors but eigenvalues 5 and $-1$. The function now bends up along $(1, 1)$ and down along $(1, -1)$, so the origin is a saddle. The [saddle between two valleys](/posts/optimization-problems/#where-the-minimum-can-be), a pass with a bowl on each side, works the same way. Its Hessian has eigenvalues $-3.9$ and $2$, while at the bottoms of the two valleys both eigenvalues are positive.

A function of several variables is convex if its Hessian has no negative eigenvalues anywhere, so it bends up or stays flat in every direction at every point. The argument from one dimension carries over. Any flat point of a convex function is a global minimum.

## Least squares is convex

For the line fit through $(0, 1)$, $(1, 2)$, $(2, 2)$ and $(3, 4)$, the sum of squared misses $f(c, m)$ of [least squares](/posts/least-squares/) has the Hessian

$$
H = \begin{pmatrix} 8 & 12 \\ 12 & 28 \end{pmatrix}
$$

Its eigenvalues are about 33.6 and 2.4, both positive. The entries don't depend on $c$ or $m$, because $f$ is made of squares of linear expressions, so the second derivatives are constants. The function is the same bowl everywhere, and the normal equations give its global minimum.

This holds for every least squares problem. The Hessian of $\|A\mathbf{x} - \mathbf{b}\|^2$ is always $2A^TA$, and for any step $\mathbf{h}$, $\mathbf{h} \cdot 2A^TA\mathbf{h}$ works out to $2\|A\mathbf{h}\|^2$. That is a squared length, which is never negative, so least squares is always convex, whatever the data.

## Why it matters for optimization

For a convex function, a [downhill search](/posts/optimization-problems/) is safe. Start anywhere, keep going downhill, and the flat point where you stop is the global minimum. There is no wrong valley, so the starting point only changes how long the search takes, not where it ends.

Many objective functions are not convex, and for them, a downhill search can end in a local minimum or slow down near a saddle. Even then, convexity is useful locally. Near a minimum where the Hessian has only positive eigenvalues, the function looks like a bowl, so how a search behaves close to the bottom can be understood from the convex case.

## Summary

The second derivative measures how fast the slope changes, so it says which way and how sharply a function bends. At a flat point, bending up means a minimum and bending down a maximum. With several variables, the second partial derivatives fill the Hessian, a symmetric matrix whose eigenvalues are the curvatures along its eigenvectors. All positive gives a bowl, mixed signs a saddle. A convex function never bends down, so every local minimum is the global one, and least squares and the negative log-likelihood are both convex, which is why their single flat point was the answer.
