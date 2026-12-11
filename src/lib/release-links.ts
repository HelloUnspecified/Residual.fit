/**
 * The release notes' help links, checked before every build (scripts/check-release-links.mjs, tests in
 * tests/releases.test.ts). A note links to `/help/<section>/<slug>/` and often to a `#section` of it; the help is
 * rewritten as the app changes, and a renamed heading moves its anchor without a sound, so the check refuses a
 * link to an article that isn't there or a #section the article doesn't have. The ids are worked out from the
 * article's Markdown the way Astro gives its headings ids: github-slugger, one slugger per article, every heading
 * in order, so a repeated heading gets "-1".
 */
import GithubSlugger from 'github-slugger';

/** The text a Markdown heading shows: links to their words, code, emphasis and HTML tags dropped. */
export function headingText(markdown: string): string {
  return markdown
    .replace(/\s+#+\s*$/, '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(^|[^\w])[*_](.+?)[*_](?=[^\w]|$)/g, '$1$2')
    .trim();
}

/** Every heading id an article's page has, from its Markdown (frontmatter and fenced code skipped). */
export function headingIds(markdown: string): Set<string> {
  const slugger = new GithubSlugger();
  const ids = new Set<string>();
  const body = markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
  let fence: string | null = null;
  for (const line of body.split(/\r?\n/)) {
    const marker = line.match(/^\s{0,3}(`{3,}|~{3,})/)?.[1];
    if (marker) {
      if (!fence) fence = marker[0];
      else if (marker[0] === fence) fence = null;
      continue;
    }
    if (fence) continue;
    const heading = line.match(/^\s{0,3}#{1,6}\s+(.*)$/);
    if (heading) ids.add(slugger.slug(headingText(heading[1])));
  }
  return ids;
}

/** Each `/help/…` link in a note's Markdown, with its line, as written. */
export function helpLinks(markdown: string): { href: string; line: number }[] {
  const out: { href: string; line: number }[] = [];
  markdown.split(/\r?\n/).forEach((text, i) => {
    for (const m of text.matchAll(/\]\(\s*<?(\/help\/[^)\s>]*)>?(?:\s+"[^"]*")?\s*\)/g)) out.push({ href: m[1], line: i + 1 });
  });
  return out;
}

/**
 * What's wrong with a note's help links, as sentences; empty when every one is fine. `articles` maps each
 * article's path ("/help/your-food/pantry/") to its heading ids; `sections` holds the help home's section ids.
 */
export function releaseLinkProblems(
  file: string,
  markdown: string,
  articles: Map<string, Set<string>>,
  sections: Set<string> = new Set(),
): string[] {
  const problems: string[] = [];
  for (const { href, line } of helpLinks(markdown)) {
    const at = `${file}:${line}: ${href}`;
    const [path, hash] = href.split('#', 2);
    if (path === '/help/') {
      if (hash && !sections.has(hash)) problems.push(`${at}: the help home has no section "#${hash}".`);
      continue;
    }
    if (!/^\/help\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(path)) {
      problems.push(`${at}: write a help link as the article's full path with both slashes, like /help/your-food/pantry/.`);
      continue;
    }
    const ids = articles.get(path);
    if (!ids) {
      problems.push(`${at}: there's no help article at ${path}.`);
      continue;
    }
    if (hash !== undefined && !ids.has(hash)) {
      problems.push(`${at}: that article has no section "#${hash}". Its sections are ${[...ids].map((id) => `#${id}`).join(', ')}.`);
    }
  }
  return problems;
}
