"""Звонари: слива и бронза."""
import math
from common import building, circle, tint

with building('belfry') as m:
    m.box('stone', (.88, .34, .07))
    for x, h, r in ((-.29, .62, .1), (0, .8, .13), (.29, .62, .1)):
        w = .28 if x else .32
        m.arch('wall', w, h, w - .1, h - .1, .2, at=(x, 0, .05)); m.roof('plum', (.3, w + .06, .15 if x else .2), at=(x, 0, h + .05), rot=90, rows=2, wall='wall')
        m.beam('wood', (x - w / 2 + .03, 0, h - .1), (x + w / 2 - .03, 0, h - .1), .035); m.bell(r, at=(x, 0, h - .1), sides=9)
    for x in (-.43, .43): m.box('stone', (.05, .24, .4), at=(x, 0, .05), taper=(.4, .8), bevel=0)

with building('jingles') as m:
    m.lathe('stone', [(.24, 0), (.22, .06), (.12, .1)], 9); m.lathe('plum', [(.055, .08), (.04, 1.0)], 7); m.cap('plum', .12, .2, at=(0, 0, 1.0), sides=7, rows=1, ball='metal:gold')
    for z, L, r, n, a in ((.86, .22, .07, 4, 0), (.62, .32, .085, 5, 30), (.36, .38, .095, 5, 0)):
        for i, _ in m.ring(n, 0, a):
            m.tube('wood', [(0, 0, z), (0, -L * .6, z + .07), (0, -L, z + .02)], [.026, .02, .014], 4)
            with m.move((0, -L, z - r * .9)): m.ball('metal:gold' if i % 2 else 'metal:bronze', r, sides=8, rows=4); m.box('dark', (r * .5, r * 2.05, r * .18), bevel=0)

with building('alarm') as m:
    m.box('stone', (.6, .6, .05))
    top = .19
    for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): m.beam('wood2', (x * .25, y * .25, .04), (x * top, y * top, 1.0), .05)
    for a in range(4):
        with m.move(rot=a * 90): m.beam('wood', (-.24, -.24, .1), (.21, -.21, .44), .03, bevel=0); m.beam('wood', (.24, -.24, .1), (-.21, -.21, .44), .03, bevel=0); m.box('plum', (.44, .03, .1), at=(0, -.235, .5), bevel=0)
    m.box('plank', (.48, .48, .035), at=(0, 0, .47)); m.box('wood', (.44, .06, .05), at=(0, 0, .97)); m.cap('plum', .26, .24, at=(0, 0, 1.02), rows=2, ball='metal:gold')
    with m.part('bell', at=(0, 0, .97), axis='y', move='swing', amount=28) as p: p.bell(.21, sides=12); p.tube('cloth', [(0, 0, -.32), (.02, -.25, -.46), (.02, -.27, -.8)], .014, 4)

with building('choir') as m:
    m.lathe('stone', [(.45, 0), (.45, .06)], 14); m.lathe('plank', [(.38, .06), (.37, .11)], 14)
    for i in range(9):
        k = i - 4; h = (.62, .74, .86, .97, 1.08, .97, .86, .74, .62)[i]
        m.lathe('metal:brass', [(.04, .1), (.045, h - .04), (.052, h - .03), (.052, h), (.02, h)], 7, at=(k * .092, .24 + .03 * abs(k) * -.6, 0))
    # Раковина: лепестки веером, верх нависает над сценой.
    n = 7; P = lambda a, t: (math.cos(a) * .4 * math.sin(t * 1.35) * 1.02, .17 - .34 * t ** 2.2, .12 + math.sin(a) * .56 * math.sin(t * 1.35))
    for i in range(n):
        a0, a1 = math.radians(4 + 172 * i / n), math.radians(4 + 172 * (i + 1) / n); v, f = [], []
        for t in (.0, .35, .7, 1):
            am = (a0 + a1) / 2; q = P(am, t); v += [P(a0, t), (q[0] * 1.07, q[1] + .05, q[2] * 1.05), P(a1, t)]
        v += [(x, y + .035, z + .02) for x, y, z in v]
        for j in range(3):
            for c in range(2): a = j * 3 + c; f += [(a, a + 1, a + 4, a + 3), (a + 12, a + 13, a + 16, a + 15)]
            f += [(j * 3, j * 3 + 3, j * 3 + 15, j * 3 + 12), (j * 3 + 2, j * 3 + 5, j * 3 + 17, j * 3 + 14)]
        f += [(9, 10, 22, 21), (10, 11, 23, 22)]
        m.poly('plum' if i % 2 == 0 else 'cloth', v, f)
    m.ball('glow:lamp', .05, at=(0, .1, .16), sides=7, rows=4)
    for x in (-.16, .0, .16): m.lathe('red', [(.035, .11), (.05, .2), (.02, .26)], 6, at=(x, -.16, 0)); m.ball('cloth', .035, at=(x, -.16, .29), sides=6, rows=4)

with building('cloister') as m:
    m.box('stone', (.8, .8, .05)); m.box('grass', (.5, .5, .03), at=(0, 0, .04), bevel=0)
    for a in range(4):
        with m.move(rot=a * 90):
            m.box('wall', (.74, .05, .2), at=(0, -.345, .04), bevel=0)
            for x in (-.22, 0, .22) if a == 0 else (0,): m.win(at=(x, -.37, .07), size=(.13, .14), arch=True, frame='stone')
            if a != 0:
                for x in (-.11, .02, .15): m.box('white', (.035, .035, .2), at=(x, -.235, .04), bevel=0)
    k = math.sqrt(2); m.patch(lambda i, row: ('plum', tint('plum', 1.1))[row], [(.42 * k, .22), (.42 * k, .25), (.31 * k, .33)], 4, turn=.5); m.patch(lambda i, row: 'plum', [(.31 * k, .33), (.22 * k, .25)], 4, turn=.5, inside=True)
    with m.move((-.25, .25, 0)):
        m.box('wall', (.24, .24, .66), at=(0, 0, .04)); m.box('stone', (.29, .29, .04), at=(0, 0, .68)); m.cap('plum', .17, .3, at=(0, 0, .74), ball='metal:gold')
        for a in (0, 90): m.win(at=(.12 if a else 0, 0 if a else -.12, .44), size=(.1, .16), rot=a, arch=True)
    m.crown(.1, at=(.06, -.04, .2), paint='leaf', n=3); m.cyl('wood', .02, .14, at=(.06, -.04, .06), sides=5)

with building('echo') as m:
    for x, y, r, h, a in ((0, .08, .36, .26, 0), (.24, -.14, .2, .16, 20), (-.25, -.08, .22, .2, 50), (.06, .26, .22, .36, 10)): m.lathe('stone2', [(r, 0), (r * .92, h * .6), (r * .5, h)], 6, at=(x, y, 0), rot=a, jitter=.09)
    with m.move((0, .22, .28), tilt=(38, 0)):
        m.patch(lambda i, row: tint('wall2', (1, .94)[i % 2]), [(.07, -.06), (.09, .16), (.14, .36), (.24, .52), (.38, .64)], 12); m.torus('metal:bronze', .385, .035, n=12, sides=6, at=(0, 0, .65))
        m.patch(lambda i, row: ('plum', tint('plum', .75), 'dark')[row], [(.37, .65), (.23, .56), (.11, .4), (0, .28)], 12, inside=True)
        for z, r in ((.14, .1), (.34, .145)): m.lathe('metal:bronze', [(r, z), (r + .02, z + .02), (r + .006, z + .05)], 12)
    m.crown(.09, at=(-.3, -.27, .08), paint='leaf2', n=3); m.crown(.07, at=(.32, -.24, .06), paint='leaf2', n=3)

with building('ringerhouse') as m:
    m.lathe('stone', [(.45, 0), (.45, .05)], 14); m.lathe('metal:bronze', [(.4, .05), (.43, .08), (.41, .15), (.37, .17)], 14)
    prof = [(.38, .16), (.31, .32), (.27, .52), (.24, .68), (.16, .8), (0, .86)]
    m.patch(lambda i, row: 'plum' if row != 2 else tint('plum', 1.2), prof, 14); m.lathe('metal:bronze', [(.285, .5), (.3, .53), (.275, .57)], 14)
    m.torus('metal:bronze', .085, .03, n=10, sides=6, stand=True, at=(0, 0, .92))
    m.extrude('stone', [(-.12, 0), (.12, 0)] + [(x, .24 + z) for x, z in circle(.12, 7, 0, 180)], .14, at=(0, -.37, .04)); m.entry(at=(0, -.44, .04), size=(.16, .27))
    for a in (62, -62, 180):
        with m.move(rot=a): m.win(at=(0, -.35, .2), size=(.12, .16), arch=True)
    m.win(at=(0, -.27, .55), size=(.11, .11), arch=True); m.chimney(at=(.2, .1, .6), size=(.08, .08, .26))

with building('foundry') as m:
    m.box('stone', (.86, .62, .06)); m.box('brick', (.34, .4, .36), at=(-.24, .06, .05)); m.roof('plum', (.42, .5, .17), at=(-.24, .06, .4), rot=0, rows=2, wall='brick')
    m.lathe('brick', [(.13, .05), (.085, 1.1)], 8, at=(-.24, .16, 0)); m.lathe('plum', [(.105, .84), (.1, .94)], 8, at=(-.24, .16, 0)); m.lathe('stone', [(.11, 1.08), (.11, 1.15)], 8, at=(-.24, .16, 0)); m.cyl('glow:fire', .07, .01, at=(-.24, .16, 1.15), sides=8)
    m.win(at=(-.24, -.14, .13), size=(.17, .17), arch=True, pane='glow:fire')
    for y in (-.24, .2): m.beam('wood', (.12, y, .05), (.22, y, .6), .045, bevel=0); m.beam('wood', (.36, y, .05), (.22, y, .6), .045, bevel=0)
    with m.move((.22, -.02, .52), rot=-52, tilt=(0, 40)):
        m.lathe('#5a5262', [(.11, -.26), (.18, -.2), (.2, .12), (.225, .13), (.225, .17), (.18, .17)], 10); m.lathe('metal:bronze', [(.192, -.06), (.21, -.03), (.2, .02)], 10); m.cyl('glow:fire', .185, .012, at=(0, 0, .164), sides=10); m.lathe('glow:fire', [(.0, .16), (.06, .15), (.05, .19)], 6, at=(.17, 0, 0))
    m.tube('dark', [(.22, -.26, .56), (.22, .24, .56)], .028, 5)
    m.tube('glow:fire', [(.34, -.17, .5), (.37, -.22, .4), (.38, -.23, .1)], [.032, .036, .03], 5); m.box('dark', (.2, .16, .09), at=(.37, -.24, .05), bevel=0); m.box('glow:fire', (.15, .11, .01), at=(.37, -.24, .135), bevel=0)

with building('carillon') as m:
    m.box('stone', (.52, .52, .06)); w = lambda z: .19 - .05 * z
    for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): m.beam('plum', (x * w(0), y * w(0), .05), (x * w(1.1), y * w(1.1), 1.1), .045, bevel=0)
    for t in range(4):
        z = .33 + t * .255; k = w(z)
        for i, _ in m.ring(4, 0):
            m.beam('wood2', (-k - .07, -k - .03, z), (k + .07, -k - .03, z), .035, bevel=0)
            m.bellet(.088 - t * .008, at=(0, -k - .035, z - .01), paint='metal:gold' if t % 2 else 'metal:bronze')
    for a in range(4):
        with m.move(rot=a * 90): m.beam('wood', (-.18, -.18, .06), (.17, -.17, .3), .022, bevel=0)
    m.cap('plum', .2, .28, at=(0, 0, 1.13), rows=2, ball='metal:gold')

with building('greatbell', height=1.0) as m:
    m.lathe('stone', [(.45, 0), (.45, .06)], 12, turn=.5); m.lathe('plum', [(.42, .06), (.41, .11)], 12, turn=.5); m.lathe('stone', [(.37, .11), (.36, .16)], 12, turn=.5)
    with m.part('bell', at=(0, 0, .99), axis='x', move='swing', amount=5) as p:
        # Две доли у самого края пустые: здесь откололся кусок.
        prof = [(.36, -.82), (.385, -.79), (.35, -.64), (.275, -.42), (.24, -.22), (.17, -.1), (0, -.06)]; n = 14; cut = {(10, 0), (11, 0), (10, 1), (11, 1), (11, 2)}
        p.patch(lambda i, row: None if (i, row) in cut else 'metal:bronze', prof, n)
        p.lathe('dark', [(.32, -.8), (.31, -.62), (.24, -.42), (.2, -.2), (0, -.1)], n)
        for z, r in ((-.46, .29), (-.24, .25)): p.lathe('metal:gold', [(r - .01, z - .03), (r + .015, z), (r - .015, z + .03)], n)
        for s in (0, 90): p.torus('metal:bronze', .06, .025, n=8, sides=5, stand=True, rot=s, at=(0, 0, 0))
    with m.move((-.12, -.38, .1), rot=-14, tilt=(-28, 8)): m.extrude('metal:bronze', [(-.11, 0), (.1, .0), (.12, .1), (.05, .22), (-.02, .16), (-.1, .19)], .05)
