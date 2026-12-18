---
title: "Recurrent Neural Networks"
date: 2026-12-03
order: 50
description: ""
tags: []
stage: deep-learning
draft: false
---

A recurrent neural network (RNN) is a neural network for sequences. It reads the sequence one item at a time and carries a hidden state from each step to the next, a running memory of what it has seen so far. The same weights are used at every step, so one network handles sequences of any length.

## Sequences

Much of the data worth learning from comes as a sequence: the words of a sentence, the samples of a sound, the daily values of a time series. Two things make sequences different from the inputs so far. Their length varies, and their order matters. "The dog bit the man" and "the man bit the dog" have the same words.

A [multilayer perceptron](/posts/multilayer-perceptron/) takes a fixed number of inputs, so it can't read a sequence of any length. A [convolutional network](/posts/convolutional-neural-networks/) slides over a sequence, but each filter only sees a few neighbouring items. An RNN takes a different approach. It reads one item, updates its memory, reads the next, and so on, until the end of the sequence.

## A toy task

The running example is built to test exactly one thing, how far back an RNN can remember. Each sequence starts with one of four symbols, A, B, C or D, given as a one-hot vector of 8 numbers, all 0 except a single 1, so that it has the same length as every later input. After the symbol come a number of steps of pure noise, 8 random numbers per step, and this number is called the delay. At the end, the network has to say which symbol came first.

The task is trivial to state, and guessing gets 25 % right. But the answer is all at step 0, and everything after it is noise that the network has to read and then ignore. The delay is a dial for how long the memory has to last.

## The recurrence

At step $t$, the RNN combines the new input $\mathbf{x}_t$ with its previous hidden state $\mathbf{h}_{t-1}$:

$$
\mathbf{h}_t = \tanh\big(W_x \mathbf{x}_t + W_h \mathbf{h}_{t-1} + \mathbf{b}\big)
$$

It is an MLP layer with one extra input, its own output from the step before. It uses tanh instead of ReLU, which keeps the state between $-1$ and 1 however often it is fed back in. The hidden state starts at $\mathbf{h}_0 = \mathbf{0}$ before the first item. After the last step, an output layer turns the final hidden state into the answer, here a softmax over the four symbols, $\mathbf{p} = \text{softmax}(W_y \mathbf{h}_T + \mathbf{b}_y)$.

The sizes are worth keeping track of. In the toy task, each input $\mathbf{x}_t$ has 8 numbers, and the hidden state has 16. So $W_x$ is a 16×8 matrix, taking 8 numbers to 16, and $W_h$ is 16×16, taking the old state to a new one of the same size. The output layer $W_y$ takes 16 numbers to 4. In all, the RNN has $128 + 256 + 16 + 64 + 4 = 468$ parameters, however long the sequence is.

<figure>
<div class="linear-maps single"><rnn-unroll-plot label="Six columns, one per time step. At the bottom of each column, the input as a strip of 8 coloured cells: a single orange cell for the symbol A at step 0, and random orange and blue cells for noise at steps 1 to 5. In the middle, a box labelled tanh, the same RNN cell in every column, with an arrow carrying the hidden state from each box to the next. At the top, the hidden state as a strip of 16 cells coloured by value, changing at every step. After the last step, the output layer shows four bars for A, B, C and D, with A at 100 percent. On the left, the sizes: hidden state 16 numbers, input 8 numbers, and the weights W x 16 by 8 and W h 16 by 16, the same at every step."></rnn-unroll-plot></div>
<figcaption>A trained RNN reading the symbol A and five steps of noise, unrolled over time. Every column is the same cell with the same weights. Only the input and the hidden state change.</figcaption>
</figure>

Drawn out step by step like this, the RNN is unrolled. The unrolled picture looks like a deep network with one layer per time step, and that is exactly what it is, with the special feature that every layer shares the same weights. It is the same idea as in a CNN, where one filter is used at every position of an image. Here one cell is used at every position in time.

## Backpropagation through time

Training works as before. The loss is the cross-entropy of the answer, and the gradient comes from [backpropagation](/posts/backpropagation/) through the unrolled network, from the last step back to the first. This is called backpropagation through time.

The only new thing is the shared weights. $W_h$ is used at every step, so it reaches the loss along many paths, one through each step. Where paths meet, their [gradients add up](/posts/backpropagation/#branches-add-up). So the gradient of $W_h$ is the sum of its gradients at all the steps.

## Vanishing and exploding gradients

For the toy task, the important gradient is the one that gets back to step 0, where the symbol is. Between the end and step 0 lie all the steps of the delay, and by the [chain rule](/posts/the-chain-rule/), going back one step multiplies the gradient by the derivative of that step. Each step gives the same kind of factor, $W_h$ times the slope of the tanh, where the slope is at most 1. Each factor stretches or shrinks the gradient by roughly the same amount.

Multiply many such factors, and the result shrinks or grows exponentially. If each step shrinks the gradient to 0.7 of its size, then after 50 steps it is $0.7^{50} \approx 10^{-8}$, a vanishing gradient. If each step grows it 1.3 times, it is $1.3^{50} \approx 500{,}000$, an exploding gradient. Only factors very close to 1 survive a long delay.

<figure>
<div class="linear-maps single"><rnn-grad-plot rows="rnn" label="Bars over time steps 0 to 50 for the vanilla RNN, on a logarithmic axis, relative to step 50. They appear from right to left. The bars shrink steadily going back, to about one hundredth at step 40 and about one billionth at step 0."></rnn-grad-plot></div>
<figcaption>The size of the gradient at every step, going back from the answer, for a trained vanilla RNN on a delay of 50. The axis is logarithmic, so each line down is ten thousand times smaller.</figcaption>
</figure>

The figure measures this in the trained RNN with a delay of 50. At step 0, where the symbol is, the gradient is about a billionth of its size at the end. The training signal about the symbol arrives as good as zero, so the network can't learn to keep it.

Exploding gradients are easier to handle. Before each step of gradient descent, gradient clipping checks the size of the whole gradient and scales it down if it is above a limit, here 5. The direction stays the same, only the step is shortened. All the networks in this note were trained with clipping.

## LSTM

The long short-term memory (LSTM) network fixes this with a second state, the cell state $\mathbf{c}_t$, that runs along the sequence next to the hidden state. The cell state works like a conveyor belt. Information can be put on it, taken off it, or left alone, and left alone it rides along unchanged.

What happens to it is controlled by three gates. Each gate is a layer with a sigmoid, so it gives numbers between 0 and 1, one per cell, computed from the input and the previous hidden state like the RNN's update. A gate value multiplies whatever passes through it, so 0 blocks it and 1 lets it through.

- The **forget gate** $\mathbf{f}_t$ decides how much of the old cell state to keep.
- The **input gate** $\mathbf{i}_t$ decides how much new information to add. The new information itself, the candidate $\tilde{\mathbf{c}}_t$, is a tanh layer, like the RNN's update.
- The **output gate** $\mathbf{o}_t$ decides how much of the cell state to show as the hidden state.

Put together, with $\odot$ for multiplying number by number,

$$
\mathbf{c}_t = \mathbf{f}_t \odot \mathbf{c}_{t-1} + \mathbf{i}_t \odot \tilde{\mathbf{c}}_t, \qquad \mathbf{h}_t = \mathbf{o}_t \odot \tanh(\mathbf{c}_t)
$$

![A diagram of one LSTM cell. The cell state runs along the top as a thick purple line from c t minus 1 to c t, passing a multiplication with the forget gate and an addition. Along the bottom, the previous hidden state h t minus 1 and the input x t feed four boxes: three sigmoid gates, forget, input and output, and a tanh box for the candidate. The input gate times the candidate is added to the cell state. On the right, the new cell state goes through a tanh and is multiplied by the output gate to give the new hidden state h t](./figures/lstm-cell.svg "One LSTM cell. The cell state on top only meets a multiplication by the forget gate and an addition, and the gates decide what is kept, added and shown.")

The key is the first equation. Along the cell state, there is no tanh and no weight matrix, only a multiplication by the forget gate and an addition. So going back one step, the gradient along the cell state is multiplied by $\mathbf{f}_t$, and the network can learn to keep $\mathbf{f}_t$ close to 1 wherever something must be remembered. Then the gradient passes through many steps almost unchanged.

<figure>
<div class="linear-maps single"><rnn-grad-plot rows="both" label="Two rows of bars over time steps 0 to 50, on a logarithmic axis, relative to step 50. They appear from right to left. Top, vanilla RNN, the same as before: the bars shrink to about one billionth at step 0. Bottom, LSTM cell state: the bars stay at roughly the same height all the way back, ending somewhat higher at step 0."></rnn-grad-plot></div>
<figcaption>The gradient figure again, with a trained LSTM on the same task added below the vanilla RNN. Along the cell state, the gradient reaches step 0 at full size.</figcaption>
</figure>

The bottom row measures the gradient along the cell state of a trained LSTM on the same task. Where the RNN's gradient has fallen to a billionth, the LSTM's hasn't shrunk at all. It even grows a little going back, since every step adds its own share through the hidden state on the way.

The gates are usually started so that the forget gate is mostly open, here at about 0.95, since a network that forgets everything from the start never gets a signal about what was worth remembering. The gates cost size, since the LSTM has four weighted layers instead of one, and about three and a half times as many parameters.

The animation looks inside a trained LSTM, with a delay of 20. Four sequences differ only in their first symbol and share the same noise afterwards, and the plot follows one of the 16 cells.

<figure>
<div class="linear-maps single"><lstm-inside-plot label="Top: the value of one LSTM cell over 21 time steps, one line per sequence, starting with A in blue, B in orange, C in purple and D in black. The lines split at step 0 and then move steadily apart, A and C upwards and B and D downwards, ending far from zero, each line labelled with its symbol, with the noise causing only small wiggles. Bottom: the cell's forget gate stays close to 1 at every step, and its input gate stays fairly high."></lstm-inside-plot></div>
<figcaption>One cell of a trained LSTM on four sequences that differ only in their first symbol. The forget gate stays near 1, so the cell never loses what the symbol told it.</figcaption>
</figure>

At step 0, the four symbols push the cell in different directions. After that, the forget gate stays at 0.99 on average, so almost nothing is lost from one step to the next. This network doesn't only hold the value, it keeps pushing it further in the direction the symbol set, and the noise only adds small wiggles. Other cells split the symbols differently, and together they let the output layer tell all four apart.

## GRU

The gated recurrent unit (GRU) is a simpler variant with two gates and no separate cell state. The update gate $\mathbf{z}_t$ decides, for each number of the hidden state, how much to replace with a new candidate $\tilde{\mathbf{h}}_t$:

$$
\mathbf{h}_t = (1 - \mathbf{z}_t) \odot \mathbf{h}_{t-1} + \mathbf{z}_t \odot \tilde{\mathbf{h}}_t
$$

Where $\mathbf{z}_t$ is close to 0, the old value is kept, and the gradient passes back unchanged, as along the LSTM's cell state. A second gate, the reset gate, decides how much of the old state goes into the candidate. With three weighted layers, the GRU sits between the two in size. In practice, the LSTM and GRU usually perform about the same, and the GRU is a little cheaper.

## How far each one remembers

The figure puts the three networks side by side. Each one was trained twice, with different random starts, for 1,500 steps on batches of 64 sequences, and tested on 1,000 new sequences.

![Test accuracy against delay, from 5 to 80 steps, for three networks, with faint dots for the two training runs and a line through their average. The vanilla RNN, in blue, is at 100 percent at delay 5, drops to about 70 and 60 percent on average at delays 10 and 20 with the two runs far apart, and sits at the guessing level of 25 percent from delay 30 on. The LSTM, in orange, stays at 100 percent up to delay 30, averages about 86 percent at delay 50, and falls to 25 percent at delay 80. The GRU, in purple, stays at 100 percent at every delay](./figures/accuracy-vs-delay.svg "Test accuracy against delay. The vanilla RNN forgets after about 10 to 20 steps, while the gated networks remember much longer.")

The vanilla RNN works for short delays and is unreliable from 10 steps on, and from 30 steps it guesses. The LSTM remembers perfectly up to 30 steps, starts to slip at 50, and at 80 neither run learns the task within the 1,500 training steps. The GRU gets 100 % at every delay tested. On a different task, the order could just as well be the other way around between the two gated networks, but both are far ahead of the vanilla RNN.

## Limits

RNNs, and LSTMs above all, were the standard for text, speech and translation for many years. They have two built-in limits.

The first is speed. Step $t$ needs the hidden state from step $t - 1$, so the steps have to be computed one after another, and a long sequence can't be split across the many parallel units of a graphics card. Training on huge amounts of text is slow.

The second is the memory itself. Everything the network knows about the past has to fit into one fixed-size state, here 16 numbers, however long the sequence. Gates let information last much longer, but very long sequences still push them to the limit, as the LSTM at a delay of 80 shows.

[Attention](/posts/attention-and-transformers/) removes both.

## Summary

A recurrent neural network reads a sequence one item at a time. At each step it combines the input with its hidden state from the step before, $\mathbf{h}_t = \tanh(W_x \mathbf{x}_t + W_h \mathbf{h}_{t-1} + \mathbf{b})$, with the same weights at every step. Unrolled over time, it is a deep network with shared weights, and backpropagation through time trains it, adding up each weight's gradients over all steps. Going back through many steps multiplies many factors, so the gradient vanishes or explodes, and a vanilla RNN can't learn to remember far back. Clipping tames exploding gradients. The LSTM fixes vanishing ones with a cell state that is only multiplied by a forget gate and added to, so the gradient can pass through many steps unchanged. The GRU does the same with two gates. On the toy task, the vanilla RNN forgets after 10 to 20 steps, while the gated networks remember for 50 steps or more.
