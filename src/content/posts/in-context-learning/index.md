---
title: "In-Context Learning"
date: 2026-12-03
order: 60
description: ""
tags: []
stage: llms-agents
draft: false
---

In-context learning is a language model picking up a task from the text it is given, with no training at all. A few solved examples or an instruction go into the prompt, and the model carries out the task for a new case. A task here is still a matter of text in and text out, such as labelling a word, translating a sentence or answering in a given style. The model's weights stay exactly as they were.

[Instruction tuning](/posts/instruction-tuning/) changed how a model behaves by changing its weights. This note changes how it behaves with nothing but the text in front of it.

## A task given by examples

Here is a prompt in the [toy language](/posts/embeddings/), a made-up language of a few animals, foods and verbs, with two new made-up words, "mip" and "tov":

```
cat mip meat tov bird mip cheese tov dog
```

A good language model continues this text with "mip". The two animals, "cat" and "bird", were followed by "mip", the two foods were followed by "tov", and "dog" is an animal. The model can't know this from its training, because "mip" and "tov" mean nothing, and the rule that ties them to animals and foods exists only in this prompt.

A prompt like this, a few solved examples followed by an unsolved one, is called a few-shot prompt. A prompt with only an instruction, such as "is a dog an animal or a food ?", is called zero-shot.

## Nothing is trained

The word learning is used loosely here. In every earlier note, learning meant changing weights with gradient steps. In-context learning has no loss, no gradient and no update.

![A diagram in two rows. Top row, fine-tuning: an orange box, thousands of examples, sends a purple arrow labelled gradient steps into a yellow box, language model, the weights change. A blue box, prompt, the question, sends an arrow into the same model, and an arrow leads from the model to a box, answer. Bottom row, in-context learning: one blue box, prompt, holds an orange box, a few examples, and under it the question. An arrow leads from the prompt into a grey box, language model, the weights stay as they are, and on to a box, answer. Below the model, the note no gradient step, no training](./figures/weights-or-prompt.svg "Two ways to give a model a new task. Fine-tuning puts the examples into the weights. In-context learning puts them into the prompt and leaves the weights alone.")

The examples reach the model the same way the question does, as input. The model runs the same computation as for any other text, with the same weights, and its output is different only because its input is. When the prompt is gone, the task is gone with it.

## Attention looks back and copies

A fixed network can do a task that is defined only in its input because of [attention](/posts/attention-and-transformers/). The last position can look back at the examples and take what it needs from them. The animation shows a small case built by hand, with two attention steps.

In step 1, every token looks at the token just before it and notes what kind of word stood there. The vector of a label says nothing about the word it belongs to, so this step is what ties each label to its word. After it, each "mip" carries "came after an animal", and each "tov" carries "came after a food".

In step 2, the last word, "dog", compares itself with those notes, with [queries and keys](/posts/attention-and-transformers/#queries-keys-and-values). Its query says "animal", and the key of each token says what the token came after. The two labels that followed an animal each get a weight of 0.41, and every other token gets 0.02. The output is the weighted average of the labels it looked at.

<figure>
<div class="linear-maps single"><icl-plot label="A row of nine token boxes, the prompt: cat, mip, meat, tov, bird, mip, cheese, tov, dog. In step 1, a small arrow leads from each token back to the one before it, and each label gets a note: the two mip boxes say after animal, the two tov boxes say after food. In step 2, the last box, dog, is framed as the one asking, and arcs lead from it to every position, with the attention weight under each box: 0.41 under each of the two mip boxes, drawn as thick arcs, and 0.02 under every other box. Below, two bars show the weighted average of the labels, mip 0.83 and tov 0.05, and a box labelled next token shows mip. Then the two labels are swapped in the prompt, cat tov meat mip bird tov cheese mip dog, the same two steps run again, the 0.41 weights now fall on the two tov boxes, the bars show mip 0.05 and tov 0.83, and the next token is tov."></icl-plot></div>
<figcaption>Two attention steps take the answer from the prompt. Each label first notes what kind of word it followed, and "dog" then collects the labels that followed an animal. With the labels swapped, the same weights give the other answer.</figcaption>
</figure>

The output is 0.83 "mip" and 0.05 "tov", so the next token is "mip". The second half of the animation swaps the two labels in the prompt. The weights of both steps are unchanged, and the output is now 0.83 "tov". Nothing in the weights says that "mip" belongs to animals. The weights only say "find the tokens that came after something like me, and copy them", and the prompt decides which label that turns out to be.

This is a simplification. A trained model does such lookups with many attention heads across many layers, mixed with everything else it computes. The skill itself comes from pretraining, where predicting the next token well meant learning to reuse patterns from earlier in the same text.

## The system prompt and the context

The same mechanism is how an assistant is set up. Besides `<user>` and `<assistant>`, the [chat format](/posts/instruction-tuning/#a-conversation-as-one-text) has a third marker, `<system>`. It stands at the very start, before a text written by whoever built the application:

```
<system> answer with one word .
<user> what does the cat eat ? <assistant> fish . <end>
```

This text is called the system prompt. The model was fine-tuned on conversations that begin with such a text and follow it, so it follows this one too. Changing the system prompt changes how the assistant behaves in every conversation, without touching a weight.

![A diagram. At the top, a row of four boxes under a bracket labelled the context, one text, at most as long as the context window. The first box, with an orange frame, is the system prompt, written by whoever built the assistant. Then three blue boxes: examples, if any. Conversation so far, every earlier message and answer. New message, what the person just typed. An arrow leads from the whole row down into a grey box, language model, frozen, and from there to a box, next token](./figures/context.svg "What the model is given on every call. Everything it knows about this conversation is in this one text.")

On every call, the model gets one text, called the context. It holds the system prompt, any examples, the whole conversation so far and the new message. The model has no other memory of the conversation. It seems to remember what was said earlier only because the application puts all earlier messages and answers into the text again, every time.

The context can't be longer than the [context window](/posts/large-language-models/#limits), the largest number of tokens the model can take in at once. The limit is not on one message. It is on the whole text, the system prompt, every earlier message and answer, the new message and the answer being written. In a long conversation the oldest messages eventually have to be dropped or shortened, and the model then no longer has them.

## Limits

In-context learning lasts only as long as the context. A new conversation starts from the weights alone.

It also costs something on every call. The system prompt and the examples are read again each time, and they take up room in the context window.

And a prompt can't give the model an ability its weights don't have. In the example, the prompt decided which label "dog" got, but the two steps that look back and copy were already there. When a behaviour is wanted in every call, or a task needs thousands of examples, fine-tuning puts it into the weights instead.

The model also answers at once, however many steps a question takes. [Reasoning models](/posts/reasoning-models/) write their steps out first.

The model still only writes text. Letting it act, by calling tools and using their results, comes later in this stage.

## Summary

In-context learning is a model taking a task from its prompt, from a few solved examples or an instruction, while its weights stay as they are. Attention makes it possible, because the last position can look back at the examples and copy what it finds. In a hand-built case, the same weights answered "mip" for one prompt and "tov" once the labels in the prompt were swapped. An assistant is set up the same way, with a system prompt placed before the conversation. Everything the model knows about a conversation is the one text it is given on each call, which has to fit in the context window and is gone afterwards.
