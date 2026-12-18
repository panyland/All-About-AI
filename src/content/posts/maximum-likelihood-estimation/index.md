---
title: "Maximum Likelihood Estimation"
date: 2026-12-02
order: 22
description: ""
tags: []
stage: statistics
draft: false
---

Maximum likelihood estimation picks the parameter values under which the data you actually observed is most probable. Estimating a population mean with the [sample mean](/posts/sampling-and-the-law-of-large-numbers/) is the natural thing to do. But a distribution can have parameters that aren't means, and for those, "natural" gives no answer. Maximum likelihood is a general recipe that works for any distribution with any parameters. Applied to the familiar cases, it gives back the sample mean, the sample share and even least squares.

## Likelihood

Check 10 images and find 7 cats and 3 dogs. Suppose each image is a cat with some probability $p$, independently of the others. By the [product rule](/posts/probability/), this exact sequence of 7 cats and 3 dogs then has probability

$$
L(p) = p^7 (1 - p)^3
$$

Read with $p$ fixed, this is a probability, the chance of the data. Read the other way round, with the data fixed and $p$ varying, the same formula is called the likelihood. It says how well each value of $p$ explains the data you actually have. A few values:

| $p$ | $L(p) = p^7 (1-p)^3$ |
| ---: | ---: |
| 0.3 | 0.000075 |
| 0.5 | 0.00098 |
| 0.7 | 0.00222 |
| 0.9 | 0.00048 |

All the numbers are small, because any one exact sequence of 10 images is unlikely. What matters is how they compare. Under $p = 0.7$, the data is about 2.3 times as probable as under $p = 0.5$, and 30 times as probable as under $p = 0.3$. The maximum likelihood estimate is the $p$ with the highest likelihood of all, written $\hat p$.

The likelihood is not a probability distribution over $p$. It doesn't add up to 1 over all values of $p$, and $L(0.7) = 0.0022$ does not mean that $p = 0.7$ has probability 0.0022. It is only a way to compare values of $p$ against each other.

## Finding the maximum

The likelihood curve peaks at $p = 0.7$. To find the peak exactly, the tool is the [derivative](/posts/derivatives/): at the top of a smooth curve, it is zero.

Before taking the derivative, it helps to take the logarithm. The function $\ln$ [turns a product into a sum](/posts/functions/), so the log-likelihood is

$$
\ln L(p) = 7 \ln p + 3 \ln(1 - p)
$$

The logarithm always grows when its input grows, so $\ln L$ peaks at exactly the same $p$ as $L$. The sum is also much easier to work with than the product. With 1,000 images, the likelihood is a product of 1,000 probabilities, and [such a product](/posts/probability/#independence-and-the-product-rule) shrinks so fast that a computer can't even store it. Its logarithm is an ordinary number.

![Left: the likelihood curve, rising from 0 to a peak of about 0.0022 at p = 0.7 and falling back to 0 at p = 1, with dots at p = 0.3, 0.5 and 0.9. Right: the log-likelihood, a curve that rises steeply from the left, flattens to a peak at p = 0.7 and drops steeply near p = 1](./figures/likelihood-curve.svg "The likelihood and the log-likelihood have their peak at the same place, p = 0.7.")

The derivative of $\ln p$ is $1/p$, and by the [chain rule](/posts/the-chain-rule/), the derivative of $\ln(1 - p)$ is $-1/(1 - p)$. Setting the derivative to zero:

$$
\frac{7}{p} - \frac{3}{1 - p} = 0 \quad\Rightarrow\quad 7(1 - p) = 3p \quad\Rightarrow\quad \hat p = \frac{7}{10} = 0.7
$$

With $k$ cats in $n$ images, the same steps give $\hat p = k/n$, the share of cats in the sample. Maximum likelihood comes back with the obvious answer, which is a good sign, because it now has a reason behind it.

## More data, a sharper peak

The animation draws images one at a time from a population where the true $p$ is 0.58, and redraws the likelihood after each one. The curve is scaled so that its peak always has the same height. With no data, every $p$ explains the data equally well, and the curve is flat. After a few images, the peak jumps around, and the curve is wide, so many values of $p$ are still nearly as good as the best one. As the images pile up, the peak settles near 0.58 and the curve gets narrower. This is the [law of large numbers](/posts/sampling-and-the-law-of-large-numbers/), seen through the likelihood.

<figure>
<div class="linear-maps single">
<likelihood-plot label="A strip of the latest drawn images, blue for cat and grey for dog, above a likelihood curve over p from 0 to 1. The curve starts flat, becomes a wide hump after a few draws, and narrows into a tall bell around 0.58 as 1,000 images are drawn. A red line marks its peak, and a dashed normal curve fits it more and more closely"></likelihood-plot>
</div>
<figcaption>The likelihood of p as images are drawn one at a time. The peak settles near the true value 0.58, and the curve narrows into the dashed normal bell.</figcaption>
</figure>

The dashed curve is a normal bell centred on the peak, and as the data grows, the likelihood fits it almost exactly. The reason is that near its peak, the log-likelihood is shaped like an upside-down parabola, and $e$ to the power of an upside-down parabola has exactly the bell shape of the [normal density](/posts/random-variables-and-distributions/). How sharply the parabola bends sets the width of the bell. Working it out takes the derivative of the derivative, so the details are left out, but the width comes out as

$$
\sqrt{\frac{\hat p (1 - \hat p)}{n}}
$$

This is exactly the [standard error of the sample share](/posts/central-limit-theorem/). After 1,000 images with 583 cats, it is 0.016, the same width the central limit theorem gave. The two views agree: the log-likelihood is a sum of $n$ independent terms, one per image, so the central limit theorem applies to it. For large samples, and under some mild conditions on the distribution, maximum likelihood estimates in general are approximately normal around the true value, and the width of the likelihood peak is their standard error.

## Other distributions

The same recipe works for every [distribution seen so far](/posts/expectation-and-variance/). For a Poisson distribution, say the number of requests a website gets per minute, observe the counts $k_1, \dots, k_n$ over $n$ minutes. Each count has probability $\lambda^{k_i} e^{-\lambda} / k_i!$, so the log-likelihood is

$$
\ln L(\lambda) = \sum_{i=1}^{n} \big( k_i \ln \lambda - \lambda - \ln k_i! \big)
$$

The last term doesn't depend on $\lambda$, so it doesn't move the peak. Setting the derivative to zero gives $\sum k_i / \lambda - n = 0$, so $\hat \lambda$ is the average count. Counts of 3, 6, 4, 2 and 5 requests give $\hat \lambda = 20 / 5 = 4$ requests per minute.

For continuous data, the probabilities are replaced by densities. For heights that follow a normal distribution with unknown $\mu$ and $\sigma$, the log-likelihood of $n$ heights $x_1, \dots, x_n$ is the sum of the logarithms of the normal density:

$$
\ln L(\mu, \sigma) = -n \ln \sigma - \frac{1}{2\sigma^2} \sum_{i=1}^{n} (x_i - \mu)^2 + \text{constant}
$$

There are now two parameters, so the peak is where both partial derivatives are zero, the [flat point](/posts/partial-derivatives-and-the-gradient/) of the surface. The partial derivative with respect to $\mu$ gives $\hat \mu = \bar x$, the sample mean. The one with respect to $\sigma$ gives

$$
\hat \sigma^2 = \frac{1}{n} \sum_{i=1}^{n} (x_i - \bar x)^2
$$

This is the sample variance, but divided by $n$, not $n - 1$. For five women with heights 158, 171, 163, 169 and 160 cm, it gives $126.8 / 5 = 25.4$ cm², where the [$n - 1$ version](/posts/sampling-and-the-law-of-large-numbers/#sample-mean-and-sample-variance) gives 31.7 cm². So maximum likelihood comes out slightly too small on average, because the distances are measured from $\bar x$, which sits in the middle of the sample. With large samples the difference vanishes, but it shows that the most likely value and the value that is right on average are not always the same.

With several variables, such as height and weight together, the same steps give the sample mean of each variable and the sample [covariance matrix](/posts/covariance-and-correlation/), again divided by $n$.

## Least squares is maximum likelihood

Look at the log-likelihood of the heights again. For any fixed $\sigma$, the only part that depends on $\mu$ is $-\sum (x_i - \mu)^2$. Making the likelihood as large as possible is the same as making the sum of squared distances as small as possible. Maximum likelihood under a normal distribution is a least squares problem.

This carries over to lines. [Least squares](/posts/least-squares/) fitted a line $y = c + mt$ to the four points $(0, 1)$, $(1, 2)$, $(2, 2)$ and $(3, 4)$, by making the sum of the squared misses as small as possible. It gave no reason for squaring the misses, other than that it worked. Maximum likelihood gives the reason. Suppose each $y$ is the line's value plus random noise from a normal distribution with mean 0 and standard deviation $\sigma$:

$$
y_i = c + m t_i + \varepsilon_i
$$

Then each $y_i$ is normal with mean $c + m t_i$, and the log-likelihood is

$$
\ln L(c, m) = -\frac{1}{2\sigma^2} \sum_{i=1}^{4} \big(y_i - c - m t_i\big)^2 + \text{constant}
$$

The sum is exactly the squared length $\|A\mathbf{x} - \mathbf{b}\|^2$ that least squares minimises. So the most likely line is the least squares line, $c = 0.9$ and $m = 0.9$, found with the normal equations $A^T A \hat{\mathbf{x}} = A^T \mathbf{b}$. The projection from linear algebra and the likelihood from statistics are two routes to the same answer. The noise level can be estimated too: $\hat \sigma^2$ is the average squared miss, $(0.1^2 + 0.2^2 + 0.7^2 + 0.4^2)/4 = 0.175$, so $\hat \sigma \approx 0.42$.

![The four data points and the line y = 0.9 + 0.9t. At each t from 0 to 3, a sideways normal bell is drawn around the line, showing where the y value is likely to land. Each point lies inside its bell](./figures/line-noise.svg "Each y is the line's value plus normal noise. The line that makes the four points most probable is the least squares line.")

The same goes for the sample mean. Fitting a constant $\mu$ to the heights is the least squares problem where $A$ is a single column of ones. The normal equations then read $n\mu = \sum x_i$, which gives the sample mean once more.

## When there's no formula

In all the examples so far, setting the derivative to zero gave an equation that could be solved by hand. That is the exception. For most distributions and most combinations of parameters, the equations can't be solved with a formula, and the peak has to be found numerically.

The tool is the [gradient](/posts/partial-derivatives-and-the-gradient/). The gradient of the log-likelihood points in the direction where it grows fastest, so start from some guess for the parameters, take a small step along the gradient, and repeat. Each step climbs the log-likelihood surface, and when the gradient becomes zero, the climb has reached a peak. Finding the maximum likelihood estimate becomes a matter of walking uphill.

## Limits

Maximum likelihood takes the data at face value. Check 3 images and find 3 cats, and $\hat p = 3/3 = 1$. The estimate then says that a dog is impossible, which 3 images can't really show. With small samples, the most likely value can be far from the truth, and the estimate says nothing about how uncertain it is unless you also look at the width of the likelihood.

It also depends on the chosen distribution being right. Least squares is maximum likelihood only if the noise is normal. If the data has occasional large errors, a normal distribution treats them as nearly impossible, and the squared misses let a single bad point pull the whole line towards it. A different noise distribution would give a different estimate, so the result is only as good as the assumptions behind it.

## Summary

Maximum likelihood picks the parameter values that make the observed data most probable. Take the logarithm, turning the product of probabilities into a sum, and find where its derivative is zero. For the Bernoulli, Poisson and normal distributions, this gives the sample share, the sample mean and the sample variance, and for a line with normal noise, it gives least squares. With more data, the likelihood peak narrows into a normal bell whose width is the standard error, the same one the central limit theorem gives.
