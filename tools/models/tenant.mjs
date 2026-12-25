// Round 215: what lives in the Empty House (the hidden omen card `empty`; sheet `mon_guest`): a dust sheet laid over something
// much too tall, that walks. Two arms come out from under it and reach the floor. And the stands whose candles the Saint lights
// against it (sheet `house`: `stand`, dark, lit, and gone out for good).
import { Fig, chain, ell, poly, mat, pleats, C, arm, robe, stage, eyes } from './kit.mjs';
import { HALF, reactions } from './base.mjs';
const W = 220, H = 180, GY = 166, CX = 96, start = stage(W, H, GY, CX), VOID = mat('ink', 1, 1, 0, 0, 0);
const SHEET = mat('bone', 1, 2, 4, 6, 7), SHEETD = mat('bone', 4, 5, 6, 7, 8), HIDE = mat('ink', 1, 2, 3, 3, 3), HIDED = mat('slate', 6, 7, 8, 8, 8);
function tenant(t = 0, atk = -1) {
  const { F, s, cx, gy, hip, sh, bx, w, k, m } = start(t, atk, 5, 1, 5, 58, 46), sw = m ? s * 4 : k ? -8 : 0, B = bx + (k ? 9 : 4), S = sh + (k ? 9 : 2);
  // the far arm: thin, bent at the wrong height, its knuckles on the floor
  arm(F, [B + 7, S + 10], w ? [B + 26, S - 16] : k ? [B + 58, S + 22] : [B + 24 + s * 3, S + 58], { sleeve: HIDED, fore: HIDED, r: [3.4, 2.8, 1.8], len: [32, 34], shift: 1, side: 1, hand: HIDED, kind: 'claw', hk: 1.5 });
  // feet: none to be seen; the hem drags, wet and grey at the bottom
  robe(F, cx - 2, hip - 10, gy, 12, 23, SHEETD, { sway: -sw * 1.2, n: 8, belly: 0.2, jag: 5 });
  robe(F, cx, S + 16, gy - 5, 14, 20, SHEET, { sway: -sw, n: 7, belly: 0.25, jag: 7, tex: pleats(cx, S + 16, gy - 5, 14, 20, 6) });
  // the top of the sheet: over a head that leans, over one shoulder higher than the other
  const hx = B + 6 + (k ? 6 : 0), hy = S - 12 + (w ? -4 : 0), top = F.piece(poly([[cx - 17, S + 31], [B - 17, S + 14], [B - 14, S + 3], [hx - 10, hy + 6], [hx - 10, hy - 6], [hx - 4, hy - 14], [hx + 5, hy - 13], [hx + 11, hy - 5], [hx + 11, hy + 6], [B + 15, S + 5], [B + 17, S + 17], [cx + 18, S + 34], [cx + 9, S + 29], [cx + 2, S + 37], [cx - 6, S + 29]], { smooth: true }), SHEET, { bev: 7 });
  for (const f of [[[hx - 7, hy - 5], [B - 10, S + 8], [cx - 12, S + 27]], [[hx + 1, hy + 14], [B + 1, S + 14], [cx + 1, S + 32]], [[hx + 9, hy + 6], [B + 11, S + 12], [cx + 12, S + 28]]]) F.fold(f, 1, top);
  // where the sheet is worn through there is nothing behind it
  const v = F.piece(poly([[hx - 1, hy - 7], [hx + 6, hy - 7], [hx + 9, hy + 1], [hx + 7, hy + 11], [hx + 3, hy + 19], [hx - 1, hy + 10], [hx - 3, hy + 1]], { smooth: true }), VOID, { cast: 0 }); eyes(F, hx + 3, hy + 2, { shape: 'seam', eye: 'holy1', glow: 'holy3', on: v, flare: k });
  for (const [x, y, r] of [[-9, 24, 2.4], [8, 40, 3], [-4, 53, 2]]) F.piece(ell([cx + x - sw * 0.3, S + y], r, r * 1.6), VOID, { cast: 0 });
  // the near arm, out through a tear at the shoulder
  arm(F, [B - 11, S + 12], w ? [B - 20, S - 24] : k ? [B + 52, S + 34] : [B - 6 - s * 3, S + 74], { sleeve: HIDE, fore: HIDE, r: [3.8, 3, 2], len: k ? [36, 38] : [34, 36], side: w ? 1 : -1, hand: HIDE, kind: 'claw', hk: 1.8 });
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
const r = reactions(() => tenant(0), 0.8);
export default { mon_guest: { tenant_walk: () => HALF.map((t) => tenant(t)), tenant_attack: () => [tenant(0, 0), tenant(0, 1), tenant(0, 2)], tenant_hit: r.hit, tenant_die: r.die }, house: { stand: () => [0, 1, 2].map(stand) } };

