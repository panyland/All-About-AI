---
title: "Attention and Transformers"
date: 2026-12-03
order: 55
description: ""
tags: []
stage: deep-learning
draft: false
---

Attention lets each position in a sequence look directly at every other position and take a weighted average of what it finds there. The weights are computed from the data itself, so each word decides for itself which other words matter to it. A transformer is a neural network built from attention layers and small MLPs, stacked many times, and it has become the standard network for text and many other kinds of sequences.

## Why not an RNN

An [embedding](/posts/embeddings/) gives each word one vector, whatever sentence the word stands in. "fish" gets the same vector in "the cat eats fish" and in "the fish sees the cat", because the lookup never sees the other words. To tell the two apart, a word's vector has to take in the rest of the sentence.

An [RNN](/posts/recurrent-neural-networks/) already does this. It reads a sequence one item at a time and carries what it has read in a hidden state. But it has [two problems](/posts/recurrent-neural-networks/#limits). Step $t$ has to wait for step $t - 1$, so the steps can't run in parallel, and everything about the past has to squeeze into one fixed-size vector, however long the sequence is.

Attention removes both. Instead of passing information along a chain, every word gets direct access to every other word. A word at position 50 can use the word at position 2 as easily as the one at position 49, and nothing has to survive 48 steps of a hidden state on the way. All positions are computed at the same time, since none of them waits for another.

In 2017, a paper showed that attention alone, without any recurrence, translates better than an RNN and trains much faster. The architecture it introduced is the transformer.

This note only builds that network. It shows what attention computes and how a transformer is put together from it, and what comes out is one vector per word that has taken in the rest of the sentence. Nothing is trained on text here, and nothing is written. That comes in the [next note](/posts/large-language-models/), where this network becomes a large language model.

## A toy sentence

The examples use the [small made-up language](/posts/embeddings/) from earlier, with sentences like "the cat eats fish" and "the fish sees the cat". The word "fish" is deliberately both an animal and a food, and a model has to work out from the sentence which one is meant.

Each word starts as its embedding vector. Learned embeddings have dozens or hundreds of dimensions with no readable meaning, but here the vectors are made by hand, with 5 dimensions that each mean something, so every step of the arithmetic can be followed:

| word | noun | verb | animal | food | function word |
| --- | ---: | ---: | ---: | ---: | ---: |
| the | 0 | 0 | 0 | 0 | 1 |
| cat | 1 | 0 | 1 | 0 | 0 |
| fish | 1 | 0 | 1 | 1 | 0 |
| eats | 0 | 1 | 0 | 1 | 0 |
| sees | 0 | 1 | 1 | 0 | 0 |

"fish" has both the animal and the food entry, since one vector per word can't choose between them. The verbs carry a hint of what they go with. "eats" has the food entry because it is mostly used next to foods, and "sees" has the animal entry because it is mostly used next to animals. Learned embeddings behave the same way, since words used in the same contexts [get similar vectors](/posts/embeddings/).

## Queries, keys and values

Attention computes three vectors for every word, each from the word's embedding $\mathbf{x}$ with its own weight matrix:

- the **query** $\mathbf{q} = W_Q \mathbf{x}$ describes what the word is looking for,
- the **key** $\mathbf{k} = W_K \mathbf{x}$ describes what the word offers to the words looking at it,
- the **value** $\mathbf{v} = W_V \mathbf{x}$ is the information the word passes on.

A word compares its query with every key to decide where to look, and then collects the values of the words it looks at. The three matrices are learned like any other weights. One set of three is called an attention head. Here they are chosen by hand, each with 2 rows, so the queries, keys and values have $d = 2$ dimensions:

$$
\begin{aligned}
W_Q &= \begin{bmatrix} 2 & 0 & 0 & 0 & 0 \\ 0 & 2 & 0 & 0 & 0 \end{bmatrix} \\[4pt]
W_K &= \begin{bmatrix} 0 & 2 & 0 & 0 & 0 \\ 2 & 0 & 0 & 0 & 0 \end{bmatrix} \\[4pt]
W_V &= \begin{bmatrix} 0 & 0 & 1 & 0 & 0 \\ 0 & 0 & 0 & 1 & 0 \end{bmatrix}
\end{aligned}
$$

Each matrix is a [linear transformation](/posts/linear-transformations/) that maps the 5-number embedding to a vector of 2 numbers, and each of these three picks out a few entries of the embedding. The query is (2 × noun, 2 × verb), and the key is the same two entries the other way round, (2 × verb, 2 × noun). So a noun's query matches a verb's key, and a verb's query matches a noun's key. In this made-up head, nouns look for their verb and verbs look for their nouns. The 2s only make a match count for more. The value is (animal, food), the part of the meaning that gets passed on to whoever looks.

For the sentence "the cat eats fish", multiplying each embedding by the three matrices gives:

| word | query $\mathbf{q}$ | key $\mathbf{k}$ | value $\mathbf{v}$ |
| --- | ---: | ---: | ---: |
| the | (0, 0) | (0, 0) | (0, 0) |
| cat | (2, 0) | (0, 2) | (1, 0) |
| eats | (0, 2) | (2, 0) | (0, 1) |
| fish | (2, 0) | (0, 2) | (1, 1) |

The queries and the keys land in the same small space, which exists only so that they can be compared. The table shows why they still need two different matrices. A word rarely looks for words like itself. As embeddings, "fish" and "eats" are far apart, a noun and a verb, but the query of "fish" and the key of "eats" are the same vector, (2, 0). With $W_Q$ used for the keys as well, "fish" would match "cat" and itself, the two nouns, and miss its verb.

## Scores, weights and the output

Take "fish" as the word doing the looking. Its query is compared with the key of every word in the sentence, itself included, by the [dot product](/posts/the-dot-product/). A large dot product means the key points the same way as the query, so that word is a good match:

$$
s_j = \frac{\mathbf{q}_{\text{fish}} \cdot \mathbf{k}_j}{\sqrt{d}}
$$

The dot products of $(2, 0)$ with the four keys are 0, 0, 4 and 0, and only "eats" matches. The figure shows the same thing as geometry. The key of "eats" lies along the query of "fish". The keys of "cat" and of "fish" itself stand at a right angle to it, which [makes the dot product zero](/posts/the-dot-product/), and "the" has the zero vector as its key.

![A plane with four arrows from the origin. A wide blue arrow along the horizontal axis to the point 2, 0 is the query of fish. A red arrow lies exactly on top of it, the key of eats, also 2, 0, labelled same direction, dot product 4. A second red arrow points straight up to 0, 2, the keys of cat and fish, with a right angle marked between it and the query and the label dot product 0. A red dot at the origin is the key of the, the zero vector](./figures/query-key-space.svg "The space of queries and keys, for \"fish\" looking at the sentence. A key that points the same way as the query gets a large score, and a key at a right angle gets none.")

Dividing by $\sqrt{d} = \sqrt{2} \approx 1.41$ gives the scores 0, 0, 2.83 and 0. The reason for this division gets its own section below.

The [softmax](/posts/linear-models/) turns the scores into weights that are positive and add up to 1:

$$
a_j = \frac{e^{s_j}}{\sum_k e^{s_k}}
$$

Here $e^0 = 1$ and $e^{2.83} = 16.9$, which add up to 19.9. So "fish" gives "eats" a weight of $16.9 / 19.9 = 0.85$, and each of the other three words $1 / 19.9 = 0.05$.

The output for "fish" is the weighted average of all the values:

$$
\begin{aligned}
\mathbf{o}_{\text{fish}} = \sum_j a_j \mathbf{v}_j &= 0.05 \cdot (0, 0) + 0.05 \cdot (1, 0) + 0.85 \cdot (0, 1) + 0.05 \cdot (1, 1) \\
&= (0.10, 0.90)
\end{aligned}
$$

The value of "fish" alone was (1, 1), animal and food equally. Attention has moved it almost all the way to (0, 1), the value of "eats", because "fish" gave that word most of its weight. This is the whole mechanism: scores from dot products, weights from a softmax, and an output that is a weighted average of values.

Every word does the same at the same time, and the computation fits in one line. Stack the queries of all $n$ words as the rows of a matrix $Q$, the keys as the rows of $K$ and the values as the rows of $V$. Then $QK^T$ is the $n \times n$ table of all dot products, the softmax is applied to each row, and multiplying by $V$ takes the weighted averages:

$$
\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d}}\right) V
$$

The animation puts all of these steps into one picture. The words run down the side as queries and along the top as keys, the grid is the table $QK^T / \sqrt{d}$, and each row becomes one word's weights and then its output.

<figure>
<div class="linear-maps single"><attention-grid-plot label="A grid for the sentence the cat eats fish. The four words run down the left side and along the top, each with its embedding drawn as five small squares for noun, verb, animal, food and function word. First the query matrix turns each row word's embedding into a query: the (0, 0), cat (2, 0), eats (0, 2), fish (2, 0). Then the key matrix turns each column word's embedding into a key: the (0, 0), cat (0, 2), eats (2, 0), fish (0, 2). Each grid cell then gets its score, the row's query dotted with the column's key and divided by the square root of 2, for example fish with eats gives 4 divided by 1.41, which is 2.83. A softmax along each row turns the scores into weights and the cells are shaded by weight: the row the gets 0.25 everywhere, cat and fish give eats 0.85 and the others 0.05, eats gives cat and fish 0.47 each. The value matrix then gives each word a value under the grid: the (0, 0), cat (1, 0), eats (0, 1), fish (1, 1). Finally each row's output appears on the right, the weighted average of the values: fish gets (0.10, 0.90)."></attention-grid-plot></div>
<figcaption>Self-attention on one sentence. Three linear maps give each word a query, a key and a value. Each cell scores a query against a key, a softmax turns each row into weights, and each word's output is the weighted average of the values.</figcaption>
</figure>

Since each word attends to the words of its own sentence, this is called self-attention.

## Self-attention on two sentences

The animation runs the hand-made head on "the cat eats fish" and then on "the fish sees the cat". One word at a time is the query, the arcs show how much weight it gives each word, and the table on the right fills in row by row. The readout above gives the query's output, its weighted average of the values.

<figure>
<div class="linear-maps single"><attention-weights-plot sentences="the cat eats fish|the fish sees the cat" label="The words of a sentence in a row, with one word at a time highlighted as the query. Arcs go from the query to every word, thicker for larger attention weights, and the weights are written under the words. A table on the right, one row per query word, fills in as the query moves along. In the cat eats fish, the gives every word 0.25, cat and fish each give eats 0.85 and the other words 0.05, and eats gives cat and fish 0.47 each. The output of fish is animal 0.10, food 0.90. Then, in the fish sees the cat, the words the give every word 0.20, fish and cat each give sees 0.81, and sees gives fish and cat 0.46 each. The output of fish is now animal 0.90, food 0.05."></attention-weights-plot></div>
<figcaption>Nouns look at their verb and verbs look at their nouns. "fish" has the same embedding in both sentences, but its output depends on which verb it finds.</figcaption>
</figure>

In both sentences, "the" gives every word the same weight. Its query is (0, 0), so all its scores are 0, and a softmax of equal scores is uniform. The verb splits its attention between the two nouns, 0.47 each in the first sentence, and the nouns give most of their weight to the verb.

In the second sentence, "fish" finds "sees" instead of "eats", and the value of "sees" is (1, 0), animal. Its output becomes (0.90, 0.05). The same word with the same embedding comes out of attention as a food in one sentence and an animal in the other.

![Arrows from the origin in a plane with axes animal and food. A dashed grey arrow to (1, 1) is the value of fish on its own. A blue arrow to (0.10, 0.90), almost straight up the food axis, is fish's output in the cat eats fish. An orange arrow to (0.90, 0.05), almost along the animal axis, is fish's output in the fish sees the cat](./figures/fish-context.svg "The value of fish on its own is half animal, half food. After attention, the context pulls it towards food in one sentence and towards animal in the other.")

This answers the problem from the start of the note, where a word had one vector whatever its context. Attention gives "fish" something that depends on the sentence it stands in. How this output joins the word's own vector is shown with the transformer block below.

The head has a flaw. In "the cat eats fish", "cat" also gives 0.85 of its weight to "eats", so its output is (0.10, 0.90) too, as if the cat were food. The head only knows which verb is in the sentence, not whether a word comes before or after it. Positional encoding, below, is what fixes that.

## Why divide by √d

The division keeps the softmax from becoming all-or-nothing. In a real model, $d$ is often 64 or more, and a dot product adds up $d$ products, so the scores grow with $d$. If the entries of the queries and keys are independent with mean 0 and variance 1, each product also has variance 1 (the derivation is skipped here), and the [variances add up](/posts/sampling-and-the-law-of-large-numbers/). The dot product then has variance $d$ and a standard deviation of $\sqrt{d}$. With $d = 64$, scores of $\pm 8$ and more are normal.

The softmax of such large scores gives nearly all the weight to one word. With scores 8 and 0, the weights are 0.9997 and 0.0003. Small changes to the scores then barely change the weights, so the gradient that flows back through the softmax is close to zero, and the query and key matrices hardly learn. Dividing by $\sqrt{d}$ brings the scores back to a standard deviation of about 1, where the softmax still responds to changes.

## Multi-head attention

One head computes one pattern of weights, but a word usually needs several kinds of information at once. A verb wants to know who does the action and what it is done to, and those are different words. Multi-head attention runs several heads side by side, each with its own $W_Q$, $W_K$ and $W_V$, so each can learn its own pattern.

In the example below, two heads look at the sentence "the dog eats meat" from the word "eats". The weights are made up to show the idea. One head finds the animal and the other finds the food:

| head | the | dog | eats | meat |
| --- | ---: | ---: | ---: | ---: |
| head 1, "who" | 0.05 | 0.85 | 0.05 | 0.05 |
| head 2, "what" | 0.05 | 0.05 | 0.05 | 0.85 |

Each head produces its own output vector for every word. These are put one after another into one long vector and multiplied by one more learned matrix $W_O$, which mixes the heads and brings the result back to the size of the embedding:

$$
\mathbf{o} = W_O \begin{bmatrix} \mathbf{o}^{(1)} \\ \vdots \\ \mathbf{o}^{(h)} \end{bmatrix}
$$

The heads don't make the layer much more expensive, because each one works in a smaller space. With 8 heads, each head's queries, keys and values have an eighth of the embedding's dimensions, so together they cost about as much as one head of full size. In trained models, different heads do end up with visibly different patterns, though few of them are as tidy as the two above.

## Positional encoding

Attention by itself ignores word order. The score between two words depends only on their two vectors, not on where they stand, and the weighted average is a sum, which gives the same result in any order. In "the dog chases the cat" and "the cat chases the dog", "chases" gives "dog" exactly the same weight and gets exactly the same output, even though the two sentences mean opposite things.

The fix is to add a position vector to each embedding before the first layer. The word at position $t$ enters as $\mathbf{x}_t + \mathbf{p}_t$, where $\mathbf{p}_t$ has the same size as the embedding and is different for every position. Now "dog" at position 2 and "dog" at position 5 are different vectors, and the queries and keys can tell them apart.

The position vectors are learned, as one more lookup table with one row per position, like the [embedding matrix](/posts/embeddings/). Adding a position to an embedding might seem to blur its meaning. Real embeddings have hundreds of dimensions, though, and since the two tables are learned together, training can keep meaning and position apart in different directions.

With the position inside the vector, a query or a key can depend on where its word stands. A head can then learn rules like "look at the verb after you" or "look at the noun before you", which is what the hand-made head above was missing, and it could treat "cat" before "eats" differently from "fish" after it. This note doesn't work that out with numbers.

## The causal mask

The main use of a transformer is to [predict the next word](/posts/large-language-models/) from the words before it. A position that has to predict the next word must not see that word, or it could copy it. So every word may look only backwards, and the causal mask enforces this. Before the softmax, every score where position $t$ would look at a later position $j > t$ is set to $-\infty$, and since $e^{-\infty} = 0$, those words get weight 0.

The animation runs the same head on "the cat eats fish" with the mask. The table now has zeros above the diagonal.

<figure>
<div class="linear-maps single"><attention-weights-plot sentences="the cat eats fish" mask="causal" label="The same head on the cat eats fish with a causal mask. Each word can only look at itself and the words before it, and the cells above the diagonal of the table are greyed out. The gives all its weight, 1.00, to itself. Cat splits its weight between the and cat, 0.50 each, since its verb is not visible yet. Eats gives cat 0.89 and the and itself 0.05 each. Fish, the last word, sees the whole sentence and gives eats 0.85, as without the mask."></attention-weights-plot></div>
<figcaption>With the causal mask, each word only sees the words up to itself. "cat" can't find its verb yet, while "fish", the last word, sees everything.</figcaption>
</figure>

"cat" can't see "eats" yet, so its two visible scores are both 0, and it splits its weight evenly between "the" and itself. "fish" is last, sees the whole sentence, and gets the same weights as without the mask. Since no position sees its future, every position of a sentence can make its own prediction in the same pass, each from the words before it.

## The transformer block

A transformer is a stack of identical blocks, and each block has two parts. The first is multi-head self-attention, which lets every position collect information from the others. The second is a small [MLP](/posts/multilayer-perceptron/), applied to each position on its own, with the same weights at every position.

Each part adds its result to its input through a skip connection, and the input of each part first goes through layer normalization. These are the [two tools](/posts/residual-networks/) that made deep networks trainable. For the vectors $\mathbf{h}_1, \dots, \mathbf{h}_n$ of one sentence, a block computes

$$
\begin{aligned}
\mathbf{h}'_t &= \mathbf{h}_t + \text{MultiHead}\big(\text{norm}(\mathbf{h}_1), \dots, \text{norm}(\mathbf{h}_n)\big)_t \\
\mathbf{h}''_t &= \mathbf{h}'_t + \text{MLP}\big(\text{norm}(\mathbf{h}'_t)\big)
\end{aligned}
$$

![A flow diagram from left to right. Embeddings plus positions go into a dashed frame labelled transformer block, repeated N times. Inside, the input splits: one path goes through a layer norm box and a multi-head self-attention box, the other, an orange skip connection, goes around both, and they meet at a plus sign. The result splits again: one path through a layer norm box and an MLP box, the other an orange skip connection around them, meeting at a second plus sign. Out of the frame come contextual vectors](./figures/transformer-block.svg "A transformer block. Attention mixes information between positions, the MLP works on each position separately, and each one adds its result to its input through a skip connection.")

The fish example shows what the first line does. The attention output for "fish" in "the cat eats fish" was (0.10, 0.90), two numbers, and its embedding has five. The matrix $W_O$ brings the output back to five numbers. In the hand-made head it writes the two numbers into the animal and the food entry, which gives (0, 0, 0.10, 0.90, 0). Leaving the normalization aside, the skip connection adds this to the embedding of "fish":

$$
(1, 0, 1, 1, 0) + (0, 0, 0.10, 0.90, 0) = (1, 0, 1.10, 1.90, 0)
$$

"fish" is still a noun and still both an animal and a food, but food now leads. In "the fish sees the cat", the same steps give (1, 0, 1.90, 1.05, 0), with animal in front. A vector like this, a word's embedding with what it gathered from its sentence added to it, is called a contextual embedding.

The second line is the MLP's part. Attention only moves information around. Its output is a weighted average, so it can bring "food" over from "eats", but it can't work out anything new from what has arrived. The MLP can, because of its hidden layer with a [ReLU](/posts/multilayer-perceptron/). One hidden unit could, for example, switch on only when a noun's food entry is larger than its animal entry, and write "something that gets eaten" into the vector. The hidden layer is typically four times wider than the embedding.

The 2017 transformer had 6 blocks, and large models today have dozens. Each block repeats the two steps on the result of the block before. Attention moves information between positions, and the MLP works on what each position has gathered.

## Parallel, but quadratic

A transformer computes all positions at once. The queries, keys and values of every word come from three matrix multiplications, the scores from one more, and the MLP works on all positions side by side. So a whole sentence, or thousands of them, can be computed at once on the many parallel units of a graphics card.

The price is the table of scores. A sequence of $n$ words has $n^2$ pairs, and every head in every block computes a score for each pair. With 1,000 words, that is a million scores, and doubling the length makes the attention four times as expensive.

An RNN's cost grows only in proportion to the length. The $n^2$ cost is the main limit on how long a sequence a transformer can read at once.

## Summary

Attention lets each position in a sequence take a weighted average of information from every other position. Each word gets a query, a key and a value, computed from its embedding with learned matrices. The weights come from the dot products of one word's query with all keys, divided by $\sqrt{d}$ so the softmax doesn't become all-or-nothing, and the output is the weighted sum of the values, $\text{softmax}(QK^T / \sqrt{d})\,V$. In a hand-made example, "fish" comes out as food in "the cat eats fish" and as an animal in "the fish sees the cat", so its output is a contextual embedding. Several heads run side by side to find different relations, position vectors are added because attention alone ignores order, and a causal mask stops a word from looking ahead. A transformer stacks blocks of multi-head attention and an MLP, each adding its result to its input through a skip connection, so a word keeps its own embedding and gains what it gathered from its sentence. It computes all positions in parallel, unlike an RNN, but its cost grows with the square of the sequence length.
