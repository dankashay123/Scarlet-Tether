// Round 193 (the owner's rule): nobody in this game has a face. A head is a shell of bone, skin, wax or iron, broken
// open on darkness (or on light), and all that looks out is a faint glow. What tells one from another is the SHAPE of
// that glow (EYES): slits, crescents, a ring, a cross, too many eyes, one eye. Never draw a nose, a mouth, teeth or a
// white eye with a pupil. When something strikes, the dark in its head stretches and the eyes flare.
import { ell, poly, both, mat } from '../ink.mjs';

// a: the bright heart; b: the glow; c: the last faint light.
export const EYES = {
  slash: ['ba....ab', 'cba..abc', '..b..b..'],
  slits: ['c...c', 'b...b', 'a...a', 'a...a', 'b...b', 'c...c'],
  moons: ['.a.....a.', 'a.......a', 'a.......a', 'b.......b', 'b.......b', '.c.....c.'],
  ring: ['..baab..', '.b....b.', 'a......a', 'a......a', '.b....b.', '..baab..'],
  cross: ['...a...', '...a...', 'cbaaabc', '...a...', '...b...', '...b...', '...c...'],
  bar: ['cbbaaaabbc', '..cbbbbc..'],
  tri: ['...aa...', '...bb...', '........', 'aa....aa', 'bb....bb'],
  column: ['aa', 'bb', '..', 'aa', 'bb', '..', 'ab', 'cc'],
  weep: ['aa...aa', 'ba...ab', '.b....b', '.b....c', '.c.....', '.c....c', '......c'],
  spider: ['a.......', '.....a..', '..b.....', '.......a', 'b...b...', '......b.', '..c.....', '....c...'], // round 197: lights at no two levels (rows of them read as eyes, nose and grin)
  scatter: ['.a.....', '....aa.', '....aa.', 'b......', '...b..b', '.......', '.c..c..'],
  keyhole: ['.ab...ba.', 'ab.....ba', '.b.....b.', '.b.....b.', '..c...c..', '..c...c..'],
  ex: ['a.a...a.a', '.a.....a.', 'b.b...b.b'],
  odd: ['....cba', '.....ab', '......b', 'ab.....', '.ab....', '..b....', '..c....'],
  spiral: ['.baab..', 'b....a.', 'a.ba..a', 'a..a..a', '.a...b.', '..abb..'],
  diamonds: ['..a...a..', '.aba.aba.', '..a...a..', '..c...c..'],
  seam: ['..c..', '..b..', '..a..', '.ba..', '..a..', '..ab.', '..a..', '.b...', '..c..'],
  arch: ['...a.a...', '.a.....a.', '.........', 'b.......b', '.........', 'c.......c'],
  candle: ['...a..', '...a..', '..aa..', '..aab.', '.baab.', '..bb..', '...b..', '...c..'], // round 197: one flame
  drip: ['baaabaaaab', '.b...b..b.', '.c...b....', '.....c....'],
  halves: ['...a', '...a', '..aa', '..b.', '.b..', 'bb..', 'b...', 'c...'],
  twin: ['.....a', '.a...a', '.a..ab', 'ab..ab', 'ab..b.', 'b...b.', 'c...c.'],
  pipes: ['..a....', '..a.a..', 'a.a.a..', 'a.b.a.a', 'b.b.b.a', 'b.c.b.b', 'c...c.b', '......c'], // the Organist: pipes of light, no two as long
  ash: ['...a...', '...a...', '..ab...', '...b..a', 'a..bba.', '.abb...', '...b...', '..c....', '...c...'], // the Ash Widow: a branching crack of fire
  broken: ['..aaa..', '.a...b.', 'a......', 'a......', 'b.....c', '.b...c.', '..bbc..'],
  far: ['a....a', 'b....b'],
  curl: ['b...b', 'a...a', '.a.a.', '..b..', '.a.a.', 'a...a', 'b...b', '.b.b.', '..c..'], // round 201, the Leechwife: two threads of light wound round each other
};
// Bigger by one and a half (Scale3x, then two rows of three), for a Warden's head: the edges stay clean.
function grow(rows) {
  const h = rows.length, w = Math.max(...rows.map((r) => r.length)), g = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '.' : rows[y][x] ?? '.'), big = Array.from({ length: h * 2 }, () => Array(w * 2).fill('.'));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const B = g(x, y - 1), D = g(x - 1, y), E = g(x, y), F = g(x + 1, y), H = g(x, y + 1); let o = [E, E, E, E]; if (B !== H && D !== F) o = [D === B ? D : E, B === F ? F : E, D === H ? D : E, H === F ? F : E]; o.forEach((c, i) => { big[y * 2 + (i >> 1)][x * 2 + (i % 2)] = c; }); }
  return big.map((r) => r.join(''));
}
for (const k of Object.keys(EYES)) EYES[k + '*'] = grow(EYES[k]);
// The glow, centred on (x, y). o: eye, glow, faint (palette names), shape, big, flare (a strike: the faint light
// burns as bright as the rest), dim (barely there).
export function eyes(F, x, y, o = {}) {
  const e = o.eye || 'gold0', g = o.glow || 'ember2', m = g.match(/^([a-z]+)(\d)/), f = o.faint || (m ? `${m[1]}${Math.min(4, +m[2] + 2)}` : g), art = EYES[(o.shape || 'slash') + (o.big ? '*' : '')], w = art[0].length;
  const soft = !o.flare && /0$/.test(e) && e !== 'cloth0' ? e.replace(/0$/, '1') : e;
  const key = o.dim ? { a: g, b: f, c: 'ink3' } : o.flare ? { a: e, b: e, c: g } : { a: soft, b: g, c: f };
  F.stamp(Math.round(x - w / 2), Math.round(y - art.length / 2), art, key, { on: o.on });
}
// The head shells: [width, height, how far the jaw narrows, how flat the crown is].
const HEAD = { skull: [15, 18, 0.5, 0.2], brute: [17, 18, 0.86, 0.5], ghoul: [15, 18, 0.45, 0.1], drowned: [15, 18, 0.6, 0.2], mask: [13, 19, 0.35, 0.3], miser: [14, 18, 0.5, 0.2], waxen: [14, 18, 0.7, 0.1], calm: [14, 19, 0.55, 0.15], skullB: [23, 27, 0.5, 0.2], drownedB: [23, 27, 0.6, 0.25], waxB: [23, 27, 0.7, 0.2], sewn: [19, 25, 0.5, 0.2] };
const VOID = mat('ink', 2, 1, 1, 0, 0), GLOWS = mat('cloth', 0, 0, 0, 1, 2);
function shell(x, y, w, h, jaw, flat, long) {
  const H = h + long, j = w * jaw * 0.5, c = x + w * 0.52;
  return [[x + w * 0.24, y + flat], [x + w * 0.5, y - 0.4], [x + w * 0.8, y + flat + 0.4], [x + w, y + h * 0.26], [x + w * 0.98, y + h * 0.5], [c + j + 1, y + H * 0.8], [c + j * 0.7 + 0.6, y + H], [c - j * 0.8, y + H * 0.98], [c - j - 0.8, y + H * 0.78], [x + w * 0.04, y + h * 0.56], [x, y + h * 0.3]];
}
// A head with its top left at (x, y). M: what the shell is made of. o: eye, glow, shape (see eyes), open: the strike
// (the dark stretches by that much), shade: the brow in shadow, light: lit from inside instead of dark, thin: how
// much shell shows, dim, crack (a split running up from the dark), on.
export function face(F, name, x, y, M, o = {}) {
  const big = name.endsWith('*'), base = name.replace('*', ''), small = !HEAD[base], [w0, h0, jaw, flat] = HEAD[small ? base.replace('S', '') : base] || [11, 12, 0.6, 0.2], k = big ? 1.5 : small ? 0.76 : 1, w = w0 * k, h = h0 * k, long = (o.open || 0) * (big ? 1 : 0.8), top = o.from ? 1 : 0;
  const S = shell(x + 0.5, y + 1 + top, w, h - top, jaw, flat, long), sh = poly(S, { smooth: true }), id = F.piece(sh, M, { on: o.on, line: o.line === false ? undefined : undefined, shift: o.shade ? 1 : 0, bev: 2.6 * k });
  // The hole: the face itself, off to the right, its edge broken.
  const t = (o.thin ?? 1) * (small ? 1.3 : 2.1 * k), cx = x + w * 0.58, cy = y + 1 + h * 0.54 + long * 0.45, rx = Math.max(2.6, w * 0.47 - t * 0.7), ry = h * 0.42 + long * 0.55 - t * 0.35;
  const n = 14, P = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, r = 1 + (small ? 0.05 : 0.09) * Math.sin(i * 2.4 + w); return [cx + Math.cos(a) * rx * r * (Math.sin(a) > 0.3 ? 0.86 : 1), cy + Math.sin(a) * ry * r]; });
  const V = F.piece(both(poly(P), { ...sh, d: (a, b) => sh.d(a, b) + 0.9 }), o.light ? GLOWS : VOID, { on: id, cast: 0, bev: 3 * k, line: undefined });
  if (o.crack !== false && !small) { const p = [cx - rx * 0.2, cy - ry]; F.line([p, [p[0] - 1.4 * k, p[1] - 1.6 * k], [p[0] - 0.6 * k, p[1] - 3 * k]], 'ink1', id); }
  if (o.shape !== 'none') eyes(F, cx + 0.4, cy - ry * 0.1 - long * 0.3, { ...o, on: o.over ? undefined : V, big: big || h0 > 22 || o.big, flare: o.open > 0, ...(o.light ? { eye: 'ink1', glow: 'stone4', faint: 'stone2' } : {}) });
  return { id, hole: V, c: [cx, cy], rx, ry };
}
