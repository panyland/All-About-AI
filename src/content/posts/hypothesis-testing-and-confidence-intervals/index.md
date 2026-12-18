---
title: "Hypothesis Testing"
date: 2026-12-02
order: 23
description: ""
tags: []
stage: statistics
draft: false
---

An estimate on its own says too little. A cat share of 0.583 from 1,000 images is a good guess for the population, but it is not the population, and another sample would give another number. Confidence intervals and hypothesis tests are the two standard ways to say how far the data can be trusted. A confidence interval gives the range of values that are plausible for the population. A hypothesis test checks whether one specific claim about the population fits the data. Both are built from three pieces: the standard error, the normal shape from the central limit theorem and the frequency reading of probability.

## Confidence intervals

Draw 1,000 images and find 583 cats, so $\hat p = 0.583$. The [standard error](/posts/sampling-and-the-law-of-large-numbers/) of a sample mean is here

$$
\operatorname{SE} = \sqrt{\frac{\hat p (1 - \hat p)}{n}} = \sqrt{\frac{0.583 \times 0.417}{1000}} \approx 0.016
$$

By the [central limit theorem](/posts/central-limit-theorem/), $\hat p$ is also approximately normal around the true $p$, so it lands within 2 standard errors of $p$ in about 95 % of samples. More exactly, the 95 % comes from 1.96 standard errors. Turned around, the true $p$ is within 1.96 standard errors of $\hat p$ in 95 % of samples, and that gives the 95 % confidence interval:

$$
\hat p \pm 1.96 \cdot \operatorname{SE} = 0.583 \pm 0.031, \text{ from } 0.552 \text{ to } 0.614
$$

[Maximum likelihood](/posts/maximum-likelihood-estimation/) reaches the same numbers from the other side. The likelihood curve after these 1,000 images peaks at 0.583 and has the shape of a normal bell with width 0.016, so the interval is the likelihood peak plus or minus about two of its widths. The same holds for other parameters too. Take the maximum likelihood estimate, find its standard error, and go 1.96 standard errors to each side.

The width shrinks as $1 / \sqrt{n}$, like the standard error. To pin $p$ down to within ±0.01, the interval needs $1.96 \sqrt{p(1 - p)/n} \leq 0.01$, which takes about 9,600 images. When the standard deviation itself has to be estimated from a small sample, the interval should be somewhat wider than this, because the estimate of the spread is uncertain too. With large samples the difference disappears.

## What 95 % means

The 95 % needs careful reading. The true $p$ is a fixed number, and a particular interval such as 0.552 to 0.614 either contains it or doesn't. What is random is the interval, since it comes from a random sample. So the 95 % describes the method, in the [frequency sense](/posts/probability/) of probability: repeat the sampling many times, build an interval each time, and about 95 % of those intervals contain the true value.

The animation does exactly that. Each row is a new sample of 100 images from a population with $p = 0.58$. The dot is the sample's cat share, and the line around it is its 95 % interval. Most intervals cross the dashed line at the true value, but now and then a sample comes out unusually high or low, and its interval misses.

<figure>
<div class="linear-maps single">
<ci-plot label="Rows of horizontal interval lines stacking up from the bottom, one per sample of 100 images, each with a dot at the sample's cat share. A dashed vertical line marks the true p = 0.58. Most intervals cross it and are blue. Five of the hundred miss it and turn red"></ci-plot>
</div>
<figcaption>100 samples, 100 confidence intervals. About 95 % of them contain the true value, and the rest, in red, miss it.</figcaption>
</figure>

So "95 % confidence" doesn't mean that $p$ lies inside this particular interval with probability 0.95. It means that the interval came from a method that catches the true value in 95 % of samples. The difference sounds small, but it comes back below, and the probability that a particular claim is true needs a different approach altogether.

## The logic of a test

A hypothesis test asks whether the data fits a specific claim. Say a dataset is advertised as balanced, with half cats and half dogs, and a random sample of 200 images has 117 cats, a share of 0.585. That is more than half, but any sample differs from the population a little, so the question is whether 0.585 is too far from 0.5 to blame on chance.

Every hypothesis test follows the same five steps:

1. **State the claim to test.** It is called the null hypothesis, and it is usually the boring option: no difference, no effect, nothing unusual. Here it is $p = 0.5$.
2. **Choose a test statistic.** This is a single number computed from the data that measures how far the data is from what the claim predicts. Here it is the distance of the cat share from 0.5, measured in standard errors.
3. **Find its distribution if the claim is true.** This is called the null distribution, and it is the heart of every test. It says which values of the statistic chance alone would produce.
4. **See where the observed value falls.** The p-value is the probability, if the claim is true, of getting a statistic at least as extreme as the one observed.
5. **Decide.** If the p-value is below a threshold chosen in advance, called the significance level and usually 0.05, the data doesn't fit the claim, and the claim is rejected. Otherwise the claim stands, for now.

For the balanced dataset, step 3 comes from the central limit theorem. If $p = 0.5$, the share in a sample of 200 is approximately normal with mean 0.5 and standard error $\sqrt{0.5 \times 0.5 / 200} \approx 0.035$. The observed 0.585 is $0.085 / 0.035 = 2.4$ standard errors away. A share at least that far from 0.5, in either direction, has probability of about 0.008 on each side, so the p-value is about 0.016.

![A normal curve centred on the claimed share 0.5, for samples of 200 images. A red line marks the observed share 0.585 in the right tail. The areas beyond 0.585 on the right and below 0.415 on the left are shaded, each about 0.008](./figures/null-distribution.svg "If the dataset really is balanced, a share as far from 0.5 as 0.585 has a probability of only about 0.016. The shaded tails are the p-value.")

That is below 0.05, so the claim is rejected. The data is hard to explain if the dataset is really balanced. A test works like an argument by contradiction. Assume the claim, work out what the data should then look like, and if the actual data would be very surprising, conclude that the assumption is probably wrong.

## Where the null distribution comes from

Step 3 is the only step that needs real work, and there are three ways to do it.

**Exact counting.** The number of cats in 200 images is [binomial](/posts/expectation-and-variance/). If $p = 0.5$, the probability of 117 or more cats, or 83 or fewer, can be added up exactly, and it gives a p-value of 0.019. This is always possible in principle, but for most statistics the exact distribution is hard to work out.

**An approximation from theory.** The central limit theorem gave the normal distribution above, and its p-value of 0.016 is close to the exact one. Most named tests work this way. Someone has worked out, once and for all, what distribution their statistic follows when the claim is true, at least approximately for large samples.

**Simulation.** If the claim is concrete enough, a computer can produce data under it again and again, and the null distribution is what comes out. Shuffling is the most useful version. Take 100 phone images and 100 AI images, and say 72 of the phone images are cats against 56 of the AI images, a difference of 0.16 in cat share. The claim is that the source makes no difference to the label. If that's true, the "phone" and "AI" tags are only names, and shuffling them among the 200 images shouldn't change anything. So shuffle the tags, compute the difference again, and repeat 20,000 times.

![A histogram of 20,000 differences in cat share after shuffling the source tags, centred on 0 and spreading from about −0.2 to 0.2. Dashed lines mark the observed difference at 0.16 and −0.16, and the few bars beyond them are red](./figures/shuffle-test.svg "Shuffling the sources shows which differences chance alone produces. Only about 3 % of the shuffles give a difference as large as the observed 0.16.")

Only about 3 % of the shuffles give a difference of 0.16 or more in either direction, so the p-value is about 0.03, and the claim that the source makes no difference is rejected at the 0.05 level. No formula was needed, only the claim itself, which makes shuffling a good way to see what a null distribution really is.

## The same recipe everywhere

Statistics books list dozens of named tests. They can look like separate tools, but every one of them is the same five steps, with a different claim, a different statistic and a known null distribution. A few common ones:

**The t-test** compares a mean with a claimed value, or the means of two groups. Its statistic is the same as above, the difference measured in standard errors. The only change is that the standard deviation is estimated from the sample, as the [sample standard deviation](/posts/sampling-and-the-law-of-large-numbers/#sample-mean-and-sample-variance) $s$. This adds a little extra uncertainty, so the null distribution, called the t-distribution, has slightly heavier tails than the normal. For large samples the two are the same.

**The chi-square test** checks whether two categorical variables are independent. The [table of 1,000 images](/posts/covariance-and-correlation/), each labelled cat or dog and each taken with a phone or generated by AI, has 280 phone cats, 120 phone dogs, 300 AI cats and 300 AI dogs. If label and source were independent, each cell would hold its two marginal shares times 1,000, so 232 phone cats ($0.4 \times 0.58 \times 1000$), 168 phone dogs, 348 AI cats and 252 AI dogs. The statistic adds up how far each count is from this, as $(\text{observed} - \text{expected})^2 / \text{expected}$ summed over the four cells, which comes to 39.4. Its null distribution is called the chi-square distribution, and under it, 39.4 has a p-value of about 0.0000000003. Label and source are clearly dependent.

**ANOVA** (analysis of variance) checks whether several groups have the same mean, for example the average response time of a website in three regions. Its statistic compares how far the group means are from each other with how much the values vary within each group. If the groups really have the same mean, the group means should differ only as much as the spread within the groups allows. The null distribution is called the F-distribution.

**Regression coefficients** are tested the same way. [Least squares](/posts/least-squares/) fitted the line $y = 0.9 + 0.9t$ to four points, and this line is also the [maximum likelihood estimate](/posts/maximum-likelihood-estimation/). Is the slope really there, or could the true slope be 0? The statistic is the estimated slope divided by its standard error, $0.9 / 0.26 = 3.4$. With only four points, the null distribution is a t-distribution with very heavy tails, and the p-value comes out at 0.08. The line looks clear, but four points can't rule out chance at the 0.05 level.

| test | claim tested | statistic | null distribution |
| --- | --- | --- | --- |
| t-test | a mean has a given value, or two means are equal | difference in standard errors | t |
| chi-square test | two categorical variables are independent | squared distances from the expected counts | chi-square |
| ANOVA | several groups have the same mean | spread between groups vs within groups | F |
| regression coefficient | a slope is 0 | slope in standard errors | t |
| shuffling | a grouping makes no difference | any difference between the groups | from the shuffles |

There is also a general way to build a statistic for almost any claim, from the likelihood. Fit the parameters by maximum likelihood twice, once freely and once with the claim forced on them, and compare the two peaks. If forcing the claim makes the data much less likely, the claim doesn't fit. This is called the likelihood ratio test, and many of the named tests turn out to be special cases of it.

## Tests and intervals

A test and an interval answer two versions of the same question. For the balanced dataset, the 95 % interval from the sample of 200 is $0.585 \pm 1.96 \times 0.035$, from 0.517 to 0.653. It doesn't contain 0.5, and the test at the 0.05 level rejected 0.5. That is no coincidence. A claimed value is rejected at the 0.05 level exactly when it falls outside the 95 % interval, at least when both are built from the same standard error. The interval is the set of all claims that the test would not reject.

In practice, the interval is often the more useful of the two. A test only says yes or no about one value, while the interval shows all the values the data is compatible with, and how precisely the data pins them down.

## Two kinds of error

A test can go wrong in two ways. It can reject a claim that is actually true, a false positive. If the claim is true, the p-value falls below 0.05 in about 5 % of samples, so the significance level is the false positive rate. Choosing 0.01 instead makes false positives rarer, at a price.

The price is the other error, missing a real difference, a false negative. How often that happens depends on how large the real difference is and on the size of the sample. With 4 points, the regression above couldn't confirm a slope that may well be real. A larger sample shrinks the standard error, so the same difference ends up more standard errors away from the claim and is easier to detect. The probability of detecting a real difference is called the power of the test, and small samples often have very little of it.

## Misreadings and limits

**A p-value is not the probability that the claim is true.** The p-value is $P(\text{data at least this extreme} \mid \text{claim})$, and the probability of the claim given the data is the other way round. [Bayes' theorem](/posts/bayes-theorem/) shows how different the two can be: in its made-up example, 90 % of AI-generated images had no metadata, but an image without metadata was AI-generated with probability only 0.32. Turning a conditional probability around needs a prior, and a test doesn't use one. A p-value of 0.016 means the data would be surprising if the claim were true, not that the claim has a 1.6 % chance of being true.

**Not rejecting is not proving.** The regression slope with a p-value of 0.08 was not rejected, but that doesn't show the slope is 0. Four points couldn't tell. The interval makes this visible, because it is very wide.

**Significant doesn't mean important.** The standard error shrinks with $n$, so with enough data, any difference becomes significant. With a million images, a cat share of 0.501 against a claimed 0.5 gives a p-value below 0.05, although a difference of 0.001 hardly matters. The interval again shows the size of the difference, which the p-value hides.

**Many tests find something by chance.** At the 0.05 level, each test of a true claim has a 5 % chance of a false positive. Run 20 tests on data where nothing is going on, and on average one of them comes out significant anyway. Checking many things and reporting only the significant ones makes chance look like a discovery.

## Summary

A confidence interval is the estimate plus or minus about two standard errors, built by a method that catches the true value in 95 % of samples. A hypothesis test assumes a claim, works out which values of a statistic chance alone would produce under it, and rejects the claim if the observed value would be too surprising. The t-test, the chi-square test, ANOVA and tests on regression coefficients all follow these same steps. They differ only in the claim, the statistic and where the null distribution comes from.
