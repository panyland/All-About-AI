---
title: "Eigenvectors and Eigenvalues"
date: 2026-11-30
order: 7
description: ""
tags: []
stage: foundations
draft: false
---

An eigenvector of a matrix is a direction that the matrix doesn't turn. A matrix [moves vectors around](/posts/linear-transformations/), and most vectors end up pointing in a new direction. But some special vectors stay on their own line, and the matrix only stretches, shrinks or flips them. Those are the eigenvectors, and the number they get multiplied by is the eigenvalue. ("Eigen" is German for "own", as in the matrix's own directions.)

In symbols, a non-zero vector $\mathbf{v}$ is an eigenvector of $A$, with eigenvalue $\lambda$ (the Greek letter lambda), when

$$
A\mathbf{v} = \lambda \mathbf{v}
$$

The left side is the transformation, and the right side is scaling. So for an eigenvector, applying the matrix does nothing more than multiplying by a number.

Take

$$
A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}
$$

It moves $(1, 0)$ to $(2, 1)$, which points in a new direction. But $(1, 1)$ goes to $(3, 3)$, the same direction three times longer, so $(1, 1)$ is an eigenvector with eigenvalue 3. And $(1, -1)$ goes to $(2 - 1, \, 1 - 2) = (1, -1)$, unchanged, so it is an eigenvector with eigenvalue 1. Any multiple of an eigenvector is an eigenvector too, like $(2, 2)$ or $(-1, -1)$, so it's the whole line that matters, not one particular arrow.

<figure>
<div class="linear-maps single">
<linear-map matrix="2,1,1,2" lines="1,1; 1,-1" vectors="1,1,,blue; 1,-1,,green; 1,0,,red" no-basis coords view="-1.2,3.8,-1.8,3.6" label="A applied to three vectors: (1, 0) turns to (2, 1), (1, 1) stretches to (3, 3) along its line, and (1, −1) stays put"></linear-map>
</div>
<figcaption>Most vectors are turned, like (1, 0). Along the two highlighted lines, A only stretches. Those are its eigenvectors.</figcaption>
</figure>

## The examples we already know

The main kinds of [linear transformation](/posts/linear-transformations/) show the different things that can happen. In each case, the eigenvectors can be found by thinking about what the transformation does.

- **Scaling** with a diagonal matrix stretches the $x$ axis by $a$ and the $y$ axis by $b$. The axes don't turn, so $(1, 0)$ and $(0, 1)$ are eigenvectors, with eigenvalues $a$ and $b$.
- **Reflection** across the line $y = x$ leaves the vectors on that line alone, so $(1, 1)$ has eigenvalue 1. The vectors perpendicular to the line, like $(1, -1)$, flip to point the opposite way and stay on their line, so they have eigenvalue $-1$.
- **Projection** onto the line through $(2, 1)$ leaves the vectors on the line alone, eigenvalue 1. The perpendicular vectors, like $(-1, 2)$, are squashed all the way to zero, eigenvalue 0.
- **Shear** keeps $(1, 0)$ where it is, so the $x$ axis has eigenvalue 1. Every other direction gets tilted, so that is the only eigenvector direction.
- **Rotation** by 90° turns every vector, so it has no eigenvectors at all.

<figure>
<div class="linear-maps">
<linear-map heading="reflection" matrix="0,1,1,0" lines="1,1; 1,-1" vectors="0.71,0.71,,blue; 0.71,-0.71,,blue; 1,0,,red" no-basis view="-1.4,1.6,-1.4,1.6" label="Reflection across y = x: vectors on y = x stay, vectors on y = −x flip, and (1, 0) turns to (0, 1)"></linear-map>
<linear-map heading="projection" matrix="0.8,0.4,0.4,0.2" lines="2,1; -1,2" vectors="0.89,0.45,,blue; -0.45,0.89,,blue; 0,1,,red" no-basis view="-1.4,1.6,-1.4,1.6" label="Projection onto the line through (2, 1): vectors on the line stay, the perpendicular vector shrinks to zero, and (0, 1) turns onto the line"></linear-map>
<linear-map heading="shear" matrix="1,1,0,1" lines="1,0" vectors="1,0,,blue; 0,1,,red" no-basis view="-1.4,1.6,-1.4,1.6" label="Shear: (1, 0) stays on the x axis, and (0, 1) tilts to (1, 1)"></linear-map>
<linear-map heading="rotation" angle="90" vectors="1,0,,red; 0.6,0.8,,red" no-basis view="-1.4,1.6,-1.4,1.6" label="Rotation by 90°: every vector turns, so no line is highlighted"></linear-map>
</div>
<figcaption>Eigenvector lines are highlighted. Blue arrows stay on their line after the transformation, red ones are turned.</figcaption>
</figure>

The projection connects to [matrices that can't be undone](/posts/solving-ax-b/). An eigenvalue of 0 means some non-zero vector is squashed to zero, so the matrix squashes the plane, its determinant is 0, and it can't be undone. A rotation shows that eigenvectors aren't guaranteed. With ordinary real numbers there are none, and the only way to get eigenvalues for it is with complex numbers, which aren't needed here.

## A matrix in its own directions

Eigenvectors make a matrix simple to describe. Along its eigenvector directions, $A$ only stretches, and every other vector can be built from those directions. For the matrix $A$ above, the vector $(1, 0)$ is half of $(1, 1)$ plus half of $(1, -1)$:

$$
(1, 0) = \tfrac{1}{2}(1, 1) + \tfrac{1}{2}(1, -1)
$$

Because $A$ is linear, it acts on each part separately. The $(1, 1)$ part is stretched by 3 and the $(1, -1)$ part by 1:

$$
A(1, 0) = 3 \cdot \tfrac{1}{2}(1, 1) + 1 \cdot \tfrac{1}{2}(1, -1) = (2, 1)
$$

That is the same answer as multiplying by $A$ directly. In its own directions, a matrix is a stretch. It looks complicated in the $x$ and $y$ directions only because those are not the directions it naturally works in.

The eigenvectors of $A$ are also perpendicular to each other. This is no accident. $A$ is symmetric, meaning $a_{ij} = a_{ji}$, so it reads the same across its diagonal, and every symmetric matrix has a full set of eigenvectors that are all perpendicular to each other.

## Applying a matrix many times

Eigenvectors also show what happens when the same matrix is applied again and again. Start from $(1, 0)$ and multiply by $A$ repeatedly:

$$
(1, 0) \to (2, 1) \to (5, 4) \to (14, 13) \to (41, 40)
$$

The vectors grow, and their direction swings closer and closer to $(1, 1)$. Split into eigenvector parts, the reason is clear. Each step multiplies the $(1, 1)$ part by 3 and the $(1, -1)$ part by 1, so after $k$ steps

$$
A^k (1, 0) = 3^k \cdot \tfrac{1}{2}(1, 1) + 1^k \cdot \tfrac{1}{2}(1, -1)
$$

After 10 steps, the first part has been multiplied by $3^{10} = 59\,049$ and the second by 1, so the second part hardly matters anymore. The eigenvector with the biggest eigenvalue takes over.

<figure>
<div class="linear-maps single">
<linear-map steps="2,1,1,2; 2,1,1,2; 2,1,1,2; 2,1,1,2" lines="1,1" vectors="1,0,x,red" coords normalize="3" no-grid no-basis view="-0.5,4.6,-0.5,3.4" label="x = (1, 0) multiplied by A four times, going to (2, 1), (5, 4), (14, 13) and (41, 40), its direction swinging towards (1, 1)"></linear-map>
</div>
<figcaption>Each step multiplies by A. The arrow is always drawn with the same length, so only its direction shows, and it swings towards the eigenvector (1, 1).</figcaption>
</figure>

The size of the eigenvalues tells the rest of the story. An eigenvalue above 1 makes its part grow with every step, one between 0 and 1 makes it shrink towards zero, and exactly 1 keeps it as it is.

## Finding eigenvalues

The equation $A\mathbf{v} = \lambda \mathbf{v}$ can be rewritten as $(A - \lambda I)\mathbf{v} = \mathbf{0}$. A non-zero $\mathbf{v}$ goes to zero, so the matrix $A - \lambda I$ must squash the plane, which means [its determinant is zero](/posts/solving-ax-b/):

$$
\det(A - \lambda I) = 0
$$

For the matrix $A$ above, this is $(2 - \lambda)^2 - 1 = 0$, which gives $\lambda = 3$ and $\lambda = 1$, the same two eigenvalues as before. For larger matrices, computers find the eigenvalues, so this is only to show where they come from.

None of this depends on the plane. A $3 \times 3$ matrix can have up to three eigenvector directions, and an $n \times n$ matrix up to $n$. A $1000 \times 1000$ matrix can't be drawn, but it still stretches some directions without turning them, and repeated multiplication still swings vectors towards the direction with the biggest eigenvalue.

## Summary

An eigenvector of a matrix is a non-zero vector that the matrix keeps on its own line, and its eigenvalue is the number it gets multiplied by, so $A\mathbf{v} = \lambda \mathbf{v}$. A matrix can have several eigenvector directions, only one or none, and an eigenvalue of 0 means the matrix squashes and can't be undone. Any vector built from eigenvectors is transformed by stretching each part by its own eigenvalue. When the matrix is applied many times, the part with the biggest eigenvalue takes over. The eigenvalues are the numbers $\lambda$ for which $\det(A - \lambda I) = 0$.
