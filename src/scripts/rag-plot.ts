// <rag-plot>: one round of retrieval-augmented generation, for the retrieval-augmented generation post.
//
// Six chunks of made-up notes about a cat, a dog and a bird are listed on the left, and each has a vector of
// length 1, drawn as a grey arrow in a circle on the right. The vectors are placed by hand, nothing is trained.
//   1. The question "what does mila eat ?" comes in and gets a vector from the same encoder, the blue arrow.
//   2. Its cosine similarity with every chunk appears next to the chunk: 0.98, 0.82, 0.71, −0.09, 0.50, 0.00. The two
//      nearest, chunks 1 and 2, turn orange.
//   3. Those two chunks are placed in the context, in front of the question.
//   4. The language model reads the context and answers "mila eats fish .".
// The chunks, angles and similarities come from the post's figures/_experiments.py through rag-data.ts.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the finished round.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';
import { RAG } from './rag-data.ts';

const W = 640;
const H = 346;
const BLUE = '#0072b2';
const ORANGE = '#d55e00';
const GREY = '#8a929c';
const N = RAG.chunks.length;
const TOP = new Set<number>(RAG.top);
const ANSWER = 'mila eats fish .';
const ROW_Y = (i: number) => 30 + i * 27;
const CX = 482;
const CY = 118;
const R = 80;
const CTX_Y = 232;

const STAGES = [3500, 3500, 5000, 4500, 5500];
const LOOP = STAGES.reduce((s, v) => s + v, 0);
const READOUT = [
  'beforehand: every chunk is turned into a vector and stored',
  'a question comes in, and the same encoder turns it into a vector',
  `its cosine similarity with every chunk: chunks ${RAG.top.map((i) => i + 1).join(' and ')} are the nearest`,
  'the nearest chunks go into the context, in front of the question',
  'the language model answers from the text in its context',
];

function stageAt(t: number) {
  let stage = 0;
  let rest = t;
  while (stage < STAGES.length - 1 && rest >= STAGES[stage]) rest -= STAGES[stage++];
  return stage;
}

class RagPlot extends HTMLElement {
  private rows: SVGRectElement[] = [];
  private sims: SVGTextElement[] = [];
  private arrows: SVGLineElement[] = [];
  private tips: SVGTextElement[] = [];
  private simHead!: SVGTextElement;
  private question!: SVGGElement;
  private found!: SVGGElement;
  private model!: SVGGElement;
  private answer!: SVGGElement;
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
    const m = el('marker', { id: 'rag-a', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' });
    m.append(el('path', { d: 'M0 0 L10 5 L0 10 z', fill: INK }));
    defs.append(m);
    svg.append(defs);
    const text = (parent: Element, x: number, y: number, s: string, attrs: Record<string, string | number> = {}) => {
      const t = el('text', { x, y, fill: MUTED, 'font-size': 12, 'text-anchor': 'middle', ...attrs });
      t.textContent = s;
      parent.append(t);
      return t;
    };
    const boxed = (parent: Element, x: number, y: number, w: number, s: string, stroke: string, fill = '#fff') => {
      parent.append(el('rect', { x, y, width: w, height: 28, rx: 5, fill, stroke, 'stroke-width': 1.6 }));
      text(parent, x + w / 2, y + 18.5, s, { fill: INK, 'font-size': 12.5 });
    };

    // the chunks
    text(svg, 16, 18, 'the notes, cut into chunks', { 'text-anchor': 'start' });
    this.simHead = text(svg, 312, 18, 'similarity');
    for (let i = 0; i < N; i++) {
      const y = ROW_Y(i);
      const r = el('rect', { x: 16, y, width: 262, height: 22, rx: 4, fill: '#fff', stroke: GREY, 'stroke-width': 1.2 });
      svg.append(r);
      this.rows.push(r);
      text(svg, 29, y + 15.5, String(i + 1), { 'font-size': 11.5 });
      text(svg, 44, y + 15.5, RAG.chunks[i], { 'text-anchor': 'start', fill: INK, 'font-size': 12.5 });
      this.sims.push(text(svg, 312, y + 15.5, RAG.sims[i].toFixed(2).replace('-', '−'), { 'font-size': 12.5 }));
    }

    // the vectors, as directions in a circle
    text(svg, CX, 18, 'their vectors');
    svg.append(el('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: '#d5dad2', 'stroke-width': 1.2 }));
    const tip = (deg: number, r: number): [number, number] => [CX + r * Math.cos((deg * Math.PI) / 180), CY - r * Math.sin((deg * Math.PI) / 180)];
    for (let i = 0; i < N; i++) {
      const [x, y] = tip(RAG.deg[i], R);
      const a = el('line', { x1: CX, y1: CY, x2: x.toFixed(1), y2: y.toFixed(1), stroke: GREY, 'stroke-width': 2.2, 'stroke-linecap': 'round' });
      svg.append(a);
      this.arrows.push(a);
      const [lx, ly] = tip(RAG.deg[i], R + 11);
      this.tips.push(text(svg, lx, ly + 4, String(i + 1), { 'font-size': 11.5 }));
    }
    this.question = el('g') as SVGGElement;
    const [qx, qy] = tip(RAG.qDeg, R);
    this.question.append(el('line', { x1: CX, y1: CY, x2: qx.toFixed(1), y2: qy.toFixed(1), stroke: BLUE, 'stroke-width': 3, 'stroke-linecap': 'round' }));
    const [qlx, qly] = tip(RAG.qDeg - 14, R + 34);
    text(this.question, qlx, qly + 4, 'question', { fill: BLUE, 'font-size': 12 });
    // the question, where it will stand in the context
    boxed(this.question, 404, CTX_Y, 150, RAG.question, BLUE);
    svg.append(this.question, el('circle', { cx: CX, cy: CY, r: 3, fill: INK }));

    // the context: the nearest chunks in front of the question
    this.found = el('g') as SVGGElement;
    text(this.found, 16, CTX_Y - 8, 'the context', { 'text-anchor': 'start', fill: INK });
    boxed(this.found, 16, CTX_Y, 200, RAG.chunks[RAG.top[0]], ORANGE, '#fbeee4');
    boxed(this.found, 222, CTX_Y, 176, RAG.chunks[RAG.top[1]], ORANGE, '#fbeee4');
    this.model = el('g') as SVGGElement;
    this.model.append(el('line', { x1: 285, y1: CTX_Y + 32, x2: 285, y2: CTX_Y + 54, stroke: INK, 'stroke-width': 1.4, 'marker-end': 'url(#rag-a)' }));
    this.model.append(el('rect', { x: 200, y: CTX_Y + 56, width: 170, height: 34, rx: 6, fill: '#d9dce1', stroke: INK, 'stroke-width': 1.5 }));
    text(this.model, 285, CTX_Y + 77.5, 'language model', { fill: INK, 'font-size': 13 });
    this.answer = el('g') as SVGGElement;
    this.answer.append(el('line', { x1: 372, y1: CTX_Y + 73, x2: 402, y2: CTX_Y + 73, stroke: INK, 'stroke-width': 1.4, 'marker-end': 'url(#rag-a)' }));
    boxed(this.answer, 404, CTX_Y + 59, 150, ANSWER, INK);
    svg.append(this.found, this.model, this.answer);

    this.readout = document.createElement('div');
    this.readout.className = 'cp-readout';
    this.append(this.readout, svg);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.draw(STAGES.length - 1);
      return;
    }
    this.draw(0);
    animateWhileVisible(this, (elapsed) => this.draw(stageAt(elapsed % LOOP)));
  }

  private draw(stage: number) {
    if (stage === this.last) return;
    this.last = stage;
    const show = (g: Element, on: boolean) => g.setAttribute('visibility', on ? 'visible' : 'hidden');
    show(this.question, stage >= 1);
    show(this.simHead, stage >= 2);
    for (let i = 0; i < N; i++) {
      const hit = stage >= 2 && TOP.has(i);
      show(this.sims[i], stage >= 2);
      this.sims[i].setAttribute('fill', hit ? ORANGE : MUTED);
      this.sims[i].setAttribute('font-weight', hit ? '700' : '400');
      this.rows[i].setAttribute('stroke', hit ? ORANGE : GREY);
      this.rows[i].setAttribute('stroke-width', hit ? '2.2' : '1.2');
      this.rows[i].setAttribute('fill', hit ? '#fbeee4' : '#fff');
      this.arrows[i].setAttribute('stroke', hit ? ORANGE : GREY);
      this.tips[i].setAttribute('fill', hit ? ORANGE : MUTED);
      this.tips[i].setAttribute('font-weight', hit ? '700' : '400');
    }
    show(this.found, stage >= 3);
    show(this.model, stage >= 3);
    show(this.answer, stage >= 4);
    this.readout.textContent = READOUT[stage];
  }
}

customElements.define('rag-plot', RagPlot);
