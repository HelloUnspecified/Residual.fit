---
paths:
  - src/pages/releases/**
  - src/layouts/Release.astro
  - src/components/release/**
  - src/lib/releases.ts
  - src/lib/release-markdown.mjs
  - src/lib/release-links.ts
  - src/styles/release.css
  - scripts/check-release-links.mjs
---

# Writing release notes

Each version's notes are one plain Markdown file, `src/pages/releases/<version>.md`, served at `/releases/<version>/`. The app's update screen links to these addresses, so a file is never renamed or moved. The page's shape comes from the headings; there are no components or classes to learn. `layouts/Release.astro` draws it, `src/lib/releases.ts` reads it, and the build fails with what to change if a note doesn't fit.

## The frontmatter

```yaml
layout: ../../layouts/Release.astro
title: Residual 1.1.0                      # the h1 shows the version on its own
metaTitle: What's new in Residual 1.1.0
description: One sentence for search and link previews.
lead: The paragraph under the title.
released: 4 December 2026                  # the day it reached the App Store; add it the first edit after release
updated: 11 December 2026                  # bump on every edit; "Last updated" at the foot
highlights:                                # two to four; the roadmap's Shipped row (see roadmap.md)
  - Foods that come in pieces are planned and re-sized in whole servings.
```

The top of the page shows `released`, or `updated` until there is a `released`.

## The body

```markdown
> [!NOTE] If you use Residual on more than one iPhone
>
> Update each of them. …

## What's new

### Size a food by the serving

A beef stick is 32 g. No plan should ask for 50 g of one, and until now Residual would.

[Help: Size a food by the serving](/help/your-food/pantry/#size-a-food-by-the-serving)

![What the screen shows, in words.](shot:04-log)

- The bullets, and any paragraphs after them, fold into "The details".

## Also changed

### Off plan, and when it matters

(The same parts as a card above, drawn as a row in one shared card.)

## Smaller changes

### Recipes and saved meals

- One line each. [Help](/help/your-food/recipes/)

## Fixed

### Sync and your data

- One fix a line.
```

- **Sections** are these four `##` headings, in this order, written exactly so. Leave out any a release doesn't have; it draws nothing, and its count drops out of "In this release". Any other `##` fails the build.
- **What's new** is two to four `###` cards, usually the `highlights`. They're listed as jump links under the lead. **Also changed** is for real changes that are less headline.
- **In a card or row**, the first paragraph is the summary that's always on screen. A help line, a capture or a figure written straight after it stays on the card. Everything after those folds into **The details**, in the order written.
- **Smaller changes** and **Fixed** are a `###` group name and a list, nothing else. Group by where things are in the app ("Meals and logging"), and by what broke for fixes ("Sync and your data", "Crashes"). The first Fixed group is open, so put the one people most need there. A list with no `###` above it is one group with no name.
- **The counts** ("4 more changes", "9 smaller ones", "24 fixes") are worked out from the file. Never type them.
- **Before the first `##`**, only the callout: `> [!NOTE] Title`, a line with just `>`, then the text, as in the help.
- **Nothing after Fixed.** The layout draws the close itself: "Something wrong? Support reaches us.", links to the other notes and the roadmap, and "Last updated". A paragraph after the last list fails the build.

## Links, captures and labels

- `[Help: <the heading of the help section>](/help/<section>/<slug>/#<heading-id>)` on a line of its own is a card's help line; a second one later in the card stays in its details. `[Help](/help/…)` at the end of a list item is the small inline link. The ids are the help's (`.claude/rules/help.md`). **The build checks every `/help/` link** (`scripts/check-release-links.mjs`): the article must exist and have that `#section`. If a help heading is renamed, fix the note.
- `![What the screen shows](shot:04-log)` is a capture from `src/assets/shots/`, as in the help, one per card at most. A capture listed in `crops` in `src/components/release/Capture.astro` is shown through a window on the part the card is about; any other is the whole screen in the phone. Use a capture only if everything it shows is true in this version. When a new set of captures replaces the files, copy the frames the last version's notes use into `src/assets/shots/<version>/` first and point those notes at them (`shot:1.1.0/04-log`), so old notes keep showing the app they describe.
- `` `More → AI planning` `` in backticks is a place in the app, in bold, its arrows kept. A single label in backticks, `` `Off plan` ``, is drawn as the app's amber chip: use it only for Off plan, since amber means the day is off, as on Today.
- HTML is for the rare figure that's text, like 1.1.0's "50 g → 1 stick" (`<figure class="figure-nums">`, styled in `src/styles/release.css`). Keep it to that.

## The words

The site's plain voice, and the app's own words for labels and buttons, as in the help. Never reword a published sentence to fit the layout; move it.

## Check it

`fnm exec --using=.node-version npm test`, then `npm run build` (sandbox off: it binds a local port). Look at the page at 375px and on a desktop, light and dark. The roadmap's Shipped row reads the same file, so check `/roadmap/` too.
