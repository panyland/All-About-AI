// <contrast-plot>: contrastive training pulling images and their captions together, for the multimodal models post.
//
// Three image-caption pairs: a small circle, a big circle and a big square, with the captions "a small circle",
// "a big circle" and "a big square". Every image and every caption is a vector of length 1 in 2D, drawn as an arrow
// from the centre of a circle (solid for images, dashed for captions, one colour per pair). No encoder is trained:
// the six angles are moved by 400 steps of gradient descent on the contrastive loss, from start angles chosen by
// hand. On the right, the 3×3 table of cosine similarities between every image and every caption, with the true
// pairs on the diagonal. During training the arrows of each pair swing together, the diagonal goes to 1 and the
// loss falls from 1.20 to 0.02.
// The angles and the loss come from the post's figures/_experiments.py through multimodal-data.ts.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the end of training.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';
import { CONTRAST } from './multimodal-data.ts';

const W = 640;
const H = 316;
const COLORS = ['#0072b2', '#d55e00', '#a0478f'];
const CX = 212;
const CY = 190;
const R = 92;
const TX = 486; // left edge of the table's cells
const TY = 122;
const CW = 50;
const CH = 36;
const F = CONTRAST.steps.length;
const TOTAL = CONTRAST.steps[F - 1];

const HOLD_START = 3500;
const MOVE = 10000;
const HOLD_END = 5000;
const LOOP = HOLD_START + MOVE + HOLD_END;

/** The six angles, the loss and the training step at progress u in 0..1, interpolated between the kept frames. */
function stateAt(u: number) {
  const f = Math.min(F - 1, Math.max(0, u * (F - 1)));
  const i = Math.min(F - 2, Math.floor(f));
  const w = f - i;
  const mix = (a: number, b: number) => a + (b - a) * w;
  return {
    angles: CONTRAST.angles[i].map((a, k) => mix(a, CONTRAST.angles[i + 1][k])),
    loss: mix(CONTRAST.loss[i], CONTRAST.loss[i + 1]),
    step: Math.round(mix(CONTRAST.steps[i], CONTRAST.steps[i + 1])),
  };
}

class ContrastPlot extends HTMLElement {
  private imgArrows: SVGLineElement[] = [];
  private txtArrows: SVGLineElement[] = [];
  private icons: SVGGElement[] = [];
  private labels: SVGTextElement[] = [];
  private cells: SVGRectElement[][] = [];
  private values: SVGTextElement[][] = [];
  private loss!: SVGTextElement;
  private step!: SVGTextElement;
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
    // the image of pair k as a small drawing: a small circle, a big circle, a big square
    const icon = (k: number) => {
      const g = el('g') as SVGGElement;
      if (k === 0) g.append(el('circle', { r: 3.5, fill: COLORS[k] }));
      else if (k === 1) g.append(el('circle', { r: 7.5, fill: COLORS[k] }));
      else g.append(el('rect', { x: -7, y: -7, width: 14, height: 14, fill: COLORS[k] }));
      return g;
    };

    // the plane
    svg.append(el('line', { x1: 20, x2: 46, y1: 16, y2: 16, stroke: INK, 'stroke-width': 2 }));
    text(svg, 52, 20, 'image vectors', { 'text-anchor': 'start' });
    svg.append(el('line', { x1: 150, x2: 176, y1: 16, y2: 16, stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '5 3' }));
    text(svg, 182, 20, 'caption vectors', { 'text-anchor': 'start' });
    svg.append(el('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: '#d5dad2', 'stroke-width': 1.2 }));
    for (let k = 0; k < 3; k++) {
      const t = el('line', { x1: CX, y1: CY, stroke: COLORS[k], 'stroke-width': 2.2, 'stroke-dasharray': '6 4', 'stroke-linecap': 'round' });
      const i = el('line', { x1: CX, y1: CY, stroke: COLORS[k], 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-opacity': 0.85 });
      svg.append(i, t);
      this.imgArrows.push(i);
      this.txtArrows.push(t);
      const g = icon(k);
      svg.append(g);
      this.icons.push(g);
      this.labels.push(text(svg, 0, 0, `“${CONTRAST.names[k]}”`, { fill: COLORS[k], 'font-size': 12 }));
    }
    svg.append(el('circle', { cx: CX, cy: CY, r: 3, fill: INK }));

    // the table of similarities: one row per image, one column per caption
    text(svg, TX + 1.5 * CW, 62, 'similarity of each image', { fill: INK, 'font-size': 12.5 });
    text(svg, TX + 1.5 * CW, 78, 'with each caption', { fill: INK, 'font-size': 12.5 });
    for (let k = 0; k < 3; k++) {
      const [first, ...rest] = CONTRAST.names[k].split(' ');
      text(svg, TX + (k + 0.5) * CW, TY - 20, `${first} ${rest[0]}`, { fill: COLORS[k], 'font-size': 10.5 });
      text(svg, TX + (k + 0.5) * CW, TY - 8, rest[1], { fill: COLORS[k], 'font-size': 10.5 });
      const g = icon(k);
      g.setAttribute('transform', `translate(${TX - 18} ${TY + (k + 0.5) * CH})`);
      svg.append(g);
      const cells: SVGRectElement[] = [];
      const values: SVGTextElement[] = [];
      for (let j = 0; j < 3; j++) {
        const c = el('rect', { x: TX + j * CW, y: TY + k * CH, width: CW, height: CH, fill: '#fff', stroke: '#c9cec6' });
        svg.append(c);
        cells.push(c);
        values.push(text(svg, TX + (j + 0.5) * CW, TY + (k + 0.5) * CH + 4.5, '', { fill: INK, 'font-size': 13 }));
      }
      this.cells.push(cells);
      this.values.push(values);
    }
    for (let k = 0; k < 3; k++) svg.append(el('rect', { x: TX + k * CW, y: TY + k * CH, width: CW, height: CH, fill: 'none', stroke: INK, 'stroke-width': 2 }));
    this.loss = text(svg, TX + 1.5 * CW, TY + 3 * CH + 34, '', { fill: INK, 'font-size': 16 });
    this.step = text(svg, TX + 1.5 * CW, TY + 3 * CH + 54, '');

    this.readout = document.createElement('div');
    this.readout.className = 'cp-readout';
    this.append(this.readout, svg);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.draw(1);
      return;
    }
    this.draw(0);
    animateWhileVisible(this, (elapsed) => {
      const t = elapsed % LOOP;
      this.draw(Math.min(1, Math.max(0, (t - HOLD_START) / MOVE)));
    });
  }

  private draw(u: number) {
    const key = Math.round(u * 2000);
    if (key === this.last) return;
    this.last = key;
    const s = stateAt(u);
    const at = (a: number, r: number): [number, number] => [CX + r * Math.cos(a), CY - r * Math.sin(a)];
    for (let k = 0; k < 3; k++) {
      const ai = s.angles[k];
      const at_ = s.angles[3 + k];
      const [ix, iy] = at(ai, R);
      this.imgArrows[k].setAttribute('x2', ix.toFixed(1));
      this.imgArrows[k].setAttribute('y2', iy.toFixed(1));
      const [gx, gy] = at(ai, R + 14);
      this.icons[k].setAttribute('transform', `translate(${gx.toFixed(1)} ${gy.toFixed(1)})`);
      const [tx, ty] = at(at_, R);
      this.txtArrows[k].setAttribute('x2', tx.toFixed(1));
      this.txtArrows[k].setAttribute('y2', ty.toFixed(1));
      const [lx, ly] = at(at_, R + (k === 0 ? 48 : 30)); // staggered, so two labels side by side stay readable
      const c = Math.cos(at_);
      this.labels[k].setAttribute('x', lx.toFixed(1));
      this.labels[k].setAttribute('y', (ly + 4).toFixed(1));
      this.labels[k].setAttribute('text-anchor', c > 0.35 ? 'start' : c < -0.35 ? 'end' : 'middle');
      for (let j = 0; j < 3; j++) {
        const v = Math.cos(ai - s.angles[3 + j]);
        this.values[k][j].textContent = (Math.abs(v) < 0.005 ? 0 : v).toFixed(2).replace('-', '−');
        this.cells[k][j].setAttribute('fill', `rgba(0, 114, 178, ${(Math.max(0, v) * 0.4).toFixed(3)})`);
      }
    }
    this.loss.textContent = `loss ${s.loss.toFixed(2)}`;
    this.step.textContent = `training step ${s.step} of ${TOTAL}`;
    this.readout.textContent =
      u === 0
        ? 'before training: the small circle is closer to the wrong caption than to its own'
        : u === 1
          ? 'after training: every image is closest to its own caption'
          : 'each step pulls the true pairs together and pushes the other pairs apart';
  }
}

customElements.define('contrast-plot', ContrastPlot);
