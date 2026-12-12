---
title: "Reinforcement Learning"
date: 2026-12-04
order: 58
description: ""
tags: []
stage: llms-agents
draft: false
---

In reinforcement learning, an agent learns by acting in an environment and getting rewards for what it does. Nobody tells it the correct action. It only finds out, sometimes much later, how well things went, and it has to work out from that which of its actions were good.

The [language model](/posts/large-language-models/#limits) of the previous stage predicts text but never acts, and its training only ever said which token came next, never whether an answer was any good. Reinforcement learning is how a system learns from that kind of feedback, the outcome of what it does.

Learning from rewards is an idea of its own, older than deep learning, and on its own it works with plain tables. Modern reinforcement learning almost always uses a neural network as the policy, the part that chooses the actions, and that combination is called deep reinforcement learning. The rewards say what is worth doing, and the network, trained with [backpropagation](/posts/backpropagation/) and gradient descent like every other network in these notes, does the learning.

## Learning from rewards

The models in the notes so far learned from examples with answers. A [classifier](/posts/what-is-machine-learning/) sees an image and its label, and the loss says how far its prediction was from the right one.

Many problems don't come with answers like that. Nobody can label the best move in every position of a board game or the best way to steer a robot arm, but it is easy to say afterwards whether the game was won or the object was picked up.

Reinforcement learning has its own words for this setting. The agent is the learner, the thing that makes decisions. The environment is everything outside it. At each time step $t$, the environment is in some state $s_t$, a description of the current situation. The agent chooses an action $a_t$, the environment moves to a new state $s_{t+1}$, and it hands back a reward $r_{t+1}$, a single number that says how good that step was.

![A diagram with two boxes, agent on the left and environment on the right. A purple arrow labelled action a t goes over the top from the agent to the environment. Below, two arrows go back from the environment to the agent, a blue one labelled new state s t plus 1 and an orange one labelled reward r t plus 1](./figures/agent-loop.svg "The agent acts, and the environment answers with a new state and a reward. The loop repeats until the episode ends.")

The loop repeats. One run from a start until the end, for example one game from the first move to the last, is called an episode. The agent's goal isn't a large reward at one step but a large total over the whole episode, and that is what makes the problem hard. A move that costs a little now can lead to a big reward later.

## A toy world

The example for this note is a 5 by 5 grid. The agent starts in the bottom-left corner, marked S. In every state, it can take one of four actions, move up, right, down or left. A move into the edge leaves it where it is. The state is simply the cell it stands in, so there are 25 states.

![A 5 by 5 grid. The bottom-left cell is marked S. The top-right cell is shaded blue and marked plus 1. The cell below and to the left of it, in the second row and fourth column, is shaded orange and marked minus 1. A purple line runs from S straight up the left edge and then right along the top row to the plus 1 cell](./figures/grid-world.svg "The grid world. The goal (+1) is in the top-right corner and the pit (−1) diagonally below it. The purple line is one of the shortest routes, 8 steps long.")

The top-right cell is the goal, and reaching it gives a reward of +1. The cell diagonally below it is a pit, and stepping into it gives −1. Both end the episode. Every other step gives −0.01, a small cost for wasting time. An episode also stops after 50 steps, so an agent that wanders around forever still gets an end.

The shortest routes from S to the goal take 8 steps, 4 up and 4 right. Any order of the 8 moves works, as long as it doesn't pass through the pit, so there are many shortest routes and many slightly longer ones.

## Return and discount

The return is the total reward from a time step until the end of the episode. In practice, the rewards further in the future count a little less, each one multiplied by a discount factor $\gamma$ (gamma) between 0 and 1 for every step it lies ahead:

$$
G_t = r_{t+1} + \gamma r_{t+2} + \gamma^2 r_{t+3} + \dots = \sum_{k=0}^{T-t-1} \gamma^k \, r_{t+k+1}
$$

Here $T$ is the step at which the episode ends. With $\gamma = 1$, the return is just the sum of the rewards. With a smaller $\gamma$, a reward now is worth more than the same reward later, so the agent prefers to get it soon. Simply put, the discount turns "eventually" into "the sooner the better".

This note uses $\gamma = 0.95$. On a shortest route, the first 7 steps cost 0.01 each and the 8th reaches the goal, so the return from the start is

$$
G_0 = -0.01 \, (1 + 0.95 + \dots + 0.95^6) + 0.95^7 \cdot 1 = -0.060 + 0.698 = 0.638
$$

That is the best possible return in this world. Longer routes get less, and wandering until the 50-step limit gives −0.18.

## The policy

The agent's way of choosing actions is called its policy. Written $\pi(a \mid s)$, it is the probability of taking action $a$ in state $s$. A policy that gives probabilities, instead of always picking one action, is useful for learning, because it lets the agent try different things and find out which work.

The policy here is the simplest one possible. Each cell has 4 scores, one per action, and the [softmax](/posts/linear-models/) turns them into probabilities:

$$
\pi(a \mid s) = \frac{e^{z_{s,a}}}{\sum_{b} e^{z_{s,b}}}
$$

The scores $z_{s,a}$ are the parameters, 4 for each of the 23 cells where the agent can stand (the goal and the pit end the episode, so they need none), and together they are written $\theta$. At the start all scores are 0, so every action has probability 0.25 everywhere, and the agent walks at random.

A table of scores is the same as a network with one layer. Feed it the state as a one-hot vector, 25 numbers with a single 1 at the agent's cell, and a layer of 4 neurons without activation reads out that cell's 4 scores.

A table is enough for a grid with 25 cells, and it keeps the steps below easy to follow. Later in this note, a real network with hidden layers takes its place, and that is where the table's limits show.

The random policy does badly. Only about 11 % of its episodes reach the goal, and its average return is −0.28.

## Policy gradient

The aim is to change $\theta$ so that the expected return from the start, $J(\theta) = E[G_0]$, gets as large as possible. The [expected value](/posts/expectation-and-variance/) is taken over all the episodes the policy could produce, each weighted by its probability. If the gradient of $J$ were known, [gradient descent](/posts/gradient-descent/) could climb it, stepping along the gradient instead of against it.

The trouble is that the environment decides where a move leads and what reward it gives, and the agent can't take a derivative through the environment. What the agent can change, and differentiate, is the probability of each episode.

So the derivation goes through the probabilities. Write $J$ as a sum over all possible episodes $\tau$ (tau), each with probability $P(\tau)$ and return $G(\tau)$. Only $P(\tau)$ depends on $\theta$. The derivative of $\ln P$ is $\nabla P / P$, so $\nabla P = P \, \nabla \ln P$, and

$$
\nabla J = \sum_\tau \nabla P(\tau) \, G(\tau) = \sum_\tau P(\tau) \, \nabla \ln P(\tau) \, G(\tau) = E\big[\, G(\tau) \, \nabla \ln P(\tau) \,\big]
$$

The result is an expected value again, so it can be estimated by simply running episodes and averaging, as in [stochastic gradient descent](/posts/stochastic-gradient-descent/).

The probability of an episode is a product of the policy's choices and the environment's answers, where $p(s_{t+1} \mid s_t, a_t)$ is the probability that the environment moves to $s_{t+1}$:

$$
P(\tau) = \prod_t \pi(a_t \mid s_t) \, p(s_{t+1} \mid s_t, a_t)
$$

Its logarithm is a sum, and the environment's terms don't depend on $\theta$, so their gradient is zero. What is left is the sum of $\nabla \ln \pi(a_t \mid s_t)$ over the steps. An action can't change the rewards that came before it, so those rewards only add noise that cancels on average, and each action needs only the return that follows it, $G_t$. The policy gradient is

$$
\nabla J = E\Big[\, \sum_{t} G_t \, \nabla \ln \pi(a_t \mid s_t) \,\Big]
$$

Read it as a rule. $\nabla \ln \pi(a_t \mid s_t)$ is the direction in which the parameters should move to make action $a_t$ more likely in state $s_t$. The return $G_t$ says how far to move. A high return pushes the action up, and a negative return pushes it down.

For the softmax, this direction is easy. The derivative of $\ln \pi(a \mid s)$ with respect to the score $z_{s,b}$ is $1 - \pi(b \mid s)$ for the action that was taken, $b = a$, and $-\pi(b \mid s)$ for the others. It is the classifier's gradient for the [cross-entropy](/posts/entropy/) with the sign flipped, with the action the agent happened to take as the label, and scaled by the return.

Simply put, the agent treats its own actions as if they were the right answers, and learns from them more strongly the better things went. The algorithm is called REINFORCE:

1. Run one episode with the current policy and record the states, actions and rewards.
2. Compute the return $G_t$ for every step.
3. For every step, move the scores of $s_t$ by $\eta \, G_t \, \nabla \ln \pi(a_t \mid s_t)$, with a learning rate $\eta$.
4. Repeat with the new policy.

## REINFORCE on the grid

On the grid, the learning rate is $\eta = 0.5$, and each run has 500 episodes. The animation shows one run. In every cell, four arrows show the policy, with longer arrows for more likely actions, and the purple line is the episode that policy produced.

<figure>
<div class="linear-maps single"><rl-grid-plot label="Left, the 5 by 5 grid with the start S in the bottom-left corner, the goal plus 1 in the top-right corner and the pit minus 1 diagonally below it. In every other cell, four arrows show the probabilities of moving up, right, down and left, and a purple line shows one episode. Right, the return of every episode as faint dots and the average of the last 20 as a blue line, against the episode from 1 to 500, with the best possible return of 0.64 dashed. In episode 1 all arrows are equal, and the agent falls into the pit after 11 steps, return minus 0.68. Episodes 5 and 10 wander until the 50-step limit, return minus 0.18. Episode 75 reaches the goal in 10 steps, return 0.56. From about episode 150 on, the arrows along a route right, up, up, up, up, right, right, right are long, and most episodes reach the goal in 8 steps with return 0.64. The blue average rises from minus 0.29 at episode 20 to 0.52 at episode 100 and stays around 0.6 from episode 200 on."></rl-grid-plot></div>
<figcaption>One REINFORCE run. The arrows start equal everywhere, then grow along a route to the goal, and the return climbs towards the best possible value.</figcaption>
</figure>

In the first episode, the agent walks at random and falls into the pit after 11 steps. It reaches the goal for the first time in episode 11. Each success makes the actions on its way more likely, so the next episodes find the goal more often, which in turn makes those actions even more likely. By episode 150, the episodes mostly follow one route of 8 steps.

The route it settles on goes one step right, up to the top row and right along it, straight past the pit. That is fine here, because moves always go where the agent intends, so walking next to the pit costs nothing. The cells far from the route keep their short, equal arrows. The agent rarely visits them, so it never learns much about them, and it doesn't need to.

Over 20 runs with different random seeds, the average return rises from 0.05 in the first 50 episodes to 0.62 in the last 50, close to the best possible 0.638. It doesn't reach 0.638 exactly, because the policy still samples, and the occasional detour lowers the average.

## A baseline

The estimate of the gradient from one episode is very noisy. A lucky random walk to the goal pushes up every action it took, including the pointless ones. In a world where every return is positive, every action that was taken would be pushed up, and only the size of the push would tell good from bad.

What matters is whether an action did better or worse than usual. A baseline $b(s)$ is a value subtracted from the return, so the update becomes

$$
\theta \leftarrow \theta + \eta \sum_t \big(G_t - b(s_t)\big) \, \nabla \ln \pi(a_t \mid s_t)
$$

A good baseline is the average return from that state. Then an action is pushed up only if it led to a better return than the agent usually gets from there, and pushed down if it led to a worse one. Here each cell keeps its own baseline, a running average of the returns seen from it, updated by $b \leftarrow b + 0.1\,(G_t - b)$ after each step.

Subtracting the baseline doesn't change the expected gradient. On average, $\nabla \ln \pi$ is zero in every state, since the probabilities always add up to 1 and can't all grow at once, so subtracting any number that doesn't depend on the action subtracts zero on average. It only changes the noise.

On the grid, the noise drops a lot. For the policy of the animation's run after 100 episodes, the one-episode gradient estimate was computed for 2,000 episodes, without and with a baseline. Its average stays the same, but its [variance](/posts/expectation-and-variance/), summed over all scores, is about 10 times smaller with the baseline.

On a grid this small, the lower noise barely shows in the learning curves. With the baseline, the 20 runs average 0.61 in the last 50 episodes, about the same as without it, because the returns here have both signs and 500 episodes are plenty for 92 scores. In larger problems, where each gradient estimate has to cover far more parameters, the noise is the main obstacle, and a baseline is a standard part of policy gradient methods.

## Credit assignment

A reward often comes long after the action that earned it. In the grid, the +1 arrives at the last step, but the decision that made it possible may have been the first move up. Working out which earlier actions deserve the credit, or the blame, is called the credit assignment problem.

REINFORCE doesn't solve it directly. Within one episode, all actions share in the same outcome, discounted by how far they lie from it. In the first episode of the run, the agent fell into the pit after 11 steps, and the return from the first step was −0.68. All 11 actions were pushed down, though perhaps only the last one was a real mistake.

The answer is averaging over many episodes. A move that helps tends to appear in episodes with high returns, and a harmless move appears in good and bad episodes alike, so its pushes up and down cancel. This is also why the baseline helps. It removes the part of the return that every action would have got anyway, and leaves the part that depends on the action.

The discount factor helps a little too. With $\gamma = 0.95$, a reward 20 steps away counts only $0.95^{20} = 0.36$ times as much, so actions get more credit for what happens soon after them. It is only a rough rule, since a reward far away can still be the result of an early move.

## Exploration and exploitation

To find a good route, the agent has to try routes it doesn't know yet, which is called exploration. To collect high returns, it has to use what it already knows works, which is called exploitation. Every reinforcement learning agent has to balance the two, since time spent trying new things is time not spent on the best known option.

A softmax policy explores by itself as long as its probabilities are spread out. As learning goes on, they become sharper, and the agent explores less. This only works if the policy doesn't become sure too early. Once an action has a probability near 1, the agent never tries the others, so it never finds out that they might be better, and the gradient $1 - \pi(a \mid s)$ is almost zero, so it stops learning.

The learning rate decides how fast the policy becomes sure. With $\eta = 0.5$, 19 of the 20 runs end with a shortest route and the last with a 10-step one. With $\eta = 10$, 12 of the 20 runs end up never reaching the goal.

![Two 5 by 5 grids with the same goal and pit. Left, learning rate 0.5: the arrows along a route from S one step right, up to the top row and right along it are long, and a purple line follows that route to the goal. Elsewhere, the arrows are short and similar. Right, learning rate 10: in the start cell, one long arrow points down into the wall. A few other cells have one long arrow, and most cells have four short ones](./figures/stuck-policy.svg "The same seed with two learning rates. With 0.5, the policy finds a shortest route. With 10, a single episode made it certain that the best move at the start is down, into the wall, and it never got out.")

The run on the right shows the trap. Its first episode wandered until the 50-step limit, and that one large step made the move down at the start almost certain. Moving down into the wall leaves the agent where it is. The second episode still got away from the start, by chance, and fell into the pit, which made the move down even more certain. From the third episode on, every episode is 50 steps of bumping into the wall, with a return of −0.18. It never reached the goal in 500 episodes.

The fix is to keep exploring for longer, with a smaller learning rate, or by adding a reward for spread-out probabilities, a high [entropy](/posts/entropy/), so that the policy only becomes sure once it has seen enough. Simply put, an agent that stops trying new things too early is stuck with whatever it found first.

## From a table to a policy network

A table has one big weakness. It learns about each state separately, so what the agent learned in one cell says nothing about another. On a fixed 5 by 5 grid that doesn't matter, since random walking visits every cell many times. It matters as soon as there are too many states to visit them all.

A small change shows this. The goal now moves, and every episode places it, and the start, at random cells. The pit is gone. The state is now the agent's position plus the goal's position, $25 \times 24 = 600$ combinations, and five goal positions are never used in training, so the agent has to handle them the first time it meets them.

The table now needs 4 scores for each of the 600 states. The policy network instead reads 4 numbers, the agent's row and column and the goal's row and column, each scaled to between 0 and 1. It passes them through two hidden layers of 32 ReLU neurons, like the [multilayer perceptron](/posts/multilayer-perceptron/), and a softmax over the 4 moves. The REINFORCE step is the same, only the gradient of $\ln \pi(a_t \mid s_t)$ now comes from [backpropagation](/posts/backpropagation/) through the network, and [Adam](/posts/momentum-and-adam/) takes the steps.

Both were trained for 4,000 episodes, and then each followed its most likely move from every start cell. On the training goals, both nearly always reach the goal. On the five goals never seen in training, the network reaches the goal from every cell by a shortest route, and the table from only 9 % of them.

![Two 5 by 5 grids with the goal, marked plus 1, in the centre cell, a goal position never used in training. Left, the table: every other cell shows four short, faint arrows of equal length, one in each direction, since all four moves are equally likely. Right, the policy network: every other cell shows one bold arrow, and all of them point along a shortest route towards the centre, down in the top rows, up in the bottom rows, and right or left in the middle row](./figures/moving-goal.svg "The most likely move in every cell for a goal in the centre, which neither policy saw during training. The table has nothing learned for this goal, while the network points every cell towards it.")

The table has no scores at all for the unseen goals, so all four moves stay at 0.25. The network never stored anything about these goals either, but it didn't learn a list of states. It learned a function of the 4 numbers, roughly "move so that the difference between the positions shrinks", and that works for any goal.

Simply put, a table memorizes, and a network [generalizes](/posts/overfitting-and-generalization/). States that look alike get similar actions, including states the agent has never been in.

## Deep reinforcement learning

Real problems have far more states than a grid. A board game has more positions than could ever be listed, a game screen is thousands of pixels, and a robot's state is a set of continuous joint angles and camera images. No table can hold them, and the agent sees almost every state only once. The network is what makes reinforcement learning work there at all.

The network fits the input, as in supervised learning. A [CNN](/posts/convolutional-neural-networks/) reads a game screen or a board, an MLP reads a list of measurements, and a transformer reads text. Many methods also train a second network, a value network, that predicts the return from a state and use it as the [baseline](#a-baseline), a learned version of the running average from earlier.

The best-known results all rely on a deep network. Between 2013 and 2015, a single network architecture learned to play dozens of different video games from the screen pixels and the score alone, often better than human players. It didn't use a policy network but learned the expected return of each action and picked the best one, a different family of methods built on the same idea of learning from rewards. In 2016, a system with a policy network and a value network, combined with a search over possible moves, beat one of the world's best players at Go, a game with far too many positions for any table.

## Language models are policies too

A [large language model](/posts/large-language-models/) fits this picture. Its state is the text so far, its actions are the tokens it can choose next, and its next-token distribution, a softmax over the vocabulary, is a policy. Generating an answer is an episode, one token at a time.

A reward doesn't have to score every token. It can score the whole answer at the end, for example whether a solution to a maths problem is correct, and the policy gradient pushes up all the tokens of the answers that scored well. Credit assignment, exploration and baselines then work exactly as on the grid, only with a vocabulary instead of four moves and a transformer with billions of weights as the policy network.

The reward can also come from people. Annotators compare two answers to the same prompt, a second network, the reward model, learns to predict which one they prefer, and its score becomes the reward. This is the step that turns a [base model](/posts/large-language-models/#a-base-model-continues-text), which only continues text, into an assistant that answers, and [instruction tuning](/posts/instruction-tuning/) goes through it step by step.

## Summary

In reinforcement learning, an agent acts in an environment, observes states and collects rewards, and learns to get a large return, the discounted sum of rewards until the end of the episode. Its policy gives the probability of each action in each state, through a softmax over scores from a table or a network. REINFORCE estimates the gradient of the expected return by running episodes and moving each action's log-probability in proportion to the return that followed it. A baseline subtracts the usual return from a state, which leaves the expected gradient unchanged but makes the estimate far less noisy. On a 5 by 5 grid, REINFORCE learns a near-best route in a few hundred episodes. Rewards that arrive late make credit assignment hard, and a policy that becomes sure too early stops exploring and can get stuck. A table learns each state separately, while a policy network generalizes. With a moving goal, the network finds a shortest route even to goals it never saw in training. With a network as the policy, this is deep reinforcement learning, which handles game screens, board games and text. A language model is a policy too, with tokens as actions, and a reward can score its whole answer.
