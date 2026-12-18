---
title: "Convolutional Neural Networks"
date: 2026-12-03
order: 49
description: ""
tags: []
stage: deep-learning
draft: false
---

A convolutional neural network (CNN) is a neural network built for images and other data laid out on a grid. Instead of connecting every neuron to every pixel, its layers slide small filters over the image, and the same filter is used at every position. These two ideas make CNNs much smaller than a multilayer perceptron of the same power, and they let a pattern learned in one place be found anywhere.

## Why images need something else

The [multilayer perceptron](/posts/multilayer-perceptron/) already ran into two problems with images. The first is size. In a layer of an MLP, every neuron has a weight for every input, which is why it is called a fully connected layer. Such a layer with 1,000 neurons on a 1000×1000 colour photo, 3 million numbers, needs 3 billion weights, one for every pixel and neuron.

The second is position. A fully connected layer has a separate weight for every pixel, so a pattern it has learned in the top left corner means nothing to it in the bottom right. The same cat moved ten pixels to the side is, to the network, a different set of numbers, and the network has to learn the cat again at every position.

Both problems have the same cause. The useful patterns in an image, an edge, a corner, an eye, are small and local, and they look the same wherever they appear. A CNN builds this in with two ideas:

1. **Local connections.** Each neuron looks only at a small patch of the image, such as 3×3 pixels.
2. **Shared weights.** The same weights are used for every patch, so the same pattern is looked for everywhere.

## The convolution

The tool for both is the convolution. A small grid of weights, called a filter or kernel, is laid over a 3×3 patch of the image. Each weight is multiplied by the pixel under it, and the nine products are added up. That gives one number, the [dot product](/posts/the-dot-product/) of the filter with the patch. Then the filter moves one pixel to the right and does the same, row by row, until it has visited every position. The numbers it produces form a new, smaller image, called a feature map.

The animation uses an 8×8 image of 0s and 1s, a shape like the letter C, and a filter with $-1$s in its left column, 0s in the middle and 1s on the right.

<figure>
<div class="linear-maps single"><conv-plot label="Left: an 8 by 8 grid of 0s and 1s, with the 1s forming a C shape. Middle: a 3 by 3 filter with minus 1 in the left column, 0 in the middle column and 1 in the right column. An orange 3 by 3 window slides over the image row by row. Under the filter, the nine products of the filter with the pixels under the window are shown with their sum. Right: a 6 by 6 feature map fills in one cell per window position. It ends with positive values of 2 and 3 in orange along the left edge of the C, and negative values in blue along its right edges."></conv-plot></div>
<figcaption>A 3×3 filter sliding over an 8×8 image. Each position gives one cell of the 6×6 feature map, the sum of the nine products under the window.</figcaption>
</figure>

This filter computes the right column of the patch minus the left column. On a flat area, both are the same and the result is 0. Where the patch has dark pixels on the left and bright ones on the right, the left edge of the C, the result is large and positive, up to 3. On the right edges of the C it is negative. The filter is a vertical edge detector, and the feature map is a picture of where the vertical edges are.

The feature map is smaller than the image. A 3×3 filter fits in only 6 positions across an 8-pixel row, so an $n \times n$ image gives an $(n - 2) \times (n - 2)$ map. In general, a $k \times k$ filter on an $n \times n$ image gives a map of $(n - k + 1) \times (n - k + 1)$.

## A filter finds a pattern

Different filters find different patterns. The figure applies four of them to the same image.

![Top row: four 3 by 3 filters with their weights. Vertical edges: minus 1, 0, 1 in each row. Horizontal edges: minus 1s in the top row, 0s in the middle and 1s at the bottom. Diagonal edges: 1s in the top right, minus 1s in the bottom left and 0s on the diagonal. Blur: 1/9 everywhere. Bottom row: the 8 by 8 input image of the C shape, and the four 6 by 6 feature maps. The vertical-edge map is orange along the left side of the C and blue along its right edges. The horizontal-edge map is orange along the top edges and blue along the bottom edges. The diagonal map lights up at the corners. The blur map is a soft grey version of the C](./figures/filter-gallery.svg "Four filters on the same image. Each feature map shows where its filter's pattern appears, positive in orange and negative in blue.")

The horizontal-edge filter is the vertical one turned on its side, and it lights up along the top and bottom of the C. The diagonal filter responds most at the corners, where the edges are diagonal. The blur filter averages the 9 pixels, so its map is a softened copy of the image.

A filter is a neuron. It has 9 weights and a bias, computes a weighted sum of its inputs and passes it through an activation, usually ReLU, exactly like a [neuron in an MLP](/posts/multilayer-perceptron/). The difference is that the same neuron is applied at every position of the image, and its outputs at all positions together form the feature map. The maps above show the sums before the activation, which is why they still have negative values. So a vertical edge is found wherever it is, at the cost of 10 parameters, not one weight per pixel.

## Learned, not designed

The filters above were written by hand, and for decades that was how computer vision worked. In a CNN, the filter weights are parameters like any other, and [backpropagation](/posts/backpropagation/) finds them. The gradient of each filter weight adds up contributions from every position where the filter was used, since the same weight is shared by all of them.

Nobody tells the network to look for edges, but in trained networks the first-layer filters end up looking very much like the edge and blur filters above, plus filters for colour changes and simple textures. Deeper layers combine these into corners, curves and parts, the "edges into parts into objects" of [representation learning](/posts/multilayer-perceptron/#why-deep-learning).

## Channels

A layer uses many filters, not one. Each filter gives its own feature map, so a layer with 8 filters turns one image into 8 maps. These are stacked into one block of numbers with three dimensions, height, width and channels. The 8×8 image through 8 filters becomes a 6×6×8 block, 6×6 positions with 8 numbers at each.

A colour image already has 3 channels, red, green and blue, so it is a block of $h \times w \times 3$ numbers from the start. A filter on a block with several channels has one 3×3 slice for each channel, so it is 3×3×3. At each position, each slice is multiplied with its own channel's patch, and all 27 products plus the bias are added into one number. So one filter still gives one feature map, however many channels go in.

<figure>
<div class="linear-maps single"><channels-plot label="Top left: an input of three 5 by 5 grids of small numbers, labelled channel 1, 2 and 3, together 5 by 5 by 3. An orange 3 by 3 window sits on the same spot in all three. Below each channel is the matching 3 by 3 slice of the current filter and the sum of its products with the patch. A line at the bottom adds the three channel sums and the bias. Right: the output, two 3 by 3 maps, together 3 by 3 by 2. Filter 1 slides over all nine positions and fills map 1, then filter 2, which has a single 1 in the centre of each slice and a bias of 1, fills map 2."></channels-plot></div>
<figcaption>A convolution on an input with 3 channels. Each filter has one slice per input channel, and the slices' sums are added into one output value. Two filters give two output maps.</figcaption>
</figure>

Filter 2 has a 1 in the centre of each slice and a bias of 1, so it adds up the three channels at the centre pixel, plus 1. The rule for the dimensions is short:

- A filter always spans **all** input channels, so its size is $k \times k \times c_{\text{in}}$.
- Each filter gives **one** output map, so the number of filters is the number of output channels, $c_{\text{out}}$.
- The layer has $k \cdot k \cdot c_{\text{in}} \cdot c_{\text{out}}$ weights plus $c_{\text{out}}$ biases.

The animation has $3 \cdot 3 \cdot 3 \cdot 2 = 54$ weights and 2 biases. A first layer of 32 filters on a colour photo has $3 \cdot 3 \cdot 3 \cdot 32 + 32 = 896$ parameters, whatever the size of the photo, against 3 billion for the fully connected layer. The next layer then treats the 32 maps as a 32-channel image, so its filters are $3 \times 3 \times 32$.

## Shrinking the image

After a few layers, the network should look at larger areas and work with fewer positions. Three tools control the size of the maps.

**Padding** adds a border of zeros around the input, so that the filter can also be centred on the edge pixels. With a 1-pixel border, a 3×3 filter gives a map of the same size as its input, and patterns at the edge of the image get as many looks as patterns in the middle.

**Stride** is the step size of the filter. With a stride of 2, the filter jumps two pixels at a time, and the map is half as wide and half as high.

**Pooling** shrinks a map without any weights. The most common kind, max pooling, splits the map into 2×2 blocks and keeps only the largest number in each block, which also halves both sides.

![Left: a 4 by 4 feature map of small numbers, split into four 2 by 2 blocks in different colours. Right: a 2 by 2 pooled map holding the largest number of each block, 3, 2, 2 and 4](./figures/pooling.svg "2×2 max pooling keeps the strongest response in each block and halves the map in both directions.")

Max pooling keeps the information "this pattern appeared somewhere in this block" and drops exactly where. So a pattern that moves by one pixel usually gives the same pooled value, which makes the network a little less sensitive to small shifts. Channels are pooled one by one, so pooling halves the height and width but keeps the number of channels.

Stacking layers also lets each neuron see more of the image. A neuron after one 3×3 convolution depends on a 3×3 patch of the input. A neuron after a second 3×3 convolution depends on 3×3 neurons of the first layer, each of which saw its own 3×3 patch, so together it sees a 5×5 patch of the input. This area is called the receptive field, and pooling and stride make it grow much faster, since each of their outputs already covers several positions of the layer before.

![Three grids side by side. Left: a 7 by 7 input with the central 5 by 5 block shaded orange. Middle: the 5 by 5 map after the first 3 by 3 convolution, with the central 3 by 3 block shaded. Right: the 3 by 3 map after the second convolution, with only the centre cell shaded](./figures/receptive-field.svg "One neuron after two 3×3 convolutions depends on a 3×3 patch of the layer before, and that on a 5×5 patch of the input.")

## The whole network

A CNN stacks these pieces into blocks of convolution, ReLU and pooling. Each block makes the maps smaller and adds channels, so the network trades position for meaning. Early layers keep a fine grid of simple features, and later layers have a coarse grid of complex ones. The convolutions only build the features. The decision is made at the end by a fully connected layer with a softmax, the [output layer of an MLP](/posts/multilayer-perceptron/), which turns the features into class probabilities. It takes one vector as its input, so the maps first have to become one vector. Flattening lines up all their numbers, which keeps the positions. Global max pooling keeps only the largest value of each map, which says how strongly each pattern appeared anywhere in the image.

The figure shows the network used in the experiment below, with the shape of the data after every step. The images are 16×16 pixels in grey, so 1 channel, and the network uses global max pooling, for a reason the experiment shows.

![A row of boxes from left to right, each labelled with its shape. 16 by 16 by 1, the input image. A conv 3 by 3 with 8 filters and ReLU, 80 parameters, gives 16 by 16 by 8. Max pooling 2 by 2 gives 8 by 8 by 8. A conv 3 by 3 by 8 with 16 filters and ReLU, 1,168 parameters, gives 8 by 8 by 16. Global max pooling gives 16 numbers, one per map. A fully connected layer with 34 parameters gives 2 outputs, X or plus, through a softmax](./figures/architecture.svg "The shape of the data through a small CNN. Convolutions with padding keep the height and width and set the channels, pooling halves the height and width.")

The second convolution's filters are 3×3×8, because its input has 8 channels, so it has $3 \cdot 3 \cdot 8 \cdot 16 + 16 = 1{,}168$ parameters. In all, the network has 1,282.

## A test with shifted shapes

The experiment checks the promise from the start of this note, that a CNN finds a pattern wherever it is. Each image is 16×16 pixels with a little noise, and contains one small shape, an X or a +. Both shapes have 9 pixels, so counting bright pixels doesn't help. The trick is in the split. In all 600 training images the shape is in the left half, and in all 400 test images it is in the right half.

![Two rows of four grey 16 by 16 images, with a dotted line down the middle of each. Top row, training: two X shapes and two plus shapes, all in the left half. Bottom row, test: two X shapes and two plus shapes, all in the right half](./figures/shapes-setup.svg "Training images have the shape in the left half, test images in the right half. The network never sees a shape on the right during training.")

The comparison is a multilayer perceptron with one hidden layer of 64 neurons, 16,578 parameters, and the CNN above, with 1,282. Both learn all 600 training images perfectly. On the test images, the MLP gets 48.5 to 50.5 % right over three training runs, no better than a coin. The CNN gets 100 % in every run.

The MLP fails because the weights for the pixels in the right half were never trained on any shape, so a shape there is new to it. The CNN slides the same filters over the right half as over the left, so its feature maps show the same X-strokes or +-strokes, in another place. Global max pooling then reports how strongly each stroke pattern appeared, without caring where, so the last layer sees the same 16 numbers as for a shape on the left. With flattening instead, the last layer would have separate weights for each position, and the CNN would lose much of this advantage.

The MLP had to learn the X once for every position, and only saw half of them. The CNN learns it once.

## Summary

A convolutional neural network slides small filters over an image. Each filter is a neuron with a few weights that looks at one patch at a time, and the same filter is used at every position, so a pattern learned anywhere is found everywhere, with a tiny number of parameters. One filter produces one feature map. A filter spans all channels of its input, $k \times k \times c_{\text{in}}$, and a layer with $c_{\text{out}}$ filters outputs $c_{\text{out}}$ channels. Padding keeps the size of the maps, stride and pooling shrink them, and each layer sees a larger part of the image than the one before. The filters are learned by backpropagation, and they end up as edge detectors in the first layer and more complex patterns deeper down. On shapes that move to a place never seen in training, a CNN with global pooling still recognizes them, while a multilayer perceptron falls back to guessing.
