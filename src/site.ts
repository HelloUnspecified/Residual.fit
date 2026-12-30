// One place for the facts the site repeats. Change them here before launch.

// The app's numeric Apple ID (App Store Connect → App Information → Apple ID; the store page is
// apps.apple.com/us/app/residual-ai-macro-planner/id6782665400). It turns on every App Store button, the
// Safari Smart App Banner and the App Store link in the structured data. Left empty, the site links a
// placeholder and leaves both out, so nothing published points at a store page that doesn't exist.
// The link has no storefront (/us/) so Apple sends each visitor to their own country's store.
const appStoreId = '6782665400';

// The developer account's provider token for App Store campaign links (App Store Connect → App Analytics →
// Campaigns → Generate a campaign link; it's the `pt` value). residual.fit/get (src/pages/get.astro) adds it with a
// campaign token per source, so installs from each post show up by source. Left empty, /get sends visitors to the
// plain store link and nothing is counted by campaign.
const appStoreProviderToken = '';

export const site = {
  name: 'Residual',
  tagline: 'A day of eating, solved.',
  // The home page's <title>: the brand line plus the words people search for. Keep it near 60 characters.
  homeTitle: 'Residual: the macro meal planner and tracker for iPhone',
  // The default meta description. Keep it under about 160 characters so search results show it whole.
  description:
    'An iPhone macro planner and tracker. Plan from your own food, log against it, and when real food doesn\'t match, the same meals re-size to keep you on target.',
  // One plain sentence that says what Residual is: the definition answer engines and link previews quote.
  definition:
    'Residual is an iPhone meal planner and tracker for people who eat to calorie and macro targets: it builds a plan that hits them, and as you log what you actually ate, a deterministic solver re-sizes the meals still ahead so the day lands inside your ranges.',
  appStoreId,
  appStoreProviderToken,
  appStoreLive: appStoreId !== '',
  appStoreUrl: appStoreId ? `https://apps.apple.com/app/id${appStoreId}` : 'https://apps.apple.com/app/residual/id0000000000',
  supportEmail: 'support@residual.fit',
  // Where writers reach Clark: the press page's contact (an alias of the same inbox).
  pressEmail: 'press@residual.fit',
  minimumOS: 'iOS 27',
  // Residual Plus starts with a free trial this long (App Store Connect → the subscription's introductory offer).
  trialDays: 14,
  // Residual Plus, in US dollars on the App Store's price grid. Every plan has everything and the same trial.
  // The pricing page works out each plan's monthly and daily cost from these, so change them only here.
  plans: [
    { name: 'Monthly', price: 14.99, months: 1, per: 'a month' },
    { name: 'Quarterly', price: 39.99, months: 3, per: 'every 3 months' },
    { name: 'Annual', price: 124.99, months: 12, per: 'a year' },
  ],
  // The public roadmap's address. The compare pages point at it where Residual doesn't do something yet but plans
  // to (Apple Health, more food sources). Set to null and they say "planned for a later version" as plain text
  // instead, which is how they shipped before the roadmap page existed.
  roadmapUrl: '/roadmap/' as string | null,
  developer: 'Clark Sell',
  // The company that publishes Residual: the footer's copyright and maker line. The Terms and the privacy policy
  // name it too, with its mailing address, in their own Markdown.
  publisher: 'Unspecified LLC',
  // The maker's Instagram: the workouts and the health journey behind the app, linked from the founder note.
  instagram: { handle: 'theclarksell', url: 'https://www.instagram.com/theclarksell/' },
  // What the app does, as short claims, for structured data and llms.txt. Keep them true to the app.
  features: [
    'Daily targets for calories, protein, carbs and fat, each with its own plus-or-minus range and a landing order you set; any of them may float',
    'A TDEE calculator that works out targets from your body, activity and goal, or enter your own',
    'Day plans drafted by Claude from your pantry, saved meals and instructions, only if you allow it',
    "Planning with Apple Intelligence on your iPhone, or from your pantry and saved foods, when Claude is off or can't be reached",
    'Only plan from my pantry: a switch that keeps every food in the plan to what you have',
    'Plan any day ahead, and copy a meal across the next two weeks at once: every day, weekdays or weekends',
    'Log what you actually ate; the plan is never overwritten',
    'Close the residual: a deterministic solver re-sizes the meals still ahead to get the day into range, then as close to your targets as it can',
    'One ring with five gauges you tap through: eaten, landing, left, plan and clock',
    'A sentence that says where the day will land before you eat it, and one button for what to do next',
    'Six widgets for the Home Screen and the Lock Screen: Landing, Clock, Next Up, Eaten, Left and Plan',
    'Foods matched to USDA FoodData Central, with barcode scanning and on-device Nutrition Facts label reading',
    'Recipes: a dish from weighed ingredients becomes one food you can plan, log and share',
    'Foods to avoid, allergies included, kept out of plans by name',
    'A grocery list from every planned day, by aisle',
    "Share a meal by link or AirDrop, sized to the other person's targets",
    'Portions stored in grams, shown in grams, ounces, cups, tablespoons, teaspoons, millilitres, fluid ounces or servings',
    'Private iCloud sync, no account, no tracking',
    'CSV export of eaten and planned grams for a spreadsheet, a coach or a dietitian',
  ],
};
