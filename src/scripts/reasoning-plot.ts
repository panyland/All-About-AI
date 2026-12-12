// <reasoning-plot>: why writing out the steps helps, for the reasoning models post.
//
// The question is "what is 23 × 17 + 5 ?". The numbers are made up by hand, nothing is trained.
//   First the model answers at once: the answer has to come out of one pass through the network, with both
//   operations done inside it, and the guess, 401, is wrong.
//   Then the model writes four small steps, 23 × 10 = 230, 23 × 7 = 161, 230 + 161 = 391 and 391 + 5 = 396. Each
//   step is one operation on numbers that already stand in the text, in the question or in an earlier step, and
//   arrows show where each number is read from. The answer, 396, is read from the last step.
// A counter shows the tokens written so far: 2 for the direct answer, 26 with the steps, one pass for each.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the finished steps.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';

const W = 640;
const H = 312;
const BLUE = '#0072b2';
const ORANGE = '#d55e00';
const HL = '#f8dc7a';
const COL = [236, 278, 320, 362, 410]; // x of the five token columns
const QY = 47;
const rowY = (i: number) => 110 + 36 * i;
const AY = 272;
const LANE = 386; // the gap between the '=' column and the results, where arrows run down
const PANEL = 548;

type Ref = 'q0' | 'q2' | 'q4' | `r${number}`;
interface Step {
  a: string;
  op: string;
  b: string;
  res: string;
  from: [Ref, Ref]; // where a and b are read from
}
const STEPS: Step[] = [
  { a: '23', op: '×', b: '10', res: '230', from: ['q0', 'q2'] },
  { a: '23', op: '×', b: '7', res: '161', from: ['q0', 'q2'] },
  { a: '230', op: '+', b: '161', res: '391', from: ['r0', 'r1'] },
  { a: '391', op: '+', b: '5', res: '396', from: ['r2', 'q4'] },
];
const QUESTION = ['23', '×', '17', '+', '5'];
const DIRECT = '401';
const ANSWER = '396';
const PER_STEP = 6; // a, op, b, =, result and a full stop
const pos = (r: Ref): [number, number] => (r[0] === 'q' ? [COL[+r[1]], QY] : [COL[4], rowY(+r.slice(1))]);

// timeline (ms): the question, the direct answer, four steps, the answer
const STAGES = [2500, 5500, 4500, 4500, 4500, 4500, 5500];
const LOOP = STAGES.reduce((s, v) => s + v, 0);
const SPLIT = 0.4; // part of a step before its result appears

function stateAt(t: number) {
  let stage = 0;
  let rest = t;
  while (stage < STAGES.length - 1 && rest >= STAGES[stage]) rest -= STAGES[stage++];
  return { stage, u: Math.min(1, rest / STAGES[stage]) };
}

interface Chip {
  rect: SVGRectElement;
  text: SVGTextElement;
}

class ReasoningPlot extends HTMLElement {
  private q: Chip[] = [];
  private rows: Chip[][] = [];
  private rowLabels: SVGTextElement[] = [];
  private stepArrows: SVGPathElement[][] = [];
  private directArrows: SVGPathElement[] = [];
  private answerArrow!: SVGPathElement;
  private ans!: Chip;
  private verdict!: SVGTextElement;
  private noSteps!: SVGTextElement;
  private count!: SVGTextElement;
  private readout!: HTMLDivElement;
  private last = '';

  connectedCallback() {
    if (this.dataset.ready) return;
    this.dataset.ready = '1';
    const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H });
    svg.setAttribute('role', 'img');
    const label = this.getAttribute('label');
    if (label) svg.setAttribute('aria-label', label);
    Object.assign(svg.style, { maxWidth: `${W}px`, width: '100%', height: 'auto' });
    const defs = el('defs');
    const m = el('marker', { id: 'rsn-a', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
    m.append(el('path', { d: 'M0 0 L10 5 L0 10 z', fill: BLUE }));
    defs.append(m);
    svg.append(defs);

    const arrows = el('g');
    const chips = el('g');
    svg.append(arrows, chips);
    const text = (parent: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) => {
      const t = el('text', { x, y, fill: MUTED, 'font-size': 12, 'text-anchor': 'middle', ...attrs });
      t.textContent = s;
      parent.append(t);
      return t;
    };
    const chip = (x: number, y: number, s: string, w = 34): Chip => {
      const rect = el('rect', { x: x - w / 2, y: y - 16, width: w, height: 22, rx: 5, fill: '#fff' });
      chips.append(rect);
      return { rect, text: text(chips, x, y, s, { fill: INK, 'font-size': 14 }) };
    };
    // an arrow along the points, drawn under the tokens
    const arrow = (pts: number[][]) => {
      const a = el('path', { d: `M${pts.map((q) => q.join(' ')).join(' L')}`, fill: 'none', stroke: BLUE, 'stroke-width': 1.6, 'stroke-opacity': 0.75, 'stroke-linejoin': 'round', 'marker-end': 'url(#rsn-a)', visibility: 'hidden' });
      arrows.append(a);
      return a;
    };
    // from where a number stands to where a step uses it, running between the columns and between the rows
    const read = (r: Ref, xd: number, yd: number, lane: number) => {
      const [xs, ys] = pos(r);
      const yl = yd - 27 + lane;
      if (r[0] === 'q') {
        const gx = r === 'q4' ? LANE : xs + 21;
        return arrow([[xs, ys + 7], [xs, ys + 18], [gx, ys + 18], [gx, yl], [xd, yl], [xd, yd - 17]]);
      }
      if (yl <= ys + 12) return arrow([[xs, ys + 7], [xs, yl], [xd, yl], [xd, yd - 17]]);
      return arrow([[xs, ys + 7], [xs, ys + 11], [LANE, ys + 11], [LANE, yl], [xd, yl], [xd, yd - 17]]);
    };

    // the question
    text(svg, 24, 16, 'the question', { 'text-anchor': 'start', fill: BLUE });
    svg.insertBefore(el('rect', { x: 140, y: QY - 21, width: 326, height: 32, rx: 6, fill: '#fff', stroke: BLUE, 'stroke-width': 1.5 }), arrows);
    text(chips, 208, QY, 'what is', { fill: INK, 'font-size': 14, 'text-anchor': 'end' });
    text(chips, 446, QY, '?', { fill: INK, 'font-size': 14 });
    QUESTION.forEach((s, k) => this.q.push(chip(COL[k], QY, s, k % 2 ? 18 : 34)));

    // the steps
    text(svg, 24, 84, 'what the model writes', { 'text-anchor': 'start' });
    this.noSteps = text(svg, 196, rowY(1) + 18, 'no steps written', { 'text-anchor': 'end' });
    STEPS.forEach((s, i) => {
      const y = rowY(i);
      this.rowLabels.push(text(svg, 196, y, `step ${i + 1}`, { 'text-anchor': 'end' }));
      this.stepArrows.push([read(s.from[0], COL[0], y, 0), read(s.from[1], COL[2], y, 3)]);
      this.rows.push([chip(COL[0], y, s.a), chip(COL[1], y, s.op, 18), chip(COL[2], y, s.b), chip(COL[3], y, '=', 18), chip(COL[4], y, s.res)]);
    });

    // the answer
    text(svg, COL[4] - 44, AY, 'answer', { 'text-anchor': 'end', fill: INK, 'font-size': 13 });
    const top = AY - 24;
    this.directArrows.push(
      arrow([[COL[0], QY + 7], [COL[0], QY + 18], [COL[0] + 21, QY + 18], [COL[0] + 21, top - 12], [390, top - 12], [390, top]]),
      arrow([[COL[2], QY + 7], [COL[2], QY + 18], [COL[2] + 21, QY + 18], [COL[2] + 21, top - 20], [408, top - 20], [408, top]]),
      arrow([[COL[4], QY + 7], [COL[4], QY + 18], [426, QY + 18], [426, top]]),
    );
    this.answerArrow = arrow([[COL[4], rowY(3) + 7], [COL[4], top]]);
    const box = el('rect', { x: COL[4] - 32, y: AY - 22, width: 64, height: 34, rx: 6, fill: '#fff', stroke: INK, 'stroke-width': 2 });
    chips.append(box);
    this.ans = { rect: box, text: text(chips, COL[4], AY, '', { fill: INK, 'font-size': 14.5, 'font-weight': 700 }) };
    this.verdict = text(svg, COL[4] + 42, AY, '', { 'text-anchor': 'start', 'font-size': 12.5 });

    // the counter
    text(svg, PANEL, 128, 'tokens written');
    this.count = text(svg, PANEL, 166, '0', { fill: INK, 'font-size': 30 });
    text(svg, PANEL, 190, 'one pass through');
    text(svg, PANEL, 205, 'the network for each');

    this.readout = document.createElement('div');
    this.readout.className = 'cp-readout';
    this.append(this.readout, svg);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.draw(LOOP - 1);
      return;
    }
    this.draw(0);
    animateWhileVisible(this, (elapsed) => this.draw(elapsed % LOOP));
  }

  private draw(t: number) {
    const { stage, u } = stateAt(t);
    const done = u >= SPLIT;
    const key = `${stage}|${done}`;
    if (key === this.last) return;
    this.last = key;
    const direct = stage === 1;
    const current = stage >= 2 && stage <= 5 ? stage - 2 : -1; // the step being written
    const answered = stage === 6;
    const lit = new Set<string>(); // tokens that are being read
    if (direct) ['q0', 'q2', 'q4'].forEach((r) => lit.add(r));
    if (current >= 0) STEPS[current].from.forEach((r) => lit.add(r));
    if (answered) lit.add('r3');

    this.q.forEach((c, k) => c.rect.setAttribute('fill', lit.has(`q${k}`) ? HL : '#fff'));
    this.noSteps.setAttribute('visibility', direct ? 'visible' : 'hidden');
    STEPS.forEach((_, i) => {
      const written = stage >= 2 && (i < current || answered);
      const writing = i === current;
      this.rowLabels[i].setAttribute('visibility', written || writing ? 'visible' : 'hidden');
      this.rowLabels[i].setAttribute('fill', writing ? INK : MUTED);
      this.rows[i].forEach((c, k) => {
        const show = written || (writing && (k < 4 || done));
        c.rect.setAttribute('visibility', show ? 'visible' : 'hidden');
        c.text.setAttribute('visibility', show ? 'visible' : 'hidden');
        const fresh = writing && k === 4; // the result that was just written
        c.rect.setAttribute('fill', (k === 4 && lit.has(`r${i}`)) || fresh ? HL : '#fff');
        c.text.setAttribute('font-weight', fresh ? '700' : '400');
      });
      this.stepArrows[i].forEach((a) => a.setAttribute('visibility', writing ? 'visible' : 'hidden'));
    });
    this.directArrows.forEach((a) => a.setAttribute('visibility', direct ? 'visible' : 'hidden'));
    this.answerArrow.setAttribute('visibility', answered ? 'visible' : 'hidden');
    const shown = (direct || answered) && (done || answered);
    this.ans.text.textContent = shown ? (direct ? DIRECT : ANSWER) : '?';
    this.ans.rect.setAttribute('fill', !shown ? '#fff' : direct ? '#f8dfcd' : '#d5e8f3');
    this.ans.rect.setAttribute('stroke', !shown ? INK : direct ? ORANGE : BLUE);
    this.verdict.textContent = !shown ? '' : direct ? `wrong, it is ${ANSWER}` : 'right';
    this.verdict.setAttribute('fill', direct ? ORANGE : BLUE);

    const total = STEPS.length * PER_STEP + 2;
    const written = stage === 0 ? 0 : direct ? (done ? 2 : 0) : answered ? total : current * PER_STEP + (done ? PER_STEP : 4);
    this.count.textContent = String(written);
    const s = current >= 0 ? STEPS[current] : STEPS[0];
    this.readout.textContent =
      stage === 0
        ? 'a question that takes more than one operation'
        : direct
          ? 'answering at once: everything has to happen inside one pass, and the guess is wrong'
          : answered
            ? 'the answer is read from the last step'
            : `step ${current + 1}: ${s.a} ${s.op} ${s.b} is one small operation on numbers that are already in the text`;
  }
}

customElements.define('reasoning-plot', ReasoningPlot);
