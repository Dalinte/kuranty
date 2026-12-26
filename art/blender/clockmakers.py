"""Часовщики: патина и латунь. Здания похожи на снятые с часов механизмы."""
import math
from common import building, circle, tint


def gear(m, paint, r, teeth, thick=.07, slant=0, spokes=5, hub='metal:gold', rim=.2, tooth=.17):
    """Стоячее колесо лицом на -Y, центр в нуле. slant скашивает зубья."""
    n = teeth * 4; pts, inner = [], []
    for i in range(teeth):
        for da, k in ((-.36, 1 - tooth), (-.2 + slant, 1), ((.2 if not slant else .02) + slant, 1), (.34, 1 - tooth)):
            a = 2 * math.pi * (i + da) / teeth; b = 2 * math.pi * (i * 4 + len(pts) % 4) / n
            pts.append((math.cos(a) * r * k, math.sin(a) * r * k)); inner.append((math.cos(a) * r * (1 - tooth - rim), math.sin(a) * r * (1 - tooth - rim)))
    d = thick / 2; v = [(x, y, z) for y in (-d, d) for ring in (pts, inner) for x, z in ring]; f = []
    for i in range(n):
        j = (i + 1) % n; f += [(i, j, n + j, n + i), (2 * n + i, 3 * n + i, 3 * n + j, 2 * n + j), (i, 2 * n + i, 2 * n + j, j), (n + i, n + j, 3 * n + j, 3 * n + i)]
    m.poly(paint, v, f, jitter=.02)
    for i in range(spokes):
        with m.move(tilt=(0, 360 * i / spokes)): m.box(paint, (r * .13, thick * .7, r * (1 - tooth - rim) * 1.03), bevel=0)
    m.lathe(hub, [(r * .2, -d * 1.5), (r * .2, d * 1.5), (r * .1, d * 2.2)], 10, tilt=(90, 0))


with building('metronome') as m:
    m.box('wood', (.54, .5, .07)); m.box('patina', (.48, .44, .92), at=(0, 0, .06), taper=(.42, .42)); m.box('metal:brass', (.24, .22, .05), at=(0, 0, .97)); m.cap('patina', .1, .1, at=(0, 0, 1.02), rows=1, ball='metal:gold')
    lean = math.degrees(math.atan2(.1276, .92))
    with m.move((0, -.222, .1), tilt=(-lean, 0)):
        m.extrude('cloth', [(-.17, .02), (.17, .02), (.085, .78), (-.085, .78)], .03)
        for i in range(6): m.box('dark', (.1 - i * .008, .01, .014), at=(0, -.018, .22 + i * .09), bevel=0)
    with m.part('hand', at=(0, -.262, .16), axis='y', move='swing', amount=22) as p:
        with p.move(tilt=(-7, 20)):
            p.box('metal:gold', (.036, .03, .86), bevel=0); p.extrude('metal:gold', [(-.085, .46), (.085, .46), (.06, .62), (-.06, .62)], .07)
        p.cyl('metal:brass', .055, .06, at=(0, .03, 0), sides=9, tilt=(90, 0))
    m.box('metal:brass', (.2, .1, .09), at=(0, -.26, .05))

with building('anchor') as m:
    m.box('stone', (.8, .4, .06)); m.box('patina', (.7, .3, .06), at=(0, 0, .05))
    for y in (-.12, .12):
        for x in (-.1, .1): m.beam('patina', (x * 2, y, .1), (0, y, .46), .045)
    m.tube('dark', [(0, -.17, .44), (0, .17, .44)], .03, 6)
    with m.part('wheel', at=(0, 0, .44), axis='y', move='spin', amount=1) as p: gear(p, 'metal:brass', .35, 14, .1, spokes=5, hub='patina')
    # Скоба: дуга над колесом с двумя острыми палетами.
    out = circle(.44, 11, 12, 168); inn = circle(.33 + .06, 11, 18, 162)
    m.extrude('metal:gold', [(x, z + .44) for x, z in out] + [(-.3, .5), (-.34, .6)] + [(x, z + .47) for x, z in reversed(inn[1:-1])] + [(.34, .6), (.3, .5)], .13, jitter=.02)
    m.box('metal:gold', (.09, .13, .2), at=(0, 0, .85)); m.cyl('patina', .075, .2, at=(0, .1, 1.02), sides=10, tilt=(90, 0)); m.beam('patina', (0, .17, .1), (0, .17, 1.05), .06)

with building('springboard') as m:
    m.box('stone', (.86, .5, .06)); m.cyl('patina', .25, .05, at=(.14, 0, .05), sides=12)
    turns, n = 4, 40; m.tube('metal:gold', [(.14 + .2 * math.cos(2 * math.pi * turns * i / n), .2 * math.sin(2 * math.pi * turns * i / n), .13 + .5 * i / n) for i in range(n + 1)], .042, 5)
    for y in (-.13, .13): m.beam('wood', (-.36, y, .05), (-.36, y, .4), .05, bevel=0)
    m.beam('metal:brass', (-.36, -.17, .38), (-.36, .17, .38), .055)
    with m.move((-.4, 0, .37), tilt=(0, -30)):
        for i in range(6): m.box('patina' if i % 2 == 0 else 'cloth', (.155, .25, .06), at=(.05 + i * .155, 0, 0), bevel=0)
        m.box('red', (.06, .28, .08), at=(.99, 0, -.01), bevel=0)

with building('atelier') as m:
    m.lathe('stone', [(.42, 0), (.42, .05)], 14); m.cyl('wall', .34, .32, at=(0, 0, .04), sides=14); m.lathe('metal:brass', [(.35, .34), (.41, .37), (.42, .43), (.38, .46)], 14)
    m.lathe('patina', [(.345, .28), (.36, .31), (.35, .35)], 14); m.dial(.35, (0, 0, .44))
    m.entry(at=(0, -.335, .04), size=(.15, .21))
    for a in (52, -52, 180):
        with m.move(rot=a): m.win(at=(0, -.335, .1), size=(.13, .14))
    # Крышка открыта и держится на петле сзади.
    with m.move((0, .38, .46), tilt=(72, 0)):
        with m.move((0, .4, 0)):
            m.lathe('metal:brass', [(.4, -.03), (.41, .02), (.36, .035)], 16); m.lathe('patina', [(.36, .02), (.36, .037)], 16); m.lathe('metal:gold', [(.16, .03), (.14, .05), (0, .06)], 10)
            m.lathe('metal:brass', [(0, -.1), (.2, -.085), (.38, -.03)], 16)
            m.torus('metal:gold', .075, .022, n=10, sides=5, at=(0, .48, 0))
    m.box('metal:gold', (.18, .06, .07), at=(0, .38, .43))

with building('escapement') as m:
    m.box('stone', (.62, .46, .06)); m.box('wood', (.52, .36, .05), at=(0, 0, .05))
    for y in (-.13, .13):
        m.extrude('patina', [(-.2, .09), (-.12, .09), (0, .5), (.12, .09), (.2, .09), (.05, .62), (-.05, .62)], .05, at=(0, y, 0))
    m.tube('metal:gold', [(0, -.19, .57), (0, .19, .57)], .035, 7)
    with m.part('wheel', at=(0, 0, .57), axis='y', move='spin', amount=1) as p: gear(p, 'metal:gold', .45, 12, .08, slant=.5, spokes=4, hub='patina', rim=.12, tooth=.26)

with building('lever') as m:
    m.box('stone', (.8, .42, .06)); m.extrude('patina', [(-.2, .05), (.2, .05), (.05, .5), (-.05, .5)], .26); m.extrude('metal:brass', [(-.12, .1), (.12, .1), (.03, .36), (-.03, .36)], .275)
    with m.move((0, 0, .5), tilt=(0, -20)):
        m.box('metal:brass', (.98, .1, .07), at=(0, 0, -.035)); m.cyl('metal:gold', .085, .32, at=(0, .16, 0), sides=10, tilt=(90, 0))
        m.ball('#4c5a66', .2, at=(.46, 0, .02), sides=11, rows=7); m.lathe('metal:gold', [(.2, -.02), (.212, 0), (.2, .02)], 11, at=(.46, 0, .02)); m.box('red', (.12, .12, .09), at=(-.46, 0, -.045)); m.torus('metal:gold', .05, .016, n=8, sides=4, stand=True, at=(-.46, 0, -.09))
    m.box('wood', (.18, .24, .06), at=(-.32, 0, .05))

with building('hourglass') as m:
    m.lathe('stone', [(.34, 0), (.34, .04)], 12); m.lathe('patina', [(.32, .04), (.32, .1), (.27, .13)], 12); m.lathe('patina', [(.27, 1.0), (.32, 1.03), (.32, 1.09), (.2, 1.12)], 12); m.ball('metal:gold', .06, at=(0, 0, 1.15), sides=8, rows=5)
    m.lathe('wheat', [(.17, .13), (.232, .22), (.225, .32), (0, .44)], 12); m.lathe('glass:pane', [(.226, .321), (.15, .46), (.04, .56)], 12)
    m.lathe('wheat', [(.045, .57), (.16, .68), (.215, .76)], 12); m.lathe('glass:pane', [(.215, .76), (.235, .88), (.17, 1.0)], 12); m.lathe('metal:gold', [(.05, .53), (.065, .565), (.05, .6)], 10)
    for i, _ in m.ring(4, .28, 45): m.lathe('metal:bronze', [(.03, .12), (.022, .3), (.036, .565), (.022, .84), (.03, 1.01)], 6)

with building('turntable') as m:
    m.lathe('stone', [(.45, 0), (.45, .06), (.42, .08)], 16)
    with m.part('disk', at=(0, 0, .08), axis='z', move='spin', amount=1) as p:
        p.lathe('patina', [(.4, 0), (.4, .06), (.37, .075)], 16); p.torus('metal:brass', .37, .022, n=16, sides=4, at=(0, 0, .08))
        for i in range(6): p.box('wood2', (.3 if 0 < i < 5 else .24, .05, .022), at=(0, -.275 + i * .11, .072), bevel=0)
        for x in (-.09, .09): p.box('metal:steel', (.03, .7, .035), at=(x, 0, .09), bevel=0)
        for a in (0, 180):
            with p.move(rot=a): p.extrude('metal:gold', [(-.06, 0), (.06, 0), (0, .1)], .02, at=(.27, 0, .09), tilt=(-90, 0))
    with m.move((0, 0, .15)):
        m.lathe('wood', [(.12, 0), (.08, .06), (.075, .26), (.12, .3), (.12, .36), (.0, .4)], 9); m.lathe('metal:brass', [(.082, .1), (.1, .14), (.082, .18)], 9)
        for i, _ in m.ring(4, 0, 45): m.tube('wood2', [(0, -.08, .33), (0, -.36, .35)], [.028, .022], 5); m.ball('metal:gold', .034, at=(0, -.36, .35), sides=6, rows=4)

with building('wallclock') as m:
    m.box('stone', (.6, .44, .06)); m.box('wood', (.12, .1, .5), at=(0, .1, .05)); m.beam('wood', (-.2, .08, .06), (0, .08, .4), .05); m.beam('wood', (.2, .08, .06), (0, .08, .4), .05)
    m.box('wood2', (.48, .32, .4), at=(0, 0, .42)); m.roof('patina', (.46, .66, .3), at=(0, 0, .8), rot=90, wall='wood2', rows=3); m.dial(.15, (0, -.165, .6), tilt=(90, 0))
    m.box('dark', (.13, .03, .13), at=(0, -.21, .85), bevel=0)
    for s in (-1, 1): m.box('red', (.06, .02, .13), at=(s * .1, -.23, .85), rot=s * 40, bevel=0)
    m.ball('wheat', .05, at=(0, -.27, .92), sides=7, rows=4); m.cone('red', .02, .05, at=(0, -.31, .92), sides=4, tilt=(90, 0)); m.box('wood', (.08, .12, .02), at=(0, -.25, .855), bevel=0)
    for x, z in ((-.13, .14), (.13, .24)):
        m.tube('metal:brass', [(x, -.08, .43), (x, -.08, z + .14)], .012, 4); m.lathe('metal:bronze', [(.015, z - .06), (.05, z), (.055, z + .06), (.02, z + .15)], 7, at=(x, -.08, 0))
    for s in (90, 270): m.win(at=(.24 if s == 90 else -.24, 0, .53), size=(.12, .16), rot=s)

with building('pendulum') as m:
    m.box('stone', (.66, .4, .07)); m.arch('wall', .56, .94, .38, .86, .24, at=(0, 0, .06), n=9); m.box('stone', (.62, .3, .05), at=(0, 0, .98)); m.roof('patina', (.36, .66, .16), at=(0, 0, 1.03), rot=90, rows=2, wall='patina')
    for x in (-.235, .235): m.box('patina', (.1, .27, .1), at=(x, 0, .06)); m.box('patina', (.1, .27, .05), at=(x, 0, .62), bevel=0)
    with m.part('disk', at=(0, 0, .9), axis='y', move='swing', amount=16) as p:
        p.box('metal:brass', (.03, .03, .5), at=(0, 0, -.52), bevel=0); p.cyl('metal:brass', .03, .3, at=(0, .15, 0), sides=7, tilt=(90, 0))
        p.lathe('metal:gold', [(.13, -.05), (.165, 0), (.13, .05), (0, .07)], 14, at=(0, 0, -.58), tilt=(90, 0)); p.lathe('metal:brass', [(.06, .05), (.05, .09), (0, .1)], 8, at=(0, 0, -.58), tilt=(90, 0))
