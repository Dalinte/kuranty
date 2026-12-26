"""Контрабандисты: охра и багровый."""
import math, random
from common import building, circle, tint


def fire(m, r, at):
    with m.move(at):
        m.lathe('glow:fire', [(r * .55, 0), (r, r * .7), (r * .62, r * 1.7), (0, r * 2.9)], 7, jitter=.06); m.lathe('glow:lamp', [(r * .3, r * .1), (r * .62, r * .7), (0, r * 2)], 6, at=(-r * .25, -r * .5, 0))


with building('burrow') as m:
    m.lathe('leaf2', [(.45, 0), (.44, .06)], 14); m.lathe('leaf', [(.42, .05), (.38, .2), (.27, .36), (.12, .44), (0, .46)], 12, jitter=.07)
    with m.move((0, -.33, .04)):
        m.lathe('stone', [(.21, 0), (.21, .16)], 12, at=(0, .06, .19), tilt=(90, 0)); m.lathe('ochre', [(.165, 0), (.165, .185)], 12, at=(0, .06, .19), tilt=(90, 0)); m.box('wood', (.02, .02, .3), at=(0, -.12, .04), bevel=0); m.ball('metal:gold', .026, at=(.07, -.14, .19), sides=6, rows=4); m.box('stone', (.3, .2, .04), at=(0, -.05, -.04))
    for a in (62, -62, 180):
        with m.move(rot=a): m.cyl('ochre', .085, .08, at=(0, -.3, .22), sides=10, tilt=(75, 0)); m.cyl('glow:glow', .06, .095, at=(0, -.3, .22), sides=10, tilt=(75, 0))
    m.tube('brick', [(.14, .1, .3), (.15, .1, .52), (.22, .1, .6), (.2, .1, .78)], [.06, .055, .052, .05], 7); m.lathe('crimson', [(.085, .77), (.085, .8), (0, .87)], 7, at=(.2, .1, 0))
    for x, y, z in ((-.25, -.12, .31), (-.12, .1, .43), (.28, -.1, .28), (-.31, -.24, .1), (.31, -.25, .09)): m.ball(('blossom', 'white')[z > .3], .03, at=(x, y, z), sides=5, rows=4)

with building('cache') as m:
    m.lathe('soil', [(.45, 0), (.43, .05)], 13); m.lathe('leaf2', [(.44, .02), (.4, .065)], 13)
    with m.move((-.1, -.17, .05), rot=-8):
        for x, y, w, d in ((0, -.17, .46, .06), (0, .17, .46, .06), (-.2, 0, .06, .34), (.2, 0, .06, .34)): m.box('stone', (w, d, .06), at=(x, y, 0))
        m.box('#171018', (.35, .29, .03), bevel=0); m.box('glow:glow', (.1, .27, .012), at=(.1, 0, .024), bevel=0) 
        for x in (-.1, .02): m.beam('plank', (x, -.1, .02), (x, -.13, .2), .025, bevel=0)
        for z in (.08, .15): m.beam('plank', (-.1, -.115, z), (.02, -.115, z), .02, bevel=0)
        with m.move((0, .17, .07), tilt=(-112, 0)):
            for i in range(4): m.box('ochre' if i % 2 else 'wood2', (.105, .36, .035), at=(-.158 + i * .105, -.18, 0), bevel=0)
            for y in (-.08, -.28): m.box('iron', (.42, .04, .05), at=(0, y, -.012), bevel=0)
            m.box('metal:brass', (.12, .04, .02), at=(0, -.33, -.02), bevel=0)
    m.barrel(at=(-.02, .24, .05), r=.09, height=.24); m.chest(.26, at=(.27, -.14, .05), rot=20); m.barrel(at=(-.2, .27, .05), r=.075, height=.19)
    m.crate(at=(.19, .17, .05), s=.27, rot=20); m.box('wood', (.17, .17, .21), at=(.19, .17, .32), rot=40, bevel=0)
    # Брезент наброшен сверху: рваный край висит ниже середины.
    v = [(0, 0, .13), (.02, .1, .12)]; edge = 9; v = [(0, 0, .13)] + [(math.cos(2 * math.pi * i / edge) * .16, math.sin(2 * math.pi * i / edge) * .15, .1) for i in range(edge)] + [(math.cos(2 * math.pi * i / edge) * (.27, .31, .25)[i % 3], math.sin(2 * math.pi * i / edge) * (.26, .3, .24)[i % 3], (-.16, -.24, -.08)[i % 3]) for i in range(edge)]
    f = [(0, 1 + i, 1 + (i + 1) % edge) for i in range(edge)] + [(1 + i, 1 + edge + i, 1 + edge + (i + 1) % edge, 1 + (i + 1) % edge) for i in range(edge)]
    with m.move((.19, .17, .45), tilt=(5, 0)): m.poly('crimson', v + [(x, y, z - .02) for x, y, z in v], f + [tuple(q + len(v) for q in reversed(g)) for g in f], jitter=.08); m.box('ochre', (.11, .1, .02), at=(-.03, -.05, .125), rot=20, bevel=0)

with building('ferry') as m:
    m.box('water', (.84, .56, .05), bevel=0)
    for s in (-1, 1):
        m.box('leaf2', (.13, .58, .1), at=(s * .39, 0, 0)); m.box('wood', (.07, .07, .72), at=(s * .39, .12, .08)); m.beam('wood', (s * .39, -.12, .09), (s * .39, .1, .42), .04, bevel=0); m.torus('cloth', .05, .018, n=8, sides=4, at=(s * .39, .12, .62)); m.ball('metal:gold', .045, at=(s * .39, .12, .82), sides=6, rows=4)
    m.tube('cloth', [(-.39, .12, .64), (0, .12, .59), (.39, .12, .64)], .016, 5)
    for x, y in ((-.2, -.2), (.1, -.24), (.22, .2), (-.12, .22)): m.box('foam', (.13, .014, .008), at=(x, y, .05), bevel=0)
    # Ось далеко позади, поэтому качание выглядит как ход вдоль каната.
    with m.part('raft', at=(0, 2.5, .05), axis='z', move='swing', amount=2) as p:
        with p.move((0, -2.5, 0)):
            for i in range(5): p.box('plank' if i % 2 else 'ochre', (.084, .42, .05), at=(-.17 + i * .085, -.02, .02), bevel=0)
            for y in (-.2, .16): p.box('wood', (.46, .035, .035), at=(0, y, .065), bevel=0)
            p.box('wood', (.035, .035, .56), at=(0, .12, .06), bevel=0); p.torus('metal:brass', .04, .014, n=8, sides=4, stand=True, rot=90, at=(0, .12, .55))
            p.extrude('crimson', [(0, .3), (0, .5), (.24, .44), (.17, .39), (.22, .32)], .014, at=(.02, .12, 0)); p.chest(.2, at=(-.09, -.08, .07), rot=10); p.barrel(at=(.12, -.07, .07), r=.065, height=.16)

with building('blackmarket') as m:
    m.box('ochre', (.7, .34, .16), at=(0, 0, .17)); m.box('wood', (.76, .4, .035), at=(0, 0, .32))
    for s in (-1, 1):
        for x in (-.22, .22): m.wheel(.17, at=(x, s * .21, .16))
    for x in (-.33, .33):
        for y, h in ((-.15, .3), (.17, .42)): m.box('wood', (.035, .035, h), at=(x, y, .33), bevel=0)
    for i, (d, z) in enumerate(((.5, 0), (.42, .0), (.54, 0), (.38, 0), (.52, 0), (.45, 0))): m.awning(.135, d, at=(-.338 + i * .135, .24, .8), drop=d * .33, paints=('crimson' if i % 2 == 0 else tint('crimson', .72),), n=1)
    m.box('ochre', (.12, .1, .015), at=(.14, .06, .775), tilt=(18, 0), rot=12, bevel=0)
    for i, c in enumerate(('metal:gold', 'glow:#a6d65a', 'metal:steel')): m.lathe(c, [(.05, .35), (.06, .41), (.022, .46), (.03, .5)], 8, at=(-.22 + i * .2, -.08, 0))
    m.tube('wood', [(.38, .12, .2), (.4, .12, .95), (.44, .02, 1.06), (.44, -.1, 1.05)], .022, 5); m.lathe('glow:fire', [(.045, .84), (.075, .9), (.06, .98)], 8, at=(.44, -.1, 0)); m.cone('iron', .09, .07, at=(.44, -.1, .98), sides=8); m.cyl('iron', .06, .025, at=(.44, -.1, .82), sides=8)

with building('beacon') as m:
    m.lathe('stone', [(.3, 0), (.27, .08), (.16, .14)], 9, jitter=.07); m.cyl('wood', .05, .74, at=(0, 0, .06), sides=7, top=.04)
    for i, _ in m.ring(3, 0, 60): m.beam('wood', (0, -.25, .05), (0, -.03, .42), .045, bevel=0)
    m.extrude('crimson', [(0, .4), (0, .66), (.27, .6), (.2, .53), (.25, .44)], .014, at=(.04, 0, 0)); m.torus('ochre', .055, .02, n=8, sides=5, at=(0, 0, .43))
    m.cyl('iron', .1, .04, at=(0, 0, .78), sides=9)
    for i, _ in m.ring(8, 0): m.tube('iron', [(0, -.09, .8), (0, -.17, .9), (0, -.22, 1.04)], .016, 4)
    for r, z in ((.165, .9), (.22, 1.03)): m.torus('iron', r, .017, n=12, sides=4, at=(0, 0, z))
    for a in (0, 60, 120): m.box('wood', (.24, .05, .05), at=(0, 0, .84), rot=a, bevel=0)
    fire(m, .17, (0, 0, .88))

with building('poacher') as m:
    m.lathe('leaf2', [(.45, 0), (.43, .04)], 13)
    with m.move((-.15, .08, .03), rot=8):
        for s in (-1, 1):
            m.poly('ochre', [(s * .3, -.24, 0), (0, -.24, .56), (0, .24, .56), (s * .3, .24, 0), (s * .25, -.24, 0), (0, -.24, .48), (0, .24, .48), (s * .25, .24, 0)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4)])
            for y in (-.25, .0, .25): m.beam('wood', (s * .32, y, -.01), (s * -.06, y, .67), .032, bevel=0)
        m.extrude('dark', [(-.24, .0), (.24, .0), (0, .46)], .3, at=(0, .06, 0)); m.lathe('glow:fire', [(.04, .02), (.055, .06), (0, .16)], 6, at=(0, -.14, 0)); m.box('crimson', (.13, .13, .015), at=(.16, .05, .31), tilt=(0, 62), bevel=0)
    with m.move((.17, -.24, .03), rot=-6):
        for s in (-1, 1): m.beam('wood2', (s * .24, 0, 0), (s * .22, 0, .72), .04, bevel=0); m.beam('wood2', (s * .22, 0, .66), (s * .29, 0, .78), .03, bevel=0)
        m.beam('wood', (-.28, 0, .7), (.28, 0, .7), .035, bevel=0)
        for i in range(5): m.tube('cloth', [(-.18 + .09 * i, .03, .69), (-.13 + .065 * i, .05, .3), (-.1 + .05 * i, .03, .14)], .008, 3)
        for z, w in ((.56, .17), (.42, .15), (.28, .13), (.15, .1)): m.tube('cloth', [(-w, .04, z), (0, .05, z - .03), (w, .04, z)], .008, 3)
        with m.move((.02, -.03, .72), rot=0, tilt=(0, 90)): m.fish('#ee7a3a', 'wall')

with building('lighthouse') as m:
    m.lathe('water', [(.4, 0), (.4, .03)], 14); m.torus('foam', .31, .02, n=13, sides=4, at=(0, 0, .03))
    for x, y, r, h in ((0, 0, .3, .13), (.2, -.14, .13, .1), (-.2, .1, .14, .12)): m.lathe('stone2', [(r, 0), (r * .92, h * .6), (r * .7, h)], 8, at=(x, y, .01), jitter=.09)
    r0, r1, z0, z1 = .19, .12, .12, .8; at = lambda t: (r0 + (r1 - r0) * t, z0 + (z1 - z0) * t)
    for i in range(5): m.lathe('red' if i % 2 == 0 else 'white', [at(i / 5), at((i + 1) / 5)], 12)
    m.entry(at=(0, -.185, .12), size=(.11, .18)); m.win(at=(0, -.14, .52), size=(.06, .09), arch=True); m.win(at=(0, .15, .4), size=(.06, .09), rot=180, arch=True)
    m.lathe('ochre', [(.12, .78), (.18, .82), (.18, .85)], 12); m.torus('iron', .172, .012, n=12, sides=4, at=(0, 0, .92))
    for i, _ in m.ring(6, .172): m.box('iron', (.016, .016, .08), at=(0, 0, .85), bevel=0)
    m.lathe('glow:lamp', [(.105, .85), (.115, .93), (.105, 1.02)], 10)
    for i, _ in m.ring(5, .11): m.box('iron', (.018, .018, .18), at=(0, 0, .85), bevel=0)
    m.cap('red', .16, .15, at=(0, 0, 1.04), sides=10, rows=1, ball='metal:gold')

with building('fence') as m:
    m.box('ochre', (.7, .4, .3), at=(0, .02, .17), taper=(1.08, 1.08)); m.box('wood', (.78, .48, .035), at=(0, .02, .15))
    for x in (-.37, -.13, .13, .37): m.box('wood', (.03, .455, .29), at=(x, .02, .18), bevel=0)
    m.extrude('crimson', [(-.26, 0), (.26, 0)] + [(x, z * .62) for x, z in circle(.26, 8, 0, 180)], .84, at=(0, .02, .47), rot=90)
    for x in (-.32, 0, .32): m.extrude('ochre', [(-.272, 0), (.272, 0)] + [(x, z * .64) for x, z in circle(.272, 6, 0, 180)], .04, at=(x, .02, .47), rot=90)
    for s in (-1, 1):
        for x in (-.24, .24): m.wheel(.16, at=(x, .02 + s * .245, .15))
    m.win(at=(0, -.2, .25), size=(.16, .14)); m.win(at=(-.24, -.205, .3), size=(.09, .1)); m.win(at=(.24, -.205, .3), size=(.09, .1))
    # Маска вора стоит на крыше.
    half = [(0, .17), (.12, .21), (.26, .25), (.4, .3), (.37, .13), (.28, .02), (.15, -.02), (.05, .06)]
    with m.move((0, -.03, .66), tilt=(-8, 0)):
        m.extrude('#26222f', half + [(-x, z) for x, z in reversed(half[1:])] , .09)
        for s in (-1, 1):
            m.extrude('glow:lamp', [(s * .19 + x * 1.35, .125 + z + x * s * .25) for x, z in circle(.055, 9)], .1); m.tube('crimson', [(s * .38, .03, .22), (s * .47, .08, .16), (s * .45, .1, .04)], [.03, .026, .012], 4)

with building('passage') as m:
    m.lathe('leaf2', [(.45, 0), (.44, .04)], 13)
    for s in (-1, 1): m.box('stone', (.09, .5, .27), at=(s * .2, -.16, .02)); m.box('stone2', (.11, .1, .33), at=(s * .2, -.38, .02))
    for i in range(6): m.box(tint('stone', (1.1, .8, .56, .36, .2, .1)[i]), (.32, .092, .24 - i * .04), at=(0, -.38 + i * .09, .02), bevel=0)
    m.arch('stone', .66, .82, .32, .62, .24, at=(0, .2, .02), n=9); m.box('#120d16', (.33, .03, .62), at=(0, .3, .02), bevel=0); m.box('#120d16', (.33, .24, .05), at=(0, .2, .02), bevel=0); m.box('stone2', (.74, .3, .07), at=(0, .2, .82))
    for x, z in ((-.25, .2), (.26, .36), (-.26, .5), (.25, .62)): m.box('stone2', (.12, .26, .07), at=(x, .2, z), bevel=0)
    m.extrude('crimson', [(-.09, .84), (.09, .84), (.09, .6), (0, .66), (-.09, .6)], .02, at=(0, .07, 0))
    m.box('ochre', (.22, .05, .035), at=(0, .07, .84), bevel=0)
    for s in (-1, 1): m.beam('ochre', (s * .33, -.02, .3), (s * .37, -.1, .52), .045, bevel=0); m.lathe('iron', [(.04, .5), (.065, .56)], 7, at=(s * .37, -.1, 0)); fire(m, .085, (s * .37, -.1, .55)); m.box('iron', (.05, .12, .04), at=(s * .33, .03, .33), bevel=0)
    for x, y, r in ((-.35, -.18, .07), (.34, -.26, .06), (.36, .28, .08), (-.36, .26, .07)): m.ball('leaf', r, at=(x, y, .06), sides=6, rows=4)

with building('treasure') as m:
    m.lathe('water', [(.45, 0), (.45, .03)], 15); m.torus('foam', .375, .016, n=15, sides=4, at=(0, 0, .03)); m.lathe('sand', [(.37, .01), (.33, .07), (.18, .12), (0, .14)], 13)
    m.tube('wood2', [(.14, .14, .08), (.17, .16, .32), (.15, .15, .55), (.08, .11, .78)], [.06, .046, .04, .036], 7)
    for z, x, y in ((.24, .163, .152), (.4, .163, .156), (.56, .147, .147), (.68, .113, .13)): m.torus('wood', .044, .012, n=7, sides=4, at=(x, y, z))
    for i in range(7):   # листья пальмы
        with m.move((.08, .11, .78), rot=i * 360 / 7 + 10):
            v = [(0, 0, .02), (-.075, -.13, .07), (0, -.13, .1), (.075, -.13, .07), (-.075, -.27, .02), (0, -.27, .055), (.075, -.27, .02), (0, -.4, -.12)]
            f = [(0, 2, 1), (0, 3, 2), (1, 2, 5, 4), (2, 3, 6, 5), (4, 5, 7), (5, 6, 7)]; m.poly(('leaf', '#86bb4a')[i % 2], v + [(x, y, z - .016) for x, y, z in v], f + [tuple(q + 8 for q in reversed(g)) for g in f], jitter=.06)
    for x, y in ((.03, .06), (.13, .05), (.08, .17)): m.ball('wood', .042, at=(x, y, .755), sides=6, rows=4)
    m.chest(.36, at=(-.09, -.12, .1), rot=-10, open=True, paint='crimson')
    for x, y, z in ((-.28, -.24, .09), (.1, -.27, .085), (.17, -.16, .1), (-.02, -.31, .08)): m.cyl('metal:gold', .036, .016, at=(x, y, z), sides=8, tilt=(8, 6))
    for x, y, c in ((-.15, -.16, 'red'), (-.02, -.18, 'glow:#8fd3ff'), (-.08, -.1, 'glow:#a6d65a')): m.ball(c, .034, at=(x, y, .305), sides=6, rows=3)
    for a in (45, -45): m.box('crimson', (.17, .034, .012), at=(.24, -.1, .1), rot=a, tilt=(0, 12), bevel=0)
