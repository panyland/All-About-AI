---
title: "Evaluating Models"
date: 2026-12-03
order: 38
description: ""
tags: []
stage: classical-ml
draft: false
---

Evaluating a model means measuring how well it does on new data, with a number that fits the task. [Regularization](/posts/regularization/) chose its $\lambda$ by comparing errors on a [validation set](/posts/overfitting-and-generalization/), which settles what data to measure on. This note is about which number to compare, and how to keep the measurement honest.

Tasks come in [two kinds](/posts/what-is-machine-learning/). In regression, the target is a number, like a house price. In classification, it is a category, like spam or not spam. The [linear models](/posts/linear-models/) had one of each, linear regression for prices and logistic regression for spam. The two kinds of task need different metrics, because "how far off" means something different for a number than for a category.

## Regression metrics

So far this blog has measured regression errors with the mean squared error (MSE), the average of the squared misses. It is the loss that least squares minimizes, but its units are squared, euros squared for a price. The root mean squared error (RMSE) is its square root, so it is back in the units of $y$ and reads as a typical miss. The mean absolute error (MAE) averages the misses without squaring them, so one huge miss counts less than in the MSE. Use MAE when a few outliers shouldn't dominate the score.

All three share one problem. A number like "RMSE 0.32" means nothing on its own. It could be excellent or terrible, depending on how much $y$ varies in the first place.

## R²

R² (R squared) fixes that by comparing the model to the simplest possible prediction, the mean. A model that ignores the input and always predicts $\bar{y}$, the average of the targets, has a total squared error of

$$
\text{SS}_{\text{tot}} = \sum_{i=1}^{n} (y_i - \bar{y})^2
$$

which is the total variation in the data. The model's own squared error is what is left over:

$$
\text{SS}_{\text{res}} = \sum_{i=1}^{n} (y_i - \hat{y}_i)^2
$$

R² is the share of the variation that the model removes:

$$
R^2 = 1 - \frac{\text{SS}_{\text{res}}}{\text{SS}_{\text{tot}}}
$$

Each squared miss is the area of a square whose side is the miss, so both sums can be drawn.

![Two panels with the same 8 points rising from left to right. Left: a flat blue line at the mean of the points, with a blue square drawn on each vertical miss, several of them large. Total area 25.6. Right: a red line fitted through the points, with much smaller red squares on its misses. Total area 4.2](./figures/r-squared.svg "Each square is one squared miss. The model's squares add up to 4.2, the mean's to 25.6, so R² = 1 − 4.2/25.6 = 0.83.")

On the left, the flat line at the mean misses the points by a lot, and the squares add up to 25.6. On the right, the fitted line passes close to every point, and its squares add up to only 4.2. So $R^2 = 1 - 4.2/25.6 = 0.83$. The model explains 83 % of the variation in $y$, and the remaining 17 % is left in the misses.

R² reads the same on any scale. $R^2 = 1$ means a perfect fit, with no squares left at all. $R^2 = 0$ means the model is no better than predicting the mean. On the training data, a least squares fit can't do worse than that, since the flat line is one of the lines it could have picked.

On new data, it can. Take the polynomials fitted to 20 noisy points to show [overfitting](/posts/overfitting-and-generalization/). On their test set, the degree-3 polynomial has $R^2 = 0.90$. The degree-15 polynomial has $R^2 = 0.99$ on its training points but $-1.19$ on the test set, which means its squared errors there are more than twice the total variation. A negative test R² is a clear sign that a model would do better by predicting the average.

## Four kinds of outcome

For classification, the obvious metric is accuracy, the share of correct predictions. It works when the classes are about equally common, and it misleads when they aren't.

The running example is a spam filter, a [logistic regression](/posts/linear-models/) on the number of links in an email and its share of capital letters. This time spam is rare. The model is trained on 2,000 emails, 10 % of them spam, and tested on 200 new ones, 20 of them spam. A filter that never flags anything is right about all 180 normal emails, so its accuracy is 90 %, and it is useless. The real model, flagging an email when its probability of spam is above 0.5, reaches 93.5 %. Accuracy makes the difference look tiny, because it is dominated by the easy normal emails.

On 200 test emails, 93.5 % is itself uncertain. Its standard error is $\sqrt{0.935 \cdot 0.065 / 200} \approx 1.7\,\%$, so the [95 % confidence interval](/posts/hypothesis-testing-and-confidence-intervals/) runs from 90.1 % to 96.9 %, and it barely clears the 90 % of the filter that never flags anything.

So split the predictions by what went right and what went wrong. Call spam the positive class. Each email then lands in one of four groups:

- **True positive**: spam, and flagged as spam.
- **False positive**: a normal email flagged as spam.
- **False negative**: spam that got through.
- **True negative**: a normal email left alone.

The picture below shows all four. The square holds the 200 test emails, the 20 spam emails in the left half and the 180 normal ones in the right half. The circle holds the emails the model flags.

<figure>
<div class="linear-maps single"><pr-plot threshold="0.5" label="A square split into two halves, actual spam on the left with 20 dots and actual normal email on the right with 180 dots, and a circle centred on the dividing line. Inside the circle on the left, 11 blue dots are true positives. Inside the circle on the right, 4 orange-red dots are false positives. Outside the circle on the left, 9 purple dots are false negatives. Outside the circle on the right, 176 grey dots are true negatives."></pr-plot></div>
<figcaption>The 200 test emails at the threshold 0.5. Left of the line is what is spam, inside the circle is what the model calls spam.</figcaption>
</figure>

At the threshold 0.5, the circle catches 11 of the 20 spam emails (blue) and 4 normal ones (orange-red). The other 9 spam emails are outside it (purple), and the remaining 176 normal emails are correctly left out (grey).

Two numbers describe the circle. Precision is the share of the circle that is blue, the share of flagged emails that are spam:

$$
\text{precision} = \frac{\text{TP}}{\text{TP} + \text{FP}} = \frac{11}{11 + 4} = 0.73
$$

Recall is the share of the left half that is inside the circle, the share of all spam that gets caught:

$$
\text{recall} = \frac{\text{TP}}{\text{TP} + \text{FN}} = \frac{11}{11 + 9} = 0.55
$$

Precision asks how much you can trust a flag, and recall asks how much spam slips through. The model is right about 73 % of its flags but misses almost half the spam. The never-flag filter with its 90 % accuracy has a recall of 0, so these numbers expose it immediately.

The same four counts are often written as a 2×2 table, called the confusion matrix:

| | flagged as spam | not flagged |
| --- | ---: | ---: |
| **actual spam** | 11 (TP) | 9 (FN) |
| **actual normal** | 4 (FP) | 176 (TN) |

When one number is needed, the F1 score combines the two in a way that is only high when both are high.

## Thresholds

The threshold 0.5 is a choice, not part of the model. The model gives a probability, and the threshold decides where it turns into a flag. Lower it, and the model flags more emails, so the circle grows.

<figure>
<div class="linear-maps single"><pr-plot label="The same square of 200 emails, with the circle of flagged emails growing as the threshold steps down from 0.9 to 0.02. At 0.9 the circle is small and holds 8 blue and 2 orange-red dots. As it grows, more purple dots on the left turn blue, but more grey dots on the right turn orange-red. At 0.02 it holds 19 of the 20 spam emails and 54 normal ones."></pr-plot></div>
<figcaption>Lowering the threshold grows the circle. It catches more spam, but also more normal email.</figcaption>
</figure>

The dots are placed so that emails with a higher probability of spam sit closer to the centre, so every threshold is a circle. Most spam is near the middle, which is what a good model should do, but some of it sits farther out than some normal emails, and no circle can separate them perfectly.

At 0.9, the circle is small and careful, with a precision of 0.80 but a recall of only 0.40. At 0.1, it catches 17 of the 20 spam emails, a recall of 0.85, but the precision falls to 0.52.

So precision and recall pull against each other, and the right threshold depends on what a mistake costs. For a spam filter, a lost important email is worse than a little spam, so precision matters more and the threshold stays high. For a screening test for a disease, a missed case is the expensive mistake, so recall matters more and the threshold goes low.

## The ROC curve

To judge the model itself, apart from any one threshold, sweep the threshold through all values and record two rates at each. The true positive rate is the recall, the share of spam that is caught. The false positive rate is the share of normal email that gets flagged, $\text{FP} / (\text{FP} + \text{TN})$. Plotting one against the other gives the ROC curve (receiver operating characteristic).

![A step curve rising from the bottom left to the top right corner, climbing steeply at first and hugging the top left corner, with the area under it shaded yellow. A dashed diagonal line marks guessing. Two points are marked: threshold 0.5 at a false positive rate of about 0.02 and a true positive rate of 0.55, and threshold 0.1 at about 0.09 and 0.85. The area under the curve is 0.95](./figures/roc.svg "Each point on the curve is one threshold. A good model climbs steeply, catching most spam before it flags much normal email.")

The curve starts at the bottom left, where the threshold is so high that nothing is flagged, and ends at the top right, where everything is. A model that guesses at random follows the dashed diagonal, since it flags spam and normal email at the same rate.

The area under the curve, the AUC, sums the whole curve up in one number. Here it is 0.95. It has a plain meaning. Pick one spam email and one normal email at random, and the AUC is the probability that the model gives the spam the higher score. An AUC of 0.5 is guessing and 1 is a perfect ranking. With very rare positives, the false positive rate can look small even when the flags are full of mistakes, and precision against recall gives a more honest picture.

## Cross-validation

A good metric is only half of it. The rest of this note is about keeping the measurement honest, starting with the data it is measured on. So far the data has been [split](/posts/overfitting-and-generalization/) into training, validation and test sets. With little data, setting aside a validation set hurts twice. The model trains on fewer points, and the validation score rests on only a few of them, so it depends a lot on which points ended up there.

Cross-validation reuses the data instead. In k-fold cross-validation, split the training data into $k$ equal parts, called folds. Train on $k - 1$ of them and score the model on the one left out. Repeat $k$ times, so that every fold is left out once, and average the $k$ scores.

![Five rows labelled round 1 to round 5, each a bar of five equal parts. In each round a different part is yellow and marked validate, moving one step to the right each time, and the other four parts are white. Each row ends with its own score](./figures/k-fold.svg "5-fold cross-validation. Every point is used for validation exactly once and for training four times.")

Every point is used for validation once and for training $k - 1$ times, so nothing is wasted, and the average over $k$ scores is steadier than a single one. The cost is training the model $k$ times. Common choices are $k = 5$ or $k = 10$.

For the 20 training points of the polynomials, 5-fold cross-validation gives an average validation error of 0.140 for degree 3, the lowest, while from degree 9 on the errors grow from about 90 into the millions. It picks degree 3, the same degree that did best on the 2,000 test points, and it needed no separate validation set to do so. The test set still stays locked away until the very end.

## Leakage

All of this only works if the test data stays unseen. Leakage is when information from the test data, or information that wouldn't be available in real use, sneaks into training. The model then looks better in evaluation than it will be in practice, and nothing in the score shows it.

Leakage rarely looks like cheating. The common cases are:

- **Preprocessing on all the data.** Scaling the features, filling in missing values or choosing the most useful features is part of training. Doing it on the whole dataset before splitting lets the test set shape the model. In cross-validation, it has to happen inside each round, on the training folds only.
- **Duplicates across the split.** The same email, image or customer in both the training and the test set. The model only has to remember it. Near-duplicates, like two photos of the same object, count too.
- **Features from the future.** A feature that is only known after the event being predicted. A model that predicts whether a patient has a disease from records that include the treatment for it will look excellent and be useless before the diagnosis.
- **Random splits of time data.** For predictions about the future, like sales or prices, a random split lets the model train on later data and test on earlier data. The test set should come after the training data in time, as it will in use.
- **Tuning on the test set.** Checking the test score after every change and keeping what helps. Each look is small, but together they fit the model to the test set, the same problem as choosing the degree on it.

The common thread is a single question to ask of every step. Would this information be available at the moment the model makes a real prediction? If not, it must not reach training.

A related problem is a test set that doesn't match real use. A spam filter tested on last year's emails, or a medical model tested on patients from one hospital, measures performance on that data, and new data may differ. Like a [biased sample](/posts/sampling-and-the-law-of-large-numbers/), it can give a precise answer to the wrong question.

## Summary

The metric has to fit the task. For regression, RMSE and MAE give a typical miss in the units of $y$, and R² compares the model to predicting the mean, as the share of the variation it explains. It can be negative on new data. For classification, accuracy hides failures on rare classes, so the predictions are split into true and false positives and negatives. Precision is the share of flags that are right, and recall is the share of positives that get caught. The threshold trades one against the other, and the ROC curve and its AUC judge the model over all thresholds at once. Cross-validation lets every point serve for both training and validation, and the whole evaluation is only as good as the wall between training and test data. Leakage through that wall makes a model look better than it is.

With a loss, a way to control overfitting and an honest way to measure, the groundwork is in place. The only model so far is still the straight cut of a linear model, though. [Nearest neighbours](/posts/k-nearest-neighbors/) is the first method that follows a curved boundary without anyone choosing the features that bend it.
