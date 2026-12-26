"""Общие здания: синий во многих оттенках.
Здание стоит передом к краю циферблата, поэтому камера видит его с любой стороны. Главная примета
должна быть на крыше или по кругу: на вокзале от дома остаётся пятно в 30–40 пикселей."""
import math
from common import building, circle

with building('house') as m:
    m.box('stone', (.46, .44, .07)); m.box('wall', (.38, .36, .84), at=(0, 0, .05), bevel=0)
    for z in (.31, .57): m.box('slate', (.43, .41, .03), at=(0, 0, z), bevel=0)
    m.box('white', (.46, .44, .04), at=(0, 0, .88), bevel=0); m.box('slate', (.45, .43, .13), at=(0, 0, .92), taper=(.72, .7)); m.box('slate', (.34, .32, .02), at=(0, 0, 1.05), bevel=0)
    m.entry(at=(-.08, -.18, .06), size=(.11, .2)); m.win(at=(.09, -.18, .13), size=(.09, .12))
    for a, w in ((0, .18), (180, .18), (90, .19), (270, .19)):
        with m.move(rot=a):
            for z in (.38, .65):
                for x in (-.09, .09) if a in (0, 90) else (0,): m.win(at=(x, -w, z), size=(.085 if a in (0, 90) else .15, .14))
    for x, y in ((-.13, .08), (.13, -.08)): m.box('brick', (.1, .1, .32), at=(x, y, .96), bevel=0); m.box('white', (.13, .13, .04), at=(x, y, 1.26), bevel=0)

with building('market') as m:
    m.box('stone', (.86, .6, .04))
    for x in (-.36, .36):
        for y, h in ((-.2, .46), (.2, .62)): m.box('wood', (.045, .045, h), at=(x, y, .03), bevel=0)
    m.awning(.88, .56, at=(0, .25, .66), drop=.16)
    m.box('wood2', (.76, .24, .2), at=(0, -.14, .03)); m.box('wood', (.8, .28, .03), at=(0, -.14, .22))
    for i, c in enumerate(('red', 'crust', 'leaf')):
        with m.move((-.25 + i * .25, -.16, .25), tilt=(14, 0)):
            m.box('plank', (.22, .2, .06), bevel=0)
            for j in range(4): m.ball(c, .052, at=(-.05 + .1 * (j % 2), -.045 + .09 * (j // 2), .08), sides=6, rows=4)
    m.box('wall2', (.76, .04, .34), at=(0, .22, .03)); m.barrel(at=(.4, .12, .03), r=.07, height=.17); m.crate(at=(-.42, .0, .03), s=.13)

with building('pier') as m:
    m.lathe('stone', [(.45, 0), (.45, .05), (.4, .07)], 14); m.cyl('water', .4, .015, at=(0, 0, .065), sides=14)
    for r in (.36, .2): m.torus('foam', r, .006, at=(.0, -.02, .082), n=14, sides=3)
    for i in range(8): m.box('plank' if i % 2 else 'wood2', (.24, .085, .03), at=(-.14, .38 - i * .093, .13), bevel=0)
    for x in (-.26, -.02):
        for y in (.22, -.24): m.cyl('wood', .025, .17, at=(x, y, .04), sides=6)
    with m.move((.2, -.12, .08), rot=18):
        hull = [(0, -.25), (.09, -.1), (.1, .1), (.06, .2), (-.06, .2), (-.1, .1), (-.09, -.1)]
        m.poly('red', [(x * .7, y * .85, 0) for x, y in hull] + [(x, y, .1) for x, y in hull], [tuple(range(7)), tuple(range(7, 14))] + [(i, (i + 1) % 7, 7 + (i + 1) % 7, 7 + i) for i in range(7)])
        m.box('cloth', (.17, .05, .02), at=(0, .03, .1), bevel=0); m.box('cloth', (.13, .04, .02), at=(0, -.09, .1), bevel=0)
    m.beam('wood', (-.12, .3, .1), (-.12, .3, .95), .06); m.beam('wood', (-.12, .3, .9), (.24, .1, .9), .05); m.beam('wood', (-.12, .3, .68), (.04, .21, .9), .035)
    with m.move((.2, .1, .84), rot=-15, tilt=(0, 90)):
        m.tube('dark', [(-.06, 0, 0), (.04, 0, 0)], .008, 4)
        m.fish('#5f93e0')

with building('chapel') as m:
    m.box('stone', (.58, .58, .05), bevel=0)
    for a in (0, 90): m.box('white', (.26, .5, .18), at=(0, 0, .04), rot=a, bevel=0); m.roof('blue', (.54, .36, .14), at=(0, 0, .21), rot=90 + a, wall='white', rows=1)
    m.box('white', (.27, .27, .5), at=(0, 0, .05), bevel=0); m.box('blue', (.34, .34, .04), at=(0, 0, .53), bevel=0)
    for x in (-.11, .11):
        for y in (-.11, .11): m.box('white', (.05, .05, .24), at=(x, y, .56), bevel=0)
    m.box('blue', (.35, .35, .05), at=(0, 0, .79), bevel=0); m.lathe('white', [(.2, .83), (.17, .87), (0, 1.52)], 8, turn=.5); m.ball('metal:gold', .05, at=(0, 0, 1.52), sides=7, rows=5)
    m.entry(at=(0, -.25, .05), size=(.12, .15))
    for a in range(4):
        with m.move(rot=a * 90):
            m.win(at=(0, -.135, .38), size=(.08, .12), arch=True)
            if a: m.win(at=(0, -.25, .08), size=(.09, .12), arch=True)
    with m.part('bell', at=(0, 0, .78), axis='y', move='swing', amount=24) as p: p.bell(.115, paint='metal:gold')

with building('tavern') as m:
    m.box('stone', (.62, .5, .07), taper=1.04); m.box('wall', (.6, .48, .2), at=(0, 0, .06), taper=1.14); m.box('wall', (.684, .547, .14), at=(0, 0, .26), taper=.9)
    for x in (-.31, .31):
        for y in (-1, 1): m.beam('wood', (x * .97, y * .26, .06), (x * 1.08, y * .285, .27), .04, bevel=0); m.beam('wood', (x * 1.08, y * .285, .27), (x * .97, y * .255, .4), .04, bevel=0)
    m.box('azure', (.8, .68, .05), at=(0, 0, .39), bevel=0); m.box('azure', (.76, .64, .16), at=(0, 0, .44), taper=(.62, .55), bevel=0)
    for a in (0, 180):
        with m.move(rot=a):
            for x in (-.21, .21): m.win(at=(x, -.272, .17), size=(.13, .14))
    m.entry(at=(0, -.265, .05), size=(.16, .24)); m.chimney(at=(-.29, .15, .44), size=(.1, .1, .2))
    with m.move((0, 0, .59), rot=-35, scale=(1.5, 1.5, 1.45)):   # кружка стоит на крыше: её видно с любой стороны
        m.lathe('crust', [(.13, 0), (.145, .15), (.13, .29)], 10, jitter=.09)
        for z in (.05, .21): m.lathe('metal:brass', [(.14, z), (.152, z + .02), (.145, z + .04)], 10)
        m.ball('white', .15, at=(0, 0, .29), sides=8, rows=4, squash=.55); m.ball('white', .07, at=(-.09, -.07, .27), sides=6, rows=4)
        m.tube('crust', [(.13, 0, .06), (.24, 0, .07), (.27, 0, .15), (.24, 0, .23), (.13, 0, .24)], .028, 5)

with building('post') as m:
    m.box('stone', (.8, .62, .06), bevel=0); m.box('wall', (.7, .52, .26), at=(0, 0, .05), bevel=0); m.box('sky', (.84, .66, .05), at=(0, 0, .3)); m.box('sky', (.76, .58, .08), at=(0, 0, .35), taper=(.86, .84), bevel=0)
    m.entry(at=(-.2, -.26, .05), size=(.13, .19))
    for a, w in ((0, .26), (180, .26)):
        with m.move(rot=a):
            for x in (.02, .2) if a == 0 else (-.18, .18): m.win(at=(x, -w, .12), size=(.12, .12))
    for a in (90, 270):
        with m.move(rot=a): m.win(at=(0, -.35, .12), size=(.16, .12))
    # Письмо на крыше одинаковое со всех четырёх сторон и сверху.
    with m.move((0, 0, .43)):
        W, D, H = .6, .44, .34; m.box('white', (W, D, H), bevel=.012)
        for a, w, d in ((0, W, D), (90, D, W), (180, W, D), (270, D, W)):
            with m.move(rot=a):
                e = -d / 2 - .008; m.tube('royal', [(-w / 2 + .01, e, H - .015), (0, e, H * .4), (w / 2 - .01, e, H - .015)], .017, 4); m.cyl('red', .062, .035, at=(0, e + .012, H * .42), sides=8, tilt=(90, 0))
        for s in (-1, 1): m.tube('royal', [(s * W / 2 * .95, -D / 2 * .95, H + .006), (0, 0, H + .006)], .017, 4); m.tube('royal', [(s * W / 2 * .95, D / 2 * .95, H + .006), (0, 0, H + .006)], .017, 4)
        m.cyl('red', .085, .035, at=(0, 0, H), sides=9)
    for x, y, z, r in ((.24, -.14, .81, 40), (-.33, -.22, .47, -60)):
        with m.move((x, y, z), rot=r, scale=1.3): m.ball('white', .045, sides=6, rows=4, squash=.8); m.ball('white', .026, at=(0, -.04, .035), sides=5, rows=3); m.cone('crust', .01, .025, at=(0, -.06, .035), sides=4, tilt=(90, 0)); m.box('steel', (.035, .06, .012), at=(0, .055, .0), bevel=0)

with building('square') as m:
    m.lathe('stone', [(.45, 0), (.45, .035), (.42, .05)], 14); m.cyl('grass', .4, .03, at=(0, 0, .035), sides=14)
    m.box('stone', (.16, .4, .02), at=(-.06, -.22, .055), bevel=0, rot=12)
    m.cyl('wood', .05, .5, at=(.1, .1, .05), sides=7, top=.035); m.crown(.27, at=(.1, .1, .74), n=6, squash=1.15); m.ball('leaf', .17, at=(.1, .1, 1.0), sides=7, rows=4)
    with m.move((.12, -.24, .06), rot=8):
        for y, z in ((-.05, .1), (0, .1)): m.box('blue', (.3, .042, .022), at=(0, y, z), bevel=0)
        for z in (.15, .2): m.box('blue', (.3, .02, .035), at=(0, .035, z), bevel=0)
        for x in (-.12, .12): m.box('dark', (.025, .1, .1), at=(x, 0, 0), bevel=0); m.box('dark', (.025, .02, .23), at=(x, .045, 0), bevel=0)
    m.lamp(at=(-.27, -.12, .05), h=.44, k=1.5)
    for a in (150, 190, 235): m.ball('leaf2', .07, at=(math.cos(math.radians(a)) * .33, math.sin(math.radians(a + 180)) * .33 * -1 if a < 0 else .3 * math.sin(math.radians(a - 90)), .09), sides=6, rows=4)

with building('keymaker') as m:
    m.house(.7, .52, .3, peak=.24, over=.14); m.entry(at=(-.2, -.26, .04), size=(.14, .21)); m.win(at=(.13, -.26, .1), size=(.24, .13))
    for x in (-.15, .15): m.win(at=(x, .26, .1), size=(.14, .13), rot=180)
    m.chimney(at=(-.27, .1, .38), size=(.1, .1, .2))
    with m.move((.06, 0, .5), rot=35):   # поворот: ровно с торца кольца ключа не видны
        m.lathe('metal:brass', [(.09, 0), (.09, .06), (.045, .08), (.045, .24), (.07, .26), (.07, .3), (.03, .34)], 10)
        for s in (-1, 1): m.torus('metal:brass', .115, .042, n=12, sides=6, stand=True, at=(s * .135, 0, .38))
        m.ball('metal:gold', .05, at=(0, 0, .39), sides=7, rows=4)

with building('fountain') as m:
    m.lathe('stone', [(.45, 0), (.45, .04), (.4, .05), (.42, .17), (.44, .19), (.38, .19), (.37, .14)], 14); m.cyl('water', .38, .01, at=(0, 0, .145), sides=14)
    m.lathe('stone', [(.09, .14), (.06, .3), (.1, .36), (.26, .44), (.27, .47), (.23, .47)], 12); m.cyl('water', .235, .01, at=(0, 0, .455), sides=12)
    m.lathe('stone', [(.05, .46), (.04, .6), (.07, .63), (.15, .69), (.155, .715), (.12, .715)], 10); m.cyl('water', .13, .01, at=(0, 0, .705), sides=10)
    m.lathe('foam', [(.035, .71), (.03, .95), (.06, 1.05), (.035, 1.12), (0, 1.16)], 7)
    for r0, z0, r1, z1, n in ((.13, .71, .24, .46, 6), (.25, .47, .36, .15, 8)):
        for i, _ in m.ring(n, 0): m.tube('foam', [(0, -r0, z0), (0, -(r0 + r1) / 2 - .02, z0 - .03), (0, -r1, z1)], .02, 4)
    for i, _ in m.ring(6, 0): m.tube('foam', [(0, -.02, 1.08), (0, -.08, 1.06), (0, -.12, .9), (0, -.13, .72)], [.016, .02, .016, .01], 4)

with building('fair') as m:
    m.lathe('stone', [(.44, 0), (.44, .05)], 14); m.lathe('red', [(.41, .05), (.41, .1)], 14); m.cyl('plank', .39, .02, at=(0, 0, .1), sides=14)
    m.lathe('white', [(.1, .11), (.08, .2), (.08, .6)], 8)
    with m.part('top', at=(0, 0, .12), axis='z', move='spin', amount=1) as p:
        p.tent(('sky', 'cloth'), [(.46, .42), (.47, .5), (.2, .72), (.05, .92)], 12); p.lathe('dark', [(.0, .44), (.45, .43), (.45, .44)], 12)
        p.ball('metal:gold', .05, at=(0, 0, .94), sides=7, rows=4); p.flag('red', at=(0, 0, .95), h=.16, w=.13)
        for i, _ in p.ring(6, .465): p.ball('glow:lamp', .024, at=(0, 0, .43), sides=5, rows=3)
        for i, _ in p.ring(5, .31):
            with p.move((0, 0, .06 + .05 * (i % 2)), rot=90):
                c = ('white', 'crust', 'steel', 'red', 'white')[i]
                p.cyl('metal:gold', .009, .38, sides=4); p.box(c, (.05, .16, .075), at=(0, 0, .08), bevel=.012); p.box(c, (.036, .05, .12), at=(0, -.075, .12), tilt=(24, 0), bevel=0); p.box(c, (.036, .085, .045), at=(0, -.14, .21), bevel=0); p.box('blue', (.056, .06, .03), at=(0, .01, .135), bevel=0)
                for y in (-.055, .055): p.box(c, (.045, .022, .09), at=(0, y, 0), bevel=0)

with building('warehouse') as m:
    m.box('stone', (.86, .46, .06), bevel=0); m.box('brick', (.8, .4, .32), at=(0, 0, .05), bevel=0)
    for i in range(3):   # пилообразная крыша со светящимися фонарями
        x = -.4 + i * .267; tri = [(0, 0), (.267, 0), (0, .25)]
        m.extrude('brick', tri, .4, at=(x, 0, .37)); m.poly('slate', [(x + a, y, .37 + z) for y in (-.24, .24) for a, z in ((-.03, .27), (.29, -.03), (.32, .015), (0, .315))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
        m.box('glow:glow', (.02, .3, .13), at=(x - .012, 0, .42), bevel=0)
    for x in (-.29, .29): m.win(at=(x, -.2, .15), size=(.13, .13), frame='wall')
    for x in (-.2, .2): m.win(at=(x, .2, .15), size=(.18, .13), rot=180, frame='wall')
    m.box('wall', (.27, .03, .27), at=(0, -.2, .05), bevel=0); m.box('wood', (.22, .04, .24), at=(0, -.205, .05), bevel=0); m.beam('plank', (-.09, -.23, .07), (.09, -.23, .27), .022, bevel=0)
    m.beam('wood', (0, .0, .5), (0, -.46, .5), .05); m.tube('dark', [(0, -.42, .5), (0, -.42, .34)], .01, 4); m.torus('metal:brass', .045, .015, n=8, sides=5, a0=-200, a1=60, stand=True, at=(0, -.42, .3))
    for x, y in ((.24, -.32), (.37, -.29)): m.barrel(at=(x, y, 0), r=.075, height=.18)
    m.crate(at=(-.3, -.3, 0), s=.12)

with building('watchtower') as m:
    m.lathe('stone', [(.21, 0), (.2, .06), (.15, .1)], 8, turn=.5); m.lathe('wall', [(.145, .08), (.105, .74)], 8, turn=.5)
    m.lathe('blue', [(.105, .66), (.21, .78), (.22, .8)], 8, turn=.5); m.cyl('wood', .24, .035, at=(0, 0, .8), sides=8, turn=.5)
    m.lathe('blue', [(.225, .82), (.24, .93), (.2, .93), (.19, .84)], 8, turn=.5)
    m.extrude('blue', [(-.06, .47), (0, .42), (.06, .47), (.06, .7), (-.06, .7)], .02, at=(0, -.135, 0))
    m.lathe('stone2', [(.07, .83), (.06, .9), (.13, .98), (.13, 1.01)], 8)
    m.lathe('glow:fire', [(.1, 1.0), (.12, 1.07), (.06, 1.19), (0, 1.3)], 7); m.lathe('glow:lamp', [(.07, 1.02), (.08, 1.07), (0, 1.2)], 6, at=(-.03, -.06, 0))
    m.entry(at=(0, -.142, .05), size=(.11, .18))
    for z, a in ((.26, 0), (.48, 90), (.48, 270), (.32, 180)):
        with m.move(rot=a): m.win(at=(0, -.13 + (z - .3) * .055, z), size=(.055, .1))

with building('theatre') as m:
    m.box('stone', (.84, .74, .05), bevel=0); m.steps('stone', .4, 2, at=(0, -.36, 0), run=.04)
    m.box('wall', (.52, .42, .42), at=(0, 0, .08), bevel=0)
    for a, w, d in ((0, .7, .6), (90, .6, .7), (180, .7, .6), (270, .6, .7)):   # занавес и колонны идут по всем сторонам
        with m.move(rot=a):
            for s in (-1, 1): m.lathe('red', [(.085, .09), (.05, .27), (.095, .5)], 6, at=(s * w * .2, -d / 2 + .07, 0), jitter=.1)
            m.box('red', (w * .8, .05, .09), at=(0, -d / 2 + .05, .42), bevel=0)
            for x in (-.5, -.0) if a % 180 else (-.5, -.17, .17): m.cyl('white', .04, .42, at=(x * w, -d / 2, .09), sides=6)
    m.extrude('glow:lamp', [(-.07, 0), (.07, 0), (.07, .3), (-.07, .3)], .03, at=(0, -.225, .09))
    m.box('white', (.82, .72, .07), at=(0, 0, .5), bevel=0); m.box('red', (.75, .65, .035), at=(0, 0, .565), bevel=0)
    m.lathe('white', [(.29, .6), (.29, .68), (.31, .7)], 12); dome = [(.3 * math.cos(math.pi / 2 * t), .7 + .3 * math.sin(math.pi / 2 * t)) for t in (0, .25, .5, .75, .95)]; m.lathe('royal', dome, 12)
    for i, _ in m.ring(6, 0): m.tube('metal:gold', [(0, -r - .005, z) for r, z in dome], .014, 4)
    m.lathe('metal:gold', [(.07, .99), (.05, 1.04), (.075, 1.08), (.03, 1.13), (0, 1.2)], 7)

with building('booth', height=1.02) as m:
    m.lathe('stone', [(.42, 0), (.42, .03)], 12); m.tent(('blue', 'cloth'), [(.36, .03), (.36, .33)], 12); m.tent(('cloth', 'blue'), [(.43, .3), (.42, .37), (.2, .58), (.1, .74)], 12); m.lathe('dark', [(0, .31), (.42, .305), (.42, .31)], 12)
    m.extrude('dark', [(-.1, 0), (.1, 0), (0, .3)], .03, at=(0, -.355, .03)); m.extrude('glow:glow', [(-.065, 0), (.065, 0), (0, .24)], .03, at=(0, -.365, .03))
    for s in (-1, 1): m.extrude('red', [(s * .12, 0), (s * .16, 0), (s * .02, .31), (0, .31)], .05, at=(0, -.365, .03))
    with m.move((0, 0, .72), tilt=(6, 10)):
        m.lathe('#2b2540', [(.24, 0), (.25, .03), (.15, .035), (.14, .1), (.165, .34), (.0, .345)], 12); m.lathe('red', [(.147, .04), (.151, .12)], 12)
