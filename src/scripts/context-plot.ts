// <context-plot>: an agent's context filling up, being compacted, and a note surviving into a new conversation, for
// the memory and context post.
//
// A horizontal bar stands for a context window of 1,000 tokens. All token counts are made up.
//   1. The context starts with the system prompt and tool descriptions (150 tokens) and the task (20).
//   2. Eight steps of the agent, each a tool call with its result, add 90, 110, 80, 120, 100, 90, 110 and 70 tokens,
//      and the context reaches 940 of 1,000.
//   3. Compaction: the model writes a summary of 80 tokens. The new context is the system prompt and tools, the
//      summary and the last two steps, 410 tokens.
//   4. Three more steps add 100, 90 and 120 tokens, to 720.
//   5. The agent writes a note into a notes file, which lies outside the context.
//   6. A new conversation starts: the context holds only the system prompt and tools, the notes (40 tokens), loaded
//      by the harness, and a new task (20). Everything else from the first conversation is gone.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the new conversation.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';

const W = 640;
const H = 250;
const ORANGE = '#d55e00';
const PURPLE = '#a0478f';
const X0 = 16;
const BAR_W = 608;
const BAR_Y = 44;
const BAR_H = 40;
const WINDOW = 1000;

type Kind = 'system' | 'task' | 'step' | 'summary' | 'notes';
const FILL: Record<Kind, string> = { system: '#c9cdd3', task: '#9cc8e3', step: '#f2b48a', summary: '#f4c430', notes: '#d3a6cb' };
const NAME: Record<Kind, string> = { system: 'system prompt and tools', task: 'the task', step: 'a step: call and result', summary: 'summary', notes: 'notes' };
interface Seg {
  kind: Kind;
  size: number;
  label?: string;
}
const STEPS = [90, 110, 80, 120, 100, 90, 110, 70];
const MORE = [100, 90, 120];
const SYSTEM: Seg = { kind: 'system', size: 150 };
const TASK: Seg = { kind: 'task', size: 20 };
const step = (size: number, n: number): Seg => ({ kind: 'step', size, label: String(n) });

// one entry per phase: how long it lasts, what is in the context, the readout, and whether the note is written
interface Phase {
  ms: number;
  segs: Seg[];
  text: string;
  note: boolean;
  second: boolean;
}
const PHASES: Phase[] = [];
const first = (n: number) => STEPS.slice(0, n).map((s, i) => step(s, i + 1));
PHASES.push({ ms: 3200, segs: [SYSTEM, TASK], text: 'the context at the start of a task', note: false, second: false });
for (let n = 1; n <= STEPS.length; n++) {
  PHASES.push({ ms: 1100, segs: [SYSTEM, TASK, ...first(n)], text: `step ${n}: the call and its result are added to the context`, note: false, second: false });
}
PHASES[PHASES.length - 1].ms = 3800;
PHASES[PHASES.length - 1].text = 'after eight steps the window is nearly full';
const kept = [step(STEPS[6], 7), step(STEPS[7], 8)];
const compacted: Seg[] = [SYSTEM, { kind: 'summary', size: 80 }, ...kept];
PHASES.push({ ms: 5500, segs: compacted, text: 'compaction: the model writes a summary, and it replaces the task and the first six steps', note: false, second: false });
for (let n = 1; n <= MORE.length; n++) {
  PHASES.push({ ms: 1300, segs: [...compacted, ...MORE.slice(0, n).map((s, i) => step(s, 9 + i))], text: `step ${8 + n}: the work goes on in the freed room`, note: false, second: false });
}
const last = PHASES[PHASES.length - 1].segs;
PHASES.push({ ms: 5000, segs: last, text: 'the agent writes a note into a file, outside the context', note: true, second: false });
PHASES.push({ ms: 6500, segs: [SYSTEM, { kind: 'notes', size: 40 }, TASK], text: 'a new conversation: the context is empty again, except for the notes the harness loads', note: true, second: true });
const LOOP = PHASES.reduce((s, p) => s + p.ms, 0);

function phaseAt(t: number) {
  let i = 0;
  let rest = t;
  while (i < PHASES.length - 1 && rest >= PHASES[i].ms) rest -= PHASES[i++].ms;
  return i;
}

class ContextPlot extends HTMLElement {
  private bar!: SVGGElement;
  private count!: SVGTextElement;
  private title!: SVGTextElement;
  private note!: SVGTextElement;
  private noteBox!: SVGRectElement;
  private readout!: HTMLDivElement;
  private last = -1;

  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H });
    svg.setAttribute('role', 'img');
    const label = this.getAttribute('label');
    if (label) svg.setAttribute('aria-label', label);
    Object.assign(svg.style, { maxWidth: `${W}px`, width: '100%', height: 'auto' });
    const text = (parent: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) => {
      const t = el('text', { x, y, fill: MUTED, 'font-size': 12, 'text-anchor': 'middle', ...attrs });
      t.textContent = s;
      parent.append(t);
      return t;
    };

    // the window and what is in it
    this.title = text(svg, X0, 30, '', { 'text-anchor': 'start', fill: INK, 'font-size': 12.5 });
    this.count = text(svg, X0 + BAR_W, 30, '', { 'text-anchor': 'end', fill: INK, 'font-size': 12.5 });
    svg.append(el('rect', { x: X0, y: BAR_Y, width: BAR_W, height: BAR_H, fill: '#fff', stroke: INK, 'stroke-width': 1.5 }));
    this.bar = el('g') as SVGGElement;
    svg.append(this.bar);
    text(svg, X0 + BAR_W, BAR_Y + BAR_H + 15, 'the window ends here, at 1,000 tokens', { 'text-anchor': 'end', 'font-size': 11 });
    // legend
    const legendX = [X0, 186, 272, 436, 528];
    (['system', 'task', 'step', 'summary', 'notes'] as Kind[]).forEach((k, n) => {
      svg.append(el('rect', { x: legendX[n], y: 118, width: 12, height: 12, fill: FILL[k], stroke: INK, 'stroke-width': 0.8 }));
      text(svg, legendX[n] + 17, 128.5, NAME[k], { 'text-anchor': 'start', 'font-size': 11 });
    });

    // the notes file, outside the context
    text(svg, X0, 170, 'outside the context: a notes file on disk', { 'text-anchor': 'start', fill: PURPLE, 'font-size': 12.5 });
    this.noteBox = el('rect', { x: X0, y: 180, width: BAR_W, height: 44, rx: 5, fill: '#fff', stroke: PURPLE, 'stroke-width': 1.4 });
    svg.append(this.noteBox);
    this.note = text(svg, X0 + 12, 207, '', { 'text-anchor': 'start', fill: INK, 'font-size': 11.5, 'font-family': 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' });

    this.readout = document.createElement('div');
    this.readout.className = 'cp-readout';
    this.append(this.readout, svg);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.draw(PHASES.length - 1);
      return;
    }
    this.draw(0);
    animateWhileVisible(this, (elapsed) => this.draw(phaseAt(elapsed % LOOP)));
  }

  private draw(i: number) {
    if (i === this.last) return;
    this.last = i;
    const p = PHASES[i];
    this.bar.replaceChildren();
    let used = 0;
    for (const s of p.segs) {
      const x = X0 + (used / WINDOW) * BAR_W;
      const w = (s.size / WINDOW) * BAR_W;
      this.bar.append(el('rect', { x: x.toFixed(1), y: BAR_Y, width: w.toFixed(1), height: BAR_H, fill: FILL[s.kind], stroke: INK, 'stroke-width': 1 }));
      const name = s.label ?? (s.kind === 'system' ? 'system, tools' : s.kind === 'summary' ? 'summary' : '');
      if (name) {
        const t = el('text', { x: (x + w / 2).toFixed(1), y: BAR_Y + BAR_H / 2 + 4, fill: INK, 'font-size': s.kind === 'summary' ? 9.5 : 11, 'text-anchor': 'middle' });
        t.textContent = name;
        this.bar.append(t);
      }
      used += s.size;
    }
    const full = used > 900;
    this.title.textContent = p.second ? 'the context, in a new conversation' : 'the context';
    this.count.textContent = `${used} of 1,000 tokens`;
    this.count.setAttribute('fill', full ? ORANGE : INK);
    this.count.setAttribute('font-weight', full ? '700' : '400');
    this.note.textContent = p.note ? 'mean and median are in stats.py . run the tests after every edit .' : '';
    this.noteBox.setAttribute('fill', p.note && !p.second && i === PHASES.length - 2 ? '#f6e9f3' : '#fff');
    this.readout.textContent = p.text;
  }
}

customElements.define('context-plot', ContextPlot);
