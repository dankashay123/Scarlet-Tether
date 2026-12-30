// The common monsters. Round 193: every one is drawn in separate inked pieces (tools/ink.mjs, kit.mjs): limbs, straps,
// boots, claws and faces each with their own outline and hard tones. Everything faces right; frames carry ax/ay at the
// ground contact point. t runs 0 to 4 over a walk; atk 0 is the wind-up, 1 the strike.
import { Fig, chain, ell, poly, rect, join, rotS, mat, bands, pleats, links, C, leg, arm, hand, robe, cape, belt, joint, gait, wing, halo, skullAt, face, eyes, sin, cos, PI, lerp, hyp } from './kit.mjs';
import { bobAt, HALF, reactions, rear, posedFrame, PV, blow } from './base.mjs';

// ================================================================ risen ===
// A corpse dug out of its shroud: bare ribs, a hanging jaw, one arm reaching and one dragging.
function risen(t = 0, atk = -1) {
  const F = new Fig(64, 66), cx = 28, gy = 60, G = gait(t, atk, 4.5), y = G.B, X = G.lean, s = G.s;
  const LN = mat('bone', 0, 1, 3, 5), LND = mat('bone', 2, 4, 5, 7); // round 271: paler linen: green and brown was lost on grass and earth
  const hip = 42 + y, sh = 27 + y, bx = cx + X * 0.6;
  // Round 244: it still drags its grave along: the shroud torn open behind it, and a board of the coffin roped to its back, the nails bent in it
  cape(F, [bx - 2.6, sh + 0.6], 24, 4.6, t, LND, { q: PV(atk === 0, atk === 1, 0.2, 0.7, 0.4), rag: 4, floor: gy - 1.6 });
  { const a = [bx - 7.6 - s * 0.3, sh + 14], b = [bx - 5.4 - s * 0.3, sh - 13], n = [0.996, 0.08], q = (p, u, v) => [p[0] + n[0] * u, p[1] + n[1] * u + v], w = 4.4;
    const P = F.piece(poly([q(a, -w, 0), q(b, -w, 3.4), q(b, -w * 0.4, 0.4), q(b, 0, 2.6), q(b, w * 0.5, -1.6), q(b, w, 1.4), q(a, w, 0)]), C.wood, { bev: 1.6 }); for (const u of [-1.6, 1.5]) F.line([q(a, u, 0), q(b, u, 4)], 'wood5', P); F.line([q(b, -w + 1, 6), q(b, -w + 1, 14)], 'wood1', P);
    for (const [u, v] of [[-2.8, 7], [2.8, 6]]) { F.dot(...q(b, u, v), 'iron1'); F.dot(...q(b, u, v + 1), 'wood6'); } F.piece(chain([[...q(b, w * 0.5, 0), 0.6], [...q(b, w * 0.7, -4), 0.5], [...q(b, w * 1.3, -5), 0.4]]), C.iron, { cast: 0 }); }
  // far arm: reaching ahead
  const fh = PV(atk === 0, atk === 1, [bx + 8, sh - 13], [bx + 20, sh + 5], [bx + 16.5, sh + 3 + s]);
  arm(F, [bx + 5.5, sh + 1], fh, { sleeve: C.rot, fore: LN, wrap: true, r: [2.4, 2, 1.6], hand: C.rot, kind: 'claw', nail: 'bone1', shift: 1, side: atk === 0 ? 1 : 1 });
  // legs: the far one bare, the near one still wound in linen
  leg(F, [cx + 2.6, hip], [cx + 2.2 + G.f.x, gy - 2.4 - G.f.up], { thigh: C.rot, shin: C.rot, r: [2.7, 2.2, 1.7], shift: 1, toe: 4.4 });
  leg(F, [cx - 2.4, hip], [cx - 2 + G.b.x, gy - 2.4 - G.b.up], { thigh: C.rot, shin: LN, wrap: true, foot: C.rot, r: [2.8, 2.3, 1.8], toe: 4.4 });
  // torso: a sunken chest with the ribs showing
  const T = F.piece(poly([[bx - 6.5, sh], [bx - 3, sh - 3], [bx + 4, sh - 2.6], [bx + 7, sh + 1], [bx + 6, sh + 8], [cx + 3.6, hip - 1], [cx - 4, hip - 1], [bx - 5.4, sh + 7]], { smooth: true }), C.rot, { bev: 4 });
  F.piece(poly([[bx + 0.2, sh + 1.2], [bx + 5, sh + 0.6], [bx + 5.6, sh + 5], [bx + 4, sh + 10.4], [bx + 1.2, sh + 9.4]], { smooth: true }), C.inkD, { on: T, cast: 0, line: 'rot4' }); // the chest has fallen in: bare ribs over the dark
  for (let i = 0; i < 4; i++) { const yy = sh + 2.2 + i * 2.3; F.line([[bx + 0.6, yy + 0.6], [bx + 2.8, yy], [bx + 5 - i * 0.35, yy + 0.4]], i % 2 ? 'bone2' : 'bone1', T); }
  F.line([[bx + 0.4, sh + 1], [bx + 0.2, hip - 3]], 'rot3h', T);
  // the shroud: a sash over one shoulder and a torn wrap round the hips
  const sash = F.piece(poly([[bx - 7, sh - 0.6], [bx - 3.6, sh - 3.4], [bx + 3.6, hip - 6], [cx + 5, hip - 1.6], [cx - 0.6, hip - 1.6], [bx - 5, sh + 6]]), LN, { tex: bands(3.1, -0.9, 1) });
  robe(F, cx, hip - 3, hip + 8.4, 5, 7.6, LN, { jag: 3, n: 6, sway: -s * 1.4 - X * 0.3, bow: 0.4 });
  F.piece(chain([[cx - 5.2, hip - 2.4, 1.3], [cx + 5.2, hip - 2.6, 1.3]]), C.rope); F.piece(ell([cx + 2.6, hip - 2], 1.7, 1.5), C.rope); F.piece(chain([[cx + 2.6, hip, 0.8], [cx + 3 - s, hip + 6, 0.8]]), C.rope);
  F.piece(chain([[bx - 6.6, sh + 8.6, 0.9], [bx - 1, sh + 11, 0.9], [bx + 5.6, sh + 8.4, 0.9]]), C.rope); // the rope that holds the board
  // head: thrust forward, skin pulled back from the teeth, a few strands of hair
  const hx = bx + 6.5 + (PV(atk === 0, atk === 1, -2, 2, 0)), hy = sh - 8 + (PV(atk === 0, atk === 1, 0, 2, 0));
  F.piece(chain([[bx + 2, sh - 1, 2.6], [hx - 1, hy + 4, 2.3]]), C.rot, { shift: 1 }); F.piece(chain([[bx + 0.6, sh - 1.4, 1.3], [bx + 3.4, sh + 0.2, 1.3], [bx + 6, sh - 1.6, 1.1]]), LN);
  face(F, 'ghoulS', hx - 5, hy - 7, C.rot, { eye: 'gold0', shape: 'odd', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  F.line([[hx - 4, hy - 4], [hx - 7, hy - 1], [hx - 7.6, hy + 3 + s * 0.6]], 'outline', null); F.line([[hx - 2.6, hy - 6], [hx - 6.4, hy - 5], [hx - 8.6, hy + s]], 'outline', null); F.line([[hx + 1, hy - 6.4], [hx - 1, hy - 8.4], [hx - 4, hy - 8]], 'outline', null);
  // near arm: hangs, claws open; raised to strike
  const nh = PV(atk === 0, atk === 1, [bx - 9, sh - 12], [bx + 15, sh + 10], [bx - 10 - s * 1.6, sh + 17]);
  arm(F, [bx - 4.0, sh + 1.8], nh, { sleeve: C.rot, fore: C.rot, r: [2.8, 2.2, 1.8], hand: C.rot, kind: 'claw', nail: 'bone1', side: PV(atk === 0, atk === 1, -1, 1, 1), mid: (e, w) => { const m = lerp(e, w, 0.62), h = [m[0] - 1.4 - s * 0.6, m[1] + 7.4]; links(F, [[m[0] - 1, m[1] + 1.6], [m[0] - 2 - s * 0.3, m[1] + 4.6], h], C.ironD, 1.2); F.piece(chain([[...lerp(e, w, 0.46), 2.3], [...lerp(e, w, 0.78), 2.2]]), C.iron); } });
  return F.frame(cx, gy);
}

// ============================================================== acolyte ===
// A skeleton in a dead priest's vestments: a skull under a tall hood, a stole, a staff with a caged green flame.
function acolyte(t = 0, atk = -1) {
  const F = new Fig(66, 76), cx = 30, gy = 70, G = gait(t, atk, 3.4, 1.8, 3.5), y = G.B, X = G.lean, s = G.s, bx = cx + X * 0.7, sh = 37 + y, wa = 48 + y;
  cape(F, [bx - 3, sh], 28, 6, t, C.slateD, { q: PV(atk === 0, atk === 1, 0.35, 0.7, 0.35), hem: C.bronze });
  // far arm bare bone, holding the staff out
  const fh = PV(atk === 0, atk === 1, [bx + 10, sh - 8], [bx + 17, sh + 1], [bx + 12.5, sh + 9 + s * 0.6]), tl = PV(atk === 0, atk === 1, -0.15, 0.55, 0.05 * s);
  const st = (d) => [fh[0] + sin(tl) * d, fh[1] - cos(tl) * d];
  F.piece(chain([[...st(-19), 1], [...st(17), 1.1]]), C.wood, { tex: bands(5, 0, 1) });
  for (const d of [-6, 6, 12]) F.piece(chain([[st(d)[0] - 1, st(d)[1], 1], [st(d)[0] + 1, st(d)[1], 1]]), C.bronze, { cast: 0 });
  { const c = st(22); F.piece(ell(c, 3.2, 3.6), C.flame); for (const k of [-1, 1]) F.piece(chain([[...st(16), 0.8], [c[0] + k * 4.6, c[1] + 1, 0.8], [c[0] + k * 3.4, c[1] - 5, 0.55]]), C.bone, { cast: 0 }); F.dot(c[0] - 0.5, c[1] - 6 + s, 'flame1'); F.dot(c[0] + 0.6, c[1] - 8 - s, 'flame2'); }
  // robe, then the near boot-tips
  for (const [d, sf] of [[G.f, 1], [G.b, 0]]) F.piece(poly([[cx + d.x - 2.4, gy - 3.4 - d.up], [cx + d.x + 2.4, gy - 3 - d.up], [cx + d.x + 5, gy - 0.6 - d.up], [cx + d.x + 4.6, gy - d.up], [cx + d.x - 2.6, gy - d.up]]), C.bone, { shift: sf });
  robe(F, cx, wa - 2, gy - 2.4, 5.6, 10.4, C.slate, { n: 6, trim: C.bronze, sway: -s * 1.1 - X * 0.5, ph: 0.15 });
  // chest: open robe over a ribcage
  const V = F.piece(poly([[bx - 7, sh + 1], [bx - 3, sh - 2.4], [bx + 4, sh - 2.4], [bx + 7.4, sh + 1.4], [bx + 6.4, sh + 7], [cx + 5.4, wa], [cx - 5.4, wa], [bx - 6, sh + 7]], { smooth: true }), C.slate);
  F.piece(poly([[bx - 0.6, sh - 1.6], [bx + 5, sh - 1.6], [bx + 3.8, wa - 2.6], [bx + 1.8, wa - 2]]), C.inkD, { on: V });
  for (let i = 0; i < 4; i++) F.line([[bx + 0.6 + i * 0.3, sh + 0.8 + i * 2], [bx + 3.9 - i * 0.2, sh + 0.8 + i * 2]], i % 2 ? 'bone1h' : 'bone1');
  F.line([[bx + 2.4, sh - 1], [bx + 2.4, wa - 3]], 'bone2');
  // stole: two long violet bands with gold ends
  for (const [dx, l] of [[-3.4, 15], [4.6, 12.6]]) { const id = F.piece(poly([[bx + dx - 1.7, sh - 1.6], [bx + dx + 1.7, sh - 1.6], [cx + dx * 1.15 + 2 - s * 0.7, sh + 11 + l * 0.6], [cx + dx * 1.15 + 2 - s, wa + l], [cx + dx * 1.15 - 2.2 - s, wa + l], [cx + dx * 1.15 - 1.8 - s * 0.6, sh + 11 + l * 0.6]]), C.violet); F.line([[cx + dx * 1.15 - 2.4 - s, wa + l - 1.6], [cx + dx * 1.15 + 2.2 - s, wa + l - 1.6]], 'gold1', id); F.line([[cx + dx * 1.15 - 0.4 - s, wa + l - 7], [cx + dx * 1.15 - 0.4 - s, wa + l - 4]], 'gold1', id); F.line([[cx + dx * 1.15 - 1.4 - s, wa + l - 6], [cx + dx * 1.15 + 0.8 - s, wa + l - 6]], 'gold1', id); }
  F.piece(chain([[cx - 5.6, wa - 0.6, 1.4], [cx + 5.6, wa - 0.6, 1.4]]), C.rope, { tex: (x) => (Math.floor(x) % 3 === 0 ? 1 : 0) });
  // hood behind, skull, hood rim
  const hx = bx + 1.6, hy = sh - 11;
  F.piece(poly([[hx - 8, hy + 7], [hx - 8.4, hy - 2], [hx - 6, hy - 9], [hx - 9, hy - 13, 1], [hx - 1, hy - 11.4], [hx + 5.6, hy - 8.4], [hx + 7.4, hy - 2], [hx + 5, hy + 8], [hx - 3, hy + 10.4]], { smooth: true }), C.slate, { bev: 5 });
  F.piece(poly([[hx - 3.8, hy + 3], [hx - 4.8, hy - 4], [hx + 0.6, hy - 8.6], [hx + 6.6, hy - 6], [hx + 7.4, hy + 1], [hx + 4.6, hy + 7]], { smooth: true }), C.inkD);
  face(F, 'skullS', hx - 4, hy - 8, C.bone, { eye: 'flame0', glow: 'flame2', shade: 5, shape: 'tri', open: atk >= 0 ? 1 : 0 });
  // near arm in a wide sleeve, a bone hand curled at the belt; thrown back to cast
  const nh = PV(atk === 0, atk === 1, [bx - 13, sh - 3], [bx - 11, sh + 8], [bx - 9 - s, sh + 12]);
  arm(F, [bx - 4.2, sh + 1.4], nh, { sleeve: C.slate, fore: C.bone, r: [3, 2.4, 1.1], bell: 4.4, trim: 'gold2', hand: C.bone, kind: 'open', side: atk < 0 ? 1 : 1 });
  F.piece(ell([bx + 5, sh + 0.6], 3, 2.6), C.slateD);
  return F.frame(cx, gy);
}

// ============================================================ flagellant ===
// The Scourger: stripped to the waist and whip-scarred, a pointed sack hood, wrapped fists, a scourge of three tails.
function flagellant(t = 0, atk = -1) {
  const F = new Fig(70, 70), cx = 30, gy = 64, G = gait(t, atk, 6, 3, 5), y = G.B, X = G.lean, s = G.s, bx = cx + X * 0.8, sh = 30 + y, hip = 44 + y;
  // the scourge, in the far hand
  const fh = PV(atk === 0, atk === 1, [bx + 4, sh - 14], [bx + 17, sh + 4], [bx + 12 + s * 1.5, sh + 10]), a = PV(atk === 0, atk === 1, -2.4, 0.15, 0.9);
  const whip = () => { const e = [fh[0] + cos(a) * 6, fh[1] + sin(a) * 6]; for (let k = -1; k <= 1; k++) { const m = [e[0] + cos(a + k * 0.35) * 6, e[1] + sin(a + k * 0.35) * 6 + (PV(atk === 0, atk === 1, 2, 0, 2))], q = [m[0] + cos(a + k * 0.5) * 5 + (PV(atk === 0, atk === 1, -s, 2, -s)), m[1] + (PV(atk === 0, atk === 1, 5, 1 + k * 2, 5))]; F.piece(chain([[...e, 0.55], [...m, 0.5], [...q, 0.5]]), C.goreD, { cast: 0 }); F.piece(ell(q, 1.1), C.iron, { cast: 0 }); } F.piece(chain([[fh[0] - cos(a) * 3, fh[1] - sin(a) * 3, 1], [...e, 1]]), C.wood); };
  arm(F, [bx + 6, sh + 1], fh, { sleeve: C.skin, fore: C.linen, wrap: true, r: [2.8, 2.4, 1.8], shift: 1, side: atk === 0 ? 1 : 1 }); whip(); hand(F, fh, C.linen, 'fist', a, { shift: 1 });
  leg(F, [cx + 2.8, hip], [cx + 2.4 + G.f.x, gy - 2.4 - G.f.up], { thigh: C.brown, shin: C.linen, wrap: true, foot: C.skin, r: [3.2, 2.5, 1.9], shift: 1 });
  leg(F, [cx - 2.6, hip], [cx - 2.2 + G.b.x, gy - 2.4 - G.b.up], { thigh: C.brown, shin: C.linen, wrap: true, foot: C.skin, r: [3.3, 2.6, 1.9] });
  // a lean, scarred torso
  const T = F.piece(poly([[bx - 7.6, sh], [bx - 3, sh - 3], [bx + 4, sh - 3], [bx + 7.8, sh + 0.6], [bx + 6.4, sh + 7], [cx + 4.4, hip], [cx - 4.6, hip], [bx - 6.2, sh + 7]], { smooth: true }), C.skin, { bev: 4.5 });
  F.line([[bx - 4.6, sh + 5.4], [bx - 1, sh + 6.4], [bx + 1.2, sh + 5]], 'skin3', T); F.line([[bx + 1.2, sh + 5], [bx + 4, sh + 6.2], [bx + 6, sh + 5]], 'skin3', T); F.line([[bx + 1.2, sh], [bx + 0.8, hip - 3]], 'skin2h', T);
  for (const yy of [8.4, 10.8]) { F.line([[bx - 2.6, sh + yy], [bx - 0.4, sh + yy]], 'skin2h', T); F.line([[bx + 2.2, sh + yy], [bx + 4, sh + yy]], 'skin2h', T); }
  for (const [x0, y0, x1, y1] of [[-6, 2, -1.6, 4], [-5, 8, -1, 10.6], [2.6, 1.4, 6, 3.4], [2, 9, 4.6, 7]]) { F.line([[bx + x0, sh + y0], [bx + x1, sh + y1]], 'blood1', T); F.line([[bx + x0 + 0.6, sh + y0 + 1], [bx + x1 - 0.8, sh + y1 + 1]], 'blood3', T); }
  // spiked cord and a torn kilt
  robe(F, cx, hip - 1.4, hip + 9, 5.2, 8.2, C.brown, { jag: 2.6, n: 6, sway: -s * 1.6, bow: 0.4 });
  F.piece(poly([[cx - 0.6, hip], [cx + 3.6, hip], [cx + 4 - s, hip + 11], [cx + 1.6 - s, hip + 12.4], [cx - 1 - s, hip + 10.8]]), C.linen, {});
  F.piece(chain([[cx - 5.4, hip - 0.6, 1.5], [cx + 5.4, hip - 0.6, 1.5]]), C.leather); for (const d of [-4, -1.4, 4.2]) F.dot(cx + d, hip - 1, 'iron0h'); F.piece(rect(cx + 0.2, hip - 2.2, 3, 3.2), C.iron); F.dot(cx + 1.2, hip - 1.2, 'outline');
  // iron collar and the hood: one eyehole, stitched, blood down the front
  const hx = bx + 1.8, hy = sh - 9.6;
  F.piece(chain([[bx + 0.4, sh - 2, 2.7], [hx, hy + 5, 2.7]]), C.skinD);
  const H = F.piece(poly([[hx - 6.8, hy + 6.6, 1], [hx - 7.4, hy - 1], [hx - 5.6, hy - 6.4], [hx - 8 - s * 0.6, hy - 13, 1], [hx + 0.4, hy - 9.4], [hx + 5.4, hy - 5.4], [hx + 7, hy], [hx + 6, hy + 5], [hx + 6.4, hy + 9, 1], [hx + 2, hy + 7.4], [hx - 1.6, hy + 9.4, 1], [hx - 4, hy + 7]], { smooth: true }), C.sack, { bev: 5 });
  F.fold([[hx - 6, hy - 9], [hx - 3.6, hy - 5], [hx - 4.4, hy + 2]], 1, H); F.fold([[hx - 1, hy - 7], [hx - 1.4, hy - 3]], 1, H);
  F.piece(ell([hx + 0, hy - 0.6], 3, 2.2, 0.4), C.inkD); F.piece(ell([hx + 5, hy - 0.8], 1.7, 2.1, -0.4), C.inkD); eyes(F, hx + 0.4 + 1.6, hy - 0.6, { eye: 'blood0', glow: 'blood1', shape: 'weep' });
  F.line([[hx + 2.4, hy + 3], [hx + 2.4, hy + 7]], 'blood2', H); F.line([[hx + 3.4, hy + 2.4], [hx + 3.4, hy + 5]], 'blood1', H); F.dot(hx + 1.4, hy + 3.6, 'blood2', H);
  F.line([[hx - 1.4, hy + 3], [hx + 5.4, hy + 2.4]], 'shroud4', H); for (const d of [-1, 1, 3, 5]) F.dot(hx + d, hy + 1.6, 'shroud4', H);
  F.piece(chain([[hx - 4.6, sh - 2.6, 1.2], [hx + 0.6, sh - 1.4, 1.3], [hx + 4.6, sh - 2.8, 1.2]]), C.iron); for (const d of [-3.4, 0.4, 3.8]) F.dot(hx + d, sh - 0.2, 'iron0');
  // near arm
  const nh = PV(atk === 0, atk === 1, [bx - 11, sh + 8], [bx - 13, sh + 6], [bx - 10.5 - s * 2.4, sh + 13]);
  arm(F, [bx - 4.6, sh + 1.6], nh, { sleeve: C.skin, fore: C.linen, wrap: true, r: [3.2, 2.5, 1.9], hand: C.skin, kind: 'fist', side: 1 });
  return F.frame(cx, gy);
}

const DEAD = mat('sand', 0, 1, 2, 4);
// ============================================================== crawler ===
// A sinner cut in half: it hauls itself along on long arms, spine showing through a torn cowl, its insides trailing.
function crawler(t = 0, atk = -1) {
  const F = new Fig(72, 46), gy = 40, X = PV(atk === 0, atk === 1, -4, 5, 0), up = PV(atk === 0, atk === 1, 7, 2, 0), s = PV(atk === 0, atk === 1, 0, 0, sin(t * PI / 2)), c = PV(atk === 0, atk === 1, 0, 0, cos(t * PI / 2));
  const ch = [38 + X, gy - 11 - up - Math.abs(s) * 1], hp = [20 + X * 0.4, gy - 5.5];
  // the far arm
  const p1 = (s + 1) / 2, p2 = 1 - p1, H = (p, far) => PV(atk === 0, atk === 1, [ch[0] + 7 + (far ? 4 : 0), ch[1] - 7 - (far ? 4 : 0)], [ch[0] + 16 + (far ? 3 : 0), gy - 7 - (far ? 4 : 0)], [ch[0] + 3 + p * 11, gy - 3.6 - Math.max(0, far ? -c : c) * 3]);
  arm(F, [ch[0] + 3, ch[1]], H(p1, true), { sleeve: DEAD, fore: C.linen, wrap: true, r: [2.4, 2, 1.7], hand: DEAD, kind: 'claw', ang: atk === 1 ? 0.2 : 0.5, shift: 1, side: PV(atk === 0, atk === 1, 1, -1, -1), len: [9, 9], nail: 'bone1' });
  // what trails behind: a torn end, bone and entrails
  for (const [dx, dy, r, k] of [[-12, 2, 1.5, 0], [-9, 3.4, 1.4, 1], [-14, 0, 1.2, 2]]) F.piece(chain([[hp[0] - 3, hp[1] + 1, 1.6], [hp[0] + dx * 0.55, hp[1] + dy * 0.5 + sin(t * PI / 2 + k) * 0.8, r], [hp[0] + dx, hp[1] + dy, r * 0.8]]), k === 1 ? C.gore : C.goreD);
  F.piece(chain([[hp[0] - 3, hp[1] - 1, 1.3], [hp[0] - 9, hp[1] - 1.4, 1.1]]), C.bone, { tex: bands(2, 9, 0) });
  // body: a long grey back with every knuckle of the spine
  const B = F.piece(poly([[hp[0] - 5, hp[1] - 2], [hp[0], hp[1] - 5.4], [ch[0] - 7, ch[1] - 3.6], [ch[0], ch[1] - 5.4], [ch[0] + 5, ch[1] - 2], [ch[0] + 4, ch[1] + 4], [ch[0] - 6, ch[1] + 6.6], [hp[0] + 1, hp[1] + 4], [hp[0] - 5, hp[1] + 3]], { smooth: true }), DEAD, { bev: 4 });
  for (let i = 0; i < 5; i++) { const p = lerp([hp[0], hp[1]], [ch[0] - 1, ch[1]], 0.3 + i * 0.16); F.line([[p[0], p[1] - 1], [p[0] + 1.4, p[1] + 2.4], [p[0] + 0.6, p[1] + 4.6]], 'sand3', B); }
  F.piece(poly([[hp[0] - 6, hp[1] - 2.6], [hp[0] - 0.6, hp[1] - 6], [hp[0] + 4, hp[1] - 5], [hp[0] + 3, hp[1] + 0.6], [hp[0] + 5, hp[1] + 3.4], [hp[0] + 0.6, hp[1] + 2], [hp[0] - 2, hp[1] + 5], [hp[0] - 5.6, hp[1] + 3]]), C.brownD);
  F.piece(chain([[hp[0] - 4.6, hp[1] - 3.4, 1.1], [hp[0] - 4.4, hp[1] + 3.6, 1.1]]), C.goreD);
  for (let i = 0; i < 5; i++) { const p = lerp([hp[0] + 3, hp[1] - 5.6], [ch[0] - 4, ch[1] - 5.2], i / 4); F.piece(ell([p[0], p[1] - 0.2], 1.3, 1.2), C.bone, { cast: 0 }); }
  // head in a torn cowl, mouth open
  const hx = ch[0] + 9 + (PV(atk === 0, atk === 1, 0, 2, 0)), hy = ch[1] - 6 + (PV(atk === 0, atk === 1, 0, 3, 0)) + s * 0.5;
  const K = F.piece(poly([[ch[0] - 7, ch[1] - 3], [hx - 9, hy - 3], [hx - 4, hy - 7], [hx + 2.6, hy - 6.6], [hx + 5, hy - 2.4], [hx + 1.6, hy + 4], [hx - 2, hy + 6.6], [ch[0] + 2, ch[1] + 4], [ch[0] - 1.6, ch[1] + 1.8], [ch[0] - 4.6, ch[1] + 3.4]], {}), C.brown, { bev: 4 });
  F.fold([[hx - 5, hy - 5], [hx - 7, hy], [ch[0] - 3, ch[1] + 1]], 1, K); F.fold([[hx - 2.6, hy - 5.6], [hx - 4, hy + 2]], 1, K);
  face(F, 'ghoulS', hx - 4, hy - 7, DEAD, { eye: 'flame0', glow: 'flame2', shade: 5, from: 1, shape: 'scatter', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  arm(F, [ch[0] - 3, ch[1] + 1], H(p2, false), { sleeve: DEAD, fore: DEAD, r: [2.8, 2.3, 1.8], hand: DEAD, kind: 'claw', ang: atk === 1 ? 0.2 : 0.5, side: PV(atk === 0, atk === 1, 1, -1, -1), len: [9.6, 9.4], brace: C.iron, nail: 'bone1' });
  return F.frame(28, gy);
}

// ============================================================== mourner ===
// A candle for a head and a black mourning dress: lace at the throat, wax down the shoulders, gloved hands.
function mourner(t = 0, atk = -1) {
  const F = new Fig(66, 74), cx = 32, gy = 68, G = gait(t, atk, 3, 1.4, 3), y = G.B, X = G.lean, s = G.s, bx = cx + X * 0.7, sh = 36 + y, wa = 46 + y;
  cape(F, [bx - 3, sh], 27, 5.6, t, C.violetD, { q: PV(atk === 0, atk === 1, 0.4, 0.6, 0.4), teeth: 4 });
  const fh = PV(atk === 0, atk === 1, [bx + 9, sh - 8], [bx + 17, sh + 3], [bx + 10.5, sh + 9.5 + s * 0.5]);
  arm(F, [bx + 5, sh + 1.4], fh, { sleeve: C.night, fore: C.night, r: [3, 2, 1.6], cuff: C.white, hand: C.inkD, kind: 'open', ang: -0.6, shift: 0, side: atk === 0 ? 1 : 1 });
  // the wax she throws
  { const g = [fh[0] + 1, fh[1] - 4]; F.piece(ell(g, 2.6, 2.4), C.ember); F.dot(g[0] - 1, g[1] - 4 - s, 'ember1'); F.dot(g[0] + 1, g[1] - 5 + s, 'ember2'); F.dot(g[0], g[1] - 3, 'ember0'); }
  // dress: a tight bodice over tiers of black silk
  robe(F, cx, wa + 8, gy, 8.6, 13, C.night, { n: 8, sway: -s * 1.2 - X * 0.4, jag: 1.2 });
  robe(F, cx, wa + 2, wa + 14.6, 6, 10.8, C.violetD, { n: 7, sway: -s * 0.8, jag: 1.6, ph: 0.3 });
  robe(F, cx, wa - 2, wa + 7, 4.6, 8.4, C.night, { n: 6, sway: -s * 0.5, jag: 1.2, ph: 0.2 });
  const V = F.piece(poly([[bx - 7, sh + 1], [bx - 3, sh - 2.4], [bx + 4, sh - 2.4], [bx + 7, sh + 1], [bx + 5.4, sh + 6], [cx + 4, wa], [cx - 4, wa], [bx - 5.4, sh + 6]], { smooth: true }), C.night);
  for (let i = 0; i < 4; i++) F.line([[bx - 0.4, sh + 2 + i * 2], [bx + 2.6, sh + 2 + i * 2]], i % 2 ? 'violet1h' : 'violet1', V);
  F.piece(chain([[cx - 4.4, wa - 0.4, 1.3], [cx + 4.4, wa - 0.4, 1.3]]), C.violet); F.piece(rect(cx + 0, wa - 1.8, 2.8, 2.8), C.gold);
  { const c = [cx + 4.6, wa + 4]; F.line([[cx + 3.6, wa + 1], [c[0], c[1]]], 'gold2'); F.stamp(c[0] - 1.5, c[1], ['.g.', 'ggg', '.g.', '.g.'], { g: 'gold1' }, { line: true }); }
  // lace collar and wax run down over the shoulders
  F.piece(poly([[bx - 6, sh - 1.4], [bx + 0.6, sh - 3.4], [bx + 6.4, sh - 1.4], [bx + 5, sh + 1.6], [bx + 3.4, sh + 0.6], [bx + 1.6, sh + 2.4], [bx - 0.4, sh + 0.8], [bx - 2.4, sh + 2.2], [bx - 4, sh + 0.6], [bx - 5.4, sh + 1.4]]), C.white);
  // the candle: a leaning stub, wax hanging in ropes, a burnt hollow for a face
  const kx = bx + 1.4 + X * 0.3, k1 = sh - 1, k0 = sh - 20;
  const W = F.piece(poly([[kx - 5, k0 + 1.6], [kx - 3.4, k0 - 0.4], [kx - 1, k0 + 1.4], [kx + 2, k0 - 1], [kx + 4.8, k0 + 1], [kx + 5.4, k1 - 5], [kx + 6.6, k1], [kx + 3.6, k1 + 1.6], [kx - 3.6, k1 + 1.8], [kx - 6.4, k1], [kx - 5.4, k1 - 6]]), C.wax, { bev: 4.4 });
  for (const [dx, y0, l, r] of [[-5, 1, 12, 1.3], [5.2, 0.4, 5, 1.2]]) F.piece(chain([[kx + dx, k0 + y0 + 1, r], [kx + dx, k0 + y0 + l, r + 0.35]]), C.wax, { cast: 1 });
  face(F, 'waxS', kx - 4, k0 + 5, C.wax, { eye: 'flame0', glow: 'flame2', on: W, shape: 'candle', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  // flame
  const f1 = PV(atk === 0, atk === 1, 0, 0, s); F.line([[kx, k0 + 1], [kx + 0.4, k0 - 1]], 'ink1', null);
  F.piece(poly([[kx - 2.6, k0 - 3], [kx - 1.6, k0 - 7], [kx + 0.8 + f1, k0 - 12], [kx + 2, k0 - 7.4], [kx + 3.2, k0 - 3.4], [kx + 0.6, k0 - 0.4]], { smooth: true }), C.flame);
  // near arm folded at the waist
  const nh = PV(atk === 0, atk === 1, [bx - 12, sh + 4], [bx - 11, sh + 10], [bx - 1.6 + s * 0.4, sh + 11.6]);
  arm(F, [bx - 3.8, sh + 2.0], nh, { sleeve: C.night, fore: C.night, r: [3.4, 2.3, 1.7], cuff: C.white, hand: C.inkD, kind: 'fist', side: 1, len: [8, 8] });
  for (const dx of [-7, -4.6]) F.piece(chain([[bx + dx, sh - 1, 1.3], [bx + dx - 0.4, sh + (dx < -5 ? 5 : 3), 1.2]]), C.wax);
  return F.frame(cx, gy);
}

// ========================================================== gravewarden ===
// The crypt's guard: plate in lames and rivets, a crested bucket helm, a tower shield with a gilt cross, a flanged mace.
function gravewarden(t = 0, atk = -1) {
  const F = new Fig(84, 80), cx = 36, gy = 74, G = gait(t, atk, 4, 2, 6), y = G.B, X = G.lean, s = G.s, bx = cx + X * 0.7, sh = 41 + y, wa = 52 + y, hip = 55 + y;
  cape(F, [bx - 4, sh - 1], 27, 6.4, t, C.crimsonD, { q: PV(atk === 0, atk === 1, 0.5, 0.8, 0.5), hem: C.gold });
  const plateLeg = (h, a, sf) => { const kn = leg(F, h, a, { thigh: C.ironD, shin: C.iron, foot: C.iron, r: [3.8, 3.2, 2.5], shift: sf, toe: 5.4, len: [9.4, 9] }); F.piece(ell([kn[0] + 0.6, kn[1]], 2.9, 3), C.steel, { shift: sf }); F.dot(kn[0], kn[1] - 0.5, 'outline'); F.line([[a[0] + 1.6, a[1] - 0.6], [a[0] + 1.6, a[1] + 1.4]], 'outline'); F.line([[a[0] + 3.8, a[1] + 0.2], [a[0] + 3.8, a[1] + 1.6]], 'outline'); };
  plateLeg([cx + 3, hip], [cx + 3 + G.f.x, gy - 2.4 - G.f.up], 1); plateLeg([cx - 3, hip], [cx - 3 + G.b.x, gy - 2.4 - G.b.up], 0);
  // tassets over a crimson skirt
  robe(F, cx, wa - 1, hip + 8.6, 7, 9.6, C.crimson, { n: 6, jag: 2, sway: -s, bow: 0.4 });
  for (const [dx, w] of [[-5.6, 5], [5.4, 5]]) { F.piece(poly([[cx + dx - w * 0.5, wa], [cx + dx + w * 0.5, wa], [cx + dx * 1.2 + w * 0.6, wa + 6], [cx + dx * 1.2, wa + 8], [cx + dx * 1.2 - w * 0.6, wa + 6]]), C.iron); F.dot(cx + dx, wa + 2, 'iron0'); }
  // breastplate
  const V = F.piece(poly([[bx - 9, sh], [bx - 4, sh - 3], [bx + 5, sh - 3], [bx + 9, sh], [bx + 8, sh + 7], [cx + 6, wa], [cx - 6.4, wa], [bx - 8.2, sh + 7]], { smooth: true }), C.iron, { bev: 5 });
  F.line([[bx + 1.6, sh - 1], [bx + 1.6, wa - 1]], 'iron0h', V); F.line([[bx + 2.6, sh - 1], [bx + 2.6, wa - 1]], 'iron3h', V);
  F.line([[bx - 8, sh + 7.4], [bx - 1, sh + 9], [bx + 8, sh + 7]], 'outline', V); for (const dx of [-6, -3, 5, 7]) F.dot(bx + dx, sh + 5, 'iron0', V);
  F.piece(chain([[cx - 7, wa - 0.4, 1.6], [cx + 7, wa - 0.4, 1.6]]), C.leather); F.piece(rect(cx - 0.6, wa - 2.4, 4, 4), C.gold); F.dot(cx + 1, wa - 1, 'outline');
  // helm: bucket, crenels, a cross-shaped slit, a plume
  const hx = bx + 1.6, hy = sh - 12.6;
  F.piece(chain([[hx - 5, hy - 7, 1.6], [hx - 9, hy - 13, 2.6], [hx - 13 - s, hy - 11, 2.4], [hx - 15.4 - s, hy - 6, 1.2]]), C.crimson); F.fold([[hx - 6, hy - 9], [hx - 9, hy - 12.4], [hx - 13 - s, hy - 9.6]], 2);
  F.piece(chain([[bx - 5.4, sh - 2.4, 2.2], [bx + 1, sh - 1, 2.4], [bx + 6.4, sh - 2.4, 2.2]]), C.ironD);
  const HM = F.piece(poly([[hx - 7, hy - 6], [hx + 6.6, hy - 6], [hx + 7.4, hy + 4], [hx + 5, hy + 8.4], [hx - 4.6, hy + 8.4], [hx - 7.4, hy + 4]], { r: 0.4 }), C.iron, { bev: 6 });
  for (const dx of [-5.6, -0.6, 4.6]) F.piece(rect(hx + dx - 1.4, hy - 9.6, 3.2, 3.6), C.steel);
  F.piece(chain([[hx - 7, hy - 5, 1.1], [hx + 7, hy - 5, 1.1]]), C.gold);
  F.stamp(hx - 4, hy - 3, ['kkk......kkk', 'kkkkkkkkkkkk', '.kkkkkkkkkk.'], { k: 'ink0' }, { on: HM }); eyes(F, hx - 0.4 + 1.6, hy - 1.6, { eye: 'ember0', glow: 'ember2', shape: 'bar' });
  F.line([[hx + 1.6, hy + 1], [hx + 1.6, hy + 7.4]], 'iron0h', HM); F.line([[hx + 2.6, hy - 3.6], [hx + 2.6, hy - 3]], 'outline', HM); for (const [dx, dy] of [[-3, 3], [-1, 3], [5, 3], [-3, 5], [-1, 5], [5, 5]]) F.dot(hx + dx, hy + dy, 'outline', HM); F.line([[hx + 2.6, hy + 1.6], [hx + 2.6, hy + 7.4]], 'outline', HM);
  // the shield, carried in front
  const px = bx + 17 + (PV(atk === 0, atk === 1, -4, 5, 0)), py = sh + 8 + (PV(atk === 0, atk === 1, -2, 0, 0)), an = PV(atk === 0, atk === 1, -0.12, 0.16, 0.02 * s);
  F.piece(ell([bx + 9, sh + 1], 4.6, 4), C.iron, { shift: 1 });
  const R = (S) => rotS(S, [px, py], an), q = (x, y) => { const c = cos(an), si = sin(an); return [px + x * c - y * si, py + x * si + y * c]; };
  const SB = F.piece(R(poly([[px - 8, py - 15], [px, py - 17], [px + 8, py - 15], [px + 8, py + 11], [px, py + 17], [px - 8, py + 11]])), C.gold, { bev: 2 });
  const SF = F.piece(R(poly([[px - 5.6, py - 12.8], [px, py - 14.2], [px + 5.6, py - 12.8], [px + 5.6, py + 9.8], [px, py + 13.8], [px - 5.6, py + 9.8]])), C.slateD, { bev: 5 });
  F.piece(R(join(rect(px - 1.4, py - 11, 2.8, 20), rect(px - 4.6, py - 6.4, 9.2, 2.8))), C.gold); F.piece(R(ell([px, py - 5], 1.8)), C.crimson);
  for (const [a, b] of [[-6.6, -13.4], [6, -13.4], [-6.6, 9], [6, 9], [-6.6, -2], [6, -2]]) F.dot(...q(a, b), 'gold0');
  F.line([q(3, 4), q(4.6, 7)], 'slate0', SF); F.line([q(-4.4, -2), q(-2.6, 2)], 'slate0', SF);
  // near arm and the mace
  const nh = PV(atk === 0, atk === 1, [bx - 13, sh - 8], [bx - 11, sh + 10], [bx - 12 - s * 1.4, sh + 13]), ma = PV(atk === 0, atk === 1, -1.9, 2.4, 2.1);
  F.piece(chain([[nh[0] - cos(ma) * 3, nh[1] - sin(ma) * 3, 1.1], [nh[0] + cos(ma) * 9, nh[1] + sin(ma) * 9, 1.1]]), C.wood);
  { const m = [nh[0] + cos(ma) * 11.4, nh[1] + sin(ma) * 11.4]; F.piece(join(ell(m, 3), ...[0, 1, 2, 3, 4, 5].map((k) => chain([[...m, 1.2], [m[0] + cos(ma + k * PI / 3) * 4.4, m[1] + sin(ma + k * PI / 3) * 4.4, 0.8]]))), C.steel, { bev: 2.6 }); F.dot(m[0] - 0.5, m[1] - 0.5, 'outline'); }
  arm(F, [bx - 5.5, sh + 2.4], nh, { sleeve: C.ironD, fore: C.iron, r: [3.2, 2.8, 2.4], hand: C.ironD, kind: 'fist', side: PV(atk === 0, atk === 1, -1, 1, 1), hk: 1.15, cuff: C.steel });
  F.piece(ell([bx - 9, sh + 0.4], 5.4, 4.6, 0.3), C.iron); F.piece(ell([bx - 8.6, sh - 1.6], 4.6, 3.2, 0.2), C.steel); F.dot(bx - 11, sh + 1, 'iron0'); F.dot(bx - 7, sh + 3, 'iron0');
  return F.frame(cx, gy);
}

// ================================================================== rat ===
function rat(t = 0, atk = -1) {
  const F = new Fig(40, 24), gy = 20, X = PV(atk === 0, atk === 1, -1.5, 2.5, 0), up = PV(atk === 0, atk === 1, 2.5, 1, 0), s = PV(atk === 0, atk === 1, 0, 0, sin(t * PI / 2)), c = PV(atk === 0, atk === 1, 1, 1, cos(t * PI / 2));
  const b = [19 + X, gy - 5.2], h = [27 + X, gy - 6 - up + (s > 0 ? 0 : 0.6)];
  F.piece(chain([[b[0] - 6, b[1] + 1, 0.9], [b[0] - 10, b[1] + 3 + s, 0.7], [b[0] - 13, b[1] + 1 + s * 1.6, 0.6], [b[0] - 16, b[1] - 1 + s, 0.5]]), C.skinD, { cast: 0 });
  for (const [dx, k, sf] of [[-3.4, -1, 1], [5, 1, 1]]) F.piece(chain([[b[0] + dx, b[1] + 2.4, 1.2], [b[0] + dx + k * s * 2 + 0.6, gy - 0.8, 0.8]]), C.skinD, { shift: sf });
  F.piece(poly([[b[0] - 7.4, b[1] + 1.6], [b[0] - 5.4, b[1] - 3], [b[0] - 0.6, b[1] - 4.6], [b[0] + 4.4, b[1] - 3 - up * 0.5], [h[0] - 1, h[1] + 3], [b[0] + 4, b[1] + 3.4], [b[0] - 5, b[1] + 3.8]], { smooth: true }), C.brown, { bev: 3 });
  F.line([[b[0] - 3, b[1] - 3.6], [b[0] - 2.4, b[1] - 1]], 'shroud2h'); F.line([[b[0], b[1] - 4], [b[0] + 0.6, b[1] - 1.6]], 'shroud2h');
  F.piece(poly([[b[0] - 6, b[1] - 1.6], [b[0] - 3, b[1] - 1], [b[0] - 2, b[1] + 1.4], [b[0] - 4.6, b[1] + 0.8]]), C.goreD, { bev: 1, cast: 0, line: false }); F.line([[b[0] + 2.4, b[1] - 6.4], [b[0] + 1.6, b[1] - 2.4]], 'iron1'); // round 263: the hide torn, a nail in its back
  F.piece(poly([[h[0] - 4, h[1] + 1.6], [h[0] - 2.6, h[1] - 2.6], [h[0] + 1.4, h[1] - 2.2], [h[0] + 5.4, h[1] + 1.4], [h[0] + 4, h[1] + 3.2], [h[0] - 2, h[1] + 3.6]], { smooth: true }), C.brown, { bev: 2.4 });
  F.piece(ell([h[0] - 2.4, h[1] - 2.8], 1.9, 1.8), C.skin); F.dot(h[0] + 1, h[1] - 0.4, 'blood0'); F.dot(h[0] + 4.6, h[1] + 1.2, 'skin1');
  for (const [dx, k] of [[-4.6, 1], [3.6, -1]]) F.piece(chain([[b[0] + dx, b[1] + 2.4, 1.6], [b[0] + dx + k * s * 2.2 + (atk === 1 && dx > 0 ? 3 : 0), gy - 1, 0.9]]), dx < 0 ? C.brown : C.skin);
  return F.frame(20, gy);
}

// =============================================================== votary ===
// The Bloated Votary: a belly torn open from chest to hip and laced shut with wire, a light deep in it, boils, chains, a tiny cowled head sunk between the shoulders.
function votary(t = 0, atk = -1) {
  const F = new Fig(78, 76), cx = 38, gy = 70, G = gait(t, atk, 3.4, 1.8, 6), y = G.B, X = G.lean * 0.6, s = G.s, bx = cx + X, sh = 36 + y, hip = 56 + y, sw = PV(atk === 0, atk === 1, 1.8, 2.4, Math.abs(s) * 0.5);
  const fh = PV(atk === 0, atk === 1, [bx + 18, sh - 2], [bx + 21, sh + 4], [bx + 17.4, sh + 16 - s]);
  arm(F, [bx + 10, sh + 3], fh, { sleeve: C.rot, fore: C.rot, r: [4, 3.4, 2.4], brace: C.linen, hand: C.rot, kind: 'open', shift: 1, side: -1, hk: 1.15, ang: atk < 0 ? 1.3 : 0 });
  leg(F, [cx + 5.4, hip], [cx + 5 + G.f.x, gy - 2.4 - G.f.up], { thigh: C.rot, shin: C.rot, r: [4.8, 4, 3], shift: 1, toe: 5.4, len: [7, 7] });
  leg(F, [cx - 5.4, hip], [cx - 5.4 + G.b.x, gy - 2.4 - G.b.up], { thigh: C.rot, shin: C.rot, r: [5, 4.2, 3.1], toe: 5.4, len: [7, 7] });
  robe(F, cx, hip - 5, hip + 7, 9, 11, C.brownD, { n: 7, jag: 3, sway: -s });
  // the great belly: chest, a roll of fat, the belly itself
  F.piece(poly([[bx - 13, sh + 5], [bx - 7, sh - 3], [bx + 7, sh - 3], [bx + 13, sh + 5], [bx + 11, sh + 13], [bx - 11, sh + 13]], { smooth: true }), C.rot, { bev: 6 });
  const B = F.piece(poly([[bx - 14 - sw, sh + 14], [bx - 9, sh + 6], [bx + 1, sh + 8.4], [bx + 10, sh + 6], [bx + 14.6 + sw, sh + 14], [bx + 12, hip + 0.6], [bx, hip + 2.8], [bx - 12, hip + 0.6]], { smooth: true }), C.rot, { bev: 8 });
  F.fold([[bx - 8, sh + 3], [bx - 3, sh + 5], [bx, sh + 3]], 1); F.fold([[bx + 2, sh + 3], [bx + 6, sh + 5], [bx + 9, sh + 3]], 1);
  // the tear: a long crooked seam, wire across it, something lit far down inside
  const o = PV(atk === 0, atk === 1, 3, 4.4, 1.7), m = [bx + 3, sh + 12.6], T = [[-5, -11, 0], [-2.4, -6, 0.6], [-3, -1, 1], [0.4, 3.4, 0.9], [-0.4, 8, 0.6], [2.6, 12.4, 0]];
  const gap = (k) => poly([...T.map(([x, y, w]) => [m[0] + x - w * k, m[1] + y]), ...T.slice().reverse().map(([x, y, w]) => [m[0] + x + w * k, m[1] + y])]);
  F.piece(gap(o + 1.3), C.gore, { cast: 0, line: 'rot4' }); const hole = F.piece(gap(o), C.inkD, { cast: 0, line: 'blood4' });
  for (const [x, y] of T.slice(1, 5)) { F.dot(m[0] + x, m[1] + y + 1, atk === 1 ? 'ember0' : 'ember2'); if (atk === 1) F.dot(m[0] + x + 1, m[1] + y + 2, 'ember1'); }
  for (const [y, x] of [[-7.6, -3.4], [-3, -2.8], [1.4, -1], [6, 0]]) F.piece(chain([[m[0] + x - 3.6 - o * 0.5, m[1] + y - 0.8, 0.45], [m[0] + x + 3.6 + o * 0.5, m[1] + y + 0.8, 0.45]]), C.iron, { cast: 0 });
  for (const [dx, dy, r] of [[-10, 12.6, 1.9], [-7.6, 15.4, 1.3], [-9.4, 17.4, 1], [10.6, 17, 1.4]]) { F.piece(ell([bx + dx, sh + dy], r), C.rot, { line: 'rot4', cast: 0, shift: -1 }); F.dot(bx + dx - 0.4, sh + dy - 0.4, 'sand1'); }
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1; F.piece(ell([bx + u * 12.4, hip - 0.6 + (1 - u * u) * 3], 1.7, 1.3), i % 2 ? C.iron : C.ironD, { cast: 0 }); }
  const nh = PV(atk === 0, atk === 1, [bx - 18, sh - 1], [bx - 20, sh + 6], [bx - 17.6, sh + 17 + s]);
  arm(F, [bx - 7.3, sh + 3.8], nh, { sleeve: C.rot, fore: C.rot, r: [4.4, 3.6, 2.6], brace: C.linen, hand: C.rot, kind: 'open', side: 1, hk: 1.15, ang: atk < 0 ? 1.8 : PI });
  // Round 244: a mantle of sackcloth pinned across the shoulders, votive candles burning on it
  { const M = F.piece(poly([[bx - 14.6, sh + 5.6], [bx - 11, sh - 1.6], [bx - 5, sh - 5], [bx + 8, sh - 5], [bx + 12, sh - 1], [bx + 13.6, sh + 5], [bx + 9.6, sh + 4.4], [bx + 7.4, sh + 8], [bx + 3.4, sh + 5.4], [bx - 0.4, sh + 9], [bx - 4.6, sh + 6], [bx - 8.4, sh + 9.4], [bx - 11, sh + 5.4]]), C.brown, { bev: 3 });
    F.fold([[bx - 8, sh - 2], [bx - 9, sh + 5]], 1, M); F.fold([[bx - 2, sh - 1], [bx - 2, sh + 6]], 1, M); F.fold([[bx + 7, sh - 1], [bx + 8.4, sh + 4]], 1, M); F.piece(chain([[bx - 12, sh + 3.6, 0.7], [bx - 4, sh + 5.2, 0.7], [bx + 5, sh + 4.4, 0.7], [bx + 12, sh + 2.6, 0.7]]), C.rope, { cast: 0 });
    for (const [dx, dy, h] of [[-12.4, -0.4, 5], [-9, -3, 3.4], [11.4, -0.8, 4.2]]) { F.piece(chain([[bx + dx, sh + dy, 1.35], [bx + dx, sh + dy - h, 1.2]]), C.wax); F.dot(bx + dx, sh + dy - h - 2, 'ember1'); F.dot(bx + dx, sh + dy - h - 3, 'ember0'); F.dot(bx + dx + s * 0.6, sh + dy - h - 4, 'ember2'); F.dot(bx + dx + 1, sh + dy - h + 2, 'bone0'); } }
  // the head: small, hooded
  const hx = bx + 3, hy = sh - 6;
  F.piece(poly([[hx - 9, hy + 7], [hx - 7.4, hy - 2], [hx - 4, hy - 6.4], [hx + 2, hy - 7], [hx + 6.4, hy - 2.4], [hx + 8.6, hy + 6], [hx + 4, hy + 9], [hx - 4, hy + 9]], { smooth: true }), C.brown, { bev: 4 });
  face(F, 'bruteS', hx - 5, hy - 5, C.rot, { eye: 'gold0', shade: 5, shape: 'bar', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  return F.frame(cx, gy);
}

// =============================================================== cherub ===
// The Weeping Putto: a cracked marble child on stone wings, tears of blue light, a scrap of cloth, a gilt halo.
function cherub(t = 0, atk = -1) {
  const F = new Fig(56, 60), cx = 28, gy = 54, s = PV(atk === 0, atk === 1, 0, 0, sin(t * PI / 2)), y = (PV(atk === 0, atk === 1, -2, 1, s * 1)), X = PV(atk === 0, atk === 1, -1.5, 2, 0), bx = cx + X, sh = 28 + y, fl = PV(atk === 0, atk === 1, -0.5, 0.35, s * 0.3);
  wing(F, [bx + 3, sh + 1], -0.95 + fl, 0.25 + fl, 17, 5, C.stone, C.rock, { shift: 1, w: 2 });
  wing(F, [bx - 3, sh + 1], PI + 0.95 - fl, PI - 0.3 - fl, 18, 6, C.stone, C.rock, { w: 2.1 });
  const fh = PV(atk === 0, atk === 1, [bx + 6, sh - 5], [bx + 12, sh + 1], [bx + 9.6, sh + 4 + s * 0.5]);
  arm(F, [bx + 4, sh + 1.4], fh, { sleeve: C.bone, fore: C.bone, r: [2.2, 2, 1.6], hand: C.bone, kind: 'open', shift: 1, side: -1, len: [5, 5], hk: 0.85 });
  // chubby legs, trailing
  for (const [dx, k, sf] of [[2.4, 1, 1], [-2, -1, 0]]) { const kn = [bx + dx + 1 + k, sh + 14.6], ft = [bx + dx - 2.4 + k - s * k, sh + 20.4]; F.piece(chain([[bx + dx, sh + 10, 3], [...kn, 2.7]]), C.bone, { shift: sf }); F.piece(chain([[...kn, 2.3], [...ft, 1.8]]), C.bone, { shift: sf }); F.piece(poly([[ft[0] - 1.8, ft[1] - 0.6], [ft[0] + 1.6, ft[1] - 0.4], [ft[0] + 3, ft[1] + 2.2], [ft[0] - 1.6, ft[1] + 2.2]]), C.bone, { shift: sf }); }
  const V = F.piece(poly([[bx - 5.4, sh], [bx, sh - 2], [bx + 5.4, sh], [bx + 5.6, sh + 6], [bx + 5, sh + 11.6], [bx, sh + 13], [bx - 5, sh + 11.6], [bx - 5.6, sh + 6]], { smooth: true }), C.bone, { bev: 4.5 });
  F.dot(bx + 1, sh + 8, 'bone3', V); F.fold([[bx - 3, sh + 3.4], [bx, sh + 4.6], [bx + 1.4, sh + 3.4], [bx + 4, sh + 4.4]], 1, V); F.line([[bx - 4, sh + 5], [bx - 2, sh + 7], [bx - 2.6, sh + 9]], 'bone4', V);
  F.piece(poly([[bx - 6, sh + 9], [bx + 5.8, sh + 7.4], [bx + 6, sh + 11.4], [bx + 1.4, sh + 14.6], [bx - 1, sh + 18 + s], [bx - 4, sh + 14], [bx - 6.6, sh + 13]]), C.blue, { tex: bands(3, -0.8, 1) }); F.piece(poly([[bx - 6, sh + 10], [bx - 10, sh + 15 - s], [bx - 7.6, sh + 16 - s], [bx - 4.6, sh + 12]]), C.blue, { shift: 1 });
  // head: curls carved in stone, blank weeping eyes
  const hx = bx + 1.4, hy = sh - 8.4;
  face(F, 'putto', hx - 5, hy - 6, C.bone, { light: true, shape: 'slits', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  for (const [dx, dy, r] of [[-6.4, -1.4, 2.2], [-5.6, -4.8, 2.3], [-2, -7, 2.4], [2.4, -7, 2.3], [5.8, -4.8, 1.9]]) { F.piece(ell([hx + dx, hy + dy], r), C.boneD); F.dot(hx + dx - 0.4, hy + dy - 0.2, 'bone4'); }
  halo(F, hx - 0.6, hy - 12, 6, 2.4);
  const nh = PV(atk === 0, atk === 1, [bx - 8, sh - 4], [bx + 8, sh + 6], [bx - 7.6, sh + 8 + s]);
  arm(F, [bx - 2.9, sh + 2.0], nh, { sleeve: C.bone, fore: C.bone, r: [2.5, 2.1, 1.7], hand: C.bone, kind: 'open', side: PV(atk === 0, atk === 1, -1, 1, 1), len: [5.4, 5], hk: 0.9 });
  F.line([[bx - 6, sh + 1], [bx - 4.6, sh + 3], [bx - 5.4, sh + 4.6]], 'bone4');
  return F.frame(cx, gy);
}

// ================================================================= wisp ===
// The Choir Wisp: the ghost of a singing child, a candle-blue flame with a ruff, sleeves and an open mouth.
function wisp(t = 0, atk = -1) {
  const S = mat('holy', 1, 2, 4, 5, 6, { line: 'holy4' }), D = mat('holy', 3, 5, 6, 7, 8, { line: 'ink2' }), W = mat('holy', 0, 0, 1, 3, 4, { line: 'holy4' });
  const F = new Fig(48, 56), cx = 24, gy = 50, s = PV(atk === 0, atk === 1, 0, 0, sin(t * PI / 2)), c = PV(atk === 0, atk === 1, 1, 1, cos(t * PI / 2)), X = PV(atk === 0, atk === 1, -2, 4, 0), y = PV(atk === 0, atk === 1, s, 2, s), bx = cx + X, sh = 24 + y, w = (k) => sin(t * PI / 2 + k) * 1.6;
  for (const [dx, l, k] of [[-5, 17, 0], [4, 15, 2]]) F.piece(poly([[bx + dx - 3, sh + 6], [bx + dx + 3, sh + 6], [bx + dx * 0.8 + w(k) - X, sh + l], [bx + dx * 0.4 + w(k + 1) * 1.6 - X * 2, sh + l + 6]], {}), D);
  F.piece(poly([[bx - 5, sh - 1], [bx + 5, sh - 1], [bx + 6.4, sh + 7], [bx + 4 + w(1), sh + 14], [bx + 1.4 + w(2) - X, sh + 19], [bx - 0.6 + w(3) * 1.4 - X * 2, sh + 25], [bx - 2.4 + w(2) - X, sh + 18], [bx - 5 + w(1), sh + 14], [bx - 6.4, sh + 7]], { smooth: true }), S, { bev: 5, tex: pleats(bx + w(2) * 0.4, sh, sh + 24, 5, 5, 4, 0.1) });
  // the hymn book, held open
  const hk = PV(atk === 0, atk === 1, [bx + 5, sh - 3], [bx + 11, sh + 2], [bx + 5, sh + 6]);
  arm(F, [bx + 4, sh + 1.4], [hk[0] + 2, hk[1] + 1], { sleeve: S, fore: S, r: [2, 2, 1.8], bell: 2.6, hand: W, kind: 'fist', side: 1, len: [5, 5], hk: 0.7 });
  if (atk !== 1) { F.piece(poly([[hk[0] - 6, hk[1] - 2], [hk[0], hk[1]], [hk[0] + 6, hk[1] - 2], [hk[0] + 6, hk[1] + 3], [hk[0], hk[1] + 5], [hk[0] - 6, hk[1] + 3]]), W, { flat: true }); F.line([[hk[0], hk[1]], [hk[0], hk[1] + 5]], 'holy4'); for (const [a, b] of [[-4, 0.4], [-4, 2], [2, 1], [2, 2.6]]) F.line([[hk[0] + a, hk[1] + b - 0.6], [hk[0] + a + 2, hk[1] + b]], 'holy3'); }
  arm(F, [bx - 2.9, sh + 1.8], PV(atk === 0, atk === 1, [bx - 8, sh - 4], [bx + 9, sh + 5], [hk[0] - 5, hk[1] + 2]), { sleeve: S, fore: S, r: [2.2, 2, 1.8], bell: 2.8, hand: W, kind: 'fist', side: 1, len: [5, 5], hk: 0.7 });
  // ruff, head, a flame for hair
  const hx = bx + 1, hy = sh - 8;
  const fl = [[hx - 6.4, hy + 2], [hx - 7.4, hy - 4], [hx - 8.4 + w(0) * 0.6, hy - 9, 1], [hx - 4.4, hy - 6.6], [hx - 3 + w(1), hy - 14, 1], [hx + 0.6, hy - 7.6], [hx + 3 + w(2) * 0.6, hy - 11, 1], [hx + 4.6, hy - 5.6], [hx + 6.6, hy - 3], [hx + 6, hy + 2]];
  F.piece(poly(fl, { smooth: true }), S, { bev: 4 });
  face(F, 'wraith', hx - 5, hy - 5, W, { eye: 'holy0', glow: 'holy2', shape: 'far', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  F.piece(join(...[-5, -2.6, 0, 2.6, 5].map((d) => ell([bx + d, sh - 1.4 + (d % 2 ? 0.4 : 0)], 1.7, 1.6))), W, { bev: 1.4 });
  F.dot(bx - 9, sh + 12 + s * 3, 'holy1'); F.dot(bx + 9, sh + 16 - s * 3, 'holy2'); F.dot(bx - 7, sh + 20 - s * 2, 'holy2h');
  return F.frame(cx, gy);
}

// =========================================================== siltWretch ===
// The Silt Wretch: a drowned man come up with the net he died in, barnacles on the shoulder, weed for hair, long wet claws.
function siltWretch(t = 0, atk = -1) {
  const F = new Fig(74, 66), cx = 32, gy = 60, G = gait(t, atk, 5, 2.4, 6), y = G.B + (PV(atk === 0, atk === 1, 0, 0, 1)), X = G.lean + 1, s = G.s, bx = cx + X, sh = 31 + y, hip = 44 + y;
  const PL = mat('cloth', 0, 1, 3, 5); // round 271: the limbs soaked white: all teal, it was gone in the fen
  const fh = PV(atk === 0, atk === 1, [bx + 14, sh - 7], [bx + 20, sh + 6], [bx + 13, sh + 13 + s]);
  // Round 244: a broken oar lashed across its back, weed trailing from it
  { const a = [bx + 5, sh + 13 + s * 0.4], u = [-0.58, -0.815], n = [0.815, -0.58], q = (d, v) => [a[0] + u[0] * d + n[0] * v, a[1] + u[1] * d + n[1] * v];
    F.piece(chain([[...q(-1, 0), 1.3], [...q(24, 0), 1.3]]), C.wood); const P = F.piece(poly([q(22, -1.6), q(25, -3.6), q(33, -3.8), q(35.4, -1.4), q(33.6, 0.4), q(36, 2.4), q(33, 3.8), q(25, 3.6), q(22, 1.6)]), C.wood); F.line([q(24, 0), q(33, 0)], 'wood5', P); F.piece(chain([[...q(26, -3), 1], [...q(26, 3), 1]]), C.rust, { on: P, cast: 0 });
    F.piece(chain([[...q(-1, 0), 1.5], [q(-1, 0)[0] - 1, q(-1, 0)[1] + 5, 1], [q(-1, 0)[0] + s, q(-1, 0)[1] + 9, 0.5]]), C.moss, { cast: 0 }); }
  arm(F, [bx + 6, sh + 1], fh, { sleeve: C.drown, fore: PL, r: [2.8, 2.2, 2], hand: PL, kind: 'claw', nail: 'cloth0', hk: 1.2, shift: 1, side: PV(atk === 0, atk === 1, 1, -1, -1) });
  leg(F, [cx + 3, hip], [cx + 3 + G.f.x, gy - 2.4 - G.f.up], { thigh: C.brownD, shin: PL, r: [3.2, 2.6, 2], shift: 1, toe: 6 });
  leg(F, [cx - 3, hip], [cx - 3 + G.b.x, gy - 2.4 - G.b.up], { thigh: C.brownD, shin: PL, r: [3.3, 2.7, 2], toe: 6 });
  const V = F.piece(poly([[bx - 8, sh + 1], [bx - 4, sh - 4], [bx + 4, sh - 3.4], [bx + 8, sh + 1], [bx + 6.4, sh + 7], [cx + 4.6, hip], [cx - 4.8, hip], [bx - 6.4, sh + 8]], { smooth: true }), C.drown, { bev: 4.5 });
  for (let i = 0; i < 3; i++) { F.line([[bx + 1.4, sh + 4 + i * 2.6], [bx + 5.6 - i * 0.6, sh + 3 + i * 2.6]], 'teal4', V); F.line([[bx - 0.8, sh + 4 + i * 2.6], [bx - 4.4 + i * 0.4, sh + 3 + i * 2.6]], 'teal4', V); }
  // the net: a mesh hung from one shoulder to the hip, with cork floats
  const N = F.piece(poly([[bx - 8.4, sh - 1], [bx - 3, sh - 4], [cx + 6.4, hip - 1], [cx + 5, hip + 8 + s], [cx - 3, hip + 11 - s], [bx - 8, hip + 4]], {}), C.brownD, { shift: 1 }); const q = (x, y) => ((x % 3) + 3) % 3;
  for (let yy = Math.floor(sh) - 4; yy < hip + 12; yy++) for (let xx = Math.floor(bx) - 10; xx < cx + 8; xx++) if (q(xx + yy) < 1 || q(xx - yy) < 1) F.dot(xx, yy, 'sand1', N); else F.dot(xx, yy, yy < hip ? 'teal3' : 'shroud4', N);
  for (const [dx, dy] of [[-6, 13], [-1, 21], [4, 18]]) F.piece(ell([bx + dx, sh + dy + (dy > 15 ? s : 0)], 1.9, 1.6), dx === -1 ? C.crimson : C.tan);
  belt(F, cx, hip - 0.4, 5.6, C.rope, {}); F.piece(chain([[bx + 7, sh - 0.6, 1], [bx + 1, sh + 5, 1], [cx - 5, hip - 3, 1]]), C.rope);
  // barnacles
  for (const [dx, dy, r] of [[-7.6, 0.4, 2.1], [-4.4, -2.6, 1.8], [-8.6, 4, 1.5]]) { F.piece(ell([bx + dx, sh + dy], r), C.bone); F.dot(bx + dx - 0.4, sh + dy - 0.4, 'ink2'); }
  // head: fish-eyed, gaping, weed hair
  const hx = bx + 5.6 + (PV(atk === 0, atk === 1, 0, 2, 0)), hy = sh - 8 + (PV(atk === 0, atk === 1, 0, 2, 0));
  F.piece(chain([[bx + 1, sh - 1, 3], [hx - 1, hy + 4, 2.8]]), C.drown, { shift: 1 });
  face(F, 'drownedS', hx - 5, hy - 6, C.drown, { eye: 'holy0', glow: 'sea1', shape: 'drip', open: atk === 1 ? 2 : PV(atk === 0, atk === 1, 1, 0, 0) });
  for (const [x0, y0, x1, y1, x2, y2] of [[-4, -4, -8, 2, -7.4, 10 + s], [-1, -6, -7, -4, -9.6, 5 - s], [2, -6, -2, -8, -6, -6], [3, -6, 6, -7, 7.6, -2 + s]]) F.piece(chain([[hx + x0, hy + y0, 1.7], [hx + x1, hy + y1, 1.3], [hx + x2, hy + y2, 0.6]]), C.moss);
  const nh = PV(atk === 0, atk === 1, [bx - 12, sh - 9], [bx + 16, sh + 12], [bx - 10.6 - s * 2, sh + 15]);
  arm(F, [bx - 4.6, sh + 2.4], nh, { sleeve: C.drown, fore: PL, r: [3.1, 2.4, 2.1], hand: PL, kind: 'claw', nail: 'cloth0', hk: 1.25, side: PV(atk === 0, atk === 1, -1, 1, 1), ang: atk < 0 ? 1.4 : undefined, mid: (e, wr) => { const m = lerp(e, wr, 0.4); F.piece(chain([[m[0] - 1, m[1], 1], [m[0] - 2.4, m[1] + 5, 0.8], [m[0] - 1.8, m[1] + 9 + s, 0.4]]), C.mossD); } });
  return F.frame(cx - 8, gy);
}

// ============================================================== naveEel ===
function naveEel(t = 0, atk = -1) {
  const F = new Fig(92, 50), gy = 42, a0 = t * PI / 2, rise = PV(atk === 0, atk === 1, 9, 5, 0), X = PV(atk === 0, atk === 1, -5, 7, 0), N = 13, pts = [];
  for (let i = 0; i <= N; i++) { const u = i / N, x = 8 + u * 60 + X * u * u, yy = gy - 6 + (PV(atk === 0, atk === 1, 0, 0, sin(a0 + u * 7) * 2.2 * (1 - u * 0.4))) - rise * Math.max(0, u - 0.45) * 2.2 * (u > 0.45 ? 1 : 0); pts.push([x, yy, 1.2 + 5.6 * sin(PI * Math.min(0.62, u * 0.75 + 0.05))]); }
  const nrm = (i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N, i + 1)], l = hyp(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
  // the fin along the back: spines with webs between
  const top = [], bot = []; for (let i = 1; i < N; i++) { const n = nrm(i), p = pts[i], h = p[2] + (i % 2 ? 6 : 3) * sin(PI * (i / N) * 0.9 + 0.2); top.push([p[0] + n[0] * h - 2, p[1] + n[1] * h]); bot.push([p[0], p[1]]); }
  const D = F.piece(poly([...top, ...bot.reverse()]), C.teal, { shift: 1, bev: 2 }); for (let i = 1; i < N; i += 2) F.line([[pts[i][0], pts[i][1]], top[i - 1]], 'teal0', D);
  F.piece(poly([[pts[0][0] + 4, pts[0][1]], [pts[0][0] - 5, pts[0][1] - 6], [pts[0][0] - 3, pts[0][1]], [pts[0][0] - 6, pts[0][1] + 4]]), C.teal);
  // the body in overlapping plates, tail to head, a pale belly along the bottom
  for (let i = 0; i < N; i++) { const p = pts[i], q = pts[i + 1], id = F.piece(chain([p, q]), C.scale, { line: 'outline', cast: 0, bev: 5 }); F.piece(chain([[p[0], p[1] + p[2] * 0.66, p[2] * 0.66], [q[0], q[1] + q[2] * 0.66, q[2] * 0.66]]), C.cream, { on: id, line: false }); const n = nrm(i); F.line([[p[0] - n[0] * p[2] * 0.35 + 1, p[1] - n[1] * p[2] * 0.35], [p[0] + 1, p[1]], [p[0] + n[0] * p[2] * 0.8, p[1] + n[1] * p[2] * 0.8]], 'slate4', id); F.dot(p[0] + 2, p[1] - p[2] * 0.4, 'teal0', id); }
  // round 263: what the Nave has left in it: old hooks with their lines still on, and a strip of an altar cloth wound tight round it
  { const p = pts[4], n = nrm(4), A = (u, v = 0) => [p[0] + n[0] * p[2] * u + v, p[1] + n[1] * p[2] * u]; F.piece(poly([A(1.1, -2.4), A(1.1, 2.6), A(0, 3.6), A(-1.05, 2.4), A(-1.05, -2.6), A(0, -1.6)]), C.crimsonD, { bev: 1.4 }); F.line([A(1, 1.6), A(0, 2.6), A(-1, 1.4)], 'gold2'); F.piece(poly([A(-0.9, -2), A(-0.9, 1.6), [p[0] - 1 - sin(a0) * 2, p[1] + p[2] + 5], [p[0] - 3.4 - sin(a0) * 2, p[1] + p[2] + 3.4]]), C.crimsonD, { cast: 0 }); }
  for (const [i, l] of [[7, 9], [10, 6]]) { const p = pts[i], n = nrm(i), x = p[0] + n[0] * p[2] * 0.3, y = p[1] + n[1] * p[2] * 0.3; F.dot(x, y + 1, 'crimson2'); F.line([[x - 1, y + 1.4], [x + 1.6, y + 1.8], [x + 2.4, y - 0.8], [x + 1, y - 4]], 'iron1'); F.line([[x + 1, y - 4], [x - l * 0.6, y - 8 - sin(a0 + i)], [x - l * 1.3, y - 6 + sin(a0 + i)]], 'sand2'); }
  const h = pts[N], op = PV(atk === 0, atk === 1, 3, 4, 0.8), hx = h[0] + 5, hy = h[1] - 1;
  F.piece(poly([[hx - 5, hy + 1], [hx + 3, hy + 2 + op * 0.5], [hx + 9, hy + 2 + op], [hx + 7, hy + 5 + op], [hx, hy + 6 + op * 0.6], [hx - 6, hy + 5]], { smooth: true }), C.scale, { shift: 1 });
  F.piece(poly([[hx - 8, hy], [hx - 5, hy - 6], [hx + 2, hy - 7 - op * 0.4], [hx + 9, hy - 5 - op * 0.5], [hx + 11, hy + 1], [hx + 9, hy + 6 + op * 0.6], [hx + 2, hy + 6], [hx - 6, hy + 5]], { smooth: true }), C.scale, { bev: 4 });
  F.piece(ell([hx + 7.4, hy + 0.6], 3.2 + op * 0.3, 5 + op * 0.7, -0.1), C.goreD, { bev: 1.4 }); { const hl = F.piece(ell([hx + 7.8, hy + 0.6], 2.2 + op * 0.3, 3.8 + op * 0.7, -0.1), mat('ink', 1, 0, 0, 0, 0), { flat: true, line: false }); eyes(F, hx + 8, hy + 0.6, { eye: 'flame0', glow: 'flame2', shape: 'column', on: hl, flare: op > 2 }); }
  for (const k of [0, 2, 4]) F.line([[hx - 4 - k, hy - 2], [hx - 4.6 - k, hy + 1.4]], 'slate4');
  F.piece(poly([[hx - 8, hy + 3], [hx - 14, hy + 9 + sin(a0)], [hx - 10, hy + 9.6 + sin(a0)], [hx - 5, hy + 6]]), C.teal);
  F.piece(chain([[hx + 7, hy + 4 + op, 0.6], [hx + 5, hy + 8 + op + sin(a0), 0.4]]), C.teal, { cast: 0 });
  return F.frame(42, gy);
}

// =========================================================== barrowDead ===
// The Barrow-Dead: a chieftain wound in linen, a bronze circlet and collar, a kilt of plates, a leaf-shaped bronze sword.
function barrowDead(t = 0, atk = -1) {
  const VB = mat('sea', 1, 3, 5, 7, 8), LW = mat('sand', 0, 1, 2, 4), LL = mat('bone', 0, 1, 2, 4);
  const F = new Fig(84, 84), cx = 38, gy = 78, G = gait(t, atk, 5, 2.4, 5.5), y = G.B, X = G.lean, s = G.s, bx = cx + X * 0.8, sh = 43 + y, hip = 57 + y;
  cape(F, [bx - 3, sh - 1], 28, 6, t, C.brown, { q: PV(atk === 0, atk === 1, 0.45, 0.75, 0.45), rag: 4 });
  const fh = PV(atk === 0, atk === 1, [bx + 3, sh - 15], [bx + 17, sh + 6], [bx + 13, sh + 9 + s]), a = PV(atk === 0, atk === 1, -2.1, 0.35, -0.75);
  const sword = () => { const d = [cos(a), sin(a)], n = [-d[1], d[0]], P = (l, w) => [fh[0] + d[0] * l + n[0] * w, fh[1] + d[1] * l + n[1] * w]; const id = F.piece(poly([P(3, -1.3), P(10, -2.2), P(16, -1.6), P(21, 0), P(16, 1.6), P(10, 2.2), P(3, 1.3)]), VB, { bev: 1.8 }); F.line([P(4, 0), P(19, 0)], 'sea0', id); F.piece(chain([[...P(2.4, -3), 1.1], [...P(2.4, 3), 1.1]]), C.bronze); F.piece(chain([[...P(-3.4, 0), 1.5], [...P(1, 0), 1]]), C.bronze); };
  arm(F, [bx + 6.4, sh + 1.4], fh, { sleeve: LL, fore: LL, wrap: true, wrapUp: true, r: [2.8, 2.3, 1.8], shift: 1, side: 1 }); sword(); hand(F, fh, LL, 'fist', a, { shift: 1 });
  leg(F, [cx + 3, hip], [cx + 2.8 + G.f.x, gy - 2.4 - G.f.up], { thigh: LL, shin: LL, wrap: true, r: [3.2, 2.6, 2], shift: 1 });
  leg(F, [cx - 2.8, hip], [cx - 2.6 + G.b.x, gy - 2.4 - G.b.up], { thigh: LL, shin: LL, wrap: true, r: [3.3, 2.7, 2] });
  F.piece(poly([[bx - 7.8, sh + 0.6], [bx - 3, sh - 3], [bx + 4, sh - 3], [bx + 8, sh + 0.6], [bx + 6.4, sh + 8], [cx + 4.8, hip], [cx - 5, hip], [bx - 6.4, sh + 8]], { smooth: true }), LL, { tex: (px, py) => { const v = ((py + (px - bx) * 0.5) % 3 + 3) % 3, u = ((py - (px - bx) * 0.7) % 6 + 6) % 6; return v < 1 ? 1 : u < 1 ? 1 : 0; } });
  // kilt of bronze plates over linen
  robe(F, cx, hip - 1.4, hip + 10, 5.6, 9, LW, { n: 6, jag: 2.4, sway: -s * 1.2 });
  for (let i = -2; i <= 2; i++) { const x = cx + i * 3 - s * 0.5; F.piece(poly([[x - 1.6, hip], [x + 1.6, hip], [x * 1 + i * 0.5 + 1.5, hip + 7.4 - Math.abs(i)], [x + i * 0.5, hip + 8.6 - Math.abs(i)], [x + i * 0.5 - 1.5, hip + 7.4 - Math.abs(i)]]), i % 2 ? VB : C.bronze); }
  F.piece(chain([[cx - 6, hip - 0.6, 1.5], [cx + 6, hip - 0.6, 1.5]]), C.leather); F.piece(ell([cx + 0.6, hip - 0.4], 2.4), VB); F.dot(cx + 0, hip - 1, 'sea0');
  // collar
  F.piece(poly([[bx - 7.4, sh - 1.4], [bx - 3, sh - 3.8], [bx + 4, sh - 3.8], [bx + 8, sh - 1.4], [bx + 5, sh + 3.4], [bx + 0.6, sh + 5], [bx - 4.4, sh + 3.4]], { smooth: true }), C.bronze); F.line([[bx - 6, sh], [bx - 2, sh + 2.4], [bx + 1, sh + 3], [bx + 4, sh + 2.2], [bx + 6.6, sh]], 'sea2'); for (const d of [-4, -1, 2, 5]) F.dot(bx + d, sh + (Math.abs(d - 0.5) < 2 ? 1 : 0) - 0.6, 'sea0');
  const hx = bx + 1.8, hy = sh - 10;
  F.piece(ell([hx, hy], 6.8, 7), LL, { tex: (px, py) => { const v = ((py + (px - hx) * 0.45) % 3 + 3) % 3; return v < 1 ? 1 : 0; } });
  F.piece(poly([[hx - 2, hy - 2.4], [hx + 6.4, hy - 3.6], [hx + 6.8, hy + 0.6], [hx - 1.6, hy + 1.6]]), C.inkD); eyes(F, hx + 0.6 + 1.6, hy - 0.8, { eye: 'violet0', glow: 'violet2', shape: 'cross' });
  F.piece(chain([[hx - 6.6, hy - 3.4, 1.4], [hx, hy - 4.6, 1.5], [hx + 6.6, hy - 4.8, 1.4]]), C.gold); for (const [d, h] of [[-5, 4], [0.4, 6.4], [5.6, 4]]) F.piece(poly([[hx + d - 1.6, hy - 5.2], [hx + d, hy - 5.4 - h], [hx + d + 1.6, hy - 5.6]]), C.gold); F.dot(hx + 0.4, hy - 5, 'blood0');
  F.piece(chain([[hx - 5, hy + 3, 1.2], [hx - 9, hy + 6 + s, 1.1], [hx - 12, hy + 11 - s, 0.8]]), LW);
  const nh = PV(atk === 0, atk === 1, [bx - 11, sh + 9], [bx - 13, sh + 4], [bx - 10 - s * 2, sh + 13.4]);
  arm(F, [bx - 4.6, sh + 2.0], nh, { sleeve: LL, fore: LL, wrap: true, wrapUp: true, r: [3.2, 2.5, 1.9], brace: VB, hand: LL, kind: 'open', side: 1, ang: atk < 0 ? 1.5 : undefined, mid: (e) => F.piece(chain([[e[0], e[1] + 1, 1], [e[0] - 3, e[1] + 6 + s, 0.9], [e[0] - 3.4, e[1] + 11, 0.5]]), LW) });
  F.piece(ell([bx - 7.6, sh + 0.4], 4, 3.2, 0.3), VB); F.dot(bx - 9, sh - 0.6, 'sea0');
  return F.frame(cx, gy);
}

// ============================================================= bogHound ===
function bogHound(t = 0, atk = -1) {
  const H = mat('stone', 0, 1, 3, 5), HD = mat('stone', 3, 5, 6, 8), SK = mat('bone', 0, 1, 3, 5); // round 271: two steps lighter, the bones showing pale: it sank into the heather
  const F = new Fig(76, 46), gy = 40, s = PV(atk === 0, atk === 1, 0, 0, sin(t * PI / 2)), c = PV(atk === 0, atk === 1, 0, 0, cos(t * PI / 2)), X = PV(atk === 0, atk === 1, -4, 5, 0), y = atk < 0 ? bobAt(t) / 2 : PV(atk === 0, atk === 1, 2, 0, 0);
  const hp = [20 + X * 0.5, 23 + y], ch = [38 + X, 21 + y + (PV(atk === 0, atk === 1, 3, 0, 0))];
  const lg = (r, hind, sw, up, sf) => { const paw = [r[0] + sw + (hind ? -1 : 1), gy - 1.4 - up], k = joint(r, paw, hind ? 8.4 : 8, hind ? 8.8 : 8.4, hind ? -1 : 1), hk = hind ? [k[0] - 2.4, (k[1] + paw[1]) / 2 + 0.6] : null; F.piece(chain([[r[0], r[1], hind ? 3.6 : 2.8], [k[0], k[1], 1.7]]), H, { shift: sf }); F.piece(chain(hk ? [[k[0], k[1], 1.5], [hk[0], hk[1], 1.2], [paw[0], paw[1] - 0.6, 1.1]] : [[k[0], k[1], 1.5], [paw[0], paw[1] - 0.6, 1.1]]), H, { shift: sf }); F.piece(poly([[paw[0] - 1.6, paw[1] - 0.6], [paw[0] + 2.6, paw[1] - 0.2], [paw[0] + 3.2, paw[1] + 1.4], [paw[0] - 1.6, paw[1] + 1.4]]), HD, { shift: 0 }); };
  const L = (k) => atk < 0 ? [sin(t * PI / 2 + k) * 6, Math.max(0, cos(t * PI / 2 + k)) * 2.6] : atk === 1 ? null : [0, 0];
  const fr = atk === 1 ? [[8, 5], [6, 3]] : [L(0), L(2.4)], bk = atk === 1 ? [[-7, 0], [-5, 1]] : [L(PI), L(PI + 2.4)];
  lg([ch[0] + 2, ch[1] + 4], false, ...fr[1], 1); lg([hp[0] + 1, hp[1] + 2], true, ...bk[1], 1);
  F.piece(chain([[hp[0] - 5, hp[1] - 2, 1.4], [hp[0] - 11, hp[1] - 4 + s, 1.2], [hp[0] - 16, hp[1] - 9 + s * 1.6, 0.6]]), H);
  const B = F.piece(poly([[hp[0] - 6, hp[1] - 1], [hp[0] - 3, hp[1] - 5], [hp[0] + 6, hp[1] - 4.4], [ch[0] - 4, ch[1] - 7], [ch[0] + 4, ch[1] - 6], [ch[0] + 6, ch[1] + 1], [ch[0] + 2, ch[1] + 6.4], [ch[0] - 5, ch[1] + 6], [hp[0] + 7, hp[1] + 1.6], [hp[0] - 3, hp[1] + 4]], { smooth: true }), H, { bev: 5 });
  for (let i = 0; i < 5; i++) { const x = ch[0] - 8.6 + i * 2.7, yy = ch[1] - 3; F.line([[x, yy], [x - 0.6, yy + 4], [x + 0.6, yy + 7.6]], 'stone5', B); F.line([[x + 1, yy + 0.4], [x + 0.4, yy + 4], [x + 1.4, yy + 7]], 'bone0', B); }
  for (let i = 0; i < 6; i++) { const p = lerp([hp[0], hp[1] - 5], [ch[0] + 3, ch[1] - 7], i / 5); F.piece(poly([[p[0] - 1.4, p[1] + 1], [p[0] - 2, p[1] - 3.2], [p[0] + 1.8, p[1] + 1]]), SK, { cast: 0 }); }
  // bog weed on the flanks
  for (const [x, yy, l] of [[hp[0] + 1, hp[1] + 2, 6], [hp[0] + 9, hp[1] + 1, 5], [ch[0] - 1, ch[1] + 5, 5]]) F.piece(chain([[x, yy, 1.4], [x - 1, yy + l * 0.6, 1.1], [x - 0.4 + s, yy + l, 0.5]]), C.moss);
  lg([hp[0] - 1.4, hp[1] + 2], true, ...bk[0], 0); lg([ch[0] + 0.6, ch[1] + 4], false, ...fr[0], 0);
  // neck, head: a skull half out of the hide, jaws
  const hx = ch[0] + 12, hy = ch[1] - 7 + (PV(atk === 0, atk === 1, 1, 0, 0)) + s * 0.5, op = PV(atk === 0, atk === 1, 2, 4, 0.6);
  F.piece(chain([[ch[0] + 2, ch[1] - 2, 5], [hx - 2, hy + 1.6, 3.6]]), H); for (const [a, b, r] of [[4, -5.4, 1], [7, -6.4, 0.9]]) F.piece(poly([[ch[0] + a - 2, ch[1] + b + 1.6], [ch[0] + a - 4, ch[1] + b - 2], [ch[0] + a + 1.6, ch[1] + b]]), HD);
  F.piece(poly([[hx, hy + 1.4], [hx + 8, hy + 2.4 + op], [hx + 7, hy + 4 + op], [hx - 1, hy + 4.2]]), C.boneD);
  F.piece(poly([[hx - 4.6, hy + 1], [hx - 3, hy - 4], [hx + 2, hy - 5], [hx + 6, hy - 2.4], [hx + 11, hy - 1.4], [hx + 10.6, hy + 1.4], [hx + 2, hy + 3], [hx - 3, hy + 3.6]], { smooth: true }), SK, { bev: 3 });
  F.piece(poly([[hx - 3, hy - 3], [hx - 8, hy - 8], [hx - 6, hy - 1]]), HD); F.piece(poly([[hx - 0.6, hy - 4], [hx - 4.6, hy - 10], [hx + 1.6, hy - 3.8]]), H);
  { const hl = F.piece(poly([[hx + 1, hy - 3], [hx + 6, hy - 1.4], [hx + 10, hy - 0.4], [hx + 9.4, hy + 2 + op], [hx + 3, hy + 2.4 + op * 0.6], [hx - 0.4, hy + 0.6]], { r: 0.5 }), mat('ink', 1, 0, 0, 0, 0), { flat: true, cast: 0 }); eyes(F, hx + 4, hy + 0.2, { eye: 'holy0', glow: 'holy3', shape: 'far', on: hl, flare: atk === 1 }); }
  return F.frame(28, gy);
}

// ================================================================ dummy ===
function dummy() {
  const F = new Fig(52, 62), cx = 26, gy = 57;
  for (const k of [-1, 1]) F.piece(poly([[cx + k * 1, gy - 9], [cx + k * 3, gy - 9], [cx + k * 12, gy - 1], [cx + k * 9, gy - 0.4]]), C.wood);
  F.piece(rect(cx - 13, gy - 3, 26, 3.6), C.wood, { tex: bands(9, 0, 3) }); for (const d of [-11, 10]) F.dot(cx + d, gy - 2, 'iron0');
  F.piece(rect(cx - 2, 22, 4.4, 34), C.wood, { tex: (x, y) => ((x * 2 + y * 0.2) % 5 < 1 ? 1 : 0) });
  F.piece(rect(cx - 19, 26, 38, 4), C.wood); for (const k of [-1, 1]) { F.piece(chain([[cx + k * 17, 28, 3], [cx + k * 21, 28.6, 2.2]]), C.linen); F.piece(chain([[cx + k * 16, 25.6, 0.9], [cx + k * 16, 30.6, 0.9]]), C.rope); for (const d of [-1, 0, 1]) F.line([[cx + k * 22.6, 28.6 + d], [cx + k * 25, 28.8 + d * 2]], 'gold1'); }
  const B = F.piece(poly([[cx - 9, 25], [cx, 23], [cx + 9, 25], [cx + 10, 34], [cx + 8, 43], [cx, 45], [cx - 8, 43], [cx - 10, 34]], { smooth: true }), C.linen, { bev: 6, tex: (x, y) => ((Math.floor(x) * 7 + Math.floor(y) * 3) % 11 === 0 ? 1 : 0) });
  F.piece(ell([cx + 1, 33.6], 7), C.crimson, { flat: true }); F.piece(ell([cx + 1, 33.6], 4.8), C.white, { flat: true, line: false }); F.piece(ell([cx + 1, 33.6], 2.6), C.crimson, { flat: true, line: false }); F.dot(cx + 0, 32, 'crimson0');
  F.line([[cx - 7.6, 28], [cx - 8, 40]], 'sand3', B); for (let i = 0; i < 5; i++) F.line([[cx - 9, 28.6 + i * 2.6], [cx - 6.8, 29 + i * 2.6]], 'sand4', B);
  F.piece(chain([[cx - 7, 42.6, 1.2], [cx + 7, 42.6, 1.2]]), C.rope); for (const d of [-4, -1, 2, 5]) F.line([[cx + d, 45], [cx + d - 0.6, 48]], 'gold1');
  F.piece(ell([cx + 0.6, 15.6], 6.6, 7), C.sack, { bev: 6 }); F.line([[cx + 2, 9.6], [cx + 1, 14], [cx + 2.4, 18], [cx + 1.4, 21.6]], 'pot4'); for (let i = 0; i < 5; i++) F.line([[cx - 0.6, 11 + i * 2.3], [cx + 4, 10.6 + i * 2.3]], 'pot4'); F.piece(chain([[cx - 4, 22.4, 1.2], [cx + 5, 22.4, 1.2]]), C.rope);
  F.piece(chain([[cx - 1, 9, 1.8], [cx, 5.6, 1], [cx - 1.6, 3.4, 1.4]]), C.sack); F.line([[cx + 1, 8], [cx + 3, 5]], 'gold1');
  return F.frame(cx, gy);
}

// ============================================================== gleaner ===
// The Bone Gleaner: a stooped rag-picker with a goat's skull mask, dragging a sack that spills the bones it gathers.
function gleaner(t = 0, atk = -1) {
  const F = new Fig(94, 70), cx = 52, gy = 64, G = gait(t, atk, 4.6, 2, 5), y = G.B + 1, X = G.lean, s = G.s, bx = cx + X + 2, sh = 36 + y, hip = 48 + y;
  // the sack
  const sx = 21 + (PV(atk === 0, atk === 1, 3, 0, 0)), sy = gy - 11;
  for (const [dx, dy, a] of [[-5, -13, -0.4], [2, -15, 0.2], [7, -12, 0.6]]) { const e = [sx + dx + sin(a) * 8, sy + dy + 4 - cos(a) * 8]; F.piece(chain([[sx + dx * 0.6, sy - 6, 1.1], [...e, 1.1]]), C.bone); F.piece(join(ell([e[0] - 1.2, e[1] - 0.4], 1.5), ell([e[0] + 1.2, e[1]], 1.5)), C.bone); }
  F.piece(poly([[sx - 6, sy - 9], [sx + 7, sy - 9.6], [sx + 13, sy - 1], [sx + 13, sy + 8], [sx + 6, sy + 11.4], [sx - 8, sy + 11.4], [sx - 14, sy + 6], [sx - 12, sy - 3]], { smooth: true }), C.sack, { bev: 7 });
  F.piece(rect(sx - 9, sy - 1, 7, 7), C.brown, { tex: bands(3, 0) }); for (let i = 0; i < 4; i++) { F.dot(sx - 10, sy - 1 + i * 2, 'sand0'); F.dot(sx - 1.6, sy - 1 + i * 2, 'sand0'); F.dot(sx - 8.4 + i * 2, sy - 2, 'sand0'); }
  F.fold([[sx + 4, sy - 7], [sx + 6, sy], [sx + 3, sy + 8]], 1); skullAt(F, sx + 8, sy + 6, 5, { seed: 4, turn: 1 }); F.piece(chain([[sx - 6.4, sy - 8.6, 1.4], [sx + 7, sy - 9, 1.4]]), C.rope);
  const nh = PV(atk === 0, atk === 1, [bx - 9, sh + 9], [bx - 13, sh + 10], [bx - 13, sh + 10]); F.piece(chain([[sx + 6, sy - 9, 1], [nh[0], nh[1], 1]]), C.rope);
  const fh = PV(atk === 0, atk === 1, [bx + 5, sh - 15], [bx + 19, sh + 8], [bx + 14, sh + 12 + s]);
  arm(F, [bx + 6, sh + 2], fh, { sleeve: C.brown, fore: C.linen, wrap: true, r: [3.2, 2.4, 1.9], hand: C.bone, kind: 'claw', hk: 1.2, shift: 0, side: PV(atk === 0, atk === 1, 1, -1, -1) });
  leg(F, [cx + 3, hip], [cx + 3 + G.f.x, gy - 2.4 - G.f.up], { thigh: C.stoneD, shin: C.linen, wrap: true, foot: C.leather, r: [3.4, 2.7, 2.1], shift: 1 });
  leg(F, [cx - 3, hip], [cx - 3 + G.b.x, gy - 2.4 - G.b.up], { thigh: C.stoneD, shin: C.linen, wrap: true, foot: C.leather, r: [3.5, 2.8, 2.1] });
  // a hump of rags in layers
  robe(F, cx, hip - 5, hip + 8, 7, 9.4, C.brownD, { jag: 3, n: 6, sway: -s });
  F.piece(poly([[bx - 11, sh + 6], [bx - 9, sh - 3], [bx - 2, sh - 8], [bx + 6, sh - 5], [bx + 9.4, sh + 3], [bx + 8, sh + 10], [cx + 5, hip + 1], [cx - 7, hip + 1], [bx - 10.6, sh + 12]], { smooth: true }), C.brown, { bev: 6 });
  F.piece(poly([[bx - 12, sh + 4], [bx - 8, sh - 5], [bx - 1, sh - 9], [bx + 6, sh - 6], [bx + 9, sh + 1], [bx + 5, sh + 0.6], [bx + 3, sh + 4], [bx - 0.6, sh + 1], [bx - 3, sh + 6], [bx - 6, sh + 2.4], [bx - 9, sh + 7.4]]), C.rust, { bev: 5 });
  F.piece(chain([[cx - 7, hip - 1, 1.3], [cx + 5.4, hip - 1.4, 1.3]]), C.rope); for (const [d, l] of [[-4, 5], [0, 6.4], [3.4, 4.6]]) { F.line([[cx + d, hip], [cx + d - s * 0.5, hip + l]], 'sand2'); F.piece(chain([[cx + d - s * 0.5, hip + l, 0.9], [cx + d - s, hip + l + 3.4, 0.9]]), C.bone); }
  // the mask: a goat skull with curling horns, in a hood
  const hx = bx + 9.4 + (PV(atk === 0, atk === 1, 0, 1, 0)), hy = sh - 6 + (PV(atk === 0, atk === 1, 0, 2, 0)) + s * 0.4;
  F.piece(poly([[hx - 9, hy + 5], [hx - 8.4, hy - 4], [hx - 3, hy - 8], [hx + 3.6, hy - 6], [hx + 5, hy - 1], [hx + 1, hy + 7], [hx - 4, hy + 9]], { smooth: true }), C.brownD, { bev: 4 });
  F.piece(chain([[hx + 0, hy - 5, 1.9], [hx - 5, hy - 10, 1.8], [hx - 11, hy - 9, 1.5], [hx - 12.4, hy - 4.4, 0.7]]), C.bone, { tex: bands(2, 0.6, 0) });
  F.piece(poly([[hx - 2.6, hy - 4.6], [hx + 3.4, hy - 5.4], [hx + 6, hy - 1], [hx + 8.6, hy + 5], [hx + 7, hy + 8.4], [hx + 3.6, hy + 7.4], [hx - 0.4, hy + 2]], { smooth: true }), C.bone, { bev: 3 });
  F.piece(chain([[hx + 3.4, hy - 5, 1.8], [hx + 0, hy - 11, 1.7], [hx - 5, hy - 13.4, 1.4], [hx - 9, hy - 11.4, 0.7]]), C.bone, { tex: bands(2, 0.6, 1) });
  { const hl = F.piece(poly([[hx + 0, hy - 3.4], [hx + 3.4, hy - 4], [hx + 5.4, hy - 0.4], [hx + 7.4, hy + 5], [hx + 6, hy + 7], [hx + 3, hy + 5.4], [hx + 0.4, hy + 1]], { r: 0.3 }), mat('ink', 1, 0, 0, 0, 0), { flat: true, cast: 0 }); eyes(F, hx + 3.4, hy - 0.6, { eye: 'ember0', glow: 'ember2', shape: 'halves', on: hl, flare: atk === 1 }); }
  arm(F, [bx - 5.0, sh + 3.4], nh, { sleeve: C.brown, fore: C.linen, wrap: true, r: [3.4, 2.6, 2], hand: C.bone, kind: 'fist', side: 1, len: [7, 7] });
  return F.frame(cx, gy);
}

// ============================================================ cinderMoth ===
function cinderMoth(t = 0, atk = -1) {
  const F = new Fig(64, 66), cx = 32, gy = 58, s = PV(atk === 0, atk === 1, 0, 0, sin(t * PI)), X = PV(atk === 0, atk === 1, -2, 4, 0), y = PV(atk === 0, atk === 1, -2, 2, sin(t * PI / 2)), bx = cx + X, by = 30 + y, op = PV(atk === 0, atk === 1, 0.35, -0.5, s * 0.42);
  const EM = mat('ember', 1, 3, 5, 7), DK = mat('shroud', 1, 3, 5, 7), W = (k, sf) => {
    const R = (p) => { const a = -k * op, c = cos(a), q = sin(a), u = p[0] * k * (1 - Math.abs(op) * 0.25), v = p[1]; return [bx + k * 1.4 + u * c - v * q, by + u * q + v * c]; };
    const lo = [[1, 1], [8, 3], [13, 9], [10, 16], [5, 13], [2, 8]].map(R), up = [[1, 0], [5, -10], [13, -16], [19, -14], [18, -6], [12, 1], [5, 4]].map(R);
    const l = F.piece(poly(lo, { smooth: true }), EM, { shift: sf, bev: 2 }); F.piece(poly([[2, 2], [7, 4], [10.6, 9], [8.6, 13], [5, 10.6]].map(R), { smooth: true }), DK, { on: l, line: false }); F.line([R([7, 6]), R([9, 11])], 'ember2', l);
    const u = F.piece(poly(up, { smooth: true }), EM, { shift: sf, bev: 2 }); F.piece(poly([[2, 0], [6, -8.6], [12.6, -13.6], [16.6, -12], [15.6, -6.6], [11, -1], [5, 2]].map(R), { smooth: true }), DK, { on: u, line: false });
    for (const p of [[14, -11], [15, -8], [9, -2]]) F.line([R([3, -0.6]), R(p)], 'shroud4', u);
    F.piece(poly([R([7, -4]), R([8.6, -8]), R([13.4, -12.6]), R([12.6, -8.4]), R([9.4, -4.4])]), C.inkD, { line: 'ember2', cast: 0 }); F.piece(poly([R([5, 0]), R([9, -2.6]), R([13.6, -6]), R([10.4, -1.2])]), C.inkD, { line: 'ember3', cast: 0 }); // round 197: burn holes, not eyespots
    for (const p of [[17, -13], [18, -9], [12, 14], [6, 13]]) { const q = R(p); F.dot(q[0], q[1], 'ember0'); } };
  W(1, 1); W(-1, 0);
  // body: a furred, banded abdomen ending in an ember, a split back, feathered horns
  F.piece(chain([[bx, by + 3, 3], [bx - 0.6 - X * 0.3, by + 9, 2.8], [bx - 1.4 - X * 0.6, by + 15, 1.6]]), C.linen, { tex: bands(3, 0, by) }); F.piece(ell([bx - 1.6 - X * 0.6, by + 17], 1.6, 2), C.ember);
  F.piece(ell([bx, by], 4.2, 4.6), C.white, { bev: 4, tex: (x, y) => ((Math.floor(x) + Math.floor(y) * 2) % 5 === 0 ? 1 : 0) });
  F.line([[bx - 1, by - 4], [bx, by - 1], [bx - 1, by + 3]], 'bone4');
  for (const [k, dx] of [[-1, 1], [1, 2]]) { const a = [bx + 1.6 + k, by - 9], e = [bx + 3 + k * 5 + dx, by - 15 + s]; F.piece(chain([[...a, 0.7], [(a[0] + e[0]) / 2 + k * 1.4, (a[1] + e[1]) / 2, 0.8], [...e, 0.6]]), DK, { cast: 0 }); for (const u of [0.4, 0.7]) { const p = lerp(a, e, u); F.dot(p[0] + k * 2.4, p[1] - 0.6, 'shroud1'); } }
  F.piece(ell([bx + 1.6, by - 6], 4, 3.8), DK, { bev: 3 }); F.piece(ell([bx + 1.8, by - 5.8], 2.8, 2.6), mat('ink', 1, 0, 0, 0, 0), { flat: true, line: false, cast: 0 }); F.line([[bx + 2, by - 8], [bx + 2, by - 5]], 'ember1'); F.dot(bx + 1, by - 5, 'ember3');
  for (const [dx, k] of [[3, 0], [4, 1]]) F.piece(chain([[bx + 2, by + 1 + k * 2, 0.8], [bx + 5 + k, by + 4 + k * 2, 0.7], [bx + 3.4 + k, by + 7 + k * 2, 0.5]]), DK, { cast: 0 });
  return F.frame(cx, gy);
}

// ================================================================ export ===
const walk = (fn) => () => HALF.map((t) => fn(t));
const attack = (fn) => () => blow(fn, 1, () => rear(() => fn(0, 0)));
const MODELS = { risen, crawler, mourner, acolyte, gravewarden, rat, votary, flagellant, cherub, wisp, siltWretch, naveEel, barrowDead, bogHound, gleaner, cinderMoth };
const mon = {};
for (const [id, fn] of Object.entries(MODELS)) {
  const r = reactions(() => fn(0), 0, ['rat', 'crawler', 'naveEel', 'bogHound'].includes(id));
  mon[`${id}_walk`] = walk(fn); mon[`${id}_attack`] = attack(fn); mon[`${id}_hit`] = r.hit; mon[`${id}_die`] = r.die;
}
// The dummy stands still; a hit rocks it on its post, a kill tips it over.
{
  const ref = dummy(), still = () => dummy();
  mon.dummy_walk = () => HALF.map(still);
  mon.dummy_attack = () => [still(), still()];
  mon.dummy_hit = () => [posedFrame(dummy, ref, { rot: -0.22 }), posedFrame(dummy, ref, { rot: 0.12 })];
  mon.dummy_die = () => [posedFrame(dummy, ref, { rot: -0.5 }), posedFrame(dummy, ref, { rot: -1.1, dx: -2 }), posedFrame(dummy, ref, { rot: -PI / 2, dx: -2, dy: 2 })];
}
export default {
  mon_common: mon,
  risen: { walk: walk(risen), attack: attack(risen), ...reactions(() => risen(0)) },
  gravewarden: { walk: walk(gravewarden), attack: attack(gravewarden), ...reactions(() => gravewarden(0)) },
};
