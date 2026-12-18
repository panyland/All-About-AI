---
title: "Training Neural Networks"
date: 2026-12-03
order: 48
description: ""
tags: []
stage: deep-learning
draft: false
---


Training a neural network uses a recipe that is already familiar: a forward pass, the loss, [backpropagation](/posts/backpropagation/) for the gradient, and a gradient descent step, repeated many times. Whether the result is any good depends on a handful of choices around that loop, such as how the inputs are scaled, how the weights start, how big the steps are and how overfitting is kept in check. This note makes those choices one at a time on a small made-up problem, where the effect of each one can be seen.

## A toy problem

Each data point has two features, $x_1$ and $x_2$, and one of two classes. Points above the wavy curve $x_2 = 0.8 \sin(2x_1)$ are class 1, and points below it are class 0. To make it realistic, 8 % of the labels are flipped at random, the noise that real data always has. So even the true curve itself gets only about 90 % of the points right (90.7 % of the training points and 90.1 % of the validation points), and a network that does better on its training points has started to learn the flipped labels.

There are 150 training points and 1,000 validation points. The training set fits the weights, and the [validation set](/posts/overfitting-and-generalization/) judges every choice below. With only two features, the network's decision can also be drawn as a map, which the overfitting section below makes use of.

## The first run

The first network is a [multilayer perceptron](/posts/multilayer-perceptron/) with two hidden layers of 32 ReLU neurons, 1,218 parameters in all, and a softmax output with two classes. The loss is the cross-entropy. Training uses [Adam](/posts/momentum-and-adam/) with a learning rate of 0.01 and [mini-batches](/posts/stochastic-gradient-descent/) of 32 points, so one epoch, one pass through the shuffled training set, is 5 steps.

During training, two numbers are watched after every epoch, the loss on the training set and the loss on the validation set. The training loss shows whether the optimization works at all. The validation loss shows whether what the network learns carries over to new points.

Before training, the loss is 0.84. A model that knew nothing and gave both classes a probability of 0.5 would have a loss of $-\ln 0.5 = 0.69$, so the random start is a little worse than an honest guess. After 200 epochs, the network classifies 84.2 % of the validation points correctly. The training loss has fallen to 0.20 but the validation loss only to 0.58, so the network already fits its own points better than new ones. This gap is the start of overfitting, which is treated below.

## Preparing the inputs

Both features here lie between about $-2$ and 2, which suits a network well. Suppose instead that $x_1$ had been measured in units 100 times smaller, so that it ran from $-200$ to 200. The problem is exactly the same, but the first layer's scores are now about 100 times too large for the random starting weights. The network starts with a loss of 69.7, extremely confident and mostly wrong, and after 200 epochs it gets only 77.1 % of the validation points right.

The fix is to [standardize](/posts/k-nearest-neighbors/) each feature first, subtracting its mean and dividing by its standard deviation, both computed on the training set only. With that, the same run is back to 83.8 %. Features on very different scales also make the loss bend much more sharply in some directions than in others, a [narrow valley](/posts/momentum-and-adam/), where one learning rate can't fit both directions.

## Initialization

The weights need a starting point, and the obvious one, all zeros, doesn't work at all. With every weight at zero, every hidden neuron outputs 0, and by [backpropagation](/posts/backpropagation/) each weight's gradient is a product containing either a zero input or a zero weight, so only the output biases can learn. The network gives every point the same answer, and it gets 51.9 % of the validation points right, no better than a coin.

Starting all weights at the same nonzero value fails in a subtler way. Every hidden neuron then computes the same thing and gets the same gradient, so they stay identical forever, and 32 neurons do the work of one. A random start breaks this symmetry, so each neuron can learn something different.

The size of the random weights matters too. A neuron's score is a sum over all its inputs, so with $n$ inputs its [variance](/posts/expectation-and-variance/) grows $n$ times, and through many layers, any change in scale multiplies. The standard choice for ReLU networks draws each weight from a normal distribution with a standard deviation of $\sqrt{2/n}$. The $1/n$ in the variance cancels the growth from summing, and the 2 makes up for ReLU zeroing about half the scores, so the values stay about the same size from layer to layer. It was used in every run so far.

The difference shows clearly in a deeper network, with five hidden layers of 64 neurons. With weights of standard deviation 1 instead of $\sqrt{2/64} = 0.18$, the network gets 78.0 % of the validation points right after 200 epochs, against 84.0 % with the scaled start.

## The learning rate

The learning rate is the most important setting in training. In [gradient descent](/posts/gradient-descent/), too small a step crawls, and too large a step overshoots and blows up. The animation shows the same thing on the first network, trained with plain SGD so that the learning rate isn't adapted along the way.

<figure>
<div class="linear-maps single"><lr-plot label="Training loss against epoch, from 0 to 200, for three runs of the same network. With learning rate 0.001, in blue, the loss falls slowly and smoothly from 0.84 to 0.42, and validation accuracy reaches 78 percent. With learning rate 0.3, in orange, the loss drops below 0.45 within two epochs and then keeps falling with small wiggles, reaching 86 percent accuracy. With learning rate 100, in purple, the loss jumps to about 270 at once and then keeps jumping around between about 1 and 50, ending at 52 percent accuracy. The loss axis is logarithmic."></lr-plot></div>
<figcaption>The same network, the same data and the same start, with three learning rates. The loss axis is logarithmic, so each step up is ten times more, and the percentages are the validation accuracy.</figcaption>
</figure>

With $\eta = 0.001$, the loss falls steadily but much too slowly. With $\eta = 0.3$, it drops within two epochs, and the network ends up the best of the three. With $\eta = 100$, the first step overshoots so far that the loss jumps to 272, and it never settles. The network ends up giving every point the same answer. Far smaller rates already fail the same way, $\eta = 3$ included.

In between, a wide range works, from about 0.03 to 1 on this network. The usual way to find a good value is to try a few that are 3 to 10 times apart and keep the one with the lowest validation loss. Adam is less sensitive, since it scales each step itself, but it still has a learning rate.

The learning rate doesn't have to stay fixed. In [SGD](/posts/stochastic-gradient-descent/), a large step gets close quickly but then jitters around the minimum, so training usually lowers the learning rate over time, following a learning rate schedule. Large networks often also start with a short warm-up, where the learning rate grows from almost 0 over the first steps, since the gradients from the random starting weights aren't reliable yet.

## Batch size

The batch size decides how many points go into each gradient estimate. With plain SGD, $\eta = 0.1$ and 200 epochs, batches of 8 points (19 steps per epoch) reach 85.5 % on the validation set. Using all 150 points at once, one step per epoch, reaches only 81.0 %, because in the same 200 epochs it takes 200 steps instead of 3,800. That is the trade-off of the batch size, noisy cheap steps against precise expensive ones.

On a graphics card, a batch of 128 points takes about as long as a batch of 8, because the points are processed in parallel. So in practice, batches are as large as the hardware handles comfortably, and the learning rate is raised along with the batch size, since a less noisy gradient can take a bigger step.

## Overfitting

To see overfitting clearly, the network now gets two hidden layers of 128 neurons, 17,154 parameters for only 150 training points, and trains for 1,500 epochs with Adam.

<figure>
<div class="linear-maps single"><overfit-boundary-plot label="Two panels. Left: the 150 training points, blue below and orange above a dashed wavy curve, with a few points of each colour on the wrong side, over a background shaded blue or orange by the network's predicted class. Right: the training loss in blue and the validation loss in orange against epoch, from 0 to 1500. In the first epochs the shaded border becomes a smooth wave close to the dashed curve, and both losses fall. The validation loss reaches its lowest point at epoch 76, marked with a dot. After that the border grows small bulges and islands around the wrongly labelled points, the training loss keeps falling towards zero and the training accuracy reaches 100 percent, while the validation loss climbs steadily to about 1.5 and the validation accuracy drops."></overfit-boundary-plot></div>
<figcaption>A big network trained for too long. First it learns the wave, then it starts bending its border around the noisy points, and the validation loss turns up.</figcaption>
</figure>

In the first few dozen epochs, the border becomes a smooth wave close to the true curve, and both losses fall. The validation loss is lowest at epoch 76. After that, the network keeps lowering its training loss the only way left, by bending the border around the points with flipped labels, growing bulges and little islands for them. After 1,500 epochs it gets all 150 training points right, mistakes included, but only 81.3 % of the validation points, and the validation loss has climbed to 1.47.

The validation accuracy drops much less than the loss rises, because the network grows ever more confident about the validation points it gets wrong, and the cross-entropy punishes a confident mistake hard. A rising validation loss is the first sign of overfitting, before the accuracy shows it.

Three fixes are standard, and they can be combined.

**Early stopping** keeps the weights from the epoch with the lowest validation loss. Training runs on for a while, and if the validation loss hasn't improved for a set number of epochs, it stops and goes back to the best weights. It costs nothing and is used almost always.

**Weight decay** is the [ridge penalty](/posts/regularization/), $\lambda$ times the sum of the squared weights, added to the loss. Its gradient pulls every weight a little towards zero at each step, hence the name. Small weights give gentle slopes and so a smooth function, and the border can't bend sharply around single points.

**Dropout** switches off a random half of the hidden neurons at each training step, a new half every time. The neurons that stay on have their outputs doubled, so the next layer gets inputs of the same size on average. For prediction, every neuron is on.

<figure>
<div class="linear-maps single"><dropout-plot label="A network with 4 inputs, two hidden layers of 7 neurons and 3 outputs. At each training step, a different random set of about half the hidden neurons turns grey and dashed, and all their connections disappear. Every few steps the network is shown for prediction, with all neurons and connections back."></dropout-plot></div>
<figcaption>Dropout. Each training step uses a different random half of the hidden neurons, and prediction uses all of them.</figcaption>
</figure>

Since any neuron can disappear, no neuron can rely on one particular other neuron, and each has to learn something useful on its own. Every step trains a different smaller network, and the full network at the end acts like an average of all of them, similar to the averaged trees in a [random forest](/posts/random-forests-and-boosting/).

![Four maps of the toy problem, each with the 150 training points, the dashed true curve and the network's predicted classes as blue and orange shading. No regularization, epoch 1500: the border is wavy but has bulges and small islands around wrongly labelled points, 81.3 percent validation accuracy. Early stopping, epoch 76: a smooth wave, slightly simpler than the true curve, 82.9 percent. Weight decay, epoch 1500: a smooth wave close to the true curve, 84.5 percent. Dropout, epoch 1500: a mostly smooth wave with a few small bumps, 84.6 percent](./figures/regularized-boundaries.svg "The same big network with and without regularization. Each fix keeps the border from bending around the noisy points.")

All three fixes keep the border close to the true wave instead of chasing single points, and all three do better on the validation set than the unregularized network. The validation loss shows the difference most clearly, 0.41 at the end with weight decay ($\lambda = 0.01$) against 1.47 without it.

## When training goes wrong

Most failed training runs show one of a few patterns in the loss:

- **The loss doesn't move from the honest guess**, $\ln 2 = 0.69$ for two classes or $\ln 10 = 2.30$ for ten. The network gives the same answer for everything. Check the initialization, and whether the learning rate is far too small.
- **The loss jumps up or becomes NaN** (not a number, when the values overflow). The learning rate is too large, as with $\eta = 100$ above.
- **The training loss falls and the validation loss rises.** The network overfits. Stop earlier, add weight decay or dropout, use a smaller network, or get more data.
- **Both losses stay high.** The network underfits. Make it bigger or train it longer.

A good first check before any long run is to train on a single batch. With 32 training points and 300 steps, the first network's loss falls from 0.92 to 0.004, and it gets all 32 points right. A network that can't memorize 32 points has a bug, and no setting will fix that.

## Summary

Training a network is the familiar loop of forward pass, backpropagation and gradient step, and the choices around it decide the result. Standardize the inputs, so the first scores have a sensible size. Start from random weights scaled by about $\sqrt{2/n}$, never from zeros. Pick the learning rate by trying values a few times apart and keeping the one with the lowest validation loss, and lower it as training goes on. Smaller batches take more, noisier steps, and larger ones use the hardware better. Watch the training and validation loss together. A big network trained long enough will bend its border around every noisy point, and a validation loss that turns up is the sign. Early stopping, weight decay and dropout keep it in check.
