// Draws any moment of the film on a canvas. Same code for the player and the rendered video.
import { match, change, plan } from './match.js';
export const W = 1920, H = 1080; 
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, mixA = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const out = t => 1 - (1 - t) ** 4, io = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2, col = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${c[3] * a})`;
const FONT = '"Inter",system-ui,sans-serif', INK = '#161616', MID = '#767676';
import { STYLES, rr, clean } from './styles.js'; export { clean };

export async function open(base, seconds = 40, style = 'studio') {
  const cap = await (await fetch(`${base}/capture.json`)).json(), steps = cap.log.filter(e => e.id), PX = 2;
  for (const s of steps) s.snap = await (await fetch(`${base}/shots/${s.id}.json`)).json();
  const none = { items: [], page: steps[0].snap.page };
  const trans = steps.map((s, i) => { const A = i ? steps[i - 1].snap : none, m = match(A.items, s.snap.items); return { A, B: s.snap, m, c: change(A.items, s.snap.items, m, cap.width, cap.height) }; });
  const tl = plan(trans.map(t => t.c), seconds), N = steps.length;
  // What kind of change each version made, for the keyframe rows.
  const moved = (a, b) => Math.hypot(a.r[0] - b.r[0], a.r[1] - b.r[1]) > 3 || Math.abs(a.r[2] - b.r[2]) > 3 || Math.abs(a.r[3] - b.r[3]) > 3;
  const hue = (a, b) => a.c && b.c && a.c.some((v, k) => Math.abs(v - b.c[k]) > (k === 3 ? .15 : 18));
  const kinds = trans.map((t, i) => !i ? { layout: 1, content: 1, colour: 1 } : {
    layout: t.m.pairs.filter(([a, b]) => moved(t.A.items[a], t.B.items[b])).length > 3,
    content: t.m.left.length + t.m.entered.length > 2,
    colour: t.A.page.some((v, k) => Math.abs(v - t.B.page[k]) > 10) || t.m.pairs.filter(([a, b]) => t.A.items[a].k === 'box' && hue(t.A.items[a], t.B.items[b])).length > 2 });
  const multiYear = new Date(steps[0].date).getFullYear() !== new Date(steps[N - 1].date).getFullYear(), groups = [];
  steps.forEach((s, k) => { const d = new Date(s.date), key = multiYear ? String(d.getFullYear()) : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), last = groups[groups.length - 1];
    if (last && last.label === key) { last.b = k; last.t1 = k + 1 < N ? tl.steps[k + 1].t : tl.body; last.count = s.n - last.n0; }
    else groups.push({ label: key, a: k, b: k, t0: tl.steps[k].t, t1: k + 1 < N ? tl.steps[k + 1].t : tl.body, n0: steps[k - 1]?.n ?? 0, count: s.n - (steps[k - 1]?.n ?? 0) }); });
  const busy = steps.map((s, i) => Math.log1p(Math.max(0, s.n - (steps[i - 1]?.n ?? 0)) / tl.steps[i].d)), busyMax = Math.max(...busy, 1e-6);

  // images, loaded just in time
  const cache = new Map(), got = new Map();
  const img = k => { if (!cache.has(k)) cache.set(k, fetch(`${base}/shots/${k}.png`).then(r => r.blob()).then(createImageBitmap).then(b => (got.set(k, b), b)).catch(() => null)); return cache.get(k); };
  const need = i => { const s = steps[i]; return s ? [`${s.id}.full`, `${s.id}.ink`, ...s.snap.items.filter(q => q.tex).map(q => `${s.id}.t${q.tex}`)] : []; };
  const index = T => { let i = 0; while (i < N - 1 && T >= tl.steps[i + 1].t) i++; return i; };
  async function ready(T) {
    const i = index(T), keep = new Set([i - 1, i, i + 1, i + 2, ...(T > tl.body - 2 ? [0] : [])].flatMap(need)); for (const k of [...cache.keys()]) if (!keep.has(k)) { got.get(k)?.close(); got.delete(k); cache.delete(k); }
    [i + 1, i + 2].flatMap(need).forEach(img); await Promise.all([i - 1, i, ...(T > tl.body - .5 ? [0, N - 1] : [])].flatMap(need).map(img));
  }

  // camera: leans towards small changes, stays back for big ones; blurred over time so it never snaps
  const HZ = 60, cam = []; { const raw = []; for (let f = 0; f <= tl.total * HZ; f++) { const T = f / HZ + .25, i = index(Math.min(T, tl.body - .01)), b = trans[i].c.box; let z = 1, x = cap.width / 2, y = cap.height / 2;
      if (i && T < tl.body - 1 && b) { const s = clamp(Math.min(cap.width / (b[2] + 340), cap.height / (b[3] + 240)), 1, 1.7); if (s > 1.12) { z = s; x = b[0] + b[2] / 2; y = b[1] + b[3] / 2; } } raw.push([z, x, y]); }
    const R = Math.round(HZ * .9), w = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-(((i - R) / (R / 2.4)) ** 2) / 2)), ws = w.reduce((a, b) => a + b);
    for (let f = 0; f < raw.length; f++) { const o = [0, 0, 0]; for (let k = -R; k <= R; k++) { const q = raw[clamp(f + k, 0, raw.length - 1)]; for (let j = 0; j < 3; j++) o[j] += q[j] * w[k + R]; } cam.push(o.map(v => v / ws)); } }

  function piece(g, id, q, r, a) { // one element, photographed in version `id`, drawn at r
    if (a < .004 || r[2] < .5 || r[3] < .5) return; g.globalAlpha = a;
    if (q.k === 'ink') { const b = got.get(`${id}.ink`); if (!b) return; const p = 4, x = Math.max(0, q.r[0] - p), y = Math.max(0, q.r[1] - p), X = Math.min(cap.width, q.r[0] + q.r[2] + p), Y = Math.min(cap.height, q.r[1] + q.r[3] + p), kx = r[2] / q.r[2], ky = r[3] / q.r[3];
      g.drawImage(b, x * PX, y * PX, (X - x) * PX, (Y - y) * PX, r[0] - (q.r[0] - x) * kx, r[1] - (q.r[1] - y) * ky, (X - x) * kx, (Y - y) * ky); }
    else { if (q.sh && q.c[3] > .5) { g.shadowColor = 'rgba(0,0,0,.10)'; g.shadowBlur = 18; g.shadowOffsetY = 4; }
      if (q.tex) { const b = got.get(`${id}.t${q.tex}`); if (b) { g.save(); rr(g, r, q.rad); g.clip(); g.drawImage(b, ...r); g.restore(); } } else if (q.c[3] > .02) { rr(g, r, q.rad); g.fillStyle = col(q.c); g.fill(); } g.shadowColor = 'transparent'; g.shadowBlur = g.shadowOffsetY = 0;
      if (q.b) { const [t, ri, bo, l] = q.b; if (t && ri && bo && l) { rr(g, [r[0] + t / 2, r[1] + t / 2, r[2] - t, r[3] - t], q.rad); g.lineWidth = t; g.strokeStyle = col(q.bc); g.stroke(); } else { g.fillStyle = col(q.bc); if (t) g.fillRect(r[0], r[1], r[2], t); if (bo) g.fillRect(r[0], r[1] + r[3] - bo, r[2], bo); if (l) g.fillRect(r[0], r[1], l, r[3]); if (ri) g.fillRect(r[0] + r[2] - ri, r[1], ri, r[3]); } } }
    g.globalAlpha = 1;
  }
  const full = (g, id, a) => { const b = got.get(`${id}.full`); if (b && a > .004) { g.globalAlpha = a; g.drawImage(b, 0, 0, cap.width, cap.height); g.globalAlpha = 1; } };

  // the interface between version i-1 and i, p = 0..1
  function morph(g, i, p) {
    const t = trans[i], idB = steps[i].id, idA = steps[i - 1]?.id; if (p >= 1) return full(g, idB, 1);
    const A = t.A.items, B = t.B.items, at = y => { const d = clamp(y / cap.height) * .12; return io(clamp((p - d) / .88)); }; // top to bottom ripple
    g.fillStyle = col(mixA(t.A.page, t.B.page, io(p))); g.fillRect(0, 0, cap.width, cap.height);
    const from = new Map(t.m.pairs.map(([a, b]) => [b, a])), ops = [];
    for (const a of t.m.left) ops.push([A[a].z, A[a].o - .5, () => { const q = A[a], e = clamp(p / .45); piece(g, idA, q, q.r, q.k === 'box' && q.tex && q.r[2] > cap.width * .9 ? 1 - io(p) : 1 - e * e); }]);
    B.forEach((b, j) => ops.push([b.z, b.o, () => {
      if (!from.has(j)) { const e = out(clamp((p - .28 - clamp(b.r[1] / cap.height) * .3) / .42)), k = mix(.94, 1, e), r = b.r; return piece(g, idB, b, [r[0] + r[2] * (1 - k) / 2, r[1] + r[3] * (1 - k) / 2 + (1 - e) * 14, r[2] * k, r[3] * k], e); }
      const a = A[from.get(j)], e = at(Math.min(a.r[1], b.r[1])), r = mixA(a.r, b.r, e);
      if (a.k === 'box' && !a.tex && !b.tex) return piece(g, idB, { ...b, c: mixA(a.c, b.c, e), rad: mix(a.rad, b.rad, e), b: e > .5 ? b.b : a.b, bc: mixA(a.bc, b.bc, e) }, r, 1);
      const same = a.t === b.t && Math.abs(a.r[2] / a.r[3] - b.r[2] / b.r[3]) < .06 * b.r[2] / b.r[3];
      if (same && a.k === 'ink') { piece(g, idA, a, r, 1 - clamp((e - .3) / .4)); return piece(g, idB, b, r, clamp((e - .1) / .4)); }
      const flat = q => q.k === 'ink' && !q.m ? [r[0], r[1], q.r[2], q.r[3]] : r; // reflowed text keeps its size
      const box = a.k === 'box', s = a.t === b.t; // edited words swap cleanly: old out, then new in. Pictures and panels overlap so nothing flashes
      piece(g, idA, a, flat(a), box ? 1 - clamp((e - .6) / .3) : 1 - clamp((e - (s ? .25 : .08)) / .35)); piece(g, idB, b, flat(b), box ? clamp((e - .2) / .4) : clamp((e - (s ? .3 : .45)) / .4));
    }]));
    ops.sort((x, y) => x[0] - y[0] || x[1] - y[1]).forEach(o => o[2]());
    if (i) full(g, idA, 1 - clamp(p / .07)); full(g, idB, clamp((p - .88) / .12)); // real screenshots at both ends
  }
  // The style: its stage, window and timeline around the app. Small thumbnails for styles that show a filmstrip.
  const thumbs = [], S = (STYLES[style] || STYLES.editor)({ steps, cap, tl, index, N, groups, busy, busyMax, kinds, style, thumb: q => thumbs[q] });
  if (S.thumbs) await Promise.all(steps.map(async (s, q) => { try { thumbs[q] = await createImageBitmap(await (await fetch(`${base}/shots/${s.id}.full.png`)).blob(), { resizeWidth: 164, resizeHeight: Math.round(164 * cap.height / cap.width), resizeQuality: 'high' }); } catch {} }));
  function frame(g, x, y, w, h, rad, draw, a = 1, closing = 0) {
    const F = S.frame, shadow = closing > .02 ? (S.bg === '#fff' || S.bg === '#ffffff' ? 'rgba(0,0,0,.12)' : 'rgba(0,0,0,.5)') : F.shadow, border = closing > .02 ? (F.closeBorder || F.border) : F.border;
    g.save(); g.globalAlpha = a; g.shadowColor = shadow; g.shadowBlur = closing > .02 ? 50 : F.blur; g.shadowOffsetY = closing > .02 ? 16 : F.dy; rr(g, [x, y, w, h], rad); g.fillStyle = '#fff'; g.fill(); g.restore();
    g.save(); g.globalAlpha = a; rr(g, [x, y, w, h], rad); g.clip(); g.translate(x, y); g.scale(w / cap.width, h / cap.height); draw(); g.restore();
    g.save(); g.globalAlpha = a; rr(g, [x + .5, y + .5, w - 1, h - 1], rad); g.strokeStyle = border; g.lineWidth = 1; g.stroke(); g.restore();
  }
  const days = Math.round((Date.parse(steps[N - 1].date.slice(0, 10)) - Date.parse(steps[0].date.slice(0, 10))) / 864e5) + 1;
  // Histories that cross a new year show the year in every date; spans over two years read in years.
  const years = new Date(steps[0].date).getFullYear() !== new Date(steps[N - 1].date).getFullYear();
  const day = d => new Date(d).toLocaleDateString('en-GB', years ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: 'numeric', month: 'long' });
  const span = days > 730 ? `${Math.round(days / 365.25)} years` : `${days} day${days === 1 ? '' : 's'}`;
  const text = (g, s, x, y, size, color, align = 'left', a = 1, weight = 400) => { g.globalAlpha = a; g.font = `${weight} ${size}px ${S.font}`; g.fillStyle = color; g.textAlign = align; g.fillText(s, x, y); g.globalAlpha = 1; };
  const fit = (g, s, size, max) => { g.font = `400 ${size}px ${FONT}`; if (g.measureText(s).width <= max) return s; while (g.measureText(s + '…').width > max) s = s.slice(0, -1); return s.trimEnd() + '…'; };

  function draw(g, T) {
    T = clamp(T, 0, tl.total); g.setTransform(g.canvas.width / W, 0, 0, g.canvas.height / H, 0, 0); g.imageSmoothingQuality = 'high'; g.fillStyle = S.bg; g.fillRect(0, 0, W, H);
    const i = index(T), st = tl.steps[i], p = clamp((T - st.t) / st.morph), o = T - tl.body, e = io(clamp(o / 1.5)), a = 1 - clamp(o / .6); // e: closing move, first and last side by side
    S.stage(g, T, i, p, a); const [VX, VY, VW, VH] = S.screen;
    // the ending: first and last side by side; styles that keep their timeline put them above it
    const K = S.keep, w2 = S.ending ? 720 : K ? 660 : 820, h2 = w2 * cap.height / cap.width, y2 = S.ending ? 186 : K ? 150 : 300, CL = K ? (W - 2 * w2 - 96) / 2 : 100, CR = K ? CL + w2 + 96 : W - 100 - w2;
    const r = [mix(VX, CR, e), mix(VY, y2, e), mix(VW, w2, e), mix(VH, h2, e)];
    const CR_ = S.ending ? [0, 0, 12, 12] : 12; if (e > 0) frame(g, mix(-w2 - 40, CL, e), y2, w2, h2, CR_, () => full(g, steps[0].id, 1), 1, e);
    const [z, cx, cy] = cam[Math.min(cam.length - 1, Math.round(T * HZ))];
    frame(g, ...r, e > .02 ? CR_ : S.frame.rad, () => { const X = clamp(cap.width / 2 - cx * z, cap.width * (1 - z), 0) , Y = clamp(cap.height / 2 - cy * z, cap.height * (1 - z), 0); g.translate(X, Y); g.scale(z, z); morph(g, i, p); }, 1, e);
    if (K || a > 0) S.chrome(g, T, i, p, K ? 1 : a);
    if (S.ending && e > 0) S.ending(g, { o, e, CL, CR, y2, w2, h2, first: steps[0], last: steps[N - 1], span });
    else if (o > 1) { const k = out(clamp((o - 1) / .9)), y = y2 + h2 + (K ? 44 : 56); text(g, day(steps[0].date), CL, y, K ? 24 : 28, S.ink, 'left', k, 500); text(g, day(steps[N - 1].date), CR, y, K ? 24 : 28, S.ink, 'left', k, 500);
      const k2 = out(clamp((o - 1.5) / .9)); text(g, `${cap.title}. ${cap.total.toLocaleString('en-US')} commits, ${span}.`, W / 2, (K ? 96 : 200) + (1 - k2) * 16, K ? 48 : 56, S.ink, 'center', k2, 500); }
  }
  return { draw, ready, total: tl.total, stops: tl.steps.map(s => s.t + s.morph), steps, cap };
}
