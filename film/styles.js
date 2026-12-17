// The stage around the app: each style draws its own background, window and timeline.
// A style gets the film's data (kit) and returns { bg, ink, font, screen, frame, stage(g, T, i, p, a), chrome(g, T, i, p, a) }.
export const W = 1920, H = 1080;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const io = t => t < .5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2, out = t => 1 - (1 - t) ** 4;
const INTER = '"Inter",system-ui,sans-serif', GEIST = '"Geist",system-ui,sans-serif', MONO = '"Geist Mono",ui-monospace,monospace', INK = '#161616';
const FONT = INTER;
export const rr = (g, r, rad) => { g.beginPath(); const lim = v => Math.max(0, Math.min(v, r[2] / 2, r[3] / 2)); g.roundRect(r[0], r[1], Math.max(0, r[2]), Math.max(0, r[3]), Array.isArray(rad) ? rad.map(lim) : lim(rad)); };
const ICON = { // 24-unit line icons
  curve: 'M4 4v16h16 M7 17c5 0 5-11 11-11', spark: 'M12 4a8 8 0 1 0 8 8 M18 2.5l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9z',
  cut: 'M6 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M18 15a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M8.2 16.5L18 4 M15.8 16.5L6 4',
  back: 'M6 5v14 M18 5L9 12l9 7z', loop: 'M16 3l3 3-3 3 M5 11V9a3 3 0 0 1 3-3h11 M8 21l-3-3 3-3 M19 13v2a3 3 0 0 1-3 3H5',
  note: 'M9 17V5l10-2v12 M9 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M19 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  path: 'M5 19C5 11 11 5 19 5 M5 19m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M19 5m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  eye: 'M4 14a9 7 0 0 1 16 0 M12 14m-1.6 0a1.6 1.6 0 1 0 3.2 0 1.6 1.6 0 1 0-3.2 0', lock: 'M7 11V8a5 5 0 0 1 9.6-2 M6 11h12v9H6z',
  speaker: 'M4 9h4l5-4v14l-5-4H4z M16.5 8.5a5 5 0 0 1 0 7 M19 6a8.5 8.5 0 0 1 0 12', chev: 'M9 6l6 6-6 6', down: 'M7 10l5 5 5-5',
  branch: 'M6 3v12 M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 9a9 9 0 0 1-9 9',
  commit: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 12h6 M15 12h6', reload: 'M20 11a8 8 0 1 0-2.3 5.7 M20 4v7h-7',
  left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', clear: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M5.6 5.6l12.8 12.8', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  inspect: 'M4 4h16v10 M4 4v16h10 M13 13l8 3-3.5 1.5L16 21z', device: 'M7 3h10v18H7z M3 8h3v10H3z', x: 'M6 6l12 12 M18 6L6 18', plus: 'M12 5v14 M5 12h14',
};
const P2 = {}; export const icon = (g, k, x, y, s = 24, color = INK, w = 1.8) => { P2[k] ??= new Path2D(ICON[k]); g.save(); g.translate(x, y); g.scale(s / 24, s / 24); g.lineWidth = w * 24 / s; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color; g.stroke(P2[k]); g.restore(); };
// "fix(app): update x (#123)" -> "Update x"; dependency bumps read as housekeeping.
export const clean = m => { if (/^(chore\(deps|build\(deps|bump |deps)/i.test(m) || /\bbump\b.+\bfrom\b/i.test(m)) return 'Dependencies'; m = m.replace(/^\w+(\([^)]*\))?!?:\s*/, '').replace(/\s*\(#\d+\)\s*$/, '').trim(); return m ? m[0].toUpperCase() + m.slice(1) : 'Update'; };
const tidy = m => m.replace(/\s*\(#\d+\)\s*$/, '').trim(); // keep the conventional prefix, drop the PR number
// text helpers, bound to a font family
const writer = (g, family) => {
  const set = (size, w = 450) => g.font = `${w} ${size}px ${family}`;
  const say = (s, x, y, size, c, w = 450, al = 'left') => { set(size, w); g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y); return g.measureText(s).width; };
  const fit = (s, size, max, w = 450) => { set(size, w); if (g.measureText(s).width <= max) return s; while (s && g.measureText(s + '…').width > max) s = s.slice(0, -1); return s ? s.trimEnd() + '…' : ''; };
  const width = (s, size, w = 450) => (set(size, w), g.measureText(s).width);
  return { set, say, fit, width };
};
// A scrolling track: the playhead moves right until `head` of the width, then the track scrolls under it.
const track = (T, left, width, pps, head = .3) => { const off = Math.max(0, T * pps - (width * head - 40)), X = t => left + 40 + t * pps - off; return { X, off, PX: X(T) }; };
const fmtDate = (d, time) => { const z = n => String(n).padStart(2, '0'), x = new Date(d); return `${x.getFullYear()}-${z(x.getMonth() + 1)}-${z(x.getDate())}` + (time ? ` ${z(x.getHours())}:${z(x.getMinutes())}` : ''); };
const serveLine = run => /react-scripts/.test(run) ? `PORT=3000 ${run}` : /next/.test(run) ? `${run} -p 3000` : /vite/.test(run) ? `${run} --port 5173` : `${run} 8000`;
const portOf = run => /next|react-scripts/.test(run || '') ? 3000 : /vite/.test(run || '') ? 5173 : 8000;
const n0 = n => n.toLocaleString('en-US');
const edgeFade = (g, x0, x1, y, h, color, wid = 80) => { for (const [a, b] of [[x0, x0 + wid], [x1, x1 - wid]]) { const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, color); gr.addColorStop(1, color.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(Math.min(a, b), y, wid, h); } };

// The motion-editor look (Jitter-style): white stage, toolbar, ruler, orange commit clips, keyframes.
export function editor(k) {
  const { steps, cap, tl, index, groups, busy, busyMax, kinds, N } = k;
  const TX = 96, TW = W - 192, TY = 716, PPS = 330, HEAD = .3;
  function timeline(g, T, i, p, a) {
    g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
    const X0 = TX + 40, off = Math.max(0, T * PPS - (TW * HEAD - 40)), X = t => X0 + t * PPS - off, PX = X(T); // playhead x
    const set = (size, w = 450) => g.font = `${w} ${size}px ${FONT}`, say = (s, x, y, size, c, w = 450, al = 'left') => { set(size, w); g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y); };
    const fitW = (s, size, max, w = 450) => { set(size, w); if (g.measureText(s).width <= max) return s; while (s && g.measureText(s + '…').width > max) s = s.slice(0, -1); return s ? s.trimEnd() + '…' : ''; };
    // row lines across the stage, like the editor's track separators
    const R1 = TY + 214, R2 = R1 + 52; g.fillStyle = '#ededed'; for (const y of [R1 - 12, R2 - 6]) g.fillRect(0, y, W, 1);
    // toolbar card
    g.save(); g.shadowColor = 'rgba(0,0,0,.07)'; g.shadowBlur = 24; g.shadowOffsetY = 6; rr(g, [TX, TY, TW, 104], 18); g.fillStyle = '#fff'; g.fill(); g.restore();
    rr(g, [TX + .5, TY + .5, TW - 1, 103], 18); g.strokeStyle = '#e3e3e3'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#ececec'; g.fillRect(TX, TY + 64, TW, 1);
    icon(g, 'curve', TX + 30, TY + 20, 24); icon(g, 'spark', TX + 92, TY + 20, 24); icon(g, 'cut', TX + 154, TY + 20, 24);
    // timecode: the commit date, set like 00:03:262
    const d = new Date(steps[i].date), yy = String(d.getFullYear()), md = `.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`, CX = TX + TW - 620;
    set(24, 500); const wy = g.measureText(yy).width, wm = g.measureText(md).width; say(yy, CX - wm - wy, TY + 33, 24, '#9a9a9a', 500); say(md, CX - wm, TY + 33, 24, INK, 500); icon(g, 'down', CX + 6, TY + 23, 20, '#9a9a9a');
    icon(g, 'back', CX + 70, TY + 20, 24); const playing = T < tl.body; g.fillStyle = INK;
    if (playing) { rr(g, [CX + 137, TY + 21, 6, 22], 1.5); g.fill(); rr(g, [CX + 149, TY + 21, 6, 22], 1.5); g.fill(); } else { g.beginPath(); g.moveTo(CX + 137, TY + 20); g.lineTo(CX + 157, TY + 32); g.lineTo(CX + 137, TY + 44); g.closePath(); g.fill(); }
    icon(g, 'loop', CX + 200, TY + 20, 24);
    g.beginPath(); g.arc(CX + 278, TY + 32, 12, 0, 7); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); g.beginPath(); g.arc(CX + 278, TY + 32, 6.5, 0, 7); g.fill();
    say(fitW(`Making of ${cap.title}`, 21, 300, 500), CX + 302, TY + 33, 21, INK, 500);
    // ruler: seconds of film, dots between
    g.save(); g.beginPath(); g.rect(TX + 1, TY + 65, TW - 2, 38); g.clip();
    for (let k = Math.max(0, Math.floor(off / PPS * 5) - 1); ; k++) { const x = X(k / 5); if (x > TX + TW) break; if (x < TX) continue; const y = TY + 84;
      if (k % 5 === 0) { if (k) say(`${k / 5}s`, x, y, 18, '#8e8e8e', 450, 'center'); else { g.fillStyle = '#b5b5b5'; g.fillRect(x - .75, y - 7, 1.5, 14); } }
      else if (k % 5 === 2 || k % 5 === 3) { g.fillStyle = '#b5b5b5'; g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); } else { g.fillStyle = '#b5b5b5'; g.fillRect(x - .75, y - 5, 1.5, 10); } }
    g.restore();
    // tracks, clipped to the stage with soft edges
    g.save(); g.beginPath(); g.rect(0, TY + 108, W, H - TY - 108); g.clip();
    // 1. commits: an orange clip per year (per day for short histories), its activity drawn as a waveform
    const OY = TY + 122;
    for (const G of groups) { const ox = X(G.t0), ow = X(G.t1) - 4 - ox; if (ox > W + 20 || ox + ow < -20) continue; const live = i >= G.a && i <= G.b;
      rr(g, [ox, OY, ow, 66], 12); g.fillStyle = live ? '#ffe9c7' : '#fff1dc'; g.fill(); g.save(); rr(g, [ox, OY, ow, 66], 12); g.clip(); g.fillStyle = live ? '#ffa51f' : '#ffc673'; g.fillRect(ox, OY, ow, 32); g.restore();
      rr(g, [ox + .75, OY + .75, ow - 1.5, 64.5], 11.5); g.strokeStyle = live ? '#ffae33' : '#ffcf8a'; g.lineWidth = 1.5; g.stroke();
      g.save(); rr(g, [ox, OY, ow, 66], 12); g.clip();
      const c = live ? INK : 'rgba(22,22,22,.5)', label = G.label, more = `${G.count.toLocaleString('en-US')} commit${G.count === 1 ? '' : 's'}`; set(19, 500); const lw = 64 + g.measureText(label).width + 12 + (set(19, 450), g.measureText(more).width);
      const lx = clamp(Math.max(ox, TX) + 14, ox + 14, ox + ow - lw - 70); icon(g, 'chev', lx - 2, OY + 7, 18, c, 2.2); icon(g, 'note', lx + 22, OY + 5, 21, c, 1.9);
      say(label, lx + 54, OY + 16.5, 19, c, 500); set(19, 500); say(more, lx + 66 + g.measureText(label).width, OY + 16.5, 19, live ? 'rgba(22,22,22,.55)' : 'rgba(22,22,22,.38)', 450);
      if (live && ow > 420) { const ex = Math.min(ox + ow, W - 60) - 104; icon(g, 'speaker', ex, OY + 5, 21, c, 1.8); icon(g, 'eye', ex + 34, OY + 5, 21, c, 1.8); icon(g, 'lock', ex + 66, OY + 5, 21, c, 1.8); }
      for (let x = Math.max(ox + 8, -10); x < Math.min(ox + ow - 8, W + 10); x += 4) { const t = (x - X0 + off) / PPS, k = index(clamp(t, 0, tl.body - .001)), v = busy[k] / busyMax;
        const env = .35 + .65 * Math.abs(Math.sin(x * .021) * .6 + Math.sin(x * .057 + 1.7) * .4), nz = .35 + .65 * Math.abs(Math.sin(x * 12.9898) * 43758.5453 % 1);
        const h = Math.max(3, 28 * (.25 + .75 * v) * env * nz); g.fillStyle = x < PX ? (live ? '#ffae3a' : '#ffc673') : (live ? '#ffcf8c' : '#ffdcad'); rr(g, [x - 1, OY + 49 - h / 2, 2, h], 1); g.fill(); }
      g.restore(); }
    // 2. versions: a grey clip each, named after its commit; the one playing is solid
    const GY = R1 - 2;
    for (let k = 0; k < N; k++) { const a0 = X(tl.steps[k].t), a1 = X(k + 1 < N ? tl.steps[k + 1].t : tl.body) - 4; if (a1 < -50 || a0 > W + 50) continue;
      const on = k === i, w = a1 - a0; rr(g, [a0, GY, w, 40], 10); g.fillStyle = on ? '#e6e6e6' : '#f3f3f3'; g.fill(); rr(g, [a0 + .5, GY + .5, w - 1, 39], 9.5); g.strokeStyle = on ? '#cfcfcf' : '#e6e6e6'; g.stroke();
      if (w > 60) { const c = on ? INK : '#a3a3a3'; icon(g, 'chev', a0 + 10, GY + 11, 18, c, 2.1); icon(g, 'path', a0 + 32, GY + 10, 20, c, 1.8);
        const room = w - 70 - (on && w > 260 ? 64 : 0); say(fitW(clean(steps[k].headline || steps[k].subject), 18, room, on ? 500 : 450), a0 + 60, GY + 21, 18, c, on ? 500 : 450);
        if (on && w > 260) { icon(g, 'eye', a1 - 62, GY + 9, 20, c, 1.8); icon(g, 'lock', a1 - 34, GY + 9, 20, c, 1.8); } } }
    // 3. keyframes: what each version changed
    const rows = [['Layout', 'layout'], ['Content', 'content'], ['Colour', 'colour']], LX = TX + 14;
    rows.forEach(([label, key], r) => { const y = R2 + 18 + r * 28, live = kinds[i][key];
      const pts = tl.steps.map((s, k) => kinds[k][key] ? X(s.t) : null).filter(x => x !== null && x > LX + 150 && x < W + 20);
      g.fillStyle = '#d5d5d5'; if (pts.length) g.fillRect(LX + 150, y - .5, Math.min(W, pts[pts.length - 1]) - LX - 150, 1);
      g.fillStyle = '#fff'; g.fillRect(LX - 6, y - 14, 150, 28);
      const dia = (x, fill) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.beginPath(); g.rect(-5.5, -5.5, 11, 11); g.fillStyle = fill ? INK : '#fff'; g.fill(); g.strokeStyle = fill ? INK : '#9c9c9c'; g.lineWidth = 1.4; g.stroke(); g.restore(); };
      dia(LX, live); g.fillStyle = live ? '#8a8a8a' : '#cfcfcf'; g.fillRect(LX + 9, y - .5, 16, 1); say(label, LX + 34, y + 1, 18, live ? INK : '#a8a8a8', live ? 500 : 450);
      for (const x of pts) dia(x, x <= PX + .5); });
    // soft fade at both edges
    for (const [x0, x1] of [[0, 90], [W, W - 90]]) { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(Math.min(x0, x1), TY + 108, 90, H); }
    g.restore();
    // playhead: pin on the ruler, line to the bottom
    g.fillStyle = INK; g.fillRect(PX - .9, TY + 70, 1.8, H - TY - 70); g.beginPath(); g.moveTo(PX - 11, TY + 64); g.lineTo(PX + 11, TY + 64); g.lineTo(PX + 11, TY + 82); g.lineTo(PX, TY + 92); g.lineTo(PX - 11, TY + 82); g.closePath(); g.fill();
    g.restore(); g.textBaseline = 'alphabetic';
  }
  return { bg: '#fff', ink: INK, font: INTER, screen: [(W - 1040) / 2, 34, 1040, 650], frame: { rad: 14, shadow: 'rgba(0,0,0,.10)', blur: 50, dy: 16, border: 'rgba(0,0,0,.09)' },
    stage(g) { g.fillStyle = '#f4f4f4'; for (let x = 120; x < W; x += 120) g.fillRect(x, 0, 1, H); }, chrome: timeline };
}

// A. Git timeline: dark, Geist, a browser window over a commit graph, diff bars and a status bar.
export function git(k) {
  const { steps, cap, tl, index, N, groups } = k;
  const C = { bg: '#0a0a0a', panel: '#0f0f0f', line: '#222', line2: '#1a1a1a', ink: '#ededed', mid: '#a1a1a1', dim: '#666', add: '#3fb950', del: '#f85149', accent: '#52a8ff', merge: '#a371f7' };
  const WIN = [432, 22, 1056, 40 + 660], SCR = [432, 62, 1056, 660], P = [96, 740, W - 192, 296], PPS = 300;
  const maxD = Math.max(...steps.map(s => Math.log1p((s.add || 0) + (s.del || 0))), 1);
  return {
    bg: C.bg, ink: C.ink, font: GEIST, screen: SCR, frame: { rad: [0, 0, 12, 12], shadow: 'rgba(0,0,0,0)', blur: 0, dy: 0, border: 'rgba(0,0,0,0)', closeBorder: C.line },
    stage(g, T, i, p, a) {
      g.fillStyle = '#151515'; for (let y = 12; y < H; y += 24) for (let x = 12; x < W; x += 24) g.fillRect(x, y, 1.5, 1.5); // dot grid
      if (a <= 0) return; const t = writer(g, MONO); g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      g.save(); g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 60; g.shadowOffsetY = 20; rr(g, WIN, 12); g.fillStyle = '#111'; g.fill(); g.restore();
      rr(g, [WIN[0], WIN[1], WIN[2], 40], [12, 12, 0, 0]); g.fillStyle = '#111'; g.fill(); g.fillStyle = C.line; g.fillRect(WIN[0], WIN[1] + 40, WIN[2], 1);
      for (let d = 0; d < 3; d++) { g.beginPath(); g.arc(WIN[0] + 22 + d * 18, WIN[1] + 20, 5.5, 0, 7); g.fillStyle = '#2e2e2e'; g.fill(); }
      const url = `localhost:${portOf(steps[i].run)}${cap.log.find(e => e.id === steps[i].id)?.route || '/'}`, uw = t.width(url, 13) + 44, ux = W / 2 - uw / 2;
      rr(g, [ux, WIN[1] + 8, uw, 24], 7); g.fillStyle = C.bg; g.fill(); rr(g, [ux + .5, WIN[1] + 8.5, uw - 1, 23], 6.5); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
      g.beginPath(); g.arc(ux + 15, WIN[1] + 20, 3, 0, 7); g.fillStyle = C.add; g.fill(); t.say(url, ux + 26, WIN[1] + 20.5, 13, C.mid);
      icon(g, 'branch', WIN[0] + WIN[2] - 92, WIN[1] + 12, 16, C.dim, 1.6); t.say('main', WIN[0] + WIN[2] - 70, WIN[1] + 20.5, 13, C.dim);
      g.restore(); g.textBaseline = 'alphabetic';
    },
    chrome(g, T, i, p, a) {
      const s = writer(g, GEIST), m = writer(g, MONO), st = steps[i]; g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      // panel
      rr(g, P, 12); g.fillStyle = C.panel; g.fill(); rr(g, [P[0] + .5, P[1] + .5, P[2] - 1, P[3] - 1], 11.5); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke();
      const top = P[1], L = P[0] + 20;
      icon(g, 'commit', L, top + 12, 20, C.mid, 1.7); let x = L + 32; x += m.say('making-of', x, top + 22.5, 14, C.dim) + 8; x += m.say('/', x, top + 22.5, 14, C.line === '#222' ? '#444' : C.dim) + 8; m.say(cap.repo?.replace(/^https?:\/\/(www\.)?github\.com\//, '') || cap.title, x, top + 22.5, 14, C.ink, 500);
      const R = P[0] + P[2] - 20; let rx = R;
      const kbd = (label) => { const w = m.width(label, 12) + 14; rx -= w; rr(g, [rx, top + 11, w, 22], 5); g.fillStyle = '#1a1a1a'; g.fill(); rr(g, [rx + .5, top + 11.5, w - 1, 21], 4.5); g.strokeStyle = '#2a2a2a'; g.stroke(); m.say(label, rx + 7, top + 22.5, 12, C.mid); rx -= 8; };
      kbd('→'); kbd('←'); kbd('Space'); rx -= 10;
      icon(g, 'loop', rx - 22, top + 12, 20, C.mid); rx -= 40; g.fillStyle = C.ink;
      if (T < tl.body) { rr(g, [rx - 14, top + 14, 5, 17], 1); g.fill(); rr(g, [rx - 5, top + 14, 5, 17], 1); g.fill(); } else { g.beginPath(); g.moveTo(rx - 14, top + 13); g.lineTo(rx + 2, top + 22.5); g.lineTo(rx - 14, top + 32); g.fill(); }
      rx -= 36; m.say(fmtDate(st.date, true), rx, top + 22.5, 14, C.ink, 450, 'right');
      g.fillStyle = C.line; g.fillRect(P[0], top + 44, P[2], 1);
      // scrolling area
      const tr = track(T, P[0], P[2], PPS, .32), X = tr.X, PX = tr.PX, A = P[0] + 1, B = P[0] + P[2] - 1;
      g.save(); g.beginPath(); g.rect(A, top + 45, B - A, P[3] - 46); g.clip();
      // ruler: years (or days), boundary lines through the tracks
      groups.forEach((G, gi) => { const gx = X(G.t0), nx = gi + 1 < groups.length ? X(groups[gi + 1].t0) : X(tl.body); if (nx < A || gx > B) return; if (gx > A) { g.fillStyle = C.line2; g.fillRect(gx, top + 45, 1, P[3] - 46); } m.say(G.label, Math.min(Math.max(gx, A + 12) + 8, nx - 50), top + 60, 12, C.dim); });
      // graph lane
      const GY = top + 98;
      g.fillStyle = '#262626'; g.fillRect(A, GY - 1, B - A, 2); g.fillStyle = '#5a5a5a'; g.fillRect(A, GY - 1, PX - A, 2);
      for (let q = 0; q < N; q++) { const x = X(tl.steps[q].t); if (x < A - 60 || x > B + 60) continue; const past = q <= i;
        if (steps[q].merges && q) { const x0 = X(tl.steps[q - 1].t); g.beginPath(); g.moveTo(x0, GY); g.bezierCurveTo(x0 + 18, GY - 22, x - 18, GY - 22, x, GY); g.strokeStyle = past ? C.merge : '#3b2d57'; g.lineWidth = 1.6; g.stroke(); } }
      for (let q = 0; q < N; q++) { const x = X(tl.steps[q].t); if (x < A - 20 || x > B + 20) continue; const cur = q === i, past = q < i;
        if (cur) { g.beginPath(); g.arc(x, GY, 13, 0, 7); g.fillStyle = 'rgba(82,168,255,.14)'; g.fill(); }
        g.beginPath(); g.arc(x, GY, cur ? 6.5 : 4.5, 0, 7); g.fillStyle = cur ? C.accent : past ? '#8a8a8a' : C.panel; g.fill(); g.strokeStyle = cur ? C.accent : past ? '#8a8a8a' : '#3a3a3a'; g.lineWidth = 1.5; g.stroke();
        const gap = Math.min(q ? x - X(tl.steps[q - 1].t) : 999, q < N - 1 ? X(tl.steps[q + 1].t) - x : 999);
        if (cur || gap > 78) m.say(steps[q].short, x, GY + 22, 11.5, cur ? C.ink : past ? '#7a7a7a' : '#4a4a4a', cur ? 500 : 400, 'center'); }
      // diff bars: lines added above the line, removed below
      const DY = top + 222;
      g.fillStyle = '#1f1f1f'; g.fillRect(A, DY, B - A, 1);
      for (let q = 0; q < N; q++) { const x = X(tl.steps[q].t); if (x < A - 10 || x > B + 10) continue; const sl = (q + 1 < N ? tl.steps[q + 1].t : tl.body) - tl.steps[q].t, bw = clamp(sl * PPS * .5, 3, 14), past = q <= i;
        const ha = 40 * Math.log1p(steps[q].add || 0) / maxD, hd = 40 * Math.log1p(steps[q].del || 0) / maxD;
        g.fillStyle = past ? C.add : '#1d3a24'; rr(g, [x - bw / 2, DY - ha - 1, bw, ha], 2); g.fill(); g.fillStyle = past ? C.del : '#4a2020'; rr(g, [x - bw / 2, DY + 2, bw, hd], 2); g.fill(); }
      edgeFade(g, A, B, top + 45, P[3] - 46, 'rgba(15,15,15,1)', 70);
      g.restore();
      // the version playing
      const q2 = clamp((T - tl.steps[i].t) / .3), IY = top + 150;
      g.globalAlpha = a * q2; let ix = L; const hs = st.short, hw = m.width(hs, 13, 500) + 16;
      rr(g, [ix, IY - 12, hw, 24], 6); g.fillStyle = 'rgba(82,168,255,.12)'; g.fill(); m.say(hs, ix + 8, IY + .5, 13, C.accent, 500); ix += hw + 12;
      const meta = `node ${st.node || ''} · ${st.pm || 'static'} · ${st.run || ''}`, mw = m.width(meta, 12.5);
      const d1 = `+${n0(st.add || 0)}`, d2 = `−${n0(st.del || 0)}`, d3 = `${n0(st.files || 0)} files`, dw = m.width(d1, 13) + m.width(d2, 13) + m.width(d3, 13) + 32;
      ix += s.say(s.fit(tidy(st.headline || st.subject), 17, P[2] - 40 - hw - 12 - dw - mw - 60, 500), ix, IY, 17, C.ink, 500) + 16;
      ix += m.say(d1, ix, IY + .5, 13, C.add) + 10; ix += m.say(d2, ix, IY + .5, 13, C.del) + 12; m.say(d3, ix, IY + .5, 13, C.dim);
      m.say(meta, R, IY + .5, 12.5, C.dim, 400, 'right'); g.globalAlpha = a;
      // playhead
      g.fillStyle = C.ink; g.fillRect(PX - .5, top + 70, 1, P[3] - 72); g.beginPath(); g.moveTo(PX - 6, top + 66); g.lineTo(PX + 6, top + 66); g.lineTo(PX, top + 74); g.fill();
      // status bar
      const SY = H - 30; g.fillStyle = C.panel; g.fillRect(0, SY, W, 30); g.fillStyle = C.line; g.fillRect(0, SY, W, 1);
      let sx = 24; icon(g, 'branch', sx, SY + 8, 14, C.mid, 1.6); sx += 20; sx += m.say('main', sx, SY + 15.5, 12, C.mid) + 22;
      g.beginPath(); g.arc(sx + 4, SY + 15, 3.5, 0, 7); g.fillStyle = C.add; g.fill(); sx += 14; sx += m.say('Ready', sx, SY + 15.5, 12, C.mid) + 22;
      for (const item of [/http\.server/.test(st.run || '') ? '' : `node ${st.node || ''}`, st.pm, st.run].filter(Boolean)) sx += m.say(item, sx, SY + 15.5, 12, C.dim) + 22;
      const shown = steps.length, tried = cap.log.length, ran = cap.log.filter(e => !e.error).length; let ex = W - 24;
      for (const item of [`${n0(cap.total)} commits`, `${ran}/${tried} versions ran`, `${i + 1} of ${shown}`].reverse()) { const w = m.width(item, 12); m.say(item, ex, SY + 15.5, 12, C.dim, 400, 'right'); ex -= w + 22; }
      g.restore(); g.textBaseline = 'alphabetic';
    },
  };
}

// B. Browser DevTools, Performance panel: the app in device mode, history as a recorded profile.
export function devtools(k) {
  const { steps, cap, tl, index, N, groups, thumb } = k;
  const C = { bg: '#ffffff', chrome: '#e9eef6', bar: '#f8fafd', line: '#d6dbe3', line2: '#eceff3', ink: '#1f1f1f', mid: '#474747', dim: '#8a8f98', blue: '#0b57d0', sel: 'rgba(11,87,208,.10)',
    yellow: '#f8d66d', yellowB: '#e0b33a', purple: '#c5a3f6', purpleB: '#9b6fe0', green: '#a8d98a', greenB: '#76b852', loading: '#a8c7fa', loadingB: '#6f9ee8', add: '#1e8e3e', del: '#d93025' };
  const PAGE = [0, 112, W, 572], SCR = [(W - 883) / 2, 122, 883, 552], D = 684, PPS = 300;
  const maxD = Math.max(...steps.map(s => Math.log1p((s.add || 0) + (s.del || 0))), 1);
  return {
    bg: C.bg, ink: C.ink, font: GEIST, screen: SCR, thumbs: true, frame: { rad: 0, shadow: 'rgba(0,0,0,.18)', blur: 18, dy: 2, border: 'rgba(0,0,0,.12)' },
    stage(g, T, i, p, a) {
      if (a <= 0) return; const s = writer(g, GEIST), m = writer(g, MONO); g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      // tab strip
      g.fillStyle = C.chrome; g.fillRect(0, 0, W, 44);
      rr(g, [86, 8, 260, 36], [10, 10, 0, 0]); g.fillStyle = C.bg; g.fill();
      g.beginPath(); g.arc(108, 26, 7, 0, 7); g.fillStyle = C.blue; g.fill(); s.say(s.fit(cap.title, 14, 180, 500), 124, 26.5, 14, C.ink, 500); icon(g, 'x', 320, 19, 14, C.mid, 1.8); icon(g, 'plus', 360, 18, 16, C.mid, 1.8);
      for (let d = 0; d < 3; d++) { g.beginPath(); g.arc(24 + d * 20, 24, 6, 0, 7); g.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][d]; g.fill(); }
      // address bar
      g.fillStyle = C.bg; g.fillRect(0, 44, W, 40); icon(g, 'left', 16, 52, 22, C.mid); icon(g, 'right', 50, 52, 22, '#b0b4ba'); icon(g, 'reload', 86, 53, 20, C.mid);
      rr(g, [124, 50, W - 260, 28], 14); g.fillStyle = '#eef1f6'; g.fill(); const url = `localhost:${portOf(steps[i].run)}`; m.say(url, 146, 64.5, 14, C.ink); m.say(cap.log.find(e => e.id === steps[i].id)?.route || '/', 146 + m.width(url, 14), 64.5, 14, C.dim);
      // device toolbar
      g.fillStyle = C.bar; g.fillRect(0, 84, W, 28); g.fillStyle = C.line; g.fillRect(0, 111, W, 1);
      const dev = `Dimensions: Responsive ▾    ${cap.width}  ×  ${cap.height}    100% ▾    No throttling ▾`; s.say(dev, W / 2, 98.5, 13, C.mid, 450, 'center');
      g.fillStyle = '#dee1e6'; g.fillRect(...PAGE);
      g.restore(); g.textBaseline = 'alphabetic';
    },
    chrome(g, T, i, p, a) {
      const s = writer(g, GEIST), m = writer(g, MONO), st = steps[i]; g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      g.fillStyle = C.bg; g.fillRect(0, D, W, H - D); g.fillStyle = C.line; g.fillRect(0, D, W, 1);
      // panel tabs
      g.fillStyle = C.bar; g.fillRect(0, D + 1, W, 30); g.fillStyle = C.line; g.fillRect(0, D + 31, W, 1);
      icon(g, 'inspect', 12, D + 7, 17, C.mid, 1.7); icon(g, 'device', 42, D + 7, 17, C.blue, 1.7); g.fillStyle = C.line; g.fillRect(70, D + 8, 1, 16);
      let tx = 84; for (const tab of ['Elements', 'Console', 'Sources', 'Network', 'Performance', 'Memory', 'Application', 'Lighthouse']) { const on = tab === 'Performance', w = s.say(tab, tx, D + 16.5, 13.5, on ? C.blue : C.mid, on ? 500 : 450); if (on) { g.fillStyle = C.blue; g.fillRect(tx - 2, D + 28, w + 4, 3); } tx += w + 26; }
      icon(g, 'gear', W - 36, D + 7, 17, C.mid, 1.6);
      // performance toolbar
      const TB = D + 32; g.fillStyle = C.bg; g.fillRect(0, TB, W, 30); g.fillStyle = C.line2; g.fillRect(0, TB + 29, W, 1);
      g.beginPath(); g.arc(22, TB + 15, 7, 0, 7); g.fillStyle = T < tl.body ? '#d93025' : C.mid; g.fill(); icon(g, 'reload', 40, TB + 6, 18, C.mid); icon(g, 'clear', 70, TB + 6, 18, C.mid);
      g.fillStyle = C.line; g.fillRect(100, TB + 7, 1, 16); s.say(`making-of-${cap.name}.json ▾`, 114, TB + 15.5, 13, C.ink);
      const chk = (x, on, label) => { rr(g, [x, TB + 8, 14, 14], 3); g.fillStyle = on ? C.blue : C.bg; g.fill(); if (!on) { g.strokeStyle = C.dim; g.lineWidth = 1.2; g.stroke(); } else { g.beginPath(); g.moveTo(x + 3, TB + 15); g.lineTo(x + 6, TB + 18); g.lineTo(x + 11, TB + 11); g.strokeStyle = '#fff'; g.lineWidth = 1.8; g.stroke(); } return s.say(label, x + 20, TB + 15.5, 13, C.ink); };
      let cx = 360; cx += chk(cx, true, 'Screenshots') + 44; chk(cx, false, 'Memory');
      // overview: whole history, diff activity on top, screenshots below
      const OV = TB + 30, OH = 78, ox = t => 8 + t / tl.body * (W - 16);
      g.fillStyle = C.bg; g.fillRect(0, OV, W, OH);
      g.beginPath(); g.moveTo(ox(0), OV + 24); for (let q = 0; q < N; q++) { const v = Math.log1p((steps[q].add || 0) + (steps[q].del || 0)) / maxD; g.lineTo(ox(tl.steps[q].t), OV + 24 - v * 20); g.lineTo(ox(q + 1 < N ? tl.steps[q + 1].t : tl.body), OV + 24 - v * 20); } g.lineTo(ox(tl.body), OV + 24); g.closePath(); g.fillStyle = C.yellow; g.fill();
      for (let x = 8; x < W - 8; x += 84) { const t = (x + 42 - 8) / (W - 16) * tl.body, q = index(clamp(t, 0, tl.body - .001)), b = thumb(q); if (b) g.drawImage(b, x, OV + 28, 82, 82 * cap.height / cap.width); else { g.fillStyle = C.line2; g.fillRect(x, OV + 28, 82, 51); } }
      const tr = track(T, 0, W, PPS, .3), vis0 = (0 - tr.X(0)) / PPS, vis1 = vis0 + W / PPS;
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, OV, Math.max(0, ox(vis0)), OH); g.fillRect(ox(vis1), OV, W - ox(vis1), OH);
      g.fillStyle = C.blue; g.fillRect(ox(T) - .5, OV, 1, OH); g.fillStyle = C.line; g.fillRect(0, OV + OH, W, 1);
      // ruler in ms
      const RU = OV + OH + 1, X = tr.X, PX = tr.PX; g.fillStyle = C.bar; g.fillRect(0, RU, W, 20); g.fillStyle = C.line2; g.fillRect(0, RU + 20, W, 1);
      g.save(); g.beginPath(); g.rect(0, RU, W, H - RU); g.clip();
      for (let t0 = Math.max(0, Math.floor(-X(0) / PPS * 2) / 2); ; t0 += .5) { const x = X(t0); if (x > W) break; g.fillStyle = C.line2; g.fillRect(x, RU + 20, 1, H - RU); m.say(`${n0(Math.round(t0 * 1000))} ms`, x + 4, RU + 10.5, 11, C.dim); }
      // tracks
      const head = (y, label) => { g.fillStyle = C.bar; g.fillRect(0, y, W, 20); m.say('▼', 8, y + 10.5, 9, C.mid); s.say(label, 24, y + 10.5, 12.5, C.ink, 500); };
      const blk = (x0, x1, y, h, fill, edge, label, on) => { if (x1 < 0 || x0 > W) return; rr(g, [x0, y, Math.max(1, x1 - x0), h], 1.5); g.fillStyle = fill; g.fill(); g.strokeStyle = edge; g.lineWidth = 1; g.stroke();
        if (on) { rr(g, [x0 - 1, y - 1, x1 - x0 + 2, h + 2], 2); g.strokeStyle = C.blue; g.lineWidth = 2; g.stroke(); }
        if (x1 - x0 > 30) { g.save(); g.beginPath(); g.rect(Math.max(x0, 0) + 4, y, x1 - Math.max(x0, 0) - 8, h); g.clip(); s.say(label, Math.max(x0, 0) + 5, y + h / 2 + .5, 12, '#1f1f1f'); g.restore(); } };
      const M = RU + 21; head(M, `Main — making-of capture ${cap.repo?.replace(/^https?:\/\//, '') || cap.title}`);
      for (const G of groups) blk(X(G.t0), X(G.t1) - 1, M + 22, 20, C.loading, C.loadingB, `${G.label} · ${n0(G.count)} commits`, false);
      for (let q = 0; q < N; q++) { const x0 = X(tl.steps[q].t), x1 = X(q + 1 < N ? tl.steps[q + 1].t : tl.body) - 1, sq = steps[q];
        blk(x0, x1, M + 43, 20, C.yellow, C.yellowB, `${sq.short} ${tidy(sq.headline || sq.subject)}`, q === i);
        const cut = x0 + (x1 - x0) * (sq.installed ? .55 : 0); if (sq.installed) blk(x0, cut - 1, M + 64, 20, C.purple, C.purpleB, `${sq.pm} install`, false);
        blk(cut, x1, M + 64, 20, C.green, C.greenB, sq.installed || !q ? `${sq.run} · capture` : 'capture', false); }
      const DF = M + 88; head(DF, 'Diff — lines changed');
      const base = DF + 46; g.fillStyle = C.line2; g.fillRect(0, base, W, 1);
      for (let q = 0; q < N; q++) { const x0 = X(tl.steps[q].t), x1 = X(q + 1 < N ? tl.steps[q + 1].t : tl.body) - 2; if (x1 < 0 || x0 > W) continue; const ha = 22 * Math.log1p(steps[q].add || 0) / maxD, hd = 22 * Math.log1p(steps[q].del || 0) / maxD, past = q <= i;
        g.fillStyle = past ? 'rgba(30,142,62,.75)' : 'rgba(30,142,62,.25)'; g.fillRect(x0 + 1, base - ha, x1 - x0 - 1, ha); g.fillStyle = past ? 'rgba(217,48,37,.7)' : 'rgba(217,48,37,.22)'; g.fillRect(x0 + 1, base + 1, x1 - x0 - 1, hd); }
      g.fillStyle = C.blue; g.fillRect(PX - .5, RU, 1, H - RU); g.beginPath(); g.moveTo(PX - 5, RU); g.lineTo(PX + 5, RU); g.lineTo(PX, RU + 6); g.fill();
      g.restore();
      // summary drawer
      const SU = DF + 76; g.fillStyle = C.bg; g.fillRect(0, SU, W, H - SU); g.fillStyle = C.line; g.fillRect(0, SU, W, 1);
      let sx = 14; for (const tab of ['Summary', 'Bottom-up', 'Call tree', 'Event log']) { const on = tab === 'Summary', w = s.say(tab, sx, SU + 13.5, 12.5, on ? C.blue : C.mid, on ? 500 : 450); if (on) { g.fillStyle = C.blue; g.fillRect(sx - 2, SU + 24, w + 4, 2); } sx += w + 24; }
      g.fillStyle = C.line2; g.fillRect(0, SU + 26, W, 1);
      const q2 = clamp((T - tl.steps[i].t) / .3), RY = SU + 48; g.globalAlpha = a * q2;
      const tot = (st.add || 0) + (st.del || 0) || 1; g.beginPath(); g.moveTo(34, RY); g.arc(34, RY, 15, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (st.add || 0) / tot); g.fillStyle = C.add; g.fill(); g.beginPath(); g.moveTo(34, RY); g.arc(34, RY, 15, -Math.PI / 2 + 2 * Math.PI * (st.add || 0) / tot, Math.PI * 1.5); g.fillStyle = C.del; g.fill(); g.beginPath(); g.arc(34, RY, 8, 0, 7); g.fillStyle = C.bg; g.fill();
      let rx = 64; rx += m.say(st.short, rx, RY + .5, 13, C.blue, 500) + 12; rx += s.say(s.fit(tidy(st.headline || st.subject), 15, 760, 500), rx, RY, 15, C.ink, 500) + 20;
      rx += m.say(`+${n0(st.add || 0)}`, rx, RY + .5, 13, C.add) + 10; rx += m.say(`−${n0(st.del || 0)}`, rx, RY + .5, 13, C.del) + 10; rx += m.say(`${n0(st.files || 0)} files`, rx, RY + .5, 13, C.mid) + 24;
      m.say(`${fmtDate(st.date, true)}  ·  node ${st.node}  ·  ${st.pm}  ·  ${st.run}  ·  ${i + 1} of ${N}`, W - 20, RY + .5, 12.5, C.dim, 400, 'right');
      g.restore(); g.textBaseline = 'alphabetic';
    },
  };
}

// The capture run as terminal lines: every command it really ran or printed, placed at the moment its version appears.
function script(k, C) {
  const { cap, tl, N } = k, L = [], add = (t, parts, cmd = false, typ) => L.push({ t, parts, cmd, typ });
  const reason = e => /Compiled with problems|Failed to compile|error overlay/.test(e) ? 'build failed' : /not exist/.test(e) ? 'no page at this route' : /server died|never opened/.test(e) ? 'dev server exited' : /install/.test(e) ? 'install failed' : 'failed';
  add(0, [['making-of capture ' + (cap.repo || cap.title), C.ink]], true); add(0, [[`Cloning into 'work/${cap.name}/repo'…`, C.dim]]);
  add(0, [[`${n0(cap.total)} commits`, C.ink], [` · trying ${cap.log.length} versions`, C.dim]]);
  let pend = [], q = 0;
  for (const e of cap.log) {
    if (!e.id) { pend.push(e); continue; }
    const t0 = tl.steps[q].t, d = tl.steps[q].d, block = [];
    for (const f of pend) block.push([[f.same ? '· ' : '✗ ', f.same ? C.dim : C.red], [f.hash.slice(0, 7), C.yellow], [f.same ? '  no visible change' : '  ' + reason(f.error || ''), f.same ? C.dim : C.red]]);
    pend = [];
    block.push({ cmd: [[`git checkout ${e.short}`, C.ink]] }); block.push([['HEAD is now at ', C.dim], [e.short, C.yellow], [' ' + e.subject.slice(0, 54), C.mid]]);
    if (e.installed) { block.push({ cmd: [[`${e.pm === 'npm' ? 'npm ci' : e.pm + ' install'} --ignore-scripts`, C.ink]] }); block.push([['  node ', C.dim], [e.node, C.green]]); }
    if (e.installed || !q) { block.push({ cmd: [[serveLine(e.run), C.ink]] }); block.push([['  ➜  Local:   ', C.dim], [`http://localhost:${portOf(e.run)}/`, C.cyan]]); }
    block.push([['● ', C.green], [fmtDate(e.date), C.ink], ['  +' + n0(e.add || 0), C.green], [' −' + n0(e.del || 0), C.red], ['  ' + n0(e.files || 0) + ' files', C.dim]]);
    const gap = Math.min(.17, d * .8 / block.length);
    block.forEach((b, j) => b.cmd ? add(t0 + j * gap, b.cmd, true, gap * .85) : add(t0 + j * gap, b));
    q++;
  }
  add(tl.body, [[`making-of film ${cap.name}`, C.ink]], true); add(tl.body + .4, [['✓ ', C.green], [`${N} versions → out/${cap.name}${k.style && k.style !== 'studio' ? '-' + k.style : ''}.mp4`, C.ink]]);
  return L;
}
// Draws the lines due by time T into box [x, y, w, h], scrolled so the newest sits at the bottom, with a prompt and cursor.
function termText(g, T, L, box, { size = 14.5, lh = 21, C, a = 1, body }) {
  const m = writer(g, MONO), rows = Math.floor(box[3] / lh); let shown = 0, part = 0; for (const l of L) if (l.t <= T) { shown++; part = clamp((T - l.t) / .12); }
  const scroll = Math.max(0, shown + 1 - rows - 1 + part);
  g.save(); g.beginPath(); g.rect(box[0], box[1] - lh / 2, box[2], box[3] + lh / 2); g.clip();
  const prompt = y => { let x = box[0]; x += m.say('~/making-of', x, y, size, C.cyan) + size * .6; x += m.say('❯', x, y, size, C.green, 600) + size * .7; return x; };
  let y = box[1] + lh / 2 - scroll * lh, lastX = box[0], lastY = y, typing = false;
  for (const l of L) { if (l.t > T) continue; let x = l.cmd ? prompt(y) : box[0]; const typed = l.cmd ? clamp((T - l.t) / Math.min(l.typ ?? .28, .04 * l.parts[0][0].length)) : 1;
    if (l.cmd && typed < 1) typing = true;
    for (const [txt, c] of l.parts) x += m.say(l.cmd ? txt.slice(0, Math.round(txt.length * typed)) : txt, x, y, size, c, l.cmd ? 500 : 400);
    lastX = x; lastY = y; y += lh; }
  g.fillStyle = C.ink; if (typing) g.fillRect(lastX + 2, lastY - size * .62, size * .62, size * 1.25);
  else { const x = prompt(y); if (T < body || Math.floor(T * 2) % 2 === 0) g.fillRect(x, y - size * .62, size * .62, size * 1.25); }
  g.restore();
}

// C. Terminal beside the app: the capture run scrolls by on the left as each version appears on the right.
export function terminal(k) {
  const { steps, cap, tl, N, groups } = k;
  const C = { bg: '#09090b', win: '#0f0f12', bar: '#15151a', line: '#26262c', ink: '#e4e4e7', mid: '#a1a1aa', dim: '#6b6b74', yellow: '#facc15', green: '#4ade80', red: '#f87171', cyan: '#67e8f9', blue: '#93c5fd', accent: '#a78bfa' };
  const TW_ = [32, 32, 680, 1016], AW = [744, 120, 1144, 38 + 715], SCR = [744, 158, 1144, 715];
  const L = script(k, C);
  const LH = 21, X0 = TW_[0] + 22, Y0 = TW_[1] + 38 + 26, ROWS = Math.floor((TW_[3] - 38 - 40) / LH);
  return {
    bg: C.bg, ink: C.ink, font: GEIST, screen: SCR, frame: { rad: [0, 0, 12, 12], shadow: 'rgba(0,0,0,0)', blur: 0, dy: 0, border: 'rgba(0,0,0,0)', closeBorder: C.line },
    stage(g, T, i, p, a) {
      const gr = g.createRadialGradient(W * .7, H * .3, 100, W * .7, H * .3, 1400); gr.addColorStop(0, '#15131c'); gr.addColorStop(1, C.bg); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      if (a <= 0) return; const m = writer(g, MONO); g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      const win = (r, title) => { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 50; g.shadowOffsetY = 18; rr(g, r, 12); g.fillStyle = C.win; g.fill(); g.restore();
        rr(g, [r[0], r[1], r[2], 38], [12, 12, 0, 0]); g.fillStyle = C.bar; g.fill(); g.fillStyle = C.line; g.fillRect(r[0], r[1] + 38, r[2], 1);
        for (let d = 0; d < 3; d++) { g.beginPath(); g.arc(r[0] + 20 + d * 19, r[1] + 19, 6, 0, 7); g.fillStyle = ['#ff5f57', '#febc2e', '#28c840'][d]; g.fill(); }
        m.say(title, r[0] + r[2] / 2, r[1] + 19.5, 13, C.dim, 400, 'center'); rr(g, [r[0] + .5, r[1] + .5, r[2] - 1, r[3] - 1], 11.5); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke(); };
      win(TW_, 'making-of — zsh'); win(AW, `localhost:${portOf(steps[i].run)}`);
      g.restore(); g.textBaseline = 'alphabetic';
    },
    chrome(g, T, i, p, a) {
      const m = writer(g, MONO), s = writer(g, GEIST); g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      termText(g, T, L, [X0, Y0, TW_[2] - 44, TW_[3] - 38 - 50], { C, a, body: tl.body });
      // under the app: the whole history as a commit line
      const LX = AW[0], LW = AW[2], LY = AW[1] + AW[3] + 52, tx = t => LX + t / tl.body * LW;
      g.fillStyle = C.line; g.fillRect(LX, LY - 1, LW, 2); g.fillStyle = C.accent; g.fillRect(LX, LY - 1, tx(Math.min(T, tl.body)) - LX, 2);
      for (const G of groups) { const x = tx(G.t0); g.fillStyle = '#3a3a42'; g.fillRect(x, LY + 8, 1, 8); m.say(G.label, x + 6, LY + 13, 12, C.dim); }
      for (let q = 0; q < N; q++) { const x = tx(tl.steps[q].t); g.beginPath(); g.arc(x, LY, q === i ? 6 : 3, 0, 7); g.fillStyle = q <= i ? (q === i ? C.ink : C.accent) : '#3a3a42'; g.fill(); }
      const st = steps[i], q2 = clamp((T - tl.steps[i].t) / .3), IY = LY + 52; g.globalAlpha = a * q2;
      let ix = LX; ix += m.say(st.short, ix, IY + .5, 14, C.yellow, 500) + 14; ix += s.say(s.fit(tidy(st.headline || st.subject), 18, LW - 420, 500), ix, IY, 18, C.ink, 500) + 16;
      m.say(`+${n0(st.add || 0)} −${n0(st.del || 0)}`, LX + LW, IY + .5, 14, C.mid, 400, 'right');
      g.restore(); g.textBaseline = 'alphabetic';
    },
  };
}

// Merged: the git timeline as the base, a filmstrip of every version (from DevTools) and a docked terminal (from the terminal view).
export function studio(k) {
  const { steps, cap, tl, index, N, groups, thumb } = k;
  const C = { bg: '#0a0a0a', panel: '#0f0f0f', term: '#0b0b0b', line: '#222', line2: '#1a1a1a', ink: '#ededed', mid: '#a1a1a1', dim: '#666', add: '#3fb950', del: '#f85149', accent: '#52a8ff', merge: '#a371f7', yellow: '#e3b341', green: '#3fb950', red: '#f85149', cyan: '#76e3ea' };
  const WIN = [432, 22, 1056, 700], SCR = [432, 62, 1056, 660], P = [96, 740, W - 192, 296], SPLIT = 1220, PPS = 300;
  const maxD = Math.max(...steps.map(s => Math.log1p((s.add || 0) + (s.del || 0))), 1), L = script(k, C);
  const at = q => tl.steps[q].t + tl.steps[q].morph; // a version's dot sits where it has finished loading
  const base = git(k); // same window and stage
  return {
    ...base, thumbs: true, keep: true, // the timeline stays on through the ending
    // the ending as a compare view: git diff header, each version in a window tagged BEFORE / AFTER
    ending(g, { o, e, CL, CR, y2, w2, first, last, span }) {
      const s = writer(g, GEIST), m = writer(g, MONO), kb = clamp((e - .55) / .45), kt = out(clamp((o - 1.1) / .9)), cmp = cap.compare || {};
      g.save(); g.textBaseline = 'middle';
      g.globalAlpha = kb; for (const [x, v, tag, tc, tb] of [[CL, first, 'BEFORE', C.del, 'rgba(248,81,73,.14)'], [CR, last, 'AFTER', C.add, 'rgba(63,185,80,.14)']]) {
        const by = y2 - 38; rr(g, [x, by, w2, 38], [12, 12, 0, 0]); g.fillStyle = '#111'; g.fill(); rr(g, [x + .5, by + .5, w2 - 1, 38], [11.5, 11.5, 0, 0]); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke(); g.fillStyle = C.line; g.fillRect(x, y2 - 1, w2, 1);
        for (let d = 0; d < 3; d++) { g.beginPath(); g.arc(x + 20 + d * 16, by + 19, 4.5, 0, 7); g.fillStyle = '#2e2e2e'; g.fill(); }
        let bx = x + 76; const tw = m.width(tag, 11, 600) + 14; rr(g, [bx, by + 9, tw, 20], 5); g.fillStyle = tb; g.fill(); m.say(tag, bx + 7, by + 19.5, 11, tc, 600); bx += tw + 12;
        bx += m.say(v.short, bx, by + 19.5, 13, C.yellow, 500) + 12; bx += m.say(fmtDate(v.date), bx, by + 19.5, 13, C.mid) + 14;
        m.say(m.fit(tidy(v.headline || v.subject), 13, x + w2 - bx - 16), bx, by + 19.5, 13, C.dim); }
      g.globalAlpha = kt; const ty = 58 + (1 - kt) * 12;
      s.say(cap.title, W / 2, ty, 46, C.ink, 600, 'center');
      const parts = [['git diff ', C.dim], [first.short, C.yellow], ['..', C.dim], [last.short, C.yellow], [`   ${n0(cap.total)} commits · ${span}   `, C.mid], [`+${n0(cmp.add || 0)}`, C.add], [' ', C.dim], [`−${n0(cmp.del || 0)}`, C.del], [`   ${n0(cmp.files || 0)} files`, C.mid]];
      let px = W / 2 - parts.reduce((a, [t]) => a + m.width(t, 16), 0) / 2; for (const [t, c] of parts) px += m.say(t, px, ty + 50, 16, c);
      g.restore(); g.textBaseline = 'alphabetic';
    },
    chrome(g, T, i, p, a) {
      const s = writer(g, GEIST), m = writer(g, MONO), st = steps[i]; g.save(); g.globalAlpha = a; g.textBaseline = 'middle';
      rr(g, P, 12); g.fillStyle = C.panel; g.fill();
      g.save(); rr(g, P, 12); g.clip(); g.fillStyle = C.term; g.fillRect(SPLIT, P[1], P[0] + P[2] - SPLIT, P[3]); g.restore();
      rr(g, [P[0] + .5, P[1] + .5, P[2] - 1, P[3] - 1], 11.5); g.strokeStyle = C.line; g.lineWidth = 1; g.stroke(); g.fillStyle = C.line; g.fillRect(SPLIT, P[1], 1, P[3]);
      const top = P[1], L0 = P[0] + 20, R0 = SPLIT - 20;
      // header: repo, date, controls
      icon(g, 'commit', L0, top + 12, 20, C.mid, 1.7); let x = L0 + 32; x += m.say('making-of', x, top + 22.5, 14, C.dim) + 8; x += m.say('/', x, top + 22.5, 14, '#444') + 8;
      m.say(cap.repo?.replace(/^https?:\/\/(www\.)?github\.com\//, '') || cap.title, x, top + 22.5, 14, C.ink, 500);
      let rx = R0; const kbd = label => { const w = m.width(label, 12) + 14; rx -= w; rr(g, [rx, top + 11, w, 22], 5); g.fillStyle = '#1a1a1a'; g.fill(); rr(g, [rx + .5, top + 11.5, w - 1, 21], 4.5); g.strokeStyle = '#2a2a2a'; g.stroke(); m.say(label, rx + 7, top + 22.5, 12, C.mid); rx -= 8; };
      kbd('→'); kbd('←'); kbd('Space'); rx -= 10; icon(g, 'loop', rx - 22, top + 12, 20, C.mid); rx -= 40; g.fillStyle = C.ink;
      if (T < tl.body) { rr(g, [rx - 14, top + 14, 5, 17], 1); g.fill(); rr(g, [rx - 5, top + 14, 5, 17], 1); g.fill(); } else { g.beginPath(); g.moveTo(rx - 14, top + 13); g.lineTo(rx + 2, top + 22.5); g.lineTo(rx - 14, top + 32); g.fill(); }
      rx -= 36; m.say(fmtDate(st.date, true), rx, top + 22.5, 14, C.ink, 450, 'right');
      g.fillStyle = C.line; g.fillRect(P[0], top + 44, SPLIT - P[0], 1);
      // filmstrip: the whole history at a glance, the version playing outlined
      const FY = top + 54, FH = 44, tiles = Math.floor((R0 - L0 + 4) / (Math.round(FH * cap.width / cap.height) + 4)), FW = (R0 - L0 + 4) / tiles - 4, FA = L0, FB = R0, fx = t => FA + t / tl.body * (FB - FA), live = Math.min(tiles - 1, Math.floor(clamp(T / tl.body) * tiles));
      for (let j = 0; j < tiles; j++) { const x0 = FA + j * (FW + 4), t = (j + .5) / tiles * tl.body, q = index(clamp(t, 0, tl.body - .001)), b = thumb(q), cur = j === live;
        g.save(); rr(g, [x0, FY, FW, FH], 4); g.clip(); if (b) g.drawImage(b, x0, FY, FW, FH); else { g.fillStyle = '#1a1a1a'; g.fillRect(x0, FY, FW, FH); } if (!cur) { g.fillStyle = (j + .5) / tiles * tl.body < T ? 'rgba(10,10,10,.25)' : 'rgba(10,10,10,.5)'; g.fillRect(x0, FY, FW, FH); } g.restore();
        rr(g, [x0 + .5, FY + .5, FW - 1, FH - 1], 3.5); g.strokeStyle = cur ? C.accent : '#262626'; g.lineWidth = cur ? 1.5 : 1; g.stroke(); }
      const ph = fx(Math.min(T, tl.body)); g.fillStyle = C.ink; g.fillRect(ph - .75, FY - 4, 1.5, FH + 8);
      // graph and diff, scrolling under the playhead
      const tr = track(Math.min(T, tl.body), P[0], SPLIT - P[0], PPS, .34), X = tr.X, PX = tr.PX, A = P[0] + 1, B = SPLIT - 1, RY = top + 116, GY = top + 146, DY = top + 214;
      g.save(); g.beginPath(); g.rect(A, top + 106, B - A, P[3] - 150); g.clip();
      groups.forEach((G, gi) => { const gx = X(at(G.a)), nx = gi + 1 < groups.length ? X(at(groups[gi + 1].a)) : X(tl.body); if (nx < A || gx > B) return; if (gx > A) { g.fillStyle = C.line2; g.fillRect(gx, top + 106, 1, P[3] - 150); } m.say(G.label, Math.min(Math.max(gx, A + 12) + 8, nx - 50), RY, 12, C.dim); });
      g.fillStyle = '#262626'; g.fillRect(A, GY - 1, B - A, 2); g.fillStyle = '#5a5a5a'; g.fillRect(A, GY - 1, PX - A, 2);
      for (let q = 1; q < N; q++) if (steps[q].merges) { const x0 = X(at(q - 1)), x1 = X(at(q)); if (x1 < A || x0 > B) continue; g.beginPath(); g.moveTo(x0, GY); g.bezierCurveTo(x0 + 18, GY - 20, x1 - 18, GY - 20, x1, GY); g.strokeStyle = x1 <= PX ? C.merge : '#3b2d57'; g.lineWidth = 1.6; g.stroke(); }
      for (let q = 0; q < N; q++) { const x = X(at(q)); if (x < A - 20 || x > B + 20) continue; const cur = q === i, past = x <= PX + .5;
        if (cur) { g.beginPath(); g.arc(x, GY, 13 * (past ? 1 : .6), 0, 7); g.fillStyle = 'rgba(82,168,255,.16)'; g.fill(); }
        g.beginPath(); g.arc(x, GY, cur ? 6.5 : 4.5, 0, 7); g.fillStyle = cur && past ? C.accent : past ? '#8a8a8a' : C.panel; g.fill(); g.strokeStyle = cur ? C.accent : past ? '#8a8a8a' : '#3a3a3a'; g.lineWidth = 1.5; g.stroke();
        const gap = Math.min(q ? x - X(at(q - 1)) : 999, q < N - 1 ? X(at(q + 1)) - x : 999);
        if (cur || gap > 78) m.say(steps[q].short, x, GY + 21, 11.5, cur ? C.ink : past ? '#7a7a7a' : '#4a4a4a', cur ? 500 : 400, 'center'); }
      g.fillStyle = '#1f1f1f'; g.fillRect(A, DY, B - A, 1);
      for (let q = 0; q < N; q++) { const x = X(at(q)); if (x < A - 10 || x > B + 10) continue; const sl = (q + 1 < N ? at(q + 1) : tl.body) - at(q), bw = clamp(sl * PPS * .45, 3, 12), past = x <= PX + .5;
        const ha = 26 * Math.log1p(steps[q].add || 0) / maxD, hd = 26 * Math.log1p(steps[q].del || 0) / maxD;
        g.fillStyle = past ? C.add : '#1d3a24'; rr(g, [x - bw / 2, DY - ha - 1, bw, ha], 2); g.fill(); g.fillStyle = past ? C.del : '#4a2020'; rr(g, [x - bw / 2, DY + 2, bw, hd], 2); g.fill(); }
      edgeFade(g, A, B, top + 106, P[3] - 150, 'rgba(15,15,15,1)', 60);
      g.restore();
      g.fillStyle = C.ink; g.fillRect(PX - .5, top + 128, 1, DY + 30 - top - 128); g.beginPath(); g.moveTo(PX - 6, top + 124); g.lineTo(PX + 6, top + 124); g.lineTo(PX, top + 131); g.fill();
      // the version playing
      g.fillStyle = C.line; g.fillRect(P[0], top + 252, SPLIT - P[0], 1);
      const q2 = clamp((T - tl.steps[i].t) / .3), IY = top + 274; g.globalAlpha = a * q2; let ix = L0; const hw = m.width(st.short, 13, 500) + 16;
      rr(g, [ix, IY - 12, hw, 24], 6); g.fillStyle = 'rgba(82,168,255,.12)'; g.fill(); m.say(st.short, ix + 8, IY + .5, 13, C.accent, 500); ix += hw + 12;
      const d1 = `+${n0(st.add || 0)}`, d2 = `−${n0(st.del || 0)}`, d3 = `${n0(st.files || 0)} files`, dw = m.width(d1, 13) + m.width(d2, 13) + m.width(d3, 13) + 40;
      ix += s.say(s.fit(tidy(st.headline || st.subject), 17, R0 - ix - dw - 16, 500), ix, IY, 17, C.ink, 500) + 16;
      ix += m.say(d1, ix, IY + .5, 13, C.add) + 10; ix += m.say(d2, ix, IY + .5, 13, C.del) + 12; m.say(d3, ix, IY + .5, 13, C.dim); g.globalAlpha = a;
      // docked terminal
      const TX = SPLIT + 1; m.say('TERMINAL', TX + 20, top + 22.5, 11.5, C.mid, 500); m.say('zsh', TX + 20 + m.width('TERMINAL', 11.5, 500) + 14, top + 22.5, 11.5, C.dim);
      for (let d = 0; d < 3; d++) { g.beginPath(); g.arc(P[0] + P[2] - 62 + d * 16, top + 22, 4.5, 0, 7); g.fillStyle = '#2e2e2e'; g.fill(); }
      g.fillStyle = C.line; g.fillRect(TX, top + 44, P[0] + P[2] - TX, 1);
      g.save(); rr(g, P, 12); g.clip(); termText(g, T, L, [TX + 18, top + 58, P[0] + P[2] - TX - 30, P[3] - 72], { size: 12.5, lh: 19, C, a, body: tl.body }); g.restore();
      // status bar
      const SY = H - 30; g.fillStyle = C.panel; g.fillRect(0, SY, W, 30); g.fillStyle = C.line; g.fillRect(0, SY, W, 1);
      let sx = 24; icon(g, 'branch', sx, SY + 8, 14, C.mid, 1.6); sx += 20; sx += m.say('main', sx, SY + 15.5, 12, C.mid) + 22;
      g.beginPath(); g.arc(sx + 4, SY + 15, 3.5, 0, 7); g.fillStyle = C.add; g.fill(); sx += 14; sx += m.say(T < tl.body ? 'Capturing' : 'Done', sx, SY + 15.5, 12, C.mid) + 22;
      for (const item of [/http\.server/.test(st.run || '') ? '' : `node ${st.node || ''}`, st.pm, st.run].filter(Boolean)) sx += m.say(item, sx, SY + 15.5, 12, C.dim) + 22;
      let ex = W - 24; for (const item of [`${i + 1} of ${N}`, `${cap.log.filter(e => !e.error).length}/${cap.log.length} versions ran`, `${n0(cap.total)} commits`]) { const w = m.width(item, 12); m.say(item, ex, SY + 15.5, 12, C.dim, 400, 'right'); ex -= w + 22; }
      g.restore(); g.textBaseline = 'alphabetic';
    },
  };
}

export const STYLES = { editor, git, devtools, terminal, studio };
