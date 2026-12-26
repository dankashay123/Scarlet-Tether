// Round 224: what the dungeon's rooms are furnished with. Most of it was drawn for other places (Vael's houses, the Gaol,
// Tarmouth's quay); here it goes onto the `props` sheet, so each stratum gets its own colours of it. Only the bookcases are
// drawn again, dry (the flooded library keeps the wet ones).
import home from './home.mjs';
import gaol from './gaol.mjs';
import port from './port.mjs';
import square from './square.mjs';
import { shelves } from './rareroom.mjs';
const pickF = (fn, L) => () => { const a = fn(); return L.map((i) => a[i]); };
export default { props: {
  rm_table: pickF(home.home.table, [1]), rm_chair: pickF(home.home.chair, [0, 1, 2]), rm_hearth: pickF(home.home.hearth, [1, 2, 3, 4, 5, 6, 7, 8]), rm_bed: pickF(home.home.bed, [0, 1]), rm_cupboard: home.home.cupboard, rm_vat: home.home.vat,
  rm_books: () => [shelves(0), shelves(1)], rm_desk: gaol.gaol.desk, rm_irons: gaol.gaol.rack, rm_cell: gaol.gaol.cell, rm_grille: gaol.gaol.grille, rm_drain: gaol.gaol.drain, rm_robe: gaol.past.robe,
  rm_barrels: port.port.barrels, rm_stack: square.street.crate_stack, rm_sacks: square.street.sacks, rm_wood: square.street.woodpile, rm_bench: square.street.bench,
} };
