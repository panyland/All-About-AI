---
title: "Support Vector Machines"
date: 2026-12-03
order: 43
description: ""
tags: []
stage: classical-ml
draft: false
---

A support vector machine (SVM) is a linear classifier that draws the boundary with the widest possible margin between the classes. When two classes can be separated by a line, many lines will do it. The SVM picks the one that stays as far as possible from the nearest points of both classes, like the widest street that fits between them.

kNN, trees and ensembles got curved boundaries by giving up the straight line. The SVM goes back to it, chooses it more carefully, and then, through kernels, gets curves while keeping all the maths of a straight line.

## The widest street

The running example is a dataset of 569 breast tumours, labelled benign or malignant. Two measurements of the cell nuclei in a microscope image already separate the classes well, the worst radius (the average size of the three largest nuclei) and the worst concave points (how many dents their outlines have). Malignant tumours tend to have larger nuclei with more irregular outlines. 400 tumours are used for training, 149 of them malignant, and 169 for testing.

The boundary is a line where the [linear score](/posts/linear-models/) is zero:

$$
\mathbf{w} \cdot \mathbf{x} + b = 0
$$

Points with a positive score are classified as malignant and points with a negative score as benign. The edges of the street are the lines where the score is $+1$ and $-1$. The fastest way to change the score is to move in the direction of $\mathbf{w}$, and by the [dot product](/posts/the-dot-product/), a step of length $d$ in that direction changes the score by $d \, \|\mathbf{w}\|$. So going from a score of 0 to 1 takes a distance of $1 / \|\mathbf{w}\|$, and the width of the street is

$$
\text{margin} = \frac{2}{\|\mathbf{w}\|}
$$

so a wider street means a smaller $\mathbf{w}$. With labels $y_i = +1$ for malignant and $y_i = -1$ for benign, every point on the right side of the street satisfies $y_i (\mathbf{w} \cdot \mathbf{x}_i + b) \ge 1$. Maximizing the margin is then the problem

$$
\min_{\mathbf{w}, b} \ \tfrac{1}{2} \|\mathbf{w}\|^2 \quad \text{subject to} \quad y_i (\mathbf{w} \cdot \mathbf{x}_i + b) \ge 1 \ \text{for every } i
$$

This is a [constrained optimization](/posts/constrained-optimization/) problem, with one inequality constraint per training point. An inequality constraint is either active, with the point right on the boundary, or inactive, with its Lagrange multiplier equal to zero. Here, the active constraints belong to the points on the edges of the street. These are the support vectors. Every other point has a multiplier of zero and doesn't affect the solution at all, so it could move or be deleted without changing the boundary.

Since the margin is a distance, the features are standardized first, as in [k-nearest neighbors](/posts/k-nearest-neighbors/). Otherwise the radius, which runs from 8 to 36, would dominate the concave points, which run from 0 to 0.29.

## The soft margin

Real classes overlap, and no street is completely empty. Some benign tumours look malignant and the other way around. The soft margin allows points inside the street or even on the wrong side, but charges a penalty for each. The penalty is the hinge loss:

$$
\max\big(0, \ 1 - y_i (\mathbf{w} \cdot \mathbf{x}_i + b)\big)
$$

It is zero for a point on the right side of the street, and grows linearly with how far a point is inside it or beyond. The SVM minimizes

$$
\tfrac{1}{2} \|\mathbf{w}\|^2 + C \sum_{i=1}^{n} \max\big(0, \ 1 - y_i (\mathbf{w} \cdot \mathbf{x}_i + b)\big)
$$

The first term asks for a wide street, the second for few violations, and the number $C$ sets the balance. The support vectors are now all the points on the edges of the street, inside it or on the wrong side.

<figure>
<div class="linear-maps single"><svm-plot label="400 training tumours, worst radius against worst concave points, benign in blue at the lower left and malignant in red at the upper right, overlapping in the middle. A solid boundary line runs diagonally between them, with dashed lines on both sides marking the edges of a shaded street, and the support vectors circled. As C steps up from 0.003 to 100, the street narrows from a wide band holding 254 support vectors to a thin one with 52."></svm-plot></div>
<figcaption>A small C buys a wide street with many points inside it. A large C narrows the street to avoid violations.</figcaption>
</figure>

With $C = 0.003$, violations are cheap, so the street is wide, and 254 of the 400 tumours lie in it or beyond, all of them support vectors. The boundary is pulled around by many points and gets 91.1 % of the test tumours right. As $C$ grows, violations get expensive, and the street narrows to stay clear of as many points as it can. At $C = 1$ there are 60 support vectors, and at $C = 100$ there are 52. The test accuracy stays between 93.5 and 94.7 % for every $C$ from 0.01 up.

Like the [regularization](/posts/regularization/) strength, $C$ trades bias against variance. Small $C$ means a stiff, heavily regularized boundary, large $C$ means one that bends to individual points, and the value is chosen by [cross-validation](/posts/evaluating-models/). The $\frac{1}{2}\|\mathbf{w}\|^2$ term is a ridge penalty, and the hinge loss is the data term.

## The kernel trick

Some classes can't be separated by any line. In the left panel below, one class sits inside a ring of the other.

![Left: 60 blue points in a disc at the centre and 60 red points in a ring around them, with a dashed circle between the two classes. Right: the same points lifted into 3D with the height x₁² + x₂², the blue points low near the bottom of a bowl and the red points higher up its sides, with a flat yellow plane between them](./figures/kernel-lift.svg "Adding the feature x₁² + x₂² lifts the points onto a bowl, and the circle in 2D becomes a flat plane in 3D.")

Adding the feature $x_1^2 + x_2^2$, the squared distance from the centre, lifts every point onto a bowl. The inner class stays low and the ring ends up higher, so a flat plane separates them. A linear boundary in the lifted space is a circle back in the original one. This is the [hand-made feature](/posts/linear-models/) of linear models again, a square that bends a straight boundary.

This trick works with any classifier, but SVMs make it cheap. The derivation is longer than this note, but the solution of the SVM can be written using only dot products between training points, $\mathbf{x}_i \cdot \mathbf{x}_j$, never the points themselves. A kernel is a function that gives the dot product in some lifted space directly from the original points, without ever building the lifted features. The most common one, the RBF kernel,

$$
k(\mathbf{x}, \mathbf{z}) = e^{-\gamma \|\mathbf{x} - \mathbf{z}\|^2}
$$

is a similarity that is 1 for identical points and falls towards 0 with distance, much like the idea behind k-nearest neighbors. It corresponds to a lifted space with infinitely many dimensions, which could never be built, but its dot products take one line to compute. The number $\gamma$ sets how far each point's influence reaches, and like $C$, it is chosen by cross-validation.

The kernel saves building the features, but not choosing them. Someone still has to pick the kernel, and with it the idea of which points count as similar, just as someone picked $x_1^2 + x_2^2$ for the ring.

## Where SVMs stand

On the tumours, the SVM's line is nearly the same as the ones from other methods. Logistic regression minimizes the cross-entropy, which is never exactly zero, so every point pulls on its line a little, while the hinge loss ignores points safely outside the street. Linear discriminant analysis (LDA) models each class as a [normal](/posts/random-variables-and-distributions/) cloud with a shared [covariance matrix](/posts/covariance-and-correlation/) and draws the line where the two clouds are equally likely, like [naive Bayes](/posts/naive-bayes/) without the independence assumption. On the test set, logistic regression gets 93.5 % right, the SVM with $C = 1$ 94.1 %, and LDA 94.7 %, a difference of two tumours out of 169, well inside the ±3.6 % uncertainty of a single test score. With clean data and good features, the choice of line matters less than the features themselves.

In the 1990s and 2000s, kernel SVMs were among the best classifiers available, for tasks from handwriting to text classification. They are still a good choice for small and medium datasets, and for data with many features, like text.

Their limits are practical. A kernel SVM compares every training point with every other, so the work grows roughly with the square of the number of examples, which is too slow for millions of them. The score $\mathbf{w} \cdot \mathbf{x} + b$ is not a probability, and getting one takes an extra calibration step. On large datasets, gradient-boosted trees and neural networks have mostly taken over.

## Summary

An SVM draws the boundary with the widest street between the classes. Maximizing the margin $2 / \|\mathbf{w}\|$ is a constrained optimization problem, and only the points on the edges of the street, the support vectors, have nonzero multipliers and decide the boundary. The soft margin lets points into the street at a cost set by $C$, through the hinge loss. Kernels make the boundary curved by working in a lifted space through dot products alone, and the RBF kernel does it with a similarity based on distance, but the kernel itself is still chosen by hand. On good features, the SVM, logistic regression and LDA draw nearly the same line.
