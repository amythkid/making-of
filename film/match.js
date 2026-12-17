// Which piece of version A became which piece of version B?
const area = r => r[2] * r[3], mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
export const dist = (a, b) => Math.hypot(mid(a)[0] - mid(b)[0], mid(a)[1] - mid(b)[1]);
const words = t => new Set((t || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean));
const overlap = (a, b) => { if (!a.size || !b.size) return 0; let n = 0; for (const w of a) if (b.has(w)) n++; return n / (a.size + b.size - n); };
const size = (a, b) => Math.min(a[2], b[2]) / Math.max(a[2], b[2]) * Math.min(a[3], b[3]) / Math.max(a[3], b[3]);

// The words sitting beside each piece of text or icon: how we tell one "Cursor" from another.
function neighbours(L) {
  const ink = L.filter(q => q.k === 'ink');
  for (const q of ink) if (!q.near) { q.near = new Set(); const [x, y] = mid(q.r); for (const o of ink) if (o !== q && !o.m && Math.abs(mid(o.r)[1] - y) < 30 && Math.abs(mid(o.r)[0] - x) < 280) for (const w of words(o.t)) q.near.add(w); }
}
export function match(A, B) {
  neighbours(A); neighbours(B); const count = L => { const c = {}; for (const q of L) if (q.k === 'ink') c[q.t] = (c[q.t] || 0) + 1; return c; }, ca = count(A), cb = count(B);
  const ua = new Set(A.keys()), ub = new Set(B.keys()), pairs = [];
  const take = (i, j) => { if (ua.has(i) && ub.has(j)) { pairs.push([i, j]); ua.delete(i); ub.delete(j); } };
  // same words or picture: nearest first, so repeated labels don't swap places
  const pass = (score, min) => {
    const c = []; for (const i of ua) for (const j of ub) if (A[i].k === B[j].k) { const s = score(A[i], B[j]); if (s >= min) c.push([s, i, j]); }
    c.sort((x, y) => y[0] - x[0]).forEach(([, i, j]) => take(i, j));
  };
  const near = (a, b) => 1 - Math.min(1, dist(a.r, b.r) / 1600);
  pass((a, b) => { if (a.k !== 'ink' || a.t !== b.t || !a.t) return 0; const n = overlap(a.near, b.near), d = dist(a.r, b.r), unique = ca[a.t] === 1 && cb[b.t] === 1 && !a.m;
    return unique || n > .3 || d < (a.m ? 12 : 60) ? 1 + n * 1.2 + near(a, b) : 0; }, 1);
  pass((a, b) => a.k === 'box' && (a.id ? a.id === b.id : a.p === b.p && size(a.r, b.r) > .5) ? 1 + size(a.r, b.r) + near(a, b) : 0, 1);
  for (const q of [...A, ...B]) q.w ??= words(q.t);
  pass((a, b) => a.k === 'box' ? overlap(a.w, b.w) * .7 + size(a.r, b.r) * .3 : 0, .5);
  pass((a, b) => a.k === 'box' && !a.w.size && !b.w.size ? size(a.r, b.r) * .6 + near(a, b) * .4 : 0, .85);
  // edited copy: "Needs you 14" became "Needs you 11"
  pass((a, b) => a.k === 'ink' && !a.m && !b.m && a.t !== b.t && dist(a.r, b.r) < 420 ? overlap(a.w, b.w) * .6 + (a.p === b.p ? .25 : 0) + near(a, b) * .15 : 0, .45);
  return { pairs, left: [...ua], entered: [...ub] };
}

const same = (a, b) => a.t === b.t && dist(a.r, b.r) < 1.5 && Math.abs(a.r[2] - b.r[2]) < 2 && Math.abs(a.r[3] - b.r[3]) < 2 && (a.c || []).every((v, i) => Math.abs(v - b.c[i]) < 4);
// How big the change feels (0..1) and where it happened.
export function change(A, B, m, W, H) {
  const rs = [...m.left.map(i => A[i].r), ...m.entered.map(i => B[i].r), ...m.pairs.filter(([i, j]) => !same(A[i], B[j])).flatMap(([i, j]) => [A[i].r, B[j].r])].filter(r => area(r) < W * H * .8);
  if (!rs.length) return { size: 0, box: null };
  const x = Math.min(...rs.map(r => r[0])), y = Math.min(...rs.map(r => r[1])), X = Math.max(...rs.map(r => r[0] + r[2])), Y = Math.max(...rs.map(r => r[1] + r[3]));
  return { size: Math.min(1, rs.reduce((s, r) => s + Math.sqrt(area(r)), 0) / 9000), box: [x, y, X - x, Y - y] };
}

// Time for each step: big changes get longer, the middle runs quick, the first and last versions breathe.
export function plan(changes, seconds) {
  const n = changes.length, OUT = 5.5, w = changes.map((c, i) => {
    const u = n < 2 ? 0 : i / (n - 1), pace = 1 + .7 * Math.exp(-u * 9) + .7 * Math.exp(-(1 - u) * 9); return (.35 + 1.25 * Math.sqrt(c.size)) * pace; });
  const sum = w.reduce((a, b) => a + b, 0), room = Math.max(n * .3, seconds - OUT); let t = 0;
  const steps = w.map(x => { const d = x / sum * room, s = { t, morph: Math.min(1.5, d * .72), d }; t += d; return s; });
  return { steps, body: t, total: t + OUT };
}
