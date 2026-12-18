---
title: "Vectors"
date: 2026-10-28
order: 1
description: ""
tags: []
stage: foundations
draft: false
---

A vector is an ordered list of numbers. The vector $(3, 2)$ holds two numbers and $(1, 0, 4)$ holds three, and a vector can hold any number of them. In AI, the numbers are usually data, such as the measurements of a house, the pixels of an image or the meaning of a word.

A vector can also be drawn as an arrow in a coordinate system. Start the arrow at the origin, and each number, called a component, says how far the arrow goes along one axis. The vector $(3, 2)$ goes 3 steps along $x$ and 2 steps along $y$.

![An arrow from the origin to the point (3, 2), with dashed lines 3 units along x and 2 units up along y](./figures/vector-3-2.svg "The numbers of the vector (3, 2) are the steps along each axis.")

## The geometric view

A vector is defined only by its length and direction, not by where it is drawn. Move it anywhere without turning or stretching it, and it is still the same vector. Drawing it from the origin is a convention that makes the numbers easy to read.

Two things can be done with vectors. The first is adding them. Place the start of the second arrow at the tip of the first, and the sum is the arrow from the start of the first to the tip of the second. For example, walking 3 blocks east and 2 north, and then 1 east and 3 north, takes you to the same place as walking 4 east and 5 north, so $(3, 2) + (1, 3) = (4, 5)$.

![Arrow (3, 2) from the origin, arrow (1, 3) starting at its tip, and the sum (4, 5) from the origin to the final tip](./figures/vector-addition.svg "Placing (1, 3) at the tip of (3, 2) ends at the same point as the single arrow (4, 5).")

The second is scaling. Multiplying a vector by a number stretches or shrinks it. Multiplying by 2 doubles the length and keeps the direction, multiplying by 0.5 halves it, and multiplying by $-1$ keeps the length but flips the arrow to point the opposite way. This is where the word scalar comes from, since a scalar is a number that scales vectors.

![Arrows from the origin along one line: 0.5v ends at (1, 0.5), v at (2, 1), 2v at (4, 2), and -v points the opposite way to (-2, -1)](./figures/vector-scaling.svg "Scaling changes the length of a vector but keeps it on the same line. A negative number flips it.")

The same picture works in three dimensions. The vector $(1, 0, 4)$ goes 1 step along $x$, 0 along $y$ and 4 along $z$, and adding and scaling work exactly as in 2D.

![A 3D coordinate system with an arrow from the origin to (1, 0, 4), and dashed lines going 1 along x and then 4 up along z](./figures/vector-3d.svg "In 3D, the vector (1, 0, 4) goes 1 step along x, none along y and 4 up along z.")

## The algebraic view

The arrows are one way to work with vectors, and the components are the other. The order of the components matters, so $(3, 2)$ and $(2, 3)$ are different vectors. A vector with $n$ components is written in bold, and often as a column:

$$
\mathbf{v} = \begin{pmatrix} v_1 \\ v_2 \\ \vdots \\ v_n \end{pmatrix}
$$

The number of components is the dimension of the vector, so a vector with $n$ components is $n$-dimensional. The set of all such vectors is called $\mathbb{R}^n$ (the $\mathbb{R}$ stands for the real numbers), so the plane is $\mathbb{R}^2$ and 3D space is $\mathbb{R}^3$.

Adding and scaling become rules on the components. Vectors are added component by component, and a vector is scaled by multiplying every component by the same number:

$$
\begin{aligned}
(u_1, \dots, u_n) + (v_1, \dots, v_n) &= (u_1 + v_1, \dots, u_n + v_n) \\
c \, (v_1, \dots, v_n) &= (c v_1, \dots, c v_n)
\end{aligned}
$$

Subtraction follows from these two rules. Subtracting $\mathbf{v}$ is the same as adding $(-1)\mathbf{v}$, so vectors are subtracted component by component too. For example, $(4, 5) - (1, 3) = (3, 2)$.

Components can also be negative, and a negative component means the arrow goes the negative way along that axis, so $(-2, 1)$ goes 2 steps left and 1 step up. Scaling by $-1$ flips the sign of every component, which is why it turns the arrow around.

This is why the algebraic view matters. Arrows can only be drawn in two or three dimensions, but the rules above don't depend on the number of components. A vector with 4, 100 or 10 000 components is added and scaled the same way, even though nobody can picture it.

The length of a vector, written $\|\mathbf{v}\|$, comes from Pythagoras. In 2D, the components are the two sides of a right triangle and the vector is the hypotenuse, so $(3, 4)$ has length $\sqrt{3^2 + 4^2} = 5$. The same formula extends to any number of components:

$$
\|\mathbf{v}\| = \sqrt{v_1^2 + v_2^2 + \dots + v_n^2}
$$

![A right triangle with legs 3 along x and 4 along y, and the vector (3, 4) as its hypotenuse with length 5](./figures/vector-length.svg "The components are the sides of a right triangle, so the length of (3, 4) is the hypotenuse, 5.")

## Vectors as data

Vectors are a natural way to store data. Take a house described by three numbers: size 120 m², 4 rooms and 15 years old. That house is the vector $(120, 4, 15)$, where each component is a feature (one measured property of the house). The order is fixed, so the first number is always the size, the second the rooms, the third the age.

Measure more houses the same way, and each one gets its own vector. Write the vectors under each other, and the result is a table, the same kind of table you would make in Excel:

| House | Size (m²) | Rooms | Age (years) |
| --- | ---: | ---: | ---: |
| 1 | 120 | 4 | 15 |
| 2 | 65 | 2 | 40 |
| 3 | 45 | 1 | 8 |
| 4 | 150 | 5 | 3 |
| 5 | 85 | 3 | 25 |

Each row is one house, and each column is one feature. This is the most common way to store data. A row is one observation (one house, one patient, one customer), and a column holds the same feature for every observation. Every row is a vector with as many components as the table has columns, so a table with 3 columns holds vectors in $\mathbb{R}^3$, and a table with 50 columns holds vectors in $\mathbb{R}^{50}$.

The columns are vectors too. The size column, for example, lists the size of every house, with one component per house.

With data, it is often easier to draw only the tip of each arrow, as a point. Each house then becomes a point in a space with one axis per feature, called the feature space. Plotting two of the features, size and age, gives a picture like this:

![Scatter plot of 30 homes by size and age: small older apartments cluster at about 60 m² and 45 years, larger newer houses at about 140 m² and 12 years](./figures/houses-feature-space.svg "Each home is one point. Similar homes form groups.")

Similar houses end up close to each other, and the distance between two points is the length of their difference vector, $\|\mathbf{u} - \mathbf{v}\|$. For example, the houses $(120, 4, 15)$ and $(110, 4, 20)$ differ by $(10, 0, -5)$, so their distance is $\sqrt{10^2 + 0^2 + 5^2} \approx 11.2$. To find the houses most similar to a given one, look for the nearest points.

## Summary

A vector is an ordered list of numbers, and it can be drawn as an arrow. Vectors are added component by component and scaled by multiplying every component by the same number, and these two rules work for any number of components. The length of a vector is the square root of the sum of its squared components. A table of data is a set of vectors, one per row, and each row is a point in the feature space, where the distance between two points is the length of their difference vector.
