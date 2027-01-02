// Props in 3/4 view, the Otherworld Legends way: every piece of furniture is
// tilted back so its lit top shows above a darker front face. Models are
// built with the ground at y = G and their depth centred on z = 0; render()
// tilts them about the ground line and lifts them so the front edge sits on
// the frame floor. Also the leftovers from the old hand-drawn art: floor
// splats, spawn mounds, candles, gibs, cobwebs and the HUD buttons.
import { mir } from '../mirror.mjs';
import { medal, badge, HUD_G, TILE_G, RITE_G, PASS_G, TAL_G, VOW_G, seal } from './glyphs.mjs';
import { getModelK } from '../sdf.mjs';
import { blobs } from './vfx.mjs';
import { IDX, FINE } from '../palette.mjs';

function hash(x, y, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const put = (f, x, y, name) => { x = Math.round(x * getModelK()); y = Math.round(y * getModelK()); if (x >= 0 && y >= 0 && x < f.w && y < f.h) f.px[y * f.w + x] = IDX[name]; };

// ---------------------------------------------------------- floor bits ---
// Blood pooled on the floor, lit as a wet dome.
function splat(i) {
  const W = 34, H = 22, balls = [];
  const n = [5, 7, 9][i];
  for (let k = 0; k < n; k++) { const an = hash(i, k) * 6.3, dd = k === 0 ? 0 : 3 + hash(k, i, 2) * 9; balls.push([17 + Math.cos(an) * dd * 1.3, 11 + Math.sin(an) * dd * 0.6, k === 0 ? 5 : 1.6 + hash(k, 3, i) * 2.4]); }
  const f = blobs(W, H, balls, { ramp: 'blood', min: 3, max: 8, outline: null, bias: -0.35, k: 0.6 });
  put(f, 15, 9, 'blood0'); put(f, 16, 9, 'blood1');
  return f;
}
// The earth a buried thing claws out of.
function mound(i) {
  const W = 24, H = 15, balls = [[12, 10, [4, 6, 7][i]], [8, 11, [2.5, 4, 5][i]], [16, 11, [2.5, 4, 4.6][i]]];
  const f = blobs(W, H, balls, { ramp: 'dirt' in FINE ? 'dirt' : 'shroud', min: 1, max: 7, outline: 'ink', bias: 0.05, k: 1 });
  for (let k = 0; k < 3 + i * 2; k++) put(f, 5 + hash(k, i) * 14, 6 + hash(i, k) * 7, hash(k, 9) < 0.5 ? 'stone2' : 'bone3');
  if (i === 2) for (const [x, y] of [[11, 4], [12, 3], [13, 4]]) put(f, x, y, 'rot2');
  return f;
}
// Cobweb for a room corner: threads radiating from the corner, sagging rings.
function web() {
  const f = { w: 18, h: 18, px: new Int16Array(18 * 18).fill(-1) };
  const rays = [0.08, 0.45, 0.85, 1.25, 1.5];
  for (const a of rays) for (let r = 0; r < 18; r += 0.5) put(f, Math.cos(a) * r, Math.sin(a) * r, r < 10 ? 'cloth2' : 'cloth3');
  for (const R0 of [5, 9, 13]) for (let k = 0; k < rays.length - 1; k++) {
    const a0 = rays[k], a1 = rays[k + 1];
    for (let t = 0; t <= 1; t += 0.04) { const a = a0 + (a1 - a0) * t, sag = Math.sin(t * Math.PI) * R0 * 0.12, r = R0 - sag; put(f, Math.cos(a) * r, Math.sin(a) * r, R0 < 10 ? 'cloth1' : 'cloth3'); }
  }
  put(f, 6, 4, 'ink1'); put(f, 6, 5, 'ink2');
  return f;
}

// ---------------------------------------------------------- HUD buttons ---
// Pale discs with a lit rim and a bold ink glyph, like Otherworld Legends.
// ------------------------------------------------------- window frames ---
// Round 198: the glyphs and the carved discs they sit on are in glyphs.mjs, mirrored left to right.
const FS = ['0', '0h', '1', '1h', '2', '2h', '3', '3h', '4'];
const fine = (ramp, t) => ramp + FS[Math.max(0, Math.min(8, Math.round(t)))];
const ih = (x, y, k = 0) => { let h = (x * 374761393 + y * 668265263 + k * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Round 115: a gold bezel laid over every HUD button (the game draws `bezel<size>` on top of a rite icon; HUD buttons of
// their own are built with it, `hudButton`). Round 193: old gold, notched, with four claws.
function bezel(size) {
  const f = { w: size, h: size, px: new Int16Array(size * size).fill(-1) }, c = size / 2, r = size / 2 - 0.6;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d > r + 0.1) continue; const a = Math.atan2(dy, Math.abs(dx)) * 2 / Math.PI, q = Math.abs(a - Math.round(a)), claw = q < 0.075 && d > r - 6.4, notch = Math.abs(a * 4 - Math.round(a * 4)) < 0.1;
    if (!(d > r - 4.4 || claw)) continue; const l = dy / d;
    if (d > r - 1 || (d <= r - 3.4 && !claw) || (claw && d <= r - 5.6)) { put(f, x, y, 'outline'); continue; }
    put(f, x, y, notch && !claw ? 'gold4' : fine('gold', 4.4 + l * 2.2 + (d < r - 2.2 ? 1.4 : -0.6) + (ih(Math.floor(Math.abs(dx)), y, 2) > 0.88 ? 1.2 : 0)));
  }
  return f;
}
function hudButton(size, glyph) {
  const f = medal(size, glyph, 'hud', { rimW: 4, k: 0.98 }), b = bezel(size);
  for (let i = 0; i < f.px.length; i++) if (b.px[i] >= 0) f.px[i] = b.px[i];
  return f;
}
// Map badges for the town map. Order matches MAP_BADGES in index.html.
export const MAP_BADGES = [
  ['gate', 'stone'], ['market', 'gold'], ['plush', 'crimson'], ['tavern', 'wood'], ['forge', 'ember'], ['acre', 'moss'], ['descend', 'violet'],
  ['rift', 'blood'], ['lock', 'iron'], ['npc', 'teal'], ['board', 'sand'], ['relic', 'slate'], ['pool', 'violet'], ['saint', 'crimson'], ['ench', 'violet'],
];
const SET_BADGES = [['nails', 'crimson'], ['stride', 'ember'], ['font', 'holy'], ['confessor', 'slate'], ['choir', 'gold'], ['reliquary', 'violet'], ['iron', 'slate'], ['road', 'sand'], ['alms', 'moss'], ['gaol', 'blood'], ['bell', 'teal'], ['glass', 'holy'], ['psalter', 'crimson'], ['lantern', 'ember'], ['thorn', 'rot'], ['cinder', 'ember'], ['anvil', 'iron'], ['vein', 'crimson'], ['furnace', 'gold'], ['redchain', 'blood'], ['apron', 'sand'], ['bough', 'blood'], ['pruning', 'pine'], ['hive', 'gold'], ['heartwood', 'crimson'],
  ['vaultcoat', 'bone'], ['stakes', 'moss'], ['lights', 'violet'], ['bonewall', 'iron'], ['rattle', 'sand'], ['dice', 'brick'], ['sowing', 'blood'], ['wcloth', 'crimson'], ['carving', 'slate'], ['flames3', 'ember'], ['hsilver', 'iron'], ['fbones', 'bone']]; // rounds 252, 282
// Icon ids by colour, in the order of the lists in index.html: PASSIVES, TAL_LEGENDS (four a tree) and TAL_NODES.
const of = (ramp, ids) => ids.split(' ').map((id) => [id, ramp]);
export const PASS_ICONS = [...of('crimson', 'answer firstblood close kindling zealfury headsman'),
  ...of('holy', 'hide secondwind stillwater ironvigil mending'),
  ...of('gold', 'pace devout fontstep gravesense coin'),
  ...of('crimson', 'bloodtithe hunter breaker burst'),
  ...of('holy', 'laststand deft'),
  ...of('gold', 'shrine sense'),
  // Round 232: the Bloodsmith's own, in the order of SPASS in index.html.
  ...of('crimson', 'serrated gushing domino tasteiron clotshrap bloodharvest'), ...of('ember', 'doorstep vessel boiling valve widecleave glassfurn'), ...of('iron', 'clots razor momentum slag tempered anvilheart'), ...of('gold', 'rhythm siphon overpress steam redfrenzy endless'),
  // Round 252: the Ossuarist's own, 48 to 71: the bounce, the hood-lights, the stakes, luck and speed.
  ...of('bone', 'ivory hurry seekers carom forked leadcore'), ...of('ember', 'crowdhalo pinpricks sparkloose lightward brighthood warmlight'), ...of('sea', 'twinstakes resonant brittle tether holdground taxman'), ...of('violet', 'fracture luckythrow footpad quicksling loadeddice finalcount')];
export const TAL_ICONS = [...of('crimson', 'greatbolt mark frenzy cull'),
  ...of('holy', 'bloodrush unbroken aegis fleet'),
  ...of('gold', 'brimming cadence choir sanctuary')];
// Round 198: the Calling's legendary ends, four a class (CALL_LEGENDS in index.html, the same order).
export const CALL_ICONS = [...of('crimson', 'c_sbrand c_scenser c_slong c_szeal'), ...of('moss', 'c_mcrush c_mbulwark c_mready c_mzeal'), ...of('violet', 'c_ashard c_aquick c_award c_apierce'), ...of('blood', 'c_bhammer c_biron c_bsurge c_bnail'),
  ...of('sea', 'c_lbounce c_lsliver c_ltithe c_llight'), ...of('sea', 'c_lwrist c_lweight c_lgrave c_lnames')]; // round 252: the ends are 16 to 19, the plain nodes 20 to 23
export const TAL_NODE_ICONS = [...of('crimson', 'might brawn force edge ruin quick pierce swift precise steady heavy keen brutal zeal zealflame zealstorm onslaught execute cruel bane finisher giant'),
  ...of('holy', 'vigour hale hearty orbs feast mend lifeblood warding guard steadfast resolve bastion deft poise calm feet quickdash swiftfoot stride windstep'),
  ...of('gold', 'ritepower surge torrent flood piety chant ardour devout prayer again quicken tempo reckon doom herald fortune purse grace blessing mercy')];
// A rite's icon: 40 px, its Reckonings 44, in the colour of the set it belongs to.
const PEN = new Set('penance pillars font volley pilgrim greatpen tolling hammer deluge hundredblows pyre verdict shattered cathedral hundredshards relicpyre reliquaryfont relicjudge hunger ironshrine monsoon forgeheart nailfield openfurnace brokenseal ribdome glassfall fourposts collection deadodds'.split(' '));
const RITE_SET = { font: 'flask wave asperse font',
  nails: 'storm nailring volley',
  stride: 'step ward pilgrim',
  confessor: 'brand chain shackle greatpen',
  choir: 'hymn censer penance pillars',
  alms: 'smite undertow wellspring deluge',
  iron: 'nailburst shards hundredblows',
  road: 'charge vow pyre',
  gaol: 'shackleblow hook chainsweep verdict',
  bell: 'cinderslam toll tolling hammer',
  reliquary: 'svolley snova sward votive shattered cathedral',
  psalter: 'consecrate mending reliquaryfont',
  glass: 'shrapnel splinter hundredshards',
  thorn: 'flight shardchain relicpyre',
  lantern: 'emberrelic shardknell relicjudge',
  cinder: 'dropham lance hunger', anvil: 'anvilrush carapace ironshrine', vein: 'boilstride saws monsoon', furnace: 'redrush spikenova forgeheart', redchain: 'redhook leash nailfield', apron: 'effigy bleedout openfurnace',
  bough: 'blossom', pruning: 'shearing', hive: 'swarm', heartwood: 'deeproots',
  vaultcoat: 'boxswap jawbone brokenseal', stakes: 'vault leadshot ribdome', lights: 'seals glassfan glassfall', bonewall: 'palisade skullburst fourposts', rattle: 'spurs vents collection', dice: 'bonedust bolas deadodds', sowing: 'redseed' }; // round 252 // round 240: found in the Red Orchard

// The joystick ring (round 201): a dark well in a thin iron hoop, a nail's point at each quarter and a stud between them.
function ring() {
  const S = 78, f = { w: S, h: S, px: new Int16Array(S * S).fill(-1) }, c = S / 2;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy), l = dy / (d + 0.01); if (d > 38.6) continue; const k = Math.abs(Math.abs(dx) - Math.abs(dy)) < 2.2;
    if (d > 37.6 || (d < 34.4 && d > 33.4)) put(f, x, y, 'outline'); else if (d >= 34.4) put(f, x, y, k ? l < 0 ? 'gold0' : 'gold2' : l < -0.45 ? 'iron1' : l < 0.35 ? 'iron2' : 'iron3'); else if ((x + y) % 2 && d > 31.4) put(f, x, y, 'ink1'); }
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) for (let k = 0; k < 9; k++) { const h = k < 3 ? 2 : k < 6 ? 1 : 0; for (let u = -h - 1; u <= h + 1; u++) { const bx = c - 0.5 + dx * (33 - k) + (dy ? u : 0), by = c - 0.5 + dy * (33 - k) + (dx ? u : 0); put(f, bx, by, Math.abs(u) > h ? 'outline' : u < 0 ? 'iron0' : u ? 'iron3' : 'iron1'); } }
  return f;
}

const VOW_WAX = ['gold', 'crimson', 'violet', 'violet', 'gold', 'crimson', 'crimson', 'crimson', 'gold', 'violet']; // the wax says how hard it is to keep: 1 crimson, 2 violet, 3 gold
export default {
  loot: {
    web: () => [web()],
  },
  fx: {
    splat: () => [0, 1, 2].map(splat), mound: () => [0, 1, 2].map(mound),
  },
  ui: {
    ...Object.fromEntries(Object.entries(RITE_SET).flatMap(([set, ids]) => ids.split(' ').map((id) => [id, () => [medal(PEN.has(id) ? 44 : 40, RITE_G[id], set)]]))),
    badge: () => MAP_BADGES.map(([g, ramp]) => badge(15, ramp, g)), badgeBig: () => MAP_BADGES.map(([g, ramp]) => badge(23, ramp, g)),
    ...Object.fromEntries(SET_BADGES.map(([g, ramp]) => [`set_${g}`, () => [badge(23, ramp, g)]])),
    vow: () => VOW_G.flatMap((g, i) => [0, 1, 2].map((k) => seal(26, g, VOW_WAX[i], k))), vow_s: () => VOW_G.flatMap((g, i) => [0, 1].map((k) => seal(15, g, VOW_WAX[i], k))), // round 213
    passive: () => PASS_ICONS.map(([id, ramp]) => medal(23, PASS_G[id], ramp)),
    talent: () => TAL_ICONS.map(([id, ramp]) => medal(29, TAL_G[id], ramp)),
    talcall: () => CALL_ICONS.map(([id, ramp]) => medal(29, TAL_G[id], ramp)),
    talnode: () => TAL_NODE_ICONS.map(([id, ramp]) => medal(23, TAL_G[id], ramp)),
    // The pause screen's tiles, the two auto icons beside the minimap (off, on) and the sound switch.
    ...Object.fromEntries(Object.entries({ bag: 'choir', map: 'road', wounds: 'gaol', story: 'hud', codex: 'crimson', guide: 'holy', shop: 'violet', news: 'gold', settings: 'iron', auto: 'bell', dev: 'thorn', layout: 'iron', resume: 'gold', kin: 'bell', sound: 'hud', muted: 'gaol', portal: 'alms' }).map(([k, r]) => [`tile_${k}`, () => [medal(30, TILE_G[k], r)]])),
    tile_rites: () => [medal(30, RITE_G.storm, 'nails')], tile_ritesm: () => [medal(30, RITE_G.smite, 'alms')], tile_ritesa: () => [medal(30, RITE_G.svolley, 'reliquary')], tile_ritesb: () => [medal(30, RITE_G.dropham, 'vein')], tile_ritesl: () => [medal(30, RITE_G.jawbone, 'vaultcoat')],
    auto_play: () => ['off', 'alms'].map((r) => medal(20, TILE_G.resume, r)), auto_wounds: () => ['off', 'gaol'].map((r) => medal(20, TILE_G.wounds, r)),
    sound: () => [medal(24, TILE_G.sound, 'hud')], muted: () => [medal(24, TILE_G.muted, 'gaol')], map: () => [medal(26, HUD_G.map, 'hud')], close: () => [medal(22, HUD_G.close, 'hud')], knob: () => [medal(32, HUD_G.knob, 'hud')],
    // The HUD's own buttons sit in a gold bezel; `bezel40` and `bezel44` go over the rite icons there.
    ...Object.fromEntries(['dash', 'talk', 'descend', 'use', 'lock', 'ascend'].map((k) => [k, () => [hudButton(50, HUD_G[k])]])), pause: () => [hudButton(32, HUD_G.pause)], bag: () => [hudButton(32, HUD_G.bag)],
    ring: () => [mir(ring())], bezel40: () => [bezel(40)], bezel44: () => [bezel(44)],
  },
};
