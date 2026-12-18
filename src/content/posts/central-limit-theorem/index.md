---
title: "The Central Limit Theorem"
date: 2026-12-02
order: 21
description: ""
tags: []
stage: statistics
draft: false
---

The central limit theorem says that the mean of many independent values has an approximately normal distribution, whatever the distribution of the values themselves. In the [animation of sample means](/posts/sampling-and-the-law-of-large-numbers/), the population had two humps and leaned to one side, but the stacks of sample means still came out as symmetric bells. The law of large numbers says where the sample mean ends up, and the standard error $\sigma / \sqrt{n}$ says how widely it spreads. The central limit theorem adds the third piece, the shape.

## Sums of dice

The simplest place to see it is the sum of a few dice. One die has a flat distribution, each face with probability $1/6$. For two dice, there are $6 \times 6 = 36$ equally likely pairs, and the sums are no longer equally likely. A sum of 2 needs a 1 on both dice, so only 1 pair in 36 gives it. A sum of 7 can be made as 1 + 6, 2 + 5, 3 + 4, 4 + 3, 5 + 2 and 6 + 1, so 6 pairs in 36 give it. The flat distribution has turned into a triangle.

With three dice, there are 216 combinations. Only one of them gives 3, but 27 give 10 and another 27 give 11, and the triangle rounds off into a bell. With six dice, the bars follow the normal curve almost exactly.

![Four bar charts of exact probabilities. One die gives six equal bars. Two dice give a triangle peaking at 7. Three dice give a rounded hump peaking at 10 and 11. Six dice give a bell between 6 and 36, peaking at 21. Dashed normal curves follow the bars closely from two dice on](./figures/dice-sums.svg "Adding dice turns a flat distribution into a bell. The dashed curve is the normal distribution with the same mean and variance.")

The reason is counting. To get an extreme sum, every die has to land at its extreme, and there is only one way to do that. A sum in the middle can be made in many ways, with high and low values balancing each other out. The more values are added, the more ways there are to land in the middle compared with the edges, and the bell is the shape this counting settles into.

## The theorem

Put precisely, take $n$ independent values $X_1, \dots, X_n$ from any distribution with mean $\mu$ and a finite variance $\sigma^2$. For large $n$, their mean is approximately normal:

$$
\bar X \approx \text{normal with mean } \mu \text{ and standard deviation } \frac{\sigma}{\sqrt{n}}
$$

The mean $\mu$ and the standard error $\sigma / \sqrt{n}$ hold for any sample mean, so the theorem only adds the word "normal". The same holds for the sum, which is $n$ times the mean, so it is approximately normal with mean $n\mu$ and standard deviation $\sigma \sqrt{n}$.

The usual way to state it is to measure the distance from $\mu$ in standard errors:

$$
Z = \frac{\bar X - \mu}{\sigma / \sqrt{n}}
$$

$Z$ always has mean 0 and standard deviation 1. The theorem says that as $n$ grows, the distribution of $Z$ gets closer and closer to the standard normal, the normal distribution with $\mu = 0$ and $\sigma = 1$. The proof needs tools the notes haven't covered, so it is left out.

The animation runs the same sampling process again, with many more samples. This time the population is strongly skewed: most values are small, and a few are large. Samples are drawn from it, and the mean of each sample drops onto a stack, first for samples of 2 values, then for samples of 20. With 600 means in each stack, the stacks are drawn as bars, and the dashed curve shows the normal distribution the theorem predicts.

<figure>
<div class="linear-maps single">
<sample-means population="skewed" sizes="2,20" means="600" bars normal label="A skewed population curve at the top that falls off steeply from 0. Samples of blue dots fall from it onto a strip, a red mark shows each sample's mean, and the mean drops onto a bar chart below. For samples of 2, the bars pile up into a lopsided shape with a long tail to the right, which doesn't match the dashed normal curve. For samples of 20, they pile up into a narrow, nearly symmetric bell that follows the dashed normal curve"></sample-means>
</div>
<figcaption>Means of samples from a skewed population. With 2 values per sample, they keep the population's lean. With 20, they pile up into the bell the dashed normal curve predicts.</figcaption>
</figure>

With only 2 values per sample, the means still lean to the right, much like the population itself. With 20, the bars follow the dashed bell closely, though the right side still reaches a little further out than the left. The theorem says the bell comes eventually, but how soon depends on the population.

## Using it

Once the mean is normal, every question about it becomes a question about the normal distribution, and those all come down to $Z$. [68 % of a normal distribution](/posts/expectation-and-variance/) lies within one standard deviation of the mean. Two more numbers are worth knowing. Within two standard deviations lies 95 %, and within three lies 99.7 %.

![A standard normal curve with nested shaded bands from −1 to 1, −2 to 2 and −3 to 3, labelled 68 %, 95 % and 99.7 %](./figures/normal-rule.svg "68 % of a normal distribution lies within 1 standard deviation of its mean, 95 % within 2 and 99.7 % within 3.")

Take a population of images where the probability of a cat is $p = 0.58$, and draw a sample of 1,000. Each image is a yes/no value with variance $p(1 - p)$, so the standard error of the cat share is

$$
\frac{\sigma}{\sqrt{n}} = \sqrt{\frac{0.58 \times 0.42}{1000}} \approx 0.016
$$

By the central limit theorem, the share is approximately normal with mean 0.58 and standard deviation 0.016. So 95 % of samples give a share within $2 \times 0.016 = 0.032$ of 0.58, between about 0.55 and 0.61.

The same works the other way. How likely is a sample with a cat share of 0.62 or more? The distance is $0.04 / 0.016 = 2.56$ standard errors, so $Z \geq 2.56$, and the normal distribution gives a probability of about 0.005. The number of cats in the sample is exactly [binomial](/posts/expectation-and-variance/#binomial), and the exact binomial probability is 0.0055, so the normal approximation is off by less than a tenth. A binomial is a sum of independent yes/no values, so for large $n$, it is itself approximately normal.

## Why it matters for AI and data

The theorem explains why the normal distribution shows up so often in data. Any value that is made up of many small, independent effects added together ends up roughly normal, however each effect is distributed. Height depends on many genes and on nutrition, each adding a little, which is why heights follow a bell. This is an approximation, and it only holds within a group: heights of men and women together form two overlapping bells, not one.

It also gives a range for any average computed from data, without knowing the population's shape. The average is approximately normal, so it lands within two standard errors of the true mean about 95 % of the time. A [Monte Carlo estimate](/posts/sampling-and-the-law-of-large-numbers/#why-it-matters-for-ai-and-data) of the integral of $e^{-x^2}$ from 0 to 1, averaged over 10,000 random points, was 0.7470 with a standard error of 0.002, so the true value of the integral was very likely between 0.743 and 0.751, and it was 0.7468. The same goes for an error rate checked on a sample of images, or an average response time measured over a day.

## When it fails or is slow

How large $n$ has to be depends on the population. A symmetric population, like the dice, needs only a handful of values. A strongly skewed one, where rare large values pull the mean to one side, needs many more, and in the animation, its means still lean slightly at $n = 20$. A rule often given is that 30 values is enough, but that is only a rough guide, and for very skewed data it can be far too few.

The theorem needs a finite variance. The [distributions that have no finite mean](/posts/sampling-and-the-law-of-large-numbers/#when-it-fails), where one huge value now and then drags the average far away, don't have a finite variance either. Their means never settle into a bell, however many values are averaged.

The values also have to be independent, or at least not strongly dependent. If 1,000 images all come from the same few photo bursts, many of them are near copies of each other. The sample then carries much less information than 1,000 independent images would, and the real spread of the mean is wider than $\sigma / \sqrt{n}$ says.

## Summary

The mean of many independent values is approximately normal, centred on $\mu$ with standard deviation $\sigma / \sqrt{n}$, whatever the shape of the population. Middle values can be made in many more ways than extreme ones, so adding values together always pushes the distribution towards a bell. This turns questions about averages into questions about the normal distribution, where 68 %, 95 % and 99.7 % lie within 1, 2 and 3 standard errors.
