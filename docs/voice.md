# Writing voice

Read this before drafting any post, together with `docs/teaching.md` (how a note teaches: scope, steps, pace, maths, figures, examples). This file is about how the text sounds. Add a rule each time a draft gets corrected.

## The author's brief (wins over everything below)

- Simple, straightforward, easy to follow.
- Straight to the point. No fluff, no filler phrases, no warm-up sentences. This is about filler, not about steps: a sentence that gives the reason for a step or works a formula with numbers is not fluff (see teaching.md).
- Every sentence should carry information. Keep sentences clear, but don't chain many very short ones: join closely related statements with commas, "and", "so" or "but" so the text flows.
- Go easy on colons. Use one to introduce a formula, a list or a table, but not as a general way to join two clauses. A full stop or a comma usually reads better.
- Plain sentence structure: subject first, then verb. Avoid clauses as subjects ("Whether X is Y is already decided"); say it the way you would out loud.
- Not first person: no "I". Use plain statements, or "you" when talking to the reader.
- Concrete examples over abstract explanation.
- Don't reach for everyday toy examples (coffee shop bills, shopping baskets) by default. Use one only now and then, where it really helps. Mathematical ideas can be explained on their own terms, with plain numbers.
- Keep examples in the AI and data context. No physics examples, and no surveys of "different interpretations": give the one view that is most useful for AI. Exception: where a second reading matters later (e.g. probability as frequency or as degree of belief), note it briefly in plain words, without school names.
- Build only on ideas the blog has already introduced. Before machine learning has been covered, don't mention models, training or ML. A phrase linking ahead to a later note is fine (see below), but the text must not depend on it.
- Keep each post to its own topic. Leave out tools that belong to a later post (e.g. no dot product in the vectors post).
- No libraries or tools by name (scikit-learn, XGBoost, ...) and no "this is real data from X". Describe what a dataset is, not where it comes from; the blog teaches concepts.
- Every mention of an earlier post links to it inline, and the posts are called notes in the text, e.g. "the [vectors note](/posts/vectors/)". The one right before can be called "the [previous note](...)", which reads better than repeating its name, and is still linked.
- Don't name the note you link to. "As the [large language models note](/posts/...) described" is clunky, and a text full of such references reads badly. Put the link on the concept ("by the [law of large numbers](/posts/...)", "the [toy language](/posts/...) used so far") or on a short phrase that points back ("as [noted earlier](/posts/...)", "as [shown earlier](/posts/...)", "[seen earlier](/posts/...)"), and vary between these. "The [previous note](/posts/...)" is still fine for the note right before. Name a note ("the X note") only in the rare case where nothing else reads naturally. (Tightened 2026-12-07, applied to all notes.)
- Linking ahead is fine where it helps the text flow, e.g. "the [attention note](/posts/attention-and-transformers/) shows how". Keep it to a phrase or a sentence, never a whole section about what comes next. (Changed 2026-12-05; the old no-teasers rule is gone.)
- A "Why it matters for AI and data" section is optional. Add one only when the topic has a real, direct use worth a section of its own; don't force it into every note.

## Habits from the author's own writing

Taken from their earlier sport-science blog (`~/Projects/BSE-blog/archive`, the 2024–2025 posts). Keep these, because they make the text sound like the author:

- **Open with a plain definition.** "Heart rate variability (HRV) refers to the small fluctuations in the time intervals between consecutive heartbeats." Say what the thing is, then why it matters. A definition, not a compressed summary of the whole note.
- **Define terms right where they appear**, in parentheses or after a dash: "isokinetic (constant velocity)", "running economy—a measure of oxygen consumption at a given speed". Never leave a term for later.
- **"Simply put," followed by a concrete comparison.** "Simply put, when two athletes run at the same oxygen consumption level, the one with better running economy will be faster." One plain restatement after a technical sentence.
- **Explain mechanisms as a chain of steps.** "As the foot strikes the ground, the foam compresses, absorbing some of the impact's kinetic energy. When it rebounds, the stored energy is returned to the foot, effectively acting like a spring." Cause, then effect, in the order things happen.
- **Walk through the maths in words.** In the hydration post: amount = concentration × volume, the amount doesn't change, so volume = amount / final concentration. Each step follows from the last one, nothing is skipped.
- **Move on by asking the next question.** "So, how can you ensure optimal hydration before or during physical activity?" "But what exactly does recovery mean from a physiological perspective?" Use this sparingly, to open a new section.
- **Be honest about limits.** "although there is no rigorous evidence to prove it", "this evidence was deemed pretty weak". Say when something is a simplification or not the whole story. Don't oversell.
- **Plain words now and then.** "just measure", "simply look at", "pretty weak". Emphasis by capitals is rare but theirs: "but NOT to the intracellular fluid".
- **Real numbers.** "up to a 13 % improvement", "a decrease of 2% of body weight". Prefer a specific number to "significant" or "a lot".
- **One headline number per claim.** A reported result needs one clear contrast ("from 92 % to 61 %"), not a run of four percentages. Tables and figures hold the rest; don't repeat their numbers in the prose. This doesn't apply to worked examples, which show every number they need.
- **One idea per paragraph**, with the point in the first sentence.

## Don't carry over

The old posts are academic. Drop these habits:

- Announcing the post: "This text explores…", "This article aims to…".
- Stock connectors: "In conclusion", "It goes without saying", "Interestingly", "It's worth noting", "Additionally", "Furthermore".
- Paragraphs over ~80 words. Split them.
- Hedge stacks ("may potentially", "might possibly").

Also avoid the polished generic style that doesn't sound like the author: frequent em-dash asides, "not X, but Y" flourishes, "not merely", "a rich area", "tightly coupled", "insidious", "plays a crucial role", dramatic openers ("Every athlete knows the feeling…").
