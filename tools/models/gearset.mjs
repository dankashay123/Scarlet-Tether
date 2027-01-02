// Round 280: the pictures of the vestment sets and their arms, drawn after what the body wears (hero.mjs, setlooks.mjs, smithbody.mjs, slingbody.mjs).
// Each class has its own cut of every slot (a cowl, a mask and hood, a veil, a helm, a tall hood; a coat, a jacket, a gown, a harness, a keeper's
// coat ...), and each set lays its own things on it: the nails behind the hood, the furnace door in the chest, the book on its chain.
// 24 x 24, drawn on the left half; `icm` in icons.mjs mirrors it. GEAR[id](slot) gives the drawing function, or null where a set has no such piece.
import { join, cut, chain, ell, poly, smooth, rect, ring, bands, C, mat, glow, tone, sin, cos, PI } from './kit.mjs';

const two = (f) => { f(-1); f(1); }, X = (s, d) => 12 + s * d;
const DARK = mat('ink', 2, 2, 1, 0), GLASS = mat('holy', 0, 1, 3, 5, 6, { shiny: 1, bright: 1 }), WATER = mat('holy', 0, 1, 2, 4, 6, { shiny: 1, bright: 1 }), LILAC = mat('violet', 0, 0, 2, 4, 6, { shiny: 1, bright: 1 }), RED = mat('blood', 0, 1, 3, 5, 7, { shiny: 1, bright: 1 }), PAGE = mat('bone', 0, 0, 1, 3), FEATHER = mat('ink', 8, 7, 5, 3, 2, { shiny: 1 }), SCALE = mat('flame', 2, 3, 5, 6, 7, { bright: 1 }), BARK = mat('shroud', 0, 2, 4, 6, 7), LEAF = mat('blood', 1, 2, 4, 6), STRAW = mat('sand', 1, 2, 4, 5), POT = mat('iron', 2, 3, 5, 7, 8, { shiny: 1 }), HEART = mat('crimson', 1, 2, 4, 6), HONEY = mat('gold', 0, 1, 3, 4, 5, { shiny: 1 }), ROSE = mat('crimson', 0, 1, 3, 5, 6, { bright: 1 }), BRIAR = mat('moss', 2, 4, 5, 7);
const N0 = { cast: 0 }, FL = { flat: true, line: false, cast: 0 };

// ------------------------------------------------------------- small things, used all over ---
const at = (p, a) => { const c = cos(a), s = sin(a); return (u, v = 0) => [p[0] + c * u - s * v, p[1] + s * u + c * v]; };
const nail = (F, p, a, l, M = C.steel, w = 0.8) => { const q = at(p, a); F.piece(poly([q(0, -w * 0.3), q(l, -w), q(l, w), q(0, w * 0.3)]), M, N0); F.piece(chain([[...q(l, -w * 2), 0.7], [...q(l, w * 2), 0.7]]), M, N0); };
const spike = (F, p, a, l, M, w = 1.4) => { const q = at(p, a); return F.piece(poly([q(0, -w), q(l, 0), q(0, w)]), M, N0); };
const shard = (F, p, a, l, M, w = 1.5) => { const q = at(p, a); return F.piece(poly([q(0, 0), q(l * 0.4, -w), q(l, 0), q(l * 0.4, w)]), M, N0); };
const leaf = (F, x, y, a, l = 4, M = LEAF) => shard(F, [x, y], a, l, M, l * 0.36);
const fire = (F, x, y, h = 5, w = 1.8) => { F.piece(poly([[x - w, y], [x - w * 1.05, y - h * 0.35], [x - w * 0.3, y - h * 0.6], [x + w * 0.2, y - h], [x + w * 0.9, y - h * 0.4], [x + w, y]]), C.ember, N0); };
const bead = (F, x, y, r, M, o = N0) => F.piece(ell([x, y], r), M, o);
const stick = (F, a, b, r, M, o = N0) => F.piece(chain([[...a, r], [...b, r]]), M, o);
const link = (F, x, y, M = C.iron, on = 0) => F.piece(on ? ell([x, y], 0.85, 1.5) : ring([x, y], 1.9, 1.8, 0.9), M, N0);
const bone = (F, a, b, r, M = C.bone) => { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-sin(d) * r, cos(d) * r], k = r * 1.15; F.piece(join(chain([[...a, r], [...b, r]]), ell([a[0] + n[0], a[1] + n[1]], k), ell([a[0] - n[0], a[1] - n[1]], k), ell([b[0] + n[0], b[1] + n[1]], k), ell([b[0] - n[0], b[1] - n[1]], k)), M, N0); };
const taper = (F, x, y, h, r = 1.3) => { F.piece(rect(x - r, y - h, r * 2, h), C.wax, N0); fire(F, x, y - h - 0.4, 4, 1.2); };
const rose = (F, x, y, r = 2) => { F.piece(ell([x, y], r), ROSE, N0); F.dot(x - 0.6, y - 0.4, 'crimson5'); };

// ------------------------------------------------------------------ headgear ---
// k: how tall it stands (a crown needs room over it); the foot stays at the bottom.
const H = (k) => (x, y) => [12 + (x - 12) * (0.55 + k * 0.45), 23 - (23 - y) * k];
const HOODS = {
  // the Saint: a cowl with a cut rim, clasped at the throat
  cowl(F, P, k = 1) { const q = H(k), id = F.piece(poly([q(12, 0.8), q(8.4, 1.6), q(5, 5), q(3.6, 10), q(4.2, 15), q(1.6, 20), q(4.4, 21), q(6, 22.8), q(8.8, 21.4), q(12, 23), q(15.2, 21.4), q(18, 22.8), q(19.6, 21), q(22.4, 20), q(19.8, 15), q(20.4, 10), q(19, 5), q(15.6, 1.6)]), P.h);
    F.fold([q(10.4, 2.2), q(6.8, 6), q(5.6, 10.6), q(6, 15)], -1, id); F.fold([q(5.4, 16), q(4, 20)], 1, id); const c = q(12, 10.6); F.piece(ell(c, 6, 7 * k), P.hr); F.piece(ell([c[0], c[1] + 0.5], 4.7, 5.8 * k), DARK, FL);
    F.piece(poly([q(4.8, 15.4), q(8.6, 17.4), q(12, 18), q(15.4, 17.4), q(19.2, 15.4), q(19.6, 17.8), q(15.6, 20), q(12, 20.6), q(8.4, 20), q(4.4, 17.8)]), P.d); bead(F, 12, 23 - 4.2 * k, 1.7, P.t); },
  // the Vesper: a pointed hood, a scarf drawn up to the eyes
  mask(F, P, k = 1) { const q = H(k), id = F.piece(poly([q(12, 0), q(8.6, 2.6), q(5, 6), q(3.8, 11), q(3.4, 16), q(1.4, 21), q(6, 22.4), q(12, 23.4), q(18, 22.4), q(22.6, 21), q(20.6, 16), q(20.2, 11), q(19, 6), q(15.4, 2.6)]), P.h);
    F.fold([q(11, 1.6), q(7, 6), q(5.6, 12)], -1, id); F.fold([q(8.8, 3.6), q(7.2, 7)], 1, id); F.piece(poly([q(12, 3.6), q(8, 6), q(6.2, 10.6), q(6.6, 16), q(12, 19), q(17.4, 16), q(17.8, 10.6), q(16, 6)]), P.hr); F.piece(poly([q(12, 5.2), q(8.8, 7.4), q(7.4, 11), q(7.8, 16), q(12, 18), q(16.2, 16), q(16.6, 11), q(15.2, 7.4)]), DARK, FL);
    two((m) => { const e = (x, y) => q(12 + m * x, y), i = F.piece(poly([e(8, 13), e(7.4, 17.4), e(0, 21.4), e(-1.4, 19), e(3.4, 16.6)]), P.s); F.fold([e(6.6, 15.4), e(1, 19.4)], 1, i); F.piece(poly([e(0, 19.4), e(2.6, 19.4), e(4, 23.4), e(1, 24)]), P.s); }); bead(F, ...q(12, 19.6), 1.5, P.s); },
  // the Anchoress: a long veil over a close hood
  veil(F, P, k = 1) { const q = H(k), id = F.piece(poly([q(12, 0.8), q(8, 1.6), q(5, 4.6), q(3.6, 9), q(3.2, 15), q(1.2, 22.4), q(4.6, 21.6), q(7, 23.2), q(12, 22), q(17, 23.2), q(19.4, 21.6), q(22.8, 22.4), q(20.8, 15), q(20.4, 9), q(19, 4.6), q(16, 1.6)]), P.v);
    F.fold([q(5.6, 7), q(4.8, 13), q(3.4, 20)], 1, id); F.fold([q(7.4, 15.6), q(6.2, 21.4)], 1, id); F.fold([q(9, 2.4), q(6.4, 6)], -1, id); F.piece(poly([q(12, 4), q(8, 5.4), q(6.4, 10), q(7, 15), q(8.8, 20), q(12, 22.8), q(15.2, 20), q(17, 15), q(17.6, 10), q(16, 5.4)]), P.h);
    F.piece(ell(q(12, 10.6), 4.9, 5.8 * k), P.hr); F.piece(ell(q(12, 11.1), 3.7, 4.7 * k), DARK, FL); bead(F, 12, 23 - 4 * k, 1.5, P.t); },
  // the Bloodsmith: a helm, one slit across and one down
  helm(F, P, k = 1) { const q = H(k), id = F.piece(poly([q(12, 1), q(8, 2), q(5.2, 5.6), q(4.4, 11), q(4.6, 17), q(7, 21.6), q(12, 23.4), q(17, 21.6), q(19.4, 17), q(19.6, 11), q(18.8, 5.6), q(16, 2)]), P.h, { bev: 3.4 });
    F.piece(poly([q(4.2, 7.4), q(12, 8.8), q(19.8, 7.4), q(19.8, 10), q(12, 11.4), q(4.2, 10)]), P.t, { cast: 1 }); F.piece(join(poly([q(6.4, 11.4), q(12, 12), q(17.6, 11.4), q(17.2, 13.6), q(12, 14), q(6.8, 13.6)]), rect(11, 23 - 11.4 * k, 2, 8.6 * k)), DARK, { ...FL, line: 'ink0' }); F.fold([q(12, 2), q(12, 7)], -1, id);
    F.fold([q(6.6, 16), q(8, 20.4)], 1, id); F.piece(poly([q(3.4, 19.4), q(7, 20.6), q(12, 22.6), q(17, 20.6), q(20.6, 19.4), q(20, 22), q(12, 24), q(4, 22)]), P.p); },
  // the Ossuarist: a tall hood that bends over, finger bones sewn along its edge
  tall(F, P, k = 1) { const q = H(k), id = F.piece(poly([q(12, 0), q(7, 1), q(3.8, 4.6), q(3, 10), q(4.2, 15), q(3.2, 19), q(7, 22.6), q(12, 23.4), q(17, 22.6), q(20.8, 19), q(19.8, 15), q(21, 10), q(20.2, 4.6), q(17, 1)], { smooth: 3 }), P.h, { bev: 4 });
    F.fold([q(9, 1.6), q(5.4, 5), q(4.8, 11)], -1, id); F.fold([q(7.6, 3.4), q(6.4, 7)], 1, id); F.piece(ell(q(12, 11.6), 5.6, 6.8 * k), P.d); F.piece(ell(q(12, 12), 4.5, 5.8 * k), DARK, FL); F.line([q(5, 7), q(4.4, 10), q(4.8, 13)], P.tl || 'sand1');
    F.piece(poly([q(4.4, 17), q(8.4, 18), q(12, 18.6), q(15.6, 18), q(19.6, 17), q(20.4, 20), q(16, 22), q(12, 22.8), q(8, 22), q(3.6, 20)]), P.s); F.fold([q(5, 19), q(9, 20.4)], 1); },
};
// ---------------------------------------------------------------------- bodies ---
const COATS = {
  // the Saint: shoulder plates over a coat with a stole, a cape behind
  coat(F, P) { const id = F.piece(poly([[6, 4], [3.4, 12], [1.8, 21.4], [5, 20.4], [7, 22.6], [12, 21], [17, 22.6], [19, 20.4], [22.2, 21.4], [20.6, 12], [18, 4]]), P.k || P.d); F.fold([[4.6, 11], [3.6, 19]], 1, id);
    const b = F.piece(poly([[8, 3], [12, 4], [16, 3], [17.4, 9], [16.4, 14], [18, 21], [14.6, 22.4], [12, 21.2], [9.4, 22.4], [6, 21], [7.6, 14], [6.6, 9]]), P.c); F.fold([[8.4, 16], [7.6, 20.6]], 1, b); F.piece(poly([[9.8, 9], [14.2, 9], [14.8, 20.8], [12, 23], [9.2, 20.8]]), P.a); F.piece(ell([12, 3.8], 3.2, 1.8), DARK, { ...FL, line: 'ink0' });
    F.piece(rect(7, 13, 10, 2), P.bt || C.leatherD, N0); F.piece(rect(10.6, 12.6, 2.8, 2.8, 0.5), P.t, N0); two((s) => { const i = F.piece(poly([[X(s, 4.6), 3], [X(s, 8.6), 3.4], [X(s, 11), 6.4], [X(s, 10.6), 9.6], [X(s, 7.4), 8.4], [X(s, 4.4), 7.4]]), P.p); F.fold([[X(s, 5), 6.4], [X(s, 10), 8]], 1, i); }); },
  // the Vesper: a laced jacket, a strap of knives across it, the hood thrown back
  jacket(F, P) { F.piece(poly([[6.6, 5], [3, 13], [3.4, 21], [6, 19.4], [8, 22], [16, 22], [18, 19.4], [20.6, 21], [21, 13], [17.4, 5]]), P.k || P.d); const b = F.piece(poly([[7.8, 4], [16.2, 4], [18.4, 8], [16.8, 13], [17.4, 20], [14, 22.6], [12, 20], [10, 22.6], [6.6, 20], [7.2, 13], [5.6, 8]]), P.c); F.fold([[8, 14.6], [7.6, 19]], 1, b);
    F.piece(poly([[9.4, 7], [14.6, 7], [14.4, 13], [12, 14], [9.6, 13]]), P.l); for (const y of [8, 10, 12]) { F.dot(10, y, P.lace || 'sand1'); F.dot(11, y + 1, P.lace || 'sand1'); } F.piece(poly([[5.6, 5.4], [8, 1.8], [12, 1], [16, 1.8], [18.4, 5.4], [15, 7], [12, 7.8], [9, 7]]), P.s); F.piece(ell([12, 3.6], 2.8, 1.5), DARK, { ...FL, line: 'ink0' });
    F.piece(rect(6.6, 14, 10.8, 2), P.l); F.piece(rect(10.8, 13.6, 2.4, 2.8, 0.4), P.t, N0); two((s) => F.piece(poly([[X(s, 5), 4.8], [X(s, 8.6), 5.4], [X(s, 9.4), 9], [X(s, 6), 9.8]]), P.p)); },
  // the Anchoress: a gown to the floor with wide sleeves
  gown(F, P) { two((s) => { const i = F.piece(poly([[X(s, 4), 4.4], [X(s, 7.4), 7], [X(s, 11), 15.4], [X(s, 6.8), 17.2], [X(s, 4), 10]]), P.c); F.fold([[X(s, 6), 8], [X(s, 8.4), 15]], 1, i); F.line([[X(s, 7), 16.4], [X(s, 10.4), 15]], P.tl || 'gold2'); });
    const b = F.piece(poly([[8.4, 3.4], [15.6, 3.4], [16.6, 8], [15.4, 12], [17.6, 18], [18.4, 23], [5.6, 23], [6.4, 18], [8.6, 12], [7.4, 8]]), P.c); for (const [x, u] of [[8.6, 7.4], [9.6, 9]]) F.fold([[x, 14], [u, 22]], 1, b); F.piece(poly([[10, 5], [14, 5], [14.2, 19.6], [12, 22], [9.8, 19.6]]), P.a); F.piece(ell([12, 3.6], 2.8, 1.5), DARK, { ...FL, line: 'ink0' });
    F.piece(rect(7.8, 11, 8.4, 1.8), P.l); F.piece(rect(5.6, 21.6, 12.8, 1.6), P.t, N0); F.piece(poly([[7, 3.6], [9.4, 2.4], [12, 7], [14.6, 2.4], [17, 3.6], [15.6, 7], [12, 9.6], [8.4, 7]]), P.d); },
  // the Bloodsmith: a breastplate with a furnace door in it, a collar the cloak is gathered into
  harness(F, P) { F.piece(poly([[4, 6], [2.4, 15], [3, 22], [6.6, 20.4], [9, 22.8], [15, 22.8], [17.4, 20.4], [21, 22], [21.6, 15], [20, 6]]), P.k || P.d); F.piece(poly([[7.4, 15], [16.6, 15], [18, 21.6], [14.4, 23.2], [9.6, 23.2], [6, 21.6]]), P.a); const b = F.piece(poly([[6.4, 5.6], [17.6, 5.6], [18.8, 10], [17, 16], [12, 17.6], [7, 16], [5.2, 10]]), P.c, { bev: 3 }); F.fold([[7.4, 8], [7.8, 14]], -1, b);
    two((s) => { F.piece(ell([X(s, 8), 7.4], 3.6, 3.2), P.p); F.piece(ell([X(s, 8.8), 10.4], 2.6, 1.8), P.p, { shift: 1 }); }); F.piece(poly([[5.6, 5.2], [8, 2.2], [12, 1.4], [16, 2.2], [18.4, 5.2], [15.4, 7.4], [12, 8.2], [8.6, 7.4]]), P.s, { bev: 2 }); F.piece(ell([12, 3.6], 2.6, 1.3), DARK, { ...FL, line: 'ink0' });
    F.piece(rect(9, 9.4, 6, 5.6, 1), P.door || POT, N0); F.piece(rect(10.4, 10.6, 3.2, 3.2, 0.4), P.lamp || C.ember, N0); },
  // the Ossuarist: a long coat, straps, the roof of the casket over the shoulders
  keeper(F, P) { F.piece(poly([[12, 0], [18.4, 4.4], [18, 9], [6, 9], [5.6, 4.4]]), P.roof || C.iron); F.line([[12, 1.4], [7, 5]], P.edge || 'iron0'); two((s) => F.piece(poly([[X(s, 4.6), 5.6], [X(s, 8), 7.4], [X(s, 9.4), 15], [X(s, 6), 16.2], [X(s, 4), 10]]), P.c, { shift: 1 }));
    const b = F.piece(poly([[8, 5], [16, 5], [17.2, 10], [16.2, 13.6], [18.4, 22.4], [14.6, 21.4], [12, 23.2], [9.4, 21.4], [5.6, 22.4], [7.8, 13.6], [6.8, 10]]), P.c); F.fold([[8.6, 15], [7.4, 21]], 1, b); F.fold([[12, 10], [12, 22]], 2, b); F.fold([[11, 10], [11, 22]], 2, b); F.piece(poly([[8, 5.4], [12, 8], [16, 5.4], [14.6, 3.4], [12, 4.4], [9.4, 3.4]]), P.s);
    for (const y of [10, 12]) F.dot(9, y, P.tl || 'sand1'); F.piece(rect(7.4, 13, 9.2, 1.9), P.l); F.piece(rect(10.8, 12.6, 2.4, 2.8, 0.4), P.t, N0); stick(F, [8.6, 6], [8, 13], 0.8, P.l); },
};
// ----------------------------------------------------------------------- hands ---
const HANDS = {
  // the Saint: linen under plated knuckles, a cuff with a rim
  glove(F, P) { F.piece(poly([[1, 22.6], [2.6, 16], [9.4, 16], [11, 22.6], [6, 23.4]]), P.c); F.line([[2, 21.6], [6, 22.4], [10, 21.6]], P.tl || 'gold2'); F.piece(chain([[8, 14.4, 1.2], [9.6, 11.4, 1], [9.8, 8.6, 0.9]]), P.g); for (const [x, y] of [[2.2, 4.4], [4.6, 2], [7, 3]]) F.piece(chain([[x, y, 0.95], [x, y + 3, 1], [x * 0.94 + 0.4, 9, 1]]), P.g, N0);
    F.piece(poly([[1.6, 8], [8, 8], [8.6, 12], [9, 16.8], [2.6, 16.8], [1.4, 12]]), P.p); F.fold([[3, 9], [3.4, 15]], -1); F.piece(poly([[1, 7.4], [8.2, 7.4], [8.2, 9.8], [1, 9.8]]), P.p); for (const x of [3.4, 5.8]) F.fold([[x, 7.6], [x, 9.6]], 2); F.piece(rect(1.8, 15.4, 8.4, 2), P.l); F.piece(rect(4.8, 15, 2.4, 2.8, 0.5), P.t, N0); },
  // the Vesper: a fingerless wrap under a long bracer
  wrap(F, P) { for (const [x, y] of [[2.2, 3.8], [4.6, 1.6], [7, 2.6]]) F.piece(chain([[x, y, 0.95], [x * 0.95 + 0.3, 8, 1]]), P.g, N0); F.piece(chain([[8, 12.6, 1.2], [9.8, 8.4, 0.95]]), P.g); const h = F.piece(poly([[1.4, 6.6], [8, 6.6], [8.8, 11], [8.6, 14], [3, 14], [1.4, 10.6]]), P.w); for (const y of [8, 10, 12]) F.fold([[1.6, y + 0.4], [8.6, y - 0.4]], 1, h);
    const b = F.piece(poly([[2.6, 12.8], [9.4, 12.8], [10.4, 22.8], [1.6, 22.8]]), P.p); F.fold([[4, 14], [3.4, 22]], -1, b); F.fold([[6, 14], [6, 22]], 1, b); for (const y of [15, 19.4]) { F.piece(rect(1.9, y, 8.2, 1.3), P.l, N0); F.dot(6, y, P.tl || 'gold1'); } },
  // the Anchoress: a slim hand out of a wide sleeve
  sleeve(F, P) { for (const [x, y] of [[3.6, 3], [5.4, 1.4], [7.2, 1.6], [8.8, 3]]) F.piece(chain([[x, y, 0.75], [x * 0.8 + 1.2, 8, 0.9]]), P.g, N0); F.piece(chain([[8, 11, 1], [10.2, 8, 0.8]]), P.g, N0); F.piece(poly([[3.4, 7], [8.6, 7], [8.8, 11], [7.6, 14], [4.4, 14], [3.2, 11]]), P.g); F.dot(5, 9, P.tl || 'gold2'); F.dot(6, 10, P.tl || 'gold2');
    const b = F.piece(poly([[4, 12.4], [8, 12.4], [10.8, 21], [9, 23.2], [3.4, 23.2], [0.8, 21]]), P.c); F.fold([[4.6, 14.4], [3, 21.4]], 1, b); F.fold([[7, 14.4], [7.6, 21.4]], 1, b); F.piece(poly([[1.2, 20], [6, 21.4], [10.6, 20], [11, 22], [6, 23.6], [0.8, 22]]), P.t, N0); F.piece(rect(3.6, 11.8, 4.8, 1.8, 0.4), P.p, N0); },
  // the Bloodsmith: a gauntlet of heavy plates, the fist half shut
  gaunt(F, P) { F.piece(poly([[0.8, 22.8], [1.8, 14.6], [10.2, 14.6], [11.2, 22.8], [6, 23.6]]), P.p, { bev: 2.4 }); F.piece(poly([[1, 19], [11, 19], [11.2, 21], [0.9, 21]]), P.t, N0); F.piece(chain([[9.4, 12.6, 1.6], [10.4, 8.6, 1.5]]), P.p); for (const x of [2.4, 4.8, 7.2, 9.2]) F.piece(rect(x - 1.2, x > 9 ? 4 : 2.6, 2.4, 5.4, 0.8), P.p, N0);
    F.piece(poly([[1.2, 7.4], [10, 7.4], [10.4, 12], [9.4, 15.4], [2.4, 15.4], [1, 12]]), P.p, { bev: 2 }); F.fold([[1.6, 11.4], [10, 11.4]], 1); F.fold([[1.6, 8.6], [9.6, 8.6]], 2); F.piece(rect(2, 14.4, 8, 1.8), P.l, N0); },
  // the Ossuarist: cloth wound round the palm, bare finger bones through it
  bound(F, P) { for (const [x, y] of [[2.2, 4.2], [4.6, 2], [7, 3]]) { F.piece(chain([[x, y, 0.95], [x * 0.95 + 0.3, 8, 1]]), P.g, N0); F.dot(x, y + 2, 'ink3'); } F.piece(chain([[8, 13, 1.2], [9.8, 9, 0.95]]), P.g); const h = F.piece(poly([[1.4, 7.6], [8, 7.6], [8.8, 12], [9, 17], [2.8, 17], [1.4, 12]]), P.w); for (const y of [9, 11, 13, 15]) F.fold([[1.6, y], [8.8, y + 1]], 1, h);
    const b = F.piece(poly([[2.4, 16], [9.6, 16], [11, 23], [1, 23]]), P.c); F.fold([[4, 17.6], [3, 22.4]], 1, b); F.line([[1.8, 21.6], [10.4, 21.6]], P.tl || 'sand1'); F.piece(rect(2, 15.4, 8, 1.7), P.l, N0); },
};
// ----------------------------------------------------------------------- belts ---
const loopTop = (F, M) => F.piece(cut(ell([12, 8.6], 10.4, 5.6), ell([12, 10.4], 8.4, 4.6)), M);
const arc = (dy, sx = 10.4, sy = 5.6) => Array.from({ length: 13 }, (_, i) => { const a = PI - i / 12 * PI; return [12 + cos(a) * sx, 8.6 + dy + sin(a) * sy]; });
const BELTS = {
  strap(F, P) { loopTop(F, P.d); const id = F.piece(poly([...arc(-0.4), ...arc(4.2).reverse()]), P.l); F.fold(arc(1).slice(1, 12), -1, id); F.fold(arc(3.2).slice(1, 12), 1, id); F.piece(cut(rect(8.4, 12.4, 7.2, 6.4, 1), rect(10.2, 14, 3.6, 3.2)), P.t); },
  cord(F, P) { F.piece(ring([12, 8.6], 10.4, 5.8, 1.9), P.t, { tex: bands(3, 0.9) }); F.piece(ell([12, 14.4], 2.6, 2.2), P.t, { tex: bands(2, 0.9) }); two((s) => { F.piece(chain([[X(s, 1.6), 15.6, 1.2], [X(s, 3.6), 22.4, 1.3]]), P.t, { tex: bands(3, 0.2) }); }); },
  sash(F, P) { loopTop(F, P.d); const id = F.piece(poly([...arc(-1.4), ...arc(4.6).reverse()]), P.c); F.fold(arc(0.6).slice(1, 12), 1, id); F.fold(arc(2.6).slice(1, 12), 1, id); two((s) => { const i = F.piece(poly([[X(s, 1), 15], [X(s, 4), 15.4], [X(s, 6.4), 22], [X(s, 3.4), 23.4], [X(s, 1.4), 20.4]]), P.c); F.fold([[X(s, 2.4), 16], [X(s, 4), 22]], 1, i); }); F.piece(ell([12, 15], 3, 2.4), P.c); },
  plates(F, P) { loopTop(F, P.d); F.piece(poly([...arc(0), ...arc(3.4).reverse()]), P.l); for (const i of [0.5, 2, 3.6]) { const a = PI - i / 12 * PI, x = 12 + cos(a) * 10.2, y = 10.4 + sin(a) * 5.6; F.piece(poly([[x - 1.8, y - 2.2], [x + 1.8, y - 1.8], [x + 2, y + 2], [x, y + 3.6], [x - 1.8, y + 2]]), P.p, N0); } F.piece(poly([[8.2, 12.4], [15.8, 12.4], [16.4, 16], [12, 20.6], [7.6, 16]]), P.p); },
  chained(F, P) { for (let i = 0; i < 14; i++) { const a = PI / 2 + i / 14 * PI * 2; link(F, 12 + cos(a) * 9.6, 9.4 + sin(a) * 5.8, P.m || C.iron, i % 2); } for (const [y, o] of [[17, 0], [19.4, 1], [21.6, 0]]) link(F, 12, y, P.m || C.iron, o); },
};
// what hangs on a belt's left side
const pouch = (F, x, y, M, D) => { F.piece(poly([[x - 2, y], [x + 2, y], [x + 2.6, y + 5], [x, y + 6.4], [x - 2.6, y + 5]]), M); F.piece(poly([[x - 2.2, y - 0.4], [x + 2.2, y - 0.4], [x + 1.6, y + 2.4], [x, y + 3], [x - 1.6, y + 2.4]]), D, N0); };
// ----------------------------------------------------------------------- boots ---
const BOOTS = {
  // the Saint: leather to the knee, a shin plate
  boot(F, P) { const id = F.piece(poly([[3.2, 2.6], [10.6, 2.6], [10.8, 9], [10, 14], [10.6, 17], [10.6, 21.6], [1, 21.6], [0.8, 19], [3.6, 15.4], [3.6, 10]]), P.b); F.fold([[4, 14], [7, 15], [10, 14.4]], 1, id); F.piece(rect(0.6, 20.8, 10.4, 2, 0.5), P.sole || P.l, { shift: P.sole ? 0 : 1 }); F.piece(poly([[3, 3.6], [4.2, 1.2], [9.8, 1.2], [11, 3.6], [10.2, 9], [8.8, 14.4], [7, 15.4], [5, 14.2], [3.8, 9]]), P.p); F.fold([[4, 5.4], [7, 6.4], [10.4, 5.4]], 2); F.fold([[6, 8], [6.4, 13]], -1); for (const y of [10.4]) F.piece(rect(3.4, y, 7.2, 1.2), P.l, FL); F.dot(4, 10, 'gold1'); },
  // the Vesper: soft boots bound to the knee
  soft(F, P) { const id = F.piece(poly([[3.8, 1.4], [10.2, 1.4], [10.4, 8], [9.6, 14], [10.4, 18], [10.4, 22], [2, 22], [0.6, 20.4], [3.8, 16.6], [4, 10]]), P.b); F.piece(poly([[3.4, 1], [10.6, 1], [10.6, 4], [3.6, 4]]), P.s, N0); for (const y of [6, 9, 12, 15]) { F.piece(chain([[3.8, y + 0.8, 0.75], [10, y - 0.6, 0.75]]), P.w, N0); } F.fold([[2, 20.4], [10, 20.4]], 1, id); F.piece(rect(1, 21.4, 9.8, 1.4, 0.4), P.l, { shift: 1 }); },
  // the Anchoress: a pointed slipper under the hem of the gown
  slipper(F, P) { const id = F.piece(poly([[3, 1.2], [10.8, 1.2], [11.2, 12], [10.8, 15], [2, 15], [1.6, 12]]), P.c); F.fold([[5, 3], [4, 14]], 1, id); F.fold([[8.4, 3], [8.6, 14]], 1, id); F.piece(rect(1.6, 13.4, 9.6, 2.2), P.t, N0); F.piece(poly([[4, 15.4], [10, 15.4], [10.6, 20], [10.4, 22.2], [2, 22.2], [0.4, 21], [3.4, 18.6]]), P.b); F.piece(chain([[4.2, 18, 0.7], [10, 17.4, 0.7]]), P.p, N0); F.dot(7, 17, P.tl || 'gold1'); },
  // the Bloodsmith: iron shoes, plate over plate
  sabaton(F, P) { F.piece(poly([[2.6, 1.6], [10.8, 1.6], [11, 8], [10.4, 15], [3, 15], [2.4, 8]]), P.p, { bev: 2.4 }); F.fold([[4.2, 3], [4, 13]], -1); F.piece(poly([[2, 1], [11.2, 1], [11.2, 4.4], [6.6, 6.4], [2, 4.4]]), P.p); for (const [y, x] of [[14, 2.6], [16.4, 1.4], [18.8, 0.4]]) F.piece(poly([[x, y + 3], [x + 1.4, y], [10.8, y], [11, y + 3]]), P.p, N0); F.piece(rect(0.4, 21.2, 10.8, 1.8, 0.4), P.sole || P.d, N0); F.piece(rect(2.4, 9.6, 8.6, 1.6), P.l, N0); },
  // the Ossuarist: tall, laced, mended at the toe
  laced(F, P) { const id = F.piece(poly([[3.4, 2], [10.6, 2], [10.6, 10], [10, 15], [10.6, 18], [10.6, 21.8], [1, 21.8], [0.8, 19.4], [3.6, 16], [3.8, 10]]), P.b); F.piece(poly([[2.6, 1], [11, 1], [10.8, 4.6], [8, 6], [5, 4.8], [2.8, 5.4]]), P.c); for (const y of [7, 9, 11, 13, 15]) { F.dot(6, y, P.tl || 'sand1'); F.dot(7, y, P.tl || 'sand1'); F.dot(5, y + 1, P.tl || 'sand1'); F.dot(8, y + 1, P.tl || 'sand1'); } F.fold([[3, 18.4], [9.6, 18]], 1, id); F.piece(poly([[1.2, 18.8], [4.4, 17.6], [5, 21.4], [1, 21.4]]), P.p, N0); F.piece(rect(0.6, 21, 10.4, 1.8, 0.4), P.l, { shift: 1 }); },
};
// ----------------------------------------------------------------------- beads ---
const around = (n, fn) => { for (let k = 1; k < n; k++) { const i = k % 2 ? (k + 1) / 2 : n - k / 2, a = PI / 2 + i / n * PI * 2; fn([12 + cos(a) * 8, 7.6 + sin(a) * 6.2], i, a); } };
const STRINGS = {
  beads(F, P) { F.piece(ring([12, 7.6], 8.2, 6.4, 0.9), P.l, N0); around(14, (p, i) => bead(F, ...p, i % 4 === 0 ? 1.9 : 1.55, i % 4 === 0 ? P.t : P.ge)); },
  chain(F, P) { around(16, (p, i) => link(F, ...p, P.m || C.iron, i % 2)); },
  cord(F, P) { F.piece(ring([12, 7.6], 8.6, 6.8, 1.6), P.ge, { tex: bands(2.4, 0.9) }); },
  thorns(F, P) { F.piece(ring([12, 7.6], 8.4, 6.6, 1.5), P.ge); around(10, (p, i, a) => spike(F, p, a + (i % 2 ? 0.5 : -0.5), 3, P.ge, 1)); },
  bones(F, P) { F.piece(ring([12, 7.6], 8.2, 6.4, 0.9), P.l, N0); around(12, (p, i, a) => { const q = at(p, a); i % 3 ? F.piece(chain([[...q(-1.2), 0.9], [...q(1.6), 1]]), P.ge, N0) : bead(F, ...p, 1.4, P.t); }); },
};
// ----------------------------------------------------------------------- rings ---
const band = (F, M, D) => { F.piece(ring([12, 15], 7.4, 7.4, 2.5), M); F.piece(ring([12, 15], 5.2, 5.2, 0.8), M, { shift: 2, line: false }); for (const a of [0.5, 1, 1.5, 2, 2.6]) F.dot(12 + cos(a) * 6.2, 15 + sin(a) * 6.2, D || 'ink1'); };
// A ring bare but for its own top; `bez` a plain bezel under it.
const bez = (F, M, w = 5.6) => F.piece(poly([[12 - w, 9], [12 - w * 0.8, 5], [12 + w * 0.8, 5], [12 + w, 9], [14.8, 11.6], [9.2, 11.6]]), M);

// ------------------------------------------------------------------------ arms ---
// the crossbow, aimed up: its bow, its stock and what the set hangs on it
const xbow = (F, P) => { F.line([[1.8, 13], [12, 17]], 'bone1'); F.piece(chain(smooth([[1.4, 12.8], [2.6, 8.6], [6.4, 6], [12, 5.4]]).map((p, i, a) => [p[0], p[1], 0.7 + i / (a.length - 1) * 0.7])), P.bow); for (const [x, y] of [[3, 9.6], [6.6, 6.6]]) F.piece(rect(x - 1, y - 1.2, 2, 2.6), P.l, N0); const id = F.piece(poly([[10.2, 5.4], [13.8, 5.4], [14, 15], [14.8, 18.4], [15.2, 22.4], [12, 23.4], [8.8, 22.4], [9.2, 18.4], [10, 15]]), P.stock); F.fold([[11, 8], [10.8, 21]], -1, id); F.piece(rect(9.2, 5.6, 5.6, 2.4, 0.5), P.t, N0); F.piece(rect(8.8, 19.4, 6.4, 2, 0.5), P.t, N0); F.piece(rect(11.3, 4, 1.4, 12), P.shaft || C.steel, N0); F.piece(poly([[12, 0.2], [14, 4], [12, 5], [10, 4]]), P.head || C.steel, N0); bead(F, 12, 17.4, 1.5, P.ge); };
// a case on a strap; o: what stands in it
const quiver = (F, P, inside) => { F.piece(chain(smooth([[7, 9], [2.4, 11.6], [2.6, 17.4], [8, 21.6]]).map(([x, y]) => [x, y, 0.95])), P.ld || C.leatherD); inside(F); const id = F.piece(poly([[5.8, 8], [18.2, 8], [16.6, 20.6], [14.6, 23.2], [9.4, 23.2], [7.4, 20.6]]), P.l); F.fold([[8.4, 11], [9, 19]], -1, id); F.piece(rect(5, 7.4, 14, 2.4, 0.5), P.t); F.piece(rect(7, 19.4, 10, 2, 0.5), P.t); };
// a pair of knives, crossed; blade is a list of [along, out to either side]
const knives = (F, P, shape, extra) => { for (const [x, a] of [[5, -0.88], [19, PI + 0.88]]) { const m = x > 12 ? -1 : 1, q0 = at([x, 19.4], a), q = (u, v = 0) => q0(u, v * m); stick(F, q(-3.4), q(1), 1.05, P.haft); bead(F, ...q(-4.2), 1.3, P.t); F.piece(poly(shape.map(([u, v]) => q(u, v))), P.me, { bev: 1.4 }); stick(F, q(1.2, -2.8), q(1.2, 2.8), 0.95, P.t); if (extra) extra(F, q); } };
const BLADE = [[1.6, -1.5], [10, -2], [14, -1.6], [19.4, 0], [14, 1.6], [10, 2], [1.6, 1.5]];
const sheath = (F, P, n, M) => { F.piece(chain(smooth([[4.6, 10], [7, 4], [12, 2], [17, 4], [19.4, 10]]).map(([x, y]) => [x, y, 1])), P.ld || C.leatherD); const id = F.piece(poly([[3.6, 10], [20.4, 10], [21.2, 18.6], [18.4, 22.8], [5.6, 22.8], [2.8, 18.6]]), P.l); F.fold([[4.6, 18], [6, 21.8]], 1, id); F.piece(poly([[3, 9.4], [21, 9.4], [20.6, 13], [3.4, 13]]), P.c || P.l, N0); if (n) n(F, M); };
// a casket for the relic of the Anchoress: body, lid, a window
const casket = (F, P, o = {}) => { const b = F.piece(poly([[4, 9.4], [20, 9.4], [20.6, 21.4], [3.4, 21.4]]), P.box); F.fold([[5.4, 11], [5.2, 20]], -1, b); if (o.lid !== 0) F.piece(poly([[3.2, 9.6], [6, 3.8], [18, 3.8], [20.8, 9.6]]), P.lid || P.box); F.piece(rect(2.6, 8.6, 18.8, 2), P.t, N0); F.piece(rect(2.8, 20.4, 18.4, 2.4, 0.4), P.t, N0); F.piece(join(ell([12, 14.4], 3.6, 3.6), rect(8.4, 14.4, 7.2, 5.6)), DARK, { flat: true, line: 'ink0', cast: 0 }); };
// her phylactery: a small chest with its shards standing open in it
const phyl = (F, P, M, tall = 1) => { for (const [x, h, w] of [[6.6, 9, 2], [17.4, 9, 2], [9, 12, 2], [15, 12, 2], [12, 14, 2.4]]) F.piece(poly([[x, 14 - h * tall], [x + w * 0.9, 17 - h * tall], [x + w * 0.8, 15], [x - w * 0.8, 15], [x - w * 0.9, 17 - h * tall]]), M, N0); F.piece(poly([[3.6, 12], [20.4, 12], [18.4, 22.6], [5.6, 22.6]]), P.box); F.piece(rect(3, 11.4, 18, 2.4, 0.4), P.t, N0); F.piece(rect(4.8, 16.6, 14.4, 2), P.l, N0); F.piece(rect(10.4, 15.6, 3.2, 4, 0.5), P.t, N0); };
// the greatsword, point up
const sword = (F, P, o = {}) => { const w = o.w || 3.6; F.piece(poly([[12, -0.6], [12 + w * 0.8, 3.4], [12 + w, 15.6], [12 - w, 15.6], [12 - w * 0.8, 3.4]]), P.cr, { bev: 1.4 }); if (o.edge) o.edge(F, w); F.piece(poly([[12, 3], [12 + w - 1.8, 6], [12 + w - 1.8, 15.6], [12 - w + 1.8, 15.6], [12 - w + 1.8, 6]]), P.me, { bev: 1.2, cast: 0 }); F.piece(chain([[12, 16, 1.2], [12, 21.4, 1.2]]), P.haft, N0); F.piece(chain([[5.6, 15.6, 1], [8, 16.4, 1.2], [12, 16.8, 1.4], [16, 16.4, 1.2], [18.4, 15.6, 1]]), P.t, N0); bead(F, 12, 22.4, 1.5, P.t); };
// its bellows
const bellows = (F, P) => { two((s) => stick(F, [X(s, 3.4), 5], [X(s, 4.8), 1.2], 1.15, P.wo)); const id = F.piece(poly([[12, 3], [17.6, 4.6], [21, 9], [20, 13.6], [14.4, 19], [9.6, 19], [4, 13.6], [3, 9], [6.4, 4.6]]), P.l, { bev: 2 }); for (const k of [0, 1, 2]) F.fold([[4.6 + k * 1.6, 7 + k * 0.6], [4.8 + k * 1.5, 12], [9.8 + k * 0.4, 18]], 1, id); F.piece(poly([[12, 5.4], [15.6, 6.4], [17.4, 9.4], [16.6, 12.6], [13.4, 17], [10.6, 17], [7.4, 12.6], [6.6, 9.4], [8.4, 6.4]]), P.c, { bev: 1.6 }); F.piece(poly([[9.8, 18.4], [14.2, 18.4], [13.4, 23.4], [10.6, 23.4]]), P.t); F.piece(rect(9, 17.6, 6, 1.8, 0.4), P.me, N0); };
// the sling, hung by its loop, something in its cradle
const sling = (F, P, load) => { const Q = smooth([[11, 3.6], [6, 6], [2.8, 10.4], [2.6, 16]], 5); F.piece(chain(Q.map(([x, y]) => [x, y, 1])), P.co, { tex: bands(2.4, 0.6) }); F.piece(ring([12, 2.8], 2.7, 2.5, 1.1), P.t, N0); F.piece(poly([[12, 5.4], [8, 8], [5, 12], [4, 18], [20, 18], [19, 12], [16, 8]]), P.back || C.leatherD, { shift: 2, cast: 0 }); load(F); const id = F.piece(poly([[1.2, 15], [5, 16.4], [9, 17], [12, 17.2], [15, 17], [19, 16.4], [22.8, 15], [21.4, 20], [17, 23], [12, 23.6], [7, 23], [2.6, 20]]), P.l, { bev: 2 }); F.fold([[4, 18], [7.4, 21.6]], 1, id); for (const x of [6, 9]) F.dot(x, 18, P.tl || 'sand1'); };
// its pouch: a sack on a cord
const sack = (F, P, out) => { out(F); F.piece(poly([[6, 6.6], [9, 5.8], [12, 6.6], [15, 5.8], [18, 6.6], [16.4, 10], [7.6, 10]]), P.c); const id = F.piece(poly([[8, 9.4], [16, 9.4], [20.6, 14], [21.4, 18.6], [18.4, 22.6], [12, 23.4], [5.6, 22.6], [2.6, 18.6], [3.4, 14]], { smooth: 3 }), P.l, { bev: 3.4 }); F.fold([[8.6, 11], [6, 14.6]], 1, id); F.fold([[4.4, 18], [6.6, 21.4]], 1, id); stick(F, [7.4, 9.6], [16.6, 9.6], 1, P.t); };

export const LIB = { two, X, nail, spike, shard, leaf, fire, bead, stick, link, bone, taper, rose, at, HOODS, COATS, HANDS, BELTS, BOOTS, STRINGS, band, bez, pouch, xbow, quiver, knives, BLADE, sheath, casket, phyl, sword, bellows, sling, sack, DARK, FL, N0 };
