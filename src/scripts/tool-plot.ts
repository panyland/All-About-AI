// <tool-plot>: one tool call from start to finish, for the tool use post.
//
// Three boxes in a row: the language model, the application and a calculator. Below them, the context as a list of
// lines that grows. The example is made up by hand.
//   0. The context holds the description of the calculator tool and the question "what is 4817 × 392 ?".
//   1. The application gives the context to the model, and the model writes a tool call, calculator ( 4817 × 392 ).
//   2. The application runs the calculator with 4817 × 392 and gets 1888264 back.
//   3. The application adds the result to the context.
//   4. The application runs the model again, and the model writes the answer, "4817 × 392 is 1888264 .".
//   5. The person is shown only the question and the answer; the other lines stay hidden.
// Each line of the context says who wrote it.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the finished exchange.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';

const W = 640;
const H = 270;
const BLUE = '#0072b2';
const ORANGE = '#d55e00';
const PURPLE = '#a0478f';
const HL = '#fdf3cf';
const BOX_Y = 26;
const BOX_H = 44;
const BOXES = [
  { x: 16, name: 'language model', fill: '#d9dce1' },
  { x: 255, name: 'application', fill: '#fff' },
  { x: 494, name: 'calculator', fill: '#fff' },
];
const BOX_W = 130;
const LINE_Y = (i: number) => 132 + i * 30;

// the lines of the context: text, who wrote it, its colour and the stage at which it appears
const LINES: [string, string, string, number][] = [
  ['<user> what is 4817 × 392 ?', 'the person', BLUE, 0],
  ['<assistant> <tool_call> calculator ( 4817 × 392 ) <end>', 'the model', ORANGE, 1],
  ['<tool_result> 1888264', 'the application', PURPLE, 3],
  ['<assistant> 4817 × 392 is 1888264 . <end>', 'the model', ORANGE, 4],
];
// the messages between the boxes: gap (0 model–application, 1 application–calculator), direction, text, stage
const MESSAGES: [number, 1 | -1, string, number][] = [
  [0, -1, 'the context', 1],
  [0, 1, 'a tool call', 1],
  [1, 1, '4817 × 392', 2],
  [1, -1, '1888264', 2],
  [0, -1, 'the context', 4],
  [0, 1, 'the answer', 4],
];
const ACTIVE = [1, 0, 2, 1, 0, 1]; // the box that is at work in each stage
const STAGES = [3500, 5000, 4500, 4000, 5000, 4500];
const LOOP = STAGES.reduce((s, v) => s + v, 0);
const READOUT = [
  'the context at the start: the description of the tool, and the question',
  'the model reads the context and writes a tool call instead of an answer',
  'the application runs the calculator with what the model wrote',
  'the application puts the result into the context',
  'the model is run again, reads the result and writes the answer',
  'the person is shown only the question and the answer',
];

function stageAt(t: number) {
  let stage = 0;
  let rest = t;
  while (stage < STAGES.length - 1 && rest >= STAGES[stage]) rest -= STAGES[stage++];
  return stage;
}

class ToolPlot extends HTMLElement {
  private boxes: SVGRectElement[] = [];
  private messages: SVGGElement[] = [];
  private lines: SVGGElement[] = [];
  private backs: SVGRectElement[] = [];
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
    const defs = el('defs');
    const m = el('marker', { id: 'tool-a', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
    m.append(el('path', { d: 'M0 0 L10 5 L0 10 z', fill: INK }));
    defs.append(m);
    svg.append(defs);
    const text = (parent: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) => {
      const t = el('text', { x, y, fill: MUTED, 'font-size': 12, 'text-anchor': 'middle', ...attrs });
      t.textContent = s;
      parent.append(t);
      return t;
    };

    // the three parts
    for (const b of BOXES) {
      const r = el('rect', { x: b.x, y: BOX_Y, width: BOX_W, height: BOX_H, rx: 6, fill: b.fill, stroke: INK, 'stroke-width': 1.5 });
      svg.append(r);
      this.boxes.push(r);
      text(svg, b.x + BOX_W / 2, BOX_Y + BOX_H / 2 + 4.5, b.name, { fill: INK, 'font-size': 13.5 });
    }
    // the messages between them: what is sent above the middle of the boxes, what comes back below it
    MESSAGES.forEach(([gap, dir, s], k) => {
      const sent = k % 2 === 0;
      const g = el('g') as SVGGElement;
      const x1 = BOXES[gap].x + BOX_W + 6;
      const x2 = BOXES[gap + 1].x - 6;
      const y = BOX_Y + BOX_H / 2 + (sent ? -9 : 11);
      g.append(el('line', { x1: dir === 1 ? x1 : x2, x2: dir === 1 ? x2 : x1, y1: y, y2: y, stroke: INK, 'stroke-width': 1.4, 'marker-end': 'url(#tool-a)' }));
      text(g, (x1 + x2) / 2, sent ? y - 6 : y + 15, s, { fill: INK, 'font-size': 12 });
      svg.append(g);
      this.messages.push(g);
    });

    // the context
    text(svg, 16, LINE_Y(0) - 12, 'the context', { 'text-anchor': 'start', fill: INK, 'font-size': 12.5 });
    text(svg, W - 16, LINE_Y(0) - 12, 'written by', { 'text-anchor': 'end' });
    LINES.forEach(([s, who, color], i) => {
      const g = el('g') as SVGGElement;
      const y = LINE_Y(i);
      const back = el('rect', { x: 16, y, width: W - 32, height: 24, rx: 4, fill: '#fff', stroke: color, 'stroke-width': 1.3 });
      g.append(back);
      this.backs.push(back);
      text(g, 26, y + 16, s, { 'text-anchor': 'start', fill: INK, 'font-size': 11.5, 'font-family': 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' });
      text(g, W - 26, y + 16, who, { 'text-anchor': 'end', fill: color, 'font-size': 11.5 });
      svg.append(g);
      this.lines.push(g);
    });

    this.readout = document.createElement('div');
    this.readout.className = 'cp-readout';
    this.append(this.readout, svg);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.draw(4);
      return;
    }
    this.draw(0);
    animateWhileVisible(this, (elapsed) => this.draw(stageAt(elapsed % LOOP)));
  }

  private draw(stage: number) {
    if (stage === this.last) return;
    this.last = stage;
    this.boxes.forEach((b, k) => b.setAttribute('stroke-width', k === ACTIVE[stage] ? '3.2' : '1.5'));
    this.messages.forEach((g, k) => g.setAttribute('visibility', MESSAGES[k][3] === stage ? 'visible' : 'hidden'));
    this.lines.forEach((g, i) => {
      const from = LINES[i][3];
      g.setAttribute('visibility', stage >= from ? 'visible' : 'hidden');
      // at the end, the lines the person never sees are faded
      g.setAttribute('opacity', stage === 5 && i !== 0 && i !== 3 ? '0.3' : '1');
      this.backs[i].setAttribute('fill', stage === from && stage > 0 && stage < 5 ? HL : '#fff');
    });
    this.readout.textContent = READOUT[stage];
  }
}

customElements.define('tool-plot', ToolPlot);
