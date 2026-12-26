"""Алхимики: пурпур, золото и крупное цветное стекло."""
import math
from common import building, circle, tint

MINT, GOLD = 'glow:mint', 'metal:gold'

with building('herbalist') as m:
    m.lathe('leaf2', [(.45, 0), (.44, .05)], 14); m.lathe('soil', [(.42, .04), (.34, .1), (.2, .16)], 14)
    # Камни идут спиралью от края к ступке, травы растут между витками.
    n = 24; sp = [(math.cos(a) * r, math.sin(a) * r, z) for a, r, z in ((-1.9 + 9.6 * i / (n - 1), .43 - .21 * i / (n - 1), .06 + .12 * i / (n - 1)) for i in range(n))]
    m.tube('stone', sp, .032, 5)
    for i in range(15):
        a, r = -1.6 + i * .52, .385 - .0095 * i; c = ('leaf', '#8fd06a', 'purpur', 'leaf', 'mint')[i % 5]; m.ball(c, .052, at=(math.cos(a) * r, math.sin(a) * r, .12 + .005 * i), sides=6, rows=3, squash=1.1)
    m.lathe('white', [(.12, .14), (.13, .18), (.08, .22), (.18, .32), (.235, .52), (.24, .56), (.2, .56), (.15, .44), (0, .44)], 12); m.torus(GOLD, .226, .02, n=12, sides=4, at=(0, 0, .48)); m.cyl(MINT, .185, .02, at=(0, 0, .47), sides=12)
    m.tube('white', [(-.05, 0, .46), (.13, -.04, .78), (.17, -.05, .85)], [.055, .036, .05], 8); m.ball(GOLD, .05, at=(.185, -.052, .88), sides=8, rows=5)

with building('still') as m:
    m.box('stone', (.86, .5, .05)); m.lathe('brick', [(.25, .04), (.25, .2), (.22, .22)], 12, at=(-.17, 0, 0))
    m.extrude('glow:fire', [(-.08, 0), (.08, 0)] + [(x, .05 + z) for x, z in circle(.08, 6, 0, 180)], .05, at=(-.17, -.235, .055))
    m.lathe('metal:#d9804a', [(.17, .2), (.27, .3), (.29, .42), (.25, .54), (.12, .64), (.085, .68), (.1, .8), (.12, .86), (.07, .93), (0, .95)], 14, at=(-.17, 0, 0)); m.lathe(GOLD, [(.285, .38), (.302, .42), (.285, .46)], 14, at=(-.17, 0, 0)); m.lathe(GOLD, [(.1, .64), (.112, .67), (.09, .7)], 12, at=(-.17, 0, 0))
    m.tube('metal:#d9804a', [(-.11, 0, .88), (.06, 0, .95), (.18, 0, .9), (.27, 0, .7), (.29, 0, .5)], [.055, .045, .038, .032, .028], 8); m.lathe('purpur', [(.17, 0), (.15, .06)], 10, at=(.29, 0, .05)); m.flask(MINT, .16, .42, at=(.29, 0, .1), kind='round')
    m.ball('glow:lamp', .055, at=(-.17, -.285, .43), sides=7, rows=4)

with building('crucible') as m:
    m.lathe('stone', [(.42, 0), (.42, .05)], 12)
    for a in (30, 150, 270):
        with m.move(rot=a): m.beam('purpur2', (0, -.38, .04), (0, -.2, .56), .055, bevel=0); m.ball(GOLD, .045, at=(0, -.385, .06), sides=6, rows=4)
    m.torus(GOLD, .265, .03, n=14, sides=5, at=(0, 0, .52)); m.lathe('stone2', [(.13, .3), (.24, .42), (.29, .62), (.3, .76), (.25, .76), (.23, .68), (0, .68)], 12, jitter=.06); m.cyl('glow:#ffcf4a', .245, .02, at=(0, 0, .7), sides=12); m.lathe('purpur', [(.292, .6), (.306, .635), (.3, .67)], 12)
    m.poly('stone2', [(-.09, -.24, .62), (.09, -.24, .62), (.045, -.41, .74), (-.045, -.41, .74), (-.12, -.24, .77), (.12, -.24, .77), (.07, -.42, .79), (-.07, -.42, .79)], [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    m.tube('glow:#ffcf4a', [(0, -.22, .775), (0, -.42, .79), (0, -.46, .72), (0, -.465, .12)], [.035, .038, .036, .03], 6)
    m.box('dark', (.26, .16, .09), at=(0, -.46, 0), bevel=0); m.box('glow:#ffcf4a', (.2, .1, .012), at=(0, -.46, .085), bevel=0)
    for x in (-.09, .09): m.lathe('glow:fire', [(.06, .05), (.08, .1), (0, .28)], 6, at=(x, .03, 0))
    for x, z in ((.3, .05), (.38, .05), (.34, .11)): m.box(GOLD, (.07, .15, .055), at=(x, -.2, z), bevel=0, taper=.75)

with building('pharmacy') as m:
    m.box('stone', (.74, .56, .06)); m.box('wall', (.62, .42, .4), at=(0, .06, .05)); m.box('purpur', (.72, .52, .06), at=(0, .06, .44)); m.box('purpur2', (.44, .36, .05), at=(0, .06, .5)); m.entry(at=(-.18, -.15, .05), size=(.14, .25))
    m.win(at=(.12, -.15, .15), size=(.28, .19)); m.awning(.7, .2, at=(0, -.14, .47), drop=.09, paints=('purpur', 'cloth'))
    for i, c in enumerate(('red', 'mint', 'gold')): m.lathe('glow:' + c, [(.028, .17), (.034, .22), (.012, .26), (.014, .29)], 6, at=(.03 + i * .09, -.2, 0))
    m.box('wood', (.3, .08, .12), at=(.12, -.2, .05), bevel=0); m.win(at=(0, .27, .18), rot=180, size=(.24, .15))
    m.flask(MINT, .24, .68, at=(0, .06, .53), kind='round', sides=12); m.cyl('cloth', .1, .03, at=(0, -.155, .77), sides=10, tilt=(84, 0)); m.star('purpur', .075, .02, at=(0, -.19, .775))

with building('laboratory') as m:
    m.lathe('stone', [(.36, 0), (.36, .05)], 12); m.lathe('wall', [(.28, .04), (.25, .5)], 12); m.lathe('purpur', [(.265, .3), (.28, .33), (.26, .36)], 12); m.lathe('purpur', [(.27, .48), (.36, .56), (.36, .62)], 12); m.lathe('stone', [(.33, .6), (.33, .64)], 12)
    m.entry(at=(0, -.27, .04), size=(.15, .23))
    for a in (60, -60, 180):
        with m.move(rot=a): m.win(at=(0, -.27, .13), size=(.1, .14), arch=True)
    m.flask(MINT, .165, .46, at=(-.17, -.08, .62), kind='cone'); m.flask('glow:#ff7ab8', .15, .4, at=(.18, -.1, .62), kind='round'); m.flask('glow:#ffcf4a', .12, .54, at=(.02, .16, .62), kind='tall')
    for a, c in ((90, 'purpur'), (270, 'purpur')):
        with m.move(rot=a): m.tube('metal:brass', [(0, -.26, .1), (0, -.34, .16), (0, -.35, .42), (0, -.3, .54)], .024, 5)

with building('mirrorer') as m:
    with m.move((-.14, .06, 0)): m.house(.46, .44, .38, 'purpur', peak=.28); m.entry(at=(-.12, -.22, .05), size=(.13, .22)); m.win(at=(.06, -.22, .15), size=(.09, .13)); m.win(at=(0, .22, .15), size=(.18, .14), rot=180); m.chimney(at=(-.13, .06, .5), size=(.09, .09, .22))
    # Зеркало лицом к улице, чуть откинуто назад.
    with m.move((.25, -.24, .5), rot=16, tilt=(-13, 0)):
        ov = lambda a, b, n=16: [(a * x, b * z) for x, z in circle(1, n)]
        m.extrude(GOLD, ov(.23, .47), .06); m.extrude('glow:#a9dff2', ov(.18, .41), .075)
        for x, w in ((-.05, .035), (.03, .018)): m.extrude('glow:#f3fdff', [(x - w - .06, -.2), (x + w - .06, -.2), (x + w + .07, .2), (x - w + .07, .2)], .085)
        m.ball('purpur', .06, at=(0, 0, .48), sides=7, rows=5); m.beam('wood', (0, .04, .2), (0, .3, -.46), .035, bevel=0)
        for s in (-1, 1): m.box(GOLD, (.07, .12, .06), at=(s * .11, 0, -.49), bevel=0)

with building('academy') as m:
    z = 0
    for w, h, n in ((.8, .3, 4), (.54, .27, 2), (.3, .24, 2)):
        m.box('stone', (w, w, .04), at=(0, 0, z), bevel=0); m.box('wall', (w - .2, w - .2, h), at=(0, 0, z + .03), bevel=0); m.box('purpur', (w + .02, w + .02, .045), at=(0, 0, z + h), bevel=0); m.box(GOLD, (w - .04, w - .04, .02), at=(0, 0, z + h + .04), bevel=0)
        for a in range(4):
            with m.move(rot=a * 90):
                for i in range(n - 1): m.cyl('white', .032, h - .03, at=(-w / 2 + .05 + i * (w - .1) / (n - 1), -w / 2 + .05, z + .035), sides=5)
                if (n > 2 and a) or (w == .54 and not a): m.win(at=(0, -(w - .2) / 2, z + .07), size=(.12, .15))
        z += h + .055
    m.entry(at=(0, -.305, .035), size=(.17, .24)); m.cap('purpur', .12, .09, at=(0, 0, z), rows=1); m.star('glow:#ffd45e', .17, .06, at=(0, 0, z + .23)); m.star(GOLD, .2, .04, at=(0, 0, z + .23))

with building('opus') as m:
    m.lathe('stone', [(.38, 0), (.38, .05)], 12)
    for a in (0, 90, 180, 270):
        with m.move(rot=a + 45): m.tube(GOLD, [(0, -.33, .06), (0, -.32, .14), (0, -.22, .22)], [.045, .035, .04], 6)
    prof = [(.0, .1), (.17, .13), (.28, .25), (.315, .42), (.28, .6), (.19, .76), (.09, .84), (0, .86)]; m.lathe('purpur', prof, 14)
    for k, r in ((.25, .285), (.62, .275)): m.lathe(GOLD, [(r - .005, k - .025), (r + .014, k), (r - .01, k + .025)], 14)
    with m.move((0, -.285, .42)):
        m.cyl(GOLD, .16, .07, at=(0, .03, 0), sides=14, tilt=(90, 0)); m.cyl('glow:fire', .12, .09, at=(0, .03, 0), sides=12, tilt=(90, 0)); m.cyl('glow:lamp', .065, .098, at=(0, .03, -.02), sides=9, tilt=(90, 0))
        for x in (-.05, .05): m.box('dark', (.016, .02, .22), at=(x, -.065, -.11), bevel=0)
    # Солнце и луна наверху, по одному с каждой стороны.
    m.tube(GOLD, [(-.2, 0, .98), (-.1, 0, .88), (0, 0, .84), (.1, 0, .88), (.2, 0, .98)], .024, 5)
    with m.move((-.21, 0, 1.08)):
        m.extrude(GOLD, [(math.cos(math.pi * i / 10) * (.19 if i % 2 == 0 else .12), math.sin(math.pi * i / 10) * (.19 if i % 2 == 0 else .12)) for i in range(20)], .04); m.cyl('glow:#ffc93c', .1, .07, at=(0, .035, 0), sides=12, tilt=(90, 0))
    m.crescent('glow:moon', .16, .06, at=(.23, 0, 1.08), turn=0)

with building('homunculus') as m:
    m.lathe('stone', [(.4, 0), (.4, .05)], 14); m.lathe(GOLD, [(.35, .05), (.36, .09), (.33, .13)], 14)
    jar = [(.32, .12), (.34, .3), (.34, .68), (.3, .82), (.21, .88)]; m.shell('glass:#bff0da', jar, 12, shine=(-48, 45)); m.cyl(MINT, .31, .02, at=(0, 0, .13), sides=14)
    m.lathe('purpur', [(.23, .87), (.24, .9), (.24, .98), (.2, 1.0)], 14); m.lathe(GOLD, [(.235, .855), (.25, .88), (.24, .905)], 14); m.ball(GOLD, .05, at=(0, 0, 1.03), sides=8, rows=5)
    g, g2 = 'glow:#7fd66a', 'glow:#69bd58'
    m.ball(g, .13, at=(0, 0, .33), sides=8, rows=5, squash=1.15); m.ball(g, .165, at=(0, -.01, .6), sides=9, rows=5, squash=.92); m.ball('glow:#a5ec8c', .08, at=(0, -.08, .32), sides=8, rows=5)
    for s in (-1, 1):
        m.tube(g2, [(s * .1, 0, .4), (s * .2, -.05, .44), (s * .22, -.08, .54)], [.04, .034, .042], 6); m.tube(g2, [(s * .06, 0, .24), (s * .08, -.04, .16)], [.05, .055], 6); m.cone(g2, .05, .13, at=(s * .14, 0, .62), sides=5, tilt=(0, s * 75))
        m.ball('white', .05, at=(s * .062, -.135, .62), sides=7, rows=4); m.ball('dark', .026, at=(s * .06, -.178, .62), sides=6, rows=4)
    m.box('dark', (.07, .02, .014), at=(0, -.158, .535), bevel=0); m.tube(g2, [(0, 0, .74), (.02, 0, .8), (.06, 0, .82)], [.02, .014, .018], 4)
    for x, y, z in ((-.2, -.1, .3), (.22, .08, .3), (.17, -.1, .74)): m.ball('glow:cold', .024, at=(x, y, z), sides=6, rows=4)

with building('philosopher') as m:
    for r, z, c in ((.4, 0, 'stone'), (.33, .055, 'white'), (.25, .11, 'purpur')): m.lathe(c, [(r, z), (r, z + .045), (r * .95, z + .06)], 8, turn=.5)
    m.lathe(GOLD, [(.19, .165), (.1, .22), (.09, .3), (.16, .36), (.0, .37)], 10)
    for i, _ in m.ring(4, 0, 45): m.tube(GOLD, [(0, -.08, .32), (0, -.24, .38), (0, -.325, .55), (0, -.29, .7), (0, -.2, .76)], [.05, .045, .04, .032, .012], 6)
    for a in range(4):
        with m.move(rot=a * 90): m.ball(MINT, .035, at=(0, -.31, .1), sides=6, rows=4)
    with m.part('stone', at=(0, 0, .72), axis='z', move='spin', amount=1) as p:
        reds = ('glow:#ff4460', 'glow:#e02445', 'glow:#ff7a86', 'glow:#c81a3c'); p.patch(lambda i, row: reds[(i * 2 + row * 3 + (i % 3 == 0)) % 4], [(0, -.36), (.19, -.1), (.21, .06), (.12, .26), (0, .4)], 7)
