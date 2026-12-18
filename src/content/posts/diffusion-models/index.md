---
title: "Diffusion Models"
date: 2026-12-03
order: 53
description: ""
tags: []
stage: deep-learning
draft: false
---

A diffusion model is a generative model that makes new data by starting from pure random noise and removing the noise a little at a time. It is the standard way to generate images today.

## Why another generative model

A [variational autoencoder](/posts/autoencoders/) (VAE) and a GAN are generative models too, and both have a catch. A VAE makes blurry images, because its squared-error loss rewards averaging over what the decoder is unsure of. A GAN makes sharp images, but its two networks have to be trained against each other, and that training is unstable.

A diffusion model has neither problem. It is trained with one plain squared-error loss, with no second network to fight, and it still makes sharp images.

The idea has three parts. Take the training images and add noise to them, step by step, until only noise is left. Train a network to say what noise was added. Then start from fresh noise and let the network remove it, and a new image comes out. This note takes the three parts in that order.

## Adding noise

The training set is a collection of images of one kind, and the model will learn to make more images of that kind. Here they are [16×16 blob images](/posts/autoencoders/#the-toy-images), each a dark circle or square on a white background, with pixel values from −1 (white) to 1 (black).

Noise is added to an image in many small steps. One step does the same thing to every pixel. It makes the value slightly smaller and adds a little [normal](/posts/random-variables-and-distributions/) noise:

$$
x_t = \sqrt{1 - \beta}\; x_{t-1} + \sqrt{\beta}\; \epsilon
$$

Here $x_{t-1}$ is the pixel before the step and $x_t$ is the pixel after it. The noise $\epsilon$ is a random number drawn fresh for every pixel and every step, from the normal distribution with mean 0 and standard deviation 1. The number $\beta$ is chosen by hand and sets the size of the step. It is small, between 0.0001 and 0.02.

Take a pixel with the value 0.8 and a step with $\beta = 0.02$. The two factors are $\sqrt{0.98} = 0.990$ and $\sqrt{0.02} = 0.141$. Say the noise drawn for this pixel is $-1$. Then

$$
x_t = 0.990 \cdot 0.8 + 0.141 \cdot (-1) = 0.792 - 0.141 = 0.65
$$

So the pixel keeps 99 % of its old value and gets a small random push.

Why make the old value smaller, and not only add the noise? Because the image has to fade away. If noise were only added, the clean image would still be there at full strength after any number of steps, under more and more noise. Multiplying by a number just under 1 at every step makes it fade a little each time.

The two square roots are chosen so that the pixel values stay the same size while this happens. Scaling a number by $c$ scales its [variance](/posts/expectation-and-variance/) by $c^2$, and the variances of independent values [add up](/posts/sampling-and-the-law-of-large-numbers/). So if the pixel has variance 1 before the step, it has variance $(1 - \beta) + \beta = 1$ after it. The image loses exactly as much variance as the noise brings in.

A common choice is 1,000 steps, with $\beta$ growing evenly from 0.0001 at the first step to 0.02 at the last. The figure shows one image along the way. The two numbers under each image say how much of the original image is left (the signal) and how much noise there is.

![Six 16 by 16 pixel images in a row. The first is a clean black circle on white, labelled step 0, signal 1.00, noise 0.00. In the next ones, labelled steps 50, 150, 300 and 600, speckled grey noise spreads over the image and the circle fades: still clear at step 150, a faint dark patch at step 300, gone at step 600. The last, step 1000, signal 0.01, noise 1.00, is pure noise](./figures/noise-strip.svg "One blob image as noise is added. The circle is still clear at step 150, barely visible at step 300 and gone by step 600. At step 1,000 only noise is left.")

After 1,000 steps less than 1 % of the original image is left. Every pixel is, for all practical purposes, pure normal noise with mean 0 and standard deviation 1. Every image, circle or square, large or small, ends up as the same kind of noise.

Nothing has been learned so far. Adding noise is a fixed recipe. Its use is that it makes training examples for the network.

## Training a network to predict the noise

The network gets a noisy image and has to say what noise was added to it. The right answer is known for every training example, because the noise was just added by hand. So the added noise is the label, and no one has to label anything.

One training step goes like this:

1. Take a clean image from the training set.
2. Pick a step number $t$ at random, between 1 and 1,000.
3. Add noise to the image up to step $t$, and keep the noise that was added.
4. Give the network the noisy image and the step number $t$, and let it predict the noise.
5. Compare the predicted noise with the noise that was added, and take a [gradient step](/posts/stochastic-gradient-descent/) to make the difference smaller.

The noisy images are not made beforehand. Every training step makes its own, with a new step number and new noise, so an image that comes up again later in training looks different each time. Over the whole training, the network sees lightly noised images, heavily noised ones and everything between. It has to, because generation will later pass through every noise level, from pure noise down to a clean image.

The network is told the step number because the amount of noise changes the right answer. At step 50 nearly all of the image is real and only a fine grain on top is noise. At step 900 nearly everything in the image is noise.

The loss is the squared difference between the added noise and the predicted noise, averaged over the pixels:

$$
L = \frac{1}{n} \sum_{i=1}^{n} \big( \epsilon_i - \hat{\epsilon}_i \big)^2
$$

Here $\epsilon_i$ is the noise that was added to pixel $i$, $\hat{\epsilon}_i$ is the network's prediction for that pixel, and $n$ is the number of pixels, 256 for these images. With only two pixels, added noise $0.6$ and $-1.2$ and predictions $0.4$ and $-0.9$, the loss would be $(0.2^2 + 0.3^2) / 2 = 0.065$. This is the same squared-error loss as in the [denoising autoencoder](/posts/autoencoders/#denoising-autoencoders), and it is the whole training objective.

The animation shows five training examples, at five moments of training. Nothing in this note is trained. The blob images are simple enough that the best possible prediction can be computed with a formula, and the figures use it in place of a trained network. The earlier predictions in the animation are made up, mixed by hand from a random guess and that best prediction, to show what training does.

<figure>
<div class="linear-maps single"><diffusion-train-plot label="A row of five small 16 by 16 pixel panels that appear one after another. From the left: a clean training image, a dark blob on white. Plus the added noise, shown in blue for negative and orange for positive values, marked as the label, with the step number under it. Equals the noisy image, in which the blob is partly hidden by speckle. An arrow through a box called network leads to the predicted noise. The last panel is the difference between the predicted noise and the label, and the loss is its mean square. Five examples are shown in turn: before training, early in training, midway, late in training and fully trained. Before training the predicted noise is a random pattern that has nothing to do with the added noise, the difference panel is strongly coloured and the loss is 1.92. Fully trained, the predicted noise looks like the added noise, the difference panel is almost white and the loss is 0.01."></diffusion-train-plot></div>
<figcaption>One training example at five moments of training. Before training the predicted noise is a random guess. By the end it matches the added noise, and the difference fades to white.</figcaption>
</figure>

Before training, the prediction is a random guess that has nothing to do with the added noise. Every training step moves it a little closer, and by the end the two are hard to tell apart.

The loss never reaches zero, and it can't. The network sees only the noisy image, and the same noisy image could have been made from different clean images with different noise. The more noise there is, the less the network can know about what is underneath.

## Generating new images

The trained network can look at a noisy image and say what the noise in it is. Generation uses this in reverse. It starts from an image of pure random noise, with every pixel drawn from the normal distribution with mean 0 and standard deviation 1. That is exactly what a training image looks like after all 1,000 steps, so to the network it looks like a real image buried in noise.

### Why one jump fails

The obvious thing to do is to ask the network for the noise and subtract all of it. That should leave a clean image.

It leaves a blurry smudge. In pure noise there is no image underneath, and nothing in it says whether the answer should be a circle or a square, on the left or on the right. The network has to give one answer that is as little wrong as possible for all of them, and under a squared-error loss that answer is the average of everything it could be. The average of all the blob images is a grey smudge in the middle. This is the same blur as in the VAE.

![Three rows of eight small images. Top row, training images: sharp black circles and squares of different sizes and positions on white. Middle row, one jump: every image is the same blurry grey smudge across the middle. Bottom row, step by step: sharp black circles and squares of different sizes and positions, like the training images](./figures/one-jump.svg "Training images, and what comes out of eight pieces of pure noise. Removing all the predicted noise in one jump gives the same blurry average every time. Removing it step by step gives sharp blobs that differ from each other.")

In the one-jump images, 26 % of the pixels are grey, neither clearly white nor clearly black. In the training images, only 5 % are.

### A little at a time

The fix is to remove only a small part of the predicted noise, about as much as one step added, and then ask the network again:

1. Start from pure noise, at step 1,000.
2. Give the network the current image and the step number, and let it predict the noise.
3. Remove a small part of the predicted noise. The image is now at the step before.
4. Repeat from 2 until step 0.

The first small removal leaves an image that is still almost pure noise, but not quite. By chance, the random start is a little darker in some places than in others. After a few steps the network reads that as the faint trace of a blob there, and its next prediction is a little less of an average and a little more of a guess at one particular image. That guess shapes the next image, which makes the next guess more definite still. Step by step the image settles on one blob.

The animation shows five images being generated.

<figure>
<div class="linear-maps single"><diffusion-generate-plot label="A row of five small 16 by 16 pixel images, with a step counter running from 1,000 down to 0. All five start as pure speckled noise and stay noisy for most of the steps. In the last few hundred steps a dark blob appears in each, and they end as five sharp black circles and squares of different sizes and positions on white."></diffusion-generate-plot></div>
<figcaption>Five images generated from pure noise, a little noise removed at each step. The blobs only appear in the last few hundred steps, and each start gives a different one.</figcaption>
</figure>

Each image ends as a different blob, because each started from different noise. Among images made this way, 5 % of the pixels are grey, the same as in the training images.

The price is speed. One image takes 1,000 runs of the network, where a VAE or a GAN needs one.

### Why the results look like the training images

The network has only ever seen blob images under noise. Everything it knows about what an image should look like comes from them. So when it is asked what the noise is, its answer is always "whatever is not part of a blob image". Removing that, a little at a time, can only lead to a blob image.

With other training images the same recipe gives other results. Trained on photos of faces, the network learns what faces look like under noise, and the same steps turn random noise into a new face. The new face is not a copy of a training image. It is a new sample of the same kind.

So far the model makes any image of the kind it was trained on, and which one comes out is left to the random start. Image generators let you ask for a particular image with a sentence, such as "a red square in the top corner". For that, the network gets the sentence as one more input next to the noisy image and the step number. A network can't read words, so the sentence first has to become a list of numbers, and [embeddings](/posts/embeddings/) are how words become vectors that carry their meaning. How the sentence is then given to the network is shown with [text-to-image models](/posts/multimodal-models/#from-text-to-image).

## Summary

A diffusion model makes new images by removing noise step by step. Noise is added to a training image in 1,000 small steps, each of which fades the image a little and keeps the pixel values the same size, until only normal noise is left. A network is trained to predict the added noise from the noisy image and the step number, with the squared error as its only loss, and the added noise is the label. Generation starts from pure noise and removes a small part of the predicted noise at each step. Removing all of it in one jump gives the blurry average of every possible image, while the small steps let the image settle on one sharp blob. The results look like the training images because those are all the network has seen under noise, and one image costs 1,000 runs of the network.
