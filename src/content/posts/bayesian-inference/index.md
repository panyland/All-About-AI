---
title: "Bayesian Inference"
date: 2026-12-02
order: 24
description: ""
tags: []
stage: statistics
draft: false
---

Bayesian inference treats an unknown parameter as something you can be more or less sure about, and describes that with a probability distribution over its possible values. The data then updates the distribution through Bayes' theorem. This is a different starting point from maximum likelihood and confidence intervals. There, a parameter such as the share $p$ of cats among a population of images is a fixed number, and probabilities only describe the data, in the frequency sense: how often a sample would come out a certain way. [Bayes' theorem](/posts/bayes-theorem/) comes with a second reading of probability, how sure you are about one particular case. Bayesian inference applies that reading to the parameter itself.

## Why another approach

Say a new annotator has labelled a large batch of images, and you check 20 of their labels by hand. 3 are wrong. [Maximum likelihood](/posts/maximum-likelihood-estimation/) gives the error rate estimate $\hat q = 3/20 = 0.15$, and the 95 % [confidence interval](/posts/hypothesis-testing-and-confidence-intervals/) is $0.15 \pm 1.96 \sqrt{0.15 \times 0.85 / 20}$, from −0.006 to 0.306.

Two things are unsatisfying about this. First, you probably know more than these 20 labels. If the team has worked with dozens of annotators, their error rates were typically around 5 %, and rarely above 15 %. An estimate of 15 % from 20 labels could be a genuinely bad annotator, or an unlucky sample, and these two methods have no way to use what you already know. With only 20 labels, the interval even reaches below 0, because the normal approximation behind it doesn't hold well for so little data.

Second, the questions you actually want answered are things like "how probable is it that this annotator's error rate is above 10 %?". Neither method can answer that. The confidence interval's 95 % describes the method, not this particular annotator, and the p-value is the probability of the data given a claim, not the probability of the claim. Bayesian inference answers exactly this kind of question, at the price of having to say what you believed before seeing the data.

## The prior

The prior is a probability distribution over the parameter, describing how sure you are about each value before the data. For the annotator, it is a density over the error rate $q$ that is high around a few percent and fades out above 15 %. One convenient choice is

$$
f(q) \propto q \, (1 - q)^{29}
$$

where $\propto$ means "proportional to", equal up to a constant factor that makes the total area 1. This curve peaks at about 0.03, has its mean at 0.0625, and holds 95 % of its area between 0.01 and 0.17. Curves of the form $q^{a}(1 - q)^{b}$ are called Beta distributions, and they are the usual way to describe uncertainty about a probability.

A prior of this shape has a simple reading. It carries about as much information as having already checked 32 labels and found 2 errors, and its mean $2/32 = 0.0625$ is exactly that error rate. If you know nothing at all, the flat prior $f(q) = 1$ treats every error rate from 0 to 1 as equally plausible.

## From prior to posterior

[Bayes' theorem](/posts/bayes-theorem/) turns a prior $P(A)$ and a likelihood $P(B \mid A)$ into a posterior $P(A \mid B)$. Here the unknown is not one event but a whole range of values of $q$, so the probabilities become [densities](/posts/random-variables-and-distributions/), and the sum in the denominator becomes an [integral](/posts/integrals/):

$$
f(q \mid \text{data}) = \frac{L(q) \, f(q)}{\int_0^1 L(q) \, f(q) \, dq}
$$

The likelihood $L(q)$ is the same one maximum likelihood uses, here $q^3 (1 - q)^{17}$ for 3 errors in 20 labels. The integral in the denominator doesn't depend on $q$, and its only job is to rescale the result so that the area under it is 1. So the whole of Bayesian inference fits in one line:

$$
\text{posterior} \propto \text{likelihood} \times \text{prior}
$$

For each value of $q$, multiply how well it explains the data by how plausible it was beforehand. Values that are both plausible and explain the data well end up high, and values that fail either test end up low.

![Three panels over error rates from 0 to 0.4. Left: the prior, a yellow curve peaking at about 0.03. Middle: the likelihood of 3 errors in 20 labels, a dark curve peaking at 0.15. Right: the posterior, a red curve peaking at about 0.08, between the two, which are repeated there as dashed lines. The middle 95 % of the posterior, from 0.03 to 0.19, is shaded darker](./figures/prior-likelihood-posterior.svg "Multiplying the prior by the likelihood gives the posterior. It lies between the two, and the dotted lines mark the prior mean, the maximum likelihood estimate and the posterior mean.")

With this prior, the multiplication is easy to do by hand, because the powers add up:

$$
q \, (1 - q)^{29} \times q^3 (1 - q)^{17} = q^4 (1 - q)^{46}
$$

In the counts reading, the prior's 2 errors in 32 labels and the data's 3 errors in 20 add up to 5 errors in 52 labels, so the posterior mean is $5/52 \approx 0.096$. The estimate lands between the prior's 0.0625 and the data's 0.15. It sits a bit closer to the prior, because the prior was worth 32 labels and the data only 20.

## More data, less prior

The animation checks the annotator's labels one at a time. The true error rate is 0.12, and the three rows show the prior, the likelihood of the labels so far and the posterior. At the start there is no data, the likelihood is flat and the posterior is the prior. As labels come in, the likelihood narrows around the observed error rate and pulls the posterior along with it. After 200 labels, the posterior almost matches the likelihood, and the prior hardly matters anymore.

The animation then runs again on the same labels with a flat prior. Multiplying by a constant changes nothing, so the posterior has exactly the shape of the likelihood the whole time, and its peak is the maximum likelihood estimate. Maximum likelihood is what Bayesian inference gives when the prior says nothing, if you take only the peak of the posterior.

<figure>
<div class="linear-maps single">
<bayes-plot label="A strip of the latest checked labels, red for wrong and grey for correct, above three curves over error rates from 0 to 0.4: the prior, the likelihood and the posterior. With the informed prior, a hump near 0.03, the posterior starts as the prior and moves towards the narrowing likelihood around 0.12 as 200 labels are checked. In a second run with a flat prior, the posterior matches the likelihood the whole time"></bayes-plot>
</div>
<figcaption>The posterior starts as the prior and is pulled towards the likelihood as labels are checked. With a flat prior it simply is the likelihood. Each curve is scaled to its own peak.</figcaption>
</figure>

This is how the two approaches agree with enough data. The [likelihood gets narrower](/posts/maximum-likelihood-estimation/#more-data-a-sharper-peak) with every new label, while the prior stays the same. Sooner or later the likelihood dominates the product, and any reasonable prior leads to the same posterior. With little data, the prior matters, and that is exactly when it should, because 20 labels say less than the experience of dozens of earlier annotators.

## Credible intervals

The posterior answers the questions from the start directly. The middle 95 % of its area, from 0.033 to 0.189, is called a 95 % credible interval. It means what it sounds like: given the prior and the data, the error rate is between 0.033 and 0.189 with probability 0.95. That is the statement people often wrongly read into a confidence interval. Similarly, the area of the posterior above 0.10 gives the probability that the error rate is above 10 %, which comes out at about 0.41.

With a flat prior and plenty of data, the numbers of the two kinds of interval come out almost the same. For 583 cats in 1,000 images, the 95 % confidence interval is 0.552 to 0.614, and the credible interval with a flat prior is 0.552 to 0.613. The meaning still differs. One says the method catches the true value in 95 % of samples, and the other says how sure you are about this particular value.

The same goes for tests. A [hypothesis test](/posts/hypothesis-testing-and-confidence-intervals/#the-logic-of-a-test) of whether a dataset with 117 cats in a sample of 200 could be balanced gives a p-value of 0.016, the probability of data this extreme if the cat share were 0.5. With a flat prior, the posterior gives the probability that the cat share is above 0.5, given the data, and it is 0.99. That is the number the p-value is so often mistaken for.

## Predictions

The posterior also changes how predictions are made. What is the probability that the annotator's next label is wrong? Maximum likelihood plugs in the single best estimate and says 0.15. The Bayesian answer averages over all error rates, each weighted by its posterior probability, and that average is the posterior mean, 0.096. The uncertainty about $q$ is carried into the prediction, not thrown away.

The difference is largest with very little data. With 3 cats in 3 images, [maximum likelihood](/posts/maximum-likelihood-estimation/#limits) gives $\hat p = 1$, which says that a dog is impossible. With a flat prior, the posterior is $p^3$, rescaled, and its mean is $4/5 = 0.8$. The next image is a cat with probability 0.8, and a dog is still quite possible. The same goes for an annotator with 0 errors in 10 checked labels. Maximum likelihood says they never make mistakes, and the informed prior says the next label is wrong with probability $2/42 \approx 0.048$.

## Two ways of thinking

| | earlier notes | Bayesian inference |
| --- | --- | --- |
| the parameter is | a fixed, unknown number | uncertain, with a distribution |
| probability means | how often, over repeated samples | how sure you are |
| uses | the likelihood | the likelihood and a prior |
| the result | an estimate and its standard error | a whole posterior distribution |
| a 95 % interval means | the method catches the true value 95 % of the time | the value is inside with probability 0.95 |
| "how probable is the claim?" | can't be answered | the area of the posterior |

Neither approach is wrong. They answer different questions, both rest on the same likelihood, and with plenty of data they usually give nearly the same numbers.

## Costs and limits

The prior is a choice, and with little data it shapes the answer. Two people with different priors get different posteriors from the same data. That should be stated openly, and it is good practice to check whether a different reasonable prior would change the conclusion. When the conclusion depends heavily on the prior, the honest answer is that the data alone can't settle the question.

The other cost is computation. For the annotator, the multiplication could be done by hand, because the prior and the likelihood had the same form. In general, the posterior needs the integral in the denominator, and with many parameters it becomes an integral in many dimensions. A grid [can't handle that](/posts/integrals/#any-number-of-variables). In practice, the posterior is explored by drawing random samples from it, and averages over those samples stand in for the integrals. This is [Monte Carlo](/posts/sampling-and-the-law-of-large-numbers/) again, and it works for the same reason.

## Summary

Bayesian inference describes an unknown parameter with a probability distribution. It starts from a prior, multiplies it by the likelihood of the data, and rescales the result into the posterior. The posterior lies between what was known before and what the data says, and the more data there is, the more the data wins. It gives direct answers, such as the probability that a value lies in an interval or that a claim is true, at the price of having to choose a prior.
