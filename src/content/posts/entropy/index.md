---
title: "Entropy"
date: 2026-12-02
order: 25
description: ""
tags: []
stage: statistics
draft: false
---

Entropy is a single number that says how uncertain a distribution is, or equivalently, how much you learn on average when you see the outcome. The [variance](/posts/expectation-and-variance/) comes close to this, but it only works for numbers. A label that is cat or dog, or an image source that is phone, AI or scanner, has no mean and no spread, yet it can clearly be more or less predictable. Entropy works for any distribution. Its two relatives, cross-entropy and KL divergence, measure how far a guessed distribution is from the true one, and making that distance small turns out to be exactly what maximum likelihood does.

## Surprise

Start with a single outcome. If it was certain to happen, seeing it tells you nothing. If it was unlikely, seeing it is a surprise and tells you a lot. So a measure of surprise should be 0 for probability 1 and grow as the probability shrinks. It should also add up: two independent outcomes have probabilities that multiply, by the [product rule](/posts/probability/), and the surprise of seeing both should be the sum of the two surprises.

The [logarithm](/posts/functions/) is the function that turns products into sums, so the surprise of an outcome with probability $p$ is defined as

$$
-\log_2 p
$$

$\log_2$ is the logarithm in base 2. It answers "what power of 2 gives $x$?", so $\log_2 8 = 3$ and $\log_2 \tfrac{1}{8} = -3$. The minus sign makes the surprise positive, and it is measured in bits. A fair coin landing heads has probability 1/2 and carries 1 bit of surprise. Two heads in a row have probability 1/4 and carry 2 bits, one per coin. An outcome with probability 1/8 carries 3 bits, and a certain one carries 0.

## Entropy

The entropy of a distribution is its expected surprise, the surprise of each outcome weighted by its probability, exactly as in the definition of the expected value:

$$
H(p) = -\sum_x p(x) \log_2 p(x)
$$

A fair coin has entropy $-(0.5 \log_2 0.5 + 0.5 \log_2 0.5) = 1$ bit. A coin that lands heads 90 % of the time has only 0.47 bits: most flips go as expected and carry little surprise, and the rare tails can't make up for it. A coin that always lands heads has entropy 0, because nothing is uncertain. A cat/dog label for images of which 58 % are cats has 0.98 bits, very close to the maximum of a fair coin.

![Left: the surprise −log₂ p falling from very high values near p = 0 through 3 bits at p = 1/8 and 1 bit at p = 1/2 to 0 bits at p = 1. Right: the entropy of a yes/no outcome, a hump that is 0 at p = 0 and p = 1 and peaks at 1 bit at p = 0.5, with points at p = 0.58 (0.98 bits) and p = 0.9 (0.47 bits)](./figures/surprise-entropy.svg "Rare outcomes carry more surprise. Entropy, the average surprise, is largest when both outcomes are equally likely and 0 when one is certain.")

The same holds with more outcomes. Entropy is largest when all outcomes are equally likely, because then nothing can be predicted. A fair die has entropy $\log_2 6 \approx 2.58$ bits, and in general $k$ equally likely outcomes have $\log_2 k$ bits.

## What a bit means

The unit has a concrete meaning. Say you have to send the source of each image in a large dataset as a string of 0s and 1s, and the sources have these probabilities:

| source | probability | code | length (bits) |
| --- | ---: | --- | ---: |
| phone | 1/2 | 0 | 1 |
| AI | 1/4 | 10 | 2 |
| scanner | 1/8 | 110 | 3 |
| screenshot | 1/8 | 111 | 3 |

With four sources, a fixed code needs 2 bits each, 00, 01, 10 and 11. The code in the table does better, by giving the common source a short code and the rare ones longer codes. No code word is the start of another, so a long string of them can still be read back without gaps. On average it uses

$$
\tfrac{1}{2} \cdot 1 + \tfrac{1}{4} \cdot 2 + \tfrac{1}{8} \cdot 3 + \tfrac{1}{8} \cdot 3 = 1.75 \text{ bits}
$$

which is exactly the entropy of the distribution. Each code length is the surprise of its source, $-\log_2 \tfrac{1}{2} = 1$, $-\log_2 \tfrac{1}{4} = 2$ and so on. This is no coincidence. Entropy is the shortest possible average length of any such code, and here the probabilities are powers of 1/2, so the limit is reached exactly. Entropy is the number of yes/no answers you need, on average, to learn the outcome.

## Cross-entropy

Now say you don't know the true probabilities $p$, and build the code from a guess $q$ instead, giving each source a code of length $-\log_2 q(x)$. The data still comes from $p$, so the average length is

$$
H(p, q) = -\sum_x p(x) \log_2 q(x)
$$

This is the cross-entropy of $q$ relative to $p$, the average surprise you experience if you expect $q$ while the world follows $p$. If you guess that all four sources are equally likely, $q = \tfrac{1}{4}$ for each, every code is 2 bits long and the cross-entropy is 2 bits, a quarter of a bit more than necessary. If you guess $q = (0.7, 0.1, 0.1, 0.1)$, too confident about phones, the cross-entropy is 1.92 bits.

The cross-entropy is never smaller than the entropy, $H(p, q) \geq H(p)$, and the two are equal only when $q = p$. A wrong guess always costs extra bits.

## KL divergence

The extra cost has its own name, the Kullback–Leibler divergence, or KL divergence for short:

$$
D_{\mathrm{KL}}(p \,\|\, q) = H(p, q) - H(p) = \sum_x p(x) \log_2 \frac{p(x)}{q(x)}
$$

It measures how far the guess $q$ is from the truth $p$, in bits per outcome. It is 0 when $q = p$ and positive otherwise. For the uniform guess it is $2 - 1.75 = 0.25$ bits, and for the too-confident one 0.17 bits.

<figure>
<div class="linear-maps single">
<entropy-plot label="Bars for four image sources, phone, AI, scanner and screenshot. Dashed outlines show the true probabilities 1/2, 1/4, 1/8 and 1/8. Blue bars show a guess that starts uniform, moves to match the true probabilities, then becomes too confident about phones, then reversed, then uniform again. A bar of bits below stays at 1.75 bits of entropy in blue, with a red part for the KL divergence that shrinks to nothing when the guess matches and grows when it doesn't"></entropy-plot>
</div>
<figcaption>A guessed distribution against the true one. The cross-entropy is the entropy plus the KL divergence, and the KL divergence disappears only when the guess matches.</figcaption>
</figure>

Two caveats. First, KL divergence is not a true distance, because swapping the two distributions gives a different number. With $p$ the true distribution and $q = (0.7, 0.1, 0.1, 0.1)$, $D_{\mathrm{KL}}(p \,\|\, q) = 0.17$ bits, but $D_{\mathrm{KL}}(q \,\|\, p) = 0.14$ bits. The order matters: the first distribution is the one the data actually comes from.

Second, if the guess gives probability 0 to something that does happen, the surprise $-\log_2 0$ is infinite, and so are the cross-entropy and the KL divergence. [Maximum likelihood](/posts/maximum-likelihood-estimation/) ran into this with 3 cats in 3 images, where $\hat p = 1$. Under that estimate, the first dog would be infinitely surprising. [Bayesian inference](/posts/bayesian-inference/) gave the next image a 0.8 probability of being a cat instead, so a dog carries a surprise of $-\log_2 0.2 \approx 2.3$ bits, large but finite.

## Back to the likelihood

Maximum likelihood picks the parameter that makes the observed data most probable, and takes the logarithm to turn the product of probabilities into a sum. Take that log-likelihood, flip its sign and divide by the number of observations, and you get the average surprise of the data under the guessed distribution:

$$
-\frac{1}{n} \log_2 L(q) = -\frac{1}{n} \sum_{i=1}^{n} \log_2 q(x_i)
$$

For a sample of 10 images with 7 cats and 3 dogs, the sum has 7 terms of $\log_2 q$ and 3 of $\log_2 (1 - q)$, so the average is $-(0.7 \log_2 q + 0.3 \log_2 (1 - q))$. This is exactly the cross-entropy between the sample's own distribution, 70 % cats and 30 % dogs, and the guess $q$. Maximising the likelihood is the same as minimising this cross-entropy. The minimum is at $q = 0.7$, where the cross-entropy equals the entropy of the sample, 0.88 bits, and the KL divergence is 0.

So maximum likelihood is the guess whose KL divergence from the data is smallest. By the [law of large numbers](/posts/sampling-and-the-law-of-large-numbers/), the average surprise over a large sample settles on its expected value, the cross-entropy relative to the true distribution. So with enough data, maximising the likelihood finds the $q$, among the ones allowed, that is closest to the truth in the KL sense.

The base of the logarithm doesn't change any of this. Maximum likelihood is usually worked out with $\ln$, and $\ln x = \log_2 x \cdot \ln 2$, so switching bases only multiplies everything by a constant. The surprise is then measured in units called nats instead of bits, and the minimum stays in the same place.

The same holds for continuous data, with densities in place of probabilities. Under normal noise, the negative log-likelihood is the [sum of squared misses](/posts/maximum-likelihood-estimation/#least-squares-is-maximum-likelihood), up to constants. So least squares is also a cross-entropy minimisation, with a normal distribution as the guess. The sample mean, the sample share, least squares and the maximum likelihood estimate are all the same idea, finding the guess that is least surprised by the data.

## Summary

The surprise of an outcome is $-\log_2$ of its probability, and entropy is the average surprise of a distribution, the number of bits needed on average to describe its outcomes. Cross-entropy is the average surprise when you expect one distribution and the data follows another, and the KL divergence is the extra cost of that mismatch, 0 only when the two agree. Maximising the likelihood is the same as minimising the cross-entropy between the data and the guess, which ties entropy to every estimate in the earlier notes.
