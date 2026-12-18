---
title: "Linear Transformations"
date: 2026-11-30
order: 4
description: ""
tags: []
stage: foundations
draft: false
---

A transformation is a rule $T$ that takes a vector and returns another vector. Multiplying by a [matrix](/posts/matrices/) is one. A $2 \times 2$ matrix stretches, rotates, flips or shears the plane, and every arrow moves to a new place.

All of those moves have something in common. The origin stays where it is, and the grid lines stay straight, parallel and evenly spaced, even when the squares become slanted boxes. Transformations like this are called linear. Not every transformation is linear, as the figure below shows.

<figure>
<div class="linear-maps">
<linear-map heading="linear" matrix="1,0.5,0.3,1" view="-2.5,2.5,-2.5,2.5" origin label="A linear map: the grid slants but stays straight, parallel and evenly spaced, and the origin stays put"></linear-map>
<linear-map heading="shift: not linear" shift="1,0.5" view="-2.5,2.5,-2.5,2.5" origin label="A shift: the grid moves as a whole and the origin moves to (1, 0.5)"></linear-map>
<linear-map heading="bend: not linear" bend="0.25" view="-2.5,2.5,-2.5,2.5" origin label="A bend: the horizontal grid lines curve into parabolas"></linear-map>
</div>
<figcaption>A linear transformation keeps the origin fixed and the grid lines straight, parallel and evenly spaced. A shift moves the origin, and a bend curves the lines.</figcaption>
</figure>

In mathematical terms, a transformation is linear when it keeps the two basic [vector operations](/posts/vectors/), adding and scaling, intact. For any vectors $\mathbf{u}$, $\mathbf{v}$ and any number $c$:

$$
\begin{aligned}
T(\mathbf{u} + \mathbf{v}) &= T(\mathbf{u}) + T(\mathbf{v}) \\
T(c \, \mathbf{v}) &= c \, T(\mathbf{v})
\end{aligned}
$$

It doesn't matter whether you add (or scale) the vectors first and then transform, or transform first and then add (or scale). The result is the same.

The two other transformations in the figure break these rules. The shift adds the same vector to every vector, $T(\mathbf{x}) = \mathbf{x} + (1, 0.5)$. With $c = 0$, the second rule gives $T(\mathbf{0}) = 0 \cdot T(\mathbf{0}) = \mathbf{0}$, so a linear transformation can't move the origin, but the shift moves it to $(1, 0.5)$. The bend is the rule $T(x, y) = (x, \, y + x^2/4)$, and it breaks the second rule. Doubling $(1, 0)$ first and then bending gives $T(2, 0) = (2, 1)$, but bending first and then doubling gives $2 \cdot T(1, 0) = (2, 0.5)$.

Multiplying by a matrix is always linear. Each component of $A\mathbf{x}$ is the dot product of a row with $\mathbf{x}$, and a dot product splits over a sum and pulls out a number, since $\mathbf{r} \cdot (\mathbf{u} + \mathbf{v}) = \mathbf{r} \cdot \mathbf{u} + \mathbf{r} \cdot \mathbf{v}$ and $\mathbf{r} \cdot (c\mathbf{v}) = c \, (\mathbf{r} \cdot \mathbf{v})$. So $A(\mathbf{u} + \mathbf{v}) = A\mathbf{u} + A\mathbf{v}$ and $A(c\mathbf{v}) = c \, A\mathbf{v}$.

The other direction holds too, and every linear transformation is a matrix. In 2D, any vector can be written as $\mathbf{x} = x_1 (1, 0) + x_2 (0, 1)$. Apply the two rules, and

$$
T(\mathbf{x}) = x_1 \, T(1, 0) + x_2 \, T(0, 1)
$$

This is exactly the [column view](/posts/matrices/) of a matrix, with $T(1, 0)$ and $T(0, 1)$ as the columns of a matrix multiplied by $\mathbf{x}$. So a linear transformation is completely fixed by where it sends the axis directions, and the matrix is those landing points written as columns. The same holds in any dimension, with one column per axis.

## The main kinds

A stretch, a 90° rotation, a flip and a shear can each be [written as a matrix](/posts/matrices/). Each of them is one member of a larger family, and each matrix can be built the same way. Decide where $(1, 0)$ and $(0, 1)$ should land, and write those as columns.

**Scaling.** A matrix with numbers only on the diagonal (from the top left to the bottom right) is called a diagonal matrix. It scales each axis separately:

$$
\begin{pmatrix} a & 0 \\ 0 & b \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} a x \\ b y \end{pmatrix}
$$

With $a = b$, the whole plane is scaled evenly, and the identity matrix is the case $a = b = 1$. A negative number also flips that axis.

**Rotation.** To rotate by an angle $\theta$ counterclockwise, $(1, 0)$ must land on the point at angle $\theta$ on the unit circle, $(\cos \theta, \sin \theta)$. The vector $(0, 1)$ is 90° further along, at $(-\sin \theta, \cos \theta)$. Written as columns:

$$
R_\theta = \begin{pmatrix} \cos \theta & -\sin \theta \\ \sin \theta & \cos \theta \end{pmatrix}
$$

With $\theta = 90°$, $\cos \theta = 0$ and $\sin \theta = 1$, which gives the matrix of the [90° rotation](/posts/matrices/). A rotation keeps every length and every angle, so the dot product of two vectors is the same before and after.

**Reflection.** A reflection flips the plane across a line through the origin. Across the $x$ axis, $(0, 1)$ goes to $(0, -1)$. Across the diagonal line $y = x$, the two axis directions swap places, so the matrix swaps the components of every vector:

$$
\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} y \\ x \end{pmatrix}
$$

**Shear.** A shear keeps one axis direction fixed and tilts the other. With $(1, 0)$ fixed and $(0, 1)$ moved to $(k, 1)$, every point slides sideways by $k$ times its height, so points higher up move further.

**Projection.** A projection drops every vector onto a line, like the shadow in the [projection](/posts/the-dot-product/#projection) of one vector onto another. For a line along the unit vector $\mathbf{u}$, the shadow of $\mathbf{x}$ has length $\mathbf{u} \cdot \mathbf{x}$ and points along $\mathbf{u}$, so the projection is $P(\mathbf{x}) = (\mathbf{u} \cdot \mathbf{x}) \, \mathbf{u}$. This is linear, so it has a matrix. For the line through $(2, 1)$, $\mathbf{u} = (2, 1)/\sqrt{5}$, and the axis directions land at $\tfrac{2}{5}(2, 1)$ and $\tfrac{1}{5}(2, 1)$:

$$
P = \frac{1}{5} \begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}
$$

The [shadow of $(1, 3)$ on the line of $(4, 2)$](/posts/the-dot-product/), which is this same line, ends at $(2, 1)$, and the matrix gives the same point, $P(1, 3) = \tfrac{1}{5}(4 + 6, \, 2 + 3) = (2, 1)$.

<figure>
<div class="linear-maps">
<linear-map heading="rotation by 30°" angle="30" square coords view="-1.8,2.2,-0.6,1.9" label="The unit square rotating by 30°, with (1, 0) moving to (cos 30°, sin 30°) and (0, 1) to (−sin 30°, cos 30°)"></linear-map>
<linear-map heading="projection onto the line through (2, 1)" matrix="0.8,0.4,0.4,0.2" lines="2,1" points="1,3,,red; 3,-1,,red; -1,2,,red" no-basis view="-1.6,3.6,-1.4,3.4" label="Points dropping onto the line through (2, 1): (1, 3) and (3, −1) both land on (2, 1), and (−1, 2) lands on the origin"></linear-map>
</div>
<figcaption>A rotation moves every vector by the same angle. A projection drops every vector onto a line, and many vectors land on the same point.</figcaption>
</figure>

A projection is different from the others in one important way. It flattens the whole plane onto a line, so many vectors land on the same point. For example, $(1, 3)$ and $(3, -1)$ both go to $(2, 1)$. Once that has happened, there is no way to tell which one it came from. A rotation, a reflection, a shear or a scaling by non-zero numbers can always be undone, but a projection can't.

## Matrix times matrix

Two transformations can be applied one after the other. First transform $\mathbf{x}$ with $B$, then transform the result with $A$, so $\mathbf{x} \to B\mathbf{x} \to A(B\mathbf{x})$. Both steps keep adding and scaling intact, so the combination does too, and that makes it a linear transformation with a matrix of its own. This matrix is the product $AB$.

Its columns follow from the same idea as before, by finding where the axis directions land. $(1, 0)$ first goes to the first column of $B$, and then $A$ moves that. So the first column of $AB$ is $A$ times the first column of $B$, and the same for every other column. Writing out the dot products, each entry of $AB$ is a row of $A$ times a column of $B$:

$$
(AB)_{ij} = \text{row } i \text{ of } A \;\cdot\; \text{column } j \text{ of } B
$$

For example, take the [90° rotation and the shear](/posts/matrices/) as $B$ and $A$:

$$
AB = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} = \begin{pmatrix} 1 \cdot 0 + 1 \cdot 1 & 1 \cdot (-1) + 1 \cdot 0 \\ 0 \cdot 0 + 1 \cdot 1 & 0 \cdot (-1) + 1 \cdot 0 \end{pmatrix} = \begin{pmatrix} 1 & -1 \\ 1 & 0 \end{pmatrix}
$$

Note the order. In $AB\mathbf{x}$, the matrix next to the vector acts first, so $AB$ means "first $B$, then $A$", read from right to left.

The order matters. Shearing first and rotating after gives a different matrix:

$$
BA = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ 1 & 1 \end{pmatrix}
$$

So in general $AB \neq BA$, unlike with ordinary numbers. The picture shows why, since rotating a square and then shearing it is not the same as shearing it and then rotating it.

<figure>
<div class="linear-maps">
<linear-map heading="rotate, then shear: AB" steps="rot 90; 1,1,0,1" square view="-1.6,1.8,-1.3,2.3" label="The unit square rotated by 90° and then sheared, ending with arrows at (1, 1) and (−1, 0)"></linear-map>
<linear-map heading="shear, then rotate: BA" steps="1,1,0,1; rot 90" square view="-1.6,1.8,-1.3,2.3" label="The unit square sheared and then rotated by 90°, ending with arrows at (0, 1) and (−1, 1)"></linear-map>
</div>
<figcaption>The same two transformations in a different order give a different result, so AB and BA are different matrices.</figcaption>
</figure>

On the other hand, $(AB)C = A(BC)$, because both mean "first $C$, then $B$, then $A$", so the grouping doesn't matter. And the identity matrix changes nothing on either side, $AI = IA = A$.

Matrices don't have to be square to be multiplied. If $A$ is $m \times n$ and $B$ is $n \times p$, each row of $A$ and each column of $B$ have $n$ components, so the dot products work, and $AB$ is $m \times p$. In terms of transformations, $B$ takes vectors with $p$ components to $n$ components, and $A$ takes those $n$ components on to $m$. The middle numbers must match, because the output of the first step is the input of the second.

## Summary

A transformation is linear when it keeps adding and scaling intact, which means the origin stays fixed and the grid lines stay straight, parallel and evenly spaced. Multiplying by a matrix is always linear, and every linear transformation is a matrix whose columns are where the axis directions land. Scalings, rotations, reflections and shears can be undone, but a projection flattens the plane onto a line and can't. Applying $B$ and then $A$ is the transformation with the matrix $AB$, where each entry is a row of $A$ times a column of $B$. The order matters, so in general $AB \neq BA$.
