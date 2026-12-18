# AI blog

An Astro site that teaches AI from the maths up, in stages (Foundations → Statistics → Optimization → Classical ML → Deep Learning → AI Agents). Each post is a "note".

## Before writing or revising a note

Read `docs/writing.md`, every time. It describes what a good note is: the reader, the voice, how much detail, how notes link to each other, and how to revise. It gives aims, not forms, and no section or sentence is required.

All notes are written. The work now is refining them, one stage at a time:
1. Read the notes of the stage in order.
2. Revise each note against `docs/writing.md`: the voice, the sections it really needs, and its links to earlier notes. Leave the maths, the figures and the structure alone unless something is wrong or unclear.
3. Check the stage as a whole: nothing is taught twice, and shared examples agree.
4. The author reviews.

The `write` skill in `.claude/skills/` is for changes the author dictates to a single note.

## Notes

- A note is `src/content/posts/<slug>/index.md`. Create one with `npm run new "Title In Title Case" -- --stage <stage-slug>` (stage slugs are in `src/consts.ts`). Titles are in title case; headings inside a note are in sentence case.
- Frontmatter: `order` sets the position in the path, `draft: true` hides a note from the build (the dev server still shows it). Set `draft: false` when it is written.
- Links to other notes: `/posts/<slug>/`. Images: `./figures/<name>.svg`.

## Maths

- KaTeX: inline `$...$`, display `$$` on their own lines. `aligned` inside `$$`, never `align`; no `\newcommand`, no `\label`.
- Vectors bold (`\mathbf{x}`), matrices capital (`W`), column vectors: `\mathbf{h} = \varphi(W\mathbf{x} + \mathbf{b})`.
- **No horizontal scroll bars.** A display formula must fit the text column (about 680 px). Break a long one over lines with `aligned` (e.g. side-by-side matrices one per line, a long sum with the result on a second line). The same goes for tables.

## Static figures

- Python scripts in `src/content/posts/<slug>/figures/<name>.py`, using `from plotstyle import ...` (`scripts/plotstyle.py` sets fonts, colours, grid). Diagrams use matplotlib patches (e.g. `residual-networks/figures/skip-connection.py`).
- For vectors, arrows or anything drawn in a coordinate system, call `origin_axes(ax)` from `plotstyle` after setting limits and ticks (`negative_x=True` / `negative_y=True` if the figure goes below zero) and use `ax.set_aspect("equal")`. Fix every random seed so a re-render gives the same figure.
- Render: `npm run figures -- <path to .py>`. Then look at the result (render a PNG copy and view it) and fix overlapping text.
- Embed: `![alt text describing the figure](./figures/<name>.svg "Caption: what the reader should notice.")`.
- Categorical colours must differ clearly in hue and lightness and be colour-blind safe: blue `#0072b2`, orange `#d55e00`, purple `#a0478f`, grey for the uninteresting majority, highlight `#f4c430`. Never green against red.
- Files starting with `_` in `figures/` are helpers: shared code, experiments (`_experiments.py` → `_results.json`), exporters for animation data.

## Animations

- A custom element in `src/scripts/<name>-plot.ts`, following `src/scripts/norm-plot.ts` or `attention-grid-plot.ts`: header comment explaining what it shows, helpers `el`, `INK`, `MUTED`, `animateWhileVisible` from `./bowl3d.ts`, a `label` attribute for accessibility (`role="img"`), the finished state under `prefers-reduced-motion`, the loop running only while visible, a text readout in a `div.cp-readout`.
- Large data goes in a generated `src/scripts/<name>-data.ts`, written by the note's `figures/_export.py`.
- Register it with an import line in `src/layouts/Post.astro`.
- Embed:
  ```html
  <figure>
  <div class="linear-maps single"><my-plot label="Full description, with the key numbers."></my-plot></div>
  <figcaption>What to notice.</figcaption>
  </figure>
  ```

## Experiments

- numpy only, small and fast (seconds). Run with `OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1` and at most a few processes, so several jobs can share the machine.
- Every measured number quoted in a note comes from the note's own `figures/_experiments.py` / `_results.json`.

## Checks

- `npm run build` must pass (if Node is too old: `source ~/.nvm/nvm.sh && nvm use`). Only one build at a time: parallel builds collide in `dist/`.
- KaTeX errors: `curl -s localhost:4321/All-About-AI/posts/<slug>/ | grep -o 'katex-error[^>]*title="[^"]*"'` prints nothing.
- Type-check animations: `npx tsc --noEmit -p . 2>&1 | grep <file>` prints nothing.
- The dev server: `npx astro dev` (daemonizes; `astro dev status` / `astro dev stop`). The site lives under the base path `http://localhost:4321/All-About-AI/`; without `/All-About-AI/` every page 404s. Restart it if content looks stale.

## Parallel agents

When several agents write or revise notes at once: each edits only its own note's folder and its own `src/scripts/<prefix>-*` files, nobody edits `Post.astro` or runs `npm run build` (the lead does both afterwards), and experiments follow the CPU limits above. Shared decisions go in one brief that every agent reads.

## Git

"Commit" means a local commit only. Push only when the author says so: pushing to main deploys the site. Conventional commit messages (`feat:`, `fix:`, …).
