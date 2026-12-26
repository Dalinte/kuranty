"""Садовники: листва и цветок."""
import math, random
from common import building, circle, tint


def leaf(m, L, w, paint='leaf', at=(0, 0, 0), rot=0, tilt=0, curl=.35):
    """Крупный лист растёт из точки в сторону -Y и загибается книзу."""
    v, rows = [], [(0, .12), (.25, .8), (.55, 1), (.8, .62), (1, 0)]
    for t, k in rows:
        z = L * curl * math.sin(t * 2.2); y = -L * t
        v += [(-w / 2 * k, y, z + w * .16 * k), (0, y, z), (w / 2 * k, y, z + w * .16 * k)]
    v += [(x, y, z - .022) for x, y, z in v]; n = 15; f = []
    for i in range(4):
        for c in (0, 1): a = i * 3 + c; f += [(a, a + 1, a + 4, a + 3), (a + n, a + n + 1, a + n + 4, a + n + 3)]
        f += [(i * 3, i * 3 + 3, i * 3 + 3 + n, i * 3 + n), (i * 3 + 2, i * 3 + 5, i * 3 + 5 + n, i * 3 + 2 + n)]
    with m.move(at, rot, (tilt, 0)): m.poly(paint, v, f, jitter=.06)


def flower(m, at, r=.05, paint='blossom', h=.12):
    with m.move(at):
        m.cyl('leaf2', .01, h, sides=4); m.lathe(paint, [(.01, h - .01), (r, h + .015), (r * .6, h + .03)], 6); m.ball('wheat', r * .42, at=(0, 0, h + .03), sides=5, rows=3)


with building('bed') as m:
    m.box('grass', (.86, .74, .03), bevel=0)
    for row, y in enumerate((-.25, 0, .25)):
        m.box('wood2', (.82, .21, .09), at=(0, y, .02), bevel=0); m.box('soil', (.77, .16, .05), at=(0, y, .08), taper=(.96, .5), bevel=0)
        for i in range(3):
            x = -.26 + i * .26
            if (row + i) % 2 == 0:
                with m.move((x, y, .21), rot=i * 40, scale=1.2): m.patch(lambda c, _: '#ff8a24' if c % 2 else '#ee7414', [(0, -.075), (.1, -.05), (.115, .01), (.07, .07), (0, .06)], 8); m.cyl('leaf2', .018, .07, at=(0, 0, .05), sides=4)
            else:
                with m.move((x, y, .19), rot=i * 25):
                    m.ball('#b4dc74', .085, at=(0, 0, .02), sides=7, rows=4); m.patch(lambda c, _: ('leaf', '#86bb4a')[c % 2], [(.05, -.07), (.135, .0), (.12, .035)], 8)
    for x in (-.38, .38): m.beam('wood', (x, .36, 0), (x, .36, .6), .03, bevel=0)
    m.beam('wood', (-.4, .36, .56), (.4, .36, .56), .03, bevel=0)
    for i in range(4): m.ball('leaf2' if i % 2 else 'leaf', .09, at=(-.28 + i * .187, .36, .46 + .08 * (i % 2)), sides=6, rows=4)

with building('appletree') as m:
    m.lathe('grass', [(.36, 0), (.34, .04)], 12); m.tube('wood2', [(0, 0, 0), (.02, 0, .22), (-.02, 0, .5)], [.09, .06, .05], 7); m.beam('wood2', (0, 0, .28), (.2, -.03, .52), .045); m.beam('wood2', (0, 0, .25), (-.2, .02, .5), .045)
    m.crown(.42, at=(0, 0, .74), n=7, squash=.8)
    for i in range(16):
        a = i * 137.5; z = -.3 + .62 * (i / 15); r = .385 * math.sqrt(max(.1, 1 - (z / .5) ** 2)); m.ball('red', .056, at=(math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r, .76 + z * .8), sides=6, rows=4)
    for s in (-.07, .07): m.beam('plank', (.24 + s, -.42, .03), (.16 + s, -.26, .62), .028, bevel=0)
    for t in (.15, .35, .55, .75): m.beam('plank', (.17 - .08 * t, -.42 + .16 * t, .03 + .59 * t), (.31 - .08 * t, -.42 + .16 * t, .03 + .59 * t), .022, bevel=0)
    m.lathe('wood2', [(.07, 0), (.09, .1)], 8, at=(-.24, -.3, .02))
    for x, y in ((-.27, -.3), (-.21, -.32), (-.24, -.26)): m.ball('red', .04, at=(x, y, .14), sides=5, rows=4)

with building('apiary') as m:
    m.lathe('grass', [(.45, 0), (.43, .04)], 13)
    for x, y, k in ((-.24, -.03, 1), (.24, -.03, 1), (0, .2, 1.3)):
        with m.move((x, y, .03), scale=k):
            for a in range(4):
                with m.move(rot=45 + 90 * a): m.beam('wood', (0, -.17, 0), (0, -.12, .14), .03, bevel=0)
            m.box('wood2', (.32, .32, .03), at=(0, 0, .13), bevel=0); prof = [(.15, .16)]
            for i, (r, z) in enumerate(((.175, .22), (.175, .29), (.155, .36), (.12, .43), (.065, .49))): prof += [(r, z - .02), (r * .96, z + .035)]
            m.lathe('wheat', prof + [(0, .54)], 9, jitter=.05); m.ball('dark', .045, at=(0, -.15, .24), sides=7, rows=4, squash=1.1)
            m.box('plank', (.12, .07, .015), at=(0, -.2, .17), bevel=0)
    for i, (x, y) in enumerate(((-.36, -.23), (-.06, -.33), (.32, -.27), (.12, -.38))): flower(m, (x, y, .03), .055, ('blossom', 'red', 'white')[i % 3], .1)
    for x, y, z in ((-.05, -.1, .62), (.18, -.2, .55), (-.3, -.2, .6)): m.ball('wheat', .026, at=(x, y, z), sides=5, rows=3); m.box('dark', (.02, .055, .02), at=(x, y, z - .01), bevel=0)

with building('watertower') as m:
    m.box('stone', (.6, .6, .05))
    for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1)): m.beam('wood2', (x * .25, y * .25, .04), (x * .17, y * .17, .56), .05, bevel=0)
    for a in range(4):
        with m.move(rot=a * 90): m.beam('wood', (-.23, -.23, .12), (.19, -.19, .46), .026, bevel=0)
    m.cyl('wood', .28, .04, at=(0, 0, .54), sides=12); m.lathe('leaf', [(.25, .57), (.27, .6), (.27, .92), (.24, .96)], 12)
    for z in (.64, .84): m.lathe('blossom', [(.272, z), (.285, z + .02), (.272, z + .05)], 12)
    m.lathe('leaf2', [(.25, .95), (.12, 1.04), (.05, 1.06)], 12); m.torus('blossom', .16, .026, n=10, sides=5, a0=0, a1=180, stand=True, at=(-.08, 0, .98))
    m.tube('leaf', [(.22, 0, .66), (.38, -.0, .74), (.52, -.0, .98)], [.06, .045, .035], 7)
    with m.move((.52, 0, .98), tilt=(0, 50)): m.lathe('blossom', [(.035, -.02), (.11, .08), (.0, .1)], 9)
    for i, (x, y, z) in enumerate(((.6, 0, .8), (.64, .04, .66), (.62, -.05, .55))): m.ball('water', .028, at=(x, y, z), sides=5, rows=4, squash=1.5)

with building('compost') as m:
    m.box('soil', (.8, .62, .03), bevel=0)
    for a in range(4):
        with m.move(rot=a * 90):
            L = .72 if a % 2 == 0 else .52; d = .26 if a % 2 == 0 else .36
            for i in range(2 if a == 0 else 3): m.box('wood2' if i % 2 else 'plank', (L, .035, .1), at=(0, -d, .03 + i * .12), bevel=0)
    for x in (-.36, .36):
        for y in (-.26, .26): m.box('wood', (.06, .06, .42), at=(x, y, 0), bevel=0)
    m.lathe('#7a5a30', [(.3, .1), (.28, .34), (.15, .54), (0, .6)], 9)
    for i in range(20):
        a = i * 137.5; t = (i + .5) / 20; r = .31 * math.sqrt(t); z = .62 - .34 * t
        leaf(m, .19, .13, ('leaf', '#e8922c', 'wheat', 'leaf2', '#c9502a')[i % 5], at=(math.cos(math.radians(a)) * r * .85, math.sin(math.radians(a)) * r * .7, z), rot=a + 90, tilt=22, curl=.15)
    with m.move((.14, -.02, .42), tilt=(-10, 14)):
        m.cyl('wood2', .024, .62, at=(0, 0, .02), sides=6); m.box('wood', (.16, .04, .04), at=(0, 0, .62), bevel=0)
        m.box('metal:steel', (.2, .03, .035), bevel=0)
        for x in (-.085, 0, .085): m.box('metal:steel', (.024, .024, .2), at=(x, 0, -.18), bevel=0)

with building('ivy') as m:
    m.box('stone', (.86, .36, .05)); m.arch('stone', .74, .86, .4, .68, .22, at=(0, 0, .04), n=9)
    for x, z in ((-.28, .12), (.3, .2), (.25, .5)): m.box('stone2', (.1, .235, .07), at=(x, 0, z), bevel=0)
    rnd = random.Random(4)
    for i in range(27):   # плющ идёт по всей арке, спереди гуще, чем сзади
        a = math.radians(214 - 248 * i / 26); x = math.cos(a) * .34; z = .5 + math.sin(a) * .37 - max(0, -math.sin(a)) * .5
        m.ball(('leaf', 'leaf2', '#86bb4a')[i % 3], rnd.uniform(.09, .13), at=(x + rnd.uniform(-.03, .03), (.1 if i % 3 == 0 else -.1), max(.08, z + rnd.uniform(-.03, .05))), sides=6, rows=4, jitter=.08)
    for x, L in ((-.1, .22), (.03, .3), (.13, .18)): m.tube('leaf2', [(x, -.1, .72), (x + .02, -.13, .72 - L)], [.04, .012], 4)
    for x, z in ((-.3, .72), (-.05, .94), (.24, .84), (-.36, .4), (.12, .72)): m.ball('blossom', .042, at=(x, -.2, z), sides=6, rows=4)

with building('greenhouse') as m:
    w, d, h, p = .37, .27, .34, .26
    m.box('stone', (.86, .64, .05)); m.box('wall', (.78, .57, .1), at=(0, 0, .04)); m.box('soil', (.7, .5, .02), at=(0, 0, .13), bevel=0)
    for x in (-w, -w / 3, w / 3, w):
        for s in (-1, 1): m.beam('white', (x, s * d, .13), (x, s * d, h + .12), .032, bevel=0); m.beam('white', (x, s * (d + .02), h + .1), (x, 0, h + .12 + p), .032, bevel=0)
    for s in (-1, 1): m.beam('white', (-w - .02, s * d, h + .12), (w + .02, s * d, h + .12), .036, bevel=0); m.beam('white', (-w, s * d * .5, h + .12 + p * .5), (w, s * d * .5, h + .12 + p * .5), .024, bevel=0)
    m.beam('leaf', (-w - .04, 0, h + .13 + p), (w + .04, 0, h + .13 + p), .06)
    for x in (-w, w): m.beam('white', (x, 0, .13), (x, 0, h + .12 + p), .028, bevel=0); m.beam('white', (x, -d, h + .12), (x, d, h + .12), .028, bevel=0)
    # Стекло только на крыше и сзади: спереди видна зелень.
    side = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    for i, x in enumerate((-w * .67, 0, w * .67)):
        for s, t0, t1 in ((1, 0, 1), (-1, .5, 1)): m.poly(tint('pane', (1, 1.12, .92)[i]), [(x + a * w / 3, s * d * (1 - t), h + z + p * t) for z in (.11, .125) for a, t in ((-1, t0), (1, t0), (1, t1), (-1, t1))], side)
    for i, x in enumerate((-.25, 0, .25)):
        m.ball(('leaf', 'leaf2', '#86bb4a')[i], .13, at=(x, .06, .28), sides=7, rows=4, squash=1.2, jitter=.08)
        for j in range(0, 4, 1 if i == 1 else 2): leaf(m, .27, .15, ('leaf', '#86bb4a')[(i + j) % 2], at=(x, -.02, .2), rot=j * 60 - 90 + i * 15, tilt=-52, curl=.4)
        m.ball(('red', 'blossom', 'wheat')[i], .065, at=(x, -.2, .34), sides=6, rows=4)

with building('oak') as m:
    m.lathe('grass', [(.4, 0), (.37, .04)], 12)
    m.tube('wood', [(.04, 0, 0), (.0, 0, .16), (-.07, 0, .36), (.02, 0, .56), (.0, 0, .7)], [.2, .14, .125, .11, .09], 9)
    for a in (20, 100, 200, 290):
        with m.move((.03, 0, 0), rot=a): m.tube('wood', [(0, -.08, .16), (0, -.2, .05), (0, -.33, .02)], [.07, .06, .02], 5)
    m.beam('wood', (-.04, 0, .42), (.3, -.06, .66), .07); m.beam('wood', (-.05, 0, .4), (-.32, .04, .62), .07)
    m.lathe('dark', [(.085, 0), (.075, .03)], 9, at=(-.045, -.118, .3), tilt=(96, 0)); m.torus('wood2', .09, .022, n=9, sides=4, stand=True, at=(-.045, -.128, .3)); m.ball('wheat', .03, at=(-.06, -.15, .3), sides=6, rows=4)
    for x, y, z, r in ((0, 0, .86, .32), (.3, -.06, .74, .22), (-.31, .02, .72, .23), (.08, .26, .74, .22), (-.1, -.24, .76, .21), (.16, -.2, .88, .2), (-.16, .16, .92, .2)): m.ball(tint('#3f7a35', random.choice((.92, 1.05, 1.18))), r, at=(x, y, z), sides=8, rows=5, squash=.8, jitter=.08)
    for x, y, z in ((.3, -.26, .7), (-.2, -.42, .72), (.05, -.38, .92), (-.4, -.16, .74)): m.ball('crust', .035, at=(x, y, z), sides=5, rows=4)

with building('scarecrow') as m:
    m.lathe('soil', [(.3, 0), (.24, .07)], 10); m.cyl('wood', .035, .5, sides=6)
    m.beam('wood', (-.42, 0, .66), (.42, 0, .66), .045)
    m.lathe('leaf', [(.17, .3), (.13, .5), (.12, .72), (.06, .75)], 8); m.lathe('wheat', [(.12, .2), (.19, .32)], 8, jitter=.12); m.lathe('blossom', [(.075, .7), (.12, .74), (.06, .79)], 8)
    for s in (-1, 1):
        m.tube('leaf', [(s * .08, 0, .68), (s * .33, 0, .65)], [.075, .085], 7); m.lathe('wheat', [(.05, 0), (.09, .1), (.02, .13)], 6, at=(s * .32, 0, .65), tilt=(0, s * 90), jitter=.12)
    m.ball('cloth', .13, at=(0, 0, .87), sides=9, rows=6)
    for s in (-1, 1): m.ball('dark', .022, at=(s * .045, -.118, .89), sides=5, rows=4)
    m.cone('#ff8a24', .025, .09, at=(0, -.12, .86), sides=5, tilt=(90, 0)); m.box('dark', (.09, .02, .014), at=(0, -.115, .81), bevel=0)
    with m.move((0, 0, .95), tilt=(-6, 8)): m.lathe('#8a5a2c', [(.24, 0), (.24, .02), (.12, .04), (.09, .2), (.03, .27), (0, .27)], 10); m.lathe('red', [(.122, .04), (.112, .09)], 10)
    with m.move((.27, 0, .735), rot=30): m.ball('#2b2740', .065, at=(0, 0, .04), sides=7, rows=4); m.ball('#2b2740', .042, at=(0, -.05, .11), sides=6, rows=4); m.cone('wheat', .016, .05, at=(0, -.085, .11), sides=4, tilt=(90, 0)); m.box('#2b2740', (.05, .12, .02), at=(0, .09, .03), bevel=0)
    for i, (x, y) in enumerate(((-.2, -.18), (.18, -.2), (.02, -.27))): m.ball('#ff8a24', .06, at=(x, y, .06), sides=7, rows=4, squash=.8)

with building('flowershow') as m:
    m.lathe('stone', [(.44, 0), (.44, .05)], 14); m.lathe('leaf', [(.36, .05), (.38, .1), (.35, .16)], 14)
    # Купол из лепестков: два яруса внахлёст, как у пиона.
    def petal(R, r_top, z0, z1, wide, paint, a):
        v = []
        for t, k in ((0, .75), (.35, 1), (.7, .8), (1, .12)):
            r = R + (r_top - R) * t ** 1.7 + .05 * math.sin(math.pi * t); z = z0 + (z1 - z0) * math.sin(t * math.pi / 2)
            for s, push in ((-1, -.035), (0, .03), (1, -.035)): v.append((s * wide * k, -(r + push), z))
        v += [(x, y + .03, z - .012) for x, y, z in v]; f = []
        for i in range(3):
            for c in (0, 1): q = i * 3 + c; f += [(q, q + 1, q + 4, q + 3), (q + 12, q + 13, q + 16, q + 15)]
            f += [(i * 3, i * 3 + 3, i * 3 + 15, i * 3 + 12), (i * 3 + 2, i * 3 + 5, i * 3 + 17, i * 3 + 14)]
        f += [(9, 10, 22, 21), (10, 11, 23, 22)]
        m.poly(paint, v, f, rot=a)
    m.lathe('glow:glow', [(.33, .1), (.3, .4), (.12, .66)], 10)
    for i in range(8): petal(.35, .1, .1, .74, .135, ('blossom', '#ffd9e2')[i % 2], 22.5 + 45 * i)
    for i in range(6): petal(.2, .03, .5, .92, .1, ('wheat', '#ee6f92')[i % 2], 60 * i)
    m.ball('metal:gold', .055, at=(0, 0, .94), sides=8, rows=5)
    m.extrude('white', [(-.13, 0), (.13, 0)] + [(x, .22 + z) for x, z in circle(.13, 7, 0, 180)], .14, at=(0, -.36, .04)); m.entry(at=(0, -.43, .04), size=(.17, .26), paint='leaf2', frame='white')
    for a in (90, 180, 270):
        with m.move(rot=a): flower(m, (.0, -.4, .05), .06, 'red', .08)

with building('sprout', height=.62) as m:
    m.lathe('soil', [(.3, 0), (.26, .07), (.12, .11)], 10, jitter=.08); m.tube('leaf2', [(0, 0, .08), (.02, 0, .24), (0, 0, .36)], [.045, .04, .035], 6)
    leaf(m, .42, .3, 'leaf', at=(0, 0, .32), rot=78, tilt=-28, curl=.3); leaf(m, .38, .27, '#86c447', at=(0, 0, .32), rot=-78, tilt=-30, curl=.3)
    m.tube('#a6d65a', [(0, 0, .34), (0, 0, .5)] + [(.07 - (.075 - .005 * i) * math.cos(i * .75), 0, .5 + (.075 - .005 * i) * math.sin(i * .75) * 1.1) for i in range(1, 9)], [.032] * 2 + [.03 - .002 * i for i in range(8)], 5)
    for a in (40, 170, 290):
        with m.move(rot=a): m.ball('stone', .045, at=(0, -.27, .03), sides=5, rows=3)
