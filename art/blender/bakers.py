"""Пекари: терракота и пшеница."""
import math, random
from common import building, circle, tint

with building('field') as m:
    m.box('soil', (.8, .54, .05), at=(0, .05, 0))
    for i in range(7):
        for j in range(4):
            x, y = -.33 + i * .11, -.13 + j * .125; k = random.uniform(.9, 1.12)
            with m.move((x, y, .04), tilt=(random.uniform(-7, 7), random.uniform(-7, 7)), scale=k): m.lathe(tint('wheat', random.choice((.88, 1, 1.12))), [(.028, 0), (.036, .24), (.064, .32), (0, .5)], 5)
    for a, b in (((-.42, -.24, 0), (.42, -.24, 0)), ((-.42, .34, 0), (.42, .34, 0)), ((-.42, -.24, 0), (-.42, .34, 0)), ((.42, -.24, 0), (.42, .34, 0))): m.fence('wood2', a, b, height=.17, gap=.2)
    for x in (-.24, .22): m.sheaf(at=(x, -.36, 0), h=.42, r=.13)

with building('mill') as m:
    m.lathe('stone', [(.27, 0), (.26, .1), (.235, .11)], 10); m.lathe('wall', [(.235, .1), (.165, .66)], 10); m.cyl('wood', .2, .035, at=(0, 0, .64), sides=10); m.cap('terra', .23, .3, at=(0, 0, .69), sides=10, ball='metal:gold')
    m.entry(at=(0, -.232, .02), size=(.15, .24)); m.win(at=(.0, .19, .36), size=(.1, .14), rot=180)
    for a in (60, -60, 125, -125):
        with m.move(rot=a): m.win(at=(0, -.208, .28), size=(.09, .13))
    m.beam('dark', (0, 0, .68), (0, -.27, .68), .05)
    with m.part('sails', at=(0, -.27, .68), axis='y', move='spin', amount=1) as p:
        p.lathe('wood', [(.055, -.02), (.055, .05), (0, .08)], 8, tilt=(90, 0))
        for i in range(4):
            with p.move((0, -.015, 0), tilt=(0, 45 + 90 * i)):
                p.box('wood', (.03, .025, .43), bevel=0); p.box('cloth', (.13, .014, .31), at=(.075, 0, .11), bevel=0); p.box('terra', (.13, .02, .05), at=(.075, 0, .38), bevel=0)
                for z in (.17, .27): p.box('wood', (.13, .024, .014), at=(.075, 0, z), bevel=0)
                p.box('wood', (.016, .024, .32), at=(.142, 0, .11), bevel=0)

with building('bakery') as m:
    with m.move((0, .08, 0)):
        m.house(.66, .44, .36, 'terra', peak=.3)
        for x in (-.2, .2): m.win(at=(x, .22, .15), rot=180)
        for s in (90, 270): m.win(at=(.33 if s == 90 else -.33, 0, .15), rot=s)
        m.chimney(at=(.2, .02, .5), size=(.15, .15, .38), paint='brick')
    m.entry(at=(-.24, -.14, .05), size=(.12, .21))
    with m.move((.09, -.2, 0)):
        m.extrude('brick', [(-.23, 0), (.23, 0)] + [(x, .2 + z) for x, z in circle(.23, 9, 0, 180)], .24); m.extrude('stone', [(-.18, .05), (.18, .05)] + [(x, .2 + z) for x, z in circle(.18, 9, 0, 180)], .24, at=(0, -.015, 0))
        m.extrude('glow:fire', [(-.135, .09), (.135, .09)] + [(x, .2 + z) for x, z in circle(.135, 9, 0, 180)], .24, at=(0, -.03, 0)); m.extrude('glow:lamp', [(-.08, .09), (.08, .09)] + [(x, .16 + z) for x, z in circle(.08, 7, 0, 180)], .24, at=(0, -.036, 0))
        m.box('stone', (.36, .1, .07), at=(0, -.16, 0))
        for x in (-.09, .04): m.ball('bread', .055, at=(x, -.16, .1), sides=7, rows=4, squash=.7)

with building('barn') as m:
    w, h = .4, .3; prof = [(-w, h), (-w * .74, h + .24), (0, h + .4), (w * .74, h + .24), (w, h)]
    m.box('stone', (.84, .56, .05), at=(0, .06, 0)); m.extrude('brick', [(-.36, .04), (.36, .04)] + [(x * .9, z) for x, z in reversed(prof)], .5, at=(0, .06, 0))
    for (x0, z0), (x1, z1) in zip(prof, prof[1:]):
        n = ((z0 - z1), (x1 - x0)); L = math.hypot(*n); n = (n[0] / L * .055, n[1] / L * .055)
        for i, y in enumerate((-.2, 0, .2)): m.extrude(tint('terra', (.93, 1.06, .98)[i]), [(x0, z0), (x1, z1), (x1 + n[0], z1 + n[1]), (x0 + n[0], z0 + n[1])], .205, at=(0, y + .06, 0))
    m.box('white', (.42, .03, .38), at=(0, -.195, .04), bevel=0); m.box('dark', (.35, .03, .34), at=(0, -.2, .04), bevel=0); m.win(at=(0, -.195, .47), size=(.14, .13), frame='white')
    for s in (-1, 1):
        with m.move((s * .19, -.21, .05), rot=s * 62):
            with m.move((s * .09, 0, 0)):
                m.box('red', (.18, .03, .34), bevel=0); m.beam('white', (-.08, -.018, .02), (.08, -.018, .32), .022, bevel=0); m.beam('white', (.08, -.018, .02), (-.08, -.018, .32), .022, bevel=0)
    m.lathe('wheat', [(.2, 0), (.15, .09), (.07, .19), (0, .24)], 9, at=(0, -.24, 0), jitter=.09); m.sack(at=(.27, -.33, 0), r=.07); m.sack(at=(-.27, -.33, 0), r=.07)
    for x in (-.18, .18): m.win(at=(x, .31, .16), rot=180, frame='white')

with building('bakeshop') as m:
    m.box('stone', (.74, .56, .06)); m.box('wall', (.62, .42, .4), at=(0, .06, .05)); m.box('terra', (.72, .52, .06), at=(0, .06, .44)); m.box('terra', (.6, .4, .05), at=(0, .06, .5))
    m.win(at=(.11, -.15, .15), size=(.3, .19)); m.entry(at=(-.2, -.15, .05), size=(.13, .24)); m.awning(.7, .2, at=(0, -.14, .46), drop=.09, paints=('terra', 'cloth'))
    for x in (-.16, .16): m.win(at=(x, .27, .18), rot=180, size=(.13, .15))
    m.box('wood', (.34, .09, .09), at=(.11, -.2, .05), bevel=0)
    for i in range(4): m.ball('crust', .042, at=(-.02 + i * .085, -.2, .16), sides=6, rows=4, squash=.8)
    # Крендель: дуга сверху, концы перекрещены и прижаты к ней.
    half = [(.15, .07), (.07, .2), (-.02, .32), (-.08, .44), (-.18, .55), (-.31, .53), (-.38, .4), (-.35, .24), (-.24, .1), (-.1, .03)]
    path = half + [(-x, z) for x, z in reversed(half)]
    with m.move((0, .06, .55)): m.tube('bread', [(x, (-.05 if i < 3 else .05 if i > 16 else 0), z) for i, (x, z) in enumerate(path)], [.04] + [.06] * 18 + [.04], 7)

with building('weighhouse') as m:
    m.house(.44, .42, .34, 'terra', peak=.22, over=.1); m.entry(at=(0, -.21, .04), size=(.13, .23))
    for x in (-.15, .15): m.win(at=(x, -.21, .14), size=(.07, .13)); m.win(at=(x * .8, .21, .14), size=(.1, .13), rot=180)
    m.lathe('metal:brass', [(.07, .56), (.035, .62), (.03, .98), (.05, 1.0), (0, 1.07)], 8)
    with m.move((0, 0, .96), tilt=(0, 7)):
        m.box('metal:brass', (.94, .05, .06), at=(0, 0, -.03), bevel=.01)
    for s, z in ((-1, 1.01), (1, .9)):
        x = s * .45
        for a in (30, 150, 270): m.beam('dark', (x, 0, z), (x + .13 * math.cos(math.radians(a)), .13 * math.sin(math.radians(a)), z - .3), .011, bevel=0)
        m.lathe('metal:gold', [(.05, z - .38), (.13, z - .34), (.165, z - .28), (.13, z - .28)], 10, at=(x, 0, 0))
        if s < 0: m.sack(at=(x, 0, z - .32), r=.075)
        else: m.sheaf(at=(x, 0, z - .32), h=.2, r=.07)

with building('confectionery', height=1.02) as m:
    m.cyl('stone', .4, .05, sides=12); m.cyl('wall', .34, .32, at=(0, 0, .04), sides=12); m.entry(at=(0, -.335, .04), size=(.15, .23))
    for a in (55, -55):
        with m.move(rot=a): m.win(at=(0, -.33, .13), size=(.11, .14))
    # Каждый ярус: корж, глазурь и волна крема по краю.
    for r, z, h in ((.4, .35, .16), (.27, .55, .15)):
        m.lathe('crust', [(r * .97, z), (r * .97, z + h * .6)], 12); m.lathe('terra', [(r, z + h * .45), (r * 1.02, z + h * .8), (r * .9, z + h)], 12)
        for i, _ in m.ring(8, r * .97): m.ball('terra', r * .16, at=(0, 0, z + h * .42), sides=5, rows=3, squash=1.1)
        for i, _ in m.ring(6, r * .8): m.ball('white', r * .2, at=(0, 0, z + h * 1.05), sides=6, rows=3, squash=.9)
    m.lathe('white', [(.15, .7), (.17, .75), (.1, .84), (0, .9)], 9); m.ball('red', .1, at=(0, 0, .93), sides=8, rows=5); m.tube('leaf2', [(0, 0, 1.02), (.02, 0, 1.08), (.07, 0, 1.13)], .01, 4)

with building('canteen') as m:
    m.box('stone', (.86, .5, .05), at=(0, .06, 0))
    for x in (-.38, .38):
        for y in (-.02, .27): m.box('wood', (.05, .05, .42), at=(x, y, .04), bevel=0)
    m.box('wall', (.8, .04, .3), at=(0, .27, .04)); m.roof('terra', (.92, .44, .18), at=(0, .13, .46), wall=None)
    for x in (-.29, .29):
        m.box('plank', (.2, .24, .025), at=(x, -.02, .19), bevel=0); m.box('wood', (.06, .1, .15), at=(x, -.02, .04), bevel=0)
        for y in (-.07, .04): m.lathe('white', [(.03, .215), (.05, .245)], 7, at=(x, y, 0))
    for x in (-.25, .25): m.lamp(at=(x, .2, .05), h=.2)
    with m.move((0, -.2, 0)):
        for a in circle(.12, 5): m.lathe('glow:fire', [(.045, .02), (.05, .06), (0, .15)], 5, at=(a[0], a[1], 0))
        for a in (0, 60, 120): m.box('wood', (.34, .05, .05), rot=a, bevel=0)
        m.lathe('#4a4350', [(.12, .11), (.21, .2), (.22, .33), (.19, .4), (.22, .43), (.18, .43)], 12); m.cyl('#f0a03c', .18, .012, at=(0, 0, .424), sides=12)
        for x, y, c in ((-.08, -.05, 'red'), (.07, .07, 'leaf'), (.04, -.09, 'crust')): m.ball(c, .035, at=(x, y, .43), sides=5, rows=3)
        for s in (-1, 1): m.torus('metal:brass', .045, .014, n=8, sides=4, stand=True, at=(s * .25, 0, .33))
        m.tube('metal:brass', [(.02, .0, .4), (.1, -.04, .66), (.2, -.08, .98), (.26, -.1, 1.03), (.3, -.12, .98)], .028, 6)

with building('apprentice') as m:
    m.house(.44, .44, .42, 'terra', peak=.34); m.entry(at=(-.09, -.22, .05), size=(.13, .22)); m.win(at=(.12, -.22, .2), size=(.11, .14))
    for x in (-.1, .12): m.win(at=(x, .22, .19), rot=180)
    m.win(at=(-.22, 0, .19), rot=270); m.chimney(at=(-.13, .06, .55), size=(.1, .1, .32), paint='brick')
    m.warp(lambda x, y, z: (x * (1 + .12 * math.sin(z * 5)) + .1 * math.sin(z * 4.2) - .17, y, z + .05 * x))
    with m.move((.5, -.14, .02), tilt=(-4, -19), scale=1.18):
        m.lathe('wood', [(.035, 0), (.05, .04), (.035, .12)], 8); m.lathe('crust', [(.08, .12), (.105, .15), (.105, .72), (.08, .75)], 10, jitter=.05); m.lathe('wood', [(.035, .75), (.05, .83), (.035, .88)], 8)
    m.sack(at=(-.36, -.28, 0), r=.08)

with building('oven', height=0.9) as m:
    m.lathe('stone', [(.45, 0), (.45, .07), (.42, .09)], 14)
    prof = [(.4 * math.cos(math.pi / 2 * t), .1 + .62 * math.sin(math.pi / 2 * t)) for t in (0, .17, .34, .51, .68, .84)]; prof[0] = (.4, .08)
    m.patch(lambda i, row: 'cloth' if (i + row) % 2 else ('terra', 'wheat')[row % 2], prof, 16)
    m.lathe('brick', [(.12, .66), (.1, .74), (.1, .98)], 8); m.lathe('stone', [(.14, .96), (.14, 1.02)], 8); m.cyl('glow:fire', .08, .01, at=(0, 0, 1.02), sides=8)
    for a, k in ((0, 1.25), (72, 1), (-72, 1)):
        with m.move(rot=a):
            with m.move((0, -.34, .06), scale=(k, 1, k)):
                m.extrude('brick', [(-.14, 0), (.14, 0)] + [(x, .14 + z) for x, z in circle(.14, 7, 0, 180)], .18); m.extrude('glow:fire', [(-.095, .03), (.095, .03)] + [(x, .14 + z) for x, z in circle(.095, 7, 0, 180)], .19)
                m.extrude('glow:lamp', [(-.05, .03), (.05, .03)] + [(x, .1 + z) for x, z in circle(.05, 5, 0, 180)], .2)
