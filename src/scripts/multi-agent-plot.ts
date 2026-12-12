// <multi-agent-plot>: a lead agent and three kinds of subagent building a small page, for the multi-agent systems
// post.
//
// At the top, the lead agent with its context as a bar (a window of 1,000 tokens). Below, three columns, researcher,
// builder and reviewer, each with a context bar of its own, the brief it was given and the report it sends back.
// At the bottom, the files of the project, which the agents share. All token counts are made up.
//   1. The person asks for a page that explains the law of large numbers, with a chart.
//   2. The lead starts the researcher and the builder at the same time. The researcher writes notes.md, the builder
//      makes chart.png. Each reports in one sentence, and its context is thrown away.
//   3. The lead starts the builder again, with a fresh context, to write page.html from the notes and the chart.
//   4. The lead starts the reviewer, which takes a screenshot of the page and reads the image. It reports that two
//      labels on the chart overlap.
//   5. The builder is started a third time to fix the chart, and the reviewer a second time, which finds no problem.
//   6. The lead tells the person that the page is ready.
// The lead's context only ever gets a brief and a report (30 tokens each) per start and ends at 530 tokens, while
// the subagents' contexts hold between 400 and 800.
// The token counts come from the post's figures/_experiments.py through multi-agent-data.ts.
//
// Attributes:
//   label="..."     accessible description (role="img")
//
// The loop only runs while the figure is on screen; with prefers-reduced-motion it shows the finished job.

import { el, INK, MUTED, animateWhileVisible } from './bowl3d.ts';
import { JOB } from './multi-agent-data.ts';

const W = 640;
const H = 356;
const ORANGE = '#d55e00';
const PURPLE = '#a0478f';
const HL = '#fdf3cf';
const FILL = { system: '#c9cdd3', task: '#9cc8e3', brief: '#f2b48a', report: '#d3a6cb', work: '#f6d9c4', shot: '#f4c430' };
const ROLES = ['researcher', 'builder', 'reviewer'];
const COL_X = [16, 222, 428];
const COL_W = 196;
const COL_Y = 92;
const COL_H = 190;
const LEAD_X = 110;
const LEAD_W = 514;

// one entry per start of a subagent: the brief and the report in words, and the file it leaves behind
const WORDS: { brief: string[]; report: string[]; file?: string }[] = [
  { brief: ['find a definition and a coin', 'example . write notes.md .'], report: ['notes.md has a definition', 'and a coin example .'], file: 'notes.md' },
  { brief: ['chart the share of heads over', '1,000 tosses . save chart.png .'], report: ['chart.png is saved .'], file: 'chart.png' },
  { brief: ['write page.html from notes.md ,', 'with chart.png in it .'], report: ['page.html is written .'], file: 'page.html' },
  { brief: ['open page.html , look at it ,', 'and report any problems .'], report: ['two labels on the chart', 'overlap .'] },
  { brief: ['in the chart two labels', 'overlap . move them apart .'], report: ['chart.png is fixed .'] },
  { brief: ['open page.html , look at it ,', 'and report any problems .'], report: ['no problems found .'] },
];
// the phases: which starts are at work, which have reported, and the readout
interface Phase {
  ms: number;
  working: number[];
  done: number; // number of starts that have reported
  text: string;
  end?: boolean;
}
const PHASES: Phase[] = [
  { ms: 3500, working: [], done: 0, text: 'the person gives the lead agent a task' },
  { ms: 5500, working: [0, 1], done: 0, text: 'the lead starts two agents at the same time, each with a brief and a fresh context' },
  { ms: 4500, working: [], done: 2, text: 'each sends back a short report, and its context is thrown away' },
  { ms: 4500, working: [2], done: 2, text: 'the builder is started again: it remembers nothing, so the brief names the files' },
  { ms: 3500, working: [], done: 3, text: 'the page is written' },
  { ms: 5500, working: [3], done: 3, text: 'the reviewer takes a screenshot of the page and reads the image' },
  { ms: 4500, working: [], done: 4, text: 'it reports a problem the builder never saw' },
  { ms: 4000, working: [4], done: 4, text: 'the lead passes the problem on to a new builder' },
  { ms: 3000, working: [], done: 5, text: 'the chart is fixed' },
  { ms: 3500, working: [5], done: 5, text: 'a new reviewer looks at the page again' },
  { ms: 3500, working: [], done: 6, text: 'no problems this time' },
  { ms: 6500, working: [], done: 6, text: 'the lead tells the person the page is ready', end: true },
];
const LOOP = PHASES.reduce((s, p) => s + p.ms, 0);

function phaseAt(t: number) {
  let i = 0;
  let rest = t;
  while (i < PHASES.length - 1 && rest >= PHASES[i].ms) rest -= PHASES[i++].ms;
  return i;
}

class MultiAgentPlot extends HTMLElement {
  private leadBar!: SVGGElement;
  private leadCount!: SVGTextElement;
  private frames: SVGRectElement[] = [];
  private bars: SVGGElement[] = [];
  private counts: SVGTextElement[] = [];
  private status: SVGTextElement[] = [];
  private briefs: SVGTextElement[][] = [];
  private reports: SVGTextElement[][] = [];
  private files!: SVGGElement;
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

    // the lead and its context
    text(svg, 16, 30, 'lead agent', { 'text-anchor': 'start', fill: INK, 'font-size': 13.5 });
    svg.append(el('rect', { x: LEAD_X, y: 14, width: LEAD_W, height: 24, fill: '#fff', stroke: INK, 'stroke-width': 1.4 }));
    this.leadBar = el('g') as SVGGElement;
    svg.append(this.leadBar);
    this.leadCount = text(svg, LEAD_X + LEAD_W, 54, '', { 'text-anchor': 'end', 'font-size': 11 });
    // legend
    const legend: [string, string][] = [[FILL.system, 'system prompt, tools'], [FILL.task, 'task'], [FILL.brief, 'brief'], [FILL.report, 'report'], [FILL.work, 'own work'], [FILL.shot, 'screenshot']];
    const lx = [16, 152, 204, 258, 318, 396];
    legend.forEach(([c, s], k) => {
      svg.append(el('rect', { x: lx[k], y: 64, width: 11, height: 11, fill: c, stroke: INK, 'stroke-width': 0.8 }));
      text(svg, lx[k] + 15, 73.5, s, { 'text-anchor': 'start', 'font-size': 10.5 });
    });

    // the three kinds of subagent
    ROLES.forEach((role, k) => {
      const x = COL_X[k];
      const frame = el('rect', { x, y: COL_Y, width: COL_W, height: COL_H, rx: 6, fill: '#fff', stroke: MUTED, 'stroke-width': 1.2 });
      svg.append(frame);
      this.frames.push(frame);
      text(svg, x + 10, COL_Y + 20, role, { 'text-anchor': 'start', fill: INK, 'font-size': 13 });
      this.status.push(text(svg, x + COL_W - 10, COL_Y + 20, '', { 'text-anchor': 'end', 'font-size': 10.5 }));
      svg.append(el('rect', { x: x + 10, y: COL_Y + 30, width: COL_W - 20, height: 18, fill: '#fff', stroke: INK, 'stroke-width': 1 }));
      const bar = el('g') as SVGGElement;
      svg.append(bar);
      this.bars.push(bar);
      this.counts.push(text(svg, x + COL_W - 10, COL_Y + 61, '', { 'text-anchor': 'end', 'font-size': 10.5 }));
      text(svg, x + 10, COL_Y + 82, 'brief', { 'text-anchor': 'start', fill: ORANGE, 'font-size': 11 });
      this.briefs.push([0, 1].map((n) => text(svg, x + 10, COL_Y + 98 + n * 15, '', { 'text-anchor': 'start', fill: INK, 'font-size': 11 })));
      text(svg, x + 10, COL_Y + 140, 'report', { 'text-anchor': 'start', fill: PURPLE, 'font-size': 11 });
      this.reports.push([0, 1].map((n) => text(svg, x + 10, COL_Y + 156 + n * 15, '', { 'text-anchor': 'start', fill: INK, 'font-size': 11 })));
    });

    // the shared files
    text(svg, 16, 318, 'files of the project, shared by all agents', { 'text-anchor': 'start', fill: INK, 'font-size': 12 });
    this.files = el('g') as SVGGElement;
    svg.append(this.files);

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

  /** Fills a bar group with segments, at px pixels per token, and returns the tokens used. */
  private fill(g: SVGGElement, x: number, y: number, h: number, px: number, segs: [string, number][]) {
    g.replaceChildren();
    let used = 0;
    for (const [color, size] of segs) {
      g.append(el('rect', { x: (x + used * px).toFixed(1), y, width: (size * px).toFixed(1), height: h, fill: color, stroke: INK, 'stroke-width': 0.7 }));
      used += size;
    }
    return used;
  }

  private draw(i: number) {
    if (i === this.last) return;
    this.last = i;
    const p = PHASES[i];
    const started = p.done + p.working.length; // starts whose brief the lead has written

    // the lead's context: system prompt and tools, the task, then a brief and a report per start
    const segs: [string, number][] = [[FILL.system, JOB.system], [FILL.task, JOB.task]];
    for (let s = 0; s < started; s++) {
      segs.push([FILL.brief, JOB.brief]);
      if (s < p.done) segs.push([FILL.report, JOB.report]);
    }
    const used = this.fill(this.leadBar, LEAD_X, 14, 24, LEAD_W / JOB.window, segs);
    this.leadCount.textContent = `its context: ${used} of 1,000 tokens`;

    ROLES.forEach((role, k) => {
      const now = p.working.find((s) => JOB.starts[s].agent === role);
      // the latest start of this role that has reported
      let shown = -1;
      for (let s = 0; s < p.done; s++) if (JOB.starts[s].agent === role) shown = s;
      const working = now !== undefined;
      const s = working ? now : shown;
      this.frames[k].setAttribute('stroke', working ? INK : MUTED);
      this.frames[k].setAttribute('stroke-width', working ? '2.6' : '1.2');
      this.frames[k].setAttribute('fill', working ? HL : '#fff');
      this.status[k].textContent = working ? 'working' : shown >= 0 ? 'finished' : 'not started';
      const px = (COL_W - 20) / JOB.window;
      if (working) {
        const st = JOB.starts[s];
        const parts: [string, number][] = [[FILL.system, JOB.system], [FILL.brief, JOB.brief]];
        if (st.screenshot) parts.push([FILL.shot, st.screenshot]);
        parts.push([FILL.work, st.work]);
        const n = this.fill(this.bars[k], COL_X[k] + 10, COL_Y + 30, 18, px, parts);
        this.counts[k].textContent = `its context: ${n} tokens`;
      } else {
        this.bars[k].replaceChildren();
        this.counts[k].textContent = shown >= 0 ? 'context thrown away' : '';
      }
      [0, 1].forEach((n) => {
        this.briefs[k][n].textContent = s >= 0 ? (WORDS[s].brief[n] ?? '') : '';
        this.reports[k][n].textContent = !working && s >= 0 ? (WORDS[s].report[n] ?? '') : '';
      });
    });

    // files written so far
    this.files.replaceChildren();
    let fx = 16;
    for (let s = 0; s < p.done; s++) {
      const f = WORDS[s].file;
      if (!f) continue;
      this.files.append(el('rect', { x: fx, y: 326, width: 86, height: 22, rx: 4, fill: '#fff', stroke: INK, 'stroke-width': 1.2 }));
      const t = el('text', { x: fx + 43, y: 341, fill: INK, 'font-size': 11.5, 'text-anchor': 'middle', 'font-family': 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' });
      t.textContent = f;
      this.files.append(t);
      fx += 96;
    }
    this.readout.textContent = p.text;
  }
}

customElements.define('multi-agent-plot', MultiAgentPlot);
