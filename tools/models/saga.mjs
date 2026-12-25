// Round 218: the three other Saints' own stories (sheet `rival`): the torn register (`leaf`: whole, taken), Ilse's red glass (`shard`), the
// last window standing by itself in a room (`lastwin`: three panes missing, whole, the hood turned left, right), and the dead Saint two of them quarrel over
// (`fallen`: as they found it, under a sheet).
import { Fig, chain, ell, poly, rect, ring, mat, C, hand, PI, sin, cos } from './kit.mjs';

const RED = mat('crimson', 3, 4, 5, 6, 7), REDD = mat('crimson', 5, 6, 7, 8, 8), LINEN = mat('cloth', 2, 3, 4, 6, 7), STONE = mat('stone', 3, 4, 5, 6, 7), STONED = mat('stone', 5, 6, 7, 8, 8), LEAD = mat('iron', 6, 7, 8, 8, 8), PAPER = mat('bone', 1, 2, 3, 4, 6), HIDE = mat('wood', 4, 5, 6, 7, 8), WAX = mat('bone', 1, 2, 3, 5, 6), PIT = mat('ink', 0, 0, 0, 0, 0);
const FL = { flat: true, cast: 0 };
// The Choir's register, thrown open on a fallen kneeler: one leaf stands up out of it.
function leaf(taken) {
  const F = new Fig(64, 56), g = 48; F.piece(poly([[8, g], [10, g - 13], [54, g - 13], [57, g]]), STONED, { bev: 3 }); F.piece(poly([[9, g - 12], [13, g - 21], [51, g - 21], [55, g - 12]]), STONE, { bev: 2, shift: 0 }); F.fold([[22, g - 11], [24, g - 5], [21, g - 1]], 2); F.fold([[43, g - 11], [41, g - 6]], 1);
  F.piece(poly([[14, g - 15], [31, g - 13.4], [32, g - 13.4], [50, g - 15], [48, g - 24], [32, g - 22], [31, g - 22], [17, g - 24]]), HIDE, { bev: 1.4 }); F.piece(poly([[16, g - 16.4], [31, g - 15], [31, g - 22.6], [18.4, g - 24]]), PAPER, { cast: 1 }); F.piece(poly([[32.4, g - 15], [48, g - 16.4], [46, g - 24], [32.4, g - 22.6]]), PAPER, { cast: 1 });
  for (let i = 0; i < 3; i++) { F.line([[20 - i * 0.4, g - 21.6 + i * 2], [28, g - 20.6 + i * 2]], 'bone6'); F.line([[35, g - 20.6 + i * 2], [44 + i * 0.4, g - 21.6 + i * 2]], i === 1 ? 'crimson4' : 'bone6'); }
  if (!taken) { F.piece(poly([[31.4, g - 20], [33, g - 37], [36, g - 41], [44, g - 38.6], [47, g - 34], [43.4, g - 27], [39, g - 21]], { r: 1 }), PAPER, { bev: 2 }); for (let i = 0; i < 4; i++) F.line([[35.4 + i * 0.4, g - 37 + i * 3.6], [42.6 + (i === 1 ? 1 : -i * 0.6), g - 35.4 + i * 3.4]], i === 3 ? 'crimson4' : 'bone6'); } else for (const x of [30, 32, 34]) F.line([[x, g - 20], [x + 1, g - 23]], 'bone3');
  F.piece(rect(10, g - 30, 5, 10), WAX, { cast: 0 }); F.line([[12, g - 31], [12, g - 33]], 'ink1'); F.piece(poly([[9, g - 20], [16, g - 20], [17, g - 18], [8, g - 18]]), WAX, FL); return F.frame(32, g);
}
// A splinter of red glass, a hand long, leaning in its own light.
function shard() { const F = new Fig(28, 28), g = 22, G = mat('crimson', 0, 1, 3, 4, 6); F.piece(poly([[7, g], [5, g - 8], [12, g - 18], [19, g - 13], [21, g - 3], [15, g + 1]]), G, { bev: 3 }); F.fold([[12, g - 17], [13, g - 8], [9, g - 1]], -2); F.fold([[13, g - 8], [20, g - 4]], 1); F.line([[8, g - 8], [12, g - 14]], 'crimson0'); return F.frame(13, g); }
// The window: a pointed frame of worn stone on its own sill, lead lines, a hooded figure in red with a bell rope in its hand. Behind it, water and
// people walking into it, seen as small dark arches.
function lastwin(whole, turn = 0) {
  const W = 104, H = 136, F = new Fig(W, H), g = 126, m = 52, arch = (r, top, foot) => { const P = [[m - r, foot], [m - r, top + r * 1.1]]; for (let i = 1; i < 8; i++) { const u = i / 8; P.push([m - r * cos(u * PI / 2), top + r * 1.1 * (1 - sin(u * PI / 2))]); } P.push([m, top - 3]); for (let i = 7; i > 0; i--) { const u = i / 8; P.push([m + r * cos(u * PI / 2), top + r * 1.1 * (1 - sin(u * PI / 2))]); } P.push([m + r, top + r * 1.1], [m + r, foot]); return P; };
  F.piece(poly([[m - 44, g], [m - 42, g - 9], [m + 42, g - 9], [m + 44, g]]), STONED, { bev: 3 }); F.piece(poly([[m - 42, g - 8], [m - 38, g - 16], [m + 38, g - 16], [m + 42, g - 8]]), STONE, { bev: 2 });
  F.piece(poly(arch(37, 10, g - 14)), STONE, { bev: 5, tex: (x, y) => ((Math.floor(y / 13) * 13 === Math.floor(y) || (Math.floor(y / 13) % 2 ? Math.abs(x - 19) < 0.8 || Math.abs(x - 85) < 0.8 : false)) ? -1.4 : 0) }); F.piece(poly(arch(28, 20, g - 17)), PIT, { cast: 0 });
  const glass = (P, r, a, b = {}) => F.piece(poly(P), mat(r, a, a, a + 1, a + 2, a + 3), { bev: 2, cast: 0, line: 'ink0', ...b }), Y = (y) => g - y;
  // sky and water behind, in uneven panes
  glass([[25, Y(62)], [40, Y(66)], [38, Y(90)], [30, Y(92)], [25, Y(80)]], 'sea', 4); glass([[31, Y(93)], [39, Y(91)], [46, Y(101)], [45, Y(107)], [38, Y(102)]], 'slate', 3); glass([[79, Y(62)], [64, Y(66)], [66, Y(90)], [74, Y(92)], [79, Y(80)]], 'sea', 4); glass([[73, Y(93)], [65, Y(91)], [58, Y(101)], [59, Y(107)], [66, Y(102)]], 'slate', 3); glass([[47, Y(102)], [57, Y(102)], [57, Y(108)], [52, Y(110)], [47, Y(108)]], 'gold', 2);
  glass([[25, Y(18)], [37, Y(18)], [38, Y(38)], [25, Y(41)]], 'sea', 5); glass([[25, Y(42)], [38, Y(39)], [40, Y(65)], [25, Y(61)]], 'teal', 5); glass([[79, Y(18)], [67, Y(18)], [66, Y(38)], [79, Y(41)]], 'sea', 5); glass([[79, Y(42)], [66, Y(39)], [64, Y(65)], [79, Y(61)]], 'teal', 5);
  for (const [x, y] of [[29, 20], [34, 22], [70, 22], [75, 20], [31, 46], [73, 47]]) { F.piece(poly([[x - 2, Y(y)], [x - 2, Y(y + 6)], [x, Y(y + 9)], [x + 2, Y(y + 6)], [x + 2, Y(y)]]), PIT, { ...FL, line: false }); }
  // the figure
  glass([[38, Y(18)], [51, Y(18)], [51, Y(50)], [42, Y(48)]], 'crimson', 3); glass([[53, Y(18)], [66, Y(18)], [62, Y(48)], [53, Y(50)]], 'crimson', 4);
  const HOLE = [[41, Y(50)], [52, Y(52)], [52, Y(72)], [43, Y(70)]], HOOD = [[42, Y(72)], [46, Y(88)], [52, Y(94)], [58, Y(88)], [62, Y(72)], [52, Y(74)]], HAND = [[63, Y(49)], [53, Y(52)], [53, Y(72)], [61, Y(70)], [65, Y(62)]];
  if (whole) { glass(HOLE, 'crimson', 2); glass(HAND, 'crimson', 3); glass(HOOD, 'crimson', 2); F.piece(poly([[47, Y(76)], [48, Y(84)], [52, Y(88)], [56, Y(84)], [57, Y(76)], [52, Y(77)]].map(([x, y]) => [52 + (x - 52) * (turn ? 0.8 : 1) + turn * 3, y])), PIT, { ...FL }); F.piece(chain([[60, Y(66), 1.7], [64, Y(76), 1.5], [64, Y(82), 1.7]]), WAX, { cast: 0 }); F.line([[64, Y(104)], [64, Y(20)]], 'gold2'); F.line([[65, Y(80)], [65, Y(20)]], 'gold5'); F.piece(ring([52, Y(86)], 11, 11, 1), mat('gold', 0, 1, 2, 3, 4), { cast: 0 }); }
  else for (const P of [HOLE, HAND, HOOD]) { for (const [a, b] of [[0, 1], [2, 3]]) F.line([P[a], P[b]], 'iron7'); }
  for (const [x, w] of [[14, 7], [24, 5], [86, 6]]) F.piece(poly([[x - w / 2, g + 2], [x - w / 3, g - 4], [x + w / 3, g - 5], [x + w / 2, g + 1]]), STONE, { bev: 1.6 }); return F.frame(m, g);
}
// Another of ours, on its back: the red robe, the hands put together, the broken halo beside the hood. `v` 1: under a sheet.
function fallen(v) {
  const F = new Fig(92, 44), g = 36; F.piece(ell([46, g + 1], 40, 5), mat('ink', 3, 2, 2, 1, 1), { ...FL, line: false }); if (!v) F.piece(ell([40, g + 2], 22, 4), mat('blood', 5, 6, 7, 8, 8), { ...FL, line: false });
  if (v) { F.piece(poly([[8, g + 2], [10, g - 7], [18, g - 13], [27, g - 10], [44, g - 13], [58, g - 9], [74, g - 9], [84, g - 4], [86, g + 3], [60, g + 5], [34, g + 4]], { smooth: true }), LINEN, { bev: 6 }); for (const P of [[[27, g - 9], [30, g - 2], [26, g + 3]], [[45, g - 12], [48, g - 4], [46, g + 3]], [[62, g - 8], [60, g - 2], [64, g + 3]]]) F.fold(P, 1); F.fold([[14, g - 9], [21, g - 5], [20, g + 1]], 1); return F.frame(46, g + 4); }
  F.piece(ring([10, g - 1], 8, 3.4, 1.4), mat('gold', 2, 3, 4, 5, 7), { cast: 0 }); F.limb(() => { F.piece(chain([[62, g - 3, 4.4], [76, g - 1, 3.4]]), REDD); F.piece(chain([[76, g - 1, 3], [84, g - 4, 2.8], [85, g - 8, 2.4]]), C.leather); F.piece(chain([[62, g - 6, 4.4], [75, g - 5, 3.4]]), REDD); F.piece(chain([[75, g - 5, 3], [81, g - 8, 2.8], [81, g - 12, 2.4]]), C.leather); });
  F.piece(poly([[24, g + 1], [23, g - 9], [32, g - 14], [46, g - 14], [62, g - 11], [71, g - 6], [71, g + 2], [48, g + 4]], { smooth: true }), RED, { bev: 6 }); F.fold([[44, g - 12], [52, g - 4], [66, g - 2]], 1); F.fold([[36, g - 11], [44, g - 1], [58, g + 2]], 1); F.fold([[50, g - 12], [60, g - 7], [69, g - 5]], 1);
  F.piece(poly([[10, g + 1], [9, g - 8], [15, g - 14], [23, g - 13], [28, g - 7], [27, g + 2], [18, g + 3]], { smooth: true }), RED, { bev: 4 }); F.piece(ell([16.6, g - 7], 4.6, 5, 0.2), PIT, FL); F.piece(chain([[26, g - 10, 3.4], [34, g - 6, 3], [41, g - 8, 2.6]]), RED); hand(F, [43.6, g - 9], C.bone, 'open', -0.2, { k: 0.8 }); F.piece(chain([[42, g - 12, 1.2], [44, g - 5, 1.2]]), C.rope, { cast: 0 });
  return F.frame(46, g + 4);
}
export default { rival: { leaf: () => [leaf(0), leaf(1)], shard: () => [shard()], lastwin: () => [lastwin(false), lastwin(true), lastwin(true, -1), lastwin(true, 1)], fallen: () => [fallen(0), fallen(1)] } };
