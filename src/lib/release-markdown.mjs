// The release notes' Markdown conventions (src/pages/releases/<version>.md), as two small plugins for Astro's
// Markdown processor, like the help's in src/lib/help-markdown.mjs. They only touch single nodes; the page's shape
// (the sections, the cards, "The details", the counts) is read from the headings by src/lib/releases.ts and drawn
// by layouts/Release.astro. .claude/rules/releases.md is the writer's guide:
//
//   > [!NOTE] Title                 a callout, the help's own: the note about your other iPhones.
//   ![Alt](shot:04-log)              a capture from src/assets/shots, light and dark, on its own line.
//   [Help: Scan a barcode](/help/…)  on a line of its own, a help link under a card's summary.
//   … the list item. [Help](/help/…) a small help link at the end of a line.
//   `More → AI planning`             a place in the app, in bold, its arrows kept as written.
//   `Off plan`                       the app's amber Off plan chip, and only that.
//
// The help links are checked before every build (scripts/check-release-links.mjs): each must name a real article,
// and a #section that article has.

import { calloutBlockquote, shotParagraph } from './help-markdown.mjs';

const inReleases = (ctx) => Boolean(ctx.fileURL && decodeURIComponent(ctx.fileURL.pathname).includes('/src/pages/releases/'));

export const releaseMdast = (factory) => inReleases(factory) && {
  name: 'release-markdown-blocks',
  blockquote: calloutBlockquote,
  paragraph: shotParagraph,
};

const isHelpLink = (node, ctx) => node.type === 'element' && node.tagName === 'a' && /^Help\b/.test(ctx.textContent(node).trim());

export const releaseHast = (factory) => inReleases(factory) && {
  name: 'release-markdown-inline',
  element: [
    {
      // Backticks are words on the app's screen. A path keeps its arrows as text, so the sentence reads the same
      // copied or read aloud; a single label is the chip the app draws (the amber Off plan).
      filter: ['code'],
      visit(node, ctx) {
        if (ctx.parent(node)?.tagName === 'pre') return;
        const text = ctx.textContent(node).replace(/\s*->\s*/g, ' → ');
        return {
          type: 'element',
          tagName: 'span',
          properties: { className: [text.includes('→') ? 'path' : 'chip'] },
          children: [{ type: 'text', value: text }],
        };
      },
    },
    {
      // "Help: <the section's heading>" on its own line, or a bare "Help" at the end of a line.
      filter: ['a'],
      visit(node, ctx) {
        if (!isHelpLink(node, ctx)) return;
        ctx.setProperty(node, 'className', ['link', ctx.textContent(node).trim() === 'Help' ? 'help-s' : 'help-link']);
      },
    },
    {
      // A paragraph that is only help links is a help line; src/lib/releases.ts keeps one written straight after
      // a card's summary on the card.
      filter: ['p'],
      visit(node, ctx) {
        const kids = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
        if (kids.length && kids.every((c) => isHelpLink(c, ctx))) ctx.setProperty(node, 'className', ['help']);
      },
    },
  ],
};
