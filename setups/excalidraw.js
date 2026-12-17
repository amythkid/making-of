// Excalidraw: every version since 20 Jan 2020 restores the scene from localStorage "excalidraw".
// Seed the same small wireframe each time, so the film shows each version drawing it, not an empty canvas.
// Elements carry the fields of every era: old versions ignore the new ones, new versions fill in what is missing.
(() => {
  let n = 0;
  const base = (type, x, y, width, height, extra = {}) => ({
    id: 'mo' + (++n), type, x, y, width, height, angle: 0,
    strokeColor: '#1e1e1e', backgroundColor: 'transparent', fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
    roughness: 1, opacity: 100, seed: 1000 + n * 37, version: 1, versionNonce: n, isDeleted: false, isSelected: false,
    groupIds: [], frameId: null, boundElements: null, boundElementIds: null, updated: 1, link: null, locked: false,
    roundness: null, strokeSharpness: 'sharp', points: [], ...extra,
  });
  const text = (x, y, s, size = 20) => {
    const w = Math.round(s.length * size * 0.55), h = Math.round(size * 1.25);
    return base('text', x, y, w, h, { text: s, originalText: s, font: `${size}px Virgil`, fontSize: size, fontFamily: 1,
      textAlign: 'left', verticalAlign: 'top', baseline: Math.round(size * 0.9), lineHeight: 1.25, containerId: null, autoResize: true });
  };
  const line = (type, x, y, dx, dy) => base(type, x, y, Math.abs(dx), Math.abs(dy), {
    points: [[0, 0], [dx, dy]], lastCommittedPoint: null, startBinding: null, endBinding: null,
    startArrowhead: null, endArrowhead: type === 'arrow' ? 'arrow' : null });
  const elements = [
    base('rectangle', 420, 170, 600, 420),                                     // the page
    line('line', 420, 214, 600, 0),                                            // browser bar
    base('ellipse', 436, 184, 14, 14), base('ellipse', 458, 184, 14, 14), base('ellipse', 480, 184, 14, 14),
    text(460, 250, 'Hello, making-of', 36),
    base('rectangle', 460, 320, 180, 36, { backgroundColor: '#a5d8ff', fillStyle: 'solid' }),
    text(500, 326, 'Get started', 18),
    base('rectangle', 460, 400, 160, 140, { backgroundColor: '#ffec99' }),
    base('rectangle', 640, 400, 160, 140, { backgroundColor: '#b2f2bb' }),
    base('rectangle', 820, 400, 160, 140, { backgroundColor: '#ffc9c9' }),
    base('diamond', 1100, 250, 150, 110),
    text(1128, 292, 'ship it?', 20),
    line('arrow', 1090, 320, -180, 0),
  ];
  try { localStorage.setItem('excalidraw', JSON.stringify(elements)); } catch {}
})();
