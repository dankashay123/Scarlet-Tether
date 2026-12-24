#!/usr/bin/env python3
"""Round 201: the game's fonts from Grenze and Grenze Gotisch (SIL OFL 1.1, Omnibus-Type).

Both draw old-style digits by default (they sit at uneven heights), and Safari's canvas cannot ask for the even ones,
so this swaps them in for good. Get the sources with `npm pack @fontsource/grenze @fontsource/grenze-gotisch` and unpack
them side by side as grenze/ and grenze-gotisch/, then run: python3 tools/build-font.py <folder>
(needs fonttools and brotli). Writes assets/fonts/grenze.woff2, grenze-bold.woff2 and grenze-title.woff2.
"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools import subset

src, out = sys.argv[1], os.path.join(os.path.dirname(__file__), '..', 'assets', 'fonts')

def even_digits(f):
    """Point the characters 0 to 9 at the glyphs the font's own `lnum` feature would swap in."""
    g = f['GSUB'].table
    look = {i for r in g.FeatureList.FeatureRecord if r.FeatureTag == 'lnum' for i in r.Feature.LookupListIndex}
    swap = {}
    for i in look:
        for st in g.LookupList.Lookup[i].SubTable:
            st = getattr(st, 'ExtSubTable', st)
            swap.update(getattr(st, 'mapping', {}))
    n = 0
    for t in f['cmap'].tables:
        for c in range(0x30, 0x3A):
            if t.cmap.get(c) in swap:
                t.cmap[c] = swap[t.cmap[c]]
                n += 1
    assert n >= 10, 'no even digits found'

for fam, w, name in (('grenze', 600, 'grenze'), ('grenze', 700, 'grenze-bold'), ('grenze-gotisch', 600, 'grenze-title')):
    f = TTFont(f'{src}/{fam}/files/{fam}-latin-{w}-normal.woff2')
    even_digits(f)
    o = subset.Options()
    o.layout_features = ['kern', 'ccmp', 'liga']
    o.flavor = 'woff2'
    s = subset.Subsetter(o)
    s.populate(unicodes=[c for c in f.getBestCmap()])
    s.subset(f)
    f.flavor = 'woff2'
    p = os.path.join(out, name + '.woff2')
    f.save(p)
    print(name, os.path.getsize(p), 'bytes', len(f.getBestCmap()), 'characters')
