---
title: "Least Squares"
date: 2026-11-30
order: 6
description: ""
tags: []
stage: foundations
draft: false
---

With data, a system [$A\mathbf{x} = \mathbf{b}$](/posts/solving-ax-b/) usually has more equations than unknowns, and almost never an exact solution. Least squares is the answer to that situation. If no $\mathbf{x}$ makes $A\mathbf{x}$ equal to $\mathbf{b}$, take the $\mathbf{x}$ that makes $A\mathbf{x}$ as close to $\mathbf{b}$ as possible.

Take four data points, $(0, 1)$, $(1, 2)$, $(2, 2)$ and $(3, 4)$, and look for a straight line $y = c + m t$ through them. The line has two unknowns, the intercept $c$ and the slope $m$, and each point gives one equation. For the point $(2, 2)$, for example, the line should give $c + 2m = 2$. All four equations together form a system $A\mathbf{x} = \mathbf{b}$:

$$
\begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 1 & 2 \\ 1 & 3 \end{pmatrix} \begin{pmatrix} c \\ m \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \\ 2 \\ 4 \end{pmatrix}
$$

Each row of $A$ is one point, with a 1 for the intercept and the point's $t$ for the slope, and $\mathbf{b}$ holds the four $y$ values. The points don't lie on one line, so this system has no solution. Any line misses at least some of the points.

## What closest means

For any choice of $\mathbf{x}$, the vector $A\mathbf{x}$ holds the four $y$ values the line gives, and $A\mathbf{x} - \mathbf{b}$ holds the four misses, one per point. The best line makes this error vector as short as possible. Its [length](/posts/vectors/) is the square root of a sum of squares, and squaring it gets rid of the square root without changing which line is best:

$$
\|A\mathbf{x} - \mathbf{b}\|^2 = (c - 1)^2 + (c + m - 2)^2 + (c + 2m - 2)^2 + (c + 3m - 4)^2
$$

So the goal is to make the sum of the squared misses as small as possible, which is where the name least squares comes from. The best $\mathbf{x}$ is written $\hat{\mathbf{x}}$ (read "x hat"). For these four points it turns out to be $c = 0.9$ and $m = 0.9$.

![Four data points with the line y = 0.9 + 0.9t running between them, and a dashed vertical segment from each point to the line showing its miss](./figures/line-fit.svg "The best line, and how much it misses each point. Least squares makes the sum of the squared misses as small as possible.")

## The geometric view

How can the best $\mathbf{x}$ be found without trying every line? The answer is easier to see in the space where $\mathbf{b}$ lives.

$\mathbf{b}$ has four components, so it is a point in 4D. $A\mathbf{x}$ is a point in the same space, but it can't reach every point. By the [column view](/posts/matrices/), $A\mathbf{x}$ is always a combination of the two columns of $A$, and all such combinations form a flat plane through the origin. Changing $c$ and $m$ moves $A\mathbf{x}$ around on that plane, but never off it. $\mathbf{b}$ is off the plane, which is exactly why there is no exact solution.

The question then becomes which point on the plane is closest to $\mathbf{b}$. The answer is the [projection](/posts/the-dot-product/#projection), now onto a plane and not a line. Drop $\mathbf{b}$ straight down onto the plane, and the point where it lands is $A\hat{\mathbf{x}}$. Any other point on the plane is further away, because going sideways from the foot of a right angle only adds distance, as in Pythagoras.

![A shaded plane of every possible Ax, the vector b pointing up out of the plane, and its projection Ax-hat on the plane. A dashed error line drops from b to Ax-hat at a right angle](./figures/projection-plane.svg "Ax can only reach the plane built from the columns of A. The closest point to b is its projection onto that plane, and the error is perpendicular to the plane.")

The figure is drawn in 3D, because 4D can't be drawn. Nothing in the argument depends on the number of dimensions, though. With 1000 data points, $\mathbf{b}$ is a point in 1000-dimensional space, and the two columns of $A$ still build a flat plane inside it. With more unknowns, for example a curve with 5 numbers to choose, the columns build a 5-dimensional flat space instead of a plane. In every case, the best answer is the projection of $\mathbf{b}$ onto the flat space the columns can reach, and the error points straight away from it.

## The normal equations

The right angle is what pins down $\hat{\mathbf{x}}$. The error $\mathbf{b} - A\hat{\mathbf{x}}$ is perpendicular to the plane, so it is perpendicular to both columns of $A$, and perpendicular means the [dot product is zero](/posts/the-dot-product/). That gives one equation per column.

These equations are usually written with the transpose of $A$, written $A^T$, which is $A$ with its rows and columns swapped. The rows of $A^T$ are the columns of $A$, so $A^T$ times a vector takes the dot product of every column of $A$ with that vector. Setting all of them to zero, and moving terms around, gives the normal equations:

$$
A^T A \, \hat{\mathbf{x}} = A^T \mathbf{b}
$$

The word normal is an old name for perpendicular. The same result also comes out of [minimising the sum of squares](/posts/optimization-problems/) directly with calculus. The geometric picture is the part worth remembering. Solving these equations is a job for a computer, and for the four points it gives $c = 0.9$ and $m = 0.9$, the line in the figure.

The right angle is easy to check. The line gives $0.9$, $1.8$, $2.7$ and $3.6$ at the four points, so the error vector is $\mathbf{b} - A\hat{\mathbf{x}} = (0.1, 0.2, -0.7, 0.4)$. Its dot product with the first column $(1, 1, 1, 1)$ is $0.1 + 0.2 - 0.7 + 0.4 = 0$, and with the second column $(0, 1, 2, 3)$ it is $0 + 0.2 - 1.4 + 1.2 = 0$. The error is perpendicular to both columns, so no other line can do better.

Least squares turns a system with no solution into the closest one that does have a solution. Move $\mathbf{b}$ onto the space that $A$ can reach, by the shortest possible path, and solve there.
