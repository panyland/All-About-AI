---
title: "Constrained Optimization"
date: 2026-12-03
order: 31
description: ""
tags: []
stage: optimization
draft: false
---

Constrained optimization looks for the minimum of a function when the parameters aren't free to take any value, but have to satisfy a condition. The [optimization problems](/posts/optimization-problems/) so far let $\theta$ go anywhere. Often it can't. Probabilities must add up to 1, and a direction must be a vector of length 1. The condition is called a constraint, and the problem is written as

$$
\min_\theta f(\theta) \quad \text{subject to} \quad g(\theta) = 0
$$

with the constraint written so that it says $g = 0$. For probabilities that add up to 1, $g(p) = p_1 + \dots + p_K - 1$.

## The picture

Take the bowl $f(x, y) = (x - 1.5)^2 + 2(y - 1)^2$, lowest at $(1.5, 1)$, and require the point to stay on the unit circle, $g(x, y) = x^2 + y^2 - 1 = 0$. The bowl's own minimum is off the circle, so the question is which point on the circle is lowest.

Think of the circle as a rail and walk along it on the contour map of $f$. Most of the time, the rail crosses the contour lines, so one way along it goes downhill and the walk can continue. The walk can only stop where the rail doesn't cross a contour line but only touches one. There, moving along the rail either way doesn't change $f$ at first.

Touching has a simple meaning in terms of gradients. The [gradient](/posts/partial-derivatives-and-the-gradient/) of $f$ is perpendicular to the contour line of $f$, and the gradient of $g$ is perpendicular to the circle, which is a contour line of $g$. Where the two curves touch, they have the same direction, so the two gradients lie along the same line:

$$
\nabla f = \lambda \, \nabla g
$$

for some number $\lambda$. The animation shows this in 3D. The red fence lifts the circle up to the bowl, so the rail on the surface shows how $f$ changes along the circle. On the floor, the blue line is the contour of $f$ through the ball, and the arrows show the directions of $\nabla f$ and $\nabla g$.

<figure>
<div class="linear-maps single">
<constraint-plot label="A bowl-shaped surface over a floor with contour lines. A red circle on the floor is lifted by a red fence onto the surface, where it becomes a tilted ring. A ball runs around the ring. On the floor, a blue contour line passes through the ball, and a blue and a red arrow show the directions of the two gradients. Mostly the blue contour line crosses the circle and the arrows point in different directions. The ball stops at the lowest point of the ring, where the blue contour line just touches the circle and the arrows point in opposite directions along one line, and again at the highest point, where they point the same way"></constraint-plot>
</div>
<figcaption>The lowest point of f on the circle. Where the contour line through the ball crosses the circle, the ball can still go lower. At the lowest and highest points, it only touches it, and the gradients of f (blue) and g (red) line up. Drag the figure to turn it.</figcaption>
</figure>

The ball stops twice. At the lowest point on the circle, $(0.75, 0.66)$ with $f = 0.79$, the arrows point in opposite directions. At the highest point, $(-0.46, -0.89)$ with $f = 10.97$, they point the same way. Both are places where the walk along the rail is flat, so both satisfy $\nabla f = \lambda \nabla g$, the same way that a zero derivative finds both minima and maxima. As before, you compare the candidates to see which is which.

## Lagrange multipliers

The number $\lambda$ is called the Lagrange multiplier, and the condition gives a recipe. Solve

$$
\nabla f = \lambda \, \nabla g, \qquad g = 0
$$

together. With $n$ parameters, the first part is $n$ equations, the constraint adds one more, and the unknowns are the $n$ parameters and $\lambda$, so there are as many equations as unknowns.

The same equations come out of a single function, the Lagrangian

$$
L(\theta, \lambda) = f(\theta) - \lambda \, g(\theta)
$$

Setting its partial derivatives with respect to the parameters to zero gives $\nabla f = \lambda \nabla g$, and setting its derivative with respect to $\lambda$ to zero gives back $g = 0$. So the constrained problem becomes an ordinary search for a flat point, of $L$ in place of $f$.

## Shares that add up to 1

[Maximum likelihood](/posts/maximum-likelihood-estimation/) for a yes/no value had one parameter $p$, with $1 - p$ for the other outcome, so the constraint was built in. With more outcomes, it has to be added. Take 100 images from four [sources](/posts/entropy/), phone, AI, scanner and screenshot, with counts 52, 23, 15 and 10. The log-likelihood is $\sum_i k_i \ln p_i$, and the shares must add up to 1. The Lagrangian is

$$
L = \sum_i k_i \ln p_i - \lambda \Big( \sum_i p_i - 1 \Big)
$$

Its partial derivative with respect to $p_i$ is $k_i / p_i - \lambda$, and setting it to zero gives $p_i = k_i / \lambda$. Adding these up, the constraint $\sum p_i = 1$ says $\sum k_i / \lambda = 1$, so $\lambda = 100$, the number of images. The estimates are $p = (0.52, 0.23, 0.15, 0.10)$, the shares in the sample, as expected, but now with a reason behind them.

## What λ means

The multiplier also says how much the constraint costs. If the constraint is loosened a little, from $g = 0$ to $g = \varepsilon$, the best value of $f$ changes by about $\lambda \varepsilon$. At the lowest point on the circle, $\lambda \approx -1.0$. Widening the circle from $x^2 + y^2 = 1$ to $x^2 + y^2 = 1.1$ lets it reach a little closer to the bottom of the bowl, and the lowest value on it drops from 0.79 to 0.70, close to the predicted $-1.0 \cdot 0.1$. A large $\lambda$ means the constraint is holding $f$ back a lot, and a $\lambda$ near 0 means it hardly matters.

## The direction of largest variance

The eigenvectors of the [covariance matrix](/posts/covariance-and-correlation/) point along the directions where the data spreads most and least. Lagrange multipliers show why.

Take a direction $\mathbf{u} = (a, b)$ and project every data point onto it. For the height $X$ and weight $Y$ of a group of women, the projection is $aX + bY$, and its variance is $a^2 \operatorname{Var}(X) + 2ab \operatorname{Cov}(X, Y) + b^2 \operatorname{Var}(Y)$, which is $\mathbf{u} \cdot \Sigma \mathbf{u}$ with the covariance matrix $\Sigma$. The direction of largest spread maximises this. Without a constraint, making $\mathbf{u}$ longer makes the variance as large as you like, so $\mathbf{u}$ must have length 1, $g(\mathbf{u}) = \mathbf{u} \cdot \mathbf{u} - 1 = 0$.

The gradient of $\mathbf{u} \cdot \Sigma \mathbf{u}$ is $2\Sigma\mathbf{u}$, and the gradient of $g$ is $2\mathbf{u}$. So the Lagrange condition is

$$
\Sigma \mathbf{u} = \lambda \, \mathbf{u}
$$

which is exactly the definition of an [eigenvector](/posts/eigenvectors-and-eigenvalues/). The candidates are the eigenvectors of $\Sigma$, and the variance along one of them is $\mathbf{u} \cdot \lambda \mathbf{u} = \lambda$, its eigenvalue. So the largest variance is the largest eigenvalue, along its eigenvector.

For height and weight, $\Sigma$ had variances 49 and 100 and covariance 35. Along the height axis the variance is 49, along the weight axis 100, and along the diagonal $(1, 1)/\sqrt{2}$ it is 109.5. The largest eigenvalue is 117.8, with the eigenvector $(0.45, 0.89)$, and no direction does better. Finding the directions of largest variance this way is called principal component analysis.

## Inequality constraints

Some constraints are inequalities, $g(\theta) \le 0$, such as a parameter that must not be negative. Then there are two cases. If the best point is strictly inside the allowed region, the constraint doesn't matter there, and it is an ordinary minimum with $\nabla f = 0$. If the best point is on the boundary, $g = 0$, it is the case above, with one extra condition. Going downhill must lead out of the allowed region, otherwise the search could go lower without leaving it. So $-\nabla f$ points out of the region and $\nabla f$ points into it, against $\nabla g$, which means $\lambda \le 0$ in $\nabla f = \lambda \nabla g$. So the constraint is either inactive, with $\lambda = 0$, or active and holding $f$ back.

## Summary

A constraint keeps the parameters on a curve or surface $g = 0$, and the best point on it is where the curve touches a contour line of $f$ instead of crossing it. There, the gradients line up, $\nabla f = \lambda \nabla g$, and the Lagrange multiplier $\lambda$ says how much loosening the constraint would change the best value. Applied to shares that add up to 1, the method gives the sample shares as maximum likelihood estimates, and applied to a direction of length 1, it shows that the directions of largest variance are the eigenvectors of the covariance matrix. In all of these notes, the function to minimise was handed over ready-made. [Machine learning](/posts/what-is-machine-learning/) asks where it comes from, and the answer is data.
