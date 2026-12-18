---
title: "k-Nearest Neighbors"
date: 2026-12-03
order: 39
description: ""
tags: []
stage: classical-ml
draft: false
---

k-nearest neighbors (kNN) predicts for a new example by finding the $k$ most similar examples in the training data and letting them decide. For a class, the $k$ neighbours vote. For a number, their values are averaged. A [linear model](/posts/linear-models/) can only split the data with a straight cut, unless someone chooses new features by hand to bend it. kNN assumes no shape for the boundary at all, and only asks which training examples are closest.

## Reading handwritten digits

The running example for classification is a set of 1,797 handwritten digits, scanned at 8×8 pixels. Each pixel is a grey level from 0 (white) to 16 (black), so each image is a vector of 64 numbers, and the label is the digit it shows. 1,397 images form the training set and the other 400 are kept for testing.

The distance between two images is the ordinary distance between their vectors, the length of their difference:

$$
d(\mathbf{x}, \mathbf{z}) = \|\mathbf{x} - \mathbf{z}\| = \sqrt{\sum_{j=1}^{64} (x_j - z_j)^2}
$$

Two images are close when they have dark pixels in the same places. To read a new image, compute its distance to all 1,397 training images, take the $k$ closest and return the most common label among them.

![A blurry handwritten 9 marked new image, followed by its five nearest training images with their distances. The nearest, at distance 25.3, is labelled 3 and framed in red. The other four, at distances 26.1, 26.2, 28.0 and 28.1, are 9s framed in blue](./figures/digit-neighbours.svg "A new 9 and its five nearest training images. The single nearest one is a 3, but the vote of five says 9.")

The new image above is a 9. Its nearest training image is a 3, at distance 25.3, so with $k = 1$ the answer would be wrong. The next four are all 9s, at distances 26.1 to 28.1, so with $k = 5$ the vote is 4 to 1 for 9. For comparison, a random training image is on average 49.5 away.

This simple rule works remarkably well. On the 400 test images, $k = 1$ reads 98.3 % of them correctly, $k = 3$ reads 98.8 % and $k = 5$ reads 98.0 %, so the vote rescues some images like this 9 and loses a few others.

## No training step

kNN doesn't fit any parameters. The [linear models](/posts/linear-models/) were trained by minimizing a loss, and after training the data could be thrown away, since the weights held everything the model had learned. kNN does the opposite. Its training step is storing the data, and all the work happens at prediction time.

A model like this is called non-parametric, since there is no fixed set of parameters, and the model grows with the data. This is why kNN needs no assumed boundary shape. Wherever similar examples have the same label, kNN gets it right, however twisted the boundary is.

The cost is paid on every prediction. Each new image is compared with every stored image, so the prediction time grows with the size of the training set. For 1,397 small images, that is nothing. For millions of examples with thousands of features, it is too slow without special search structures that find approximate neighbours quickly.

## Pricing a house

kNN does regression the same way, with an average instead of a vote. This is how a real estate agent prices a house, by looking at similar houses that sold recently.

The example is 60 house sales, each described by its size in square metres, its distance to the city centre in kilometres and its price in thousand euros. The sales are made up, generated from a price rule plus noise, and a further 1,000 houses from the same rule serve as the test set. A new house is 90 m² and 1 km from the centre, and by the rule, houses like it sell for about 265 thousand euros. The prediction is the average price of its 5 nearest neighbours.

Here the features have a problem that the pixels didn't have. Pixels are all measured on the same scale, from 0 to 16. Size and distance aren't. Size ranges from 40 to 180 m², and distance only from 0.5 to 12 km. A difference of 10 m² counts as much as a difference of 10 km, so the distance to the centre barely matters, and the "nearest" houses are the ones with a similar size.

That is exactly what happens. The 5 nearest neighbours by raw numbers are all between 81 and 95 m², but they are 4.5 to 8.3 km from the centre. Their average price is 205 thousand euros, 60 thousand too low, because the model compared a central house with suburban ones.

The fix is to standardize each feature before measuring distances, subtracting its mean and dividing by its standard deviation, here 37.6 m² for size and 3.1 km for distance. After that, one standard deviation of size counts as much as one of distance. The new 5 nearest neighbours are 71 to 101 m² and 0.7 to 2.9 km from the centre, and their average price is 244 thousand euros. The scaling is worked out on the training data only, so that nothing [leaks](/posts/evaluating-models/) from the test set.
## Choosing k

The main choice in kNN is $k$, and it controls how flexible the model is. The animation uses size alone, so that the prediction can be drawn as a curve.

<figure>
<div class="linear-maps single"><knn-plot label="60 dark training houses and many faint test houses, price in thousand euros against size in square metres, with a red k-nearest-neighbour prediction as k steps up from 1 to 60. At k equals 1 the red line jumps up and down through every training house. Around k equals 5 to 12 it rises in small steps along the cloud of points. At large k it flattens, and at k equals 60 it is a horizontal line at the average price."></knn-plot></div>
<figcaption>The same 60 houses with more and more neighbours averaged. Only k changes.</figcaption>
</figure>

With $k = 1$, the prediction jumps from one training house to the next and passes through every one of them. Its training error is 0, but its test error, the RMSE on the 1,000 test houses, is 53.5 thousand euros, because it copies the noise of each single sale. This is [overfitting](/posts/overfitting-and-generalization/), and in the language of the [bias-variance tradeoff](/posts/the-bias-variance-tradeoff/), the prediction has low bias and high variance. A different set of 60 sales would give a completely different curve.

As $k$ grows, each prediction averages more houses, and the curve smooths out. The test error falls to 40.8 at $k = 8$. Beyond that, the averages start to include houses that are too different. At $k = 60$, every prediction is the average of all 60 houses, a flat line with a test error of 109.5. That is all bias and no variance.

So $k$ is chosen like the degree of a polynomial, on data the model wasn't fitted to, ideally by [cross-validation](/posts/evaluating-models/). For classification with two classes, an odd $k$ avoids ties in the vote.

## The curse of dimensionality

kNN relies on one assumption, that the nearest neighbours are similar. With few features, they are. With many, the idea of "near" starts to break down, and this is called the curse of dimensionality.

Spread the data evenly in a cube, and look for a smaller cube around a point that holds 10 % of the data. With one feature, it covers 10 % of the range. With two, its sides must cover $\sqrt{0.1} = 32\%$ of each range. With $d$ features, the side is $0.1^{1/d}$ of the range, which is 79 % for 10 features and 96.5 % for 64. In high dimensions, the "neighbourhood" of a point stretches across almost the whole range of every feature, so the neighbours aren't local any more.

Distances also become alike. A distance is a sum over all features, and a sum of many random differences lands close to its average, so the nearest and the farthest point end up at almost the same distance, and the ranking stops meaning much.

The digits work anyway, with 64 features, because real images don't fill their space evenly. Handwritten digits are a tiny, structured part of all possible 64-pixel images, and within that part, neighbours are still meaningful. Features that carry no information are the real danger. Each one adds random differences to every distance and pushes the truly similar examples apart.

Even useful features can measure similarity badly. Shift a digit by two pixels, and its dark pixels land in new places, so it is far from the unshifted image although it shows the same digit. kNN is only as good as the features its distance is measured on, and here they are the raw pixels.

## Summary

kNN predicts from the $k$ most similar training examples, with a vote for classification and an average for regression. It has no training step, only stored data, so it makes no assumption about the shape of the data, but every prediction has to search through all of it. Distances only mean something when the features are on comparable scales, so standardize them first. Small $k$ follows every point and overfits, large $k$ averages too much and underfits, and cross-validation picks the value in between. With many features, especially uninformative ones, nearest neighbours stop being similar, and kNN loses its footing. It can never be better than the features its distance is measured on.
