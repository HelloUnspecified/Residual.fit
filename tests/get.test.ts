// The rules behind residual.fit/get (src/lib/get.ts) and the QR code it draws (src/lib/qr.ts). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaignOf, deviceOf, sourceOf, storeUrl } from '../src/lib/get.ts';
import { qrModules, qrSvgPath } from '../src/lib/qr.ts';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1';
const INSTAGRAM = 'Mozilla/5.0 (iPhone; CPU iPhone OS 27_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 400.0.0.0';
const IPAD = 'Mozilla/5.0 (iPad; CPU OS 27_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Mobile/15E148 Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.1 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36';

test('iPhones and iPads, in-app browsers included, go to the store', () => {
  assert.equal(deviceOf(IPHONE), 'ios');
  assert.equal(deviceOf(INSTAGRAM), 'ios');
  assert.equal(deviceOf(IPAD), 'ios');
});
test('Macs, Android and a missing User-Agent get the page', () => {
  assert.equal(deviceOf(MAC), 'other');
  assert.equal(deviceOf(ANDROID), 'android');
  assert.equal(deviceOf(null), 'other');
});

test('known sources pass, case and spaces aside', () => {
  assert.equal(sourceOf('ig'), 'ig');
  assert.equal(sourceOf(' LI '), 'li');
  assert.equal(sourceOf('web'), 'web');
});
test('unknown or missing sources count as direct', () => {
  assert.equal(sourceOf(null), 'direct');
  assert.equal(sourceOf(''), 'direct');
  assert.equal(sourceOf('tiktok'), 'direct');
  assert.equal(sourceOf('ig&ct=spam'), 'direct');
});
test('a QR visit is its own campaign', () => {
  assert.equal(campaignOf('li', false), 'li');
  assert.equal(campaignOf('li', true), 'li-qr');
});

test('with a provider token, the store link is a campaign link', () => {
  const url = new URL(storeUrl('6782665400', '123456', 'ig'));
  assert.equal(url.hostname, 'apps.apple.com');
  assert.equal(url.pathname, '/app/apple-store/id6782665400');
  assert.equal(url.searchParams.get('pt'), '123456');
  assert.equal(url.searchParams.get('ct'), 'ig');
  assert.equal(url.searchParams.get('mt'), '8');
});
test('without one, it is the plain store link', () => {
  assert.equal(storeUrl('6782665400', '', 'ig'), 'https://apps.apple.com/app/id6782665400');
});

// The encoder was checked by decoding its output with OpenCV's QR reader at every version it supports; these
// tests keep its structure from drifting.
test('the QR code is the right size for its version', () => {
  assert.equal(qrModules('A').length, 21); // version 1
  assert.equal(qrModules('https://residual.fit/get?src=direct&qr=1').length, 29); // version 3
  assert.throws(() => qrModules('x'.repeat(200)));
});
test('every QR code has its three finder patterns', () => {
  const m = qrModules('https://residual.fit/get?src=li&qr=1');
  const n = m.length;
  const finder = (x0: number, y0: number) => {
    for (let y = 0; y < 7; y++) {
      for (let x = 0; x < 7; x++) {
        const ring = Math.max(Math.abs(x - 3), Math.abs(y - 3));
        assert.equal(m[y0 + y][x0 + x], ring !== 2, `finder at ${x0},${y0}, module ${x},${y}`);
      }
    }
  };
  finder(0, 0);
  finder(n - 7, 0);
  finder(0, n - 7);
});
test('the SVG has a four-module quiet zone', () => {
  const { size, d } = qrSvgPath('A');
  assert.equal(size, 29);
  assert.match(d, /^M4 4h1v1h-1z/);
});
