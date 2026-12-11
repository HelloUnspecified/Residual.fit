/**
 * The shape of a release notes page, read from its rendered Markdown. The notes (src/pages/releases/<version>.md)
 * are written as plain Markdown, and the headings say what each part is:
 *
 *   ## What's new        each ### is a card: its first paragraph is the summary, a line of help links and a
 *                        capture (or figure) right after it stay on the card, and the rest folds into "The details".
 *   ## Also changed      each ### is a row in one card, read the same way.
 *   ## Smaller changes   each ### is a group with a list under it; the list items are the changes.
 *   ## Fixed             each ### is a group, drawn as a disclosure with its count; the first one is open.
 *
 * Anything before the first ## (the note about your other iPhones) sits in the page's opening. The counts in
 * "In this release" are worked out here, from what's written, so they can't drift from the page. A note that
 * breaks these rules fails the build with what to change (layouts/Release.astro throws the problems).
 * .claude/rules/releases.md is the writer's guide.
 */

export type SectionKind = 'new' | 'changed' | 'smaller' | 'fixed';

/** The section headings, in the order the page draws them. */
export const sectionTitles: Record<SectionKind, string> = {
  new: "What's new",
  changed: 'Also changed',
  smaller: 'Smaller changes',
  fixed: 'Fixed',
};

export interface Shot { name: string; alt: string; caption: string }

/** A card in What's new, or a row in Also changed. Strings are the rendered HTML of that part. */
export interface ReleaseItem {
  id: string;
  title: string;
  summary: string;
  help: string;
  shot: Shot | null;
  figure: string;
  details: string;
}

/** A group in Smaller changes or Fixed: its title (empty for a list with no ### above it), its list and count. */
export interface ReleaseGroup { id: string; title: string; list: string; count: number }

export interface ReleaseSection<T> { id: string; title: string; lead: string; items: T[] }

export interface ReleaseNotes {
  intro: string;
  new: ReleaseSection<ReleaseItem> | null;
  changed: ReleaseSection<ReleaseItem> | null;
  smaller: ReleaseSection<ReleaseGroup> | null;
  fixed: ReleaseSection<ReleaseGroup> | null;
  problems: string[];
}

const decode = (s: string) =>
  s.replace(/<[^>]+>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
/** A heading's words, as a writer would type them: tags dropped, curly apostrophes made straight. */
const plain = (html: string) => decode(html).replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const unescapeAttr = (s: string) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

interface Heading { depth: 2 | 3; id: string; html: string; start: number; end: number }

function headings(html: string): Heading[] {
  return [...html.matchAll(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g)].map((m) => ({
    depth: Number(m[1]) as 2 | 3,
    id: /\sid="([^"]*)"/.exec(m[2])?.[1] ?? '',
    html: m[3].trim(),
    start: m.index!,
    end: m.index! + m[0].length,
  }));
}

/** The top-level blocks of a stretch of rendered Markdown: paragraphs, lists, figures, callouts and the like. */
export function blocks(html: string): string[] {
  const out: string[] = [];
  const open = /<([a-z][a-z0-9]*)\b[^>]*>/gi;
  let at = 0;
  while (at < html.length) {
    const rest = html.slice(at);
    const lead = rest.match(/^\s+/)?.[0].length ?? 0;
    if (lead === rest.length) break;
    open.lastIndex = at + lead;
    const tag = open.exec(html);
    if (!tag || tag.index !== at + lead) {
      // Loose text between blocks (Markdown doesn't make any, but don't lose it if it's there).
      const next = html.indexOf('<', at + lead + 1);
      const end = next === -1 ? html.length : next;
      out.push(html.slice(at + lead, end).trim());
      at = end;
      continue;
    }
    const name = tag[1].toLowerCase();
    if (/^(img|hr|br|source|input)$/.test(name) || tag[0].endsWith('/>')) {
      out.push(tag[0]);
      at = tag.index + tag[0].length;
      continue;
    }
    // Find the matching close tag, counting nested tags of the same name (a callout's divs, a list in a list).
    const same = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
    same.lastIndex = tag.index + tag[0].length;
    let depth = 1;
    let end = html.length;
    for (let m = same.exec(html); m; m = same.exec(html)) {
      depth += m[1] ? -1 : 1;
      if (depth === 0) { end = m.index + m[0].length; break; }
    }
    out.push(html.slice(tag.index, end));
    at = end;
  }
  return out.filter(Boolean);
}

const isP = (b: string) => /^<p[\s>]/.test(b);
const isHelp = (b: string) => /^<p class="help">/.test(b);
const isShot = (b: string) => /^<figure class="shot" data-shot=/.test(b);
const isFigure = (b: string) => /^<figure[\s>]/.test(b) && !isShot(b);
const isList = (b: string) => /^<(ul|ol)[\s>]/.test(b);

function shotOf(block: string): Shot {
  const m = /data-shot="([^"]*)" data-alt="([^"]*)"><figcaption>([\s\S]*?)<\/figcaption>/.exec(block);
  return { name: unescapeAttr(m?.[1] ?? ''), alt: unescapeAttr(m?.[2] ?? ''), caption: m?.[3] ?? '' };
}

/** A list's own items, not those of a list inside one. */
export function countItems(list: string): number {
  let depth = 0;
  let count = 0;
  for (const m of list.matchAll(/<(\/?)(ul|ol|li)\b[^>]*>/g)) {
    if (m[2] === 'li') { if (!m[1] && depth === 1) count += 1; continue; }
    depth += m[1] ? -1 : 1;
  }
  return count;
}

function item(where: string, h: Heading, body: string, problems: string[]): ReleaseItem {
  const parts = blocks(body);
  const out: ReleaseItem = { id: h.id, title: h.html, summary: '', help: '', shot: null, figure: '', details: '' };
  if (!parts.length || !isP(parts[0]) || isHelp(parts[0])) {
    problems.push(`${where}: "${plain(h.html)}" needs a paragraph under its heading, the summary the card shows.`);
  } else {
    out.summary = parts.shift()!;
  }
  // The card's head: the summary, then any help links, capture or figure written straight after it, in any order.
  while (parts.length && (isHelp(parts[0]) || isShot(parts[0]) || isFigure(parts[0]))) {
    const part = parts.shift()!;
    if (isHelp(part)) out.help += part;
    else if (isShot(part)) {
      if (out.shot || out.figure) problems.push(`${where}: "${plain(h.html)}" has more than one capture or figure; keep one.`);
      out.shot = shotOf(part);
    } else {
      if (out.shot || out.figure) problems.push(`${where}: "${plain(h.html)}" has more than one capture or figure; keep one.`);
      out.figure = part;
    }
  }
  if (parts.some((p) => isShot(p) || isFigure(p))) {
    problems.push(`${where}: in "${plain(h.html)}", put the capture straight after the summary (or its help line), not in the details.`);
  }
  out.details = parts.join('\n');
  return out;
}

function group(where: string, id: string, title: string, body: string, problems: string[]): ReleaseGroup {
  const parts = blocks(body);
  const name = title ? `"${plain(title)}"` : 'the list';
  if (parts.length !== 1 || !isList(parts[0])) {
    problems.push(`${where}: ${name} should be one list ("- " lines) and nothing else.`);
  }
  const list = parts.filter(isList).join('\n');
  return { id, title, list, count: countItems(list) };
}

/** Reads a release note's rendered HTML into the parts the page draws, with anything that breaks the rules. */
export function readRelease(html: string, where = 'the release note'): ReleaseNotes {
  const problems: string[] = [];
  const notes: ReleaseNotes = { intro: '', new: null, changed: null, smaller: null, fixed: null, problems };
  const all = headings(html);
  const h2s = all.filter((h) => h.depth === 2);
  notes.intro = html.slice(0, h2s[0]?.start ?? html.length).trim();
  for (const h of all) {
    if (h.depth === 3 && !h2s.some((s) => s.start < h.start)) {
      problems.push(`${where}: "${plain(h.html)}" is a ### before any ## section.`);
    }
  }
  const kinds = Object.entries(sectionTitles) as [SectionKind, string][];
  h2s.forEach((h2, i) => {
    const kind = kinds.find(([, title]) => title.toLowerCase() === plain(h2.html).toLowerCase())?.[0];
    if (!kind) {
      problems.push(`${where}: "## ${plain(h2.html)}" isn't a release notes section. Use ${kinds.map(([, t]) => `"## ${t}"`).join(', ')}.`);
      return;
    }
    if (notes[kind]) {
      problems.push(`${where}: "## ${sectionTitles[kind]}" is in the file twice; put everything under one.`);
      return;
    }
    const end = h2s[i + 1]?.start ?? html.length;
    const h3s = all.filter((h) => h.depth === 3 && h.start > h2.start && h.start < end);
    const lead = html.slice(h2.end, h3s[0]?.start ?? end).trim();
    const bodyOf = (j: number) => html.slice(h3s[j].end, h3s[j + 1]?.start ?? end);
    if (kind === 'new' || kind === 'changed') {
      if (!h3s.length) problems.push(`${where}: "## ${sectionTitles[kind]}" needs at least one ### change under it.`);
      if (lead && !h3s.length) problems.push(`${where}: give what's under "## ${sectionTitles[kind]}" a ### heading.`);
      const items = h3s.map((h, j) => item(where, h, bodyOf(j), problems));
      notes[kind] = { id: h2.id, title: h2.html, lead: h3s.length ? lead : '', items };
    } else {
      // A list straight under the heading is one group with no name of its own.
      const groups: ReleaseGroup[] = [];
      if (lead) groups.push(group(where, '', '', lead, problems));
      h3s.forEach((h, j) => groups.push(group(where, h.id, h.html, bodyOf(j), problems)));
      if (!groups.length) problems.push(`${where}: "## ${sectionTitles[kind]}" has nothing under it; leave the heading out.`);
      notes[kind] = { id: h2.id, title: h2.html, lead: '', items: groups };
    }
  });
  return notes;
}

/** How many changes a section holds: its items, or the list items across its groups. The "In this release" counts. */
export function countOf(section: ReleaseSection<ReleaseItem> | ReleaseSection<ReleaseGroup> | null): number {
  if (!section) return 0;
  return (section.items as (ReleaseItem | ReleaseGroup)[]).reduce((sum, x) => sum + ('count' in x ? x.count : 1), 0);
}
