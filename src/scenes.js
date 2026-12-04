// Sleep test: three slow Paper-cut Lightbox scenes. Each build(E) → { S, update(t), post(), grade() }, t = film seconds.
// A · a cottage on a hill in the rain, its window lamp comes on, slow push toward it
// B · a slow stream under trees, paper leaves drifting on the current, rain arriving
// C · inside the warm room: rain past the window, the quilt rising and falling with the breath, the lamp dims to dark
import * as THREE from 'three';
import { sheet, skyPanel, moon, setMoon } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, lerp, clamp, TAU, ss, seg, eio } from './lib.js';
import { PAPER, tint, cut, firs } from './world.js';
import { glowDisc, band, fir } from './shots.js';

const flick = t => 1 + .02 * Math.sin(t * 2.3) * Math.sin(t * 1.1);   // a lamp breathes, it does not flicker

// Rain: thin slanted slits on a near-transparent sheet, drawn periodic in y (period .36) so it can scroll forever
function rain(S, U, o) {
  const P = .36;
  const m = S.add(sheet({ U, w: o.w ?? .8, h: P * 2, z: o.z, trans: o.trans ?? .55, shadow: false, recv: false, ppm: o.ppm ?? 3000, finish: { grain: false, rim: 0, under: 0 },
    draw: x => { x.strokeStyle = PAPER; x.lineCap = 'round'; const R = mulberry(o.seed);
      for (let i = 0; i < o.n; i++) { const u = (R() - .5) * (o.w ?? .8), y0 = (R() - .5) * P, l = o.len * (.6 + R() * .8); x.lineWidth = o.lw * (.7 + R() * .6);
        for (const dy of [-P, 0, P]) { x.beginPath(); x.moveTo(u, y0 + dy); x.lineTo(u - l * .14, y0 + dy - l); x.stroke(); } } } }));
  tint(m, o.col, o.k ?? 1);
  return { m, set(t, k = 1) { const s = t * o.v + o.seed * .07; m.position.set(0, .18 - (s % P), o.z); m.visible = k > .01; tint(m, o.col, (o.k ?? 1) * k); } };
}

// ——— A · the cottage on the hill ———
export function cottage(E) {
  const S = stage({ light: [.03, -.005, -.1], lightR: .13, lightCol: '#a9b8e8', key: .9, keyCol: '#c4cff5', amb: .2, ambCol: '#4a5a90', floor: .3, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.0 });
  const { U } = S;
  S.add(skyPanel({ w: .9, h: .5, z: -.142, stops: [[0, '#05081a'], [.5, '#0c1434'], [.85, '#18234c'], [1, '#222f5c']], stars: 0 }));
  // low rain clouds: two soft scalloped bands
  const clouds = [0, 1].map(j => S.add(sheet({ U, w: .9, h: .2, y: .1 - j * .025, z: -.137 + j * .004, trans: .9, shadow: false, ppm: 2400, draw: x => { x.fillStyle = PAPER; const R = mulberry(21 + j);
    x.beginPath(); x.moveTo(-.45, .1); x.lineTo(-.45, -.01); for (let u = -.45; u < .45; u += .03 + R() * .03) { const r = .012 + R() * .018; x.arc(u + r, -.01, r, Math.PI, 0, true); } x.lineTo(.45, .1); x.closePath(); x.fill(); } })));
  const far = S.add(sheet({ U, w: .8, h: .36, z: -.126, trans: .85, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.4, .4, u => .0 + .018 * Math.sin(u * 8 + .5) + .008 * Math.sin(u * 21)); } }));
  const mid = S.add(sheet({ U, w: .8, h: .36, z: -.112, trans: .6, ppm: 3600, draw: x => { x.fillStyle = PAPER; firs(x, { x0: -.4, x1: .4, base: -.022, h: .02, gap: .009, seed: 6, roll: .008 }); } }));
  // the cottage on its rise: walls, roof, chimney, two windows (glow) and a door
  const CX = .035, CY = -.034, WW = .05, WH = .028;
  const panes = [[CX - .014, CY + .009, .008, .009], [CX + .007, CY + .009, .008, .009]];
  const hill = S.add(sheet({ U, w: .8, h: .36, z: -.088, trans: .07, glow: 2.3, glowCol: '#ffbf6a', ppm: 6000, glowRes: 1,
    draw: x => { x.fillStyle = PAPER;
      band(x, -.4, .4, u => CY - .002 + .018 * Math.exp(-((u - CX) ** 2) / .012) - .012 + .004 * Math.sin(u * 13));
      x.fillRect(CX - WW / 2, CY - .004, WW, WH + .004);
      x.beginPath(); x.moveTo(CX - WW / 2 - .006, CY + WH); x.lineTo(CX, CY + WH + .02); x.lineTo(CX + WW / 2 + .006, CY + WH); x.closePath(); x.fill();
      x.fillRect(CX + .012, CY + WH + .006, .006, .016);
      cut(x, () => { x.lineWidth = .0006; for (let r = 0; r < 4; r++) { x.beginPath(); x.moveTo(CX - .018 + r * .004, CY + WH + .004 + r * .003); x.lineTo(CX + .018 - r * .004, CY + WH + .004 + r * .003); x.stroke(); } });   // roof slits
      x.save(); x.fillStyle = '#c8a070'; for (const [px, py, w, h] of panes) x.fillRect(px, py, w, h); x.restore();
      cut(x, () => { for (const [px, py, w, h] of panes) { x.fillRect(px + w / 2 - .0004, py, .0008, h); x.fillRect(px, py + h / 2 - .0004, w, .0008); } });   // window crosses
      x.fillRect(CX - .003, CY - .004, .006, .012);
      fir(x, CX - .05, CY - .006, .03); fir(x, CX + .055, CY - .008, .024); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.4, -.18, .8, .36); g.fillStyle = '#fff'; for (const [px, py, w, h] of panes) g.fillRect(px, py, w, h); } }));
  const winFlare = S.add(glowDisc(.03, '#ffcf8a'));
  // the front: a dark meadow with a fence and a bare tree on the left
  const front = S.add(sheet({ U, w: .8, h: .36, z: -.04, trans: .05, ppm: 4500, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER;
    band(x, -.4, .4, u => -.112 + .012 * Math.sin(u * 6 + 2) + .004 * Math.sin(u * 23));
    for (let u = .06; u < .3; u += .028) x.fillRect(u, -.11 + .012 * Math.sin(u * 6 + 2), .0022, .026);
    x.fillRect(.05, -.094 + .012 * Math.sin(.3 * 6 + 2) * 0, .26, .0018); x.fillRect(.05, -.102, .26, .0018);
    x.lineCap = 'round'; const tree = (bx, by, a, l, w, d) => { if (d > 6) return; const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l; x.lineWidth = w; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke(); tree(ex, ey, a + .42, l * .72, w * .66, d + 1); tree(ex, ey, a - .36, l * .76, w * .66, d + 1); };
    tree(-.25, -.12, Math.PI / 2 + .08, .06, .006, 0); } }));
  const rains = [rain(S, U, { z: -.1, seed: 3, n: 900, len: .012, lw: .00035, v: .06, col: '#8a9cd0', k: .8, trans: .7 }),
                 rain(S, U, { z: -.062, seed: 7, n: 520, len: .018, lw: .0005, v: .085, col: '#7a8cc4', k: .7, trans: .6 }),
                 rain(S, U, { z: -.02, seed: 11, n: 90, len: .03, lw: .0008, v: .12, col: '#5a6aa0', k: .45, trans: .45 })];
  tint(far, '#5a6a98'); tint(mid, '#34446e'); tint(hill, '#141c3c'); tint(front, '#070b1e'); clouds.forEach((m, j) => tint(m, j ? '#2a3766' : '#34427a'));
  return {
    S,
    update(t) {
      const on = ss(seg(t, 4, 9)) * flick(t);
      hill.material.userData.u.uGlowLit.value = on;
      winFlare.position.set(CX - .0035, CY + .0135, -.0875); winFlare.userData.set(.35 * on);
      U.uLight.value.set(.03, -.005 + .01 * on, -.1); U.uLit.value = .75 + .15 * on;
      clouds.forEach((m, j) => { m.position.x = (j ? -.012 : .01) + t * (j ? .00025 : -.0002); });
      rains.forEach(r => r.set(t));
      const k = eio(seg(t, 0, E.dur + 2));
      const cz = lerp(.46, .3, k), cx = lerp(-.01, CX - .002, k), cy = lerp(.004, CY + .014, k);
      aim(S.cam, [cx, cy, cz, lerp(.0, CX, k), lerp(-.006, CY + .012, k), -.09], t, { hand: .0005, handF: .2 });
      this._f = cz + .088;
    },
    post() { return { focus: this._f, aper: 9, maxCoc: 9, bloom: { strength: .32, radius: .55, threshold: 1.1 } }; },
    grade() { return { expo: .95, vig: .5, sat: 1.0, contrast: .1, lift: [0, .004, .02], gain: [1, 1, 1] }; },
  };
}

// ——— B · the slow stream and the leaves ———
const LEAF = (x, s) => { x.beginPath(); x.moveTo(-s, 0); x.quadraticCurveTo(-s * .2, s * .62, s, 0); x.quadraticCurveTo(-s * .2, -s * .62, -s, 0); x.closePath(); x.fill(); };
export function stream(E) {
  const S = stage({ light: [-.02, .0, -.1], lightR: .14, lightCol: '#9cc4d2', key: .9, keyCol: '#c8e2ea', amb: .2, ambCol: '#3e6a78', floor: .3, keyPos: [-.05, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.0 });
  const { U } = S;
  S.add(skyPanel({ w: 1, h: .5, z: -.142, stops: [[0, '#040e14'], [.5, '#0a1e28'], [.85, '#143440'], [1, '#1c4250']], stars: 120, starMinY: .03 }));
  const mn = S.add(moon({ x: .1, y: .085, z: -.138, r: .008, gain: 1.2, halo: 5, haloGain: .12 })); setMoon(mn, 1);
  const W = 1.0;
  const far = S.add(sheet({ U, w: W, h: .36, z: -.126, trans: .85, ppm: 3000, draw: x => { x.fillStyle = PAPER; firs(x, { x0: -.5, x1: .5, base: .005, h: .03, gap: .012, seed: 21, roll: .01 }); } }));
  const mid = S.add(sheet({ U, w: W, h: .36, z: -.112, trans: .6, ppm: 3600, draw: x => { x.fillStyle = PAPER; firs(x, { x0: -.5, x1: .5, base: -.012, h: .045, gap: .02, seed: 23, roll: .006 }); } }));
  const bank = S.add(sheet({ U, w: W, h: .36, z: -.1, trans: .4, ppm: 3600, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.028 + .006 * Math.sin(u * 11 + 1)); } }));
  // the water: a pale translucent sheet with cut ripples; a second ripple sheet slides slowly over it (the current)
  const water = S.add(sheet({ U, w: W, h: .36, z: -.094, trans: .75, ppm: 3200, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.036 + .002 * Math.sin(u * 17)); } }));
  const rip = S.add(sheet({ U, w: W + .2, h: .36, z: -.092, trans: .3, shadow: false, ppm: 3200, finish: { rim: 0 }, draw: x => { x.fillStyle = PAPER; band(x, -.6, .6, u => -.04); cut(x, () => { x.lineWidth = .0006; x.lineCap = 'round'; const R = mulberry(14);
    for (let i = 0; i < 420; i++) { const u = -.6 + R() * 1.2, y = -.044 - Math.pow(R(), 1.4) * .1, l = .006 + R() * .02 * (1 + (y + .044) * -6); x.beginPath(); x.moveTo(u - l, y); x.quadraticCurveTo(u, y + .0012, u + l, y); x.stroke(); } }); } }));
  // the leaves: small warm paper leaves on the water, each its own sheet, drifting left to right and turning slowly
  const R = mulberry(77), leaves = [];
  for (let i = 0; i < 8; i++) { const s = .008 + R() * .004;
    const m = S.add(sheet({ U, w: s * 2.2, h: s * 1.4, z: -.0905 + i * .0002, trans: .5, ppm: 14000, draw: x => { x.fillStyle = PAPER; LEAF(x, s); cut(x, () => { x.lineWidth = .00035; x.beginPath(); x.moveTo(-s * .8, 0); x.lineTo(s * .8, 0); x.stroke(); }); } }));
    tint(m, ['#b06a34', '#c08a40', '#9a4e2a'][i % 3]); leaves.push({ m, x0: R() * .5, y: -.052 - R() * .05, v: .0028 + R() * .0016, a0: R() * TAU, w: .2 + R() * .3 }); }
  // the near bank: reeds and stones, and a hanging branch at the top left for depth
  const near = S.add(sheet({ U, w: W, h: .36, z: -.05, trans: .06, ppm: 3600, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; band(x, -.5, .5, u => -.122 + .008 * Math.sin(u * 7 + .4));
    for (const [sx, sr] of [[-.16, .012], [-.13, .008], [.18, .014], [.21, .009]]) { x.beginPath(); x.ellipse(sx, -.122, sr * 1.5, sr, 0, 0, TAU); x.fill(); }
    x.lineCap = 'round'; const Q = mulberry(9); for (let i = 0; i < 260; i++) { const u = -.5 + Q() * 1, h = .012 + Q() * .04; x.lineWidth = .0011; x.beginPath(); x.moveTo(u, -.122); x.quadraticCurveTo(u + .003, -.122 + h * .6, u + .007 * (Q() - .3), -.122 + h); x.stroke(); } } }));
  const branch = S.add(sheet({ U, w: .3, h: .16, x: -.16, y: .085, z: -.03, trans: .05, ppm: 4000, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.lineCap = 'round';
    x.lineWidth = .005; x.beginPath(); x.moveTo(-.15, .06); x.quadraticCurveTo(-.02, .03, .1, -.02); x.stroke(); const Q = mulberry(5);
    for (let i = 0; i < 26; i++) { const k = Q(), bx = lerp(-.15, .1, k), by = lerp(.06, -.02, k) - .01 * Math.sin(k * 3); x.lineWidth = .0008; x.beginPath(); x.moveTo(bx, by); const ex = bx + (Q() - .4) * .02, ey = by - .012 - Q() * .03; x.lineTo(ex, ey); x.stroke(); x.save(); x.translate(ex, ey); x.rotate(-1.3 + Q() * .6); LEAF(x, .005); x.restore(); } } }));
  const rains = [rain(S, U, { z: -.104, seed: 13, n: 800, len: .012, lw: .00035, v: .06, col: '#7aa4b4', k: .7 }), rain(S, U, { z: -.06, seed: 17, n: 420, len: .02, lw: .0005, v: .09, col: '#6a92a2', k: .6 })];
  tint(far, '#4e7a88'); tint(mid, '#2e5664'); tint(bank, '#1c3c48'); tint(water, '#3c6e7c'); tint(rip, '#183844'); tint(near, '#05121a'); branch.visible = false;
  return {
    S,
    update(t) {
      const k = t - E.T0;
      for (const l of leaves) { const xx = ((l.x0 + k * l.v) % .5) - .25; l.m.position.set(xx, l.y + .0012 * Math.sin(k * l.w + l.a0), -.0905); l.m.rotation.z = .4 * Math.sin(k * l.w * .5 + l.a0); }
      rip.position.x = (k * .0018) % .2 - .1 + .1;
      const rk = ss(seg(t, 89, 97)); rains.forEach(r => r.set(t, rk));
      U.uLit.value = .85;
      const c = eio(seg(k, -2, E.dur + 2)), cx = lerp(-.025, .03, c), cz = lerp(.41, .37, c);
      aim(S.cam, [cx, .004, cz, cx + .01, -.012, -.09], t, { hand: .0005, handF: .2 });
      this._f = cz + .091;
    },
    post() { return { focus: this._f, aper: 9, maxCoc: 9, bloom: { strength: .28, radius: .55, threshold: 1.15 } }; },
    grade() { return { expo: .95, vig: .5, sat: .98, contrast: .1, lift: [0, .008, .014], gain: [1, 1, 1] }; },
  };
}

// ——— C · the warm room: window, rain, the quilt and the breath; the lamp dims at the end ———
export function room(E) {
  const S = stage({ light: [-.07, -.01, -.1], lightR: .14, lightCol: '#ffcf96', key: .6, keyCol: '#ffe2c0', amb: .16, ambCol: '#6a4a3a', floor: .28, keyPos: [-.08, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.0 });
  const { U } = S;
  S.add(skyPanel({ w: .9, h: .5, z: -.142, stops: [[0, '#04081a'], [.6, '#0c1636'], [1, '#18244a']], stars: 0 }));
  // outside the window: a far dark hill and rain
  const outHill = S.add(sheet({ U, w: .8, h: .36, z: -.134, trans: .7, ppm: 2400, draw: x => { x.fillStyle = PAPER; band(x, -.4, .4, u => .0 + .015 * Math.sin(u * 9 + 1)); } }));
  const outRain = rain(S, U, { z: -.13, seed: 19, n: 1100, len: .016, lw: .00045, v: .07, col: '#7a8cc0', k: .9, trans: .8 });
  // the wall with the window cut out (arched top); warm light glows through it from the lamp
  const WX = .045, WY = .03, WWd = .1, WHt = .1;
  const wall = S.add(sheet({ U, w: .8, h: .4, z: -.112, trans: .5, ppm: 3600, draw: x => { x.fillStyle = PAPER; x.fillRect(-.4, -.2, .8, .4);
    cut(x, () => { x.beginPath(); x.moveTo(WX - WWd / 2, WY - WHt / 2); x.lineTo(WX - WWd / 2, WY + WHt / 2 - WWd / 2); x.arc(WX, WY + WHt / 2 - WWd / 2, WWd / 2, Math.PI, 0, true); x.lineTo(WX + WWd / 2, WY - WHt / 2); x.closePath(); x.fill(); });
    cut(x, () => { x.lineWidth = .0006; for (let i = 0; i < 26; i++) { const yy = -.2 + i * .016; x.beginPath(); x.moveTo(-.4, yy); x.lineTo(WX - WWd / 2 - .01, yy); x.stroke(); } }); } }));   // faint wallpaper stripes, left side only
  const frame = S.add(sheet({ U, w: .14, h: .14, x: WX, y: WY, z: -.106, trans: .1, ppm: 9000, draw: x => { x.fillStyle = PAPER; const w = WWd / 2, h = WHt / 2;
    x.fillRect(-.0015, -h, .003, WHt); x.fillRect(-w, -.01, WWd, .0028); x.fillRect(-w - .008, -h - .004, WWd + .016, .006);   // cross bars + sill
    x.lineWidth = .004; x.strokeStyle = PAPER; x.beginPath(); x.moveTo(-w, -h); x.lineTo(-w, h - w); x.arc(0, h - w, w, Math.PI, 0, true); x.lineTo(w, -h); x.stroke(); } }));
  const curtains = [-1, 1].map(sd => S.add(sheet({ U, w: .05, h: .14, x: WX + sd * (WWd / 2 + .006), y: WY + .002, ay: .07, z: -.1, trans: .6, ppm: 6000, draw: x => { x.fillStyle = PAPER;
    x.beginPath(); x.moveTo(-.022 * sd, .07); x.lineTo(.014 * sd, .07); x.quadraticCurveTo(.0, .0, .016 * sd, -.07); x.lineTo(-.022 * sd, -.07); x.closePath(); x.fill();
    cut(x, () => { x.lineWidth = .0006; for (const f of [-.012, -.004]) { x.beginPath(); x.moveTo(f * sd, .066); x.quadraticCurveTo((f + .008) * sd, 0, f * sd + .006 * sd, -.066); x.stroke(); } }); } })));
  // the bedside lamp on its table (left): the shade glows
  const LX = -.13, LY = -.03;
  const lamp = S.add(sheet({ U, w: .08, h: .12, x: LX, y: LY, z: -.078, trans: .15, glow: 2.4, glowCol: '#ffc477', ppm: 9000, glowRes: 1, draw: x => { x.fillStyle = PAPER;
    x.fillRect(-.03, -.045, .06, .004); x.fillRect(-.026, -.06, .003, .015); x.fillRect(.023, -.06, .003, .015);   // table top + legs
    x.fillRect(-.002, -.041, .004, .03); x.beginPath(); x.ellipse(0, -.041, .008, .003, 0, 0, TAU); x.fill();           // base + stem
    x.save(); x.fillStyle = '#c8a070'; x.beginPath(); x.moveTo(-.016, -.012); x.lineTo(.016, -.012); x.lineTo(.01, .01); x.lineTo(-.01, .01); x.closePath(); x.fill(); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.04, -.06, .08, .12); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-.016, -.012); g.lineTo(.016, -.012); g.lineTo(.01, .01); g.lineTo(-.01, .01); g.closePath(); g.fill(); } }));
  const lampFlare = S.add(glowDisc(.06, '#ffc88a'));
  // the bed: headboard, pillow, and the quilt (stitched squares cut as slits) that rises and falls with the breath
  const head = S.add(sheet({ U, w: .3, h: .12, x: .03, y: -.06, z: -.07, trans: .12, ppm: 6000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.13, -.06); x.lineTo(-.13, .02); x.quadraticCurveTo(0, .05, .13, .02); x.lineTo(.13, -.06); x.closePath(); x.fill();
    cut(x, () => { for (let i = -3; i <= 3; i++) x.fillRect(i * .03 - .001, -.03, .002, .04); }); } }));
  const pillow = S.add(sheet({ U, w: .1, h: .04, x: -.02, y: -.083, z: -.064, trans: .35, ppm: 8000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.ellipse(0, 0, .04, .009, 0, 0, TAU); x.fill(); } }));
  const quilt = S.add(sheet({ U, w: .36, h: .12, x: .05, y: -.11, ay: -.05, z: -.058, trans: .2, ppm: 5000, draw: x => { x.fillStyle = PAPER;
    x.beginPath(); x.moveTo(-.17, -.06); x.lineTo(-.17, .02); x.bezierCurveTo(-.1, .042, -.02, .034, .04, .03); x.bezierCurveTo(.1, .026, .14, .02, .17, .012); x.lineTo(.17, -.06); x.closePath(); x.fill();
    cut(x, () => { x.lineWidth = .0007; for (let i = -5; i <= 5; i++) { x.beginPath(); x.moveTo(i * .03, -.06); x.lineTo(i * .03 + .004, .022 - Math.abs(i) * .002); x.stroke(); } for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(-.17, -.04 + j * .02); x.lineTo(.17, -.044 + j * .02); x.stroke(); } }); } }));
  const floor = S.add(sheet({ U, w: .8, h: .36, z: -.03, trans: .04, ppm: 4000, draw: x => { x.fillStyle = PAPER; band(x, -.4, .4, u => -.138 + .003 * Math.sin(u * 5)); x.fillRect(.16, -.18, .012, .1); x.fillRect(-.16, -.18, .012, .1); } }));
  tint(outHill, '#1c2a52'); tint(wall, '#6a3e24'); tint(frame, '#24120a'); curtains.forEach(m => tint(m, '#8a4a2a')); tint(lamp, '#1c0e08'); tint(head, '#2e180e'); tint(pillow, '#7a5c46'); tint(quilt, '#6a2e1c'); tint(floor, '#0a0504');
  return {
    S,
    update(t) {
      const off = 1 - ss(seg(t, E.H.dim, E.H.dim + 7));   // "nothing at all": the lamp dims to dark
      const on = off * flick(t);
      lamp.material.userData.u.uGlowLit.value = on; lampFlare.position.set(LX, LY + .0, -.0775); lampFlare.userData.set(.5 * on);
      U.uLit.value = .2 + .75 * on; S.key.intensity = .6 * (.25 + .75 * off); S.amb.intensity = .16 * (.3 + .7 * off);
      const br = Math.sin((t - E.T0) * TAU / 5.6);   // one slow breath every 5.6 s
      quilt.position.y = -.11 - .05 + .0014 * br; quilt.scale.y = 1 + .012 * br; pillow.position.y = -.083 + .0004 * br;
      curtains.forEach((m, i) => { m.rotation.z = .006 * Math.sin(t * .35 + i * 2); });
      outRain.set(t);
      const c = eio(seg(t - E.T0, -2, E.dur)), cz = lerp(.44, .38, c), cx = lerp(-.005, .01, c);
      aim(S.cam, [cx, -.012, cz, cx + .005, -.028, -.09], t, { hand: .0004, handF: .2 });
      this._f = cz + .064; this._off = off;
    },
    post() { return { focus: this._f, aper: 9, maxCoc: 9, bloom: { strength: .32, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: .86, vig: .58, sat: .95, contrast: .1, lift: [.006, .003, 0], gain: [1.02, 1, .95], fade: lerp(.0, 1, ss(seg(this._off, 0, .35))) }; },
  };
}
