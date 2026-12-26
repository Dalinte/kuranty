"""Предметы сцены: башни в центр циферблата, стрелки, корзина, фонарь, зелень."""
import math
from common import prop, circle, tint

# --- башни: квадрат со стороной около 0,7, высота говорит о размере часов ---
with prop('tower-kitchen') as m:
    m.lathe('white', [(.36, 0), (.38, .04), (.33, .08)], 16); m.lathe('white', [(.29, .07), (.31, .3), (.27, .56), (.23, .72)], 16); m.lathe('blue', [(.312, .27), (.322, .3), (.31, .34)], 16); m.lathe('blue', [(.335, .055), (.345, .07), (.33, .09)], 16)
    m.entry(at=(0, -.285, .07), size=(.16, .25), paint='blue', frame='white')
    for a in (0, 90, 180, 270):
        with m.move(rot=a): m.dial(.125, (0, -.275, .53), tilt=(83, 0))
        with m.move(rot=a + 45):
            m.win(at=(0, -.29, .14), size=(.09, .14), arch=True, frame='blue')
            for x, z in ((-.035, .42), (.035, .42), (0, .385), (0, .455)): m.ball('blue', .022, at=(x, -.295, z), sides=6, rows=4)
            m.ball('wheat', .017, at=(0, -.3, .42), sides=6, rows=4)
    m.lathe('white', [(.28, .7), (.33, .74), (.3, .78)], 16); m.lathe('metal:gold', [(.335, .73), (.342, .745), (.335, .76)], 16)
    with m.move((0, 0, .77)):   # чайник
        m.lathe('blue', [(.13, 0), (.22, .07), (.255, .17), (.22, .28), (.13, .34)], 14); m.lathe('white', [(.252, .13), (.262, .17), (.25, .21)], 14)
        m.lathe('white', [(.145, .33), (.13, .37), (.05, .41), (0, .42)], 12); m.ball('metal:gold', .04, at=(0, 0, .44), sides=8, rows=5)
        m.tube('blue', [(.2, 0, .1), (.32, 0, .16), (.36, 0, .27), (.43, 0, .33)], [.065, .05, .036, .042], 8); m.torus('blue', .11, .028, n=10, sides=6, a0=95, a1=265, stand=True, at=(-.235, 0, .18))
        for i, (x, z, r) in enumerate(((.47, .38, .04), (.5, .46, .055), (.47, .56, .045))): m.ball('foam', r, at=(x, 0, z), sides=7, rows=4)

with prop('tower-townhall') as m:
    for w, z in ((.78, 0), (.68, .05), (.58, .1)): m.box('stone', (w, w, .055), at=(0, 0, z))
    for x in (-.2, .2):
        for y in (-.2, .2): m.box('stone', (.15, .15, .08), at=(x, y, .15)); m.box('wall', (.115, .115, .5), at=(x, y, .22)); m.box('stone', (.15, .15, .045), at=(x, y, .7))
    for a in range(4):
        with m.move(rot=a * 90): m.arch('stone', .5, .2, .27, .135, .07, at=(0, -.215, .62), n=9)
    m.box('stone', (.6, .6, .06), at=(0, 0, .82)); m.box('wood', (.4, .05, .05), at=(0, 0, .71)); m.bell(.165, at=(0, 0, .67), paint='metal:gold', sides=14); m.cyl('stone2', .16, .03, at=(0, 0, .155), sides=12)
    m.box('wall', (.5, .5, .42), at=(0, 0, .87))
    for a in range(4):
        with m.move(rot=a * 90):
            m.dial(.185, (0, -.255, 1.08), tilt=(90, 0)); m.cyl('glow:lamp', .165, .012, at=(0, -.285, 1.08), sides=16, tilt=(90, 0))
            for ang, L, w in ((-55, .075, .022), (35, .12, .016)):
                with m.move((0, -.3, 1.08), tilt=(0, ang)): m.box('dark', (w, .012, L), bevel=0)
            m.box('metal:brass', (.05, .05, .42), at=(-.245, -.245, .87), bevel=0)
            m.box('white', (.56, .03, .035), at=(0, -.27, 1.27), bevel=0)
    m.box('stone', (.57, .57, .05), at=(0, 0, 1.29)); m.cap('blue', .29, .54, at=(0, 0, 1.36), rows=4, flare=.12)
    for a in range(4):
        with m.move(rot=a * 90): m.cone('metal:gold', .03, .13, at=(-.27, -.27, 1.34), sides=5)
    m.lathe('metal:gold', [(.05, 1.84), (.055, 1.88), (.02, 1.92), (.014, 2.04), (0, 2.1)], 8)

with prop('tower-station') as m:
    m.box('stone', (.84, .84, .06)); m.box('wall', (.7, .7, .38), at=(0, 0, .05)); m.box('stone', (.76, .76, .05), at=(0, 0, .42))
    for a in range(4):
        with m.move(rot=a * 90):
            m.extrude('stone', [(-.24, 0), (.24, 0)] + [(x, .26 + z) for x, z in circle(.24, 11, 0, 180)], .1, at=(0, -.36, .05)); m.extrude('glow:glow', [(-.17, 0), (.17, 0), (.17, .2), (-.17, .2)], .1, at=(0, -.37, .05))
            for x in (-.17, -.06, .06, .17): m.box('patina', (.024, .1, .21), at=(x, -.38, .05), bevel=0)
            m.box('patina', (.38, .11, .03), at=(0, -.375, .24), bevel=0); m.dial(.135, (0, -.415, .4), tilt=(90, 0))
            m.box('wall', (.13, .13, .5), at=(-.35, -.35, .05)); m.cap('patina', .085, .15, at=(-.35, -.35, .58), rows=2, ball='metal:gold')
    # Купол: стекло столбцами и железные рёбра.
    dome = [(.33 * math.cos(math.pi / 2 * t), .47 + .36 * math.sin(math.pi / 2 * t)) for t in (0, .22, .44, .66, .86)]
    m.lathe('patina', [(.35, .46), (.36, .49), (.33, .51)], 16); m.patch(lambda i, row: 'glass:pane' if (i + row) % 3 else tint('pane', 1.15), dome, 16)
    for i, _ in m.ring(8, 0): m.tube('patina', [(0, -r - .008, z) for r, z in dome], .013, 4)
    for r, z in dome[1:4:2]: m.torus('patina', r + .008, .012, n=16, sides=4, at=(0, 0, z))
    m.lathe('patina', [(.1, .8), (.11, .83), (.09, .86)], 10); m.cyl('glow:lamp', .07, .1, at=(0, 0, .85), sides=8); m.cap('patina', .11, .12, at=(0, 0, .96), sides=8, rows=1); m.cyl('metal:gold', .012, .2, at=(0, 0, 1.06), sides=5); m.flag('red', at=(0, 0, 1.12), h=.16, w=.14)


# --- стрелки лежат вдоль -Y, ось в нуле, длина 1 ---
Z, T = 0, .035
def plate(m, pts, paint='metal:gold', z=Z, t=T, bevel=.007): m.extrude(paint, pts, t, at=(0, 0, z), flat=True, bevel=bevel, jitter=.015)
def mirror(pts): return pts + [(-x, y) for x, y in reversed(pts)]   # правый край сверху вниз, левый достроится сам
def hub(m, r, paint='metal:brass'): m.lathe(paint, [(r, 0), (r, .05), (r * .78, .062)], 16); m.lathe('metal:gold', [(r * .5, .06), (r * .45, .085), (r * .2, .095)], 12)
def eyelet(m, y, r, w=.022): m.torus('metal:gold', r, w, n=14, sides=5, at=(0, y, .02))

with prop('hand-hour') as m:
    hub(m, .115); plate(m, mirror([(.04, -.08), (.03, -.3)])); eyelet(m, -.37, .07, .026); plate(m, mirror([(.03, -.44), (.035, -.54), (.06, -.6)]))
    plate(m, mirror([(.04, -.57), (.13, -.6), (.155, -.68), (.1, -.77), (.035, -.86), (.004, -1)]))
    for s in (-1, 1): m.torus('metal:gold', .045, .018, n=9, sides=5, a0=90 - s * 90 - 130, a1=90 - s * 90 + 130, at=(s * .1, -.54, .02))
    m.lathe('red', [(.036, .03), (.03, .05), (0, .058)], 8, at=(0, -.69, 0)); plate(m, mirror([(.03, .1), (.055, .2), (.02, .26)]))

with prop('hand-minute') as m:
    hub(m, .075); plate(m, mirror([(.026, -.06), (.03, -.42), (.016, -.66)])); eyelet(m, -.7, .038, .016); plate(m, mirror([(.014, -.73), (.016, -.84), (.055, -.85), (.003, -1)]))
    plate(m, mirror([(.018, .06), (.018, .2)])); eyelet(m, .235, .034, .015)

with prop('hand-heavy') as m:
    hub(m, .14); plate(m, mirror([(.075, -.1), (.11, -.45), (.085, -.72), (.17, -.73), (.01, -1)]), t=.05); plate(m, mirror([(.035, -.18), (.06, -.45), (.04, -.68)]), 'metal:bronze', z=.048, t=.014)
    for y in (-.25, -.45, -.64): m.ball('metal:gold', .022, at=(0, y, .062), sides=7, rows=4)
    plate(m, mirror([(.05, .1), (.05, .22)]), t=.05); m.lathe('#4c5a66', [(.15, 0), (.17, .03), (.15, .11), (.07, .13)], 14, at=(0, .32, 0)); m.torus('metal:gold', .165, .016, n=14, sides=5, at=(0, .32, .06))

with prop('hand-lame') as m:
    hub(m, .095)
    for a, b, w in (((0, -.05), (.1, -.36), .06), ((.1, -.36), (-.05, -.56), .05), ((-.05, -.56), (0, -.8), .045)): m.beam('metal:gold', (*a, .02), (*b, .02), w, bevel=.007)
    for x, y in ((.1, -.36), (-.05, -.56)): m.lathe('metal:brass', [(.05, 0), (.05, .045), (.03, .055)], 10, at=(x, y, 0))
    m.box('cloth', (.075, .1, .066), at=(.03, -.45, -.004), rot=-37, bevel=.01); plate(m, mirror([(.02, -.76), (.09, -.79), (.004, -1)]))
    m.beam('wood2', (.17, -.24, .025), (.13, -.86, .025), .035); m.beam('wood', (.1, -.235, .025), (.24, -.243, .025), .045); m.beam('wood2', (.03, -.68, .03), (.145, -.68, .03), .025)

with prop('hand-reverse') as m:
    hub(m, .105); plate(m, mirror([(.04, -.08), (.028, -.4), (.03, -.74), (.1, -.72), (.004, -1)])); eyelet(m, -.42, .055, .02)
    plate(m, mirror([(.004, .62), (.1, .36), (.03, .38), (.04, .08)]), 'patina'); m.torus('patina', .05, .02, n=12, sides=5, at=(0, .24, .02))

with prop('hand-generous') as m:
    hub(m, .11); plate(m, mirror([(.042, -.08), (.034, -.44), (.05, -.52)])); m.lathe('red', [(.045, .03), (.036, .055), (0, .064)], 9, at=(0, -.5, 0))
    for s in (-1, 1):
        m.tube('metal:gold', [(0, -.47, .02), (s * .085, -.55, .02), (s * .125, -.66, .02), (s * .12, -.8, .02)], [.028, .026, .024, .02], 6)
        plate(m, [(s * .12 + x, y) for x, y in mirror([(.02, -.78), (.065, -.8), (.003, -1)])])
    eyelet(m, .15, .04, .018)

with prop('basket') as m:
    m.lathe('wood', [(.085, 0), (.09, .01)], 12); m.patch(lambda i, row: ('plank', 'wood2')[(i + row) % 2], [(.09, .005), (.112, .045), (.128, .085), (.138, .125)], 14); m.patch(lambda i, row: 'wood', [(.13, .125), (.08, .02), (0, .02)], 14, inside=True)
    m.torus('crust', .136, .014, n=14, sides=5, at=(0, 0, .128)); m.torus('wood2', .136, .011, n=11, sides=5, a0=0, a1=180, stand=True, at=(0, 0, .13)); m.box('red', (.05, .035, .03), at=(0, 0, .258), bevel=.006)

with prop('lamp') as m: m.lamp(h=.36, k=1.15); m.cone('metal:brass', .02, .05, at=(0, 0, .5), sides=5)
with prop('tree') as m: m.tube('wood', [(0, 0, 0), (.01, 0, .14), (0, 0, .3)], [.05, .034, .03], 6); m.crown(.2, at=(0, 0, .42), n=5, squash=.95)
with prop('bush') as m:
    for x, y, r, k in ((-.05, 0, .09, 1), (.06, .02, .075, .86), (.01, -.05, .065, 1.1)): m.ball(tint('leaf2', k), r, at=(x, y, r * .7), sides=7, rows=4, squash=.9, jitter=.08)
    for x, y, z in ((-.07, -.07, .1), (.05, -.05, .11), (.0, .0, .155)): m.ball('blossom', .016, at=(x, y, z), sides=5, rows=3)
with prop('stone') as m:
    for x, y, r, h, a in ((-.03, .01, .075, .085, 10), (.065, -.02, .05, .055, 40), (.0, -.065, .032, .03, 0)): m.lathe('stone', [(r, 0), (r * 1.02, h * .45), (r * .6, h)], 6, at=(x, y, 0), rot=a, jitter=.08)

# --- астрономические часы: кольца крутятся навстречу друг другу, знак amount задаёт сторону ---
with prop('tower-astro') as m:
    for r, z, h in ((.42, 0, .06), (.35, .055, .06)): m.lathe('white', [(r, z), (r, z + h * .7), (r * .97, z + h)], 16)
    m.box('white', (.46, .46, .34), at=(0, 0, .11), taper=(.86, .86)); m.box('white', (.5, .5, .05), at=(0, 0, .44)); m.box('night', (.42, .42, .03), at=(0, 0, .485))
    for a in range(4):
        with m.move(rot=a * 90): m.dial(.13, (0, -.222, .285), tilt=(85, 0)); m.ball('metal:gold', .032, at=(-.215, -.215, .52), sides=7, rows=5)
    m.lathe('metal:brass', [(.13, .5), (.05, .56), (.04, .6), (.075, .64), (.04, .67)], 12)
    c = 1.13   # центр сферы
    m.torus('metal:brass', .5, .03, n=17, sides=6, a0=180, a1=360, stand=True, at=(0, 0, c)); m.torus('metal:gold', .5, .024, n=24, sides=5, at=(0, 0, c))
    for i, _ in m.ring(12, .5): m.ball('glow:moon' if i % 3 == 0 else 'night', .036, at=(0, 0, c), sides=6, rows=4)
    m.cyl('metal:brass', .013, .86, at=(0, 0, c - .43), sides=5); m.ball('glow:moon', .17, at=(0, 0, c), sides=12, rows=8); m.ball('metal:gold', .035, at=(0, 0, c + .45), sides=7, rows=4)
    with m.part('outer', at=(0, 0, c), axis='z', move='spin', amount=1) as p:
        p.torus('metal:gold', .43, .032, n=24, sides=6, stand=True)
        for a in (0, 180): p.ball('night', .062, at=(.43 * math.cos(math.radians(a)), 0, 0), sides=9, rows=6); p.torus('metal:brass', .09, .012, n=10, sides=4, at=(.43 * math.cos(math.radians(a)), 0, 0))
    with m.part('inner', at=(0, 0, c), axis='x', move='spin', amount=-1) as p:
        with p.move(tilt=(24, 0)): p.torus('metal:brass', .32, .03, n=20, sides=6); p.ball('crimson', .05, at=(0, -.32, 0), sides=8, rows=5); p.ball('patina', .042, at=(0, .32, 0), sides=8, rows=5)

with prop('hand-moon') as m:
    hub(m, .08); plate(m, mirror([(.024, -.06), (.026, -.4), (.018, -.72)])); eyelet(m, -.34, .042, .016)
    m.crescent('metal:gold', .155, .03, at=(0, -.83, 0), turn=-90, flat=True); m.crescent('glow:moon', .125, .04, at=(0, -.835, 0), turn=-90, flat=True)
    plate(m, mirror([(.012, -.72), (.03, -.86), (.003, -1)])); plate(m, mirror([(.02, .06), (.02, .17)])); m.star('metal:gold', .05, .035, at=(0, .21, .0175), tilt=(90, 0))
