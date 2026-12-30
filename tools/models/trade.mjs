// Round 201: the Leechwife, a trader met now and then on the way down (sheet `trade`). She sits under a frame of jars
// with leeches in them and takes blood, Wounds and Emberstones, never gold. Under the veil there is darkness and a
// light that runs. `wife` has four frames (she breathes, the leeches turn), `left` is what stands there once she is
// done: an empty jar and the lid she traded on.
import { Fig, chain, ell, poly, rect, mat, bands, C, robe, links, sag, eyes, sin, cos, PI } from './kit.mjs';

const W = 104, H = 104, G = 97, CX = 50;
const glass = mat('slate', 1, 3, 5, 7), bloodM = mat('blood', 2, 4, 6, 7), dark = mat('ink', 2, 1, 1, 0, 0);
// A jar with its foot at (x, y): glass, something red in it, a leech or two against the side, a tied cloth lid.
function jar(F, x, y, w, h, t, n = 1, lit = false) {
  F.piece(poly([[x - w, y], [x - w - 0.6, y - h * 0.4], [x - w, y - h + 1], [x - w * 0.7, y - h], [x + w * 0.7, y - h], [x + w, y - h + 1], [x + w + 0.6, y - h * 0.4], [x + w, y]], { smooth: true }), glass, { bev: 2 });
  const B = F.piece(poly([[x - w + 1, y - 1], [x - w + 0.6, y - h * 0.62], [x + w - 0.6, y - h * 0.62], [x + w - 1, y - 1]]), lit ? mat('blood', 0, 1, 2, 4) : bloodM, { line: false, cast: 0, bev: 1.5 });
  for (let k = 0; k < n; k++) { const a = t * PI / 2 + k * 2.4, lx = x + (k ? 1 : -1) * w * 0.3, ly = y - h * (0.3 + k * 0.2) + sin(a) * 0.8; F.line([[lx - 1.4, ly + 1], [lx, ly - 0.4 + cos(a)], [lx + 1.4, ly - 1.4]], 'ink0', B); F.dot(lx, ly - 1 + cos(a), 'blood3', B); }
  F.line([[x - w + 1, y - h + 3], [x - w + 1, y - h * 0.4]], 'slate0'); F.piece(poly([[x - w * 0.95, y - h + 1.4], [x - w * 0.8, y - h - 1.6], [x + w * 0.8, y - h - 1.6], [x + w * 0.95, y - h + 1.4]]), C.linenD, { cast: 0 }); F.line([[x - w * 0.8, y - h + 0.6], [x + w * 0.8, y - h + 0.6]], 'wood5');
}
function lid(F) { // a coffin lid on two stones, her counter
  for (const x of [CX + 2, CX + 34]) F.piece(poly([[x - 4, G], [x - 4.6, G - 4], [x, G - 6], [x + 4.4, G - 4], [x + 4, G]]), C.stoneD);
  const L = F.piece(poly([[CX - 8, G - 7], [CX - 3, G - 12], [CX + 38, G - 12], [CX + 45, G - 8.6], [CX + 41, G - 5.6], [CX - 5, G - 5.6]]), C.brownD, { bev: 2 }); F.line([[CX - 5, G - 9], [CX + 42, G - 9]], 'shroud5', L); for (const x of [CX, CX + 14, CX + 28, CX + 38]) F.dot(x, G - 10.6, 'iron2');
}
function wife(t) {
  const F = new Fig(W, H).soft(), b = [0, 0, 1, 1][t], sh = G - 38 + b, cx = CX - 4, hx = cx + 9, hy = sh - 3 + b * 0.5;
  // the frame on her back: two poles, three shelves, jars
  for (const [x0, x1] of [[cx - 22, cx - 25], [cx + 3, cx + 2]]) F.piece(chain([[x0, G - 18, 1.5], [x1, 9 + b, 1.4]]), C.woodD, { tex: bands(9, 0) });
  for (const [y, n] of [[G - 34, 0], [G - 54, 1], [G - 70, 2]]) { const yy = y + b, x0 = cx - 25 - n * 0.6; F.piece(rect(x0 - 1, yy, 31, 2.6), C.wood); }
  const Y = (k) => G - 34 - [0, 20, 36][k] + b;
  jar(F, cx - 18, Y(1), 4.6, 12, t, 2); jar(F, cx - 7, Y(1), 4, 10, t + 1, 1); jar(F, cx - 18, Y(2), 4, 9, t + 2, 1); jar(F, cx - 6.6, Y(2), 5, 11, t + 3, 2);
  F.piece(poly([[cx - 27, 11 + b], [cx - 21, 5 + b], [cx - 4, 4 + b], [cx + 5, 10 + b], [cx + 4, 14 + b], [cx - 26, 15 + b]], { smooth: true }), C.stoneD, { bev: 3 }); links(F, sag([cx - 25, 15 + b], [cx - 26 + (t % 2), 29 + b], 0), C.iron, 1.3); F.piece(ell([cx - 26 + (t % 2), 32 + b], 2.6, 2.6), bloodM);
  // her body: layers of shawl over a heap of skirts, sitting
  robe(F, cx + 1, G - 22, G - 1, 14, 22, C.night, { n: 9, jag: 1.4, sway: 0 });
  const S2 = F.piece(poly([[cx - 15, G - 4], [cx - 17, G - 16], [cx - 13, sh + 4], [cx - 4, sh - 5], [cx + 8, sh - 4], [cx + 15, sh + 6], [cx + 18, G - 16], [cx + 13, G - 9], [cx + 4, G - 12], [cx - 4, G - 6]], { smooth: true }), mat('shroud', 3, 4, 6, 8), { bev: 7 });
  F.fold([[cx - 9, sh + 6], [cx - 11, sh + 17], [cx - 9, sh + 27]], 1, S2); F.fold([[cx - 3, sh + 9], [cx - 3, sh + 20], [cx, sh + 27]], 1, S2); F.fold([[cx + 9, sh + 10], [cx + 12, sh + 20]], 1, S2);
  lid(F);
  // the far arm lies along the lid, palm up
  F.limb(() => { F.piece(chain([[cx + 9, sh + 8, 4], [cx + 23, sh + 17, 3], [cx + 32, G - 15 + b * 0.5, 1.8]]), mat('shroud', 4, 5, 7, 8)); F.piece(chain([[cx + 32, G - 15 + b * 0.5, 1.5], [cx + 37, G - 14, 1.7]]), C.pale); for (let k = 0; k < 4; k++) F.piece(chain([[cx + 37, G - 14.6 + k * 0.7, 0.8], [cx + 41 + k * 0.5, G - 16.6 + k * 1.3, 0.7], [cx + 43 - k * 0.6, G - 18.4 + k * 1.2, 0.5]]), C.pale, { cast: 0 }); });
  // the veil: tall, falling past the shoulders, dark inside
  const V = F.piece(poly([[hx - 9, hy + 13], [hx - 11, hy - 2], [hx - 7, hy - 13], [hx + 1, hy - 17], [hx + 9, hy - 12], [hx + 11.6, hy - 1], [hx + 10, hy + 12], [hx + 5, hy + 15], [hx + 1, hy + 12], [hx - 4, hy + 16]], { smooth: true }), mat('stone', 4, 5, 7, 8), { bev: 5 });
  F.piece(poly([[hx - 5, hy + 7], [hx - 5.6, hy - 3], [hx - 1, hy - 9.4], [hx + 5, hy - 8.6], [hx + 8.6, hy - 1], [hx + 7.4, hy + 7], [hx + 2, hy + 10]], { smooth: true }), dark, { bev: 3 });
  eyes(F, hx + 1.6, hy + 0.5, { eye: 'rose1', glow: 'rose3', shape: 'curl' });
  F.fold([[hx - 7.6, hy - 6], [hx - 8.4, hy + 3], [hx - 6.6, hy + 11]], 1, V); F.fold([[hx + 9.4, hy - 2], [hx + 9, hy + 8]], 1, V); F.piece(chain([[hx - 8, hy - 9, 1.1], [hx + 1, hy - 12, 1.2], [hx + 9.4, hy - 8, 1.1]]), C.iron, { cast: 0 }); for (const [x, y] of [[-5, -10.6], [1, -12], [7, -9.6]]) F.dot(hx + x, hy + y, 'blood1');
  // the near hand holds up a jar with a light in it
  const jx = cx + 28, jy = G - 24 + b; jar(F, jx, jy, 4.6, 12, t, 1, true);
  F.limb(() => { F.piece(chain([[cx - 1, sh + 13, 4.6], [cx + 11, sh + 23, 3.6], [jx - 5, jy + 1, 2.2]]), mat('shroud', 3, 4, 6, 7)); F.piece(chain([[jx - 5, jy + 1, 1.4], [jx - 1, jy + 1.6, 1.8]]), C.pale); for (let k = 0; k < 4; k++) F.piece(chain([[jx - 3 + k * 2.2, jy + 1.6, 0.9], [jx - 3.6 + k * 2.4, jy - 3 - (k % 2), 0.7]]), C.pale, { cast: 0 }); });
  // on the lid: a small scale of stones, a leech getting away
  F.piece(ell([cx + 13, G - 12.4], 3, 1.6), C.char, { cast: 0 }); F.line([[cx + 11, G - 12.6], [cx + 15, G - 12.6]], 'ember3'); F.dot(cx + 12, G - 13, 'ember1'); const q = [0, 0.6, 1.2, 0.6][t]; F.line([[cx + 5 - q, G - 11], [cx + 6.6, G - 12 - q * 0.8], [cx + 8 + q * 0.4, G - 11]], 'ink0'); F.dot(cx + 6.6, G - 13 - q * 0.8, 'blood4');
  return F.frame(CX, G);
}
function left() { const F = new Fig(W, H); lid(F); F.piece(poly([[CX + 10, G - 11.6], [CX + 9.4, G - 16], [CX + 10, G - 22], [CX + 17, G - 22], [CX + 17.6, G - 16], [CX + 17, G - 11.6]], { smooth: true }), glass, { bev: 2 }); F.piece(poly([[CX + 11.4, G - 18], [CX + 11.4, G - 13], [CX + 15.6, G - 13], [CX + 15.6, G - 18]]), dark, { line: false, cast: 0 }); F.line([[CX + 11, G - 20], [CX + 11, G - 14]], 'slate0'); F.line([[CX + 22, G - 11], [CX + 26, G - 12], [CX + 30, G - 10.6]], 'blood5'); F.dot(CX + 31, G - 10.6, 'blood4'); return F.frame(CX, G); }
// Round 202: the ones she feeds: bodies the Saint left behind on the way down, still awake. `fed_<class>`: three ways of
// lying (against a wall, on its side over a slab, on its knees with its head down), each dry and then fed (the light in
// the hood comes back, and the tube is full). A leech jar stands by each.
import { torso, hood, arm, leg } from './kit.mjs';
import { IDX } from '../ink.mjs';
import { casket, KNUCKLE } from './slingbody.mjs';
const LEFT = { saint: ['crimson', 'gold0', 'ember2'], mendicant: ['slate', 'moss0', 'moss3'], anchoress: ['violet', 'violet0', 'violet2'], smith: ['roof', 'blood0', 'blood2'], sling: ['teal', 'gold0', 'ember1'] };
const glowM = mat('blood', 0, 1, 2, 4);
function fed(cls, pose, on) {
  const [ramp, eye, glow] = LEFT[cls], F = new Fig(84, 64).soft(), g = 58, M = mat(ramp, 4, 5, 7, 8), D = mat(ramp, 5, 6, 8, 8), sk = mat('cloth', 3, 4, 6, 7), dust = (pts) => { for (const [x, y] of pts) F.dot(x, y, 'stone2'); };
  const box = (x, y, a) => { if (cls === 'sling') casket(F, [x, y], a, { wall: mat('gold', 3, 5, 6, 8, 8), roof: mat('gold', 4, 6, 7, 8, 8), edge: 'gold3', light: (on ? ['gold0', 'gold1', 'ember1'] : ['gold7', 'gold8', 'ink3']).map((c) => IDX[c]) }); }; // round 252: the Ossuarist's casket
  const look = (x, y) => (on && cls === 'sling' ? F.raw(x - 1, y - 2, KNUCKLE[0], { a: eye, b: 'gold1', c: glow }) : on ? eyes(F, x, y, { eye, glow, shape: 'slash' }) : F.dot(x + 1, y, `${ramp}5`)), tube = (a, b, c) => { const P = Array.from({ length: 13 }, (_, i) => { const t = i / 12, u = 1 - t; return [a[0] * u * u + 2 * b[0] * t * u + c[0] * t * t, a[1] * u * u + 2 * b[1] * t * u + c[1] * t * t]; }); F.piece(chain(P.map((p) => [...p, 0.9])), on ? bloodM : C.linenD, { cast: 0 }); };
  const head = (x, y) => { if (cls === 'smith') { // a squat helm with a barred door, the light in it out or back again
    F.piece(ell([x + 0.6, y + 7], 7, 3), M); const h = F.piece(poly([[x - 7, y + 6], [x - 7.4, y - 3], [x - 3, y - 8], [x + 3, y - 8.4], [x + 7, y - 4], [x + 7.4, y + 6]]), C.ironD, { bev: 2.4 }); F.piece(poly([[x - 1.6, y - 3.4], [x + 7, y - 3.4], [x + 7, y + 4.4], [x - 1.6, y + 4.4]]), on ? glowM : dark, { cast: 0, bev: 1 }); for (const k of [0.4, 2.8, 5.2]) F.line([[x + k, y - 3], [x + k, y + 4]], 'ink0'); return h; } hood(F, x, y, M); const o = F.piece(poly([[x - 3, y + 5], [x - 3.4, y - 2], [x + 0.6, y - 5.4], [x + 5.4, y - 2.6], [x + 5.4, y + 4], [x + 1.6, y + 6.4]], { smooth: true }), dark, { bev: 2, cast: 0 }); look(x + 1.6, y + 0.4); return o; };
  if (pose === 0) { // sitting against a broken bit of wall, legs out, hands open
    F.piece(poly([[14, g], [13, g - 26], [17, g - 34], [24, g - 31], [28, g - 38], [36, g - 35], [38, g - 22], [42, g - 14], [42, g]]), C.stoneD, { bev: 3 }); for (const [a, b, c] of [[14, 40, 10], [15, 38, 20], [18, 36, 28]]) F.line([[a, g - c], [b, g - c]], 'stone8'); F.line([[24, g - 10], [24, g - 20]], 'stone8'); F.line([[31, g - 20], [31, g - 28]], 'stone8');
    box(23, g - 25, -0.16); jar(F, 68, g, 5, 13, on ? 1 : 0, 2, on); tube([66, g - 14], [54, g - 34], [43, g - 13]);
    leg(F, [36, g - 5], [58, g - 3], { thigh: D, shin: sk, foot: sk, r: [3.6, 2.4, 1.8], toe: 3, side: -1 }); robe(F, 34, g - 14, g, 8, 13, M, { n: 6, jag: 2, sway: 2 }); leg(F, [34, g - 4], [55, g - 1], { thigh: M, shin: sk, foot: sk, r: [3.8, 2.4, 1.8], toe: 3, side: -1 });
    const V = torso(F, 33, g - 27, 34, g - 9, 8, 7.4, M, { bev: 5 }); F.fold([[30, g - 22], [31, g - 12]], 1, V); F.dot(36, g - 19, 'blood4'); F.line([[34, g - 22], [37, g - 17]], 'blood5', V);
    arm(F, [26, g - 24], [22, g - 3], { sleeve: M, fore: sk, r: [3, 2.3, 1.6], hand: sk, kind: 'open', ang: 0.4, side: 1 }); arm(F, [40, g - 24], [45, g - 8], { sleeve: M, fore: sk, r: [3, 2.3, 1.6], hand: sk, kind: 'open', ang: 0.2 }); head(37, on ? g - 36 : g - 33.5); dust([[30, g - 28], [41, g - 26], [37, g - 7], [46, g - 5]]);
  } else if (pose === 1) { // laid out over a slab, one arm hanging to the jar
    F.piece(poly([[10, g - 14], [16, g - 20], [68, g - 20], [74, g - 14], [73, g], [11, g]]), C.stoneD, { bev: 3 }); F.piece(poly([[10, g - 14], [16, g - 20], [68, g - 20], [74, g - 14]]), C.stone, { bev: 2 }); F.line([[30, g - 11], [33, g - 5], [31, g]], 'stone8');
    box(24, g - 32, -0.3); leg(F, [30, g - 23], [14, g - 21], { thigh: D, shin: sk, foot: sk, r: [3.6, 2.4, 1.8], toe: 2, len: [9, 9] });
    const V = F.piece(poly([[20, g - 19], [22, g - 26], [34, g - 30], [48, g - 31], [55, g - 27], [56, g - 19], [40, g - 17], [30, g - 15], [22, g - 14]], { smooth: true }), M, { bev: 6 }); F.fold([[27, g - 26], [32, g - 19]], 1, V); F.fold([[38, g - 28], [40, g - 19]], 1, V); F.line([[44, g - 27], [47, g - 22]], 'blood5', V);
    jar(F, 66, g + 1, 5, 13, on ? 1 : 0, 2, on); tube([64, g - 12], [58, g - 22], [54, g - 7]); arm(F, [50, g - 24], [54, g - 5], { sleeve: M, fore: sk, r: [3, 2.4, 1.6], hand: sk, kind: 'open', ang: 1.4 }); head(60, g - 27); dust([[30, g - 28], [44, g - 31], [24, g - 21], [58, g - 37]]);
  } else { // on its knees, head down over the jar in its hands
    box(25, g - 29, 0.24); robe(F, 36, g - 18, g, 7.6, 16, M, { n: 8, jag: 2, sway: -3 }); F.piece(ell([18, g - 2], 4, 1.8), sk);
    const V = F.piece(poly([[27, g - 16], [28, g - 30], [36, g - 37], [46, g - 33], [48, g - 24], [44, g - 14]], { smooth: true }), M, { bev: 6 }); F.fold([[33, g - 33], [31, g - 20]], 1, V); F.line([[36, g - 30], [40, g - 24]], 'blood5', V);
    jar(F, 57, g - 1, 5.4, 13, on ? 1 : 0, 2, on); arm(F, [44, g - 30], [51, g - 8], { sleeve: M, fore: sk, r: [3.2, 2.5, 1.7], hand: sk, kind: 'fist' }); tube([56, g - 14], [62, g - 24], [54, g - 27]); head(48, on ? g - 34 : g - 31); dust([[32, g - 35], [38, g - 38], [28, g - 8], [44, g - 40]]);
  }
  if (!on) { for (const [x, y] of [[50, g - 1], [54, g - 1], [26, g - 1]]) F.dot(x, y, 'blood7'); } return F.frame(42, g);
}
const fedAll = (c) => () => [0, 1, 2].flatMap((p) => [fed(c, p, false), fed(c, p, true)]);
export default { trade: { fed_saint: fedAll('saint'), fed_mendicant: fedAll('mendicant'), fed_anchoress: fedAll('anchoress'), fed_smith: fedAll('smith'), fed_sling: fedAll('sling'), wife: () => [0, 1, 2, 3].map(wife), left: () => [left()] } };
