// Round 193: the parts every piece-drawn figure is made of (tools/ink.mjs): colours, limbs, hands, boots, robes,
// capes, belts, hoods and hand-drawn faces. A model lays them back to front: the far limbs, the body, the head, the
// near limbs. Everyone stands three-quarter on, facing right, feet apart, so both arms and both legs read.
import { Art } from './build.mjs';
import { skull as skullArt } from './chapel.mjs';
import { tone, Fig, chain, ell, poly, rect, join, ring, mat, glow, pleats, bands } from '../ink.mjs';
import { stride, bobAt, tweening } from './base.mjs';
export * from '../ink.mjs';
export * from './faces.mjs';
import { eyes } from './faces.mjs';

export const C = {
  // cloth
  crimson: mat('crimson', 1, 2, 3, 5), crimsonD: mat('crimson', 3, 4, 5, 7), white: mat('cloth', 0, 1, 2, 4), whiteD: mat('cloth', 2, 3, 4, 6), cream: mat('bone', 0, 1, 2, 4), creamD: mat('bone', 2, 3, 4, 6),
  slate: mat('slate', 0, 1, 3, 5), slateD: mat('slate', 2, 3, 5, 7), stone: mat('stone', 0, 1, 3, 5), stoneD: mat('stone', 3, 4, 6, 8), ink: mat('ink', 8, 7, 6, 4), inkD: mat('ink', 7, 5, 4, 2), night: mat('stone', 5, 6, 7, 8),
  violet: mat('violet', 1, 2, 4, 6), violetD: mat('violet', 3, 4, 6, 7), teal: mat('teal', 0, 1, 3, 5), tealD: mat('teal', 2, 3, 5, 7), moss: mat('moss', 0, 2, 3, 5), mossD: mat('moss', 2, 4, 5, 7), pine: mat('pine', 1, 2, 4, 6),
  brown: mat('shroud', 0, 1, 2, 4), brownD: mat('shroud', 2, 3, 4, 6), sack: mat('pot', 1, 3, 4, 6), sand: mat('sand', 0, 2, 3, 5), brick: mat('brick', 1, 2, 4, 6), rust: mat('roof', 0, 1, 3, 5), blue: mat('holy', 4, 6, 7, 8), rose: mat('rose', 1, 2, 4, 6), rag: mat('shroud', 0, 0, 1, 3), linen: mat('sand', 0, 1, 3, 5), linenD: mat('sand', 2, 3, 5, 6),
  // leather, wood
  leather: mat('wood', 1, 3, 4, 6), leatherD: mat('wood', 3, 4, 6, 7), tan: mat('wood', 0, 1, 2, 4), wood: mat('wood', 1, 2, 4, 6), woodD: mat('wood', 3, 5, 6, 7), rope: mat('sand', 1, 2, 4, 6),
  // metal
  iron: mat('iron', 0, 2, 4, 6, 7, { shiny: 1 }), ironD: mat('iron', 2, 4, 6, 7, 8, { shiny: 1 }), steel: mat('iron', 0, 1, 3, 5, 6, { shiny: 1 }), gold: mat('gold', 0, 2, 3, 5, 7, { shiny: 1 }), goldD: mat('gold', 2, 4, 5, 7, 8, { shiny: 1 }), bronze: mat('gold', 3, 4, 6, 7, 8, { shiny: 1 }),
  // bodies
  skin: tone('skin', 'sand0h', 'shroud0', 'shroud0h', 'skin3', 'skin3h'), skinD: tone('skin', 'shroud0', 'shroud1', 'shroud1h', 'skin3h', 'skin4'), pale: mat('cloth', 0, 1, 3, 4), rot: mat('rot', 0, 1, 2, 4), rotD: mat('rot', 2, 3, 4, 6), bone: mat('bone', 0, 0, 2, 4, 6), boneD: mat('bone', 2, 3, 5, 6, 7), wax: mat('bone', 0, 0, 1, 3, 4), gore: mat('blood', 0, 2, 3, 5), goreD: mat('blood', 2, 4, 5, 7), drown: mat('teal', 0, 0, 2, 4), rock: mat('stone', 0, 0, 2, 4, 6), rockD: mat('stone', 2, 3, 5, 6, 8), scale: mat('slate', 0, 1, 2, 4), char: mat('shroud', 4, 5, 6, 8),
  // lights
  maw: mat('blood', 7, 7, 7, 8),
  flame: glow('flame', 0, 2, 4), ember: glow('ember', 0, 2, 4), holy: glow('holy', 0, 3, 5), spirit: glow('violet', 0, 2, 4), hot: glow('gold', 0, 2, 4),
};
export const sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const add = (a, x, y) => [a[0] + x, a[1] + y];
// The joint of a two-bone limb from a to b; side +1 or -1 picks which way it bends.
export function joint(a, b, l1, l2, side = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], D = hyp(dx, dy) || 1e-3, d = Math.min(D, l1 + l2 - 0.05), u = [dx / D, dy / D], t = (l1 * l1 - l2 * l2 + d * d) / (2 * d), k = Math.sqrt(Math.max(0, l1 * l1 - t * t)) * side; return [a[0] + u[0] * t - u[1] * k, a[1] + u[1] * t + u[0] * k]; }
const c3 = (p, r) => [p[0], p[1], r];

// A leg from hip to ankle. o: thigh, shin (materials), r [hip, knee, ankle], boot (material) or bare (skin), cuff,
// knee (a plate), wrap (bands on the shin), shift (+1: the far leg), len (bone lengths), side (which way the knee goes).
export function leg(F, hip, ankle, o = {}) { return F.limb(() => leg_(F, hip, ankle, o)); }
function leg_(F, hip, ankle, o) {
  const r = o.r || [3.1, 2.6, 2], full = hyp(ankle[0] - hip[0], ankle[1] - hip[1]), L1 = o.len ? o.len[0] : Math.max(7.6, full * 0.53), L2 = o.len ? o.len[1] : Math.max(7.2, full * 0.51), kn = joint(hip, ankle, L1, L2, o.side ?? -1), s = o.shift || 0;
  F.piece(chain([c3(hip, r[0]), c3(kn, r[1])]), o.thigh, { shift: s });
  const boot = o.boot || o.shin, top = lerp(kn, ankle, o.top ?? 0.3), foot = o.toe ?? 4.6;
  if (o.shin) F.piece(chain([c3(lerp(kn, ankle, 0.08), r[1] - 0.2), c3(ankle, r[2])]), o.shin, { shift: s, tex: o.wrap ? bands(2, 0.3, 0) : null });
  F.piece(poly([[ankle[0] - r[2] - 0.4, ankle[1] - 1.6], [ankle[0] + r[2] - 0.2, ankle[1] - 1.8], [ankle[0] + foot - 0.8, ankle[1] + 0.1], [ankle[0] + foot, ankle[1] + 1.4], [ankle[0] + foot - 0.4, ankle[1] + 2.4], [ankle[0] - r[2] - 0.6, ankle[1] + 2.4]]), o.foot || boot, { shift: s });
  if (o.boot) { F.piece(chain([c3(top, r[1] + 0.2), c3([ankle[0], ankle[1] - 0.6], r[2] + 0.3)]), o.boot, { shift: s }); if (o.cuff) F.piece(chain([[top[0] - r[1] + 0.2, top[1] - 0.2, 1.05], [top[0] + r[1] - 0.2, top[1] - 0.2, 1.05]]), o.cuff, { shift: s }); if (o.sole) F.line([[ankle[0] - r[2] - 0.4, ankle[1] + 1.6], [ankle[0] + foot - 0.6, ankle[1] + 1.6]], o.sole); }
  if (o.knee) F.piece(ell([kn[0] + 0.3, kn[1]], r[1] * 0.92, r[1] * 1.05), o.knee, { shift: s });
  return kn;
}
// A hand at p, turned to ang (0: pointing right). kind: fist, open, claw, grip.
export function hand(F, p, M, kind = 'fist', ang = 0, o = {}) {
  const k = o.k || 1, s = o.shift || 0, at = (a, d) => [p[0] + cos(ang + a) * d * k, p[1] + sin(ang + a) * d * k];
  if (kind === 'fist' || kind === 'grip') { F.piece(ell(p, 2.2 * k, 2 * k, ang), M, { shift: s }); const a = at(0.5, 1.5), b = at(-0.5, 1.5); F.dot(a[0] - 0.5, a[1] - 0.5, 'outline'); if (k > 1.2) F.dot(b[0] - 0.5, b[1] - 0.5, 'outline'); return; }
  const n = kind === 'claw' ? 3 : 3, len = (kind === 'claw' ? 4.6 : 3.7) * k, tips = [], parts = [ell(p, 1.9 * k, 1.8 * k, ang)];
  for (let i = 0; i < n; i++) { const a = (i - 1) * (kind === 'claw' ? 0.62 : 0.52), mid = at(a * 1.1, len * 0.62), tip = kind === 'claw' ? [p[0] + cos(ang + a * 0.6 + 0.35) * len, p[1] + sin(ang + a * 0.6 + 0.35) * len] : at(a, len); parts.push(chain([c3(at(a, 1), 0.85 * k), c3(mid, 0.8 * k), c3(tip, 0.6 * k)])); tips.push(tip); }
  parts.push(chain([c3(p, 0.9 * k), c3(at(-1.55, 2.9), 0.75 * k)]));
  F.piece(join(...parts), M, { shift: s, bev: 1.6 });
  if (o.nail) for (const t of tips) F.dot(t[0] - 0.5, t[1] - 0.5, o.nail);
}
// An arm from the shoulder to the hand. o: sleeve, fore (materials), r [shoulder, elbow, wrist], brace, cuff, wrap,
// hand (material), kind, ang, side, shift, len.
export function arm(F, sh, h, o = {}) { return F.limb(() => arm_(F, sh, h, o)); }
function arm_(F, sh, h, o) {
  const r = o.r || [2.7, 2.3, 1.7], full = hyp(h[0] - sh[0], h[1] - sh[1]), L1 = o.len ? o.len[0] : Math.max(6.6, full * 0.52), L2 = o.len ? o.len[1] : Math.max(6.4, full * 0.52), e = joint(sh, h, L1, L2, o.side ?? 1), s = o.shift || 0, u = [(h[0] - e[0]) / (hyp(h[0] - e[0], h[1] - e[1]) || 1), (h[1] - e[1]) / (hyp(h[0] - e[0], h[1] - e[1]) || 1)], wr = [h[0] - u[0] * 1.8, h[1] - u[1] * 1.8];
  const ang = o.ang ?? Math.atan2(u[1], u[0]);
  if (o.first) o.first(e, wr, u);
  const fore = () => { F.piece(chain([c3(lerp(e, wr, 0.05), r[1] - 0.2), c3(wr, r[2])]), o.fore || o.sleeve, { shift: s, tex: o.wrap ? bands(2, 0.5, 0) : null });
    if (o.brace) F.piece(chain([c3(lerp(e, wr, 0.42), r[1] + 0.1), c3(lerp(e, wr, 0.98), r[2] + 0.35)]), o.brace, { shift: s });
    if (o.cuff) { const a = lerp(e, wr, 1), n = [-u[1], u[0]]; F.piece(chain([[a[0] - n[0] * r[2], a[1] - n[1] * r[2], 1], [a[0] + n[0] * r[2], a[1] + n[1] * r[2], 1]]), o.cuff, { shift: s }); } };
  if (o.hand && o.handFirst) hand(F, h, o.hand, o.kind, ang, { shift: s, k: o.hk, nail: o.nail });
  fore();
  F.piece(chain([c3(sh, r[0]), c3(e, r[1])]), o.sleeve, { shift: s, tex: o.wrapUp ? bands(2, 0.4, 1) : null });
  if (o.bell) { const n = [-u[1], u[0]], b = lerp(e, wr, 0.75), w = o.bell; F.piece(poly([[e[0] - n[0] * r[1], e[1] - n[1] * r[1]], [e[0] + n[0] * r[1], e[1] + n[1] * r[1]], [b[0] + n[0] * w + 0.2, b[1] + n[1] * w + 0.6], [b[0] - n[0] * w * 0.8, b[1] - n[1] * w * 0.8]], { r: 0.4 }), o.sleeve, { shift: s }); if (o.trim) F.line([[b[0] + n[0] * (w - 0.2), b[1] + n[1] * (w - 0.2) + 0.4], [b[0] - n[0] * w * 0.7, b[1] - n[1] * w * 0.7]], o.trim); }
  if (o.pad) { F.piece(ell([sh[0], sh[1] - 0.4], r[0] + 1.2, r[0] + 0.6, 0.2), o.pad, { shift: s }); if (o.rim) F.fold([[sh[0] - r[0] - 0.4, sh[1] + r[0] - 0.9], [sh[0] + r[0] + 0.4, sh[1] + r[0] - 0.9]], 1); }
  if (o.mid) o.mid(e, wr, u, ang);
  if (o.hand && !o.handFirst) hand(F, h, o.hand, o.kind, ang, { shift: s, k: o.hk, nail: o.nail });
  return { e, wr, u, ang };
}
// A robe or skirt from the waist to the hem. o: sway (hem moves by), n pleats, trim, jag (torn hem), ph.
export function robe(F, cx, y0, y1, w0, w1, M, o = {}) {
  const sw = o.sway || 0, n = o.jag ? 9 : 5, bot = [], j = o.jag || 0;
  for (let i = 0; i <= n; i++) { const u = 1 - 2 * i / n; bot.push([cx + sw + u * w1, y1 - (o.bow ?? 1.2) * u * u * 0.9 + (i % 2 ? -j : 0) * (0.7 + 0.3 * Math.sin(i * 2.7))]); }
  const mid = (s) => [cx + sw * 0.4 + s * (w0 + (w1 - w0) * (o.belly ?? 0.42)), y0 + (y1 - y0) * 0.5];
  const id = F.piece(poly([[cx - w0, y0], [cx + w0, y0], mid(1), ...bot, mid(-1)], { th: o.th ?? 4 }), M, { shift: o.shift || 0, tex: o.tex ?? pleats(cx + sw * 0.6, y0, y1, w0, w1, o.n ?? 5, o.ph ?? 0.1), bev: 3 });
  if (o.trim) { const p = bot.map((q) => [q[0], q[1] - 1.6]); F.piece(poly([...bot.map((q) => [q[0], q[1] + 1]), ...p.reverse()]), o.trim, { on: id, line: false, dull: true }); if (o.trimLine !== false) F.line(bot.map((q) => [q[0], q[1] - 2.6]), 'outline', id); }
  return id;
}
// A cape from the shoulders streaming back. t: the walk's phase (0 to 4), q: how far it streams.
export function cape(F, [x, y], len, w, t, M, o = {}) {
  const q = o.q ?? 0.45, a0 = t * PI / 2, N = 7, pts = [[x, y]]; let px = x, py = y;
  for (let i = 1; i <= N; i++) { const s = i / N, a = 0.12 + q * (0.6 + 0.6 * s) + 0.22 * sin(a0 - s * 4.2) * s; px -= sin(a) * len / N; py += cos(a) * len / N; pts.push([px, Math.min(py, o.floor ?? 1e9)]); }
  const L = [], R = [], nrm = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  for (let i = 0; i <= N; i++) { const n = nrm(i), s = i / N, W = w * (0.6 + 0.55 * Math.min(1, s * 2.2)); L.push([pts[i][0] + n[0] * W, pts[i][1] + n[1] * W]); R.push([pts[i][0] - n[0] * W, pts[i][1] - n[1] * W]); }
  const e0 = L[N], e1 = R[N], d = [pts[N][0] - pts[N - 1][0], pts[N][1] - pts[N - 1][1]], dl = hyp(d[0], d[1]) || 1, m = o.teeth ?? 3, rag = o.rag ?? 2.6, end = [];
  for (let i = 1; i < m * 2; i++) { const u = i / (m * 2), k = i % 2 ? -rag : 0.6; end.push([e0[0] + (e1[0] - e0[0]) * u + d[0] / dl * k, e0[1] + (e1[1] - e0[1]) * u + d[1] / dl * k]); }
  const id = F.piece(poly([...L, ...end, ...R.reverse()], { th: 4 }), M, { bev: 2.4, shift: o.shift || 0 }); R.reverse();
  // The folds run its length; the inside of each is darker.
  const run = (u) => pts.map((p, i) => [L[i][0] + (R[i][0] - L[i][0]) * u, L[i][1] + (R[i][1] - L[i][1]) * u]);
  for (const [u, k] of o.folds || [[0.3, 1], [0.34, 1], [0.62, 1], [0.66, 2], [0.48, -1]]) F.fold(run(u).slice(1), k, id);
  if (o.hem) { const at = (E, D) => [E[0] - d[0] / dl * D, E[1] - d[1] / dl * D]; F.piece(poly([at(e0, -1), ...end.map((p) => at(p, -1.5)), at(e1, -1), at(e1, 1.6), ...end.map((p) => at(p, 1.5)).reverse(), at(e0, 1.6)]), o.hem, { on: id, line: false, dull: true }); }
  return { id, pts, end: [e0, e1] };
}
// A belt with a buckle, a pouch and a hanging end.
export function belt(F, x, y, w, M, o = {}) {
  F.piece(chain([[x - w, y - (o.dip ? 0.6 : 0), 1.3], [x, y + (o.dip || 0), 1.3], [x + w, y - (o.dip ? 0.6 : 0), 1.3]]), M);
  if (o.end) F.piece(chain([[x + (o.bx ?? 1), y + 1.4, 1.1], [x + (o.bx ?? 1) + (o.sway || 0) * 0.5, y + o.end * 0.5, 1.15], [x + (o.bx ?? 1) + (o.sway || 0), y + o.end, 1.2]]), M);
  if (o.pouch) { F.piece(poly([[x - w * 0.7 - 1.7, y + 1], [x - w * 0.7 + 1.7, y + 1], [x - w * 0.7 + 2.2, y + 5], [x - w * 0.7 - 2.2, y + 5]], { r: 0.4 }), o.pouch); F.line([[x - w * 0.7 - 2, y + 2.4], [x - w * 0.7 + 2, y + 2.4]], 'outline'); }
  if (o.buckle) { const b = x + (o.bx ?? 1); F.piece(rect(b - 1.6, y - 1.5, 3.2, 3), o.buckle); F.dot(b - 0.5, y - 0.5, 'outline'); }
}
// Hand-drawn faces and heads. Letters: see each KEY.
export const HK = { a: 'bone0', b: 'bone1', c: 'bone2', d: 'bone3', e: 'bone4', o: 'ink1', k: 'ink0' };
// Round 195: a skull on a figure is the same broken shell as in the bone piles (skull() in chapel.mjs), stamped at
// (x, y): r its size, seed its tilt and break. Never a ring of bone round one dark hole: small, that reads as an eye.
const SKC = {};
export function skullAt(F, x, y, r = 4, o = {}) {
  const id = [r, o.seed || 0, o.turn || 0, o.base ?? 2.4, o.light || '', o.tilt ?? 'x'].join(), n = Math.ceil(r * 2.4) + 4;
  if (!SKC[id]) { const A = new Art(n, n); skullArt(A, n / 2, n / 2 - 1, r, { base: 2.4, long: 1.22, dark: ['shroud', 5.6], ...o, tilt: o.tilt ?? Math.sin((o.seed || 0) * 2.7 + 0.6) * 0.8 }); const f = A.frame({ line: false }), key = {}, rows = []; for (let j = 0; j < n; j++) { let t = ''; for (let i = 0; i < n; i++) { const q = f.px[j * n + i]; if (q < 0) t += '.'; else { const c = String.fromCharCode(256 + q); key[c] = q; t += c; } } rows.push(t); } SKC[id] = [rows, key]; }
  F.stamp(x - n / 2, y - n / 2 + 1, ...SKC[id], { flip: o.flip });
}
// A wing of separate feathers from a root: n feathers fanned from angle a0 to a1 (radians, 0 right, up negative).
export function wing(F, r, a0, a1, len, n, M, M2, o = {}) {
  for (let i = 0; i < n; i++) { const u = i / (n - 1), a = a0 + (a1 - a0) * u, l = len * (o.shape ? o.shape(u) : 0.62 + 0.38 * sin(PI * (0.25 + u * 0.6))), t = [r[0] + cos(a) * l, r[1] + sin(a) * l], w = o.w || 1.9, m = [r[0] + cos(a) * l * 0.6, r[1] + sin(a) * l * 0.6]; const id = F.piece(chain([[...r, w * 0.7], [...m, w], [...t, w * 0.55]]), M, { shift: o.shift || 0, cast: 1 }); F.fold([lerp(r, t, 0.35), lerp(r, t, 0.9)], 1, id); }
  for (let i = 0; i < n - 1; i++) { const u = (i + 0.4) / (n - 1), a = a0 + (a1 - a0) * u, l = len * 0.46; F.piece(chain([[...r, 1.6], [r[0] + cos(a) * l, r[1] + sin(a) * l, (o.w || 1.9) * 0.8]]), M2, { shift: o.shift || 0, cast: 1 }); }
}
export const halo = (F, x, y, rx, ry, M = C.gold, t = 1.7, rot = 0) => F.piece(ring([x, y], rx, ry, t, rot), M, { cast: 0 });

// Feet and bob for a walk (t runs 0 to 4) or a stance (atk 0: wind-up, 1: strike).
export function gait(t, atk, amp, lift = 2.4, sp = 5) {
  const W = tweening(); if (W) { const G = [0, 1, -1].map((a) => stance(t, a, amp, lift, sp)), mix = (f) => G.reduce((s, g, i) => s + f(g) * W[i], 0), ft = (q) => ({ x: mix((g) => g[q].x), up: Math.max(0, mix((g) => g[q].up)) }); return { B: Math.round(mix((g) => g.B)), b: ft('b'), f: ft('f'), s: mix((g) => g.s), lean: mix((g) => g.lean) }; } // round 220
  return stance(t, atk, amp, lift, sp);
}
function stance(t, atk, amp, lift, sp) {
  if (atk === 0) return { B: 0, b: { x: -sp, up: 0 }, f: { x: sp - 1, up: 0 }, s: 0, lean: -1.5 };
  if (atk === 1) return { B: 1, b: { x: -sp - 2, up: 0 }, f: { x: sp + 2, up: 0 }, s: 0, lean: 3 };
  const b = stride(t / 4 + 0.5, amp, lift), f = stride(t / 4, amp, lift);
  return { B: bobAt(t) / 2, b: { x: b.x - 1.6, up: b.up }, f: { x: f.x + 1.6, up: f.up }, s: sin(t * PI / 2), lean: 0 };
}

// ------------------------------------------------- arms, chains, candles ---
const at = (p, a) => (l, w = 0) => [p[0] + cos(a) * l - sin(a) * w, p[1] + sin(a) * l + cos(a) * w];
// A sword from the fist at p, pointing along a. o: guard, grip, pommel (materials), edge (its shine), tip.
export function sword(F, p, a, len, w, M, o = {}) {
  const P = at(p, a), id = F.piece(poly([P(3, -w), P(len * 0.86, -w * 0.8), P(len, 0), P(len * 0.86, w * 0.8), P(3, w)]), M, { bev: w }); if (w > 1.2) { F.line([P(4, 0), P(len * 0.8, 0)], o.edge || 'iron3', id); if (w > 2) F.line([P(4, -1), P(len * 0.8, -1)], 'iron0', id); }
  F.piece(chain([[...P(-(o.hilt || 4)), 1.1], [...P(2), 1.1]]), o.grip || C.leather); F.piece(chain([[...P(2.4, -w - 2.4), 1.2], [...P(2.8), 1.5], [...P(2.4, w + 2.4), 1.2]]), o.guard || C.gold); F.piece(ell(P(-(o.hilt || 4) - 1), 1.7), o.guard || C.gold);
  return id;
}
export const haft = (F, p, a, l0, l1, M, r = 1.1, o = {}) => { const P = at(p, a); F.piece(chain([[...P(l0), r], [...P(l1), r]]), M, o); return P; };
// A chain of links along points (alternate links edge on).
export function links(F, pts, M = C.iron, r = 1.7) {
  const L = []; let left = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], l = hyp(b[0] - a[0], b[1] - a[1]) || 1e-3; let d = left; while (d <= l) { L.push([a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l, Math.atan2(b[1] - a[1], b[0] - a[0])]); d += r * 1.75; } left = d - l; }
  L.forEach(([x, y, a], i) => { if (i % 2) F.piece(chain([[x - cos(a) * r * 0.7, y - sin(a) * r * 0.7, 0.8], [x + cos(a) * r * 0.7, y + sin(a) * r * 0.7, 0.8]]), M, { cast: 0 }); }); L.forEach(([x, y, a], i) => { if (!(i % 2)) { F.piece(ell([x, y], r, r * 0.8, a), M, { cast: 0, bev: 1.4 }); F.dot(x - 0.5, y - 0.5, 'outline'); } });
}
// A sagging curve between two points.
export const sag = (a, b, d, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 4 * d * t * (1 - t)]; });
// A lit candle standing at (x, y), h tall. o.r width, o.f flicker, o.M flame.
export function candle(F, x, y, h, o = {}) {
  const r = o.r || 1.4; F.piece(poly([[x - r, y], [x - r, y - h], [x + r, y - h + 0.6], [x + r, y]]), o.wax || C.wax); F.dot(x + r * 0.4, y - h + 2, 'bone2');
  if (o.lit !== false) { F.piece(poly([[x - 1.3 * (o.fk || 1), y - h - 1.4], [x + (o.f || 0) * 0.8, y - h - 5.6 * (o.fk || 1)], [x + 1.4 * (o.fk || 1), y - h - 1.4], [x, y - h - 0.2]], {}), o.M || C.ember, { cast: 0 }); }
}
// The chest: a rounded trapezoid from the shoulders to the waist.
export const torso = (F, bx, sh, cx, wa, w, w2, M, o = {}) => F.piece(poly([[bx - w, sh + 0.6], [bx - w * 0.45, sh - 3], [bx + w * 0.5, sh - 3], [bx + w, sh + 0.6], [bx + w * 0.86, sh + (wa - sh) * 0.5], [cx + w2, wa], [cx - w2, wa], [bx - w * 0.86, sh + (wa - sh) * 0.5]], { smooth: true }), M, { bev: 5, ...o });
export const hood = (F, hx, hy, M, o = {}) => { const k = o.k || 1, p = (x, y, s) => [hx + x * k, hy + y * k, s]; const id = F.piece(poly([p(-7.4, 7), p(-8.4, -1), p(-6, -7.4), ...(o.point ? [p(-9 - (o.sw || 0), -12, 1), p(-1, -10.4)] : [p(-1.6, -9.6)]), p(4.6, -8), p(7.4, -2.4), p(6, 6), p(3, 9), p(-3, 9.6)], { smooth: true }), M, { bev: 5 * k }); F.fold([p(-5, -6), p(-6, 0), p(-4, 6)], 1, id); if (o.rim) F.piece(poly([p(-3.6, 4), p(-4.6, -3.4), p(0.4, -8), p(6, -6), p(7.4, 0), p(5, 7), p(0.6, 8)], { smooth: true }), o.rim); F.piece(poly([p(-2.6, 3.4), p(-3.4, -3), p(1, -6.6), p(5.6, -4.8), p(6.4, 0.4), p(4.2, 6), p(0.6, 6.6)], { smooth: true }), o.dark || C.inkD, { line: o.rim ? 'outline' : undefined }); return id; };
// A frame with its walk or stance worked out. atk: -1 walks, 0 and 1 the wind-up (1 a touch lower), 2 the strike.
export const stage = (W, H, GY, CX) => (t, atk, amp, lift, sp, legs, body, ln = 1) => {
  const F = new Fig(W, H), G = gait(t, atk < 0 ? -1 : atk === 2 ? 1 : 0, amp, lift, sp), y = G.B + (atk === 1 ? 1 : 0), X = (G.lean + (atk === 1 ? -0.6 : 0)) * ln;
  return { F, G, y, X, s: G.s, cx: CX, gy: GY, hip: GY - legs + y, sh: GY - legs - body + y, bx: CX + X * 0.9, w: atk === 0 || atk === 1, k: atk === 2, m: atk < 0 };
};
// A wound that opens on the dark, with something looking out of it. w, h: its half size; o.shape, o.eye, o.glow: see
// eyes() in faces.mjs.
export function mouth(F, x, y, w, h, a = 0, o = {}) {
  F.piece(ell([x, y], w + 1.6, h + 1.4, a), o.lip || C.goreD, { bev: 1.8 }); const id = F.piece(ell([x, y], w, h, a), mat('ink', 1, 1, 0, 0, 0), { flat: true, line: false });
  eyes(F, x, y, { eye: o.eye || 'gold0', glow: o.glow || 'ember2', shape: o.shape || (w > 8 ? 'scatter' : w > 5 ? 'slash' : 'far'), big: w > 11, on: id, flare: o.flare });
  return id;
}
// A bare foot with toes, a big shackle, a row of rivets, a long bone with knuckled ends.
export const shackle = (F, a, b, r, M = C.iron, s = 0) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]) + PI / 2, c = cos(u), q = sin(u); return F.piece(chain([[a[0] - c * r, a[1] - q * r, 1.9], [a[0] + c * r, a[1] + q * r, 1.9]]), M, { shift: s }); };
export const boneL = (F, a, b, r, M = C.bone, o = {}) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-sin(u) * r * 0.8, cos(u) * r * 0.8], k = r * 1.25; return F.piece(join(chain([[...a, r * 0.8], [...lerp(a, b, 0.5), r * 0.66], [...b, r * 0.8]]), ...[a, b].flatMap((p) => [ell([p[0] + n[0], p[1] + n[1]], k * 0.8), ell([p[0] - n[0], p[1] - n[1]], k * 0.8)])), M, o); };
