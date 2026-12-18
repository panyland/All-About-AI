---
title: "The Dot Product"
date: 2026-11-29
order: 2
description: ""
tags: []
stage: foundations
draft: false
---

The dot product of two vectors is calculated by multiplying their matching components and adding the results up.

$$
\mathbf{a} \cdot \mathbf{b} = a_1 b_1 + a_2 b_2 + \dots + a_n b_n
$$

For example, $(2, 1) \cdot (1, 3) = 2 \cdot 1 + 1 \cdot 3 = 5$. Two things follow from the formula. Both vectors must have the same number of components, and the result is a single number (a scalar), not a vector.

The calculation itself shows up in everyday data. Buy 2 coffees, 1 sandwich and 3 bananas, with prices 1.50 €, 3.00 € and 0.80 €, and the total cost is the dot product of the quantities and the prices, $(2, 1, 3) \cdot (1.5, 3, 0.8) = 3 + 3 + 2.4 = 8.40$ €. But the more important part is the geometric view, where the dot product measures how similar two vectors are.

## The geometric view

Geometrically, the dot product depends on the lengths of the two vectors and the angle $\theta$ between them:

$$
\mathbf{a} \cdot \mathbf{b} = \|\mathbf{a}\| \, \|\mathbf{b}\| \cos \theta
$$

Check it with the example above. The lengths are $\|(2, 1)\| = \sqrt{5}$ and $\|(1, 3)\| = \sqrt{10}$, and the angle between the vectors is 45°, so the formula gives $\sqrt{5} \cdot \sqrt{10} \cdot \cos 45° = \sqrt{50} \cdot 0.707 = 5$, the same number as before. Showing that the two formulas always agree takes a bit of trigonometry (the law of cosines), which is skipped here.

Lengths are never negative, so the sign of the dot product comes from $\cos \theta$ alone. The cosine is 1 when the angle is 0°, 0 at 90° and $-1$ at 180°. So the dot product is:

- **Positive**: the vectors point roughly the same way (angle under 90°).
- **Zero**: the vectors are perpendicular (exactly 90°). Perpendicular vectors are also called orthogonal.
- **Negative**: the vectors point roughly opposite ways (angle over 90°).

![Three panels with a = (2, 1) and a second vector b: at 45° the dot product is 5, at 90° it is 0, and at 127° it is −3](./figures/dot-product-angle.svg "The sign of the dot product tells whether two vectors point the same way, sideways or opposite ways.")

The formula also fits the [length](/posts/vectors/) of a vector. A vector makes an angle of 0° with itself, so $\mathbf{a} \cdot \mathbf{a} = \|\mathbf{a}\|^2$, and indeed $(3, 4) \cdot (3, 4) = 9 + 16 = 25 = 5^2$.

The angle is what makes the dot product useful, because it works in any number of dimensions. Nobody can draw the angle between two vectors with 100 components, but the dot product and the lengths can still be calculated, and $\cos \theta$ follows from them.

## Measuring similarity

The geometric view already explains why the dot product measures similarity. Vectors that point the same way have a small angle between them, so $\cos \theta$ is close to 1 and the dot product is large and positive. The formula shows the same thing component by component. Each product $a_i b_i$ is large when both vectors have a large value in the same place, so the sum is large when the two vectors are high and low in the same components.

Take four users of a music service, each described by how many hours a week they listen to rock and to jazz:

| User | Rock (h) | Jazz (h) |
| --- | ---: | ---: |
| A | 6 | 2 |
| B | 5 | 3 |
| C | 1 | 6 |
| D | 18 | 6 |

![Four arrows from the origin in a rock–jazz plane: A (6, 2) and D (18, 6) lie on the same line, B (5, 3) is close to them, and C (1, 6) points mostly up](./figures/listening-similarity.svg "A and D point in exactly the same direction, B is close to them, and C points elsewhere.")

Like A, B mostly listens to rock, so $\mathbf{a} \cdot \mathbf{b} = 30 + 6 = 36$. C mostly listens to jazz, so $\mathbf{a} \cdot \mathbf{c} = 6 + 12 = 18$. The dot product rates B as more similar to A than C is, as it should.

The problem is that the dot product also grows with the length of the vectors. D has exactly the same taste as A, three times as much rock as jazz, but listens three times as much. So $\mathbf{b} \cdot \mathbf{d} = 90 + 18 = 108$, three times $\mathbf{b} \cdot \mathbf{a}$, and D looks much more similar to B than A does, only because D listens more.

The fix is to divide by the lengths. What remains is $\cos \theta$, called the cosine similarity:

$$
\cos \theta = \frac{\mathbf{a} \cdot \mathbf{b}}{\|\mathbf{a}\| \, \|\mathbf{b}\|}
$$

It is always between $-1$ and 1, and it only depends on the direction of the vectors, not on their length. For the four users:

| Pair | Dot product | Cosine similarity |
| --- | ---: | ---: |
| A and D | 120 | 1.00 |
| A and B | 36 | 0.98 |
| B and D | 108 | 0.98 |
| A and C | 18 | 0.47 |

A and D get the highest possible score, 1, because they point in exactly the same direction. B is equally similar to A and D, and C is clearly different from A. Listening hours can't be negative, so here the cosine similarity stays between 0 and 1. With data that can be negative, a value near $-1$ means opposite behaviour.

Compare this to the [distance between points](/posts/vectors/). The distance between A and D is $\|(6, 2) - (18, 6)\| = \sqrt{12^2 + 4^2} \approx 12.6$, more than the distance between A and C, which is about 6.4. Distance says A is more like C than like D, so it measures how far apart the numbers are, while cosine similarity measures whether they have the same pattern. Which one is right depends on the question, and for taste the pattern matters more than the amount.

## Projection

The dot product also tells how much of one vector lies along another. Shine a light straight down onto the line of $\mathbf{a}$, and the shadow of $\mathbf{b}$ on that line is called the projection of $\mathbf{b}$ onto $\mathbf{a}$. Its length is $\|\mathbf{b}\| \cos \theta$, which is the dot product divided by the length of $\mathbf{a}$:

$$
\text{length of the shadow} = \frac{\mathbf{a} \cdot \mathbf{b}}{\|\mathbf{a}\|}
$$

For example, with $\mathbf{a} = (4, 2)$ and $\mathbf{b} = (1, 3)$, the dot product is $4 + 6 = 10$ and $\|\mathbf{a}\| = \sqrt{20} \approx 4.47$, so the shadow is $10 / 4.47 \approx 2.24$ long. It points along $\mathbf{a}$ and is half as long, so it ends at the point $(2, 1)$.

![Vector a = (4, 2) and vector b = (1, 3), with a dashed line dropping from the tip of b at a right angle onto a, landing at (2, 1); the shadow from the origin to (2, 1) is highlighted](./figures/projection.svg "The projection of b onto a is the shadow of b on the line of a. Here it ends at (2, 1).")

The formula is simpler when $\mathbf{a}$ has length 1 (a unit vector). Then there is nothing to divide by, and the dot product is the length of the shadow. For example, $(1, 0)$ is the unit vector along the $x$ axis, and $(1, 0) \cdot (6, 2) = 6$, which is exactly the first component of $(6, 2)$. So the components of a vector are themselves dot products, each one measuring how much of the vector lies along one axis.

The same works for any direction, not only the axes. In the music data, the unit vector $(0.71, 0.71)$ points along the diagonal, halfway between rock and jazz, and the dot product with it measures how much a user listens in total. It gives $(0.71, 0.71) \cdot (6, 2) \approx 5.7$ for A and $(0.71, 0.71) \cdot (1, 6) \approx 5.0$ for C. Picking a direction and taking dot products with it turns every vector into one number that summarises it along that direction.

## Summary

The dot product of two vectors is the sum of the products of their matching components, and it is a single number. It also equals the product of the two lengths and the cosine of the angle between the vectors, so it is positive when they point roughly the same way, zero when they are perpendicular and negative when they point roughly opposite ways. Dividing the dot product by the two lengths gives the cosine similarity, which depends only on the directions of the vectors and not on their lengths. The dot product with a unit vector is the length of the shadow, or projection, of the other vector along it.
