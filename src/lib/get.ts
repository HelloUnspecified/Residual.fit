// The rules behind residual.fit/get (src/pages/get.astro), the one download link the posts, ads and bio use.
// Kept apart from the page so `npm test` can check them (tests/get.test.ts).
//
// - An iPhone or iPad goes straight to the App Store: on a phone, every step before the Get button costs installs.
// - Everything else (a Mac, a PC, Android) sees the download page, with a QR code to scan with an iPhone.
// - `?src=` names where the visitor came from. It becomes the App Store campaign token (`ct`), so App Analytics
//   counts installs by source. Only the sources below are accepted; anything else counts as `direct`, so a
//   mistyped or made-up value can't add a campaign. `&qr=1` marks a visit from the page's own QR code.

/** The sources a link may name: Instagram, LinkedIn, the site itself, and none. */
export const SOURCES = ['ig', 'li', 'web', 'direct'] as const;
export type Source = (typeof SOURCES)[number];

export function sourceOf(value: string | null): Source {
  const v = (value ?? '').trim().toLowerCase();
  return (SOURCES as readonly string[]).includes(v) ? (v as Source) : 'direct';
}

/** The campaign token App Analytics records: the source, plus `-qr` when the visit came from the page's QR code. */
export function campaignOf(source: Source, fromQr: boolean): string {
  return fromQr ? `${source}-qr` : source;
}

export type Device = 'ios' | 'android' | 'other';

/**
 * What the visitor is on, from the User-Agent. iPadOS Safari reports itself as a Mac by default, so an iPad can
 * land on the download page; the page's small script sends a touch-screen "Mac" on to the store.
 */
export function deviceOf(userAgent: string | null): Device {
  const ua = userAgent ?? '';
  if (/\b(iPhone|iPad|iPod)\b/.test(ua)) return 'ios';
  if (/\bAndroid\b/.test(ua)) return 'android';
  return 'other';
}

/**
 * The App Store address for a campaign. With the provider token (App Store Connect → App Analytics → Campaigns),
 * it's a campaign link: `pt` names the developer account and `ct` the campaign. Without it, the plain store link,
 * since a `ct` without a `pt` isn't counted anyway.
 */
export function storeUrl(appStoreId: string, providerToken: string, campaign: string): string {
  if (!providerToken) return `https://apps.apple.com/app/id${appStoreId}`;
  const params = new URLSearchParams({ pt: providerToken, ct: campaign, mt: '8' });
  return `https://apps.apple.com/app/apple-store/id${appStoreId}?${params}`;
}
