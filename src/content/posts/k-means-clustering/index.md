---
title: "k-Means Clustering"
date: 2026-12-03
order: 44
description: ""
tags: []
stage: classical-ml
draft: false
---

k-means clustering splits data into $k$ groups, called clusters, so that the points in each group are close to its centre. It is the first method on this blog without labels. Every earlier note had a target to predict, a price, a class or a digit. The other kind of task is [unsupervised learning](/posts/what-is-machine-learning/), where there is no target at all and the job is to find structure in the inputs alone. Clustering looks for groups of similar examples that nobody has named.

## Customer segments

The running example is an online shop with 200 customers, each described by two numbers, their yearly spending in euros and their number of orders per year. The shop wants to know what kinds of customers it has, so that it can treat each kind differently, with different offers, emails or support. Nobody has labelled the customers, so the groups have to come from the data.

As in [k-nearest neighbors](/posts/k-nearest-neighbors/), the clusters are based on distances, so the two features are standardized first. Otherwise the spending, in the thousands, would drown out the orders, which stay below 50.

## The algorithm

k-means needs only the number of clusters, here $k = 4$, and it repeats two steps:

1. **Assign.** Give each customer to the nearest centre.
2. **Update.** Move each centre to the mean of the customers assigned to it.

It starts from $k$ centres placed somewhere, and stops when the assign step no longer changes anything.

<figure>
<div class="linear-maps single"><kmeans-plot run="main" label="200 customers, yearly spending against orders per year, and four coloured centres that start clumped together in the middle. In each assign step, every customer takes the colour of its nearest centre, with short lines to it, and the background shows each centre's region. In each update step, the centres slide to the mean of their customers and the regions slide with them. Within four iterations, the centres settle in four groups: low spending with few orders, high spending with few orders, medium spending with many orders, and high spending with a medium number of orders."></kmeans-plot></div>
<figcaption>Each customer joins the nearest centre, then each centre moves to the middle of its customers. The two steps repeat until nothing changes.</figcaption>
</figure>

The four centres start close together in the middle, so the first assign step cuts the customers into four rough slices, and the slices don't match the real groups. Then each centre moves to the mean of its slice, which pulls it towards the dense groups. The regions move with the centres, so some customers now lie in another centre's region, and the next assign step recolours them. After four iterations, nothing changes any more.

The result is four segments, with the centres converted back to euros and orders: occasional small buyers, averaging 164 € and 4 orders a year, occasional big spenders at 1,840 € and 6 orders, frequent small buyers at 794 € and 38 orders, and loyal regulars at 1,616 € and 25 orders. The algorithm only found the groups. The names come from looking at the centres afterwards.

## What it minimizes

k-means minimizes the total squared distance from each point to its centre:

$$
J = \sum_{i=1}^{n} \|\mathbf{x}_i - \mathbf{c}_{a(i)}\|^2
$$

where $a(i)$ is the cluster of point $i$ and $\mathbf{c}_k$ is the centre of cluster $k$. Each step lowers $J$ or leaves it unchanged. The assign step gives each point its nearest centre, which can only shorten its distance. The update step puts each centre at the mean of its points, and the mean is exactly the point with the smallest total squared distance to them, the same fact behind [least squares](/posts/least-squares/). So $J$ never goes up, and with only finitely many ways to assign the points, the algorithm always stops. In the animation, $J$ falls from 286.9 after the first assign step to 22.0 at the end.

The catch is that it stops at the nearest valley, which isn't always the deepest one. Like [gradient descent](/posts/gradient-descent/) on a non-convex function, where it ends up depends on where it starts.

<figure>
<div class="linear-maps"><kmeans-plot run="bad" label="The same customers with a poor random start: three centres begin among the low spenders and one among the frequent buyers. The run converges with the low spenders split between two centres and the big spenders and regulars merged into one cluster, at a total squared distance of 55.7."></kmeans-plot><kmeans-plot run="spread" label="The same customers with a spread-out start: the centres begin in different parts of the data, and the run converges to the four real groups at a total squared distance of 22.0."></kmeans-plot></div>
<figcaption>Left: three centres start among the low spenders, and the run gets stuck with a total of 55.7. Right: a spread-out start finds the four groups, with a total of 22.0.</figcaption>
</figure>

On the left, three of the four centres start among the low spenders. They split that group between two of them, and the last two centres can't separate the big spenders from the regulars, so those end up in one cluster. Each step still lowers $J$, but it stops at 55.7, more than twice the best solution. Started from 300 random sets of four customers, k-means found the best solution 71 % of the time and got stuck like this in most of the rest.

There are two standard fixes, and both are cheap. One is to run k-means several times from different starts and keep the result with the lowest $J$. The other is a better start, called k-means++, which picks the first centre at random and each next one with a probability proportional to its squared distance from the centres chosen so far, so the centres tend to start in different groups, as on the right. With this start, 97 % of the runs found the best solution.

## Choosing k

$J$ always falls as $k$ grows, since more centres means every point is closer to one. With $k = n$, every point is its own cluster and $J = 0$. So $J$ alone can't choose $k$.

For the customers, each of the first three extra clusters removes a large part of the remaining distance, taking the best $J$ from 400 with one cluster to 22 with four. After that the gains are small, and eight clusters still leave 11.2. This bend in the curve is called the elbow, and it suggests 4 clusters.

Real data rarely has such a clear elbow. Without labels, there is no test set to measure against, so the right $k$ also depends on the use. A shop that can only run three campaigns needs three segments, whatever the elbow says.

## Limits

k-means assigns each point to its nearest centre, so the boundaries between clusters are always straight, and the clusters come out roughly round and of similar spread. Long, curved or nested groups, like the [ring](/posts/support-vector-machines/) from earlier, get cut into pieces. The clusters depend on the scaling, as in kNN, so a different choice of units gives different segments. More generally, the clusters are only as good as the features someone chose to describe the customers with, since k-means only sees distances between them. And since each centre is a mean, a few extreme customers can pull a centre away from the bulk of its group.

## Summary

k-means finds $k$ groups in unlabelled data by repeating two steps, assigning each point to its nearest centre and moving each centre to the mean of its points. Each step lowers the total squared distance, so it always stops, but possibly in a poor local minimum, which several restarts or the spread-out k-means++ start avoid. The number of clusters comes from the elbow of that distance and from what the clusters are for, and the method works best for round groups of similar size on standardized features.
