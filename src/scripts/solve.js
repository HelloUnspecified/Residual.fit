// A small, faithful port of Residual's re-balance (MacroSolver, Mode B) for the page's live demo.
// Rows land one at a time in priority order (calories, protein, carbs, then the floating row), each
// with a dead-band. A day that's off is sized from its plan to land every band, then to reach the numbers
// in the same order, then to stay near the plan (the app since 1.2.0, RES-130; before that it stopped at the
// smallest change that landed the bands). Every open food stays within about half to double its planned
// amount, on a 5 g grid. A day already in range isn't solved at all. Same inputs, same output. No I/O.

export const STEP = 5;

/** A row this close to its number, as a part of its band, is there (MacroSolver.closeEnough). */
const CLOSE_ENOUGH = 0.1;

/** @typedef {{ name: string, per100: [number, number, number], ref: number, max?: number }} Food */
/** @typedef {{ key: 'cal'|'p'|'c'|'f', target: number, tol: number, floats: boolean }} Row */

export function kcal(p, c, f) { return 4 * p + 4 * c + 9 * f; }

function snapUp(g) { return Math.ceil(g / STEP) * STEP; }
function snapDown(g) { return Math.floor(g / STEP) * STEP; }

function macros(foods, grams) {
  let p = 0, c = 0, f = 0;
  foods.forEach((food, i) => {
    const g = grams[i] / 100;
    p += food.per100[0] * g; c += food.per100[1] * g; f += food.per100[2] * g;
  });
  return { p, c, f, cal: kcal(p, c, f) };
}

function rowValue(m, key) { return key === 'cal' ? m.cal : m[key]; }

function hinge(e, tol) { return Math.sign(e) * Math.max(0, Math.abs(e) - tol); }

/** Is `a` better than `b`, compared term by term, the first difference deciding? */
function lexBetter(a, b) {
  for (let i = 0; i < a.length; i++) { if (a[i] < b[i] - 1e-9) return true; if (a[i] > b[i] + 1e-9) return false; }
  return false;
}

/**
 * Re-size the open foods so the day (logged + open) lands every row inside its band, then near its number.
 * @param {Row[]} rows   priority order, targets first, floating rows last
 * @param {{p:number,c:number,f:number}} logged  macros already eaten
 * @param {Food[]} foods open foods with reference grams (the plan)
 * @param {number[]} [current] what the foods are sized to now; a day the solve can't land better keeps it
 * @returns {{ grams: number[], totals: {p:number,c:number,f:number,cal:number}, status: Status }}
 */
export function solve(rows, logged, foods, current) {
  const lo = foods.map((f) => snapUp(Math.max(0.5 * f.ref, Math.min(15, f.ref))));
  const hi = foods.map((f) => snapDown(Math.min(f.max ?? Infinity, 2 * f.ref + STEP)));
  const residual = rows.map((r) => r.target - rowValue({ ...logged, cal: kcal(logged.p, logged.c, logged.f) }, r.key));

  const gaps = (grams) => { const m = macros(foods, grams); return rows.map((r, k) => rowValue(m, r.key) - residual[k]); };
  const missed = (gap) => gap.map((e, k) => (hinge(e, rows[k].tol) / rows[k].tol) ** 2);
  const distant = (gap) => gap.map((e, k) => (hinge(e, rows[k].tol * CLOSE_ENOUGH) / rows[k].tol) ** 2);
  const moved = (grams) => grams.reduce((s, g, j) => s + ((g - foods[j].ref) / Math.max(foods[j].ref, 30)) ** 2, 0);
  const aim = (grams) => { const gap = gaps(grams); return [...missed(gap), ...distant(gap), moved(grams)]; };
  const least = (grams) => { const gap = gaps(grams); return [...missed(gap), moved(grams), ...gap.map((e, k) => (e / rows[k].tol) ** 2)]; };

  // The aimed answer has to land every row at least as well as the smallest change does, and closer; and a day
  // it can't land any better than it stands stays as it is (MacroSolver.aimed).
  const smallest = descend(foods, lo, hi, least), aimed = descend(foods, lo, hi, aim);
  const landing = (grams) => { const gap = gaps(grams); return [...missed(gap), ...distant(gap)]; };
  let x = lexBetter(landing(aimed), landing(smallest)) ? aimed : smallest;
  if (current && x === aimed && !lexBetter(missed(gaps(x)), missed(gaps(current)))) x = current.slice();

  const open = macros(foods, x);
  const totals = { p: logged.p + open.p, c: logged.c + open.c, f: logged.f + open.f };
  totals.cal = kcal(totals.p, totals.c, totals.f);
  return { grams: x, totals, status: forecast(rows, totals) };
}

/**
 * Walk down from the plan on the grid until nothing scores better. The app starts from an exact answer and only
 * tidies it on the grid; this starts from the plan, so it also has to trade three foods at once to get as near.
 */
function descend(foods, lo, hi, score) {
  const clamp = (g, j) => Math.min(hi[j], Math.max(lo[j], g));
  let x = foods.map((f, j) => clamp(snapDown(f.ref), j));
  let best = score(x);
  const steps = [STEP, 2 * STEP, 4 * STEP, 8 * STEP];
  const nudges = [STEP, -STEP, 2 * STEP, -2 * STEP, 4 * STEP, -4 * STEP];
  for (let iter = 0; iter < 400; iter++) {
    let moved = false;
    const take = (y) => { const sc = score(y); if (lexBetter(sc, best)) { x = y; best = sc; moved = true; } };
    // single moves
    for (let j = 0; j < x.length; j++) for (const s of steps) for (const d of [s, -s]) {
      const y = x.slice(); y[j] = clamp(x[j] + d, j); if (y[j] === x[j]) continue;
      take(y);
    }
    // paired moves, so one food can give while another takes
    for (let j = 0; j < x.length; j++) for (let k = 0; k < x.length; k++) if (j !== k) for (const s of steps) {
      const y = x.slice(); y[j] = clamp(x[j] + s, j); y[k] = clamp(x[k] - s, k);
      if (y[j] === x[j] && y[k] === x[k]) continue;
      take(y);
    }
    // three at once, a step or two each, only when nothing smaller helps
    if (!moved) for (let i = 0; i < x.length; i++) for (let j = i + 1; j < x.length; j++) for (let k = j + 1; k < x.length; k++) {
      for (const a of nudges) for (const b of nudges) for (const c of nudges) {
        const y = x.slice(); y[i] = clamp(x[i] + a, i); y[j] = clamp(x[j] + b, j); y[k] = clamp(x[k] + c, k);
        take(y);
      }
    }
    if (!moved) break;
  }
  return x;
}

/** @typedef {{ severity: 'onTrack'|'drifting', worst: null | { key: string, gap: number }, note: null | { key: string, lands: number } }} Status */

/** The forecast judges the targets in priority order; a floating row is never `worst`. */
export function forecast(rows, totals) {
  let worst = null, note = null;
  for (const r of rows) {
    const v = rowValue(totals, r.key);
    const gap = r.target - v;
    if (Math.abs(gap) <= r.tol) continue;
    if (r.floats) { if (!note) note = { key: r.key, lands: v }; continue; }
    if (!worst) worst = { key: r.key, gap };
  }
  return { severity: worst ? 'drifting' : 'onTrack', worst, note };
}

export const LABEL = { cal: 'Calories', p: 'Protein', c: 'Carbs', f: 'Fat' };
export const UNIT = { cal: ' kcal', p: ' g', c: ' g', f: ' g' };
