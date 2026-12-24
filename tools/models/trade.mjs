// Round 201: the Leechwife, a trader met now and then on the way down (sheet `trade`). She sits under a frame of jars
// with leeches in them and takes blood, Wounds and Emberstones, never gold. Under the veil there is darkness and a
// light that runs. `wife` has four frames (she breathes, the leeches turn), `left` is what stands there once she is
// done: an empty jar and the lid she traded on.
import { Fig, chain, ell, poly, rect, ring, mat, bands, pleats, C, hand, robe, joint, links, sag, eyes, sin, cos, PI } from './kit.mjs';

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
  F.piece(ell([cx + 13, G - 12.4], 3, 1.6), C.char, { cast: 0 }); F.dot(cx + 12, G - 13, 'ember1'); F.dot(cx + 14, G - 12.4, 'ember2'); const q = [0, 0.6, 1.2, 0.6][t]; F.line([[cx + 5 - q, G - 11], [cx + 6.6, G - 12 - q * 0.8], [cx + 8 + q * 0.4, G - 11]], 'ink0'); F.dot(cx + 6.6, G - 13 - q * 0.8, 'blood4');
  return F.frame(CX, G);
}
function left() { const F = new Fig(W, H); lid(F); F.piece(poly([[CX + 10, G - 11.6], [CX + 9.4, G - 16], [CX + 10, G - 22], [CX + 17, G - 22], [CX + 17.6, G - 16], [CX + 17, G - 11.6]], { smooth: true }), glass, { bev: 2 }); F.piece(poly([[CX + 11.4, G - 18], [CX + 11.4, G - 13], [CX + 15.6, G - 13], [CX + 15.6, G - 18]]), dark, { line: false, cast: 0 }); F.line([[CX + 11, G - 20], [CX + 11, G - 14]], 'slate0'); F.line([[CX + 22, G - 11], [CX + 26, G - 12], [CX + 30, G - 10.6]], 'blood5'); F.dot(CX + 31, G - 10.6, 'blood4'); return F.frame(CX, G); }
export default { trade: { wife: () => [0, 1, 2, 3].map(wife), left: () => [left()] } };
