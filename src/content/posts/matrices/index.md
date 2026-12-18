---
title: "Matrices"
date: 2026-11-30
order: 3
description: ""
tags: []
stage: foundations
draft: false
---

A matrix is a rectangular grid of numbers, arranged in rows and columns. A matrix with $m$ rows and $n$ columns is called an $m \times n$ matrix (read "m by n"), and the number of rows always comes first. For example, this is a $3 \times 2$ matrix:

$$
A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \\ 3 & -1 \end{pmatrix}
$$

Matrices are written with capital letters, and the number in row $i$ and column $j$ is written $a_{ij}$. In the matrix above, $a_{12} = 2$ and $a_{31} = 3$. A matrix with as many rows as columns is called square.

Each row of a matrix is a vector, and so is each column. The matrix $A$ has three rows with 2 components each, and two columns with 3 components each. A table of data is a matrix too. The [table of houses](/posts/vectors/) that lists the size, rooms and age of five houses has 5 rows, one per house, and 3 columns, one per feature, so it is a $5 \times 3$ matrix.

## Matrix times vector

The most important operation with matrices is multiplying a matrix by a vector. Each component of the result is the [dot product](/posts/the-dot-product/) of one row of the matrix with the vector:

$$
\begin{pmatrix} 1 & 2 \\ 0 & 1 \\ 3 & -1 \end{pmatrix} \begin{pmatrix} 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 1 \cdot 2 + 2 \cdot 1 \\ 0 \cdot 2 + 1 \cdot 1 \\ 3 \cdot 2 + (-1) \cdot 1 \end{pmatrix} = \begin{pmatrix} 4 \\ 1 \\ 5 \end{pmatrix}
$$

A dot product needs two vectors of the same length, so the vector must have as many components as the matrix has columns. The result gets one component per row. So an $m \times n$ matrix takes a vector with $n$ components and returns a vector with $m$ components, and the $3 \times 2$ matrix above turns 2D vectors into 3D vectors.

The rows also connect to [projection](/posts/the-dot-product/#projection). If every row is a unit vector, each component of the result is the length of the shadow of the vector along one row. A matrix like that measures the vector along several directions at once, and returns one number per direction.

The same product can be read by columns instead of rows. Multiplying $A$ by $(2, 1)$ is the same as taking 2 times the first column and adding 1 times the second column:

$$
2 \begin{pmatrix} 1 \\ 0 \\ 3 \end{pmatrix} + 1 \begin{pmatrix} 2 \\ 1 \\ -1 \end{pmatrix} = \begin{pmatrix} 4 \\ 1 \\ 5 \end{pmatrix}
$$

This works for any matrix, and the components of the vector tell how much of each column to take. A sum of scaled vectors like this is called a linear combination, and it only uses the two [vector operations](/posts/vectors/), scaling and adding. Both readings give the same numbers. The row view is how the product is usually calculated, and the column view is what makes the geometry easy to see.

## The geometric view

A $2 \times 2$ matrix takes a 2D vector and returns a 2D vector, so it can be drawn as moving the arrows of the plane. Take

$$
A = \begin{pmatrix} 2 & -1 \\ 1 & 1 \end{pmatrix}
$$

By the column view, multiplying $A$ by $(1, 0)$ takes 1 times the first column and none of the second, so the result is the first column, $(2, 1)$. In the same way, $(0, 1)$ goes to the second column, $(-1, 1)$. So the columns of a matrix show where the two axis directions land.

Every other vector follows from these two. The vector $\mathbf{x} = (1, 2)$ is 1 step along $(1, 0)$ and 2 steps along $(0, 1)$, so after the move it is 1 step along $(2, 1)$ and 2 steps along $(-1, 1)$. That gives $A\mathbf{x} = (2, 1) + 2 \cdot (-1, 1) = (0, 3)$. The whole grid moves the same way. The grid lines stay straight, parallel and evenly spaced, but the squares become slanted boxes.

<figure>
<div class="linear-maps single">
<linear-map matrix="2,-1,1,1" view="-2.6,3.4,-0.6,3.6" vectors="1,2,x" coords label="The plane morphing under A: (1, 0) moves to (2, 1), (0, 1) to (−1, 1), and x = (1, 2) to (0, 3), with the grid lines moving along"></linear-map>
</div>
<figcaption>The columns of A are where (1, 0) and (0, 1) land. Every other vector, like x, moves along with them.</figcaption>
</figure>

This makes it easy to read a matrix at a glance. Look at the two columns, picture the two axis arrows moving there, and the rest of the plane follows. Four examples:

$$
\begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix} \qquad
\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} \qquad
\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} \qquad
\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}
$$

The first stretches the plane to twice its width along $x$ and leaves $y$ as it is. The second rotates every vector by 90° counterclockwise, because $(1, 0)$ goes to $(0, 1)$ and $(0, 1)$ goes to $(-1, 0)$. The third flips the plane upside down across the $x$ axis. The fourth is a shear, where $(1, 0)$ stays where it is but $(0, 1)$ tilts to $(1, 1)$, so the square leans to the right.

<figure>
<div class="linear-maps">
<linear-map heading="stretch" matrix="2,0,0,1" view="-1.6,2.4,-1.6,2.4" square label="The unit square stretching to width 2"></linear-map>
<linear-map heading="rotation by 90°" matrix="0,-1,1,0" angle="90" view="-1.6,2.4,-1.6,2.4" square label="The unit square rotating 90° counterclockwise"></linear-map>
<linear-map heading="flip" matrix="1,0,0,-1" view="-1.6,2.4,-1.6,2.4" square label="The unit square flipping below the x axis"></linear-map>
<linear-map heading="shear" matrix="1,1,0,1" view="-1.6,2.4,-1.6,2.4" square label="The unit square shearing into a parallelogram leaning right"></linear-map>
</div>
<figcaption>Stretch, rotation, flip and shear. The arrows are the columns of each matrix: where (1, 0) and (0, 1) land.</figcaption>
</figure>

The matrix with columns $(1, 0)$ and $(0, 1)$ moves nothing, so every vector stays where it is. It is called the identity matrix and written $I$:

$$
I = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}
$$

The same idea holds in any dimension. An $n \times n$ matrix has $n$ columns, and each column tells where one of the $n$ axis directions lands. In 3D that can still be pictured, and beyond that the column view still works even though nobody can draw it.

## Summary

A matrix is a rectangular grid of numbers, and an $m \times n$ matrix has $m$ rows and $n$ columns. Multiplying it by a vector with $n$ components gives a vector with $m$ components. Each component of the result is the dot product of one row with the vector, and the whole result is also a linear combination of the columns, with the components of the vector as the amounts. The columns of a matrix are where the axis directions land, and every other vector moves along with them. The identity matrix $I$ leaves every vector where it is.
