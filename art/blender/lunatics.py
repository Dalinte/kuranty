"""Лунатики: ночная синева и лунный жёлтый. Крыши тёмные, поэтому силуэт держат светящиеся детали."""
import math
from common import building, circle, tint

M = 'glow:moon'

with building('moonhouse') as m:
    m.house(.44, .42, .5, 'night', peak=.2, turn=True); m.entry(at=(0, -.21, .05), size=(.14, .22)); m.box('night', (.48, .46, .04), at=(0, 0, .3))
    for a in (0, 180):
        with m.move(rot=a):
            for x in (-.11, .11): m.win(at=(x, -.21, .36), size=(.1, .13), pane=M)
    m.crescent(M, .34, .15, at=(.02, -.02, .92), turn=62)

with building('lamplighter') as m:
    m.box('stone', (.8, .54, .04))
    with m.move((-.17, .04, .02)):
        m.house(.4, .4, .34, 'night', peak=.26); m.entry(at=(-.06, -.2, .05), size=(.13, .21)); m.win(at=(.11, -.2, .14), size=(.08, .12), pane=M); m.win(at=(0, .2, .13), size=(.16, .13), rot=180, pane=M); m.chimney(at=(-.12, .06, .46), size=(.08, .08, .2))
    m.lathe('iron', [(.09, .03), (.07, .09), (.035, .13)], 8, at=(.32, .02, 0)); m.tube('iron', [(.32, .02, .1), (.33, .02, .5), (.33, .0, .85), (.28, -.04, 1.02), (.17, -.08, 1.08), (.08, -.11, 1.02)], [.034, .028, .026, .024, .022, .02], 6)
    m.lathe('metal:brass', [(.07, .95), (.045, 1.0), (.0, 1.02)], 8, at=(.08, -.11, 0)); m.ball(M, .16, at=(.08, -.11, .82), sides=10, rows=6)
    for x in (-.025, .055): m.beam('plank', (.33 + x, -.2, .04), (.33 + x, -.03, .58), .022, bevel=0)
    for t in (.2, .45, .7): m.box('plank', (.09, .02, .02), at=(.345, -.2 + .17 * t, .04 + .54 * t), bevel=0)

with building('nightmarket') as m:
    m.box('stone', (.86, .6, .04))
    for x in (-.37, .37):
        for y, h in ((-.24, .5), (.22, .66)): m.box('wood', (.045, .045, h), at=(x, y, .03), bevel=0)
    m.awning(.88, .54, at=(0, .25, .7), drop=.17, paints=('night', 'night2'), n=6)
    with m.move((0, .25, .745), tilt=(17.5, 0)):
        for x, y, r in ((-.27, -.17, .1), (.02, -.36, .075), (.27, -.16, .085), (-.08, -.12, .05), (-.33, -.42, .05), (.3, -.41, .06)): m.star(M, r, .02, at=(x, y, 0), tilt=(-90, 0))
    m.box('wood2', (.76, .22, .2), at=(0, -.12, .03)); m.box('night2', (.8, .27, .03), at=(0, -.12, .22)); m.box('wall2', (.74, .04, .34), at=(0, .24, .03), bevel=0)
    for i, c in enumerate(('glow:#8fd3ff', 'glow:moon', 'glow:#f29bb2', 'glow:#a6d65a')): m.lathe(c, [(.045, .25), (.05, .31), (.018, .35), (.018, .39)], 7, at=(-.27 + i * .18, -.13, 0))
    ropes = [(-.44 + .11 * i, -.35, .53 - .05 * math.sin(math.pi * ((i % 4) / 4))) for i in range(9)]; m.tube('dark', ropes, .007, 3)
    for i, (x, y, z) in enumerate(ropes[1::2] + [ropes[0], ropes[-1]]): m.ball('glow:lamp' if i % 2 else 'glow:fire', .045, at=(x, y, z - .05), sides=7, rows=4, squash=1.15)

with building('owlery', height=1.05) as m:
    m.lathe('stone', [(.33, 0), (.33, .05)], 10); m.lathe('night', [(.27, .04), (.31, .28), (.3, .55), (.28, .7), (.29, .84), (.2, .97), (0, 1.0)], 12)
    for i, (z, w) in enumerate(((.42, .26), (.33, .3), (.24, .26))):   # перья на груди
        for x in (-w / 3, 0, w / 3): m.ball('wall' if i % 2 else 'wall2', .062, at=(x, -.265 + abs(x) * .25, z), sides=6, rows=4, squash=.9)
    m.entry(at=(0, -.27, .03), size=(.13, .17))
    for s in (-1, 1):
        with m.move((s * .115, -.25, .72), rot=s * 14):
            m.cyl('wall', .135, .05, sides=12, tilt=(90, 0)); m.cyl(M, .105, .075, sides=12, tilt=(90, 0)); m.cyl('dark', .045, .09, sides=8, tilt=(90, 0))
        m.cone('night', .1, .26, at=(s * .17, -.05, .88), sides=5, tilt=(8, s * 20)); m.cone('blossom', .05, .15, at=(s * .172, -.1, .9), sides=4, tilt=(8, s * 20))
        with m.move((s * .29, .02, .3), tilt=(0, s * -5)): m.extrude('night2', [(0, -.16), (.13, 0), (.15, .2), (.05, .34), (-.05, .3)], .07 * s, rot=90)
    m.cone('ochre', .045, .13, at=(0, -.27, .68), sides=4, tilt=(125, 0))
    m.win(at=(0, .29, .5), size=(.12, .16), rot=180, arch=True, pane=M)

with building('bedroom') as m:
    m.box('wood', (.66, .82, .06), at=(0, 0, .06))
    for x in (-.3, .3): m.box('wood', (.09, .84, .1), at=(x, 0, 0), bevel=0)
    m.box('wood2', (.66, .06, .4), at=(0, -.4, .06)); m.entry(at=(0, -.43, .07), size=(.14, .24))
    for x in (-.2, .2): m.win(at=(x, -.43, .17), size=(.12, .13), pane=M)
    for x in (-.3, .3): m.box('wood', (.08, .08, .48), at=(x, -.4, .05), bevel=0); m.ball('metal:gold', .055, at=(x, -.4, .56), sides=7, rows=4)
    m.box('white', (.6, .76, .16), at=(0, 0, .12), bevel=.03); m.box('night', (.66, .5, .15), at=(0, -.12, .17), bevel=.04); m.box('moon', (.67, .1, .155), at=(0, .11, .172), bevel=.03)
    for x, y in ((-.17, -.05), (.12, -.22), (.18, -.0)): m.star(M, .065, .02, at=(x, y, .328), tilt=(-90, 0))
    with m.move((0, .27, .37), tilt=(24, 0)): m.ball('white', .22, sides=9, rows=4, squash=.42)
    m.box('wood2', (.66, .06, .62), at=(0, .41, .06))
    for x in (-.31, .31): m.box('wood', (.055, .055, .86), at=(x, .4, .05), bevel=0); m.box('wood', (.045, .045, .86), at=(x, .14, .05), bevel=0)
    m.hip('night', (.8, .46, .2), at=(0, .26, .92), ridge=.6); m.awning(.76, .05, at=(0, .08, .94), drop=.03, paints=('night2', 'moon'), n=6)
    for s in (-1, 1): m.lathe('night2', [(.07, .3), (.03, .55), (.09, .9)], 6, at=(s * .32, .15, 0)); m.lathe('metal:gold', [(.036, .52), (.045, .55), (.036, .58)], 6, at=(s * .32, .15, 0))
    m.crescent(M, .1, .04, at=(.0, .01, 1.02), turn=35)

with building('mooncat') as m:
    cat = '#34345c'
    m.box('moon', (.8, .7, .16), at=(0, 0, 0), bevel=.065); m.box('night', (.83, .73, .035), at=(0, 0, .07), bevel=.012)
    for x in (-.4, .4):
        for y in (-.35, .35): m.ball('crimson', .05, at=(x, y, .09), sides=6, rows=4)
    m.lathe(cat, [(.2, .13), (.27, .22), (.26, .34), (.17, .54), (.12, .66)], 11, at=(0, .05, 0)); m.ball('wall', .11, at=(0, -.1, .42), sides=8, rows=5, squash=1.3)
    for s in (-1, 1):
        m.tube(cat, [(s * .09, -.12, .42), (s * .1, -.21, .17)], [.07, .06], 7); m.ball('wall', .065, at=(s * .1, -.25, .17), sides=7, rows=4, squash=.75); m.ball(cat, .14, at=(s * .19, -.02, .24), sides=7, rows=4, squash=.85)
        m.cone(cat, .095, .2, at=(s * .125, -.0, .86), sides=4, tilt=(4, s * 14)); m.cone('blossom', .05, .12, at=(s * .125, -.055, .875), sides=4, tilt=(4, s * 14))
        with m.move((s * .09, -.17, .79), rot=s * 14): m.ball(M, .066, sides=9, rows=6, squash=1.1); m.box('dark', (.02, .03, .09), at=(0, -.055, -.045), bevel=0)
        for z in (-.02, .025): m.beam('white', (s * .06, -.21, .705), (s * .24, -.24, .71 + z * 1.6), .009, bevel=0)
    m.ball(cat, .21, at=(0, 0, .77), sides=11, rows=7, squash=.86); m.ball('blossom', .024, at=(0, -.215, .73), sides=5, rows=3)
    m.tube(cat, [(.1, .2, .2), (.3, .22, .2), (.38, .18, .38), (.35, .16, .6), (.4, .15, .8), (.5, .15, .86), (.56, .15, .77), (.52, .15, .7)], [.06, .06, .055, .052, .05, .05, .046, .036], 7)
    m.torus('crimson', .135, .025, n=11, sides=5, at=(0, .03, .62)); m.ball('metal:gold', .035, at=(0, -.12, .59), sides=7, rows=4)

with building('observatory') as m:
    m.lathe('stone', [(.42, 0), (.42, .05)], 14); m.lathe('wall', [(.35, .04), (.34, .4)], 14); m.lathe('metal:brass', [(.37, .38), (.38, .41), (.36, .44)], 14); m.entry(at=(0, -.34, .04), size=(.15, .24))
    for a in (55, -55, 130, -130, 180):
        with m.move(rot=a): m.win(at=(0, -.34, .15), size=(.1, .14), arch=True, pane=M)
    with m.part('dome', at=(0, 0, .43), axis='z', move='swing', amount=30) as p:
        with p.move(rot=-48):   # труба смотрит вбок, иначе с игровой камеры виден один объектив
            # Щель купола это светящиеся столбцы спереди и на макушке.
            prof = [(.37 * math.cos(math.pi / 2 * t), .37 * math.sin(math.pi / 2 * t)) for t in (0, .25, .5, .75)] + [(0, .375)]; n = 18
            p.patch(lambda i, row: M if i in (13, 12) or (i in (14, 11) and row == 3) else ('night', tint('night', 1.18))[row % 2], prof, n, turn=.5)
            for s in (-1, 1): p.tube('metal:brass', [(s * .072, -.385 * math.cos(math.radians(a)), .385 * math.sin(math.radians(a))) for a in (0, 25, 50, 72, 90)], .016, 4)
            with p.move((0, -.08, .2), tilt=(40, 0)):
                p.lathe('metal:brass', [(.09, .06), (.09, .3)], 12); p.lathe('metal:gold', [(.1, .26), (.115, .28), (.115, .5), (.135, .51), (.135, .58), (.1, .58)], 12); p.cyl('glow:#8fd3ff', .1, .012, at=(0, 0, .574), sides=12); p.lathe('night2', [(.118, .36), (.12, .42)], 12)

with building('midnight') as m:
    m.box('stone', (.8, .42, .06)); m.box('night2', (.7, .34, .05), at=(0, 0, .05))
    out, hole = [(x, .5 + z) for x, z in circle(.32, 11, 0, 180)], [(x, .5 + z) for x, z in circle(.21, 11, 0, 180)]
    m.extrude('night', [(.32, .09)] + out + [(-.32, .09), (-.21, .09)] + hole[::-1] + [(.21, .09)], .22)
    for s in (-1, 1): m.box('wall', (.15, .27, .06), at=(s * .265, 0, .09)); m.box('wall', (.14, .25, .045), at=(s * .265, 0, .46)); m.star(M, .05, .24, at=(s * .265, 0, .34)); m.lamp(at=(s * .37, -.13, .05), h=.22, k=.9)
    m.crescent(M, .2, .11, at=(0, 0, .98), turn=70); m.box('metal:gold', (.1, .13, .06), at=(0, 0, .79))
    with m.part('bell', at=(0, 0, .7), axis='y', move='swing', amount=22) as p:
        p.bell(.19, paint='metal:#4b5288', sides=12); p.lathe(M, [(.165, -.245), (.176, -.225), (.153, -.195)], 12)

with building('dreambook') as m:
    m.box('stone', (.62, .5, .06)); m.box('wall', (.54, .42, .34), at=(0, 0, .05)); m.box('wood', (.58, .46, .04), at=(0, 0, .36)); m.entry(at=(0, -.21, .05), size=(.15, .24))
    for x in (-.18, .18): m.win(at=(x, -.21, .15), size=(.1, .14), pane=M); m.win(at=(x * .7, .21, .15), size=(.12, .14), rot=180, pane=M)
    # Книга лежит страницами вверх и чуть наклонена к зрителю.
    with m.move((0, .02, .52), tilt=(24, 0)):
        for s in (-1, 1):
            top = [(0, .035), (.07, .1), (.18, .125), (.31, .1), (.42, .06)]; m.extrude('night', [(s * x, z) for x, z in ((0, -.05), (.46, -.02), (.46, .015), (0, -.015))], .66)
            m.extrude('white', [(0, -.012)] + [(s * x, z) for x, z in top] + [(s * .43, .015)], .58)
            for i in range(5):
                if s > 0 or i > 2: m.beam('wood', (s * .1, .19 - i * .095, .118), (s * (.34 if i % 2 else .3), .19 - i * .095, .098), .02, bevel=0)
        m.box('crimson', (.05, .34, .015), at=(.035, -.16, .085), bevel=0); m.extrude('crimson', [(-.03, 0), (.03, 0), (.03, -.24), (0, -.19), (-.03, -.24)], .018, at=(.035, -.33, .09), tilt=(-24, 0))
        m.crescent(M, .105, .03, at=(-.21, .1, .115), turn=-25, flat=True); m.star(M, .045, .03, at=(-.12, .19, .125), tilt=(-90, 0))

with building('fullmoon') as m:
    m.lathe('stone', [(.38, 0), (.38, .05), (.3, .08)], 12); m.lathe('metal:gold', [(.2, .07), (.21, .1), (.17, .13)], 10); m.lathe('night', [(.13, .12), (.11, .2), (.17, .3)], 9)
    m.box('night', (.4, .2, .1), at=(0, 0, .27), bevel=.03)
    for x, y, h in ((-.2, -.1, .22), (-.07, -.12, .15), (.07, -.12, .15), (.2, -.1, .22), (-.13, .12, .24), (.13, .12, .24)): m.tube('night', [(x * .75, y * .8, .31), (x * 1.15, y * 1.25, .31 + h * .6), (x * 1.3, y * .95, .33 + h)], [.05, .046, .034], 6)
    with m.part('disk', at=(0, 0, .36), axis='y', move='swing', amount=9) as p:
        with p.move((0, 0, .39)):
            p.lathe(M, [(.35, -.055), (.38, 0), (.35, .055)], 20, tilt=(90, 0), jitter=.01); p.torus('metal:gold', .385, .02, n=20, sides=5, stand=True)
            for s in (-1, 1):
                for x, z, r in ((-.12, .13, .085), (.13, .02, .06), (-.04, -.16, .07), (.12, .2, .035), (-.21, -.05, .035)): p.cyl('glow:#f0c65e', r, .012, at=(x, s * .055 + (.006 if s < 0 else .012), z), sides=9, tilt=(90, 0))
