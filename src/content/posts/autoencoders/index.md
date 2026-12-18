---
title: "Autoencoders"
date: 2026-12-04
order: 52
description: ""
tags: []
stage: deep-learning
draft: false
---

An autoencoder is a neural network trained to rebuild its own input after squeezing it through a narrow middle layer. The middle layer is much smaller than the input, so the network has to find a short description of each example that still holds enough to rebuild it. These descriptions are called latent codes, and the space they live in is the latent space. The networks so far learned their features to predict a label, while an autoencoder learns them from the inputs alone, which makes it a learned, nonlinear version of [PCA](/posts/principal-component-analysis/). With a small change, the same idea gives a generative model, a network that can make new examples that look like the ones it was trained on.

## The toy images

The examples in this note are tiny made-up images, 16×16 pixels, each showing a single dark blob on a white background. A blob is described by three things, its horizontal position, its size and its shape, which is a circle or a square. The images are drawn directly from these numbers, with pixel values from 0 (white) to 1 (black), so every image is a point in 256 dimensions.

Most of those 256 dimensions are wasted. Two numbers and one yes-or-no choice are enough to draw any of the images, but the network only ever sees the pixels. Nobody tells it that position, size and shape exist. The question is whether it can find a short description like that on its own, only from being asked to rebuild the pictures.

Nothing in this note is trained. The latent maps, codes and decoded images below are illustrations, built by hand from the blob parameters to show what a trained network typically learns.

## Encoder, bottleneck, decoder

An autoencoder has two halves. The encoder is an ordinary [multilayer perceptron](/posts/multilayer-perceptron/) that takes the 256 pixels and narrows down, here to 64 ReLU neurons and then to 2 numbers, the latent code $\mathbf{z} = (z_1, z_2)$. The decoder is a second network that does the reverse, from the 2 numbers to 64 neurons and back to 256 pixels. Its last layer has a sigmoid, so every output pixel lies between 0 and 1.

![A diagram from left to right. A 16 by 16 image of a black circle, labelled input, 256 pixels, goes into a blue trapezoid labelled encoder, 256 to 64 to 2, that narrows to a small box holding z1 and z2, labelled bottleneck, latent code. From there an orange trapezoid labelled decoder, 2 to 64 to 256, widens again and gives a slightly softer copy of the circle, labelled reconstruction, 256 pixels](./figures/ae-diagram.svg "The encoder squeezes 256 pixels into 2 numbers, and the decoder has to rebuild the image from those 2 numbers alone.")

The narrow middle is called the bottleneck. Everything the decoder knows about the image has to pass through it, so the 2 numbers must carry whatever matters most. Without the bottleneck, the task would be trivial, since a network with 256 numbers in the middle could copy every pixel through and learn nothing useful.

The two halves are trained together, as one network whose target is its own input. The loss is the reconstruction loss, the squared error summed over the pixels:

$$
L = \sum_{i=1}^{256} (x_i - \hat{x}_i)^2
$$

where $x_i$ is a pixel of the input and $\hat{x}_i$ the same pixel of the output. Training lowers this loss by [backpropagation](/posts/backpropagation/) and gradient descent, the same way as for any other network.

No labels are needed. The input is its own target, so an autoencoder can learn from any pile of images, which makes it a form of unsupervised learning, like [k-means clustering](/posts/k-means-clustering/) and [PCA](/posts/principal-component-analysis/).

## A nonlinear PCA

[Principal component analysis](/posts/principal-component-analysis/) also describes data with fewer numbers. It projects each point onto the first $k$ principal components, $\mathbf{z} = V_k^\top (\mathbf{x} - \boldsymbol{\mu})$, and goes back with $\hat{\mathbf{x}} = \boldsymbol{\mu} + V_k \mathbf{z}$. That is an encoder and a decoder, each a single linear layer, and PCA picks the directions that lose the least squared distance, the same squared error as the reconstruction loss.

The two are closely related. An autoencoder with linear layers only, no activations, trained with squared error, ends up describing the data with the same $k$-dimensional subspace as PCA. Its $k$ directions may be tilted or stretched versions of the principal components, but they span the same flat space.

The activations are what make the difference. [PCA](/posts/principal-component-analysis/) only finds straight directions, so data along a curve needs as many components as the curve bends through. With ReLU layers in the encoder and decoder, the autoencoder can bend its description to follow the data. An autoencoder is a nonlinear PCA. It still squeezes the data into a few numbers, but the surface it keeps no longer has to be flat.

The blob images show why this matters. Sliding a blob one pixel to the right changes a whole edge of dark pixels at once, and the average of two blob images is two faint blobs, not one blob in between. So the images of all positions lie on a curved surface inside the 256 dimensions, not on a flat one. PCA needs many components to follow it, while a nonlinear encoder can, in principle, describe the position with a single number.

## Denoising autoencoders

A denoising autoencoder gets a damaged input but is trained to output the clean original. Each training image gets random noise added to every pixel, and the loss compares the output with the image before the noise.

Copying the input is now useless, so the network has to know what a clean blob looks like, smooth edges and one dark shape, and pull the noisy picture back towards it. Images that differ only by noise then get the same code, and the trained network can clean up new noisy images.

## The latent space

Each image gets a latent code, two numbers, so the codes of all training images can be drawn as a map. The figure shows what such a map might look like for a plain autoencoder trained on the blob images. The codes are made up for the illustration, but the pattern is typical.

![A scatter plot with z1 on the horizontal axis from minus 10 to 10 and z2 on the vertical axis from minus 8 to 8. Blue dots, the codes of circle images, form a bent patch at the upper left. Orange dots, the codes of square images, form a separate patch at the lower right. Larger dots stand for larger blobs. Small thumbnail images point to a few dots and show a small circle on the left, a large circle, a small square, a large square and so on. Two black crosses sit in the empty space, one between the patches and one at the upper right, and their thumbnails show a grey smudge and pixel noise instead of a blob](./figures/latent-map.svg "An illustration of a plain autoencoder's latent space. Images that look alike get nearby codes, circles and squares form separate patches, and the empty space between them decodes to nonsense.")

Similar images get nearby codes. All circles end up in one patch and all squares in another, and within each patch, one direction roughly follows the position and the other the size. The network found these factors without being told about them, because a code that keeps similar images together is the easiest one to decode. Such a code is a learned representation, a short vector the network found on its own.

The map is also messy in ways that matter. The patches are bent, the position runs in a different direction in each, and the axes $z_1$ and $z_2$ have no fixed meaning. Large parts of the map hold no codes at all. The decoder was never trained on points there, so it can return anything, and the two crosses show what that looks like.

## Generative models

A generative model is a model that can produce new examples that look like its training data. In terms of [probability](/posts/random-variables-and-distributions/), the training images come from some unknown distribution, and a generative model learns an approximation of it that it can [sample](/posts/sampling-and-the-law-of-large-numbers/) from. A new sample should be a blob that wasn't in the training set but could have been.

The models so far were the other kind. A classifier like [logistic regression](/posts/linear-models/) learns the probability of a label given an input, so it can tell circles from squares, but it can't draw a new circle.

An autoencoder looks like a good start. The decoder already turns 2 numbers into an image, so a new image should only need a new pair of numbers. Pick a random point in the latent space, decode it, and out comes a new blob.

## The gaps in the latent space

In a plain autoencoder, this mostly fails. The latent map above shows why. The codes fill a few bent patches, and most of the space between and around them is empty. A random point is likely to land in the empty space, and the decoder turns it into a smudge or noise, because nothing in training ever asked it to decode such points well.

Nothing tells you where to pick either. The codes can sit anywhere, around $(-4, 3)$ for circles and $(4, -3)$ for squares in the illustration, and a different training run puts them somewhere else. There is no known distribution to sample $\mathbf{z}$ from.

The reconstruction loss rewards a code that works for each training image and says nothing about the points in between. A generative model needs a latent space that is filled, smoothly and without gaps, in a known region.

## Variational autoencoders

A variational autoencoder (VAE) fixes both problems with two changes. The first is that the encoder no longer outputs one point per image. It outputs a mean $\boldsymbol{\mu}$ and a standard deviation $\boldsymbol{\sigma}$ for each latent coordinate, describing a small cloud of possible codes, and the decoder gets a point drawn at random from that cloud, from a [normal distribution](/posts/random-variables-and-distributions/) with that mean and standard deviation.

The randomness forces the codes to fill space. Each time an image goes through the network, its code lands at a slightly different point of its cloud, and the decoder has to rebuild the same image from all of them. So the decoder learns to decode a whole region around each code, and nearby regions have to decode to similar images, because the clouds of similar images overlap.

### The sampling trick

Sampling is a problem for [backpropagation](/posts/backpropagation/). A random draw has no derivative, so the gradient can't pass back from the decoder through it to the encoder. The fix is to move the randomness to the side. First draw $\boldsymbol{\epsilon}$ from a standard normal, a normal distribution with mean 0 and standard deviation 1, in each coordinate, and then compute

$$
\mathbf{z} = \boldsymbol{\mu} + \boldsymbol{\sigma} \odot \boldsymbol{\epsilon}
$$

where $\odot$ means multiplying coordinate by coordinate. The result has exactly the distribution the encoder asked for, but now $\mathbf{z}$ is an ordinary function of $\boldsymbol{\mu}$ and $\boldsymbol{\sigma}$. The random $\boldsymbol{\epsilon}$ is one more input, and the [chain rule](/posts/the-chain-rule/) gives the gradient with respect to the encoder's outputs as usual. This is called the reparameterization trick.

![A diagram from left to right. A 16 by 16 image of a black circle, labelled input, 256 pixels, goes into a blue trapezoid labelled encoder, 256 to 64 to 2 and 2. Two arrows leave it, to a small box labelled mu, mean, and a small box labelled sigma, standard deviation. Both feed a box holding z1 and z2, with the formula z equals mu plus sigma times epsilon above it. An arrow from below, labelled random epsilon, standard normal, also enters this box. From there an orange trapezoid labelled decoder, 2 to 64 to 256, gives a slightly softer copy of the circle, labelled reconstruction, 256 pixels](./figures/vae-diagram.svg "A VAE. The encoder gives a mean and a standard deviation for each latent coordinate, the code is built from them and a random ε that enters from the side, and the decoder rebuilds the image from that code.")

### The KL term

The randomness alone isn't enough. The encoder could make every $\sigma$ tiny, so the clouds shrink back to points, or push the means far apart, so the clouds never overlap. The second change stops this. A second term in the loss pulls each image's cloud towards a standard normal in every coordinate, written $\mathcal{N}(0, I)$, two independent standard normal numbers in the 2D case.

The pull is measured with the [KL divergence](/posts/entropy/), the extra cost of expecting one distribution while the data follows another. The definition for discrete distributions works for densities too. For a normal with mean $\mu$ and variance $\sigma^2$, written $\mathcal{N}(\mu, \sigma^2)$, against a standard normal, it has a short formula, with the natural logarithm:

$$
D_{\mathrm{KL}}\big(\mathcal{N}(\mu, \sigma^2) \,\|\, \mathcal{N}(0, 1)\big) = \tfrac{1}{2} \left( \mu^2 + \sigma^2 - 1 - \ln \sigma^2 \right)
$$

The two parts pull in different ways. The $\mu^2$ term grows as the mean moves away from 0, so it pulls every code towards the centre. The rest, $\sigma^2 - 1 - \ln \sigma^2$, is 0 at $\sigma = 1$ and grows in both directions, so it keeps the clouds from shrinking to points. Only $\mu = 0$, $\sigma = 1$ costs nothing.

The full VAE loss for one image adds the two terms, summing the KL term over the latent coordinates:

$$
L = \sum_{i=1}^{256} (x_i - \hat{x}_i)^2 + \beta \sum_{j=1}^{2} \tfrac{1}{2} \left( \mu_j^2 + \sigma_j^2 - 1 - \ln \sigma_j^2 \right)
$$

The weight $\beta$ sets the balance. Minimizing this loss turns out to be close to [maximum likelihood](/posts/maximum-likelihood-estimation/) for the images, though the derivation is longer than this note.

### Reconstruction against KL

The two terms want opposite things. The reconstruction term wants every image to have its own sharp, distinct code, so the decoder knows exactly which image to draw. The KL term wants every code to be the same blurry cloud at the origin, which carries no information at all.

The trained VAE settles in between. Each image gets a small cloud near the centre, the clouds of similar images overlap, and together they fill the region where a standard normal puts its points. The figure shows what that looks like, again as an illustration.

![A plot of the latent space with z1 and z2 from minus 3 to 3. Two dashed circles around the origin have radius 1 and 2. About fifty small shaded ellipses, each with a dot at its centre, fill the area inside the circles: blue ones, for circle images, on the left half, and orange ones, for square images, on the right half. The ellipses overlap each other heavily, and few lie outside the outer circle](./figures/vae-codes.svg "An illustration of a VAE's latent codes. Each image becomes a small cloud instead of a point, and the KL term packs the clouds around the origin, inside the dashed circles at 1 and 2 standard deviations.")

With too much weight on the KL term, the codes carry too little information, and every decoded image looks like the same average blur. With too little, the VAE behaves like a plain autoencoder again, with gaps. Even when the balance is right, VAE images tend to be a little blurry, because the decoder is rebuilding a whole cloud of codes and the squared error rewards averaging over what it is unsure of.

## Sampling new images

A trained VAE becomes a generative model with one simple recipe. Draw $\mathbf{z}$ from $\mathcal{N}(0, I)$, two random standard normal numbers, and run it through the decoder. The encoder isn't needed at all. Because the training packed the codes of all images into exactly that region, a random point there is likely to land among them and decode to a real-looking blob, maybe one that no training image had exactly.

The space is now smooth, too. Moving a point a little changes the decoded image a little, so a walk through the latent space gives a smooth sequence of images. The animation shows such a walk. The decoded images are drawn by hand from the blob parameters, as an illustration of what a well-trained VAE's decoder does.

<figure>
<div class="linear-maps single"><ae-walk-plot label="Left, the two-dimensional latent space of a VAE, with z1 and z2 from minus 3 to 3, dashed circles at radius 1 and 2, and faint dots for the codes of training images, blue circles on the left half and orange squares on the right half. A yellow point moves along a figure-eight path, between about minus 2.1 and 2.1 in z1 and minus 1.7 and 1.7 in z2. Right, the 16 by 16 image the decoder makes from the point, changing smoothly as it moves: a circle on the left half and a square on the right half, which turns into a rounded square and then a circle as the point crosses z1 equals 0, grows to a radius of about 4 pixels near the top and shrinks to about 2 pixels near the bottom, and slides to the left as the point moves away from the middle. A readout gives the point's coordinates, the shape, the radius and the centre of the blob."></ae-walk-plot></div>
<figcaption>A walk through the latent space of a VAE, as an illustration. Every point on the path decodes to a believable blob, and the blob changes smoothly as the point moves.</figcaption>
</figure>

The illustrated map has an order to it. Up and down sets the size, the left half holds circles and the right half squares. Crossing the middle line, the decoder draws rounded squares that were never in the training set, the smooth in-between that a plain autoencoder's gap would have turned into a smudge.

A real VAE's map is less tidy. The factors don't have to line up with the axes, and two numbers are a tight fit for three factors, so some images get mixed up or blurred. With more latent coordinates and more complex images, such as faces, the same recipe still gives smooth walks, where one direction might change the lighting and another the expression, though nobody chooses which.

## Generative adversarial networks

A generative adversarial network (GAN), introduced in 2014, takes a different route to the same goal. It has two networks instead of an encoder and a decoder, and neither of them ever rebuilds an image.

The generator does the decoder's job. It takes two random standard normal numbers, the same kind of $\mathbf{z}$ that a VAE samples, and turns them into an image, for example through layers of 2, 64 and 256 neurons. But it has no encoder in front of it and no reconstruction loss, so nothing ever tells it which image a given $\mathbf{z}$ should become.

The discriminator gives it feedback instead. It is an ordinary classifier, here an MLP with layers of 256, 64 and 1 neurons, whose sigmoid output $D(\mathbf{x})$ is the probability that its input $\mathbf{x}$ is a real training image rather than a generated one.

![A diagram. Top left, a box with z1 and z2, labelled random noise, standard normal, feeds an orange trapezoid labelled generator, 2 to 64 to 256, which outputs a 16 by 16 image of a blob, labelled generated image. Below it, another blob image is labelled real image from the training set. Arrows from both images lead into a blue trapezoid labelled discriminator, 256 to 64 to 1, which outputs a box labelled P(real), one number from 0 to 1](./figures/gan-diagram.svg "A GAN. The generator turns random noise into an image, and the discriminator gets either a generated or a real image and says how likely it is to be real.")

Training alternates between the two networks, one mini-batch at a time:

1. **Discriminator step.** Take some real images and some freshly generated ones, and update only the discriminator, so it gets better at telling them apart. This is ordinary classification with the [cross-entropy](/posts/entropy/) loss, with label 1 for real and 0 for generated.
2. **Generator step.** Generate new images, run them through the discriminator, and update only the generator, so that the discriminator's probability of "real" goes up.

With $G(\mathbf{z})$ for a generated image, the two losses are

$$
\begin{aligned}
L_D &= -\ln D(\mathbf{x}) - \ln\big(1 - D(G(\mathbf{z}))\big) \\
L_G &= -\ln D(G(\mathbf{z}))
\end{aligned}
$$

In the generator step, [backpropagation](/posts/backpropagation/) passes the gradient from the discriminator's output back through the discriminator, without changing its weights, and on into the generator. The discriminator is the generator's loss function, a learned one that keeps changing as the discriminator improves.

If training goes well, the generated images become so close to the real ones that the discriminator can do no better than guessing, $D = 0.5$ for every image. GANs make much sharper images than VAEs, because a blurry image is exactly what a discriminator learns to spot, so nothing rewards averaging.

The training is the weak point. There is no single loss that goes steadily down, only two networks chasing each other, and the balance is fragile. If the discriminator gets too good too early, its sigmoid saturates on every generated image and the generator gets almost no gradient. And the generator can fall into mode collapse, making only a few kinds of images that reliably fool the discriminator, for example only large circles, and never squares. Many tricks were found to keep the two in balance, and by the late 2010s GANs made convincing photos of faces, but [diffusion models](/posts/diffusion-models/) have largely replaced them.

## Summary

An autoencoder is an encoder and a decoder trained together to rebuild their input through a narrow bottleneck, with the squared error over the pixels as the reconstruction loss. With linear layers it finds the same subspace as PCA, and with nonlinear layers it can follow curved data, so it works as a nonlinear PCA. A denoising autoencoder rebuilds clean images from noisy ones. A plain autoencoder's latent space has gaps, so random points decode to nonsense. A VAE's encoder outputs a mean and a standard deviation, a code is sampled as $\boldsymbol{\mu} + \boldsymbol{\sigma} \odot \boldsymbol{\epsilon}$, and a KL term pulls the codes towards a standard normal, so new images come from decoding samples of $\mathcal{N}(0, I)$. A GAN instead trains a generator against a discriminator. In both kinds of autoencoder, the latent code is a learned representation in which similar things get nearby codes, the idea behind [embeddings](/posts/embeddings/).
