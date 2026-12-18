---
title: "Embeddings"
date: 2026-12-03
order: 54
description: ""
tags: []
stage: deep-learning
draft: false
---

An embedding is a learned vector that represents a discrete thing, such as a word. Each word in a vocabulary gets its own short list of numbers, and training places these vectors so that words used in similar ways end up close together. An embedding turns a symbol, which a network can't compute with, into a point in space, where distances and directions mean something.

## Words as numbers

A network works with numbers, so text has to be turned into numbers first. A [diffusion model](/posts/diffusion-models/) needs this to be steered with a sentence, and every network that reads text needs it too. The text is split into tokens, the units the model reads. For now, a token is a word. The set of all tokens the model knows is called the vocabulary, and each token gets a number, its index.

The examples in this note use a small made-up language with 19 tokens. It has five animals (cat, dog, mouse, bird, fish), four foods (meat, cheese, seeds, milk), five verbs (chases, eats, sees, likes, drinks) and five function words (the, a, and, the full stop and `<end>`, which marks the end of a text). Fish is deliberately both an animal and a food. Typical sentences are "the cat chases the mouse" and "the dog eats meat".

The index alone is a bad input. If cat is token 6 and dog is token 7, a network would treat dog as a slightly larger cat, which means nothing. The usual fix is a [one-hot vector](/posts/recurrent-neural-networks/), with one component per token, all 0 except a single 1 at the token's index. With 19 tokens, cat becomes a vector of 19 numbers with the 1 in position 6.

One-hot vectors are fair to every word, but they say nothing about meaning. The [dot product](/posts/the-dot-product/) of two different one-hot vectors is always 0, and the distance between any two of them is always $\sqrt{2}$. Cat is exactly as far from dog as from cheese or from the full stop. Whatever the network learns about cat, it can't pass on to dog, since the two inputs have nothing in common.

They are also big. A real vocabulary has tens of thousands of tokens, so each word becomes tens of thousands of numbers, all but one of them 0. A layer that reads such a vector needs one weight per token for every neuron.

## The embedding matrix

An embedding gives each token a short, dense vector instead, with $d$ numbers that can all be nonzero. The vectors of all tokens are stored as the rows of one matrix $E$, the embedding matrix, with one row per token and one column per dimension. For a vocabulary of $V$ tokens it is a $V \times d$ matrix. For the toy language with $d = 2$ it is $19 \times 2$. A real model might have 50,000 tokens and 300 dimensions, which makes 15 million numbers.

To get the embedding of a token, read its row. This is called a lookup, and $E$ is often called a lookup table. The same thing can be written as a matrix product with the one-hot vector $\mathbf{x}$. The [transpose](/posts/least-squares/) $E^T$ has the rows of $E$ as its columns, so $E^T \mathbf{x}$ takes 1 times the token's column and 0 times all the others, by the [column view](/posts/matrices/) of a matrix. With four tokens, cat, dog, meat and the, and the one-hot vector of dog:

$$
\begin{aligned}
E &= \begin{pmatrix} 1.7 & 1.0 \\ 3.4 & 2.2 \\ -1.6 & 2.0 \\ -1.8 & -1.5 \end{pmatrix} \\[6pt]
E^T \begin{pmatrix} 0 \\ 1 \\ 0 \\ 0 \end{pmatrix} &= 0 \begin{pmatrix} 1.7 \\ 1.0 \end{pmatrix} + 1 \begin{pmatrix} 3.4 \\ 2.2 \end{pmatrix} + 0 \begin{pmatrix} -1.6 \\ 2.0 \end{pmatrix} + 0 \begin{pmatrix} -1.8 \\ -1.5 \end{pmatrix} = \begin{pmatrix} 3.4 \\ 2.2 \end{pmatrix}
\end{aligned}
$$

The result is dog's row, $(3.4, 2.2)$. So an embedding layer is an ordinary [layer of a multilayer perceptron](/posts/multilayer-perceptron/), without bias and activation, whose input happens to be one-hot. In practice, nobody multiplies by thousands of zeros. The row is read out directly, which gives the same result much faster, and every layer after it works with $d$ numbers instead of $V$.

The entries of $E$ are parameters, like any weights. They start as small random numbers and are learned by gradient descent together with the rest of the network. The question is which task makes them meaningful.

## Learning embeddings from a task

Words that appear in the same contexts tend to have similar meanings. Cat and dog both come after "the" and before verbs like "chases" and "eats". Meat and cheese both come after "eats" and before the full stop. This observation is decades older than neural networks, and it is the whole trick behind learning embeddings. The network gets a task that can only be solved by knowing which contexts each word appears in.

Take a made-up text of 11 short sentences in the toy language, such as "the cat chases the mouse", "the dog eats meat", "the cat eats fish" and "the fish sees the cat", each ending with a full stop. The table lists, for some of the words, which words come right before and right after them in this text.

| word | previous word | next word |
| :--- | :--- | :--- |
| cat | the | chases, drinks, eats, sees, . |
| dog | the | chases, drinks, eats |
| bird | the | eats, sees, . |
| meat | eats | . |
| cheese | eats | . |
| milk | drinks | . |
| fish | the, eats | sees, . |

The animals share their contexts, and so do the foods. Fish shares some of both, because it appears in both roles.

The task here is to predict the next word from the current one. The network is as small as possible. The current word's embedding goes into an output layer with one score per token, and a [softmax](/posts/linear-models/) turns the scores into probabilities for the next word:

$$
\mathbf{e} = E^T \mathbf{x}, \qquad \mathbf{p} = \text{softmax}(W\mathbf{e} + \mathbf{b})
$$

Here $W$ is a $19 \times 2$ matrix and $\mathbf{b}$ has 19 numbers. The loss is the [cross-entropy](/posts/entropy/) at the true next word, $-\ln p_{\text{next}}$, averaged over every pair of neighbouring words in the text.

![A diagram from left to right. A column of 19 cells, one per word of the toy language, all 0 except a highlighted 1 next to cat, labelled one-hot x, 19 numbers. An arrow into a box, look up row of E. An arrow to two cells holding 1.7 and 1.0, labelled embedding e, 2 numbers. An arrow into a box, softmax of W e plus b. An arrow to 19 horizontal bars, one per word, labelled probability of the next word, with long bars for chases, eats, drinks and sees, a medium bar for the full stop, and tiny bars for all other words](./figures/next-word-network.svg "The next-word network for the toy language. The current word picks a row of E, and the output layer turns those 2 numbers into a probability for every possible next word. The probabilities shown are made up.")

Follow one training step. The pair is cat followed by "chases". The network looks up cat's row, computes the probabilities and gets the loss, which is large if "chases" got a small probability. [Backpropagation](/posts/backpropagation/) sends the gradient back through $W$ into $\mathbf{e}$, and from there into $E$. The one-hot vector is 0 everywhere except at cat, so only cat's row gets a gradient, and every other row stays as it is. Cat's vector moves a little in the direction that makes "chases" more likely.

Repeated over the whole text, this pushes cat's row toward a vector that predicts verbs and the full stop. Dog's row gets pushed toward the same kind of vector, because dog is followed by the same verbs. The output layer is shared by all words, so the only way for two words to get the same prediction is to have similar embeddings. So cat and dog drift into the same region, and meat and cheese, always followed by the full stop, drift into another. The verbs and the function words form groups of their own in the same way.

The small size of the embedding forces this sharing. Two numbers per word aren't enough to give each of the 19 words its own private prediction, so words with the same job have to share a region. The network squeezes each word into the few numbers that best predict what comes after it, and words that are used the same way get the same few numbers.

The animation shows what this looks like in the toy language. It is an illustration, not a training run. The start positions are random, the end positions are chosen by hand, and the paths between them are smoothed.

<figure>
<div class="linear-maps single"><embedding-train-plot label="The 19 words of the toy language as dots in a plane, coloured by group: animals in blue, foods in orange, verbs in purple, function words in grey and fish in gold. At training progress 0 percent, the words sit at random positions, mixed together. As the progress runs to 100 percent, the dots drift, wobbling at first, into four groups in four directions from the centre. The animals cat, dog, mouse and bird end up at the upper right, with dog farther out than the others in the same direction. The foods meat, cheese, seeds and milk end up at the upper left, the verbs chases, eats, sees, likes and drinks at the lower right, and the function words the, a, and, the full stop and end at the lower left. Fish ends up straight above the centre, between the animals and the foods."></embedding-train-plot></div>
<figcaption>Word vectors in a made-up 2D embedding, from random positions to the end of training. Words used in the same contexts gather in the same direction, and fish, used both as an animal and as a food, ends up between the two groups.</figcaption>
</figure>

The two axes have no names. Training decides what the directions mean, and they rarely line up with anything a person would choose. All that matters is which words point the same way. Real embeddings have hundreds of dimensions instead of two, so there is room for many kinds of similarity at once, such as being an animal, being small, or being something that gets eaten.

Predicting the next word isn't the only task that works. A popular variant predicts the words on both sides of a word, a few positions to the left and to the right. Any task that depends on context has the same effect, and the embeddings are a side product of solving it. Word embeddings learned this way from large amounts of text became widely used around 2013.

## Cosine similarity

Closeness between embeddings is usually measured by the angle, not by the distance. The measure is the [cosine similarity](/posts/the-dot-product/), the dot product divided by both lengths:

$$
\cos \theta = \frac{\mathbf{a} \cdot \mathbf{b}}{\|\mathbf{a}\| \, \|\mathbf{b}\|}
$$

It is 1 for vectors that point the same way, 0 for vectors at a right angle and $-1$ for vectors that point in opposite directions. The lengths cancel out, so only the direction counts.

The length of an embedding often carries something other than meaning, for example how often the word appeared in training, since a frequent word gets many more gradient steps. The hand-made vectors from the end of the animation show the effect on purpose. Dog was given almost exactly the same direction as cat but twice the length. Measured by distance, drinks would count as closer to cat than dog is. By cosine, dog scores 1.00 and drinks only 0.67.

![Five arrows from the origin in a plane with axes e1 and e2. Cat, blue, goes to (1.7, 1.0), and dog, also blue, goes to (3.4, 2.2) in almost the same direction but twice as far. Drinks, purple, points down to the right to (2.2, minus 0.7). Fish, black, points almost straight up to (minus 0.1, 2.5), and meat, orange, points up to the left to (minus 1.6, 2.0). Dashed lines from the tip of cat to the tips of dog and drinks are labelled 2.08 and 1.77](./figures/cosine-arrows.svg "Dog points the same way as cat but is longer, so it is farther from cat than drinks is. The angle shows that cat and dog belong together, and the distance doesn't.")

Finding the words most similar to a given word means computing its cosine similarity with every other word and keeping the largest values. It is the same search as in [k-nearest neighbors](/posts/k-nearest-neighbors/), with the cosine in place of the distance. For the hand-made vectors of the animation:

| word | nearest | second | third |
| :--- | :--- | :--- | :--- |
| cat | dog (1.00) | mouse (0.97) | bird (0.90) |
| cheese | meat (0.99) | seeds (0.98) | milk (0.92) |
| eats | drinks (0.99) | chases (0.98) | sees (0.92) |
| the | a (0.97) | . (0.96) | `<end>` (0.85) |
| fish | meat (0.81) | bird (0.80) | cheese (0.71) |

Each word's neighbours are the other members of its group, except for fish. Its nearest neighbours are a mix of foods and animals, and even the closest one is much less similar than the other words' nearest neighbours. In a space with hundreds of dimensions, nobody can draw the arrows, but the cosine and the neighbour search work exactly the same way.

## Embeddings of other things

Anything that comes from a fixed set can get an embedding, such as users, products or songs. A recommender gives each user a vector $\mathbf{u}$ and each song a vector $\mathbf{v}$, and predicts how much the user will like the song by their dot product $\mathbf{u} \cdot \mathbf{v}$. Both tables of vectors are learned from known ratings, by gradient descent on the squared error between predicted and real ratings.

This is the [listening example](/posts/the-dot-product/) of the dot product turned around. There, each user's vector held hours of rock and hours of jazz, chosen by hand. Here, nobody chooses the components. If many users like the same two songs, the two songs end up pointing the same way, and each user is recommended the songs that point the way they do. The directions often turn out to match things like genre, but no one has to name them.

For images, the embedding comes from a network instead of a table. In the [convolutional network](/posts/convolutional-neural-networks/) that told an X from a +, the image went through convolutions and global max pooling into 16 numbers, and only then into the last layer that gave the class. Those 16 numbers are an image embedding, a description of the image that the network learned because it makes the class easy to read off. Images the network finds alike get nearby vectors, so finding similar images is a nearest-neighbour search in that space.

Such an embedding is useful beyond its own task. A large CNN trained on thousands of kinds of objects describes images well in general, so a new task often needs only a new last layer on top, which is called transfer learning.

An [autoencoder](/posts/autoencoders/) learns yet another kind, the code in the latent space, from the task of rebuilding the input, without any labels. Whatever the task, the recipe is the same. A network is trained on something that needs a good description of its input, and a vector inside the network ends up as that description.

## One vector per word

An embedding table has one row per token, so each word has exactly one vector, whatever sentence it appears in. In "the cat eats fish", fish is food, and in "the fish sees the cat", it is an animal. The lookup returns the same vector for both.

Training can only pull that one vector toward both uses at once, so it settles in between, as fish did in the toy example. It is a fair average of its two meanings and a good description of neither.

Real languages are full of such words. Many words have several meanings, and even a word with a single meaning is used a little differently from one sentence to the next. A single vector per word can't show any of this, because the lookup never sees the other words in the sentence. [Attention](/posts/attention-and-transformers/) is how a network mixes them in.

## Summary

An embedding is a learned vector for a discrete thing. A one-hot vector treats every word as equally different from every other and grows with the vocabulary, while an embedding gives each token a short, dense vector, stored as one row of the $V \times d$ embedding matrix $E$. Multiplying by a one-hot vector picks that row, so the embedding layer is a lookup. The rows are learned from a task such as predicting the next word, and words used in the same contexts end up pointing the same way. Similarity is measured by the cosine of the angle, which ignores the length, and the most similar words are the nearest neighbours by cosine. Users, songs and images get embeddings the same way, from a table or from a network's hidden layer. One vector per word can't tell the meanings of a word apart, so fish, an animal in one sentence and a food in another, gets a single vector between the two.
