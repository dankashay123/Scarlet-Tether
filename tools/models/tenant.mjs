// Round 215: what lives in the Empty House (the hidden omen card `empty`; sheet `mon_guest`): a dust sheet laid over something
// much too tall, that walks. Two arms come out from under it and reach the floor. And the stands whose candles the Saint lights
// against it (sheet `house`: `stand`, dark, lit, and gone out for good).
import { Fig, chain, ell, poly, mat, pleats, C, arm, robe, stage, eyes } from './kit.mjs';
import { HALF, reactions, PV, blow } from './base.mjs';
const W = 220, H = 180, GY = 166, CX = 96, start = stage(W, H, GY, CX), VOID = mat('ink', 1, 1, 0, 0, 0);
const SHEET = mat('bone', 1, 2, 4, 6, 7), SHEETD = mat('bone', 4, 5, 6, 7, 8), HIDE = mat('ink', 1, 2, 3, 3, 3), HIDED = mat('slate', 6, 7, 8, 8, 8);
function tenant(t = 0, atk = -1) {
  const { F, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 5, 1, 5, 58, 46), sw = PV(w, k, 0, -8, s * 4), B = bx + (PV(w, k, 4, 9, 4)), S = sh + (PV(w, k, 2, 9, 2));
  // the far arm: thin, bent at the wrong height, its knuckles on the floor
  arm(F, [B + 7, S + 10], PV(w, k, [B + 26, S - 16], [B + 58, S + 22], [B + 24 + s * 3, S + 58]), { sleeve: HIDED, fore: HIDED, r: [3.4, 2.8, 1.8], len: [32, 34], shift: 1, side: 1, hand: HIDED, kind: 'claw', hk: 1.5 });
  // feet: none to be seen; the hem drags, wet and grey at the bottom
  robe(F, cx - 2, hip - 10, gy, 12, 23, SHEETD, { sway: -sw * 1.2, n: 8, belly: 0.2, jag: 5 });
  robe(F, cx, S + 16, gy - 5, 14, 20, SHEET, { sway: -sw, n: 7, belly: 0.25, jag: 7, tex: pleats(cx, S + 16, gy - 5, 14, 20, 6) });
  // the top of the sheet: over a head that leans, over one shoulder higher than the other
  const hx = B + 6 + (PV(w, k, 0, 6, 0)), hy = S - 12 + (PV(w, k, -4, 0, 0)), top = F.piece(poly([[cx - 17, S + 31], [B - 17, S + 14], [B - 14, S + 3], [hx - 10, hy + 6], [hx - 10, hy - 6], [hx - 4, hy - 14], [hx + 5, hy - 13], [hx + 11, hy - 5], [hx + 11, hy + 6], [B + 15, S + 5], [B + 17, S + 17], [cx + 18, S + 34], [cx + 9, S + 29], [cx + 2, S + 37], [cx - 6, S + 29]], { smooth: true }), SHEET, { bev: 7 });
  for (const f of [[[hx - 7, hy - 5], [B - 10, S + 8], [cx - 12, S + 27]], [[hx + 1, hy + 14], [B + 1, S + 14], [cx + 1, S + 32]], [[hx + 9, hy + 6], [B + 11, S + 12], [cx + 12, S + 28]]]) F.fold(f, 1, top);
  // where the sheet is worn through there is nothing behind it
  const v = F.piece(poly([[hx - 1, hy - 7], [hx + 6, hy - 7], [hx + 9, hy + 1], [hx + 7, hy + 11], [hx + 3, hy + 19], [hx - 1, hy + 10], [hx - 3, hy + 1]], { smooth: true }), VOID, { cast: 0 }); eyes(F, hx + 3, hy + 2, { shape: 'seam', eye: 'holy1', glow: 'holy3', on: v, flare: k });
  for (const [x, y, r] of [[-9, 24, 2.4], [8, 40, 3], [-4, 53, 2]]) F.piece(ell([cx + x - sw * 0.3, S + y], r, r * 1.6), VOID, { cast: 0 });
  // the near arm, out through a tear at the shoulder
  arm(F, [B - 11, S + 12], PV(w, k, [B - 20, S - 24], [B + 52, S + 34], [B - 6 - s * 3, S + 74]), { sleeve: HIDE, fore: HIDE, r: [3.8, 3, 2], len: PV(w, k, [34, 36], [36, 38], [34, 36]), side: PV(w, k, 1, -1, -1), hand: HIDE, kind: 'claw', hk: 1.8 });
  F.piece(poly([[B - 17, S + 5], [B - 7, S + 4], [B - 4, S + 13], [B - 8, S + 20], [B - 12, S + 14], [B - 17, S + 19], [B - 19, S + 12]], { smooth: true }), SHEET, { bev: 3 });
  return F.frame(cx, gy);
}
function stand(i) {
  const F = new Fig(48, 76), x = 24, g = 70, lit = i === 1;
  for (const q of [-1, 1]) F.piece(chain([[x, g - 14, 2], [x + q * 7, g - 8, 1.8], [x + q * 12, g - 1, 2.2]]), C.ironD); F.piece(chain([[x, g - 14, 2], [x + 1, g + 1, 2.2]]), C.iron);
  F.piece(chain([[x, g - 13, 1.8], [x, g - 34, 1.6]]), C.iron); F.piece(ell([x, g - 24], 3.4, 2.4), C.goldD); F.piece(ell([x, g - 35], 9, 3), C.iron); F.piece(ell([x, g - 36.4], 7.4, 2), C.ironD, { cast: 0 });
  const h = i === 2 ? 5 : 17, wax = mat('bone', lit ? 0 : 2, lit ? 1 : 3, lit ? 2 : 4, 5, 6); F.piece(poly([[x - 4.6, g - 36], [x - 4.2, g - 36 - h], [x - 1, g - 38 - h], [x + 3, g - 37 - h], [x + 4.4, g - 35 - h], [x + 4.8, g - 36]]), wax, { bev: 3 });
  for (const [dx, l] of [[-4, 7], [2, 11], [4.4, 5]]) F.piece(chain([[x + dx, g - 34 - Math.min(h, 10), 1.3], [x + dx, g - 34 - Math.min(h, 10) + l, 1.6]]), wax, { cast: 0 }); F.line([[x, g - 38 - h], [x, g - 41 - h]], lit ? 'ember2' : 'ink2');
  return F.frame(x, g);
}
// Round 216: what else stands in the house under dust sheets: furniture (`cover`: a chair, a tall mirror, a cradle), and what is as
// tall as a person (`stood`: standing, its head turned, its arms lifted under the cloth, drawn up to its full height, a heap).
// A sheet hung over something: a smooth outline down to a ragged hem on the floor, creased by folds and hanging in pleats.
function drape(F, L, R, g, m, o = {}) {
  const n = o.n || 6, x0 = L[L.length - 1][0], x1 = R[R.length - 1][0], bot = [], cx = (x0 + x1) / 2; for (let i = 0; i <= n; i++) { const u = i / n, d = i % 2; bot.push([x1 + (x0 - x1) * u + (d ? 0 : u < 0.5 ? 1.5 : -1.5), g + (d ? -3.4 - (i % 4 === 1 ? 1.6 : 0) : i === 0 || i === n ? -1.5 : 0.8)]); }
  const p = F.piece(poly([...L.slice().reverse(), ...R, ...bot], { smooth: 3 }), m, { bev: 3, tex: pleats(cx + (o.off || 0), o.y0 ?? g - 40, g, o.w0 || 12, (x1 - x0) / 2, o.pl || 6, o.ph ?? 0.1) }); for (const f of o.folds || []) F.fold(f, 1, p); return p;
}
function cover(i) {
  const F = new Fig(72, 96), x = 36, g = 88;
  if (i === 0) { drape(F, [[x - 8, g - 50], [x - 13, g - 44], [x - 14, g - 22], [x - 18, g - 1]], [[x, g - 50], [x + 3, g - 43], [x + 4, g - 27], [x + 13, g - 24], [x + 16, g - 18], [x + 19, g - 1]], g, SHEET, { y0: g - 24, w0: 13, ph: 0.3, folds: [[[x - 9, g - 46], [x - 10, g - 34], [x - 7, g - 24]], [[x + 2, g - 42], [x - 3, g - 33], [x + 1, g - 26]], [[x + 3, g - 26], [x + 9, g - 21], [x + 14, g - 20]]] }); }
  if (i === 1) { drape(F, [[x - 2, g - 80], [x - 8, g - 76], [x - 12, g - 66], [x - 12, g - 40], [x - 16, g - 1]], [[x + 2, g - 80], [x + 8, g - 76], [x + 12, g - 66], [x + 12, g - 40], [x + 17, g - 1]], g, SHEET, { y0: g - 62, w0: 11, folds: [[[x - 9, g - 72], [x - 2, g - 64], [x + 7, g - 71]], [[x - 10, g - 62], [x - 1, g - 52], [x + 9, g - 60]], [[x - 11, g - 50], [x - 4, g - 44]]] }); F.line([[x - 5, g - 56], [x - 4, g - 48], [x - 5, g - 43]], 'ink5'); }
  if (i === 2) { for (const q of [-1, 1]) F.piece(chain([[x + q * 17, g - 3, 1.7], [x + q * 9, g, 1.9], [x, g + 0.8, 1.9]]), C.woodD); drape(F, [[x - 12, g - 41], [x - 18, g - 34], [x - 18, g - 18], [x - 21, g - 5]], [[x - 7, g - 38], [x - 3, g - 26], [x + 12, g - 25], [x + 18, g - 20], [x + 21, g - 5]], g - 4, SHEET, { y0: g - 24, w0: 17, pl: 8, folds: [[[x - 14, g - 37], [x - 13, g - 27], [x - 5, g - 23]], [[x - 4, g - 25], [x + 5, g - 21], [x + 15, g - 21]]] }); }
  return F.frame(x, g);
}
function stood(i) {
  const F = new Fig(110, 150), x = 50, g = 140;
  if (i === 4) { F.piece(poly([[x - 28, g], [x - 24, g - 5], [x - 17, g - 7], [x - 9, g - 5], [x + 2, g - 6], [x + 14, g - 4], [x + 22, g - 6], [x + 29, g - 1], [x + 20, g + 2], [x + 6, g], [x - 8, g + 3], [x - 20, g + 1]], { smooth: 4 }), SHEETD, { bev: 3 }); const p = F.piece(poly([[x - 20, g - 3], [x - 15, g - 10], [x - 6, g - 13], [x + 1, g - 9], [x + 8, g - 14], [x + 17, g - 8], [x + 20, g - 3], [x + 8, g - 1], [x - 6, g - 2]], { smooth: 4 }), SHEET, { bev: 3 }); for (const f of [[[x - 14, g - 8], [x - 5, g - 9], [x - 1, g - 3]], [[x + 1, g - 8], [x + 5, g - 5], [x + 13, g - 4]], [[x + 8, g - 12], [x + 10, g - 8], [x + 16, g - 6]], [[x - 9, g - 11], [x - 12, g - 5]]]) F.fold(f, 1, p); return F.frame(x, g); }
  const up = i === 3 ? 34 : 0, h = 61 + up, top = g - h, turn = i === 0 ? -1 : i === 3 ? 7 : 4, hx = x + turn, w = i === 3 ? 13 : 11.5, sl = i === 3 ? 7 : 0;
  const hand = (X, Y, m) => { const p = F.piece(poly([[x + 1, top + 16], [x + 14, top + 13], [X - 5, Y - 2], [X, Y - 2.5], [X + 2.5, Y + 1], [X + 1.5, Y + 9], [X - 1.5, Y + 13, 1], [X - 5, Y + 8], [X - 9, Y + 17, 1], [X - 13, Y + 10], [X - 18, Y + 24, 1], [x + 9, Y + 20], [x + 5, Y + 34, 1], [x, Y + 22]], { smooth: 3 }), m, { bev: 3, tex: pleats(x + 18, top + 16, top + 50, 18, 18, 7) }); F.fold([[X - 2, Y + 1], [x + 16, top + 19], [x + 4, top + 22]], 1, p); };
  if (i === 2) hand(x + 31, top + 9, SHEETD);
  drape(F, [[hx, top - 1], [hx - 5, top + 0.6], [hx - 7.6, top + 5], [hx - 8, top + 11], [x - w + 1, top + 18 + sl], [x - w - 1, top + 28 + sl], [x - w - 2, g - h * 0.4], [x - w - 6, g - 1]], [[hx + 5, top + 0.8], [hx + 7.6, top + 5], [hx + 7.5, top + 11], [x + w - 1, top + 17], [x + w + 1, top + 27], [x + w + 1, g - h * 0.4], [x + w + 6, g - 1]], g, SHEET, { y0: top + 24, w0: w - 1, pl: 7, ph: i * 0.2, off: turn * 0.4, folds: [[[hx - 6, top + 12], [x - w + 5, top + 21 + sl], [x - w + 3, top + 34]], [[hx, top + 14], [x - 1, top + 24], [x + 1, top + 38]], [[hx + 6, top + 12], [x + w - 4, top + 20], [x + w - 4, top + 32]], [[hx - 5, top + 5], [hx - 1, top + 10], [hx + 5, top + 7]]] });
  if (i === 2) hand(x + 36, top + 17, SHEET);
  return F.frame(x, g);
}
const r = reactions(() => tenant(0), 0.8);
export default { mon_guest: { tenant_walk: () => HALF.map((t) => tenant(t)), tenant_attack: () => blow(tenant), tenant_hit: r.hit, tenant_die: r.die }, house: { stand: () => [0, 1, 2].map(stand), cover: () => [0, 1, 2].map(cover), stood: () => [0, 1, 2, 3, 4].map(stood) } };

