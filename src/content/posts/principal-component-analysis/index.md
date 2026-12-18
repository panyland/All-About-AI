---
title: "Principal Component Analysis"
date: 2026-12-03
order: 45
description: ""
tags: []
stage: classical-ml
draft: false
---

Principal component analysis (PCA) describes data with fewer features while keeping as much of its variation as possible. Like [k-means](/posts/k-means-clustering/), it works without labels, but where k-means looks for groups of similar examples, PCA looks for the few directions along which the examples differ most. It is dimension reduction: it changes how the data is described, usually as a step before another method.

## Why fewer dimensions

Real data often has many features, and many of them say almost the same thing. A house's floor area and its number of rooms rise together, and so do the pixels next to each other in an image. Such features are [strongly correlated](/posts/covariance-and-correlation/), so most of the information in them could be carried by fewer numbers.

Fewer features help in several ways. Distance-based methods like [k-nearest neighbors](/posts/k-nearest-neighbors/) struggle in high dimensions, where every point is far from every other, the curse of dimensionality. Data with 64 features can't be plotted, but data with 2 can. Fewer features also mean faster training and less room to fit noise. PCA finds the few directions that carry most of the variation, and the data is then described by its position along those directions only.

## The idea in two dimensions

The running example is 100 students, each with a score in maths and in physics, both out of 100. Students who do well in one tend to do well in the other, so the two scores have a strong positive covariance, and the points form a tilted cloud. Two numbers per student, but most of the difference between students is one thing, how good they are at science overall.

Describing each student with one number means choosing a line through the middle of the cloud and replacing each student by their position along it, the projection onto the line. Some information is lost, the distance from each point to the line. Which line keeps the most?

<figure>
<div class="linear-maps single"><pca-plot label="100 students plotted by maths score against physics score, forming a cloud tilted at about 40 degrees. A line through the middle of the cloud turns from 0 to 180 degrees, each student drops onto it along a short grey segment, and the dropped points are red. A bar on the right splits the total variance of 429 into the part kept along the line, in yellow, and the part lost, in grey. The kept part is largest, 91 percent, when the line runs along the tilt of the cloud, and smallest when it runs across it. At the end, the line returns to that best direction, labelled PC1, with a dashed perpendicular line labelled PC2."></pca-plot></div>
<figcaption>The line that keeps the most variance along it also leaves the shortest distances to it. The two always add up to the same total.</figcaption>
</figure>

The bar shows the trade. The variance of the red points along the line is what is kept, and the mean squared length of the grey segments is what is lost. For every point, the segment, its projection and its distance from the centre form a right triangle, so by Pythagoras, kept and lost always add up to the same total, here 429. So keeping the most variance and losing the least are the same goal.

Across the cloud, the line keeps only 9 % of the variance. Along the tilt it keeps 91 %, and this best direction is the first principal component, PC1. The second, PC2, is perpendicular to it and holds the remaining 9 %.

## Finding the directions

Finding that direction is a [constrained optimization](/posts/constrained-optimization/) problem. The variance along a direction $\mathbf{u}$ of length 1 is $\mathbf{u} \cdot \Sigma \mathbf{u}$, with the covariance matrix $\Sigma$, and maximizing it with a Lagrange multiplier gives $\Sigma \mathbf{u} = \lambda \mathbf{u}$. So the principal components are the [eigenvectors](/posts/eigenvectors-and-eigenvalues/) of the covariance matrix, and each eigenvalue is the variance along its eigenvector. The covariance matrix is symmetric, so the eigenvectors are perpendicular to each other.

For the students, the covariance matrix has variances 235.2 for maths and 193.7 for physics, and a covariance of 172.9. Its eigenvalues are 388.6 and 40.2, which add up to the total 428.8, and 388.6 / 428.8 = 91 %. The first eigenvector, $(0.75, 0.66)$, weights both scores about equally, so PC1 is roughly the average score, a measure of overall ability. The second, $(0.66, -0.75)$, is maths minus physics, which says whether a student leans towards one or the other.

The full recipe for $d$ features is:

1. Subtract the mean of each feature, so the cloud is centred at the origin. Standardize the features too if they are [in different units](/posts/covariance-and-correlation/).
2. Compute the covariance matrix and its eigenvectors, sorted by eigenvalue from largest to smallest.
3. Keep the first $k$ eigenvectors as the columns of a matrix $V_k$, and describe each point by its $k$ coordinates along them:

$$
\mathbf{z} = V_k^\top (\mathbf{x} - \boldsymbol{\mu})
$$

The share of the variance kept is the sum of the first $k$ eigenvalues divided by the sum of all of them. Going back, $\hat{\mathbf{x}} = \boldsymbol{\mu} + V_k \mathbf{z}$ gives the closest point to $\mathbf{x}$ that the $k$ components can describe.

## Handwritten digits

The [handwritten digits](/posts/k-nearest-neighbors/) that kNN read show what PCA does in high dimensions. Each image is 8×8 pixels, so it is a point in 64 dimensions, and the 1,797 images give a 64 × 64 covariance matrix.

The first two components keep 29 % of the variance, which is enough for a picture. Projecting every image onto them gives a 2D map:

![A scatter of digits drawn as coloured numerals, first principal component on the horizontal axis and second on the vertical. The 0s form a group at the bottom, the 3s on the left, the 4s on the right, the 6s at the lower right, and the 1s and 7s at the top, while the 5s, 8s and 9s overlap in the middle](./figures/digit-map.svg "Each image placed by its first two principal components. PCA never saw the labels, but images of the same digit still land near each other.")

PCA never saw the labels, yet the 0s, the 3s, the 4s and the 6s each form their own region, because images of the same digit share the same dark pixels. Other digits, like 5, 8 and 9, overlap in the middle, since two directions can't separate everything.

More components keep more of each image. Going back from $k$ components to 64 pixels shows how much of a digit they hold:

![The same handwritten 3 rebuilt from 1, 2, 5, 10, 20 and 64 principal components, keeping 15 %, 29 %, 54 %, 74 %, 89 % and 100 % of the variance. With 1 or 2 components it is a blurry blob, with 5 it starts to look like a 3, and from 10 on it is clearly a 3](./figures/reconstruction.svg "One image rebuilt from more and more components. Ten components out of 64 already give a clear 3.")

With 10 of the 64 components, 74 % of the variance is kept and the 3 is clearly readable. 21 components keep 90 %, and 29 keep 95 %.

## Choosing k

The usual way to choose $k$ is the share of variance kept, often 90 % or 95 %, here 21 or 29 components instead of 64. For a 2D picture, $k = 2$ whatever the share. When PCA is a step before a model, $k$ can also be chosen like any other setting, by [cross-validation](/posts/evaluating-models/) of the model that uses the components.

## Limits

PCA only finds straight directions. Data that lies along a curve, like the [ring](/posts/support-vector-machines/) from earlier, can't be flattened onto fewer dimensions by a straight projection without folding distant parts of the curve on top of each other.

Variance isn't the same as usefulness. PCA keeps the directions where the data varies most, but the feature that separates two classes may vary only a little. Dropping low-variance components can throw away exactly what a classifier needed, since PCA never looks at the labels.

The result depends on the units. A feature measured in larger numbers has a larger variance and dominates the first components, so features in different units should be standardized first. And a component is a mix of all the original features, so it doesn't always have a clear meaning like "overall ability".

## What the stage leaves open

PCA builds new features from the data, but only straight combinations of the old ones, and without looking at the labels. Non-linear methods like t-SNE and UMAP draw better 2D maps, but only as pictures, not as features for a model. Every other method in this stage worked on features someone chose, the raw pixels, the words of an email, income and debt, and a kernel or a scaling on top of them. The next step is to learn the features themselves, curved and shaped by the task, which is what the [multilayer perceptron](/posts/multilayer-perceptron/) does. The [autoencoder](/posts/autoencoders/) later returns to PCA and makes it non-linear.

## Summary

PCA replaces many correlated features with a few new ones, the directions along which the data varies most. Keeping the most variance along a direction is the same as losing the least distance to it, by Pythagoras, and the best directions are the eigenvectors of the covariance matrix, with the eigenvalues as their variances. The number of components is chosen by the share of variance kept, or by what the reduced data is for. PCA is linear, ignores labels and depends on units, so the features it builds are only straight mixes of the ones it was given.
