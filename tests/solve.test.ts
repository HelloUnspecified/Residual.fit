// The home page's port of the app's solver (src/scripts/solve.js), over every lunch the demo's slider can reach.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { solve, forecast, kcal } from '../src/scripts/solve.js';
import { rows, breakfast, lunch, ahead } from '../src/scripts/demo-day.js';

const add = (from: { p: number; c: number; f: number }, foods: any[], grams: number[]) => {
  const t = { p: from.p, c: from.c, f: from.f };
  foods.forEach((x, i) => { const g = grams[i] / 100; t.p += x.per100[0] * g; t.c += x.per100[1] * g; t.f += x.per100[2] * g; });
  return { ...t, cal: kcal(t.p, t.c, t.f) };
};
const plan = ahead.map((f) => f.ref);
const days = Array.from({ length: 61 }, (_, i) => 100 + i * 5).map((chicken) => {
  const logged = add(breakfast, lunch, [chicken, 250, 10]);
  return { chicken, logged, off: forecast(rows as any, add(logged, ahead, plan)).severity !== 'onTrack' };
}).filter((d) => d.off);

test('a day brought back into range lands calories and protein near their numbers, not at the edge', () => {
  let landed = 0;
  for (const { chicken, logged } of days) {
    const { totals, status } = solve(rows as any, logged, ahead as any, plan);
    if (status.severity !== 'onTrack' || chicken > 340) continue; // past that, half of every portion is still too much protein
    landed++;
    assert.ok(Math.abs(totals.cal - 2700) <= 11, `${chicken} g of chicken: ${Math.round(totals.cal)} kcal`);
    assert.ok(Math.abs(totals.p - 210) <= 10, `${chicken} g of chicken: ${Math.round(totals.p)} g protein`);
  }
  assert.ok(landed > 20, `${landed} days landed`);
});

test('no portion goes below half its plan, past double, or past what the app puts in one meal', () => {
  for (const { chicken, logged } of days) {
    solve(rows as any, logged, ahead as any, plan).grams.forEach((g: number, i: number) => {
      const { name, ref, max } = ahead[i];
      assert.ok(g >= ref / 2 && g <= Math.min(max, 2 * ref + 5) && g % 5 === 0, `${chicken} g of chicken: ${name} ${g} g`);
    });
  }
});

test('closing a closed day again moves nothing', () => {
  for (const { logged } of days) {
    const first = solve(rows as any, logged, ahead as any, plan).grams;
    assert.deepEqual(solve(rows as any, logged, ahead as any, first).grams, first);
  }
});

test("the app's screenshot day lands as the app lands it", () => {
  // MacroSolver at 7df1d6d gives 2,104 kcal, 149 P, 222 C, 69 F for this day.
  const f = (per100: number[], ref: number) => ({ name: '', per100, ref });
  const foods = [f([0.148, 15.7, 0.162], 180), f([22.2, 22.3, 51.4], 20), f([10.3, 3.64, 0.37], 150), f([22.1, 0, 12.4], 170), f([2.01, 20.7, 0.15], 220), f([2.38, 7.18, 0.41], 150), f([0, 0, 100], 8)];
  const targets = [{ key: 'cal', target: 2100, tol: 50, floats: false }, { key: 'p', target: 150, tol: 10, floats: false }, { key: 'c', target: 220, tol: 25, floats: false }, { key: 'f', target: 70, tol: 15, floats: true }];
  const { totals } = solve(targets as any, { p: 91.766, c: 146.408, f: 37.304 }, foods as any);
  assert.ok(Math.abs(totals.cal - 2104) <= 5 && Math.abs(totals.p - 149) <= 1 && Math.abs(totals.c - 222) <= 4 && Math.abs(totals.f - 69) <= 2, JSON.stringify(totals));
});
