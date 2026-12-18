---
title: "The Multilayer Perceptron"
date: 2026-12-03
order: 46
description: ""
tags: []
stage: deep-learning
draft: false
---

Deep learning is machine learning with models built from many layers, where each layer turns the output of the previous one into new features. The multilayer perceptron (MLP) is the simplest of these models, and it already contains every basic idea of deep learning. Before the network itself, it helps to see why a new kind of model is needed at all.

## Why deep learning

[PCA](/posts/principal-component-analysis/) builds new features from the data, but only straight mixes of the old ones and without looking at the labels. Every other classical model worked on features that someone chose. For the [handwritten digits](/posts/k-nearest-neighbors/) scanned at 8×8 pixels, the raw pixels were good enough, and kNN read 98.3 % of the test images correctly. But a colour photo of 1000×1000 pixels is 3 million numbers, and raw pixels say very little about what the photo shows. The same cat, moved ten pixels to the left, has dark pixels in different places, so its vector is far from the original one.

The classical answer was feature engineering. Experts designed features by hand, such as edge detectors and texture measures for images, or word counts for text, and fed those to a linear model, an [SVM](/posts/support-vector-machines/) or a [forest](/posts/random-forests-and-boosting/). This took years of work in each field, and the model could never be better than its features. [Linear models](/posts/linear-models/) ran into the same wall on a small scale, where new features could bend the boundary, but they had to be chosen by hand.

Deep learning learns the features too. The model is a stack of layers, and each layer computes new features from the previous layer's output. In a network trained on photos, the first layers end up responding to edges and colour blobs, the middle layers to textures and parts like eyes or wheels, and the last layers to whole objects. Nobody tells the network to do this. It happens because these features help to lower the loss. This is called representation learning, and "deep" refers to the number of layers.

This also changes how a model grows with data. A fixed set of hand-made features can only hold so much, so a classical model levels off as the data grows, while a deep network keeps improving with more data and more layers. In 2012, a deep network trained on a million labelled photos cut the error in a large image recognition competition from 26 % to 15 %, and within a few years, learned features had replaced hand-made ones in images, sound and text.

The price is a lot of data and computing power, and weights that are hard to read. On a table of a few dozen meaningful columns, like house prices or customer data, [boosted trees](/posts/random-forests-and-boosting/) often still win. Deep learning shines when the input is raw, high-dimensional and plentiful.

## A single neuron

The basic unit of the network is the neuron. It takes a few numbers in and gives one number out, in two steps. First it computes a weighted sum of its inputs plus a bias, the same score as in a [linear model](/posts/linear-models/). Then it passes the score through a fixed nonlinear function $\varphi$, called the activation:

$$
z = w_1 x_1 + w_2 x_2 + w_3 x_3 + b = \mathbf{w} \cdot \mathbf{x} + b, \qquad a = \varphi(z)
$$

![A diagram of one neuron. Three input circles x1, x2 and x3 on the left send arrows, labelled with the weights w1, w2 and w3, into a blue circle marked with a sigma, the weighted sum. A bias b enters the same circle from above. An arrow labelled z leads to a yellow box marked phi, the activation, and an arrow from it leads to the output a](./figures/neuron.svg "One neuron. The inputs are weighted and summed with the bias into the score z, and the activation turns z into the output a.")

The weights and the bias are the neuron's parameters, the numbers that training adjusts. The activation has no parameters, it is chosen in advance and stays the same.

A small example makes it concrete. Take the inputs $\mathbf{x} = (2, 1, 3)$, the weights $\mathbf{w} = (0.5, -1, 0.25)$ and the bias $b = 0.5$. The score is $z = 1 - 1 + 0.75 + 0.5 = 1.25$. With the [sigmoid](/posts/linear-models/) as the activation, the output is $\sigma(1.25) = 0.78$. With a bias of $-1$ instead, the score would be $-0.25$ and the output 0.44.

With the sigmoid as its activation, one neuron is exactly logistic regression. The name of the network comes from the perceptron, a model from 1958 that was a single neuron with a step function as its activation. The neuron is loosely inspired by a brain cell, but the networks here are functions built from weighted sums.

## Activation functions

The activation decides what the neuron does with its score. Four of them are worth knowing:

![Four small plots of an activation function phi of z for z from minus 5 to 5. Step: 0 for negative z, jumping to 1 at zero. Sigmoid: a smooth S-curve from 0 to 1, passing 0.5 at zero. Tanh: the same S-shape from minus 1 to 1, passing through zero. ReLU: flat at 0 for negative z, then a straight line rising with slope 1](./figures/activations.svg "Four activation functions. The step and the sigmoid give a value between 0 and 1, tanh one between −1 and 1, and ReLU keeps positive scores and cuts negative ones to 0.")

- **Step**, the original perceptron's activation, gives 1 for a positive score and 0 otherwise. Its slope is 0 everywhere except at the jump, so [gradient descent](/posts/gradient-descent/) gets no signal from it, and it is no longer used.
- **Sigmoid**, $\sigma(z) = 1/(1 + e^{-z})$, is a smooth version of the step. It squashes any score into the range from 0 to 1.
- **Tanh** has the same S-shape, but goes from $-1$ to 1 and is centred at 0. A score of 2 gives 0.96, and $-2$ gives $-0.96$.
- **ReLU** (rectified linear unit), $\max(0, z)$, keeps a positive score as it is and turns a negative one into 0. The example neuron above would give 1.25, or 0 with the bias of $-1$.

ReLU is the default for the neurons inside a network today. It is cheap to compute, and its slope is 1 for every positive score. The sigmoid and tanh flatten out for large scores in either direction, where their slope is almost 0. At $z = 5$, the slope of the sigmoid is only 0.0066, so a neuron there barely reacts when its weights change, and training slows down.

A ReLU neuron is either off, giving 0, or on, passing its score through unchanged. The bias decides where it switches on.

## From neurons to a layer

A layer is many neurons that all look at the same input, each with its own weights and bias. Each neuron computes its own score and its own activation, so a layer of 16 neurons turns the input into 16 new numbers. These are new features, computed by the network instead of chosen by hand.

Writing it out neuron by neuron gets long, so the weights go into a [matrix](/posts/matrices/). Row $j$ of $W$ holds the weights of neuron $j$, and the vector $\mathbf{b}$ holds the biases. The whole layer is then one matrix-vector product, followed by the activation applied to each number separately:

$$
\mathbf{h} = \varphi(W\mathbf{x} + \mathbf{b})
$$

To see what a layer can do, take a single input $x$ and three ReLU neurons with weight 1 and biases $0$, $-1.5$ and $-3$. Each one draws a hinge, a flat line at 0 that bends upwards at the point where its score crosses zero, at $x = 0$, $1.5$ and $3$. An output neuron without activation then adds them up with the weights $1$, $-2$ and $2$:

![Two plots over x from minus 1 to 4.5. Left, titled three neurons: three hinge-shaped lines, each flat at zero and then rising with slope 1, starting at x equals 0 in blue, at 1.5 in orange and at 3 in purple. Right: their weighted sum, h1 minus 2 h2 plus 2 h3, a zigzag line that is flat at 0 up to x equals 0, rises to 1.5 at x equals 1.5, falls back to 0 at x equals 3, and rises again to 1.5 at 4.5. Dotted vertical lines mark x equals 0, 1.5 and 3 in both plots](./figures/relu-sum.svg "Three ReLU neurons each draw a hinge. Added with the weights 1, −2 and 2, they give a line that rises, falls and rises again.")

Below $x = 0$, all three neurons are off and the output is 0. From 0 to 1.5, only the first neuron is on, and the output rises with slope 1. At 1.5 the second neuron switches on, and its weight of $-2$ turns the slope to $1 - 2 = -1$. At 3 the third switches on, and the slope becomes $1 - 2 + 2 = 1$ again. The result rises, falls and rises, something no single linear model can draw.

Each neuron adds one bend, and the weights decide where the bends are and how sharp they are. With more neurons, there are more bends, and the curve can follow more complicated shapes. Training finds the weights and biases that put the bends where the data needs them.

## Why the activation matters

Without the activation, all of this falls apart. Remove the ReLU from the three neurons, and each one is a straight line, $x$, $x - 1.5$ and $x - 3$. Adding straight lines gives a straight line, here $x - 2(x - 1.5) + 2(x - 3) = x - 3$.

The same holds for whole layers. Two layers without activation, with a superscript marking the layer each weight matrix and bias belongs to, give

$$
W^{(2)}\big(W^{(1)}\mathbf{x} + \mathbf{b}^{(1)}\big) + \mathbf{b}^{(2)} = \big(W^{(2)}W^{(1)}\big)\mathbf{x} + \big(W^{(2)}\mathbf{b}^{(1)} + \mathbf{b}^{(2)}\big)
$$

which is again one matrix times $\mathbf{x}$ plus one vector. A chain of linear maps is a [single linear map](/posts/linear-transformations/), the product of their matrices. A hundred layers without activations can do no more than one. The activation between the layers is what lets the network bend.

## Stacking layers

The multilayer perceptron puts layers one after another. The outputs of one layer are the inputs of the next, so each layer builds new features out of the features of the layer before. An MLP with two hidden layers computes

$$
\begin{aligned}
\mathbf{h}^{(1)} &= \varphi\big(W^{(1)}\mathbf{x} + \mathbf{b}^{(1)}\big) \\
\mathbf{h}^{(2)} &= \varphi\big(W^{(2)}\mathbf{h}^{(1)} + \mathbf{b}^{(2)}\big) \\
\hat{\mathbf{y}} &= W^{(3)}\mathbf{h}^{(2)} + \mathbf{b}^{(3)}
\end{aligned}
$$

and the last line is followed by whatever the output needs, such as a sigmoid for a probability. Computing these lines in order, from the input to the prediction, is called the forward pass. As a whole, the network is a [composition of functions](/posts/functions/), one per layer.

![A diagram of a neural network with four columns of circles connected by thin lines. From left to right: an input layer of 3 white circles marked x, hidden layer 1 and hidden layer 2 with 5 light blue circles each, marked h1 and h2, and an output layer of 2 yellow circles marked y-hat. Every circle is connected to every circle in the next column, and the gaps between columns are labelled W1 b1, W2 b2 and W3 b3](./figures/network-diagram.svg "An MLP with two hidden layers. Each circle is one neuron, each line one weight, and each gap between columns one weight matrix with its biases.")

Each circle in the diagram is the neuron from the beginning of this note, with its own weighted sum and activation, and each line is one of its weights. The layers between the input and the output are called hidden, because the data never says what their values should be. Only the input and the output are given, and the network decides what to compute in between. Every neuron is connected to every neuron in the next layer, so these layers are also called fully connected. The number of layers is the depth of the network, and the number of neurons in a layer is its width.

## The output layer and the loss

The output layer and the loss come straight from [linear models](/posts/linear-models/), as the last layer of the network:

| task | output layer | loss |
| :--- | :--- | :--- |
| regression | the score itself | squared error |
| two classes | sigmoid | cross-entropy |
| more classes | softmax, one score per class | cross-entropy |

An MLP is a linear model whose features are computed by the hidden layers instead of chosen by hand. The loss is the same, and only the model in front of it has become more flexible.

Training is gradient descent on that loss, over all the weights and biases of all layers at once, usually with [mini-batches](/posts/stochastic-gradient-descent/) and [Adam](/posts/momentum-and-adam/). Each gradient follows from the [chain rule](/posts/the-chain-rule/), since the loss depends on the first layer's weights through every layer after it.

One thing is different from logistic regression. The loss of a network with hidden layers isn't [convex](/posts/convexity/), so gradient descent can end up in different places from different random starts. In practice, large networks find good solutions anyway, but two networks trained the same way rarely end up with the same weights.

## How many parameters

Each layer has one weight per connection and one bias per neuron. An MLP for the 8×8 digits with 64 inputs, one hidden layer of 32 ReLU neurons and 10 softmax outputs has

$$
\underbrace{64 \cdot 32 + 32}_{\text{hidden layer}} + \underbrace{32 \cdot 10 + 10}_{\text{output layer}} = 2080 + 330 = 2410
$$

parameters, compared with 650 for softmax regression on the same pixels. On the 400 test digits, it reads 96.75 to 97.5 % correctly over five random starts, against 96.75 % for softmax regression, so one start does no better at all. On small, clean images like these, the hidden layer barely helps, because the pixels are already good features.

The count grows fast with the input. For larger digit images of 28×28 pixels and 128 hidden neurons, the same network already has 101,770 parameters. For a 1000×1000 colour photo, a first layer of only 1,000 neurons would need 3 billion weights, since every neuron connects to every one of the 3 million inputs.

## Summary

Deep learning stacks layers that learn their own features from raw data, instead of relying on features chosen by hand. It trains everything end to end with gradient descent and keeps improving with more data, but it needs a lot of data and computing power. The multilayer perceptron is the simplest deep network. A neuron computes a weighted sum of its inputs plus a bias and passes it through an activation, today usually ReLU. A layer is many neurons on the same input, one matrix-vector product followed by the activation, and each ReLU neuron adds one bend to what the layer can draw. Without the activations, any stack of layers collapses into a single linear map. The MLP chains layers into a forward pass from the input to the output, and its last layer is a linear model on the learned features, with the same output functions and losses as before.
