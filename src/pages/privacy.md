---
layout: ../layouts/Doc.astro
title: Privacy
metaTitle: Privacy policy
description: What Residual stores, what leaves your phone, who receives it and why, and how to delete it.
lead: Residual keeps your food and your targets on your iPhone and in your own iCloud. There is no account, no sign-in and no tracking. This page lists everything that leaves your phone, who receives it, and how to delete it.
updated: 29 December 2026
---

Using Residual is also governed by our [Terms of Use](/terms/).

## Who we are

Residual is made and published by Unspecified LLC, an Illinois limited liability company ("we" on this page). Questions about this policy go to [support@residual.fit](mailto:support@residual.fit), or by mail to Unspecified LLC, 9109 Carol Lane, Spring Grove, IL 60081.

## What we never do

- No account and no sign-in.
- No analytics SDK, no advertising identifier, and no tracking across apps or websites.
- We never sell your data or share it for advertising.

Some data does leave your phone so the app can work: requests to Claude, food search, and your email address if you sign up for the newsletter and product updates. Each is described below, with who receives it.

## Age check and your agreement

Residual is for adults 18 and older. Residual asks iOS for your age range using Apple's Declared Age Range feature, and you choose whether to share it. The app uses the range once, on your iPhone, to confirm you're 18 or older. It never stores the range and never sends it to us or anyone else. If you don't share a range, or Apple can't give one, the app asks you to confirm you're 18 or older yourself. It then asks you to accept the [health disclaimer](/health-disclaimer/) and [Terms of Use](/terms/).

Your iPhone keeps only whether the check passed, when, and whether Apple or you confirmed it, plus the date and version of the terms you accepted.

## What the app stores, and where

Your targets, days, meals, foods, pantry, favorites, saved foods and food library are stored on your iPhone (with Apple's SwiftData). When iCloud is on, they sync to your private iCloud database (Apple's CloudKit) so your other devices see them. Only you and your devices can read that database; we cannot.

## What never leaves your iPhone

- **Body measurements.** The age, sex, height, weight and body fat you enter in the target calculator.
- **Nutrition-label photos.** The camera scans barcodes and photographs nutrition labels. A label photo is read on the phone, with Apple Intelligence where the iPhone has it, and is never uploaded. A photo or PDF of a meal plan, and a photo of a recipe, are also read on the phone and never uploaded.
- **Meal names written for you.** Apple Intelligence names meals on the phone.
- **Plans written by Apple Intelligence.** When you don't use Claude, or Claude can't be reached, Apple Intelligence plans the day on the phone, and nothing is sent. On an iPhone without Apple Intelligence, plans are built on the phone from your own foods and Residual's food library.
- **Your age check and agreement record.** Described [above](#age-check-and-your-agreement).

## Planning with Claude

Residual can ask Claude, an AI model made by Anthropic, to draft a day of meals, and to suggest a food to add when your day can't land in range with the foods you have. **The app asks for your permission first**: a one-time question before your first Claude request. If you don't allow it, nothing is sent to Anthropic, and Apple Intelligence plans on your iPhone instead (or, without it, plans are built from your own foods). The same happens whenever Claude can't be reached. You can turn Claude off any time in More → AI planning, which also says what Apple Intelligence does.

When you plan a day with Claude, the app sends:

- **Your targets.** Your daily targets, their ranges, and which matter most to you.
- **The day.** The day being planned. For "the rest of today", also the time of day and what you've already eaten or planned that day (meal and food names, and amounts).
- **Your foods to avoid.** The foods you've told Residual to avoid, including which of them are allergies, so the plan leaves them out.
- **Your pantry.** Up to 50 pantry foods: name, brand, nutrition per 100 g, usual serving, and which meals you've said it's for.
- **Other foods you eat.** Up to 20 foods you've logged, saved or read off a label that aren't in your pantry: name, brand, nutrition per 100 g and usual serving.
- **Your recipes.** Up to 20 dishes you make: their names, nutrition per 100 g, one serving and what's in them.
- **Your saved meals.** Up to 10: their names, notes, foods and amounts, and which meals you've said they're for.
- **Recent meals.** The names of your meals and foods from the last 7 days.
- **How you eat.** What you've written in More → How you eat, and how much variety you want.
- **Your instructions.** Anything you type for the plan, and, when you refine a plan, the current plan.

Those numbers are what a request usually holds. If you name more of your foods, recipes or saved meals in your instructions, those are sent too.

Allergies and foods you avoid can be health information. They're sent to Anthropic only after you agree to use Claude, and only to write your plan.

When you ask Claude to suggest a food to add, the app sends:

- **Where your day lands.** Each target with its range, where the day lands now, and how far short or over it is.
- **The meals ahead.** The meals you haven't eaten yet, with their foods and amounts.
- **Your foods.** Your pantry foods and your foods to avoid, as above.
- **How you eat.** What you've written in More → How you eat.
- **Foods you skipped.** Any suggestions you've already turned down, so they aren't offered again.

**What you type is limited.** Your instructions for a plan are limited in length and are treated only as food preferences. Before anything is sent, the app strips line breaks and markup from them and from food and meal names.

**How it's sent.** Through Apple's Foundation Models framework with App Attest. App Attest proves the request comes from a genuine copy of Residual and gives Anthropic a key for your installation of the app. The request also carries the app version and iOS version, and Anthropic sees your IP address, as any server does. No name, email or account identifier goes with it.

**What it's used for.** Only to write your plan or suggest a food.

**What Anthropic does with it.** Anthropic acts as our service provider (processor) under its commercial terms, which include a data processing agreement and exclude training on this data. How long Anthropic keeps a request is set by [Anthropic's privacy policy](https://www.anthropic.com/legal/privacy).

## Food search and barcode scans

When you search for a food or scan a barcode, the search text or barcode number is sent to [USDA FoodData Central](https://fdc.nal.usda.gov), a public database run by the US government. The app also asks USDA in a few other cases, sending only a food's name or USDA food number:

- **Matching a plan's foods.** When you match a plan's foods to real ones (Match all), the names of those foods are searched. The same goes for a plan or recipe you import, when you match its foods.
- **Filling in details.** For a food you picked from USDA, the app may look up its USDA food number to get its barcode (for pantry foods) or its weight per cup (for drinks).
- **Checking a shared food or meal.** When someone shares foods with you, the app checks each USDA match against USDA before you add it.

Nothing else is sent with these requests.

Residual keeps the last 12 plan requests and their answers on your iPhone, whichever planner wrote them. They never leave it unless you choose More → AI planning → Share Recent Plan Requests and send the file yourself, to us or anyone else. If you send it to us, we keep it like a support email.

## Importing a recipe from a link

When you import a recipe from a link, your iPhone fetches that page from its website. Nothing is sent to us or to Claude: the app reads the recipe's ingredients from the page on your iPhone. When you match an ingredient to a food, its name is searched with USDA, as [above](#food-search-and-barcode-scans). The website sees your IP address and the standard header every app's web requests carry, as it would if you opened the page in a browser. No cookies are kept between imports.

## The newsletter and product updates, only if you sign up

We send two kinds of email: the Residual newsletter, and product updates about what's new in the app. Signing up in the app (More → Newsletter & updates) adds you to both. Signing up at the bottom of this website adds you to the newsletter.

Your email address is sent to this website (hosted on Cloudflare) and on to Loops (loops.so), our mailing-list provider, along with where you signed up and which emails you signed up for. Loops then emails you a link to confirm, and you're subscribed only once you click it, so nobody can sign up an address that isn't theirs. We use your address only to send the newsletter and product updates. It is never linked to anything you log. Every email has an unsubscribe link, and you can ask us to delete your address at any time.

To stop abuse, the sign-up counts attempts from each IP address for a minute and turns away more than a few. That count isn't stored with your email address and isn't kept.

## Writing to support

When you write to us from the app, the email starts with your app version, iOS version and iPhone model filled in, so we can help. You can edit them before you send. We use your message and email address only to answer you.

## Sharing a food or a meal

When you share a food or meal with someone, the shared copy travels inside the file or link: food names, amounts, nutrition, and your daily calorie target so the person receiving it can scale it. In a link it sits after the `#`, which browsers never send to a server. Nothing is stored on this site.

## Subscriptions

Residual Plus, the subscription that includes everything in the app, is bought, managed and cancelled through Apple. Apple handles the payment. We only see whether your subscription is active; we never see your payment details. When a subscription or free trial ends, the app locks until you subscribe again, but the lock screen's … menu still lets you export your data (Export My Data) and restore purchases.

## Checking for updates

When you open Residual, and when you come back to it an hour or more later, it reads one small file from this website, residual.fit/app/ios.json, which says the newest version in the App Store and the oldest version that still works. Nothing is sent with the request; Cloudflare sees your IP address and the standard header every app's web requests carry, as any website does. The app compares the file with its own version on your iPhone, and shows a note when there's an update, or asks you to update when your version no longer works.

## This website

This website is hosted on Cloudflare, which sees visitors' IP addresses like any web host and may keep ordinary server logs. Every page, including its typeface, is served from this domain; nothing is loaded from other sites, and there are no analytics or tracking scripts.

## Who receives data, and how it's protected

- **Apple**: the age check (Declared Age Range), iCloud sync (your private iCloud database), the Foundation Models framework and App Attest that carry plan requests, and subscriptions through the App Store.
- **Anthropic**: plan requests and food suggestions, only when you've allowed Claude (More → AI planning).
- **USDA FoodData Central**: food search text, barcode numbers, the names of foods being matched, and USDA food numbers.
- **A recipe's website**: a request for that one page, only when you import a recipe from its link.
- **Loops**: your email address, where you signed up and which emails you chose, only if you sign up for the newsletter or product updates.
- **Cloudflare**: hosts this website, the newsletter sign-up and the file the app reads to check for updates.

We choose providers whose terms limit their use of your data to providing their service to us. Each one receives only what its job requires.

## How long we keep it, and how to delete it

- **App data** stays on your iPhone and in your iCloud until you delete it. Delete individual items in the app. Delete the app to remove its data from the phone. To remove the iCloud copy, open Settings → your name → iCloud → Manage Storage (or Apps Using iCloud) → Residual.
- **Your email address for the newsletter and product updates** is kept until you unsubscribe or ask us to delete it.
- **Support emails** are kept for up to 2 years so we can follow up, then deleted. Ask and we'll delete yours sooner.
- **Plan requests and food suggestions** are kept by Anthropic as its privacy policy describes. We don't keep a copy unless you send us one. Your iPhone keeps the last 12 plan requests and the answers that came back, so you can share them if a plan went wrong. They stay out of your backups, and More → AI planning → Delete Recent Plan Requests removes them. From version 1.2.0, so does turning off Plan with Claude.

## Withdrawing consent and asking us to delete

- **Stop sending requests to Anthropic**: turn off Claude in More → AI planning. Nothing more is sent. For data already sent, see [Anthropic's privacy policy](https://www.anthropic.com/legal/privacy).
- **Stop the newsletter or product updates**: use the unsubscribe link in any email.
- **Delete anything we hold**: email [support@residual.fit](mailto:support@residual.fit) and we'll delete it.

## Adults only

Residual is for adults 18 and older and is not directed to anyone under 18. We don't knowingly collect data from minors. If you believe a minor has sent us information, such as a support email or newsletter sign-up, write to [support@residual.fit](mailto:support@residual.fit) and we'll delete it.

## A note on health

Residual's numbers are estimates for planning. They are not medical advice; the [health disclaimer](/health-disclaimer/) and our [Terms of Use](/terms/) say what that means.

## Changes to this policy

When this policy changes, we update this page and the date below. Material changes are also noted in the app's release notes.

## Contact

Write to [support@residual.fit](mailto:support@residual.fit), or to Unspecified LLC, 9109 Carol Lane, Spring Grove, IL 60081.
