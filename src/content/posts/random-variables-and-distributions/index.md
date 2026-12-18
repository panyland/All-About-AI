---
title: "Random Variables and Distributions"
date: 2026-12-01
order: 17
description: ""
tags: []
stage: statistics
draft: false
---

In a [function](/posts/functions/), a variable such as $x$ stands for a number, and the function turns it into exactly one output, so the same input always gives the same result. A random variable is also a variable that stands for a number, and it can take a range of values or a set of separate values. The difference is that you don't choose its value. It is decided by chance, and each possible value comes with a probability.

Toss a coin three times and count the heads. The count is a random variable. It can be 0, 1, 2 or 3, and you don't know which until the tosses are done, but you can say how likely each value is. Random variables are usually written with capital letters, such as $X$, and the values they take with small letters, such as $x$. The list of possible values together with their probabilities is called the distribution of the random variable.

## Discrete random variables

A random variable is discrete when it can only take separate values that can be listed, like the faces of a die or a count of heads. Its distribution is then a list of values and their probabilities, often drawn as a bar chart. Since one of the values always comes up, the probabilities add up to 1.

A fair die is the simplest case. Each face from 1 to 6 comes up with the same probability, $P(X = x) = 1/6$.

The number of heads in three tosses is less even. The three tosses have $2 \times 2 \times 2 = 8$ equally likely results, such as HHT or THT. Only one of them, TTT, has no heads, and only HHH has three. One head can happen in three ways (HTT, THT, TTH), and so can two heads. So the distribution is

$$
P(X = 0) = \tfrac{1}{8}, \quad P(X = 1) = \tfrac{3}{8}, \quad P(X = 2) = \tfrac{3}{8}, \quad P(X = 3) = \tfrac{1}{8}
$$

![Two bar charts. Left: the six faces of a die, each with probability 1/6. Right: the number of heads in three coin tosses, with probabilities 1/8, 3/8, 3/8 and 1/8 for 0 to 3 heads](./figures/dice-coins.svg "Each value of a discrete random variable gets its own probability, and the bars add up to 1. The die spreads them evenly, the count of heads piles them up in the middle.")

## Continuous random variables

A random variable is continuous when it can take any value in a range, not only separate ones. A person's height is a good example. Pick one adult woman at random from a population, and her height could be 165 cm, 165.3 cm or 165.31 cm, with no gaps between the possible values.

This changes how probabilities work. With infinitely many possible values, the probability of any one exact value, such as exactly 165.000… cm, is 0. Probabilities only make sense for ranges, such as "between 158 and 172 cm".

Measure the heights of 1,000 women and draw a histogram, a bar chart where each bar counts the heights that fall into one 2.5 cm wide bin. With more and more people and narrower and narrower bins, the tops of the bars settle into a smooth curve. That curve is the probability density function, usually written $f(x)$.

The density works like the [area under a curve](/posts/integrals/). The probability that the height falls between $a$ and $b$ is the area under the density between those two points:

$$
P(a \le X \le b) = \int_a^b f(x) \, dx
$$

The total area under the curve is 1, because the height is certain to be something. The height of the curve at one point is not a probability on its own. It only says where values are packed tightly, and a probability always comes from an area.

![Left: a histogram of 1,000 heights with a bell-shaped curve over it. Right: the same curve with the area between 158 and 172 cm shaded, labelled area about 0.68](./figures/height-density.svg "The histogram of many heights follows the density curve. The shaded area is the probability that a randomly picked height falls between 158 and 172 cm.")

For adult women in many countries, heights follow this bell shape, with the centre around 165 cm. About 68 % of women are between 158 and 172 cm, so that is the probability that a randomly picked woman is in that range.

The density is an ordinary function that can be written out. This bell shape is called the normal distribution, and its density is

$$
f(x) = \frac{1}{\sigma \sqrt{2\pi}} \, e^{-\frac{(x - \mu)^2}{2\sigma^2}}
$$

where $\mu$ (the Greek letter mu) sets the centre of the bell and $\sigma$ (sigma) sets how wide it is. $\mu$ and $\sigma$ are the parameters of the distribution, fixed numbers that pick one bell out of all possible ones. For the heights, $\mu = 165$ cm and $\sigma = 7$ cm. The curve in the figure is exactly this function, and the area of 0.68 is its integral from 158 to 172.

Every distribution has parameters like this, though not the same ones. The distribution of the number of heads, for example, is set by two parameters, the number of tosses and the probability of heads on each toss. Change the parameters and the shape of the distribution changes with them.

## The cumulative distribution function

One more way to describe a distribution works for both kinds of random variables. The cumulative distribution function gives the probability that the variable is at most some value:

$$
F(x) = P(X \le x)
$$

It is a running total. For the three coin tosses, $F(1) = \tfrac{1}{8} + \tfrac{3}{8} = \tfrac{1}{2}$, the probability of at most one head. For a continuous variable, it is the area under the density from the far left up to $x$, and since the curve for height is symmetric around 165 cm, $F(165) = 0.5$. Going the other way, the slope of $F$ is the density, as differentiating an area [gives back the curve](/posts/integrals/).

![Two plots of the cumulative distribution function. Left: a staircase for the number of heads in three tosses, jumping to 1/8, 1/2, 7/8 and 1 at 0, 1, 2 and 3 heads. Right: a smooth S-shaped curve for height, passing 0.5 at 165 cm](./figures/cdf.svg "The cumulative distribution function only goes up. For a discrete variable it jumps at each value, by that value's probability, and for a continuous one it rises smoothly, steepest where the density is tallest.")

## Common distributions

Some shapes come up so often that they have their own names. Each one fits a certain kind of random variable:

- **Uniform**: every value is equally likely, like the faces of a fair die. It also has a continuous version, a value picked evenly anywhere in a range.
- **Bernoulli**: a single yes-or-no outcome, like one coin toss or whether one image is AI-generated.
- **Binomial**: the number of yes outcomes in a fixed number of independent tries, like the heads in three tosses.
- **Categorical**: one outcome out of several classes, like the label of an image when there are more than two labels.
- **Multinomial**: how many times each class comes up in a fixed number of independent tries, like the number of cats, dogs and birds among 10 picked images. It is to the categorical what the binomial is to the Bernoulli.
- **Poisson**: how many times something happens in a fixed stretch of time, when the events happen independently at a steady average rate, like the number of requests a website gets in one minute. Unlike the binomial, there is no fixed number of tries, so the count has no upper limit.
- **Normal**: the bell shape of the height example. It shows up whenever a value is the sum of many small independent effects, which is why it fits heights, measurement errors and many other quantities.

Each of these has its own formula, like the normal density above. For a discrete distribution, the formula gives the probability of each value, and for a continuous one, it gives the density. There are many more distributions than the ones listed here. The normal distribution is the most important of them, and it is the one most of statistics leans on.

A random variable turns the outcome of something random into a number, and its distribution says how likely each value is. For a discrete variable, the probabilities sit on separate values. For a continuous one, they come from areas under a density curve.
