// The release notes' rules: how a note's rendered Markdown is read into the page (src/lib/releases.ts) and the
// help-link check the prebuild runs (src/lib/release-links.ts). `npm test` (Node 22.18+, which runs TypeScript directly).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { blocks, countItems, countOf, readRelease } from '../src/lib/releases.ts';
import { headingIds, headingText, helpLinks, releaseLinkProblems } from '../src/lib/release-links.ts';

// Rendered the way Astro renders a note: headings with ids, the plugins' classes on help lines and captures.
const note = `
<div class="callout"><span class="callout__title">If you use Residual on more than one iPhone</span><p>Update each of them.</p></div>
<h2 id="whats-new">What’s new</h2>
<h3 id="size-a-food">Size a food</h3>
<p>A beef stick is 32 g.</p>
<p class="help"><a href="/help/your-food/pantry/" class="link help-link">Help: Pantry</a></p>
<figure class="shot" data-shot="04-log" data-alt="Lunch &amp; more"><figcaption></figcaption></figure>
<ul><li>One.</li><li>Two.</li></ul>
<p>After.</p>
<h3 id="try">Try a food</h3>
<p>Only a summary.</p>
<h2 id="also-changed">Also changed</h2>
<h3 id="off-plan">Off plan</h3>
<p>A meal says <span class="chip">Off plan</span>.</p>
<h3 id="in-range">In range</h3>
<p>One rule.</p>
<h2 id="smaller-changes">Smaller changes</h2>
<h3 id="recipes">Recipes</h3>
<ul><li>A. <a class="link help-s" href="/help/x/y/">Help</a></li><li>B.</li></ul>
<h2 id="fixed">Fixed</h2>
<h3 id="sync">Sync</h3>
<ul><li>One.</li><li>Two.</li><li>Three.</li></ul>
<h3 id="crashes">Crashes</h3>
<ul><li>One.</li></ul>
`;

test('a note is read into its sections, cards and groups', () => {
  const r = readRelease(note);
  assert.deepEqual(r.problems, []);
  assert.match(r.intro, /callout/);
  assert.deepEqual(r.new?.items.map((i) => i.id), ['size-a-food', 'try']);
  const [size, tryIt] = r.new!.items;
  assert.equal(size.summary, '<p>A beef stick is 32 g.</p>');
  assert.match(size.help, /Help: Pantry/);
  assert.deepEqual(size.shot, { name: '04-log', alt: 'Lunch & more', caption: '' });
  assert.match(size.details, /^<ul>[\s\S]*<p>After\.<\/p>$/);
  assert.equal(tryIt.details, '');
  assert.equal(r.changed?.items.length, 2);
  assert.deepEqual(r.fixed?.items.map((g) => [g.title, g.count]), [['Sync', 3], ['Crashes', 1]]);
});

test('the counts come from what is written', () => {
  const r = readRelease(note);
  assert.equal(countOf(r.changed), 2);
  assert.equal(countOf(r.smaller), 2);
  assert.equal(countOf(r.fixed), 4);
  assert.equal(countOf(null), 0);
});

test('a section the note leaves out is null, and draws nothing', () => {
  const r = readRelease('<h2 id="fixed">Fixed</h2><ul><li>One.</li></ul>');
  assert.deepEqual(r.problems, []);
  assert.equal(r.new, null);
  assert.equal(r.smaller, null);
  assert.deepEqual(r.fixed?.items.map((g) => [g.title, g.count]), [['', 1]]);
});

test('an unknown section, a card with no summary, and a capture in the details are refused', () => {
  assert.match(readRelease('<h2 id="x">Other changes</h2>').problems.join('\n'), /"## Other changes" isn't a release notes section/);
  assert.match(readRelease('<h2 id="n">What\'s new</h2><h3 id="a">A</h3><ul><li>x</li></ul>').problems.join('\n'), /needs a paragraph under its heading/);
  const late = '<h2 id="n">What\'s new</h2><h3 id="a">A</h3><p>Sum.</p><ul><li>x</li></ul><figure class="shot" data-shot="a" data-alt="b"><figcaption></figcaption></figure>';
  assert.match(readRelease(late).problems.join('\n'), /put the capture straight after the summary/);
  assert.match(readRelease('<h2 id="f">Fixed</h2><h3 id="g">G</h3><p>Words.</p>').problems.join('\n'), /should be one list/);
  assert.match(readRelease('<h2 id="f">Fixed</h2><h2 id="f-1">Fixed</h2>').problems.join('\n'), /in the file twice/);
});

test('blocks keep nested tags whole, and a list counts only its own items', () => {
  assert.deepEqual(blocks('<div class="a"><div>x</div></div>\n<p>y</p>'), ['<div class="a"><div>x</div></div>', '<p>y</p>']);
  assert.equal(countItems('<ul><li>a<ul><li>b</li><li>c</li></ul></li><li>d</li></ul>'), 2);
});

test('heading ids follow github-slugger, as Astro gives them', () => {
  const ids = headingIds('---\ntitle: x\n---\n\n## What "to match" means\n\n## “Update Residual to keep going”\n\n```\n## not a heading\n```\n\n## Newsletter & updates\n\n### What matching carries\n\n## What matching carries\n');
  assert.deepEqual([...ids], ['what-to-match-means', 'update-residual-to-keep-going', 'newsletter--updates', 'what-matching-carries', 'what-matching-carries-1']);
  assert.equal(headingText('Open `More → Help` and [read](/x/) **this**'), 'Open More → Help and read this');
});

const articles = new Map([['/help/your-food/pantry/', new Set(['start-your-pantry', 'size-a-food-by-the-serving'])]]);
const check = (md: string) => releaseLinkProblems('n.md', md, articles, new Set(['your-food']));

test('a help link to a real article and section passes', () => {
  assert.deepEqual(check('[Help: Size](/help/your-food/pantry/#size-a-food-by-the-serving)\n- A. [Help](/help/your-food/pantry/)\n[Help](/help/#your-food)'), []);
});

test('a help link to a missing article, a missing section or a short path fails', () => {
  assert.match(check('[Help](/help/your-food/larder/)').join('\n'), /n\.md:1: \/help\/your-food\/larder\/: there's no help article/);
  assert.match(check('x\n[Help](/help/your-food/pantry/#size-by-serving)').join('\n'), /n\.md:2: .*no section "#size-by-serving"\. Its sections are #start-your-pantry/);
  assert.match(check('[Help](/help/your-food/pantry)').join('\n'), /full path with both slashes/);
  assert.match(check('[Help](/help/#pantry)').join('\n'), /help home has no section "#pantry"/);
});

test('help links are found wherever they sit on a line', () => {
  assert.deepEqual(helpLinks('- A [Help](/help/a/b/) and [x](/pricing/)\n[Help: B](/help/c/d/#e "title")').map((l) => l.href), ['/help/a/b/', '/help/c/d/#e']);
});

test('the real release notes link only to real help', () => {
  const real = new Map<string, Set<string>>();
  for (const file of readdirSync('src/content/help', { recursive: true })) {
    const path = String(file).replace(/\\/g, '/');
    if (path.endsWith('.md')) real.set(`/help/${path.slice(0, -3)}/`, headingIds(readFileSync(`src/content/help/${path}`, 'utf8')));
  }
  for (const file of readdirSync('src/pages/releases').filter((f) => f.endsWith('.md'))) {
    assert.deepEqual(releaseLinkProblems(file, readFileSync(`src/pages/releases/${file}`, 'utf8'), real), [], file);
  }
});
