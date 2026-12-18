---
title: "The Law of Large Numbers"
date: 2026-12-02
order: 20
description: ""
tags: []
stage: statistics
draft: false
---

The notes so far have worked with distributions that were known: the heights of adult women were normal with $\mu = 165$ cm and $\sigma = 7$ cm, and 58 % of the images were cats. In practice nobody hands you the distribution. You only have data, a limited number of values drawn from it, and the distribution has to be worked out from those. Sampling is how data relates to the distribution behind it, and the law of large numbers is the reason the averages you compute from data can be trusted.

## Population and sample

The population is the whole group you want to know something about, and a sample is the part of it you actually observe. If you want to know the average height of adult women in a country, the population is millions of women. Measuring all of them is out of the question, so you measure, say, 500 women picked at random and use them to say something about all the others.

The same idea works for any data. The population can be every image phones take, every request a website receives or every patient with a certain disease. A dataset of 1,000 images is a sample of all the images that could have been collected, and a log of last week's requests is a sample of the requests the website will keep getting. Often the population isn't a fixed group that exists somewhere but the process that keeps producing new values.

The population is a distribution, and each value in the sample is a random variable drawn from it. The population mean $\mu$ and variance $\sigma^2$ are the [expected value and variance](/posts/expectation-and-variance/) of that distribution. They are fixed numbers, but unknown.

The simplest and most useful kind of sample is a random sample, where the values $X_1, X_2, \dots, X_n$ are i.i.d. (independent and identically distributed). Identically distributed means each value comes from the same population distribution. [Independent](/posts/probability/) means one value tells nothing about the next. Picking 500 women at random from millions is very close to this. Strictly, a woman can't be picked twice, so the picks aren't perfectly independent, but when the population is much larger than the sample, the difference is too small to matter.

## Sample mean and sample variance

The sample mean is the plain average of the sample:

$$
\bar X = \frac{1}{n} \sum_{i=1}^{n} X_i
$$

$\bar X$ is read "X bar". Take five women with heights 158, 171, 163, 169 and 160 cm. They add up to 821 cm, so $\bar X = 821 / 5 = 164.2$ cm. This is an estimate of $\mu$, a number computed from the sample that stands in for the unknown population value.

The spread is estimated the same way, by averaging the squared distances from the mean, with two changes. The distances are measured from $\bar X$, because $\mu$ is unknown, and the sum is divided by $n - 1$ instead of $n$:

$$
s^2 = \frac{1}{n - 1} \sum_{i=1}^{n} (X_i - \bar X)^2
$$

For the five women, the distances from 164.2 are −6.2, 6.8, −1.2, 4.8 and −4.2. Their squares add up to 126.8, so $s^2 = 126.8 / 4 = 31.7$ cm² and the sample standard deviation is $s = \sqrt{31.7} \approx 5.6$ cm.

The $n - 1$ makes up for using $\bar X$ in place of $\mu$. The sample mean sits right in the middle of the sample it came from, so the values are on average a bit closer to $\bar X$ than to the true $\mu$, and the squared distances come out too small. Dividing by $n - 1$ instead of $n$ corrects this exactly, on average. The proof takes a few lines of algebra and is left out here. With 500 values, dividing by 499 or by 500 makes almost no difference, so the correction only matters for small samples.

A yes/no variable is a special case. Write a cat as 1 and a dog as 0, and the sample mean is the share of cats in the sample. If 61 out of 100 sampled images are cats, $\bar X = 0.61$, an estimate of the population probability $p = 0.58$.

## The sample mean is a random variable

Measure five other women, and you get a different sample mean, maybe 166.9 cm instead of 164.2 cm. Before the sample is drawn, $\bar X$ is unknown and depends on chance, so it is itself a random variable with its own distribution. That distribution says how far from $\mu$ the estimate is likely to land.

Its expected value and variance follow from two rules. The expected value of a sum is the sum of the expected values, and a constant factor comes out in front, $E[aX] = a \, E[X]$. Both follow from writing out the sum in the definition of $E$. So

$$
E[\bar X] = \frac{1}{n} \sum_{i=1}^{n} E[X_i] = \frac{1}{n} \cdot n\mu = \mu
$$

On average, the sample mean hits the population mean. It doesn't systematically come out too high or too low.

For the variance of a sum, write out the square. With $X$ and $Y$ measured from their means,

$$
\begin{aligned}
\operatorname{Var}(X + Y) &= E\big[\big((X - \mu_X) + (Y - \mu_Y)\big)^2\big] \\
&= \operatorname{Var}(X) + 2 \operatorname{Cov}(X, Y) + \operatorname{Var}(Y)
\end{aligned}
$$

The middle term is the [covariance](/posts/covariance-and-correlation/). For independent values it is 0, so their variances add up. A constant factor comes out squared, $\operatorname{Var}(aX) = a^2 \operatorname{Var}(X)$, because the variance is built from squared distances. Putting the two together:

$$
\operatorname{Var}(\bar X) = \frac{1}{n^2} \sum_{i=1}^{n} \operatorname{Var}(X_i) = \frac{1}{n^2} \cdot n\sigma^2 = \frac{\sigma^2}{n}
$$

The square root of this is the standard error, the standard deviation of the sample mean:

$$
\operatorname{SE} = \frac{\sigma}{\sqrt{n}}
$$

It says how far $\bar X$ typically lands from $\mu$. For heights with $\sigma = 7$ cm, a sample of 10 women gives a standard error of 2.2 cm, 100 women give 0.7 cm and 1,000 women 0.22 cm. The square root has a price: 4 times the data only halves the error, and 100 times the data makes it 10 times smaller. In practice $\sigma$ is unknown too, so the sample standard deviation $s$ takes its place.

The animation shows this happening. The population at the top has a lopsided shape, to show that none of this depends on the population being normal. Samples are drawn from it one after another, and the mean of each sample drops onto a stack. First every sample has 4 values, then 16. The means pile up around the population mean (dashed line) in both stacks, but with 4 times as many values per sample, the second stack is about half as wide.

<figure>
<div class="linear-maps single">
<sample-means label="A lopsided population curve at the top, with a tall hump around 3 and a smaller one around 6.5. Samples of blue dots fall from it onto a strip, a red mark shows each sample's mean, and the mean drops as a red dot onto a stack below. The first stack, for samples of 4, spreads from about 2 to 6. The second, for samples of 16, piles up more tightly around the dashed population mean at about 4"></sample-means>
</div>
<figcaption>Each sample's mean drops onto a stack. Means of samples of 16 pile up about half as wide around the population mean as means of samples of 4.</figcaption>
</figure>

## The law of large numbers

The law of large numbers says that if you average enough values, the sample mean gets as close to the population mean as you like. More precisely, for any small distance $\varepsilon$ (epsilon),

$$
P\big(|\bar X - \mu| > \varepsilon\big) \to 0 \quad \text{as } n \to \infty
$$

The probability that the sample mean misses $\mu$ by more than $\varepsilon$ shrinks to 0, however small $\varepsilon$ is. The previous section already shows why. $\bar X$ is centred on $\mu$, and its variance $\sigma^2 / n$ goes to 0, so its distribution gets squeezed onto the single point $\mu$.

The figure follows the share of cats as images are drawn one at a time from a population with $p = 0.58$. After a handful of draws, the share jumps around wildly, anywhere from 0 to 1. After 100 draws, it is usually within 0.1 of 0.58, and after 10,000 draws within about 0.01.

![Five lines showing the running share of cats over 10,000 draws, on a logarithmic x axis. Early on they jump between 0 and 1, and by a few thousand draws all of them have settled close to a dashed line at 0.58. A grey band, wide at the start, narrows around 0.58](./figures/running-mean.svg "Five runs of drawing images one at a time. Each line wanders at first and then settles on 0.58. The grey band is two standard errors on each side.")

This is why reading a [probability](/posts/probability/) as a frequency works. A probability of 0.58 means that about 58 picks in 100 give a cat, and the law of large numbers is the guarantee that the share really does settle there in the long run. The same goes for a fair die, whose [expected value](/posts/expectation-and-variance/) is 3.5: the average of many rolls settles there.

A common misreading is that the law balances things out. After ten dogs in a row, a cat is not "due", because each draw is independent of the earlier ones. The early excess of dogs is never corrected. It gets diluted by the thousands of draws that come after it, until it no longer moves the average.

## Why it matters for AI and data

Almost every number computed from data is a sample average standing in for an expected value. If you check 500 images from a large dataset by hand and find 15 with a wrong label, the error rate of the whole dataset is estimated as $15 / 500 = 0.03$. The average response time of a website over a day estimates its expected response time. The law of large numbers is what makes these estimates get better with more data, and the standard error says how good they are.

The same trick works in the other direction. When an expected value is hard to calculate, you can draw random samples and average them instead. This is called Monte Carlo estimation. For any function $f$,

$$
E[f(X)] \approx \frac{1}{n} \sum_{i=1}^{n} f(X_i)
$$

An integral can be turned into an expected value this way. If $X$ is uniform between 0 and 1, its density is 1 on that interval, so the integral formula for the expected value gives $E[f(X)] = \int_0^1 f(x) \, dx$, an ordinary [integral](/posts/integrals/). The integral of $e^{-x^2}$ from 0 to 1 has no simple formula, but it can be estimated by averaging $e^{-x^2}$ over random points. Averaging over 10,000 random points gives 0.7470, and the true value is 0.7468. The standard deviation of $e^{-X^2}$ is about 0.2, so with 10,000 points the standard error is $0.2 / \sqrt{10{,}000} = 0.002$, and this run happened to land even closer.

Monte Carlo pays off most with many variables. A [grid](/posts/integrals/#any-number-of-variables) with 10 points per variable needs 100 points in 2 dimensions but $10^{10}$ in 10, and averaging over random points is the way out. The law of large numbers is why it works. The error of a Monte Carlo estimate shrinks as $1 / \sqrt{n}$ whatever the number of variables, so random samples can handle integrals that a grid never could.

## When it fails

The law of large numbers only promises that $\bar X$ converges to the mean of the distribution the sample was really drawn from. If the sample isn't drawn from the population you care about, more data doesn't help. Take only the phone images from a dataset where 58 % of all images are cats but 70 % of the phone images are, and the share of cats settles on 0.7, not 0.58. Measure heights only at a basketball club, and the average settles on the height of basketball players. A biased sample converges, precisely, to the wrong number.

The law also needs the expected value to exist. Some distributions have so much weight far out in the tails that the integral for $E[X]$ doesn't converge. Then there is no $\mu$ to settle on, and the running mean never calms down, because every now and then one huge value drags it far away. Most data doesn't behave like this, but data with rare, extreme values can come close, and then averages settle much more slowly than $\sigma / \sqrt{n}$ suggests.

## Summary

A sample is the part of the population you actually see, and the sample mean and sample variance estimate the population's $\mu$ and $\sigma^2$. The sample mean is itself a random variable, centred on $\mu$, with a standard error of $\sigma / \sqrt{n}$. The law of large numbers says that with enough data the sample mean settles on $\mu$, as long as the sample comes from the right population. That is why averages over data can stand in for expected values.
