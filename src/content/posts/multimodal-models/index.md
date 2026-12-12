---
title: "Multimodal Models"
date: 2026-12-03
order: 57
description: ""
tags: []
stage: deep-learning
draft: false
---

A multimodal model is a model that works with more than one kind of data, such as text and images. A kind of data is called a modality. This note is about the most common case, a language model that can be shown a picture and asked about it.

The [language model](/posts/large-language-models/#limits) of the previous note reads and writes only text. It takes in tokens, and a picture is not made of tokens. It is a grid of pixel values. A [convolutional network](/posts/convolutional-neural-networks/) reads such grids, but all it gives back is a label. This note joins the two, so that a picture goes in and sentences come out.

## What a transformer takes in

A language model starts by replacing each token with a row of its [embedding matrix](/posts/embeddings/#the-embedding-matrix). From there on, the [transformer](/posts/attention-and-transformers/) never sees a word. It sees a sequence of vectors, and every layer turns that sequence into a new one.

So the transformer doesn't need its input to be text. It needs a sequence of vectors. Anything that can be turned into such a sequence can go in, and the first question is how to do that for an image.

## An image as a sequence

The example images are the 16×16 pixel [blobs](/posts/autoencoders/#the-toy-images) that the autoencoder was trained on, a dark circle or square on a white background, with pixel values from 0 (white) to 1 (black).

Using every pixel as its own token would give 256 tokens for this tiny image and a million for a photo, and a single pixel says almost nothing. So the image is cut into small squares called patches. Here a patch is 4×4 pixels, which gives $4 \times 4 = 16$ patches, numbered row by row from the top left.

Each patch is written out as a list of its 16 pixel values, a vector $\mathbf{x}_i$ for patch $i$. One [matrix](/posts/linear-transformations/) $W$, the same for every patch, turns it into the vector the transformer gets:

$$
\mathbf{z}_i = W\mathbf{x}_i + \mathbf{p}_i
$$

The $\mathbf{p}_i$ is a [position vector](/posts/attention-and-transformers/#positional-encoding), one for each of the 16 places in the grid, learned as before. Attention ignores order, so without it the transformer couldn't tell a patch in the top left corner from the same patch at the bottom.

In the figure, $W$ has three rows that are chosen by hand to be readable, so each patch becomes three numbers. The first row holds $1/16$ everywhere, which measures how dark the patch is on average. The second row measures the right half of the patch minus the left half, and the third the bottom half minus the top half.

![Left, a 16 by 16 pixel image of a black circle on white, cut by orange lines into 16 patches numbered 1 to 16 row by row. Patch 6, the second in the second row, is framed in blue. It holds the top left part of the circle. Middle, patch 6 enlarged as a 4 by 4 grid with its pixel values. First row 0, 0.2, 0.69, 0.96. Second row 0.2, 0.96, 1, 1. Third row 0.69, 1, 1, 1. Fourth row 0.96, 1, 1, 1. An arrow labelled W leads to the right, to its vector of three numbers: 0.79, how dark. 0.33, right half minus left half. 0.33, bottom half minus top half](./figures/patches.svg "The image is cut into 16 patches, and each patch becomes a vector. Patch 6 holds the top left edge of the circle, and its three numbers say so.")

Check the first number for patch 6. Its 16 pixel values add up to 12.66, and $12.66 / 16 = 0.79$, so the patch is mostly dark. For the second number, the two right columns add up to 7.65 and the two left columns to 5.01, and $(7.65 - 5.01) / 8 = 0.33$. The patch is darker on its right side, and by the same count darker at the bottom. Together the three numbers describe the top left edge of something dark.

In a real model nobody chooses the rows of $W$. They are learned like any other weights, there are hundreds of them, and most can't be read this way. A typical patch is 16×16 pixels in three colours, so $16 \cdot 16 \cdot 3 = 768$ numbers.

The 16 vectors then go through [transformer blocks](/posts/attention-and-transformers/#the-transformer-block). The [causal mask](/posts/attention-and-transformers/#the-causal-mask) is left out. It was there because a language model predicts the next token and must not look ahead, but an image is all there at once, so every patch may look at every other patch. A transformer used on patches like this is called a vision transformer.

Applying the same $W$ to every patch is a [convolution](/posts/convolutional-neural-networks/#the-convolution) with three 4×4 filters that move four pixels at a time. The difference from a convolutional network comes after this first step. There, a neuron sees a larger part of the image only after [several layers](/posts/convolutional-neural-networks/#shrinking-the-image). Here, attention lets the patch in one corner look at the patch in the opposite corner already in the first block.

## Tying images to words

The transformer can now take in an image, but its vectors don't mean anything yet. They have to be tied to language, so that a picture of a circle ends up related to the word "circle".

The training data for this is pairs of an image and its caption, a short text that describes the image. Such pairs exist in huge numbers, because pictures usually come with some text beside them. Three pairs are used here:

- a small circle, with the caption "a small circle"
- a big circle, with the caption "a big circle"
- a big square, with the caption "a big square"

Two networks are trained together. A network that turns its input into a vector is called an encoder, as in the autoencoder. The image encoder is the vision transformer from above, and the average of its 16 output vectors is the vector of the image. The text encoder is a transformer that reads the caption's tokens, and the average of its output vectors is the vector of the caption. Both vectors have the same size.

![A diagram in two rows. Top row: a small image of a small dark circle, framed in blue and labelled image, sends an arrow into a yellow box, image encoder, transformer on 16 patches, and from there an arrow leads to a blue-framed box, one vector. Bottom row: an orange-framed box labelled its caption holds the text a small circle, an arrow leads into a yellow box, text encoder, transformer on 3 tokens, and on to an orange-framed box, one vector. Between the two encoders, the note both trained together. Arrows from both vectors lead to a box on the right, cosine similarity, high for a true pair](./figures/two-encoders.svg "Two encoders, one for images and one for text. Each gives one vector, and training makes the two vectors of a true pair point the same way.")

The aim is that an image and its own caption get vectors that point the same way, and an image and any other caption don't. How alike two vectors point is measured by the [cosine similarity](/posts/embeddings/#cosine-similarity), which is 1 for the same direction, 0 for a right angle and −1 for opposite directions.

### The similarity table

Take the three images and the three captions, and compute the cosine similarity of every image with every caption. Write $s_{ij}$ for the similarity of image $i$ with caption $j$. Before training, the table could look like this. The numbers come from vectors placed by hand.

| | "a small circle" | "a big circle" | "a big square" |
| :--- | ---: | ---: | ---: |
| small circle | 0.50 | 0.94 | −0.77 |
| big circle | 0.98 | 0.87 | 0.00 |
| big square | 0.64 | 0.00 | 0.87 |

The true pairs are on the diagonal. The table is wrong in two rows. The small circle is closer to "a big circle" (0.94) than to its own caption (0.50), and the big circle is closer to "a small circle" (0.98) than to its own (0.87).

### The loss

Each row is treated as a classification. The image is the input, the three captions are the classes, and the right class is the image's own caption. The similarities are the scores, and a [softmax](/posts/linear-models/#more-than-two-classes) turns them into probabilities:

$$
p_{ij} = \frac{e^{s_{ij}/T}}{\sum_k e^{s_{ik}/T}}
$$

The $T$ is the [temperature](/posts/large-language-models/#generating-text). A cosine similarity lies between −1 and 1, and scores that close together would give a softmax that is never sure of anything. Dividing by a small $T$, here 0.2, stretches them apart.

The loss of image $i$ is the [cross-entropy](/posts/entropy/), $-\ln p_{ii}$, the same loss as for any classifier. Work it out for the first row. The scores divided by 0.2 are 2.5, 4.7 and −3.85, and

$$
e^{2.5} = 12.18 \qquad e^{4.7} = 109.95 \qquad e^{-3.85} = 0.02
$$

They add up to 122.15, so the probabilities are $12.18 / 122.15 = 0.10$, then 0.90 and 0.00. The small circle gives its own caption a probability of only 0.10, and its loss is $-\ln 0.10 = 2.30$. The other two rows give 1.04 and 0.29.

The same is done down each column, where a caption has to pick its own image among the three. The loss of the batch is the average over all rows and columns, 1.20 here.

Nobody had to label which captions are wrong for an image. The other captions in the batch serve as the wrong answers. Lowering the loss raises the similarities on the diagonal and lowers all the others, which is why this is called contrastive training. A real batch holds thousands of pairs, so each image is told apart from thousands of captions at once.

### Training

The animation shows [gradient descent](/posts/gradient-descent/) on this loss. To keep it drawable, no encoder is trained. Each image and each caption is a vector of length 1 in two dimensions, and the six vectors themselves are moved, 400 steps in all.

<figure>
<div class="linear-maps single"><contrast-plot label="Left, a circle with six arrows of length 1 from its centre. Solid arrows are image vectors and dashed arrows are caption vectors, in one colour per pair: blue for the small circle and the caption a small circle, orange for the big circle and a big circle, purple for the big square and a big square. Right, a 3 by 3 table of the cosine similarity of each image with each caption, with the true pairs on the diagonal framed, and under it the loss and the training step. Before training the arrows of a pair point in different directions, the table reads 0.50, 0.94, minus 0.77 in the first row, 0.98, 0.87, 0.00 in the second and 0.64, 0.00, 0.87 in the third, and the loss is 1.20. Over 400 training steps the two arrows of each pair swing together and the three pairs move apart from each other. At the end the diagonal reads 1.00, 1.00 and 0.99, the other cells lie between minus 0.96 and 0.19, and the loss is 0.02."></contrast-plot></div>
<figcaption>Contrastive training on three pairs. The solid and the dashed arrow of each pair swing together, the pairs move apart, and the diagonal of the table goes to 1.</figcaption>
</figure>

After 400 steps, every image points the same way as its own caption. The diagonal reads 1.00, 1.00 and 0.99, the small circle gives its own caption a probability of 0.98, and the loss has fallen from 1.20 to 0.02.

In real training the gradient doesn't stop at the vectors. It goes on [backwards](/posts/backpropagation/) into the weights of both encoders. The encoders don't learn where to put these three images. They learn how to turn any image, and any text, into a vector, and after hundreds of millions of pairs, an image the model has never seen lands near the texts that describe it.

Images and texts now share one space, and that is useful by itself. To label a new image, write the candidate labels as captions, such as "a circle" and "a square", run them through the text encoder, and pick the one whose vector is most similar to the image's vector. No classifier is trained for the task. The labels can be any text.

## Giving the image to the language model

The image encoder gives vectors that are tied to language. What is left is to hand them to a [language model](/posts/large-language-models/), so that it can answer questions about the image in sentences.

A language model [continues a text](/posts/large-language-models/#generating-text). So the image goes into the text, as a marker, `<image>`, at the place where the picture belongs. A question follows it, and the model is to continue with the answer:

```
<image> what shape is this ? a circle .
```

A model that was only pretrained on text wouldn't reliably continue a question with its answer. The training described below is what makes it do so.

Every token of this text is replaced by its embedding as usual, except `<image>`. In its place go the vectors of the image, one per patch. The average that was used above is too coarse here, because it has lost where things are, so the encoder's 16 output vectors are used, before averaging.

These vectors can't go in as they are. They have the image encoder's size, and their directions mean something only to that encoder. A small network called the projection maps each one to a vector of the size the language model uses for its tokens. In the simplest case it is one [linear layer](/posts/multilayer-perceptron/), a matrix and a bias. In the figure, the grey parts are frozen, which means that their weights are not changed in the training described below.

![A diagram. Top row: an image of a dark circle, framed in blue, sends an arrow into a grey box, image encoder, frozen. An arrow labelled 16 patch vectors leads into a yellow box, projection, trained, with the note one linear layer, maps each vector to the size of the language model's token vectors. A blue arrow leads from the projection down into the middle row, the input. The input starts with 16 narrow blue boxes, labelled 16 image vectors, in the place of the image marker, followed by five orange-framed boxes, what, shape, is, this and a question mark, labelled the question, as token vectors. An arrow leads from the input down into a grey box, language model, frozen, and from there to a box with the answer, a circle](./figures/vlm.svg "The image enters the language model's input as 16 vectors in front of the question. The language model reads them with attention, the same way it reads the words.")

The language model then runs as always. Its input is now 16 image vectors followed by the vectors of the question, and nothing inside the model has changed. When it writes the answer, [attention](/posts/attention-and-transformers/#queries-keys-and-values) looks back over the whole input, and the position that follows "shape is this ?" can take what it needs from the patch vectors exactly as it would from words.

### Training the projection

The image encoder and the language model are already trained, the first by contrastive training and the second by [pretraining](/posts/large-language-models/#pretraining) on text. Only the projection is new, and its weights start out random.

It is trained on images with a text about them, captions at first and then questions with their answers. The loss is the usual one for a language model, the [cross-entropy of the next token](/posts/large-language-models/#pretraining), on the text that follows the image. The image encoder and the language model are frozen. The gradient flows back through the language model to the projection, and only the projection's weights change.

For the example, the model should give "circle" a high probability after "a". It can only do that if the 16 vectors it was given say that the image shows a circle, in a form its attention can read. That is what the projection learns to provide.

Often the language model is [fine-tuned](/posts/large-language-models/#transfer-learning) afterwards as well, on harder questions about images, with the projection already in place.

### Sound and video

The same recipe works for other kinds of data. Sound is cut into short slices of time, and each slice becomes a vector. A video is a row of images, so it is cut into patches across its frames. After that first step everything is as above, with an encoder, a projection and a place in the language model's input.

## From text to image

The shared space also works in the other direction, from a text to a picture. The [diffusion model](/posts/diffusion-models/#why-the-results-look-like-the-training-images) generated blob images from noise, and which blob came out was left to chance. To ask for a particular image, its network was to get a sentence as one more input.

That input is the vectors of the sentence, one per token, from a text encoder like the one above. The diffusion model is trained on pairs of an image and its caption. The [training step](/posts/diffusion-models/#training-a-network-to-predict-the-noise) is the same as before, with noise added to the image and the network predicting that noise, except that the network is also given the caption's vectors.

The caption helps with the prediction. When the image is almost all noise, the network can hardly see what is under it, but "a big square" tells it what to look for. So the network learns to use the caption, and when it generates, the sentence steers every step. Starting from pure noise, what it removes each time is whatever is not part of an image of a big square.

## Limits

An image takes up a lot of room. The toy image is 16 vectors, a small photo of 224×224 pixels with 16×16 pixel patches is $14 \times 14 = 196$, and a large image can be thousands. All of them count towards the [context window](/posts/large-language-models/#limits), like tokens.

Small detail is easily lost. A large picture is first shrunk to the size the encoder was built for, so small print may be gone before the patches are cut, and it is then not in the vectors the language model gets.

Counting and exact positions are weak. Captions say what is in a picture, and they rarely say how many there are of something or exactly where it is, so the training gives little reason to keep that information.

And the language model behind it is the same as before. It describes things that aren't in the picture in the same confident tone in which it [makes up facts](/posts/large-language-models/#limits). And it still only produces text. It never acts, and nothing in its training says whether an answer was any good. That is where the [next stage](/posts/reinforcement-learning/) starts.

## Summary

A transformer works on a sequence of vectors, so an image can go in once it is turned into one. The image is cut into patches, and each patch is mapped by the same matrix to a vector, with a position vector added. Contrastive training on images and their captions teaches an image encoder and a text encoder to give a true pair vectors that point the same way. In the example, the loss fell from 1.20 to 0.02 as each image swung towards its own caption. A projection layer then maps the image encoder's patch vectors into the language model's input, where attention reads them like words. The same shared space lets a caption steer a diffusion model, and the same recipe takes in sound and video.
