"""Призраки: бледный камень и холодный свет."""
import math, random
from common import building, circle, tint

COLD = 'glow:cold'


def spook(m, at, k=1, rot=0):
    """Пузатое привидение: полы волной, тёмные глазницы и свет в них. Рост 0,8 при k=1."""
    small = k < .5; n, prof = (10 if small else 16), [(.29, 0), (.27, .1), (.265, .26), (.27, .42), (.235, .58), (.15, .71), (0, .77)]; prof = prof[:1] + prof[3:] if small else prof; v, f = [], []
    for j, (r, z) in enumerate(prof[:-1]):
        for i in range(n):
            a = 2 * math.pi * i / n; w = math.cos(a * 6 + .6) * (.045, .025, .01, 0, 0, 0)[j]; v.append((math.cos(a) * (r + w), math.sin(a) * (r + w), z + (.055 * (i % 2) if j == 0 else 0)))
    v.append((0, 0, prof[-1][1])); f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 2) for i in range(n)] + [((len(prof) - 2) * n + i, (len(prof) - 2) * n + (i + 1) % n, len(v) - 1) for i in range(n)] + [tuple(reversed(range(n)))]
    with m.move(at, rot, scale=k):
        m.poly('#f7fffc', v, f, jitter=.008, smooth=True)
        for s in (-1, 1):
            if small: m.ball('#23323c', .07, at=(s * .095, -.215, .52), sides=6, rows=3, squash=1.35); continue
            m.tube('#f7fffc', [(s * .2, -.05, .42), (s * .33, -.12, .47), (s * .38, -.15, .56)], [.085, .07, .045], 7, smooth=True, jitter=.01)
            with m.move((s * .095, -.222, .52), rot=s * 20): m.ball('#23323c', .066, sides=9, rows=6, squash=1.35); m.ball(COLD, .03, at=(0, -.048, .02), sides=7, rows=4)
        if not small: m.ball('#23323c', .042, at=(0, -.262, .36), sides=8, rows=5, squash=1.25)


with building('ghost', height=.95) as m:
    m.box('pale2', (.66, .56, .07), bevel=.02); m.box('pale', (.56, .46, .035), at=(0, 0, .07)); m.beam('spirit2', (.12, -.24, .1), (.24, -.1, .1), .014, bevel=0); m.beam('spirit2', (.24, -.1, .1), (.2, .02, .1), .012, bevel=0)
    spook(m, (0, 0, .12)); m.torus(COLD, .33, .012, n=14, sides=3, at=(0, 0, .11))

with building('crypt') as m:
    m.box('pale2', (.7, .8, .05)); m.box('pale', (.6, .66, .05), at=(0, .03, .05), bevel=0); m.steps('pale2', .34, 2, at=(0, -.3, 0), run=.06)
    m.box('pale', (.5, .52, .46), at=(0, .06, .09)); m.box('pale2', (.62, .64, .05), at=(0, .06, .54)); m.roof('spirit', (.66, .64, .24), at=(0, .06, .58), rot=90, wall='pale', rows=2)
    m.extrude('pale2', [(-.17, 0), (.17, 0)] + [(x, .25 + z) for x, z in circle(.17, 7, 0, 180)], .06, at=(0, -.2, .09)); m.extrude(COLD, [(-.13, 0), (.13, 0)] + [(x, .25 + z) for x, z in circle(.13, 7, 0, 180)], .075, at=(0, -.2, .09))
    for x in (-.09, -.03, .03, .09): m.box('iron', (.018, .02, .34 if abs(x) > .05 else .37), at=(x, -.245, .09), bevel=0)
    for z in (.16, .32): m.box('iron', (.26, .02, .018), at=(0, -.248, z), bevel=0)
    for s in (-1, 1): m.cyl('white', .045, .44, at=(s * .235, -.24, .1), sides=7); m.lathe('pale2', [(.05, 0), (.03, .07), (.07, .13), (0, .19)], 7, at=(s * .25, -.24, .58)); m.win(at=(s * .25, .08, .22), size=(.09, .18), rot=s * 90, arch=True, frame='pale2', pane=COLD)
    m.lathe(COLD, [(.05, 0), (.075, .05), (.0, .1)], 8, at=(0, -.27, .68)); m.crown(.09, at=(-.31, -.3, .08), paint='#5f7d62', n=2); m.ball('spirit', .07, at=(0, -.22, .86), sides=7, rows=5)

with building('keeper') as m:
    m.lathe('#66805f', [(.45, 0), (.43, .05)], 13)
    m.house(.4, .38, .44, 'spirit', peak=.32, wall='pale'); m.entry(at=(-.08, -.19, .05), size=(.13, .23)); m.win(at=(.11, -.19, .2), size=(.09, .13), pane=COLD); m.win(at=(0, .19, .2), size=(.13, .14), rot=180, pane=COLD); m.chimney(at=(-.11, .06, .56), size=(.09, .09, .28), paint='pale2')
    m.warp(lambda x, y, z: (x - .1 + .3 * max(0, z - .05) * (1 - .25 * z), y + .1, z - .1 * x * (z > .1)) if z > .051 or abs(x) < .24 and abs(y) < .23 else (x, y, z))
    m.tube('bark', [(-.34, -.12, .03), (-.35, -.12, .5), (-.32, -.14, .66), (-.24, -.17, .68)], .026, 5); m.lathe(COLD, [(.05, .44), (.075, .5), (.06, .58)], 8, at=(-.24, -.17, 0)); m.cone('iron', .09, .07, at=(-.24, -.17, .58), sides=8); m.cyl('iron', .06, .025, at=(-.24, -.17, .42), sides=8)
    m.lathe('soil', [(.17, .03), (.13, .1), (0, .14)], 9, at=(.24, -.24, 0))
    with m.move((.25, -.24, .1), tilt=(-6, 14)):   # лопата
        m.cyl('wood2', .024, .56, at=(0, 0, .1), sides=6); m.box('wood2', (.17, .035, .04), at=(0, 0, .65), bevel=0); m.extrude('metal:steel', [(-.085, .17), (.085, .17), (.085, 0), (0, -.08), (-.085, 0)], .025)

with building('knell') as m:
    m.lathe('#66805f', [(.43, 0), (.4, .06), (.2, .12)], 12, jitter=.06)
    m.tube('bark', [(-.2, .06, .02), (-.17, .06, .2), (-.23, .05, .42), (-.14, .04, .62), (-.02, .02, .8), (.16, 0, .93), (.3, 0, .93), (.38, -.02, .98)], [.13, .09, .078, .07, .058, .045, .036, .012], 7)
    for pts in ([(-.21, .05, .46), (-.36, .02, .6), (-.4, 0, .78)], [(-.1, .04, .68), (-.18, .06, .9), (-.13, .08, 1.08)], [(-.36, .02, .6), (-.44, .06, .64)], [(-.17, .06, .88), (-.29, .04, 1.0)], [(.05, .01, .86), (.1, .1, 1.05), (.18, .1, 1.12)]): m.tube('bark', pts, [.042, .028, .008][-len(pts):], 5)
    for a in (150, 250, 20):
        with m.move((-.2, .06, 0), rot=a): m.tube('bark', [(0, -.06, .13), (0, -.17, .06), (0, -.25, .04)], [.05, .035, .01], 5)
    with m.part('bell', at=(.21, 0, .92), axis='y', move='swing', amount=26) as p:
        p.tube('cloth', [(0, 0, .02), (0, 0, -.12)], .014, 4); p.bell(.2, at=(0, 0, -.08), paint='metal:#3c4252', sides=12); p.lathe(COLD, [(.168, -.33), (.182, -.308), (.158, -.275)], 12)
    m.extrude('pale', [(-.08, 0), (.08, 0)] + [(x, .13 + z) for x, z in circle(.08, 6, 0, 180)], .05, at=(.2, -.2, .05), rot=-10); m.ball(COLD, .03, at=(-.2, -.035, .33), sides=6, rows=4)

with building('ruin') as m:
    m.box('pale2', (.78, .66, .05)); m.box('wood', (.66, .52, .02), at=(0, 0, .045), bevel=0); W = 'pale'
    m.extrude(W, [(-.35, 0), (.35, 0), (.35, .42), (.0, .74), (-.35, .42)], .06, at=(0, .26, .05)); m.extrude(W, [(-.26, 0), (.26, 0), (.26, .42), (-.26, .42)], .06, at=(-.32, 0, .05), rot=90)
    m.extrude(W, [(-.35, 0), (.06, 0), (.04, .12), (-.03, .17), (-.05, .32), (-.12, .4), (-.14, .56), (-.2, .56), (-.35, .42)], .06, at=(0, -.26, .05)); m.extrude(W, [(.26, 0), (.26, .42), (.16, .4), (.1, .22), (0, .18), (-.06, .06), (-.14, 0)], .06, at=(.32, 0, .05), rot=90)
    m.win(at=(-.2, -.285, .2), size=(.12, .17), frame='wood', pane=COLD); m.win(at=(.0, .29, .26), size=(.14, .18), rot=180, pane=COLD)
    # Крыша: слева уцелела черепица, справа торчат голые стропила.
    for y in (-.27, -.09, .09, .27): m.beam('wood', (.4, y, .42), (0, y, .8), .04, bevel=0); m.beam('wood', (-.4, y, .42), (0, y, .8), .04, bevel=0)
    m.beam('wood', (0, -.32, .8), (0, .32, .8), .05, bevel=0)
    for i, (y0, y1) in enumerate(((-.32, .32), (-.32, .32), (-.1, .32))):
        t0, t1 = i / 3, (i + 1) / 3; P = lambda t, o: (-.42 * (1 - t) - .03 - o * .7, .42 + .4 * t + o)
        q = [P(t0, .02), P(t0, .07), P(t1, .05), P(t1, .02)]; m.poly(tint('spirit', (.92, 1.06, .98)[i]), [(x, y, z) for y in (y0, y1) for x, z in q], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    m.poly('spirit', [(x, y, z) for y in (.08, .32) for x, z in ((.44, .43), (.47, .48), (.25, .68), (.22, .64))], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    m.box('brick', (.16, .1, .2), at=(.05, .19, .06), bevel=0); m.box(COLD, (.1, .11, .1), at=(.05, .185, .07), bevel=0)
    for x, y, s in ((.2, -.3, .1), (.31, -.23, .07), (.12, -.22, .06), (.3, -.36, .05)): m.box(W, (s, s * .8, s * .7), at=(x, y, .04), rot=x * 200, bevel=0)

with building('ragman') as m:
    m.box('#66805f', (.86, .64, .04), bevel=0)
    for i in range(6): m.box('plank' if i % 2 else 'wood2', (.13, .03, .24), at=(-.325 + i * .13, -.27, .04), bevel=0, tilt=(0, (-2, 3, 0)[i % 3]))
    m.box('wood', (.84, .54, .04), at=(0, 0, .27)); m.box('wood', (.76, .4, .23), at=(0, .03, .04), bevel=0); m.extrude('spirit', [(-.16, 0), (.2, 0), (.2, -.12), (.12, -.17), (.05, -.11), (-.03, -.18), (-.1, -.12), (-.16, -.15)], .02, at=(-.16, -.285, .31))
    m.lathe('spirit2', [(.37, .3), (.27, .46), (.12, .6), (0, .64)], 9, jitter=.1); m.chest(.32, at=(-.2, -.12, .32), rot=14, paint='wood2')
    with m.move((.17, -.17, .47), rot=12, tilt=(-14, 0)): m.box('wood', (.24, .1, .3), at=(0, .03, -.15)); m.dial(.115, (0, -.03, 0), tilt=(90, 0)); m.cap('wood', .13, .1, at=(0, .03, .16), rows=1)
    with m.move((-.04, .08, .74), rot=28, tilt=(158, 14), scale=1.15):   # стул вверх ножками
        m.box('purpur2', (.24, .24, .04), bevel=0)
        for x in (-.1, .1):
            for y in (-.1, .1): m.box('wood2', (.03, .03, .22), at=(x, y, -.22), bevel=0)
            m.box('wood2', (.03, .03, .28), at=(x, .1, .03), bevel=0)
        m.box('wood2', (.23, .025, .09), at=(0, .1, .2), bevel=0)
    m.lathe('metal:brass', [(.06, .3), (.02, .34), (.02, .5)], 7, at=(.36, .12, .05)); m.cone(COLD, .1, .13, at=(.36, .12, .53), sides=8); m.lathe('blue', [(.05, .31), (.085, .38), (.04, .46), (.055, .5)], 8, at=(-.36, .13, 0)); m.lathe('cloth', [(.035, 0), (.035, .3)], 7, at=(.18, .1, .52), tilt=(20, 48)); m.ball(COLD, .05, at=(-.36, .13, .52), sides=6, rows=4)

with building('seance') as m:
    m.lathe('pale2', [(.44, 0), (.44, .05)], 14); m.lathe('spirit2', [(.38, .05), (.38, .06)], 14)
    m.lathe('purpur2', [(.27, .05), (.22, .3), (.25, .34), (.25, .37)], 12, jitter=.09); m.lathe('metal:gold', [(.253, .325), (.262, .345), (.253, .365)], 12); m.lathe('metal:gold', [(.11, .37), (.07, .41), (.1, .45)], 9)
    m.ball(COLD, .185, at=(0, 0, .59), sides=12, rows=8); m.tube('white', [(-.1, -.14, .69), (-.05, -.15, .73), (.01, -.14, .755)], .012, 4)
    for a in (60, -60, 180):
        with m.move(rot=a): m.cyl('spirit', .075, .03, at=(0, -.36, .19), sides=8); m.cyl('wood', .03, .14, at=(0, -.36, .05), sides=6)
    with m.move((0, .13, 0)):   # навес сдвинут назад, чтобы шар был виден сверху
        for i, _ in m.ring(4, .31, 45): m.cyl('wood', .022, .98, at=(0, 0, .05), sides=6); m.ball('metal:gold', .035, at=(0, 0, 1.03), sides=6, rows=4)
        m.tent(('spirit', 'pale'), [(.32, .95), (.33, 1.01), (.18, 1.12), (.0, 1.24)], 12); m.lathe('spirit2', [(0, .955), (.31, .95), (.32, .96)], 12); m.ball(COLD, .05, at=(0, 0, 1.26), sides=7, rows=5)

with building('medium') as m:
    m.lathe('pale2', [(.45, 0), (.45, .04)], 14); m.tent(('spirit', 'pale'), [(.41, .03), (.35, .36), (.39, .4), (.2, .72), (.05, 1.02)], 14); m.lathe('metal:gold', [(.375, .37), (.4, .395), (.375, .42)], 14); m.ball(COLD, .065, at=(0, 0, 1.06), sides=8, rows=5)
    m.extrude('dark', [(-.1, 0), (.1, 0), (.05, .22), (0, .27), (-.05, .22)], .1, at=(0, -.36, .03)); m.extrude(COLD, [(-.055, 0), (.055, 0), (0, .2)], .1, at=(0, -.37, .03))
    with m.move((0, -.37, .56), tilt=(-26, 0)):   # глаз
        lens = lambda w, h, n=8: [(-w * math.cos(math.pi * i / n), h * math.sin(math.pi * i / n)) for i in range(n)] + [(w * math.cos(math.pi * i / n), -h * math.sin(math.pi * i / n)) for i in range(n)]
        m.extrude('metal:gold', lens(.33, .2), .07); m.extrude('white', lens(.28, .155), .1); m.cyl('spirit2', .14, .065, at=(0, 0, 0), sides=14, tilt=(90, 0)); m.cyl(COLD, .115, .078, sides=14, tilt=(90, 0)); m.cyl('#1b2430', .058, .09, sides=10, tilt=(90, 0)); m.ball('white', .024, at=(.045, -.085, .05), sides=6, rows=4)
        for x in (-.2, -.1, 0, .1, .2): m.beam('metal:gold', (x, 0, .19 - abs(x) * .35), (x * 1.35, -.02, .3 - abs(x) * .4), .026, bevel=0)

with building('mistgarden', height=.8) as m:
    m.box('#5d7a62', (.84, .8, .05), bevel=0); rnd = random.Random(3)
    for a in range(4):   # ограда, спереди ворота
        with m.move(rot=a * 90):
            y = -.39 if a % 2 == 0 else -.41; w = .41 if a % 2 == 0 else .39
            for i in range(6):
                x = -w + 2 * w * i / 6
                if a or abs(x) > .2: m.box('iron', (.022, .022, .18), at=(x, y, .04), bevel=0); m.cone('iron', .03, .08, at=(x, y, .21), sides=3)
            for z in (.1, .2):
                for s in (-1, 1): m.box('iron', (w - .13, .016, .02), at=(s * (w + .13) / 2, y, z), bevel=0)
                if a: m.box('iron', (.28, .016, .02), at=(0, y, z), bevel=0)
    for s in (-1, 1): m.box('pale', (.08, .08, .4), at=(s * .15, -.39, .04)); m.ball(COLD, .05, at=(s * .15, -.39, .49), sides=7, rows=5)
    m.torus('iron', .15, .015, n=8, sides=4, a0=0, a1=180, stand=True, at=(0, -.39, .46))
    for x, y, k in ((-.2, .12, 1.4), (.2, .16, 1.6), (.03, -.08, .95)):
        with m.move((x, y, .04), rot=x * 300, scale=k):
            m.tube('bark', [(0, 0, 0), (.02, 0, .16), (.04, 0, .46)], [.036, .028, .006], 5)
            for a, z, l in ((20, .16, .18), (140, .22, .17), (260, .28, .14)):
                with m.move((0, 0, z), rot=a): m.tube('bark', [(0, 0, 0), (0, -l * .6, .07), (0, -l * .75, .19)], [.022, .016, .006], 3)
    for x, y, r in ((-.24, -.16, .2), (.2, -.1, .22), (-.05, .12, .22), (.27, .26, .15), (-.28, .27, .16), (.02, -.3, .13)):   # туман светится ровно и поэтому не похож на камни
        m.ball(COLD if r > .18 else 'glow:#b9e6da', r, at=(x, y, .1), sides=9, rows=4, squash=.32, jitter=0)

with building('gallery') as m:
    m.box('pale2', (.62, .56, .06)); m.box('pale', (.54, .44, .8), at=(0, .02, .05), bevel=0); m.box('pale2', (.6, .5, .04), at=(0, .02, .84), bevel=0); m.steps('pale2', .2, 2, at=(0, -.24, 0), run=.05)
    m.box('spirit', (.58, .48, .22), at=(0, .02, .88), taper=(.68, .62)); m.box('spirit2', (.42, .32, .03), at=(0, .02, 1.1))
    for s in (-1, 1): m.box('pale2', (.07, .07, .27), at=(s * .2, .1, .9), bevel=0); m.box('dark', (.1, .1, .035), at=(s * .2, .1, 1.17), bevel=0)
    m.entry(at=(0, -.2, .06), size=(.13, .2))
    for x, z, k in ((-.145, .3, 1), (.145, .3, 1), (0, .57, 1.12)):   # портреты предков
        with m.move((x, -.2, z), scale=k):
            m.box('metal:gold', (.225, .05, .24), bevel=0); m.box('#2a3440', (.175, .06, .19), at=(0, 0, .025), bevel=0); m.extrude('spirit', [(-.075, .025), (.075, .025), (.045, .085), (-.045, .085)], .07); m.ball('spirit2', .06, at=(0, -.02, .135), sides=7, rows=4, squash=1.15)
            for s in (-1, 1): m.ball(COLD, .026, at=(s * .03, -.07, .145), sides=5, rows=3)
    for s in (90, 270): m.win(at=(.27 if s == 90 else -.27, .02, .5), size=(.12, .2), rot=s, frame='pale2', pane=COLD)
    for z in (.4,): m.win(at=(0, .24, z), size=(.24, .24), rot=180, frame='pale2', pane=COLD)

with building('ghostball') as m:
    m.lathe('pale', [(.45, 0), (.45, .05), (.42, .08)], 14)
    for x in (-1, 0, 1):
        for y in (-1, 0, 1):
            if (x + y) % 2 == 0: m.box('spirit', (.19, .19, .012), at=(x * .19, y * .19, .078), bevel=0)
    for i in range(8):   # стены низкие спереди и высокие сзади, крыши нет
        a = 22.5 + 45 * i; back = math.cos(math.radians(a)) < 0; h = .52 if back else .16
        with m.move(rot=a):
            if i not in (0, 7): m.box('pale', (.3, .045, h), at=(0, -.375, .07), bevel=0)
            if back: m.box('pale2', (.32, .07, .03), at=(0, -.375, .07 + h), bevel=0); m.extrude(COLD, [(-.065, 0), (.065, 0)] + [(x, .235 + z) for x, z in circle(.065, 6, 0, 180)], .06, at=(0, -.375, .16))
    for i, _ in m.ring(4, .4, 45): m.cyl('white', .037, .62, at=(0, 0, .07), sides=5); m.box('pale2', (.1, .1, .04), at=(0, 0, .69), bevel=0)
    for a in (45, 135, 225, 315):   # голые рёбра купола держат люстру
        with m.move(rot=a): m.tube('spirit2', [(0, -.4, .72), (0, -.28, 1.05), (0, 0, 1.2)], .022, 4)
    m.ball('metal:gold', .05, at=(0, 0, 1.22), sides=6, rows=4)
    spook(m, (-.13, -.1, .09), .34, -25); spook(m, (.14, -.06, .09), .34, 25)
    with m.part('chandelier', at=(0, 0, 1.19), axis='y', move='swing', amount=14) as p:
        p.cyl('metal:gold', .012, .22, at=(0, 0, -.22), sides=5); p.lathe('metal:gold', [(0, -.52), (.06, -.47), (.03, -.38), (.07, -.3), (.02, -.2)], 6); p.ball(COLD, .07, at=(0, 0, -.55), sides=6, rows=4)
        for R, z, n in ((.27, -.42, 5), (.14, -.26, 3)):
            p.torus('metal:gold', R, .022, n=12, sides=4, at=(0, 0, z))
            for i, _ in p.ring(n, R): p.lathe(COLD, [(.02, z), (.036, z + .09), (0, z + .18)], 4)
            for a in (45, 165, 285):
                with p.move(rot=a): p.beam('metal:gold', (0, -R, z), (0, -.03, z + .08), .014, bevel=0)
