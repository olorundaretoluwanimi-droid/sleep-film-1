// Sleep film 1: the picture for the first 25 min of the soundtrack (the rest is black, added in finish.yml).
// ?from=a&to=b renders a span; ?ssaa=N supersampling (default 1 here: software WebGL on CI).
import * as THREE from 'three';
import { Pipe } from './post.js';
import { dispose } from './stage.js';
import { ss, seg, clamp } from './lib.js';
import { cottage, stream } from './scenes.js';
import { apartment, kitchen } from './home.js';

const Q = new URLSearchParams(location.search), SSAA = +(Q.get('ssaa') || 1);
const TL = { DUR: 1516, H: {}, SHOTS: [['A', 0], ['B', 58.5], ['apt:wide', 124], ['apt:mug', 360], ['apt:window', 435], ['apt:cushion', 524], ['kit:wide', 643], ['kit:kettle', 750], ['kit:window', 848], ['kit:clock', 888], ['apt:wide', 1030], ['apt:mug', 1192], ['apt:window', 1250], ['apt:lap', 1318], ['apt:nook', 1415]] };
const FROM = Q.has('from') ? +Q.get('from') : 0, TO = Q.has('to') ? +Q.get('to') : TL.DUR;
window.DUR = +(TO - FROM).toFixed(3);
const BUILD = { A: cottage, B: stream, apt: apartment, kit: kitchen };
const DISS = 2.4;   // slow dissolves for sleep
const plan = TL.SHOTS.map(([id, start]) => ({ id, start }));
plan.forEach((s, i) => { s.end = i + 1 < plan.length ? plan[i + 1].start : TL.DUR; });

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(SSAA); renderer.setSize(1920, 1080, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
const pipe = new Pipe(renderer, 1920, 1080, SSAA);

const live = new Map();
function get(i) { if (!live.has(i)) live.set(i, BUILD[plan[i].id.split(':')[0]]({ H: TL.H, view: plan[i].id.split(':')[1], T0: plan[i].start, dur: plan[i].end - plan[i].start, fadeAt: i === plan.length - 1 ? 1500 : 0 })); return live.get(i); }
function gc(keep) { for (const [i, s] of live) if (!keep.includes(i)) { dispose(s.S.scene); live.delete(i); } }
function draw(i, t, target) { const s = get(i); s.update(t); pipe.shot(s.S.scene, s.S.cam, s.post(), target); return s.grade(); }

function R(t) {
  let i = plan.findIndex(p => t >= p.start && t < p.end); if (i < 0) i = plan.length - 1;
  const p = plan[i], tl = t - p.start;
  let g, mixB = 0;
  if (i > 0 && tl < DISS) { draw(i - 1, t, pipe.rtA); g = draw(i, t, pipe.rtB); mixB = ss(tl / DISS); gc([i - 1, i]); }
  else { g = draw(i, t, pipe.rtA); gc([i]); }
  pipe.final({ ...g, mixB, fade: (g.fade ?? 1) * ss(clamp(t / 4)) });   // 4 s fade up from black at the very start
}
window.render = t => R(FROM + t);
window.READY = true;
