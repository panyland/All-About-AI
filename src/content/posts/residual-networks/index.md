---
title: "Residual Networks"
date: 2026-12-03
order: 51
description: ""
tags: []
stage: deep-learning
draft: false
---

A residual network is a neural network in which each layer adds its output to its input instead of replacing it. These shortcuts are called skip connections. Together with normalization, which keeps the values inside the network at a steady size, they make it possible to train networks with dozens or even hundreds of layers.

[Recurrent networks](/posts/recurrent-neural-networks/) fought vanishing gradients across many time steps, and the LSTM's answer was a cell state updated by adding instead of multiplying. Deep networks hit the same problem across many layers, and the fix is the same idea.

## Deeper isn't automatically better

[Convolutional networks](/posts/convolutional-neural-networks/) stacked layers so that later ones could see more of the image and combine simple features into complex ones. More layers should then mean a more capable network, and at worst one that is just as good, since extra layers could learn to pass their input through unchanged.

In practice, plain networks stop improving after a certain depth and then get worse, which is called the degradation problem. The test is a [toy problem](/posts/training-neural-networks/) of 150 points with two features, split by the wavy curve $x_2 = 0.8 \sin(2x_1)$, with 8 % of the labels flipped. Every network here has hidden layers of 32 ReLU neurons and is trained with the same data and settings as the first run on that problem, with Adam, a learning rate of 0.01, mini-batches of 32 and 200 epochs. Every number here is an average over three runs, so it differs slightly from the single run there (83.5 % of the validation points for 2 hidden layers here, 84.2 % there).

The network with 2 hidden layers classifies 91.8 % of the training points correctly, and the one with 50 layers only 60.7 %. The true curve itself gets 90.7 % of the training points, so the small network already fits a few of the flipped labels. At 50 layers, every run ends up giving every point the larger class.

This isn't [overfitting](/posts/overfitting-and-generalization/). An overfit network does better on its training points, not worse. The 50-layer network has many more parameters than it needs, but the optimization can't find good values for them. The deep network isn't too flexible but too hard to train.

## Why the deep network fails

In [backpropagation](/posts/backpropagation/), the gradient travels from the output back through the layers, and at each layer it is multiplied by that layer's weights and the slope of its activation. Many such factors in a row [shrink or grow](/posts/recurrent-neural-networks/) the gradient exponentially. A network with 50 layers has the same problem in depth instead of in time.

The [scaled starting weights](/posts/training-neural-networks/) are designed to keep the values and the gradients at about the same size from layer to layer, and at the start they do. At the first step of the 50-layer network, the weight gradient has about the same size in every layer. After 20 epochs, it is about 80,000 times smaller in the first layer than in the last.

The chain of events goes like this. Early in training, a few steps push the scores of many ReLU neurons below zero. Such a neuron outputs 0 for every input, its slope is 0, so it is a factor of 0 in the chain and passes no gradient back. At the end of training, two thirds of the hidden neurons in the 50-layer network are dead in this way. Each layer lets less of the gradient through, and after 50 layers almost nothing reaches the early ones, so they stop learning, and the layers above them get no useful features to work with.

## Skip connections

A skip connection gives each layer an easier job. Instead of computing a completely new representation, the layer computes a change and adds it to its input:

$$
\mathbf{h}^{(l+1)} = \mathbf{h}^{(l)} + F\big(\mathbf{h}^{(l)}\big)
$$

Here $F$ is an ordinary layer, $F(\mathbf{h}) = \varphi(W\mathbf{h} + \mathbf{b})$, with its own weights. A layer with a skip connection around it is called a residual block, since $F$ only has to learn the residual, the difference between what the layer should output and its input.

![Two diagrams side by side. Left, plain layer: an arrow from h goes into a box F, and an arrow out of the box gives F of h. Right, residual block: the arrow from h splits at a dot. One path goes through the same box F, the other, in orange and labelled skip connection, goes around the box. Both paths meet at a plus sign, and the output is h plus F of h](./figures/skip-connection.svg "A plain layer replaces its input with F(h). A residual block sends the input around the layer as well and adds the two, so the output is h + F(h).")

Doing nothing is now easy. If $F$ outputs 0, the block passes its input through unchanged, so an extra block can't make the network much worse. A 50-layer residual network can always fall back to behaving like a shallower one and then use its extra layers where they help.

The gradient gets an easy path too. Going back through a plain layer, the gradient is multiplied by a factor. Going back through a residual block, it is multiplied by 1 plus that factor, because the input reaches the output once directly and once through $F$. Even when the path through $F$ is almost dead, the direct path carries the gradient back unchanged. This is the same trick as the LSTM's [cell state](/posts/recurrent-neural-networks/), whose path has no weight matrix and no tanh, so the gradient can pass through many steps.

The addition needs $\mathbf{h}^{(l)}$ and $F(\mathbf{h}^{(l)})$ to have the same size. Where a layer changes the size, for example from 2 inputs to 32 neurons in the first layer here, the skip path either is left out or multiplies $\mathbf{h}^{(l)}$ by a matrix that brings it to the new size.

Skip connections alone don't solve the problem, though. Each block adds an $F(\mathbf{h})$ of about the same size as $\mathbf{h}$, so with the scaled starting weights the values grow about 1.7 times per block. At the start, the last hidden layer's values are around 100 in a 10-layer residual network and around $10^{11}$ with 50 layers. The 10-layer network still trains well, but at 30 layers it already falls behind the plain one, and at 50 it does no better (see the table below). Something has to keep the values in check.

## Batch normalization

[Standardizing](/posts/training-neural-networks/) the input features gives every feature mean 0 and standard deviation 1. Batch normalization does the same for the scores inside the network, at every layer and every training step.

For one neuron, take its scores $z_1, \dots, z_B$ for the $B$ examples in the mini-batch. Batch normalization subtracts their mean, divides by their standard deviation, and then scales and shifts the result:

$$
\begin{aligned}
\mu &= \frac{1}{B} \sum_{i=1}^{B} z_i, \qquad \sigma^2 = \frac{1}{B} \sum_{i=1}^{B} (z_i - \mu)^2 \\
\hat{z}_i &= \frac{z_i - \mu}{\sqrt{\sigma^2 + \epsilon}}, \qquad y_i = \gamma \hat{z}_i + \beta
\end{aligned}
$$

The small $\epsilon$, here $10^{-5}$, avoids dividing by zero. The scale $\gamma$ and the shift $\beta$ are learned like the weights, one pair per neuron, so the network can still choose the size and position of each neuron's scores. Without them, every neuron would be forced to mean 0 and standard deviation 1. The result $y_i$ then goes through the ReLU as usual.

The animation shows batch normalization on a mini-batch of 4 examples, in a layer of 5 neurons, with $\gamma = 1$ and $\beta = 0$. Each column is one neuron, and the statistics are taken down the column. Neuron 5 has scores from 9 to 21 and neuron 2 from $-2.4$ to $-1.5$, but after normalization, both run from about $-1.3$ to 1.5. In each column, the order of the examples stays the same.

<figure>
<div class="linear-maps single"><norm-plot mode="batch" label="A grid of scores with 4 rows, examples 1 to 4 of a mini-batch, and 5 columns, neurons 1 to 5. The raw scores are on very different scales: neuron 1 has 11, 5, 9 and 7, neuron 2 has minus 1.5, minus 2.4, minus 2.0 and minus 2.1, neuron 3 has 4, minus 3, 6 and minus 7, neuron 4 has 2, 4, 3.5 and 2.5, and neuron 5 has 21, 9, 18 and 12. One column at a time is highlighted, its mean and standard deviation appear below it, for neuron 1 a mean of 8 and a standard deviation of 2.24, and its four numbers change into their standardized values, for neuron 1 1.34, minus 1.34, 0.45 and minus 0.45. At the end, every column has mean 0 and standard deviation 1."></norm-plot></div>
<figcaption>Batch normalization goes down each column. Every neuron is standardized over the examples in the mini-batch, so all neurons end up on the same scale.</figcaption>
</figure>

However the weights change during training, each neuron's scores arrive at the activation with a size the network chose, not one that drifts with every update. In practice, this lets networks train with larger learning rates and makes them less sensitive to the starting weights. Why it helps so much is still debated, but keeping the values in a steady range is the clearest effect.

At test time, a prediction for one point can't depend on which other points happen to be in its batch. So during training, each neuron also keeps a running average of $\mu$ and $\sigma^2$ over the batches, and at test time those averages are used instead. The same point then always gets the same answer.

The dependence on the batch is also batch normalization's weak side. With small mini-batches, $\mu$ and $\sigma^2$ are noisy estimates, and with a batch of one example they don't work at all. In an RNN, the scores at each time step would need their own statistics, and sequences of different lengths make that awkward.

## Layer normalization

Layer normalization uses the same formula but averages in the other direction. Instead of one neuron over the examples in the batch, it takes all $n$ neurons of one layer for one example:

$$
\mu = \frac{1}{n} \sum_{j=1}^{n} z_j, \qquad \sigma^2 = \frac{1}{n} \sum_{j=1}^{n} (z_j - \mu)^2, \qquad y_j = \gamma_j \frac{z_j - \mu}{\sqrt{\sigma^2 + \epsilon}} + \beta_j
$$

The animation uses the same scores as before. This time each row is one example, and the statistics are taken across the row.

<figure>
<div class="linear-maps single"><norm-plot mode="layer" label="The same grid of scores, 4 examples by 5 neurons. One row at a time is highlighted, its mean and standard deviation appear to the right of it, for example 1 a mean of 7.30 and a standard deviation of 7.97, and its five numbers change into their standardized values, for example 1 0.46, minus 1.10, minus 0.41, minus 0.66 and 1.72. At the end, every row has mean 0 and standard deviation 1, and in every row neuron 5 has the largest value and neuron 2 or 3 the smallest."></norm-plot></div>
<figcaption>Layer normalization goes across each row. Every example is standardized over the neurons of the layer, on its own, without looking at the other examples.</figcaption>
</figure>

Each example is normalized on its own, so the other examples in the batch don't matter. Training and testing compute exactly the same thing, a batch of one works fine, and each time step of a sequence can be normalized separately. This makes layer normalization the usual choice for networks that read sequences, while batch normalization remained the usual choice for CNNs.

The two animations end with different numbers, because each one keeps something different. After batch normalization, the differences between the examples remain, and example 1 is still above the batch average in most neurons. After layer normalization, examples 2 and 4 no longer have smaller scores than examples 1 and 3, but the pattern within each example remains, and neuron 5 is the largest in every row. Batch normalization compares each example with the rest of the batch, and layer normalization compares each neuron with the rest of its layer.

Normalization alone doesn't make the plain network trainable, though, as the table below shows. With batch normalization, the gradient now explodes instead of vanishing, and at the first step of the 50-layer network it is about 10,000 times larger in the first layer than in the last. Normalization keeps the values in range on the way forward, but the gradient still has to pass through 50 multiplications on the way back.

## Putting it together

Combined, each piece fixes the other's weakness. In each block, the normalization sits after the weights and before the ReLU, $F(\mathbf{h}) = \varphi\big(\text{norm}(W\mathbf{h} + \mathbf{b})\big)$, so every block adds an output of about the same size, and the values grow slowly instead of 1.7 times per block. The skip connections give the gradient its direct path back. The animation shows a plain network and a residual network with layer normalization, both with 50 layers, training side by side.

<figure>
<div class="linear-maps single"><residual-boundary-plot label="Two maps of the toy problem, each with the 150 training points in blue and orange and the true wavy border as a dashed line, shaded by the class each network predicts, stepping through the epochs from 0 to 200. Left, the plain 50-layer network: the whole map is blue at epoch 0 and the whole map is orange from epoch 1 on, with training accuracy 60.7 percent until the end. Right, the 50-layer residual network with layer normalization: the shading starts as one class, by epoch 5 a wavy border appears near the true one, with a setback to one class at epoch 8, and from there the border follows the curve more and more closely, reaching 92.0 percent training accuracy at epoch 200."></residual-boundary-plot></div>
<figcaption>Two networks with 50 layers on the toy problem. The plain one gives up and predicts one class everywhere, while the residual one with layer normalization finds the curve.</figcaption>
</figure>

The plain network gives every point the larger class after the first epoch and never recovers. The residual network finds the outline of the curve within 5 epochs, has a setback around epoch 8, and ends at 92.0 % of the training points. After 20 epochs, its gradient is about the same size in the first layer as in the last, where the plain network had a ratio of 80,000.

The table shows the training accuracy of every combination, averaged over three runs.

| hidden layers | plain | + batch norm | + layer norm | residual | residual + batch norm | residual + layer norm |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 2 | 91.8 | 88.0 | 93.1 | 90.4 | 88.4 | 91.3 |
| 10 | 88.9 | 88.7 | 84.0 | 94.0 | 89.6 | 92.7 |
| 30 | 85.8 | 84.9 | 60.7 | 73.3 | 86.4 | 92.4 |
| 50 | 60.7 | 68.2 | 60.7 | 60.2 | 86.9 | 92.7 |

Only the two combinations of skip connections and normalization hold up at 50 layers. With layer normalization, the residual network gets the same training accuracy at every depth. With batch normalization, it is a few points lower but just as steady.

On the validation points, the residual network with layer normalization gets between 82.3 % and 84.7 % at every depth, about the same as the 2-layer plain network's 83.5 %. A wavy curve in two dimensions doesn't need 50 layers, so depth doesn't help here. The point of the toy problem is that with skip connections and normalization, depth no longer hurts, and problems that do need many layers, such as images, can use them.

## Residual networks in practice

Residual networks were introduced in 2015 for image classification. The authors first showed the degradation problem on CNNs: a plain network with 34 layers had a higher training error than one with 18, even with batch normalization. With skip connections, the 34-layer network beat the 18-layer one, and a network with 152 layers won the large image recognition competition that year.

Their residual block has two convolution layers, each followed by batch normalization, with the skip connection around both. Where a block makes the feature maps smaller or adds channels, the skip path uses a small convolution to match the sizes. Since then, skip connections and normalization have become standard parts of nearly every deep network, whatever kind of data it works on.

## Summary

A plain network with many layers is hard to train. The gradient is multiplied by one factor per layer on its way back, and once training starts, it vanishes or explodes, so the early layers stop learning. On the toy problem, a plain network goes from 91.8 % of the training points at 2 hidden layers to 60.7 % at 50, where it predicts one class everywhere. A residual block adds a learned change to its input, $\mathbf{h}^{(l+1)} = \mathbf{h}^{(l)} + F(\mathbf{h}^{(l)})$, which makes doing nothing easy and gives the gradient a direct path back. Batch normalization standardizes each neuron's scores over the mini-batch, and layer normalization standardizes the scores of one layer for each example, both followed by a learned scale and shift. Neither piece is enough alone, but together they train a 50-layer network as well as a 2-layer one.
