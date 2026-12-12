export const SITE_TITLE = 'All About AI';
export const SITE_DESCRIPTION = 'A path from linear algebra to LLMs and AI agents, one stage at a time.';

// The learning path, in reading order. A post joins a stage with `stage: <slug>` in its frontmatter.
// `story` is one paragraph: the stage's part in the series' big story, shown on the stage page: what the stage gives,
// what it grows out of and what it leaves open (see docs/teaching.md).
export const STAGES = [
  {
    slug: 'foundations',
    title: 'Foundations',
    blurb: 'The core ideas of linear algebra and calculus.',
    story: "Modern AI is built on a fairly small amount of mathematics, mostly linear algebra and calculus. This stage covers the parts that the rest of the series uses.",
  },
  {
    slug: 'statistics',
    title: 'Probability and Statistics',
    blurb: 'Learning from data and dealing with uncertainty.',
    story: "AI models learn from data, and data is never exact. Probability and statistics give the tools to reason about that uncertainty and to say how well a model fits the data.",
  },
  {
    slug: 'optimization',
    title: 'Optimization',
    blurb: 'The algorithms that make AI models learn.',
    story: "Training an AI model means making its errors as small as possible. This stage covers the main algorithms that are used to do that.",
  },
  {
    slug: 'classical-ml',
    title: 'Classical Machine Learning',
    blurb: 'Finding patterns and making predictions.',
    story: "Here the earlier stages are put together to construct models that find patterns in data and can predict future outcomes. The models introduced here are called 'classical' because they were developed before the deep learning revolution.",
  },
  {
    slug: 'deep-learning',
    title: 'Deep Learning',
    blurb: 'Artificial neural networks, originally inspired by the human brain.',
    story: "Many problems in machine learning are not solvable with classical models. This stage covers larger and more complex models built from artificial neural networks that were originally inspired by biological neural networks of the human brain.",
  },
  {
    slug: 'llms-agents',
    title: 'AI Agents',
    blurb: 'Modern AI systems that reason, use tools and act.',
    story: "On their own, deep learning models are not able to perform autonomously. This stage covers how they are turned into agents that can use tools and carry out tasks over many steps.",
  },
] as const;
