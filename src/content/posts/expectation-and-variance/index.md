---
title: "Expectation and Variance"
date: 2026-12-01
order: 18
description: ""
tags: []
stage: statistics
draft: false
---

A distribution lists every value a random variable can take and how likely each one is. That is often more detail than you need. Two numbers sum up most of it: the expected value, which says where the distribution is centred, and the variance, which says how spread out it is around that centre. The [normal density](/posts/random-variables-and-distributions/) has two parameters, $\mu$ and $\sigma$. They turn out to be the expected value and the square root of the variance.

## Expected value

The expected value of a random variable is the average of its values, each weighted by its probability. It is written $E[X]$, or often $\mu$:

$$
E[X] = \sum_x x \, P(X = x)
$$

The sum runs over every value $x$ the variable can take. For a fair die, each face has probability $1/6$:

$$
E[X] = 1 \cdot \tfrac{1}{6} + 2 \cdot \tfrac{1}{6} + 3 \cdot \tfrac{1}{6} + 4 \cdot \tfrac{1}{6} + 5 \cdot \tfrac{1}{6} + 6 \cdot \tfrac{1}{6} = 3.5
$$

A die can never show 3.5, so the expected value isn't a value you expect to see on one roll. It is the long-run average: roll the die many times, and the average of all the rolls settles close to 3.5. If the bars of the distribution were weights on a seesaw, the expected value is the point where the seesaw balances.

For the number of heads in three coin tosses, the probabilities of 0, 1, 2 and 3 heads are $\tfrac{1}{8}$, $\tfrac{3}{8}$, $\tfrac{3}{8}$ and $\tfrac{1}{8}$, so

$$
E[X] = 0 \cdot \tfrac{1}{8} + 1 \cdot \tfrac{3}{8} + 2 \cdot \tfrac{3}{8} + 3 \cdot \tfrac{1}{8} = \tfrac{12}{8} = 1.5
$$

For a continuous random variable, there are no separate values to add up. The sum becomes an integral, and the probability of each value becomes the density, the same switch as with [integrals](/posts/integrals/):

$$
E[X] = \int x \, f(x) \, dx
$$

For the normal distribution, this integral comes out as exactly $\mu$. The bell is symmetric around $\mu$, so that is where it balances. For the heights of adult women, which are normal with $\mu = 165$ cm, the expected value is 165 cm.

## Variance

Two distributions can have the same expected value and still look very different. One can be packed tightly around its centre, the other spread wide. The variance measures that spread, and it is built in three steps:

1. Take the distance of each value from the mean, $x - \mu$. Values below the mean give a negative distance, values above it a positive one.
2. Square each distance. This gets rid of the negative signs, so a value 2 below the mean counts the same as a value 2 above it, and large distances count much more than small ones.
3. Take the expected value of the squared distances, weighting each one by its probability, like the expected value above.

Written as one formula, the variance is the expected squared distance from the mean:

$$
\operatorname{Var}(X) = E\big[(X - \mu)^2\big] = \sum_x (x - \mu)^2 \, P(X = x)
$$

The squaring in step 2 is needed. Without it, the distances below and above the mean cancel out, and their average is always exactly 0. That is what the mean being the balance point means.

For the die, with $\mu = 3.5$:

| face | distance $x - \mu$ | squared $(x - \mu)^2$ |
| ---: | ---: | ---: |
| 1 | −2.5 | 6.25 |
| 2 | −1.5 | 2.25 |
| 3 | −0.5 | 0.25 |
| 4 | 0.5 | 0.25 |
| 5 | 1.5 | 2.25 |
| 6 | 2.5 | 6.25 |

The distances add up to 0, as they should. Each face has probability $1/6$, so the variance is the plain average of the last column, $17.5 / 6 \approx 2.92$.

![Left: arrows from the mean 3.5 to each face of the die, three pointing left with lengths 2.5, 1.5 and 0.5 and three pointing right with the same lengths. Right: bars of the squared distances 6.25, 2.25, 0.25, 0.25, 2.25 and 6.25, with a dashed line at their average 2.92](./figures/variance-steps.svg "The distances from the mean cancel out, but once squared they are all positive. Their average is the variance.")

The variance is in squared units. For heights in cm, it would be in cm², which is hard to picture. Taking the square root brings it back to the original units, and that is the standard deviation, written $\sigma$:

$$
\sigma = \sqrt{\operatorname{Var}(X)}
$$

For the die, $\sigma = \sqrt{2.92} \approx 1.71$. Roughly, a typical roll lands about 1.7 away from 3.5.

For the normal distribution, the variance comes out as $\sigma^2$, so its parameter $\sigma$ is exactly the standard deviation. That is why the heights are described with $\mu = 165$ cm and $\sigma = 7$ cm, and why the range from 158 to 172 cm, one standard deviation on each side of the mean, holds about 68 % of the women.

## The main distributions

Each of the [common distributions](/posts/random-variables-and-distributions/#common-distributions) has its own formula, and from the formula, its expected value and variance follow. Every distribution also has parameters that control its shape. Change them, and the shape changes, and the expected value and variance change with it.

The animations below move the parameters of each distribution through a few values. The dashed red line marks the mean, and the shaded range runs from one standard deviation below the mean to one above it.

### Bernoulli

A Bernoulli random variable is a single yes-or-no outcome, written as 1 for yes and 0 for no. Its one parameter is $p$, the probability of a yes:

$$
P(X = 1) = p, \qquad P(X = 0) = 1 - p
$$

The expected value is $0 \cdot (1 - p) + 1 \cdot p = p$. The variance follows from the same three steps, and simplifies to

$$
E[X] = p, \qquad \operatorname{Var}(X) = p(1 - p)
$$

The variance is largest at $p = 0.5$, where the outcome is hardest to guess, and shrinks towards 0 as $p$ gets close to 0 or 1 and the outcome becomes almost certain.

<figure>
<div class="linear-maps single">
<dist-plot kind="bernoulli" label="A Bernoulli distribution as p moves from 0.5 to 0.2, then to 0.9 and back. The two bars trade height, the mean line follows p, and the shaded spread is widest at p = 0.5"></dist-plot>
</div>
<figcaption>As p changes, the mean follows it. The spread is largest when yes and no are equally likely.</figcaption>
</figure>

### Binomial

A binomial random variable counts the yes outcomes in $n$ independent tries, each with the same probability $p$. The probability of exactly $k$ yes outcomes is

$$
P(X = k) = \binom{n}{k} \, p^k (1 - p)^{n - k}
$$

The part $p^k (1 - p)^{n - k}$ is the probability of one particular order of $k$ yes outcomes and $n - k$ no outcomes, by the [product rule](/posts/probability/). The binomial coefficient $\binom{n}{k}$, read "n choose k", counts how many such orders there are:

$$
\binom{n}{k} = \frac{n!}{k! \, (n - k)!}
$$

where $n!$ (n factorial) is $1 \cdot 2 \cdot 3 \cdots n$. For one head in three tosses, there are $\binom{3}{1} = 3$ orders (HTT, THT, TTH), each with probability $\tfrac{1}{2} \cdot \tfrac{1}{2} \cdot \tfrac{1}{2} = \tfrac{1}{8}$, which gives the $\tfrac{3}{8}$ from before.

$$
E[X] = np, \qquad \operatorname{Var}(X) = np(1 - p)
$$

The expected value is what you would guess: $n$ tries with a yes chance of $p$ each give $np$ yes outcomes on average. For three tosses that is $3 \times 0.5 = 1.5$, the same as computed above, and the variance is $3 \times 0.5 \times 0.5 = 0.75$.

<figure>
<div class="linear-maps single">
<dist-plot kind="binomial" label="A binomial distribution with n = 10 as p moves from 0.5 to 0.2, then to 0.8 and back. The bars and the mean line move with p, and the spread is widest at p = 0.5"></dist-plot>
</div>
<figcaption>With 10 tries, the mean is 10p, so it moves with p. The spread is widest at p = 0.5 and narrows as p moves towards 0 or 1.</figcaption>
</figure>

### Poisson

A Poisson random variable counts events in a fixed stretch of time, when they happen independently at a steady average rate. Its one parameter is that rate, written $\lambda$ (the Greek letter lambda). If a website gets on average 4 requests per minute, the number of requests in one minute is Poisson with $\lambda = 4$. The probability of exactly $k$ events is

$$
P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!}
$$

$$
E[X] = \lambda, \qquad \operatorname{Var}(X) = \lambda
$$

The expected value is the rate itself, which is what the rate means. The variance being equal to it is special to the Poisson: the more events you expect, the more the count varies. The standard deviation is $\sqrt{\lambda}$, so with 4 requests per minute on average, a typical minute is off by about 2.

<figure>
<div class="linear-maps single">
<dist-plot kind="poisson" label="A Poisson distribution as lambda grows from 1 to 4 and 10 and back. The mean moves right with lambda, and the shaded spread gets wider"></dist-plot>
</div>
<figcaption>As the rate grows, the mean and the variance grow together, and the shape becomes more symmetric.</figcaption>
</figure>

### Uniform

A continuous uniform random variable is equally likely to fall anywhere between two numbers $a$ and $b$. Its density is flat over that range and 0 outside it:

$$
f(x) = \frac{1}{b - a} \quad \text{for } a \le x \le b
$$

The height $1/(b - a)$ makes the total area 1, since the rectangle is $b - a$ wide. The expected value is the middle of the range, and the variance grows with the square of its width:

$$
E[X] = \frac{a + b}{2}, \qquad \operatorname{Var}(X) = \frac{(b - a)^2}{12}
$$

For a number picked evenly between 0 and 1, the expected value is $\int_0^1 x \, dx = \tfrac{1}{2}$, and the variance is $\tfrac{1}{12}$, so the standard deviation is about 0.29.

<figure>
<div class="linear-maps single">
<dist-plot kind="uniform" label="A uniform density as its range moves from 0 to 1, to 1.5 to 2.5, then widens to 0 to 3 and returns. The rectangle gets lower as it gets wider, and the mean stays in the middle"></dist-plot>
</div>
<figcaption>The density stays flat, but a wider range makes it lower, so the total area stays 1. The mean is always in the middle.</figcaption>
</figure>

### Normal

The density of the normal distribution is

$$
f(x) = \frac{1}{\sigma \sqrt{2\pi}} \, e^{-\frac{(x - \mu)^2}{2\sigma^2}}
$$

$$
E[X] = \mu, \qquad \operatorname{Var}(X) = \sigma^2
$$

Here the two parameters are directly the expected value and the standard deviation, and each controls one thing. Changing $\mu$ slides the bell left or right without changing its shape. Changing $\sigma$ makes it wider and flatter or narrower and taller, while the total area stays 1. Whatever the values, the range from $\mu - \sigma$ to $\mu + \sigma$ always holds about 68 % of the probability.

<figure>
<div class="linear-maps single">
<dist-plot kind="normal" label="A normal density curve. First the mean slides from 0 to 2, then to −1.5 and back to 0 while the shape stays the same. Then the standard deviation grows to 2, making the bell wide and flat, and shrinks to 0.6, making it narrow and tall. The shaded area within one standard deviation of the mean is always 68 %"></dist-plot>
</div>
<figcaption>Changing μ moves the bell, changing σ widens or narrows it. The shaded area within one standard deviation of the mean stays at 68 %.</figcaption>
</figure>

## Summary

| distribution | parameters | expected value | variance |
| --- | --- | --- | --- |
| Bernoulli | $p$ | $p$ | $p(1 - p)$ |
| binomial | $n$, $p$ | $np$ | $np(1 - p)$ |
| Poisson | $\lambda$ | $\lambda$ | $\lambda$ |
| uniform | $a$, $b$ | $(a + b)/2$ | $(b - a)^2 / 12$ |
| normal | $\mu$, $\sigma$ | $\mu$ | $\sigma^2$ |

The expected value is where a distribution balances, and the variance is the average squared distance from that point. Together they say where a random variable usually lands and how far it tends to stray.
