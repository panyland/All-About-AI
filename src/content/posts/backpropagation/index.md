---
title: "Backpropagation"
date: 2026-12-03
order: 47
description: ""
tags: []
stage: deep-learning
draft: false
---

Backpropagation is the algorithm that computes the gradient of the loss with respect to every weight in a neural network. It is the [chain rule](/posts/the-chain-rule/) applied in a clever order, starting from the loss and working backwards through the layers, so that one backward pass gives all the derivatives at once.

## The gradient of the loss

Training a network is [gradient descent](/posts/gradient-descent/) on its loss. The loss $L$ depends on all the parameters of the network, every weight and every bias, and the [gradient](/posts/partial-derivatives-and-the-gradient/) collects its partial derivatives into one vector, one entry per parameter:

$$
\nabla L = \left( \frac{\partial L}{\partial w_1}, \, \frac{\partial L}{\partial w_2}, \, \dots, \, \frac{\partial L}{\partial w_n} \right)
$$

Each entry says how much the loss changes when that one parameter is nudged. Gradient descent then moves every parameter a small step against its own entry, $w_i \leftarrow w_i - \eta \, \frac{\partial L}{\partial w_i}$, with the learning rate $\eta$. The only new thing is the size. A [multilayer perceptron](/posts/multilayer-perceptron/) for 28×28 digit images with 128 hidden neurons has 101,770 parameters, so its gradient is a vector of 101,770 partial derivatives, and it is needed again at every training step.

The obvious way to get them is to nudge each weight, run the network again and see how much the loss changes. That takes one extra forward pass per weight, over 100,000 passes for a single step, and large networks have billions of weights. Backpropagation gets the whole vector from one forward and one backward pass.

## One neuron as a chain

Start with the smallest case, one sigmoid neuron with one input and squared error. The input $x$ goes through three steps on its way to the loss:

$$
z = wx + b, \qquad a = \sigma(z), \qquad L = (a - y)^2
$$

The weight $w$ doesn't touch the loss directly. It changes $z$, which changes $a$, which changes $L$. That is a chain, so by the chain rule the partial derivative of the loss with respect to $w$ is a product of one derivative per link:

$$
\frac{\partial L}{\partial w} = \frac{\partial L}{\partial a} \cdot \frac{\partial a}{\partial z} \cdot \frac{\partial z}{\partial w}
$$

Each factor is the derivative of one simple step, called a local derivative. The loss $(a - y)^2$ has the derivative $2(a - y)$ with respect to $a$. Differentiating $1/(1 + e^{-z})$ shows that the sigmoid has the derivative $\sigma(z)\big(1 - \sigma(z)\big) = a(1 - a)$, and $z = wx + b$ has the derivative $x$ with respect to $w$ and 1 with respect to $b$.

As with the [chain rule](/posts/the-chain-rule/) itself, the local derivatives depend on the values, so the forward pass comes first. Take $x = 1.5$, $w = 0.8$, $b = -0.2$ and the target $y = 1$:

| Step | Value | Local derivative |
| --- | ---: | ---: |
| $z = wx + b$ | 1.000 | $\partial z / \partial w = x = 1.5$ |
| $a = \sigma(z)$ | 0.731 | $\partial a / \partial z = a(1 - a) = 0.197$ |
| $L = (a - y)^2$ | 0.072 | $\partial L / \partial a = 2(a - y) = -0.538$ |

Multiplying the local derivatives gives $\frac{\partial L}{\partial w} = -0.538 \cdot 0.197 \cdot 1.5 = -0.159$. The gradient for the bias is the same product with 1 instead of $x$ at the end, $-0.106$. So the gradient of this tiny model is $\nabla L = (-0.159, -0.106)$. Both entries are negative, so gradient descent increases $w$ and $b$, which raises $a$ towards the target 1.

<figure>
<div class="linear-maps single"><backprop-plot graph="chain" label="A graph of one neuron. The input x and the parameters w and b feed a node z equals w x plus b, which feeds a equals sigma of z, which feeds the loss L. First dark dots move forward along the edges and the values 1.5, 0.8, minus 0.2, 1.00, 0.731 and 0.072 appear in the nodes. Then coloured dots move backward from the loss. L gets the gradient 1, a gets minus 0.538, z gets minus 0.106, w gets minus 0.159 and b gets minus 0.106, each edge showing the local derivative it multiplies by. Finally the gradient vector on the right fills in with minus 0.159 and minus 0.106."></backprop-plot></div>
<figcaption>The forward pass computes the values, and the backward pass starts from 1 at the loss and multiplies by one local derivative per edge. The number under each node is the derivative of the loss with respect to that node.</figcaption>
</figure>

## Why backwards

The animation computes the product from the loss end. It starts with $\frac{\partial L}{\partial L} = 1$, multiplies by $-0.538$ to get $\frac{\partial L}{\partial a}$, then by $0.197$ to get $\frac{\partial L}{\partial z} = -0.106$, and only then branches off to $w$ and $b$. Each node ends up holding the derivative of the loss with respect to itself.

This order saves work, because the end of the chain is shared. Both $\frac{\partial L}{\partial w}$ and $\frac{\partial L}{\partial b}$ contain the factor $\frac{\partial L}{\partial a} \cdot \frac{\partial a}{\partial z}$, and going backwards computes it once. In a network the sharing is massive, since the part of the product from each neuron to the loss is computed once and reused by every weight that feeds that neuron.

Each node needs only two things, the gradient arriving from the node after it and its own local derivative. It multiplies them and sends the result backwards.

## Branches add up

In a network, a neuron's output usually goes to several neurons in the next layer, so it reaches the loss along several paths. If a hidden value $h$ feeds two outputs $\hat{y}_1$ and $\hat{y}_2$, a small change in $h$ changes the loss through each path, and small changes like these [add up](/posts/partial-derivatives-and-the-gradient/). So the gradients from the paths are summed:

$$
\frac{\partial L}{\partial h} = \frac{\partial L}{\partial \hat{y}_1} \cdot \frac{\partial \hat{y}_1}{\partial h} + \frac{\partial L}{\partial \hat{y}_2} \cdot \frac{\partial \hat{y}_2}{\partial h}
$$

That is the whole rule for backpropagation. Along a path, local derivatives multiply. Where paths meet, their gradients add.

## A whole network

The second animation runs both passes through a small MLP. It has 2 inputs, 2 sigmoid neurons in the hidden layer and 2 outputs without activation, and the loss is the squared error summed over both outputs. The values of the eight weights are written on the edges, and the biases are left out to keep the picture small. A bias works like a weight whose input is always 1, so its gradient is the gradient arriving at its neuron.

<figure>
<div class="linear-maps single"><backprop-plot graph="net" label="A network with inputs x1 and x2, hidden neurons h1 and h2, outputs y-hat 1 and y-hat 2 and a loss node L, with the eight weights w1 to w8 written on the edges. The forward pass fills in the values: inputs 1 and 2, hidden 0.450 and 0.786, outputs 0.955 and 0.359, loss 0.131. The backward pass starts with 1 at the loss, gives the outputs the gradients minus 0.090 and 0.717, colours the output edges and fills in the gradients of w5 to w8. At each hidden neuron the gradients from both outputs are added, minus 0.081 minus 0.430 equals minus 0.511 for h1, and minus 0.063 plus 0.574 equals 0.511 for h2, then multiplied by the sigmoid's slope to give minus 0.126 and 0.086. Then the input edges are coloured and the gradients of w1 to w4 fill in, completing the gradient vector. Finally the weights take one gradient descent step and the loss drops to 0.002."></backprop-plot></div>
<figcaption>The forward pass, the backward pass and one gradient descent step. Each edge is coloured by the sign of its weight's gradient and thickened by its size, and the gradient vector on the right fills in one entry at a time.</figcaption>
</figure>

The forward pass takes the input $(1, 2)$ to the hidden values $0.450$ and $0.786$ and the outputs $0.955$ and $0.359$. The targets are 1 and 0, so the second output is far off, and the loss is $0.045^2 + 0.359^2 = 0.131$.

The backward pass starts at the loss. Each output gets $\frac{\partial L}{\partial \hat{y}} = 2(\hat{y} - y)$, which is $-0.090$ for the first and $0.717$ for the second. An output is a weighted sum of the hidden values, so the gradient of a weight into it is the output's gradient times the hidden value at the other end of the edge. For $w_8 = 0.8$, from $h_2$ to $\hat{y}_2$, that is $0.717 \cdot 0.786 = 0.564$, the largest entry in the gradient. The weight is large and pushes the wrong output up, so gradient descent shrinks it.

Each hidden neuron feeds both outputs, so its gradient is a sum. With respect to a hidden value, the local derivative of an output is the weight between them, $w_5 = 0.9$ and $w_7 = -0.6$ for $h_1$. So for $h_1$, the path through $\hat{y}_1$ gives $-0.090 \cdot 0.9 = -0.081$, the path through $\hat{y}_2$ gives $0.717 \cdot (-0.6) = -0.430$, and together $\frac{\partial L}{\partial h_1} = -0.511$. Going back through the sigmoid multiplies by its slope, $h_1(1 - h_1) = 0.248$, so the gradient at $h_1$'s score is $-0.126$. The first-layer weights then get this times their input, $-0.126 \cdot 1 = -0.126$ for $w_1$ and $-0.126 \cdot 2 = -0.253$ for $w_2$.

Written out in full, the derivative for $w_1$ is a product along its path, with a sum where the path splits:

$$
\frac{\partial L}{\partial w_1} = \left( \frac{\partial L}{\partial \hat{y}_1} \frac{\partial \hat{y}_1}{\partial h_1} + \frac{\partial L}{\partial \hat{y}_2} \frac{\partial \hat{y}_2}{\partial h_1} \right) \frac{\partial h_1}{\partial z_1} \frac{\partial z_1}{\partial w_1}
$$

Backpropagation never writes this out. It computes the bracket once at $h_1$ and reuses it for both $w_1$ and $w_2$. With all eight entries of $\nabla L$ known, one gradient descent step with $\eta = 0.5$ moves every weight against its gradient, and on this one example the loss falls from 0.131 to 0.002. In real training the loss is averaged over a mini-batch of examples, and so is the gradient.

## The same for whole layers

The same steps work for layers of any size, written with the [weight matrices of an MLP](/posts/multilayer-perceptron/). Layer $l$ computes the score $\mathbf{z}^{(l)} = W^{(l)} \mathbf{a}^{(l-1)} + \mathbf{b}^{(l)}$ from the previous layer's outputs and then the outputs $\mathbf{a}^{(l)} = \varphi(\mathbf{z}^{(l)})$, written $\mathbf{h}$ in the MLP's forward pass, with $\mathbf{a}^{(0)} = \mathbf{x}$. Write $\boldsymbol{\delta}^{(l)}$ for the gradient of the loss with respect to the scores $\mathbf{z}^{(l)}$, the numbers under the neurons in the animation, $\varphi'$ for the slope of the activation, and $\odot$ for multiplying two vectors number by number. Then

$$
\boldsymbol{\delta}^{(l)} = \Big( \big(W^{(l+1)}\big)^T \boldsymbol{\delta}^{(l+1)} \Big) \odot \varphi'\big(\mathbf{z}^{(l)}\big)
$$

$$
\frac{\partial L}{\partial W^{(l)}} = \boldsymbol{\delta}^{(l)} \big(\mathbf{a}^{(l-1)}\big)^T, \qquad \frac{\partial L}{\partial \mathbf{b}^{(l)}} = \boldsymbol{\delta}^{(l)}
$$

The first line is the backward step. Multiplying by the [transpose](/posts/least-squares/) $W^T$ sends each neuron's gradient back along its weights and adds up the paths at every neuron of the layer before, the branch rule for a whole layer at once. The $\odot$ then multiplies by the slope of the activation at each neuron. The second line gives the weight gradients. The entry in row $j$ and column $i$ is $\delta_j a_i$, the gradient at neuron $j$ times the input that its weight multiplies, exactly as $w_8$ got $0.717 \cdot 0.786$.

## What it costs

The backward pass does about the same work as the forward pass, one matrix product per layer in each direction plus one more for the weight gradients. So a full gradient costs roughly two to three forward passes, whether the network has eight weights or eight billion.

The price is memory. The local derivatives depend on the values from the forward pass, so every one of them has to be kept until the backward pass reaches it. This is why training a network takes much more memory than running it.

## Summary

Training needs the gradient of the loss, one partial derivative per parameter, and backpropagation computes all of them in one backward pass. By the chain rule, each weight's partial derivative is a product of local derivatives along its path to the loss, and where paths meet, their gradients add up. The backward pass starts with 1 at the loss, and each node multiplies the gradient it receives by its local derivative and passes it on, so shared parts are computed only once. The forward pass has to come first and its values have to be stored, and in return the whole gradient costs about as much as two or three forward passes.
