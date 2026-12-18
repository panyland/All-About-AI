// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { remarkBaseLinks, remarkFigure } from './src/utils/remark-figure.mjs';

// GitHub Pages:
//   - User site (https://<user>.github.io):       site: 'https://<user>.github.io', base: '/'
//   - Project site (https://<user>.github.io/<repo>): site: 'https://<user>.github.io', base: '/<repo>'
const base = '/All-About-AI';

export default defineConfig({
  site: 'https://panyland.github.io',
  base,
  integrations: [sitemap()],
  // Old topic pages, replaced by the learning path. Astro doesn't add the base to redirect targets.
  redirects: {
    '/topics': `${base}/path/`,
    '/topics/machine-learning': `${base}/path/`,
    '/topics/mathematics': `${base}/path/`,
    '/topics/data-science': `${base}/path/`,
  },
  markdown: {
    remarkPlugins: [remarkMath, remarkFigure, [remarkBaseLinks, base]],
    rehypePlugins: [rehypeKatex],
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
    },
  },
});
