// Checks the release notes' help links before every build (npm "prebuild"). The app's update screen sends people
// to these notes, and their help links land on sections of articles that get rewritten as the app changes, so a
// link to a missing article or a renamed #section would quietly drop the reader at the wrong place. The rules
// live in src/lib/release-links.ts, where tests/releases.test.ts checks them; this reads the files and applies them.
import { readdirSync, readFileSync } from 'node:fs';
import { headingIds, releaseLinkProblems } from '../src/lib/release-links.ts';

const root = new URL('../', import.meta.url);
const helpDir = new URL('src/content/help/', root);
const releasesDir = new URL('src/pages/releases/', root);

// Every help article, /help/<section>/<slug>/, with the ids of its headings.
const articles = new Map();
for (const file of readdirSync(helpDir, { recursive: true })) {
  const path = String(file).replace(/\\/g, '/');
  if (!path.endsWith('.md')) continue;
  articles.set(`/help/${path.slice(0, -3)}/`, headingIds(readFileSync(new URL(path, helpDir), 'utf8')));
}
// The help home's sections are its folders (/help/#your-food).
const sections = new Set([...articles.keys()].map((path) => path.split('/')[2]));

const notes = readdirSync(releasesDir).filter((file) => file.endsWith('.md'));
const problems = notes.flatMap((file) =>
  releaseLinkProblems(`src/pages/releases/${file}`, readFileSync(new URL(file, releasesDir), 'utf8'), articles, sections),
);

if (problems.length) {
  for (const why of problems) console.error(why);
  console.error('A release note links to help that isn\'t there. Fix the link, or the heading it points at.');
  process.exit(1);
}

const links = notes.reduce((sum, file) => sum + (readFileSync(new URL(file, releasesDir), 'utf8').match(/\]\(\/help\//g) ?? []).length, 0);
console.log(`release notes: ${notes.length} notes, ${links} help links, all to real articles and sections`);
