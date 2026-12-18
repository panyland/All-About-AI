---
title: "Solving Ax = b"
date: 2026-11-30
order: 5
description: ""
tags: []
stage: foundations
draft: false
---

A matrix $A$ moves vectors. Put in a vector $\mathbf{x}$, and $A$ moves it to a new vector $A\mathbf{x}$. The equation $A\mathbf{x} = \mathbf{b}$ asks the opposite question. The result $\mathbf{b}$ is known, and the task is to find the vector $\mathbf{x}$ that $A$ moved there.

Take the [matrix](/posts/matrices/) below, which moves $(1, 2)$ to $(0, 3)$. Asked backwards, the question is which $\mathbf{x}$ lands on $(0, 3)$:

$$
\begin{pmatrix} 2 & -1 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} x_1 \\ x_2 \end{pmatrix} = \begin{pmatrix} 0 \\ 3 \end{pmatrix}
$$

Written out row by row, this is an ordinary pair of equations, $2x_1 - x_2 = 0$ and $x_1 + x_2 = 3$. That is why $A\mathbf{x} = \mathbf{b}$ is called a system of linear equations, since each row of the matrix gives one equation, and each component of $\mathbf{x}$ is one unknown. In practice computers solve these systems, so the interesting part is not the method but what kind of answer to expect. The answer is always exactly one solution, no solution, or infinitely many. Which one it is depends on what the transformation does to the plane.

## When the transformation can be undone

The matrix above turns the grid into slanted boxes, but the boxes still cover the whole plane. Every point is reached, and each one by exactly one vector. So every $\mathbf{b}$ has exactly one solution, and here it is $\mathbf{x} = (1, 2)$.

Finding it means undoing the move. The transformation that undoes $A$ is called the inverse of $A$ and written $A^{-1}$. Applying $A$ and then $A^{-1}$ brings every vector back to where it started, so $A^{-1}A = I$, the identity matrix. Multiplying both sides of $A\mathbf{x} = \mathbf{b}$ by $A^{-1}$ gives the solution directly:

$$
\mathbf{x} = A^{-1} \mathbf{b}
$$

For this matrix, the inverse and the solution are

$$
A^{-1} = \frac{1}{3} \begin{pmatrix} 1 & 1 \\ -1 & 2 \end{pmatrix}, \qquad A^{-1} \begin{pmatrix} 0 \\ 3 \end{pmatrix} = \frac{1}{3} \begin{pmatrix} 3 \\ 6 \end{pmatrix} = \begin{pmatrix} 1 \\ 2 \end{pmatrix}
$$

<figure>
<div class="linear-maps">
<linear-map matrix="2,-1,1,1" vectors="1,2,x" coords view="-2.6,3.4,-0.6,3.6" label="A moving x = (1, 2) to b = (0, 3), and the inverse moving it back"></linear-map>
</div>
<figcaption>A moves x = (1, 2) to b = (0, 3). Moving back is the inverse, A⁻¹.</figcaption>
</figure>

Most of the main kinds of [linear transformation](/posts/linear-transformations/) can be undone like this, and their inverses are easy to guess. A rotation by $\theta$ is undone by rotating back by $-\theta$. Scaling an axis by 2 is undone by scaling it by $\tfrac{1}{2}$. A shear that tilts $(0, 1)$ to $(k, 1)$ is undone by the shear that tilts it to $(-k, 1)$. A reflection is undone by doing it again.

## When the plane gets squashed

A projection is different. The [projection](/posts/linear-transformations/) onto the line through $(2, 1)$ has the matrix

$$
P = \frac{1}{5} \begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}
$$

It flattens the whole plane onto one line, so every $P\mathbf{x}$ lands somewhere on that line. This splits $P\mathbf{x} = \mathbf{b}$ into two cases.

If $\mathbf{b}$ is not on the line, for example $(-1, 2)$, nothing lands there, so there is no solution. If $\mathbf{b}$ is on the line, for example $(2, 1)$, then far too many vectors land there. Both $(1, 3)$ and $(3, -1)$ [go to $(2, 1)$](/posts/linear-transformations/), and so does every other point on the line through those two. So there are infinitely many solutions.

<figure>
<div class="linear-maps single">
<linear-map matrix="0.8,0.4,0.4,0.2" lines="2,1" points="2,1; 3,-1; 2.5,0; 1.5,2; 1,3" marks="-1,2,never reached" no-basis view="-2.3,4.2,-1.8,3.6" label="The plane squashing onto the line through (2, 1). A whole line of points lands on (2, 1), and the point (−1, 2) off the line is never reached"></linear-map>
</div>
<figcaption>As the plane is squashed onto the line, a whole line of points lands on (2, 1), and a point off the line, like (−1, 2), is never reached.</figcaption>
</figure>

The [column view](/posts/matrices/) shows why. $P\mathbf{x}$ is always a combination of the columns of $P$, and here both columns, $(\tfrac{4}{5}, \tfrac{2}{5})$ and $(\tfrac{2}{5}, \tfrac{1}{5})$, point along the same line. Scaling and adding two vectors on one line never leaves that line. So $A\mathbf{x} = \mathbf{b}$ has a solution exactly when $\mathbf{b}$ can be built from the columns of $A$. And a squashed plane can't be undone, so $P$ has no inverse, because there is no way to tell which of the many vectors a point came from.

## The determinant

One number tells the two cases apart, and it is called the determinant. It measures how much a transformation scales areas. The unit square, with sides $(1, 0)$ and $(0, 1)$, has area 1, and the matrix moves its sides to the two columns. The area of the shape the columns span is the size of the determinant. For a $2 \times 2$ matrix it is

$$
\det \begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc
$$

For the matrix $A$ above, $\det A = 2 \cdot 1 - (-1) \cdot 1 = 3$, so $A$ makes every area three times bigger. That is also where the $\tfrac{1}{3}$ in its inverse comes from, since undoing $A$ has to shrink areas back. A rotation, a shear and a reflection keep areas the same, and a projection flattens the square into a line segment with no area at all, so $\det P = \tfrac{1}{25}(4 \cdot 1 - 2 \cdot 2) = 0$.

<figure>
<div class="linear-maps">
<linear-map heading="A" matrix="2,-1,1,1" square area view="-1.4,2.4,-0.6,2.4" label="A turning the unit square into a parallelogram of area 3"></linear-map>
<linear-map heading="rotation" angle="30" square area view="-1.4,2.4,-0.6,2.4" label="A rotation by 30° keeping the area at 1"></linear-map>
<linear-map heading="projection P" matrix="0.8,0.4,0.4,0.2" square area view="-1.4,2.4,-0.6,2.4" label="The projection P flattening the square into a line segment of area 0"></linear-map>
</div>
<figcaption>The determinant is how much a matrix scales areas. When it is 0, the plane has been squashed flat.</figcaption>
</figure>

A determinant of 0 means the plane has been squashed flat, and any other value means it hasn't. So for a square matrix:

- $\det A \neq 0$: the transformation can be undone, and $A\mathbf{x} = \mathbf{b}$ has exactly one solution for every $\mathbf{b}$.
- $\det A = 0$: the transformation squashes, and $A\mathbf{x} = \mathbf{b}$ has either no solution or infinitely many, depending on $\mathbf{b}$.

The sign of the determinant has a meaning too. A negative determinant means the transformation flips the plane over, like a reflection, which has determinant $-1$. In 3D, the determinant measures how a matrix scales volumes in the same way, and the same rule holds.

## Matrices that aren't square

The same picture works for matrices that aren't square, with different spaces on each side. A $3 \times 2$ matrix has more equations than unknowns. It takes 2D vectors to 3D, and its two columns can only build a flat plane inside 3D space. Most points of 3D space are off that plane, so for most $\mathbf{b}$ there is no solution.

A $2 \times 3$ matrix is the other way round, with fewer equations than unknowns. It takes 3D vectors to 2D, so it has to squash a whole dimension away, and each reachable $\mathbf{b}$ is hit by at least a whole line of vectors. When there is a solution, there are infinitely many.

The first case is the common one with data. Each measurement gives one equation, and there are usually far more measurements than unknowns, so an exact solution almost never exists.

## Summary

The equation $A\mathbf{x} = \mathbf{b}$ asks which vector $\mathbf{x}$ the matrix $A$ moves to $\mathbf{b}$, and it has exactly one solution, no solution or infinitely many. When the transformation can be undone, the solution is $\mathbf{x} = A^{-1}\mathbf{b}$, where $A^{-1}$ is the inverse of $A$. When the transformation squashes the plane onto a line, there is no inverse, and $\mathbf{b}$ has no solution if it is off the line and infinitely many if it is on it. The determinant is how much a matrix scales areas, and it is 0 exactly when the matrix squashes. A matrix with more rows than columns has more equations than unknowns, and for most $\mathbf{b}$ it has no solution.
