---
title: "Integrals"
date: 2026-11-30
order: 12
description: ""
tags: []
stage: foundations
draft: false
---

An integral adds up a quantity that changes continuously. On a graph, the integral of $f$ from $a$ to $b$ is the area between the curve $y = f(x)$ and the $x$ axis, from $x = a$ to $x = b$. It is written

$$
\int_a^b f(x) \, dx
$$

For simple shapes the area can be found directly. The line $f(x) = x$ from 0 to 2 encloses a triangle with base 2 and height 2, so its area is $\tfrac{1}{2} \cdot 2 \cdot 2 = 2$, and $\int_0^2 x \, dx = 2$. A curved edge is harder, and that is where the integral comes in.

## Area from thin strips

The trick is the same as for [derivatives](/posts/derivatives/), which is to approximate and then make the approximation better and better. Cut the area into thin vertical strips and treat each strip as a rectangle, as tall as the curve at its left edge. The area of a rectangle is width times height, so the total is easy to add up.

Take $f(x) = x^2$ from 0 to 1. With 4 strips, each is 0.25 wide, and their heights are $0$, $0.0625$, $0.25$ and $0.5625$, so the total is $0.25 \cdot (0 + 0.0625 + 0.25 + 0.5625) \approx 0.219$. The rectangles leave out the small curved pieces above them, so this is a bit too small. More strips leave out less:

| Strips | Total area |
| ---: | ---: |
| 4 | 0.2188 |
| 10 | 0.2850 |
| 100 | 0.3284 |
| 1000 | 0.3328 |

<figure>
<div class="linear-maps single">
<curve-plot mode="strips" fn="x*x" from="0" to="1" n="256" view="-0.1,1.15,-0.08,1.1" label="The area under y = x squared from 0 to 1, filled with rectangles. As the number of rectangles doubles from 2 to 256, they fit the curve better and the total area approaches one third"></curve-plot>
</div>
<figcaption>As the strips get thinner, they fill the area under x² more and more exactly, and the total settles on ⅓.</figcaption>
</figure>

As the strips get thinner, the total settles on $\tfrac{1}{3}$, and that limit is the integral. The notation comes from this picture. The $\int$ sign is a stretched S, for sum, $f(x)$ is the height of a strip, and $dx$ is its width, which shrinks towards zero.

## Integrals undo derivatives

Adding up strips works, but it is slow by hand. A much faster way comes from a surprising link between the area and the derivative.

Let the area start at $a$ and end at a point $x$ that can move, and call it $A(x)$. Now move $x$ a small step $h$ to the right. The area grows by a thin strip, which is $h$ wide and about $f(x)$ tall, so

$$
A(x + h) - A(x) \approx f(x) \, h
$$

![The area under a curve from a up to x, shaded and labelled A(x), with a thin extra strip of width h and height f(x) just to the right of x](./figures/area-grows.svg "Moving x a small step h to the right adds a strip of width h and height f(x), so the area grows at the rate f(x).")

Divide both sides by $h$, and the left side is exactly the [slope](/posts/derivatives/) that defines the derivative. As $h$ goes to zero, the approximation becomes exact, and the derivative of the area is the height of the curve:

$$
A'(x) = f(x)
$$

So the area grows fastest where the curve is tallest. This result is called the fundamental theorem of calculus, and it means that integrating is the opposite of taking the derivative, in the same way that the [logarithm](/posts/functions/) $\ln x$ undoes $e^x$.

## Working it out

So to integrate $f$, look for a function $F$ whose derivative is $f$, called an antiderivative. The area from $a$ to $b$ is then how much $F$ grows between the two points:

$$
\int_a^b f(x) \, dx = F(b) - F(a)
$$

The [rules for derivatives](/posts/derivatives/) give antiderivatives when read backwards. The derivative of $x^{n+1}$ is $(n + 1)x^n$, so an antiderivative of $x^n$ is $\frac{x^{n+1}}{n+1}$, for any power except $n = -1$. And $e^x$ is its own derivative, so it is also its own antiderivative.

For $x^2$, an antiderivative is $\frac{x^3}{3}$, so

$$
\int_0^1 x^2 \, dx = \frac{1^3}{3} - \frac{0^3}{3} = \frac{1}{3}
$$

the same value the strips were heading for. The triangle from the start checks out too, since an antiderivative of $x$ is $\frac{x^2}{2}$, and $\frac{2^2}{2} - 0 = 2$. Adding a constant to $F$ gives another antiderivative, since a constant has derivative 0, but it cancels in $F(b) - F(a)$, so it doesn't change the area.

Area below the $x$ axis counts as negative, because there $f(x)$ is negative and so is each strip's height times width. For example, $\int_{-1}^{1} x \, dx = 0$, since the triangle below the axis on the left cancels the one above it on the right.

For more complicated functions there are several methods for finding an antiderivative by hand, such as substitution and integration by parts, but they are not needed here. Many functions have no antiderivative that can be written as a formula at all. A well-known example is $e^{-x^2}$, the shape of the bell curve.

## Numerical integration

When there is no formula, a computer goes back to the strips. Adding up many thin pieces is exactly how numerical integration works, and with enough strips the answer can be made as accurate as needed.

Better shapes help. Instead of flat-topped rectangles, the trapezoid rule joins the curve's height at both edges of each strip with a straight line, which follows the curve much more closely. For $x^2$ from 0 to 1 with only 10 strips, rectangles give 0.285, while trapezoids give 0.335, already within 0.002 of the true $\tfrac{1}{3}$.

## Volume under a surface

So far the function had one input. A function of two numbers, $f(x, y)$, has a [surface as its graph](/posts/functions/), and its integral over a region $R$ of the $x$–$y$ plane is the volume between that region and the surface above it. It is written with two integral signs:

$$
\iint_R f(x, y) \, dA
$$

where $dA$ stands for a tiny piece of area in the plane. For the simplest case, a flat surface, this is the volume of a box. The constant function $f(x, y) = 2$ over the rectangle from 0 to 1 in $x$ and 0 to 3 in $y$ gives a box with base area 3 and height 2, so the integral is 6.

For a curved surface, the strips carry over directly. Cut the region into small squares, and give each square a column as tall as the surface above one of its corners. The volume of a column is its base area times its height, so the total is easy to add up, and as the squares get smaller, the total settles on the true volume.

Take $f(x, y) = x + y$ over the square from 0 to 1 in both $x$ and $y$. With the square cut into $n \times n$ pieces, each column as tall as $f$ at its corner nearest the origin, the totals are

| Grid | Total volume |
| ---: | ---: |
| $2 \times 2$ | 0.5 |
| $10 \times 10$ | 0.9 |
| $100 \times 100$ | 0.99 |

and they settle on 1, the true volume.

![Left: the tilted plane f = x + y over the unit square, with a 5 × 5 grid of yellow columns under it. Right: the same surface cut by a vertical slice at y = 0.6, shaded red](./figures/columns-slices.svg "Left: the volume under the surface approximated by columns. Right: a single slice at a fixed y, whose areas are added up one after another.")

## One variable at a time

As with [partial derivatives](/posts/partial-derivatives-and-the-gradient/), the practical way to work out such an integral is to handle one variable at a time and treat the others as constants.

Fix $y$, and the surface becomes an ordinary curve in $x$. Cutting the volume at that $y$ gives a flat slice, as on the right of the figure, and its area is an ordinary integral. For $f(x, y) = x + y$, with $y$ held fixed,

$$
\int_0^1 (x + y) \, dx = \frac{1}{2} + y
$$

using the antiderivative $\frac{x^2}{2} + xy$, whose derivative in $x$ is $x + y$. Each slice has its own area, which grows with $y$. Adding up the areas of all the slices from $y = 0$ to $y = 1$ gives the volume:

$$
\int_0^1 \left( \frac{1}{2} + y \right) dy = \frac{1}{2} + \frac{1}{2} = 1
$$

the same as the columns were heading for. For well-behaved functions the order doesn't matter. Slicing at fixed $x$ first and adding up along $y$ gives the same volume, just as a loaf of bread has the same amount of bread whichever way it is sliced.

## Any number of variables

The same works for functions of three or more variables, with one integral sign per variable, even though the "volume" can no longer be drawn. Work from the inside out, one variable at a time, and each step is an ordinary integral.

Numerically, the grid of columns runs into trouble as the number of variables grows. A grid with 10 points per variable has 100 points in 2 dimensions, but $10^{10}$ points in 10 dimensions, far too many to add up. In many dimensions, computers instead evaluate the function at a large number of randomly chosen points and average the results, which gives a good estimate without filling the whole space with a grid.

## Adding up as a total

Area and volume are the pictures, but the meaning is "add up". If $f(t)$ is a rate, for example how many requests a server gets per second at time $t$, the integral of $f$ over a minute is the total number of requests in that minute. Each thin strip is the rate times a tiny slice of time, and the integral adds all of them.

The same idea is used for data. If a curve shows how the values in some data are spread out, high where values are common and low where they are rare, then the area under the curve between two points measures what share of the values fall in that range. With two values per data point, such as the height and weight of each person, the curve becomes a surface over the plane, high where combinations are common, and the volume above a region measures what share of the data falls in that region.

An integral adds up a function over a range or a region by cutting it into small pieces. It can be worked out with an antiderivative, one variable at a time, or numerically. A share of the data, read as the chance that a randomly picked data point lands in that region, is a [probability](/posts/probability/).
