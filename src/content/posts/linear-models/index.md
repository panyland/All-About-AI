---
title: "Linear Models"
date: 2026-12-03
order: 33
description: ""
tags: []
stage: classical-ml
draft: false
---

A linear model makes its prediction from a weighted sum of the features. Each feature $x_j$ gets a weight $w_j$, and the model adds them up with one extra number $b$, the bias:

$$
z = w_1 x_1 + w_2 x_2 + \dots + w_d x_d + b = \mathbf{w} \cdot \mathbf{x} + b
$$

The sum $z$ is called the score. Linear regression, logistic regression and Poisson regression all compute this same score, and they differ only in what they do with it afterwards. That one choice also decides the loss, through [maximum likelihood](/posts/maximum-likelihood-estimation/), so a whole family of models comes from one idea.

## Linear regression

Linear regression uses the score as the prediction directly, $\hat{y} = \mathbf{w} \cdot \mathbf{x} + b$. With one feature, this is the line $\hat{y} = c + mt$. [Least squares](/posts/least-squares/) finds its best parameters with the normal equations, maximum likelihood shows that squared error is the right loss when the noise is normal, and [machine learning](/posts/what-is-machine-learning/) calls the line a model and the squared error its loss.

With more features, nothing changes except the size. Each data point becomes a row of the matrix $A$, with a 1 for the bias and one column per feature, and the same normal equations give the best weights. With two features, the model is a plane instead of a line.

![A 3D plot of 40 houses as red dots, with size in square metres and age in years on the floor axes and price in thousand euros as the height. A yellow plane passes through the cloud of dots, rising with size and falling slightly with age, and a thin grey line connects each dot to the plane](./figures/plane-fit.svg "Linear regression with two features fits a plane. Each grey line is one miss, and least squares makes the sum of their squares as small as possible.")

The plot shows 40 house prices against size and age, and the best plane is

$$
\widehat{\text{price}} = 52.7 + 2.45 \cdot \text{size} - 1.13 \cdot \text{age}
$$

in thousands of euros. Each weight says how much the prediction changes when its feature grows by one unit and the other features stay the same. One more square metre adds 2.45 thousand euros, and one more year takes away 1.13 thousand, for houses of the same size.

The word "linear" means linear in the weights, not in the features. A feature can be anything computed from the data, such as $t^2$ or $\log t$. The model $\hat{y} = w_1 t + w_2 t^2 + b$ draws a parabola, but it is still a weighted sum of its features, so least squares still works exactly the same way. The degree-7 curve that [went through all 8 of its training points](/posts/what-is-machine-learning/) was a linear model of this kind, with $t, t^2, \dots, t^7$ as features.

## A line can't give a probability

For classification, the target is a class. With two classes, write $y = 1$ for spam and $y = 0$ for a normal email. The model should give the probability that an email is spam, a number between 0 and 1.

The running example is 60 emails, 28 of them spam, described by two features, the number of links in the email and the share of capital letters in percent. Spam tends to have more of both, but not always, and some normal emails look like spam and the other way around.

Start with the number of links alone and fit an ordinary line to the 0s and 1s by least squares. The line goes up, which is right, but it doesn't stay between 0 and 1. At 12 links it predicts 1.52, which can't be a probability. A line goes on forever in both directions, so it always leaves the range from 0 to 1, above 1 on one side and below 0 on the other.

![Two panels with the same 60 emails, number of links on the horizontal axis, each email at height 1 if spam and 0 if not. Left: a straight red line fitted by least squares, climbing out of the band between 0 and 1 above about 7.5 links. Right: a blue S-shaped curve that starts near 0, crosses 0.5 at about 3.2 links, marked with dashed lines, and flattens out just below 1](./figures/line-vs-sigmoid.svg "The straight line leaves the band between 0 and 1. The sigmoid of a straight line bends to stay inside it.")

## The sigmoid

The fix is to keep the line, but squash its output into the range from 0 to 1. The sigmoid function does exactly that:

$$
\sigma(z) = \frac{1}{1 + e^{-z}}
$$

For a large positive score, $e^{-z}$ is close to 0 and $\sigma(z)$ is close to 1. For a large negative score, $e^{-z}$ is huge and $\sigma(z)$ is close to 0. At $z = 0$ it is exactly 0.5. In between it rises smoothly, through 0.12 at $z = -2$, 0.88 at $z = 2$ and 0.98 at $z = 4$. The sigmoid turns any score into a probability, without changing which score is larger.

Logistic regression is this sigmoid of a linear score:

$$
p = \sigma(\mathbf{w} \cdot \mathbf{x} + b)
$$

The linear part does the same job as before, and the sigmoid only translates its output. A high score means the model is confident the email is spam, a low score that it isn't, and a score near 0 that it can't tell.

The score has a meaning of its own. Solving $p = \sigma(z)$ for $z$ gives $z = \ln \frac{p}{1 - p}$, the logarithm of the odds. The odds $\frac{p}{1-p}$ compare the chance of spam to the chance of not spam, so $p = 0.8$ means odds of 4 to 1. So logistic regression is linear regression for the log-odds, and each weight says how much the log-odds change when its feature grows by one.

## Training with cross-entropy

The loss comes straight from maximum likelihood. Each email is one yes-or-no outcome, a [Bernoulli](/posts/random-variables-and-distributions/) variable with probability $p_i$ from the model. The likelihood of a spam email is $p_i$, and of a normal one $1 - p_i$. Taking the negative logarithm and averaging gives

$$
L(\mathbf{w}, b) = -\frac{1}{n} \sum_{i=1}^{n} \big( y_i \ln p_i + (1 - y_i) \ln (1 - p_i) \big)
$$

which is the [cross-entropy](/posts/entropy/), the same one that scored a guess against a sample of 7 cats and 3 dogs. Only one of the two terms is there for each email, $\ln p_i$ for spam and $\ln(1 - p_i)$ for normal email, so the loss is the average surprise of the model at the true labels.

Unlike least squares, this has no formula for the minimum, so it is found with [gradient descent](/posts/gradient-descent/). The gradient comes out surprisingly simple. The sigmoid has the derivative $\sigma'(z) = \sigma(z)\,(1 - \sigma(z))$, which is $p(1 - p)$, and by the [chain rule](/posts/the-chain-rule/) it cancels against the $1/p$ and $1/(1-p)$ from the derivative of the logarithms. What is left is

$$
\nabla_{\mathbf{w}} L = \frac{1}{n} \sum_{i=1}^{n} (p_i - y_i) \, \mathbf{x}_i
$$

the error times the input, averaged over the data. This is the same form as the [gradient of least squares](/posts/stochastic-gradient-descent/). Each email pushes the weights in the direction of its own features, harder the more wrong the prediction is. The cross-entropy of logistic regression is also [convex](/posts/convexity/), so gradient descent can't get stuck in a wrong valley, and it always finds the best weights.

<figure>
<div class="linear-maps single"><logistic-plot label="60 emails plotted by number of links and share of capital letters, red for spam and blue for normal. A black decision line starts in a wrong position and turns and moves as gradient descent runs, until it separates the mostly red upper right from the mostly blue lower left. The background is shaded red where the model predicts spam and blue where it predicts normal email, stronger farther from the line."></logistic-plot></div>
<figcaption>Gradient descent on the cross-entropy, starting from a line that has it backwards. The shading shows the predicted probability of spam, and the readout shows how many emails end up on the right side of the line.</figcaption>
</figure>

With both features, training gives

$$
p = \sigma(-5.38 + 0.42 \cdot \text{links} + 0.31 \cdot \text{capitals})
$$

Each link adds 0.42 to the log-odds, which multiplies the odds of spam by $e^{0.42} = 1.52$. An email with 5 links and 20 % capitals gets a score of 2.85 and a 95 % chance of spam. In all, 51 of the 60 emails land on the right side.

## The decision boundary

To turn the probability into a decision, the model calls an email spam when $p > 0.5$. Since the sigmoid is exactly 0.5 at a score of 0, the border between the two decisions is where the score is zero:

$$
\mathbf{w} \cdot \mathbf{x} + b = 0
$$

That is the equation of a straight line with two features, and of a plane or a flat surface in higher dimensions. In 3D, the predicted probability is an S-shaped sheet over the two features. It is low over the normal emails, climbs steeply across the boundary, and flattens out near 1 over the spam. The steepness is set by the size of the weights, and the direction by their ratio.

![A 3D surface over number of links and share of capital letters, with the probability of spam as the height. The surface is blue and close to 0 over few links and few capitals, and rises in an S-shape to red and close to 1 over many links and many capitals. Blue dots for normal emails lie on the floor, red dots for spam at height 1, and a black line on the floor marks the decision boundary, below a dashed line where the surface crosses 0.5](./figures/probability-surface.svg "The probability of spam over both features. The sheet crosses 0.5 along a straight line, and that line on the floor is the decision boundary.")

The boundary is always straight, whatever the data looks like. That is the strength and the limit of logistic regression. The model is simple, fast to train and easy to read, but it can only split the data with a straight cut.

## More than two classes

With more than two classes, such as the digits 0 to 9, the model computes one score per class, $z_k = \mathbf{w}_k \cdot \mathbf{x} + b_k$, and the softmax function turns all of them into probabilities that add up to 1:

$$
p_k = \frac{e^{z_k}}{\sum_j e^{z_j}}
$$

The largest score gets the largest probability, and with two classes it is the same as the sigmoid. The loss is again the cross-entropy, now with one term per class.

## Poisson regression

Some targets are counts, like the number of requests a website gets per minute, the example that maximum likelihood was applied to. A count can't be negative, so a straight line is wrong again, but for a different reason than with probabilities. Counts have no upper limit, only a lower one at zero.

The fix is the same trick with a different function. Poisson regression takes the exponential of the score as the expected count:

$$
\lambda = e^{\mathbf{w} \cdot \mathbf{x} + b}
$$

The exponential is always positive, however negative the score gets. It also turns adding into multiplying, which fits how counts usually behave. If the feature is the number of users online, and the weight is 0.02, every 10 more users multiply the expected number of requests by $e^{0.2} = 1.22$, 22 % more, whether there are 50 users or 500. The loss is the negative log-likelihood of the Poisson distribution, and training is again gradient descent.

## The pattern behind all three

All three models are built the same way, from three choices:

1. A linear score $z = \mathbf{w} \cdot \mathbf{x} + b$.
2. A function that turns the score into the mean of the target, so that the prediction lands in the range the target can take.
3. A distribution for the target around that mean, which gives the loss through maximum likelihood.

| model | target | distribution | score to mean | loss |
| :--- | :--- | :--- | :--- | :--- |
| linear regression | any number | normal | $\mu = z$ | squared error |
| logistic regression | 0 or 1 | Bernoulli | $p = \sigma(z)$ | cross-entropy |
| Poisson regression | count | Poisson | $\lambda = e^z$ | Poisson negative log-likelihood |

Models built this way are called generalized linear models (GLMs). The inverse of the function in the "score to mean" column, the one that takes the mean back to the score, is called the link function. For logistic regression it is the log-odds, and for Poisson regression the logarithm. The same recipe works for other targets too, such as waiting times or proportions, by picking a distribution that fits them.

The linear score does the work of weighing the features, and the rest only adapts it to the kind of target. That is why the idea is so useful. One model with one kind of gradient covers numbers, classes and counts, and its weights can always be read off as the effect of one feature with the others held fixed.

## What a straight cut can't do

The price of that simplicity is the same in all three. The score is a weighted sum, so each feature can only push it up or down at a fixed rate, and a classifier's boundary is always flat. New features like $t^2$ or the product of two features can bend it, as in the degree-7 curve, but a person has to choose them by hand, and choosing too many leads to [overfitting](/posts/overfitting-and-generalization/). The methods after that find curved boundaries in other ways, and [neural networks](/posts/multilayer-perceptron/) finally learn the features themselves.

## Summary

A linear model computes a score $z = \mathbf{w} \cdot \mathbf{x} + b$, a weighted sum of the features. Linear regression uses the score as the prediction, and with many features it is still least squares, now fitting a plane instead of a line. Logistic regression passes the score through the sigmoid to get a probability, so the score is the log-odds. It is trained by minimising the cross-entropy with gradient descent, and its decision boundary, where the score is zero, is always straight. Poisson regression takes the exponential of the score to get a positive count. All three are generalized linear models, a linear score, a function that maps it to the target's range, and a distribution that gives the loss. Their limit is the straight cut, which only features chosen by hand can bend.
