// <agent-plot>: one run of a coding agent, step by step, for the AI agents post.
//
// Three boxes in a row: the language model, the harness and the project (its files and tests). Below them, the task
// and a list of steps that grows. The example is made up by hand: a function mean in stats.py divides by
// len(xs) - 1, so its test fails, and the person asks the agent to fix it.
// Each step has two halves. First the harness gives the context to the model and the model writes a tool call
// (left column). Then the harness runs the tool on the project and the result is added to the context (right column).
//   1. run_tests ( )                         -> test_mean failed: got 6.0, expected 4
//   2. read_file ( mean.py )                 -> error: no file mean.py
//   3. list_files ( )                        -> stats.py, test_stats.py
//   4. read_file ( stats.py )                -> return sum(xs) / (len(xs) - 1)
//   5. edit_file ( stats.py , ... )          -> ok
//   6. run_tests ( )                         -> 1 test passed
//   7. a turn without a tool call: the answer, and the loop ends.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the finished run.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';

const W = 640;
const H = 372;
const BLUE = '#0072b2';
const ORANGE = '#d55e00';
const PURPLE = '#a0478f';
const HL = '#fdf3cf';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const BOX_Y = 22;
const BOX_H = 44;
const BOX_W = 130;
const BOXES = [
  { x: 16, name: 'language model', fill: '#d9dce1' },
  { x: 255, name: 'harness', fill: '#fff' },
  { x: 494, name: 'project', fill: '#fff' },
];
const TASK_Y = 92;
const ROW_Y = (i: number) => 148 + i * 28;
const CALL_X = 40;
const CALL_W = 314;
const RES_X = 362;
const RES_W = 262;

const TASK = 'the test for mean fails . fix it .';
// tool call, short name of the tool, result, is the result an error
const STEPS: [string, string, string, boolean][] = [
  ['run_tests ( )', 'run_tests', 'test_mean failed: got 6.0, expected 4', false],
  ['read_file ( mean.py )', 'read_file', 'error: no file mean.py', true],
  ['list_files ( )', 'list_files', 'stats.py, test_stats.py', false],
  ['read_file ( stats.py )', 'read_file', 'return sum(xs) / (len(xs) - 1)', false],
  ['edit_file ( stats.py , len(xs) - 1 , len(xs) )', 'edit_file', 'ok', false],
  ['run_tests ( )', 'run_tests', '1 test passed', false],
];
const ANSWER = 'mean divided by len(xs) - 1 . it now divides by len(xs) , and the test passes .';
const CALL_NOTE = [
  'it starts by running the tests',
  'it guesses the name of the file',
  'it has read the error, and lists the files instead',
  'it reads the right file',
  'it thinks, finds the − 1 and writes an edit',
  'it runs the tests again, to check its own work',
];
const RESULT_NOTE = [
  'the harness runs them, and the output goes into the context',
  'the guess was wrong, and the error goes into the context like any result',
  'the harness lists the two files',
  'the function is now in the context',
  'the harness changes the file',
  'the test passes',
];

const T_TASK = 3200;
const T_CALL = 2600;
const T_RESULT = 3000;
const T_END = 7000;
const N = STEPS.length;
const LOOP = T_TASK + N * (T_CALL + T_RESULT) + T_END;

/** phase 0: the task. 1..2N: step k's call (odd) and result (even). 2N + 1: the answer. */
function phaseAt(t: number) {
  if (t < T_TASK) return 0;
  const rest = t - T_TASK;
  const k = Math.floor(rest / (T_CALL + T_RESULT));
  if (k >= N) return 2 * N + 1;
  return 2 * k + (rest - k * (T_CALL + T_RESULT) < T_CALL ? 1 : 2);
}

class AgentPlot extends HTMLElement {
  private boxes: SVGRectElement[] = [];
  private toModel!: SVGGElement;
  private fromModel!: SVGGElement;
  private fromModelText!: SVGTextElement;
  private toProject!: SVGGElement;
  private toProjectText!: SVGTextElement;
  private fromProject!: SVGGElement;
  private calls: SVGGElement[] = [];
  private callBacks: SVGRectElement[] = [];
  private results: SVGGElement[] = [];
  private resultBacks: SVGRectElement[] = [];
  private answer!: SVGGElement;
  private count!: SVGTextElement;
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
    const m = el('marker', { id: 'agent-a', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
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
    text(svg, BOXES[2].x + BOX_W / 2, BOX_Y + BOX_H + 14, 'its files and tests', { 'font-size': 11 });
    // a message between two boxes: what is sent above the middle of the boxes, what comes back below it
    const message = (gap: number, dir: 1 | -1, sent: boolean, s: string): [SVGGElement, SVGTextElement] => {
      const g = el('g') as SVGGElement;
      const x1 = BOXES[gap].x + BOX_W + 6;
      const x2 = BOXES[gap + 1].x - 6;
      const y = BOX_Y + BOX_H / 2 + (sent ? -9 : 11);
      g.append(el('line', { x1: dir === 1 ? x1 : x2, x2: dir === 1 ? x2 : x1, y1: y, y2: y, stroke: INK, 'stroke-width': 1.4, 'marker-end': 'url(#agent-a)' }));
      const t = text(g, (x1 + x2) / 2, sent ? y - 6 : y + 15, s, { fill: INK, 'font-size': 12 });
      svg.append(g);
      return [g, t];
    };
    [this.toModel] = message(0, -1, true, 'the context');
    [this.fromModel, this.fromModelText] = message(0, 1, false, 'a tool call');
    [this.toProject, this.toProjectText] = message(1, 1, true, '');
    [this.fromProject] = message(1, -1, false, 'the result');

    // the task
    text(svg, 16, TASK_Y + 16, 'the task', { 'text-anchor': 'start', fill: INK, 'font-size': 12.5 });
    svg.append(el('rect', { x: 76, y: TASK_Y, width: 262, height: 24, rx: 4, fill: '#fff', stroke: BLUE, 'stroke-width': 1.4 }));
    text(svg, 86, TASK_Y + 16, TASK, { 'text-anchor': 'start', fill: INK, 'font-size': 11, 'font-family': MONO });
    this.count = text(svg, W - 16, TASK_Y + 16, '', { 'text-anchor': 'end', fill: INK, 'font-size': 12.5 });

    // the steps
    text(svg, CALL_X, ROW_Y(0) - 8, 'the model writes a tool call', { 'text-anchor': 'start', fill: ORANGE });
    text(svg, RES_X, ROW_Y(0) - 8, 'the harness adds the result', { 'text-anchor': 'start', fill: PURPLE });
    STEPS.forEach(([call, , result, error], i) => {
      const y = ROW_Y(i);
      text(svg, 24, y + 16, String(i + 1), { 'font-size': 11.5 });
      const c = el('g') as SVGGElement;
      const cb = el('rect', { x: CALL_X, y, width: CALL_W, height: 23, rx: 4, fill: '#fff', stroke: ORANGE, 'stroke-width': 1.3 });
      c.append(cb);
      text(c, CALL_X + 8, y + 15.5, call, { 'text-anchor': 'start', fill: INK, 'font-size': 10.6, 'font-family': MONO });
      const r = el('g') as SVGGElement;
      const rb = el('rect', { x: RES_X, y, width: RES_W, height: 23, rx: 4, fill: '#fff', stroke: PURPLE, 'stroke-width': error ? 2.4 : 1.3 });
      r.append(rb);
      text(r, RES_X + 8, y + 15.5, result, { 'text-anchor': 'start', fill: INK, 'font-size': 10.6, 'font-family': MONO, 'font-weight': error ? 700 : 400 });
      svg.append(c, r);
      this.calls.push(c);
      this.callBacks.push(cb);
      this.results.push(r);
      this.resultBacks.push(rb);
    });
    // the last turn has no tool call
    this.answer = el('g') as SVGGElement;
    const ay = ROW_Y(N);
    text(this.answer, 24, ay + 16, String(N + 1), { 'font-size': 11.5 });
    this.answer.append(el('rect', { x: CALL_X, y: ay, width: W - 16 - CALL_X, height: 23, rx: 4, fill: HL, stroke: INK, 'stroke-width': 1.6 }));
    text(this.answer, CALL_X + 8, ay + 15.5, ANSWER, { 'text-anchor': 'start', fill: INK, 'font-size': 10.6, 'font-family': MONO });
    svg.append(this.answer);

    this.readout = document.createElement('div');
    this.readout.className = 'cp-readout';
    this.append(this.readout, svg);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.draw(2 * N + 1);
      return;
    }
    this.draw(0);
    animateWhileVisible(this, (elapsed) => this.draw(phaseAt(elapsed % LOOP)));
  }

  private draw(phase: number) {
    if (phase === this.last) return;
    this.last = phase;
    const end = phase === 2 * N + 1;
    const step = end ? N : Math.floor((phase - 1) / 2); // the step being shown, 0-based
    const calling = phase > 0 && !end && phase % 2 === 1;
    const resulting = phase > 0 && !end && phase % 2 === 0;
    const show = (g: Element, on: boolean) => g.setAttribute('visibility', on ? 'visible' : 'hidden');

    const active = phase === 0 ? 1 : calling || end ? 0 : 2;
    this.boxes.forEach((b, k) => b.setAttribute('stroke-width', k === active ? '3.2' : '1.5'));
    show(this.toModel, calling || end);
    show(this.fromModel, calling || end);
    this.fromModelText.textContent = end ? 'the answer' : 'a tool call';
    show(this.toProject, resulting);
    show(this.fromProject, resulting);
    if (resulting) this.toProjectText.textContent = STEPS[step][1];

    for (let i = 0; i < N; i++) {
      show(this.calls[i], phase >= 2 * i + 1);
      show(this.results[i], phase >= 2 * i + 2);
      this.callBacks[i].setAttribute('fill', phase === 2 * i + 1 ? HL : '#fff');
      this.resultBacks[i].setAttribute('fill', phase === 2 * i + 2 ? HL : '#fff');
    }
    show(this.answer, end);
    const runs = phase === 0 ? 0 : end ? N + 1 : step + 1;
    this.count.textContent = `runs of the model: ${runs}`;
    this.readout.textContent =
      phase === 0
        ? 'the person gives a task, and the harness puts it into the context'
        : end
          ? `run ${N + 1}: a turn without a tool call, so the loop ends and the person gets the answer`
          : calling
            ? `run ${step + 1} of the model: ${CALL_NOTE[step]}`
            : RESULT_NOTE[step];
  }
}

customElements.define('agent-plot', AgentPlot);
