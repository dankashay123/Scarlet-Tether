// Round 199: the hunts (HUNT in index.html). Sheet `hunt`: the tracks each region's own elite leaves behind (`sign_<region>`,
// three pictures: one for each of its three tracks) and the bait it comes for (`bait_<region>`: empty, then laid).
import { Fig, chain, ell, poly, rect, ring, mat, bands, pleats, C, links, sag, candle, cape, sin, cos, PI } from './kit.mjs';
import { eel, sickle, spar, straw, leaf, cageBars, RUST, RUSTD, SALT, SALTD, PAGE, PAGED, WICK, WICKD, EARTH, PIT } from './wilds.mjs';

const FL = { flat: true, cast: 0, line: false }, NC = { cast: 0 }, W = 72, H = 74, X = 36, G = 64, POST = mat('wood', 3, 4, 6, 7, 8), BLOOD = mat('blood', 4, 5, 6, 7, 8), WET = mat('blood', 2, 3, 5, 6, 7), COAT = mat('slate', 3, 4, 6, 7, 8), CLOTH = mat('cloth', 1, 2, 4, 5, 7);
const pool = (F, x, y, r, M = BLOOD) => { F.piece(ell([x, y], r, r * 0.34), M, FL); F.piece(ell([x + r * 0.9, y + 2], r * 0.34, r * 0.14), M, FL); F.piece(ell([x - r * 1.1, y - 1], r * 0.22, r * 0.1), M, FL); };
const post = (F, x, top, r = 2.6, lean = 0) => F.piece(chain([[x, G, r + 0.4], [x + lean, top, r]]), POST, { tex: bands(9, 0.3) });
const boot = (F, x, y, d = 1) => { F.piece(chain([[x, y - 10, 2.8], [x, y - 3, 2.6]]), C.leatherD); F.piece(poly([[x - 3 * d, y - 4], [x + 2 * d, y - 4], [x + 8 * d, y - 2], [x + 8 * d, y], [x - 3 * d, y]], { r: 0.6 }), C.leatherD); F.line([[x - 3, y - 9], [x + 2, y - 9]], 'wood7'); };

const SIGN = {
  moor(F, i) { // what came off a cage: a door, a length of chain, a boot that was in it
    pool(F, X - 2, G, 15 - i * 2);
    if (i === 0) { for (const x of [-15, -8, -1, 6, 13]) F.piece(chain([[X + x, G - 2 + Math.abs(x) * 0.1, 1.4], [X + x + 5 + x * 0.12, G - 38, 1.3]]), RUST); for (const y of [4, 20, 36]) F.piece(chain([[X - 16 + y * 0.12, G - y, 1.8], [X + 14 + y * 0.18, G - y + 2, 1.8]]), RUSTD); links(F, sag([X - 12, G - 37], [X - 30, G + 2], 9, 8), C.ironD, 1.8); }
    else if (i === 1) { post(F, X + 8, G - 46, 2.8, 4); F.piece(chain([[X + 11, G - 44, 2], [X - 13, G - 41, 1.8]]), POST); links(F, [[X - 10, G - 40], [X - 10, G - 31], [X - 11, G - 22]], C.ironD, 1.9); F.piece(ring([X - 11, G - 16], 5, 5.4, 1.7), RUST); F.piece(poly([[X - 13, G - 12], [X - 8, G - 12], [X - 7, G - 2], [X - 12, G - 5], [X - 15, G]]), COAT); }
    else { boot(F, X - 6, G - 1); boot(F, X + 10, G + 3, -1); links(F, sag([X - 28, G + 4], [X + 28, G - 4], 3, 11), C.ironD, 2); F.piece(poly([[X - 20, G - 1], [X - 13, G - 7], [X - 9, G - 2], [X - 14, G + 2]]), COAT); }
  },
  fen(F, i) { // a torn trap, a stake dragged through the mud, something laid out in a row
    F.piece(ell([X, G - 1], 27, 6), EARTH, FL);
    if (i === 0) { F.piece(poly([[X - 23, G], [X - 20, G - 16], [X - 8, G - 23], [X + 3, G - 18], [X - 1, G - 9], [X + 6, G]]), WICK, { bev: 5, tex: (x, y) => ((Math.floor(x / 3) + (Math.floor(y / 3) & 1)) & 1 ? 1 : 0) }); for (const [x, a] of [[4, -0.5], [6, -0.9], [2, -1.2]]) F.piece(chain([[X + x, G - 10, 1.4], [X + x + cos(a) * 14, G - 10 + sin(a) * 12, 0.8]]), WICKD); eel(F, [[X + 3, G - 2], [X + 11, G - 5], [X + 19, G - 1], [X + 28, G + 2]], 2.4); }
    else if (i === 1) { post(F, X + 6, G - 50, 2.6, -5); F.piece(ring([X - 1, G - 38], 4, 4.4, 1.5), C.ironD); for (const [x, l] of [[-3, 20], [2, 27], [6, 15]]) F.piece(chain([[X + x - 1, G - 37, 1], [X + x - 4, G - 37 + l * 0.6, 1.2], [X + x, G - 37 + l, 0.6]]), C.mossD, NC); for (const y of [7, 15, 23]) F.line([[X + 3 - y * 0.1, G - y], [X + 9 - y * 0.1, G - y - 3]], 'ink1'); pool(F, X - 8, G + 2, 9, mat('teal', 5, 6, 7, 8)); }
    else { for (let q = 0; q < 4; q++) eel(F, [[X - 24 + q * 13, G - 22 + (q % 2) * 3], [X - 26 + q * 13, G - 12], [X - 22 + q * 13, G - 4], [X - 25 + q * 13, G + 4]], 2.3); F.piece(chain([[X - 30, G - 23, 1.4], [X + 26, G - 21, 1.4]]), POST); pool(F, X - 2, G + 5, 9, BLOOD); }
  },
  ash(F, i) { // a sickle left in a post, a man of straw with no head, a row cut down in the wrong season
    if (i === 0) { post(F, X, G - 44, 3.4, 1); sickle(F, [X + 8, G - 33], -2.5, 0.9); for (const [y, l] of [[27, 11], [23, 16]]) F.piece(chain([[X + 2, G - y, 1], [X + 2.6, G - y + l, 0.7]]), WET, NC); straw(F, X, G + 1, PI, 5, 11, 0.6); straw(F, X + 4, G + 1, 0.1, 5, 11, 0.6); }
    else if (i === 1) { F.piece(poly([[X - 27, G + 2], [X - 24, G - 9], [X - 8, G - 12], [X + 12, G - 9], [X + 18, G + 2]], { r: 1 }), C.char, { bev: 4 }); straw(F, X + 17, G - 4, 0, 8, 15, 0.9); straw(F, X - 8, G - 9, -1.2, 5, 9, 0.7); F.piece(chain([[X - 7, G - 11, 1.4], [X - 5, G + 2, 1.4]]), C.rope); pool(F, X + 20, G + 3, 7); }
    else { for (let q = 0; q < 6; q++) { const x = X - 26 + q * 10, h = q === 3 ? 6 : 8 + (q % 3) * 2; straw(F, x, G + (q % 2) * 2, -PI / 2, 7, h, 0.6); } sickle(F, [X + 6, G + 3], 0.2, 0.75); }
  },
  salt(F, i) { // salt grown up through things; a strip of veil caught on it
    F.piece(ell([X, G], 25, 5), mat('cloth', 3, 4, 5, 6), FL);
    if (i === 0) { boot(F, X - 4, G - 6); for (const [x, a, l] of [[-14, -2, 17], [-6, -1.5, 23], [2, -1.2, 27], [11, -0.9, 18], [-20, -2.5, 9], [18, -0.6, 10], [4, -1.7, 12]]) spar(F, X + x, G + 1, a, l, 2.6, x % 4 ? SALT : SALTD); }
    else if (i === 1) { for (const [x, a, l] of [[-9, -1.9, 26], [0, -1.4, 34], [9, -1, 23], [16, -0.7, 12], [-17, -2.3, 13]]) spar(F, X + x, G + 1, a, l, 3, x > 5 ? SALTD : SALT); F.piece(poly([[X + 3, G - 31], [X + 13, G - 35], [X + 25, G - 28], [X + 31, G - 31], [X + 27, G - 21], [X + 15, G - 24], [X + 8, G - 19]], { r: 0.8 }), CLOTH, { bev: 2, tex: (x, y) => ((x + y) % 4 < 1 ? 1 : 0) }); }
    else { for (let q = 0; q < 4; q++) { const x = X - 24 + q * 15, y = G + (q % 2) * 4 - 1; F.piece(ell([x, y], 5, 2.4), mat('sand', 6, 7, 8), FL); for (const [d, l] of [[-3, 6], [1, 9], [4, 5]]) spar(F, x + d, y, -1.6 + d * 0.12, l, 1.8, SALT, NC); } }
  },
  isle(F, i) { // pages nailed up, a page sewn to a cloak, a burnt lamp among leaves
    if (i === 0) { post(F, X, G - 46, 3.2); F.piece(chain([[X - 13, G - 37, 2.2], [X + 13, G - 37, 2.2]]), POST); for (const [x, y, d] of [[-9, -30, -1], [6, -33, 1], [-1, -16, 1]]) { const id = F.piece(poly([[X + x - 6, G + y - 8], [X + x + 6, G + y - 7 - d], [X + x + 6 + d, G + y + 8], [X + x - 5, G + y + 9]]), d > 0 ? PAGE : PAGED, { bev: 1 }); for (let l = 0; l < 4; l++) F.line([[X + x - 3, G + y - 4 + l * 3], [X + x + 3 - (l % 2), G + y - 4 + l * 3]], l === 2 ? 'blood4' : 'bone5', id); F.dot(X + x, G + y - 7, 'iron6'); } F.piece(chain([[X - 1, G - 7, 0.9], [X - 1.4, G - 1, 0.6]]), WET, NC); }
    else if (i === 1) { F.piece(poly([[X - 24, G + 2], [X - 20, G - 10], [X - 4, G - 15], [X + 16, G - 9], [X + 23, G + 2], [X + 2, G + 5]], { r: 1.4 }), mat('stone', 4, 5, 7, 8, 8), { bev: 5 }); const id = F.piece(poly([[X - 11, G - 10], [X + 5, G - 12], [X + 8, G], [X - 9, G + 1]]), PAGE, { bev: 1 }); for (let l = 0; l < 3; l++) F.line([[X - 7, G - 7 + l * 3], [X + 4, G - 8 + l * 3]], 'bone5', id); for (let q = 0; q < 4; q++) { F.line([[X - 12 + q * 5, G - 13], [X - 10 + q * 5, G - 9]], 'blood3'); } pool(F, X + 18, G + 4, 7); }
    else { for (let q = 0; q < 8; q++) leaf(F, X - 25 + q * 7, G + 1 + (q % 3) * 2 - 3, q * 1.9, 10, 3.6, q % 2 ? PAGE : PAGED, NC); F.piece(poly([[X - 6, G], [X - 5, G - 13], [X + 5, G - 13], [X + 6, G]]), C.ironD, { bev: 2 }); F.piece(poly([[X - 3, G - 3], [X - 3, G - 11], [X + 3, G - 11], [X + 3, G - 3]]), mat('ink', 1, 1, 0), NC); F.piece(poly([[X - 7, G - 13], [X, G - 19], [X + 7, G - 13]]), C.ironD); F.piece(ring([X, G - 21], 3, 3.4, 1), C.ironD); }
  },
};
const BAIT = {
  moor(F, i) { // a short gallows: a rope, then a dead man's coat on it and a lantern at its foot
    post(F, X - 13, G - 56, 3, 0); F.piece(chain([[X - 15, G - 55, 2.6], [X + 17, G - 55, 2.4]]), POST, { tex: bands(9, 0.3) }); F.piece(chain([[X - 12, G - 42, 1.8], [X, G - 54, 1.8]]), POST);
    if (!i) { F.piece(chain([[X + 11, G - 53, 1.1], [X + 11, G - 38, 1.1]]), C.rope); F.piece(ring([X + 11, G - 33], 3.6, 5, 1.2), C.rope); }
    else { F.piece(chain([[X + 11, G - 53, 1.1], [X + 11, G - 45, 1.2]]), C.rope); F.piece(poly([[X + 7, G - 45], [X + 15, G - 45], [X + 23, G - 38], [X + 24, G - 22], [X + 20, G - 21], [X + 19, G - 8], [X + 13, G - 12], [X + 8, G - 6], [X + 3, G - 11], [X + 3, G - 22], [X - 1, G - 23], [X, G - 38]]), COAT, { bev: 3, tex: pleats(X + 11, G - 40, G - 8, 9, 11, 4, 0.3) }); F.piece(chain([[X + 5, G - 25, 1.2], [X + 18, G - 25, 1.2]]), C.leatherD); F.piece(ell([X + 9, G - 32], 3, 4.4), WET, NC); pool(F, X + 11, G, 8); lamp(F, X - 3, G); }
  },
  fen(F, i) { // a cut barrel on the mud; filled, with a lamp hung over it
    F.piece(ell([X, G - 1], 22, 5), EARTH, FL); post(F, X - 15, G - 52, 2.6, 3); F.piece(chain([[X - 12, G - 50, 1.8], [X + 3, G - 46, 1.4]]), POST);
    if (i) { links(F, [[X + 3, G - 44], [X + 3, G - 39]], C.ironD, 1.4); lamp(F, X + 3, G - 23); }
    F.piece(poly([[X - 10, G - 15], [X + 16, G - 15], [X + 14, G + 1], [X - 8, G + 1]]), C.wood, { bev: 4, tex: bands(5, 0.05) }); for (const y of [4, 11]) F.piece(chain([[X - 9, G - y, 1.2], [X + 3, G - y + 1.4, 1.3], [X + 15, G - y, 1.2]]), C.ironD); F.piece(ell([X + 3, G - 15], 13, 4), i ? WET : mat('ink', 1, 1, 0), NC);
    if (i) { eel(F, [[X + 11, G - 16], [X + 17, G - 21], [X + 20, G - 12], [X + 18, G - 4]], 2); F.piece(chain([[X - 7, G - 14, 1.2], [X - 7.4, G - 5, 0.8]]), WET, NC); }
  },
  ash(F, i) { // a stake with straw heaped round it; the heap lit
    straw(F, X, G + 1, PI, 7, 18, 1); straw(F, X, G + 1, 0, 7, 18, 1); post(F, X, G - 50, 3, 0); F.piece(poly([[X - 17, G + 2], [X - 13, G - 11], [X - 3, G - 17], [X + 6, G - 16], [X + 15, G - 9], [X + 18, G + 2]], { smooth: true }), mat('sand', 1, 2, 4, 5, 7), { bev: 7, tex: (x, y) => (Math.floor(x * 0.8 + y * 0.5) % 4 === 0 ? 1 : 0) });
    if (!i) F.piece(chain([[X - 12, G - 40, 1.8], [X + 12, G - 40, 1.8]]), POST);
    else for (const [x, h, w] of [[-9, 22, 6], [7, 25, 6], [-1, 36, 8]]) { F.piece(poly([[X + x - w, G - 7], [X + x - w * 0.8, G - 7 - h * 0.4], [X + x - w * 0.1, G - 7 - h], [X + x + w * 0.7, G - 7 - h * 0.45], [X + x + w, G - 7]], { smooth: true }), C.ember, NC); F.piece(poly([[X + x - w * 0.5, G - 7], [X + x, G - 7 - h * 0.55], [X + x + w * 0.5, G - 7]], { smooth: true }), C.hot, { cast: 0, line: false }); }
  },
  salt(F, i) { // a flat stone set as a table; a veil, a ring and two candles on it
    F.piece(ell([X, G], 25, 5), mat('cloth', 3, 4, 5, 6), FL); F.piece(rect(X - 14, G - 14, 9, 14), C.stoneD); F.piece(rect(X + 5, G - 14, 9, 14), C.stoneD); F.piece(poly([[X - 21, G - 20], [X + 19, G - 21], [X + 22, G - 13], [X - 22, G - 12]], { r: 0.8 }), C.stone, { bev: 2 });
    if (i) { F.piece(poly([[X - 13, G - 24], [X + 11, G - 24], [X + 15, G - 17], [X + 12, G - 6], [X + 8, G - 10], [X + 4, G - 4], [X - 2, G - 9], [X - 7, G - 5], [X - 12, G - 11], [X - 15, G - 18]], { r: 0.8 }), CLOTH, { bev: 3, tex: pleats(X, G - 20, G - 4, 13, 14, 5, 0.25) }); F.piece(ring([X, G - 25], 4, 2.4, 1.4), C.gold); for (const x of [-18, 18]) candle(F, X + x, G - 20, 9, { t: x > 0 ? 1 : 0 }); }
  },
  isle(F, i) { // a kneeling desk with nothing on it; an open book, still blank, and a pen
    F.piece(poly([[X - 16, G + 1], [X - 13, G - 24], [X + 13, G - 24], [X + 16, G + 1]]), C.woodD, { bev: 2, tex: bands(7, 0.05) }); F.piece(poly([[X - 6, G + 1], [X - 5, G - 14], [X + 5, G - 14], [X + 6, G + 1]]), mat('ink', 1, 1, 0), NC); F.piece(poly([[X - 19, G - 31], [X + 19, G - 31], [X + 22, G - 23], [X - 22, G - 23]]), C.wood, { bev: 2 });
    if (i) { for (const d of [-1, 1]) { F.piece(poly([[X, G - 27], [X + d * 16, G - 29], [X + d * 14, G - 41], [X, G - 38]]), C.crimsonD, { bev: 1 }); F.piece(poly([[X, G - 28], [X + d * 14, G - 30], [X + d * 12, G - 42], [X + d * 5, G - 41], [X, G - 38]]), PAGE, { bev: 1, shift: d > 0 ? 1 : 0 }); } candle(F, X - 18, G - 30, 8, { t: 0 }); candle(F, X + 18, G - 30, 11, { t: 1 }); F.piece(chain([[X + 7, G - 33, 0.6], [X + 14, G - 47, 1.5]]), C.white, NC); }
    else F.piece(ell([X, G - 27], 9, 1.6), mat('wood', 6, 7, 8), FL);
  },
};
function lamp(F, x, y) { F.piece(poly([[x - 4, y], [x - 4, y - 11], [x + 4, y - 11], [x + 4, y]]), C.ironD); F.piece(poly([[x - 2.4, y - 2], [x - 2.4, y - 9], [x + 2.4, y - 9], [x + 2.4, y - 2]]), C.hot, NC); F.piece(poly([[x - 5, y - 11], [x, y - 15], [x + 5, y - 11]]), C.ironD); }
const make = (fn, i) => { const F = new Fig(W, H); fn(F, i); return F.frame(X, G); }, hunt = {};
for (const k of Object.keys(SIGN)) { hunt[`sign_${k}`] = () => [0, 1, 2].map((i) => make(SIGN[k], i)); hunt[`bait_${k}`] = () => [0, 1].map((i) => make(BAIT[k], i)); }
export default { hunt };
