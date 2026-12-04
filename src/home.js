// Sleep film 1: the apartment high up on a rainy night, and its small kitchen. One builder per room; E.view picks the camera.
import { sheet, skyPanel } from './paper.js';
import { stage, aim } from './stage.js';
import { mulberry, lerp, TAU, ss, seg, eio } from './lib.js';
import { PAPER, tint, cut } from './world.js';
import { glowDisc, band } from './shots.js';

const flick = t => 1 + .02 * Math.sin(t * 2.3) * Math.sin(t * 1.1);
function rain(S, U, o) {   // periodic rain slits that scroll down forever
  const P = .36;
  const m = S.add(sheet({ U, w: o.w ?? .9, h: P * 2, x: o.x || 0, z: o.z, trans: o.trans ?? .6, shadow: false, recv: false, ppm: o.ppm ?? 2600, finish: { grain: false, rim: 0, under: 0 },
    draw: x => { x.strokeStyle = PAPER; x.lineCap = 'round'; const R = mulberry(o.seed);
      for (let i = 0; i < o.n; i++) { const u = (R() - .5) * (o.w ?? .9), y0 = (R() - .5) * P, l = o.len * (.6 + R() * .8); x.lineWidth = o.lw * (.7 + R() * .6);
        for (const dy of [-P, 0, P]) { x.beginPath(); x.moveTo(u, y0 + dy); x.lineTo(u - l * .12, y0 + dy - l); x.stroke(); } } } }));
  tint(m, o.col, o.k ?? 1);
  return { set(t) { m.position.y = .18 - ((t * o.v + o.seed * .07) % P); } };
}
// the city at night beyond the glass: towers with many small lit windows, softened by distance and rain
function city(S, U, x0, x1, z, seed, col, base, hmax, lit) {
  const R = mulberry(seed), B = [];
  for (let u = x0; u < x1; u += .012 + R() * .02) { const w = .01 + R() * .018, h = .02 + R() * hmax; const ws = []; for (let yy = base + .004; yy < base + h - .004; yy += .0045) for (let xx = u + .002; xx < u + w - .002; xx += .0035) if (R() < lit) ws.push([xx, yy]); B.push({ u, w, h, ws }); }
  const W = x1 - x0, cx = (x0 + x1) / 2;
  const m = S.add(sheet({ U, w: W, h: .4, x: cx, z, trans: .5, glow: 1.9, glowCol: '#ffcf8a', ppm: 2600, glowRes: 1, shadow: false,
    draw: x => { x.fillStyle = PAPER; x.translate(-cx, 0); x.fillRect(x0, -.2, W, .2 + base); for (const b of B) { x.fillRect(b.u, base, b.w, b.h); } x.save(); x.fillStyle = '#c8a070'; for (const b of B) for (const [a, c] of b.ws) x.fillRect(a, c, .0016, .0022); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-W / 2, -.2, W, .4); g.translate(-cx, 0); g.fillStyle = '#fff'; for (const b of B) for (const [a, c] of b.ws) g.fillRect(a, c, .0016, .0022); } }));
  tint(m, col); return m;
}
function steam(S, U, x, y, z, n = 3) {   // thin pale wisps that rise and fade, one after another
  const W = [];
  for (let i = 0; i < n; i++) { const m = S.add(sheet({ U, w: .012, h: .03, x, y, z: z + i * .0003, trans: .9, shadow: false, recv: false, ppm: 12000, finish: { grain: false, rim: 0, under: 0 }, draw: c => { c.strokeStyle = PAPER; c.lineWidth = .0009; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 30; k++) { const yy = -.014 + k * .001; const xx = .0025 * Math.sin(yy * 260 + i * 2); k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); } })); W.push(m); }
  return { set(t, k = 1) { W.forEach((m, i) => { const p = ((t / 7 + i / n) % 1); m.position.set(x + .002 * Math.sin(t * .4 + i), y + .012 * p, z + i * .0003); const a = Math.sin(p * Math.PI) * k; m.visible = a > .02; tint(m, '#d8cfc0', a * .9); }); } };
}
const cam = (view, k, t, S, base) => { const v = base[view]; const p = v[0].map((a, i) => lerp(a, v[1][i], eio(k))); aim(S.cam, p, t, { hand: .0004, handF: .2 }); return p[2] - p[5]; };

// ——— the main room ———
export function apartment(E) {
  const S = stage({ light: [-.17, .0, -.1], lightR: .2, lightCol: '#ffc88a', key: .55, keyCol: '#ffe0bc', amb: .15, ambCol: '#5a4434', floor: .22, keyPos: [-.08, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.1 });
  const { U } = S;
  S.add(skyPanel({ w: 1.1, h: .5, z: -.145, stops: [[0, '#05091c'], [.6, '#0e1736'], [1, '#1c2648']], stars: 0 }));
  const cityFar = city(S, U, -.5, .55, -.14, 3, '#2a3660', -.03, .07, .25), cityNear = city(S, U, -.5, .55, -.133, 9, '#151d3c', -.05, .06, .3);
  const rains = [rain(S, U, { z: -.128, seed: 5, n: 1100, len: .014, lw: .0004, v: .06, col: '#7a8cc0', k: .8 }), rain(S, U, { z: -.122, seed: 8, n: 500, len: .02, lw: .0005, v: .085, col: '#6a7cb4', k: .7 })];
  // the wall: big window (x −.06….16), and the narrow tall window of the nook at the far right (x .3….36)
  const BW = [-.06, -.035, .22, .13], NW = [.3, -.05, .06, .15];
  const wall = S.add(sheet({ U, w: 1.0, h: .4, z: -.11, trans: .45, ppm: 3000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.5, -.2, 1, .4);
    cut(x, () => { x.fillRect(BW[0], BW[1], BW[2], BW[3]); x.beginPath(); x.moveTo(NW[0], NW[1]); x.lineTo(NW[0], NW[1] + NW[3] - NW[2] / 2); x.arc(NW[0] + NW[2] / 2, NW[1] + NW[3] - NW[2] / 2, NW[2] / 2, Math.PI, 0, true); x.lineTo(NW[0] + NW[2], NW[1]); x.closePath(); x.fill(); }); } }));
  const frames = S.add(sheet({ U, w: 1.0, h: .4, z: -.106, trans: .08, ppm: 4500, draw: x => { x.fillStyle = PAPER; x.strokeStyle = PAPER; x.lineWidth = .004;
    x.strokeRect(BW[0], BW[1], BW[2], BW[3]); for (const f of [1 / 3, 2 / 3]) x.fillRect(BW[0] + BW[2] * f - .0015, BW[1], .003, BW[3]); x.fillRect(BW[0] - .008, BW[1] - .006, BW[2] + .016, .007);
    x.lineWidth = .003; x.beginPath(); x.moveTo(NW[0], NW[1]); x.lineTo(NW[0], NW[1] + NW[3] - NW[2] / 2); x.arc(NW[0] + NW[2] / 2, NW[1] + NW[3] - NW[2] / 2, NW[2] / 2, Math.PI, 0, true); x.lineTo(NW[0] + NW[2], NW[1]); x.stroke(); x.fillRect(NW[0] + NW[2] / 2 - .001, NW[1], .002, NW[3] - .01); } }));
  // the nook: bench with a dark plum cushion faded in the middle, two small cushions
  const nook = S.add(sheet({ U, w: .14, h: .08, x: .33, y: -.08, z: -.092, trans: .2, ppm: 8000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.05, -.04, .1, .03);
    x.save(); x.fillStyle = '#7a5a74'; x.beginPath(); x.roundRect(-.048, -.012, .096, .012, .004); x.fill(); x.restore();
    x.beginPath(); x.ellipse(-.038, .004, .011, .014, -.3, 0, TAU); x.fill(); x.beginPath(); x.ellipse(.038, .004, .011, .014, .3, 0, TAU); x.fill(); } }));
  // floor lamp (left): the shade glows amber
  const LX = -.2;
  const lamp = S.add(sheet({ U, w: .06, h: .24, x: LX, y: -.04, z: -.085, trans: .12, glow: 2.4, glowCol: '#ffc477', ppm: 7000, glowRes: 1, draw: x => { x.fillStyle = PAPER;
    x.fillRect(-.0015, -.12, .003, .17); x.beginPath(); x.ellipse(0, -.118, .014, .004, 0, 0, TAU); x.fill();
    x.save(); x.fillStyle = '#c8a070'; x.beginPath(); x.moveTo(-.022, .045); x.lineTo(.022, .045); x.lineTo(.014, .08); x.lineTo(-.014, .08); x.closePath(); x.fill(); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.03, -.12, .06, .24); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-.022, .045); g.lineTo(.022, .045); g.lineTo(.014, .08); g.lineTo(-.014, .08); g.closePath(); g.fill(); } }));
  const lampFlare = S.add(glowDisc(.07, '#ffc88a'));
  // the low sofa with its cushion, and the oatmeal blanket with one rust stripe (folded, or drawn across the lap)
  const sofa = S.add(sheet({ U, w: .2, h: .08, x: -.08, y: -.085, z: -.08, trans: .12, ppm: 6000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.09, -.04, .18, .05, .01); x.fill(); x.beginPath(); x.roundRect(-.095, -.04, .02, .065, .006); x.fill(); x.beginPath(); x.roundRect(.075, -.04, .02, .065, .006); x.fill();
    cut(x, () => { x.lineWidth = .0006; x.beginPath(); x.moveTo(-.075, -.012); x.lineTo(.075, -.012); x.stroke(); x.beginPath(); x.moveTo(0, -.012); x.lineTo(0, .008); x.stroke(); }); } }));
  const cushion = S.add(sheet({ U, w: .04, h: .035, x: -.14, y: -.07, z: -.077, trans: .3, ppm: 9000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.roundRect(-.016, -.013, .032, .026, .008); x.fill(); } }));
  const blanketDraw = drape => x => { x.fillStyle = '#c8b48a'; if (drape) { x.beginPath(); x.moveTo(-.07, .012); x.quadraticCurveTo(0, .02, .06, .01); x.lineTo(.065, -.04); x.quadraticCurveTo(0, -.046, -.072, -.038); x.closePath(); x.fill(); x.fillStyle = '#9a4a2a'; x.fillRect(-.071, -.03, .136, .003); }
    else { x.beginPath(); x.roundRect(-.022, -.008, .044, .016, .003); x.fill(); x.fillStyle = '#9a4a2a'; x.fillRect(-.022, -.004, .044, .0022); } };
  const folded = S.add(sheet({ U, w: .06, h: .03, x: -.105, y: -.083, z: -.075, trans: .3, ppm: 9000, draw: blanketDraw(false) }));
  const draped = S.add(sheet({ U, w: .16, h: .07, x: -.08, y: -.1, z: -.074, trans: .3, ppm: 7000, draw: blanketDraw(true) }));
  // the low table with the heavy handmade mug, steam rising
  const TX = .05, TY = -.1;
  const table = S.add(sheet({ U, w: .16, h: .06, x: TX, y: TY, z: -.062, trans: .1, ppm: 7000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.07, .004, .14, .008); x.fillRect(-.062, -.03, .006, .034); x.fillRect(.056, -.03, .006, .034); } }));
  const mug = S.add(sheet({ U, w: .03, h: .03, x: TX + .012, y: TY + .022, z: -.06, trans: .15, ppm: 14000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.moveTo(-.008, -.009); x.lineTo(.008, -.009); x.lineTo(.0085, .009); x.lineTo(-.0085, .009); x.closePath(); x.fill();
    x.lineWidth = .0022; x.strokeStyle = PAPER; x.beginPath(); x.arc(.0105, .001, .0045, -1.3, 1.3); x.stroke(); cut(x, () => { x.lineWidth = .0004; x.beginPath(); x.moveTo(-.0084, .005); x.lineTo(.0084, .005); x.stroke(); }); } }));
  const st = steam(S, U, TX + .012, TY + .046, -.0595);
  // the floor: pale honeyed boards with cut seams, dark at the very front
  const floor = S.add(sheet({ U, w: 1.0, h: .4, z: -.05, trans: .25, ppm: 3000, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, () => -.125, -.2);
    cut(x, () => { x.lineWidth = .0005; for (let i = 0; i < 4; i++) { const yy = -.13 - i * .016; x.beginPath(); x.moveTo(-.5, yy); x.lineTo(.5, yy); x.stroke(); } }); } }));
  const front = S.add(sheet({ U, w: 1.0, h: .4, z: -.025, trans: .03, ppm: 2500, draw: x => { x.fillStyle = PAPER; band(x, -.5, .5, u => -.178 + .002 * Math.sin(u * 7), -.2); } }));
  tint(wall, '#5e3a24'); tint(frames, '#1e100a'); tint(nook, '#3a2016'); tint(lamp, '#1a0e08'); tint(sofa, '#3c2418'); tint(cushion, '#7a4e34'); folded.material.color.setScalar(.95); draped.material.color.setScalar(.5);
  tint(table, '#241208'); tint(mug, '#3e4e58'); tint(floor, '#8a6038'); tint(front, '#0a0504');
  const lap = E.view === 'lap'; folded.visible = !lap; draped.visible = lap;
  const V = {   // [from, to]: camera [px,py,pz, tx,ty,tz]
    wide: [[.0, .0, .52, .0, -.02, -.09], [.02, -.01, .44, .02, -.03, -.09]],
    mug: [[.07, -.06, .2, TX + .012, TY + .03, -.06], [.068, -.068, .17, TX + .012, TY + .03, -.06]],
    window: [[.04, .02, .3, .05, .02, -.12], [.06, .015, .26, .06, .012, -.12]],
    cushion: [[-.07, -.06, .24, -.1, -.08, -.08], [-.09, -.065, .21, -.105, -.082, -.08]],
    lap: [[-.06, -.07, .25, -.08, -.095, -.075], [-.075, -.075, .22, -.085, -.097, -.075]],
    nook: [[.3, -.035, .27, .33, -.045, -.1], [.32, -.035, .23, .33, -.045, -.1]],
  };
  return {
    S,
    update(t) {
      const k = seg(t, E.T0 - 2.4, E.T0 + E.dur), on = flick(t);
      lamp.material.userData.u.uGlowLit.value = on; lampFlare.position.set(LX, .022, -.084); lampFlare.userData.set(.5 * on); U.uLit.value = .9;
      rains.forEach(r => r.set(t)); st.set(t, E.view === 'window' || E.view === 'nook' ? 0 : 1);
      this._f = cam(E.view, k, t, S, V); this._fade = E.fadeAt ? 1 - ss(seg(t, E.fadeAt, E.fadeAt + 15)) : 1;
    },
    post() { return { focus: this._f, aper: 8, maxCoc: 9, bloom: { strength: .32, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: .86, vig: .58, sat: .95, contrast: .1, lift: [.006, .003, 0], gain: [1.02, 1, .95], fade: this._fade }; },
  };
}

// ——— the small kitchen: tiled wall, a small window, the counter, the cast-iron kettle, a clock keeping time ———
export function kitchen(E) {
  const S = stage({ light: [.0, .06, -.1], lightR: .14, lightCol: '#ffd29a', key: .6, keyCol: '#ffe6c4', amb: .15, ambCol: '#5a4434', floor: .25, keyPos: [0, .3, .3], keyTarget: [0, -.03, -.09], keyAngle: 1.0 });
  const { U } = S;
  S.add(skyPanel({ w: .9, h: .5, z: -.145, stops: [[0, '#05091c'], [1, '#18223f']], stars: 0 }));
  const cityK = city(S, U, -.2, .3, -.14, 17, '#1e2850', -.0, .05, .25);
  const r1 = rain(S, U, { z: -.13, seed: 23, n: 900, len: .014, lw: .0004, v: .06, col: '#7a8cc0', k: .8 });
  const SW = [.05, .02, .07, .055];   // the small window above the counter
  const tiles = S.add(sheet({ U, w: .9, h: .4, z: -.11, trans: .5, ppm: 3000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.45, -.2, .9, .4); cut(x, () => { x.fillRect(SW[0], SW[1], SW[2], SW[3]); x.lineWidth = .0005;
    for (let yy = -.2; yy < .2; yy += .012) { x.beginPath(); x.moveTo(-.45, yy); x.lineTo(.45, yy); x.stroke(); } for (let xx = -.45; xx < .45; xx += .012) { x.beginPath(); x.moveTo(xx, -.06); x.lineTo(xx, .01); x.stroke(); } }); } }));
  const sframe = S.add(sheet({ U, w: .1, h: .08, x: SW[0] + SW[2] / 2, y: SW[1] + SW[3] / 2, z: -.106, trans: .08, ppm: 9000, draw: x => { x.strokeStyle = PAPER; x.fillStyle = PAPER; x.lineWidth = .003; x.strokeRect(-SW[2] / 2, -SW[3] / 2, SW[2], SW[3]); x.fillRect(-.001, -SW[3] / 2, .002, SW[3]); x.fillRect(-SW[2] / 2 - .005, -SW[3] / 2 - .005, SW[2] + .01, .005); } }));
  // the fixture above the counter (glows), cabinets on the left
  const fix = S.add(sheet({ U, w: .05, h: .06, x: -.03, y: .1, z: -.095, trans: .12, glow: 2.4, glowCol: '#ffcf86', ppm: 9000, glowRes: 1, draw: x => { x.fillStyle = PAPER; x.fillRect(-.001, .0, .002, .03); x.save(); x.fillStyle = '#c8a070'; x.beginPath(); x.moveTo(-.014, -.012); x.lineTo(.014, -.012); x.lineTo(.006, .001); x.lineTo(-.006, .001); x.closePath(); x.fill(); x.restore(); },
    glowDraw: g => { g.fillStyle = '#000'; g.fillRect(-.025, -.03, .05, .06); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-.014, -.012); g.lineTo(.014, -.012); g.lineTo(.006, .001); g.lineTo(-.006, .001); g.closePath(); g.fill(); } }));
  const fixFlare = S.add(glowDisc(.05, '#ffd29a'));
  const cab = S.add(sheet({ U, w: .9, h: .4, z: -.1, trans: .1, ppm: 3000, draw: x => { x.fillStyle = PAPER; x.fillRect(-.45, .06, .38, .14); cut(x, () => { x.lineWidth = .0007; for (let u = -.4; u < -.08; u += .05) { x.strokeRect(u, .07, .044, .1); } }); } }));
  // the clock on the wall (right), its second hand sweeping
  const CX = .2, CY = .07;
  const clock = S.add(sheet({ U, w: .05, h: .05, x: CX, y: CY, z: -.098, trans: .35, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.arc(0, 0, .02, 0, TAU); x.fill();
    cut(x, () => { for (let i = 0; i < 12; i++) { const a = i * TAU / 12; x.save(); x.rotate(a); x.fillRect(-.0005, .015, .001, .003); x.restore(); } }); } }));
  const hand = (len, w, z, col) => { const m = S.add(sheet({ U, w: .05, h: .05, x: CX, y: CY, z, trans: .05, shadow: false, ppm: 12000, finish: { rim: 0, under: 0 }, draw: x => { x.fillStyle = PAPER; x.fillRect(-w / 2, -.002, w, len + .002); } })); tint(m, col); return m; };
  const hH = hand(.009, .0016, -.0975, '#1a0e08'), hM = hand(.014, .0011, -.0972, '#1a0e08'), hS = hand(.016, .0005, -.097, '#7a2a1a');
  // the counter with the cast-iron kettle and a few jars
  const counter = S.add(sheet({ U, w: .9, h: .4, z: -.075, trans: .12, ppm: 3500, draw: x => { x.fillStyle = PAPER; x.fillRect(-.45, -.2, .9, .135); x.fillRect(-.45, -.068, .9, .006);
    cut(x, () => { x.lineWidth = .0006; for (let u = -.4; u < .45; u += .07) x.strokeRect(u, -.16, .062, .085); }); } }));
  const KX = -.02, KY = -.06;
  const kettle = S.add(sheet({ U, w: .06, h: .05, x: KX, y: KY + .02, z: -.072, trans: .05, ppm: 12000, draw: x => { x.fillStyle = PAPER; x.beginPath(); x.ellipse(0, -.004, .018, .013, 0, 0, TAU); x.fill(); x.fillRect(-.018, -.018, .036, .008);
    x.beginPath(); x.moveTo(.014, -.002); x.quadraticCurveTo(.03, .0, .03, .012); x.lineTo(.027, .012); x.quadraticCurveTo(.024, .004, .013, .004); x.closePath(); x.fill(); x.lineWidth = .0022; x.strokeStyle = PAPER; x.beginPath(); x.arc(0, .006, .013, Math.PI * .1, Math.PI * .9); x.stroke(); x.beginPath(); x.ellipse(0, .01, .004, .0016, 0, 0, TAU); x.fill(); } }));
  const kst = steam(S, U, KX + .028, KY + .04, -.0715, 2);
  const jars = S.add(sheet({ U, w: .1, h: .05, x: .14, y: KY + .02, z: -.073, trans: .5, ppm: 9000, draw: x => { x.fillStyle = PAPER; for (const [u, w, h] of [[-.03, .012, .03], [-.012, .01, .022], [.006, .014, .026]]) { x.beginPath(); x.roundRect(u, -.02, w, h, .002); x.fill(); x.fillRect(u + .001, -.02 + h, w - .002, .003); } } }));
  const front = S.add(sheet({ U, w: .9, h: .4, z: -.03, trans: .03, ppm: 2500, draw: x => { x.fillStyle = PAPER; band(x, -.45, .45, () => -.17, -.2); } }));
  tint(tiles, '#6e5440'); tint(sframe, '#1e100a'); tint(fix, '#1a0e08'); tint(cab, '#2e1a10'); tint(clock, '#c8b48a'); tint(counter, '#3a2214'); tint(kettle, '#121010'); tint(jars, '#8a7050'); tint(front, '#0a0504');
  const V = {
    wide: [[.0, .02, .48, .0, .0, -.09], [.01, .015, .41, .01, -.004, -.09]],
    kettle: [[-.0, -.03, .2, KX, KY + .02, -.072], [-.01, -.035, .17, KX, KY + .02, -.072]],
    window: [[.07, .04, .22, SW[0] + SW[2] / 2, SW[1] + SW[3] / 2, -.11], [.085, .045, .19, SW[0] + SW[2] / 2, SW[1] + SW[3] / 2, -.11]],
    clock: [[.17, .06, .2, CX, CY, -.098], [.19, .066, .16, CX, CY, -.098]],
  };
  return {
    S,
    update(t) {
      const k = seg(t, E.T0 - 2.4, E.T0 + E.dur), on = flick(t);
      fix.material.userData.u.uGlowLit.value = on; fixFlare.position.set(-.03, .093, -.094); fixFlare.userData.set(.45 * on); U.uLit.value = .9;
      r1.set(t); kst.set(t, .6);
      hS.rotation.z = -(t % 60) / 60 * TAU; hM.rotation.z = -((t / 60 + 22) % 60) / 60 * TAU; hH.rotation.z = -((t / 3600 + 11.4) % 12) / 12 * TAU;
      this._f = cam(E.view, k, t, S, V);
    },
    post() { return { focus: this._f, aper: 8, maxCoc: 9, bloom: { strength: .3, radius: .6, threshold: 1.1 } }; },
    grade() { return { expo: .86, vig: .58, sat: .95, contrast: .1, lift: [.006, .003, 0], gain: [1.02, 1, .95] }; },
  };
}
