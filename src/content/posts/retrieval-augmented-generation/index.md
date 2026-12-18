---
title: "Retrieval-Augmented Generation"
date: 2026-12-03
order: 62
description: ""
tags: []
stage: llms-agents
draft: false
---

Retrieval-augmented generation (RAG) gives a language model text it was never trained on. Before the model answers, a search finds the passages that fit the question in a collection of documents, and they are placed into the model's context. Retrieval means fetching those passages, and the generation is augmented, which means extended, with them.

It is needed because a language model knows only two things, what is in its weights and what is in its [context](/posts/in-context-learning/#the-system-prompt-and-the-context). From here on in this stage the weights stay as they are, and each note adds something around the model.

## What the model can't know

The weights hold what was in the training text. They don't hold anything that happened after the text was collected, and they don't hold anything that was never public, such as a company's own documents or a person's notes.

Take a few notes about three pets, written in the [toy language](/posts/embeddings/), a made-up language of a few animals, foods and verbs. One of them says that Mila, a cat, eats fish. No model was trained on these notes, so a question about them gets a guess:

```
<user> what does mila eat ? <assistant> mila eats meat . <end>
```

The model has never seen the name, but it doesn't say so. It [makes up](/posts/large-language-models/#limits) a probable answer, and the answer is wrong.

## The answer in the context

The model doesn't have to know the answer if the answer is in front of it. Put the right note into the context, here in the [system prompt](/posts/in-context-learning/#the-system-prompt-and-the-context), and ask again:

```
<system> answer from these notes . mila is a cat and eats fish .
<user> what does mila eat ? <assistant> mila eats fish . <end>
```

Nothing was trained. The model finds the answer the way it [found a label](/posts/in-context-learning/#attention-looks-back-and-copies) among the examples of a prompt, by looking back at the context with attention.

With one note this is easy. A real collection can be thousands of documents, far more than fits into the [context window](/posts/large-language-models/#limits), and nearly all of it has nothing to do with the question. So the work is in finding the few passages that do.

## Finding the right text

The search has to go by meaning. A question rarely uses the same words as the passage that answers it, so looking for matching words isn't enough.

The tool is the [text encoder](/posts/multimodal-models/#tying-images-to-words) that turned a caption into a vector, a transformer that turns a text into one vector. For images, it was trained on pairs of an image and its caption. Here it is trained the same [contrastive](/posts/multimodal-models/#the-loss) way on pairs of texts that belong together, such as a question and a passage that answers it. Afterwards, texts about the same thing get vectors that point the same way.

The documents are prepared once, before any question is asked. They are cut into short pieces called chunks, each about a paragraph long. A whole document as one vector would blur everything it talks about into one direction, and a whole document would also take up too much of the context. Each chunk goes through the encoder, and its vector is stored next to its text. A store built for this, which can quickly find the vectors nearest to a given one, is called a vector database.

Here the notes make six chunks. Their vectors have length 1 and two dimensions, and they are placed by hand.

| | chunk | similarity to the question |
| ---: | :--- | ---: |
| 1 | mila is a cat and eats fish . | 0.98 |
| 2 | mila sleeps on the chair . | 0.82 |
| 3 | rex is a dog and eats meat . | 0.71 |
| 4 | rex chases the bird . | −0.09 |
| 5 | pip is a bird and eats seeds . | 0.50 |
| 6 | pip sleeps in the tree . | 0.00 |

When the question comes in, the same encoder turns it into a vector too. Its [cosine similarity](/posts/embeddings/#cosine-similarity) with every chunk is computed, and the $k$ chunks with the highest values are taken, here $k = 2$. This is the search of [k-nearest neighbors](/posts/k-nearest-neighbors/), with chunks in the place of training examples.

Check chunk 1. The question's vector is $(0.50, 0.87)$ and the chunk's is $(0.31, 0.95)$. Both have length 1, so the cosine similarity is the dot product:

$$
0.50 \cdot 0.31 + 0.87 \cdot 0.95 = 0.155 + 0.827 = 0.98
$$

The two nearest chunks are 1 and 2, the two about Mila. Chunk 3 comes third, because it is about eating, though not about Mila.

## The whole loop

One question now takes four steps, and the application runs all of them. The model only sees the result.

1. The question is turned into a vector.
2. The nearest chunks are looked up among the stored vectors.
3. Their text is placed into the context, in front of the question.
4. The language model writes the answer.

<figure>
<div class="linear-maps single"><rag-plot label="Top left, a list of six chunks of notes: 1, mila is a cat and eats fish. 2, mila sleeps on the chair. 3, rex is a dog and eats meat. 4, rex chases the bird. 5, pip is a bird and eats seeds. 6, pip sleeps in the tree. Top right, a circle with six grey arrows of length 1 from its centre, numbered 1 to 6, the vectors of the chunks. Then the question, what does mila eat ?, appears in a blue box, and a blue arrow for its vector appears in the circle, close to arrows 1 and 2. Next to each chunk its cosine similarity with the question appears: 0.98, 0.82, 0.71, minus 0.09, 0.50 and 0.00. Chunks 1 and 2 and their arrows turn orange. Below, the context is put together: chunk 1 and chunk 2 in orange boxes, followed by the question in its blue box. An arrow leads from the context down into a grey box, language model, and from there to a box with the answer, mila eats fish."></rag-plot></div>
<figcaption>One question, from the search to the answer. The question's vector points almost the same way as the vectors of chunks 1 and 2, so those two go into the context.</figcaption>
</figure>

The context the model gets is the one from above, with a second note in it:

```
<system> answer from these notes . mila is a cat and eats fish .
mila sleeps on the chair .
<user> what does mila eat ? <assistant> mila eats fish . <end>
```

Chunk 2 was fetched because it is about Mila, and it doesn't help with this question. That is normal. The search only has to bring the right chunk along, and the model picks what it needs from the context.

## What it gives

The model's knowledge is no longer frozen. A new document is cut into chunks, their vectors are stored, and the next question can already use it. Changing a fact means changing a chunk. No weights are touched, where [fine-tuning](/posts/instruction-tuning/#supervised-fine-tuning) would need new training for every change.

The model can work with text that was never public. A company's documents stay in the company's own collection, and only the chunks that a question needs are shown to the model, at the moment they are needed.

An answer can also show where it came from. The application knows which chunks it put into the context, so it can list them next to the answer, and a person can check the answer against the source. With an answer that comes from the weights, there is nothing to check it against.

## Limits

The answer can only be as good as the search. If the right chunk is not among the nearest, the model doesn't get it, and it falls back on its weights and may guess again.

The model can still get it wrong with the right chunk in its context. It can misread the chunk, or mix it with what its weights say.

Every chunk also takes up room in the context, on every question. A larger $k$ makes it more likely that the right chunk is included, and it gives the model more unrelated text to read past.

And here the application searches once, before the model has seen the question. The model can't ask for a second search or decide that none is needed. Letting the model itself call for a search is a case of [tool use](/posts/tool-use/).

## Summary

A language model knows only its weights and its context. Retrieval-augmented generation puts the missing knowledge into the context. Documents are cut into chunks, a text encoder turns each chunk into a vector, and the vectors are stored. A question is turned into a vector by the same encoder, the chunks with the highest cosine similarity are fetched, and their text goes into the context in front of the question. In the example, the two chunks about Mila scored 0.98 and 0.82, and with them in the context the model answered "fish" instead of guessing. New and private text becomes usable without training, and an answer can point to its source, but it depends on the search finding the right chunk.
