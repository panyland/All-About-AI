---
title: "Random Forests and Boosting"
date: 2026-12-03
order: 42
description: ""
tags: []
stage: classical-ml
draft: false
---

Random forests and boosting both combine many decision trees into one model, called an ensemble. A single [decision tree](/posts/decision-trees/) is unstable, and a small change in the data can change the whole tree. The two methods fix this in opposite ways. A random forest grows many trees independently and averages them. Boosting grows trees one after another, and each new tree corrects what the earlier ones got wrong.

## Random forests

A random forest averages many deep trees, each grown a little differently. Two tricks make them differ:

- **Bootstrap samples.** Each tree is trained on its own random sample of the training data, drawn with replacement, so some examples appear twice and others not at all.
- **Random features.** At each split, a tree may only choose among a random subset of the features.

For a prediction, the trees vote, or for a number, their predictions are averaged.

Averaging works for the same reason a sample mean is steadier than a single value. The [standard error](/posts/sampling-and-the-law-of-large-numbers/) of a mean of $n$ independent values is $\sigma / \sqrt{n}$, so the spread shrinks as more values are averaged. Each deep tree has low bias but high variance, and averaging cancels much of the variance while keeping the low bias. The trees aren't fully independent, since they learn from the same data, and the two tricks are there to make them as different as possible.

On the 120 loan applicants that a decision tree sorted into repaid and defaulted from their income and debt payments, the fully grown tree got 81.2 % of the 2,000 test applicants right. A forest of 300 fully grown trees gets 86.1 %, even though its trees on their own average only 76.8 %, since each saw only part of the data and often only one of the two features at a split. The trees make different mistakes, and in the vote, the mistakes cancel out.

On this small two-feature dataset, a well-chosen depth-3 tree did even better, with 88.5 %. Forests help most when there are many features and no obvious simple tree. They are hard to overfit, since adding more trees only makes the average steadier, and they work well with almost no tuning.

## Boosting

Boosting works the other way around. Instead of many deep trees side by side, it builds a chain of small ones, each trained on what the chain still gets wrong.

The running example is daily electricity demand in a city against the day's outdoor temperature, for 120 days. Demand is lowest at mild temperatures, around 18 °C. It rises steeply on cold days, from heating, and more gently on hot days, from cooling. A straight line can't follow this U shape, and the best line has a typical miss (RMSE) of 22.0 GWh on 2,000 test days.

Gradient boosting with small trees goes like this:

1. Start with a constant prediction, the average demand of 87.2 GWh.
2. Compute the residuals, the actual demand minus the current prediction for each training day.
3. Fit a small tree, here with depth 2, to the residuals.
4. Add a fraction of that tree to the prediction, here 0.1 of it. This fraction is the learning rate.
5. Repeat from step 2.

The first tree finds that days below −8 °C are 70 GWh above the average, so it adds $0.1 \times 70 = 7$ GWh to the prediction for those days. Days between 4 °C and 35 °C are 19 GWh below, so it takes 1.9 GWh off for them. The next tree then looks at what is left.

<figure>
<div class="linear-maps single"><boost-plot label="Top: 120 days of electricity demand against outdoor temperature, U-shaped with its lowest point near 18 °C, and a red prediction that starts as a flat line at the average and bends towards the U shape as trees are added. Bottom: the residuals, what the prediction still gets wrong, with the newest tree's step-shaped fit in blue. At first the residuals form a large U of their own, and each tree's steps follow it. After about 50 trees the residuals are scattered evenly around zero. By 1,000 trees the prediction has turned jagged, chasing single days."></boost-plot></div>
<figcaption>Each new tree (blue, bottom) is fitted to what the trees before it still get wrong, and a tenth of it is added to the prediction (red, top).</figcaption>
</figure>

At first, the residuals form a large U of their own, and each tree carves a few steps into it. Every tree only moves the prediction a little, so after 10 trees the test error has fallen from 33.8 to 15.6 GWh, and after 20 to 9.8. Around 47 trees it reaches its lowest point, 7.9 GWh, very close to 7.1, the day-to-day noise that no model can predict. The residuals are then scattered evenly around zero, with no pattern left to learn.

Each tree on its own is a crude model, with only four flat steps. Together, dozens of them add up to a curve that follows the U closely. Each tree learns the leftovers of all the trees before it.

## Why it is called gradient boosting

The residuals have a deeper meaning. Treat the predictions $F_1, \dots, F_n$ for the $n$ training days as the variables, and measure the loss with the squared error, $L = \frac{1}{2} \sum_{i=1}^{n} (y_i - F_i)^2$. Its partial derivative with respect to one prediction is

$$
\frac{\partial L}{\partial F_i} = -(y_i - F_i)
$$

so the residual $y_i - F_i$ is exactly the negative gradient. Fitting a tree to the residuals means fitting it to the direction of steepest descent, and adding 0.1 of it is a step of [gradient descent](/posts/gradient-descent/) with step size 0.1. The difference is that the steps are taken in the space of predictions instead of parameters, and a tree is used to turn the step into a rule that also works for new inputs.

This view is what makes the method general. For any loss with a gradient, compute the gradient of the loss with respect to each prediction, fit a tree to its negative, and take a small step.

## Boosting a classifier, tree by tree

For classification, the sum of the trees is a score, the log-odds of default as in [logistic regression](/posts/linear-models/), and the sigmoid turns it into a probability. With the cross-entropy loss, the negative gradient is the label, 1 for a default and 0 for a repayment, minus the predicted probability, again a residual. It says how surprised the model is by that applicant. A defaulter predicted at 0.9 has a residual of only 0.1, and one predicted at 0.3 has 0.7.

On the loan applicants, the chain starts with the share of defaults, 50 of 120 or 0.42, for everyone. Each tree is grown with the same search over splits as a single decision tree, but fitted to the residuals, so the curves show their squared error instead of the entropy. Each leaf holds a correction to the log-odds. To keep the steps visible, the learning rate here is 0.5.

<figure>
<div class="linear-maps single"><boost-tree-plot label="Top left: the 120 loan applicants, blue for repaid and red for defaulted, over a background shaded blue to red by the predicted probability of default. Each dot's size is its residual. The first tree is grown split by split: a yellow line sweeps across each region while curves beside the plot trace the squared error of the residuals, and the best split is marked. Its splits are debt below 40 %, then income below 35k and debt below 52 %. Its four leaves show corrections such as +1.02 and −0.62, the background shifts to red above 40 % debt and to blue below, and most dots shrink. The second tree is fitted to the new residuals and isolates three low-income applicants with low debt who repaid, giving them −1.13. Below the plot, a chain reads start plus 0.5 times tree 1 plus 0.5 times tree 2 and so on. Trees 3 to 50 follow quickly, and the background turns patchy as later trees chase single applicants."></boost-tree-plot></div>
<figcaption>Each tree is grown with the split search from the previous note, but on the residuals. Its leaf corrections join the chain, and the residuals that are left decide what the next tree looks for.</figcaption>
</figure>

The first tree finds the same structure as the single decision tree, debt below 40 % and then income below 35k, and most dots shrink. The second tree no longer sees the original labels, only what is left over. The first tree raised three low-income applicants with low debt who repaid to a probability of 0.56, so the second tree isolates them and brings them down to 0.29. Each tree looks for whatever the chain still gets most wrong.

After 4 trees, the test accuracy reaches 87.4 %. After that, the largest residuals belong to single applicants who defaulted against the odds, and later trees start carving small regions around them. After 50 trees, the training accuracy is 100 % and the test accuracy has fallen to 82.2 %.

## Why it works so well

Each small tree has high bias, since four steps can't describe much. But it also has low variance, since there is little room to fit noise. Boosting removes the bias one tree at a time, so the ensemble ends up flexible without any single part being flexible. A random forest does the opposite, starting from low-bias trees and averaging away their variance.

The learning rate matters more than it seems. With a learning rate of 1, each tree is added in full, and the best test error, 8.3 GWh, comes after only 9 trees. With 0.1 it takes 47 trees but reaches 7.9. Small steps let later trees correct the mistakes of earlier ones instead of piling on top of them, the same reason a small step size makes gradient descent more reliable.

Boosting can overfit, as both examples showed. After the pattern is learned, the trees start fitting the noise in the residuals, and the training error keeps falling while the test error rises. For the electricity demand, it rises to 9.1 GWh after 300 trees and 10.2 after 1,000. So the number of trees is chosen by early stopping. Keep adding trees while the error on validation data improves, and stop when it doesn't.

In practice, gradient-boosted trees are among the most successful methods in machine learning. For tabular data, rows of examples with columns of features like a spreadsheet, they are usually the first choice and often beat neural networks. They need no feature scaling, handle mixed feature types and missing values well, and train fast. Their main cost is tuning, since the learning rate, the tree size and the number of trees all interact.

## Forests and boosting side by side

| | random forest | gradient boosting |
| --- | --- | --- |
| trees | deep, grown independently | small, grown one after another |
| each tree learns | the labels, from its own sample | the residuals of the trees before it |
| what it reduces | variance | bias |
| more trees | never hurts | eventually overfits |
| tuning | little | learning rate, tree size, number of trees |

## Summary

Both methods turn many weak or unstable trees into one strong model. A random forest averages many deep trees, each grown on a bootstrap sample with random features, so their mistakes cancel out and the variance falls. Gradient boosting adds small trees one at a time, each fitted to the residuals of the trees before it, which are the negative gradient of the loss, so each tree is one step of gradient descent on the predictions. A small learning rate and early stopping keep it from overfitting, and the result is one of the strongest methods there is for tabular data.
