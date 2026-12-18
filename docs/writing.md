# Writing a note

This file describes what a good note is. It gives aims and the reasons for them, not forms to fill in. Nothing here requires a particular sentence, heading or section. When a rule and the reader's understanding pull in different directions, the reader wins.

## The reader

A general reader, not a scientist. They are willing to think, but they have no background in maths or computing beyond school, and they have other things to do. They should want to read the next paragraph.

## Voice

State things plainly and definitely. Each sentence makes one clear claim in exact terms.

- Say what a thing is, not what it can be thought of as. "A vector is an ordered list of numbers."
- No softeners and no filler: "just", "simply", "simply put", "basically", "really", "aka", "we will come back to this later".
- Talk to the reader. Use "you" and plain instructions where a procedure is described ("start the arrow at the origin"). Active verbs, contractions where they read naturally, no "I".
- Define a term in the sentence where it first appears.
- Keep the picture. An exact sentence that loses the intuition is worse than a plain one that keeps it. "The query describes what the word is looking for" stays.
- Plain connectors: "so", "and", "but". Not "therefore", "furthermore", "for this reason".
- A specific number in place of "a lot" or "significantly".
- Say openly when something is simplified, made up or skipped.

Two passages in the intended voice:

> A vector is an ordered list of numbers. The vector (3, 2) holds two numbers and (1, 0, 4) holds three, and a vector can hold any number of them. In AI, the numbers are usually data, such as the measurements of a house, the pixels of an image or the meaning of a word.
>
> A vector can also be drawn as an arrow in a coordinate system. Start the arrow at the origin, and each number, called a component, says how far the arrow goes along one axis. The vector (3, 2) goes 3 steps along x and 2 steps along y.

> A word compares its query with every key to decide where to look, and then collects the values of the words it looks at. The three matrices are learned like any other weights. One set of three is called an attention head.

## Detail

A detail is either taught properly or left out. It is never mentioned in passing.

- Decide which few concepts the note teaches. Everything in the note serves one of them.
- Enough detail that the reader never has to wonder what something is, why it is there or where it came from.
- Not all the maths at once. A new idea comes in this order, leaving out the parts it doesn't have: the problem it solves, the idea in plain words, the formula with every symbol named, numbers through the formula, what the result means.
- A derivation that gives insight is shown step by step. A long one is skipped openly, with a sentence on what the result says.
- Say each thing once. Don't explain in words what the example has just shown.
- Length is free. A note is as long as its topic needs.

## One note and the whole series

A note works on its own, and the notes together tell one story. Neither is achieved by a required sentence.

- A reader who opens any note cold can tell what it is about and can reach every idea it builds on in one click. The link goes on the concept, where the concept is used.
- A note doesn't re-teach what an earlier one taught. A link and at most a short reminder is enough.
- An example carried over from an earlier note (the toy language, the coding agent) gets a clause that says what it is, so the cold reader isn't lost.
- The story comes from the order of the ideas, from shared examples whose numbers agree across notes, and from each note using what came before. It doesn't come from opening every note with a reference to the previous one. Open that way only when the note really starts from what the previous one left open.
- The site already shows the path and the next note. The text doesn't have to.

## Sections

- A note opens with what the thing is and why it is needed, in terms the reader already has.
- Each section answers one question.
- No section is required. A summary is there when the note has enough separate points that seeing them together helps. A limits section is there when the limit is what a later note solves, or when the reader would otherwise believe something false. Neither is there by default.

## Examples

- Small made-up examples that show the idea clearly, kept to one running example per note where possible.
- Say that made-up numbers are made up, and never present one as measured.

## Revising

Read the note paragraph by paragraph and ask what the reader would wonder at that point.

- If the next sentence doesn't answer it, add a step or remove what raised the question.
- If a sentence answers a question nobody would ask, cut it.
- Read the notes of a stage in order, and check that explanations aren't repeated and shared examples agree.

## Changing this file

A correction fixes the note. This file changes only when the same correction comes up again, and then by rewriting the passage it belongs to, not by adding a line at the end.
