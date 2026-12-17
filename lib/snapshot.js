// Runs inside the page. Records what is on screen as pieces: "box" (painted surfaces) and "ink" (text, images, icons).
export function snapshot() {
  const VW = innerWidth, VH = innerHeight, items = []; let order = 0, tex = 0;
  const cv = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#0000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)]; };
  const cut = (r, c) => { const x = Math.max(r.left, c[0]), y = Math.max(r.top, c[1]), X = Math.min(r.right, c[2]), Y = Math.min(r.bottom, c[3]); return X - x > 1 && Y - y > 1 ? [x, y, X - x, Y - y].map(v => +v.toFixed(1)) : null; };
  const REPL = new Set(['IMG', 'SVG', 'CANVAS', 'VIDEO', 'INPUT', 'TEXTAREA', 'SELECT', 'IFRAME', 'PICTURE']);
  (function walk(el, clip, z, pathKey, inInk, op) {
    const s = getComputedStyle(el); if (s.display === 'none') return; op *= +s.opacity; if (op < .03) return;
    const r = el.getBoundingClientRect(), tag = el.tagName.toUpperCase(), hidden = s.visibility !== 'visible';
    if (s.position === 'fixed') clip = [0, 0, VW, VH]; if (s.position === 'fixed' || s.position === 'sticky') z += 100; if (s.position !== 'static' && +s.zIndex) z += +s.zIndex > 0 ? Math.min(50, +s.zIndex) : -1;
    const root = el === document.body || el === document.documentElement;
    if (!hidden && !root) {
      const R = cut(r, clip), bg = rgba(s.backgroundColor), bw = parseFloat(s.borderTopWidth), bb = parseFloat(s.borderBottomWidth), bl = parseFloat(s.borderLeftWidth), br = parseFloat(s.borderRightWidth), bc = rgba(bb ? s.borderBottomColor : bl ? s.borderLeftColor : br ? s.borderRightColor : s.borderTopColor);
      const img = s.backgroundImage !== 'none', glass = (s.backdropFilter || 'none') !== 'none', mask = (s.maskImage || s.webkitMaskImage || 'none') !== 'none', border = bc[3] > .02 && (bw || bb || bl || br);
      if (R && (bg[3] > .02 || border || img || glass)) items.push({ k: 'box', r: R, o: order++, z, p: pathKey, c: bg, b: border ? [bw, br, bb, bl] : 0, bc, rad: Math.min(parseFloat(s.borderTopLeftRadius) || 0, r.width / 2, r.height / 2), glass: glass ? 1 : 0, tex: img || mask || glass ? (el.dataset.moTex = ++tex) : 0, sh: s.boxShadow !== 'none' ? 1 : 0, op, t: (el.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 160), id: el.id || '' });
      if (!inInk) {
        const own = [...el.childNodes].filter(n => n.nodeType === 3 && n.data.trim());
        if (REPL.has(tag)) { if (R) items.push({ k: 'ink', r: R, o: order++, z, p: pathKey, op, t: tag + ':' + (el.currentSrc?.replace(/^https?:\/\/[^/]+/, '') || el.placeholder || el.getAttribute('aria-label') || (tag === 'SVG' ? el.innerHTML.replace(/\s+/g, '').slice(0, 120) : '')), m: 1 }); inInk = true; }
        else if (own.length) {
          const inline = [...el.children].every(c => getComputedStyle(c).display.startsWith('inline')); let q = null;
          const rg = document.createRange(); if (inline) rg.selectNodeContents(el); else { rg.setStartBefore(own[0]); rg.setEndAfter(own[0]); }
          q = cut(rg.getBoundingClientRect(), clip);
          if (q) items.push({ k: 'ink', r: q, o: order++, z, p: pathKey, op, t: (inline ? el.textContent : own[0].data).trim().replace(/\s+/g, ' ').slice(0, 300), fs: parseFloat(s.fontSize) }); if (inline) inInk = true;
        }
      }
    }
    if (tag === 'SVG') return; if (s.overflowX !== 'visible' && !root) { const c = cut(r, clip); if (!c) return; clip = [c[0], c[1], c[0] + c[2], c[1] + c[3]]; }
    const n = {}; for (const c of el.children) { if (/^(SCRIPT|STYLE|NEXTJS-PORTAL|NEXT-ROUTE-ANNOUNCER|TEMPLATE)$/i.test(c.tagName)) continue; n[c.tagName] = (n[c.tagName] || 0) + 1; walk(c, clip, z, pathKey + '>' + c.tagName.toLowerCase() + n[c.tagName], inInk, op); }
  })(document.body, [0, 0, VW, VH], 0, '', false, 1);
  let page = rgba(getComputedStyle(document.body).backgroundColor); if (page[3] < .5) page = rgba(getComputedStyle(document.documentElement).backgroundColor); if (page[3] < .5) page = [255, 255, 255, 1];
  return { page, items: items.sort((a, b) => a.z - b.z || a.o - b.o) };
}
