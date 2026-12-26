"""Общие детали города: крыши, окна, колокола, кроны. Рецепты зданий лежат по гильдиям в файлах рядом.

    with building('mill') as m:
        ...
        with m.part('sails', at=(0, -.2, .6), axis='y', move='spin', amount=1) as p: p.sails()

Здание можно рисовать в любом размере: в конце оно само вписывается в круг 0,9 и высоту 1,15.
Подвижная часть уходит отдельной моделью, её место записывается в PARTS для parts.json.
"""
import math, os
from contextlib import contextmanager
import bpy
from mathutils import Matrix, Vector
import kit as K

PALETTE = {
    'wall': '#efdfbc', 'wall2': '#dcc79d', 'white': '#f6efdf', 'stone': '#b9ae98', 'stone2': '#9a907f', 'dark': '#3a2a24',
    'wood': '#7a4a30', 'wood2': '#9c6a42', 'plank': '#b98a58', 'soil': '#6b4630', 'grass': '#6e9a45', 'cloth': '#f6ead0',
    'blue': '#3f66bd', 'terra': '#cf4a2c', 'wheat': '#f2c14e', 'plum': '#7f4aa8', 'patina': '#1f9a92', 'leaf': '#6fa53a', 'leaf2': '#4c8434', 'blossom': '#f29bb2',
    'brass': '#e3b24a', 'bronze': '#d08a3c', 'gold': '#ffcb52', 'steel': '#c9d1da', 'metal': '#e3b24a',
    'red': '#d2332e', 'bread': '#cf8238', 'crust': '#e9a951', 'water': '#4fa9d8', 'foam': '#e6f6fb', 'brick': '#b96a4c',
    'glow': '#ffc766', 'fire': '#ff9a3a', 'lamp': '#ffe2a0', 'pane': '#bfe6e2',
}
WHOLE = bool(os.environ.get('WHOLE'))   # цельные здания с частями на местах: для витрины и карточек
PARTS, PROPS = {}, []
THREE_AXIS = {'x': 'x', 'y': 'z', 'z': 'y'}


def tint(paint, k):
    """Тот же цвет светлее или темнее."""
    slot, _, c = paint.rpartition(':') if isinstance(paint, str) else ('', '', paint)
    return tuple(min(1, x * k) for x in K.color(c))


def circle(r, n=12, a0=0, a1=360):
    closed = a1 - a0 >= 360
    return [(r * math.cos(math.radians(a0 + (a1 - a0) * i / (n if closed else n - 1))), r * math.sin(math.radians(a0 + (a1 - a0) * i / (n if closed else n - 1)))) for i in range(n)]


class Building(K.Model):
    def __init__(self, name): super().__init__(name); self.parts = []

    @contextmanager
    def part(self, name, at, axis, move, amount):
        p = Building(f'{self.name}-{name}'); yield p
        self.parts.append((p, Vector(at), axis, move, amount))

    def warp(self, fn):
        """Гнёт всё, что уже построено: fn(x, y, z) возвращает новую точку."""
        for v in self.bm.verts: v.co = Vector(fn(*v.co))

    def close(self, radius=.45, height=1.15):
        pts = [v.co for v in self.bm.verts] + [v.co + at for p, at, *_ in self.parts for v in p.bm.verts]
        s = min(radius / max(math.hypot(c.x, c.y) for c in pts), height / max(c.z for c in pts))
        for bm in [self.bm] + [p.bm for p, *_ in self.parts]:
            for v in bm.verts: v.co *= s
        for v in self.bm.verts: v.co.z = max(0, v.co.z)   # корни и листья не уходят под землю
        for p, at, axis, move, amount in self.parts:
            at = at * s
            if WHOLE:
                mesh = bpy.data.meshes.new('part'); p.bm.to_mesh(mesh); mesh.transform(Matrix.Translation(at)); self.bm.from_mesh(mesh)
                bpy.data.meshes.remove(mesh); p.bm.free()
            else:
                p.finish(ground=False); PROPS.append(p.name)
                PARTS.setdefault(self.name, []).append({'part': p.name, 'at': [round(at.x, 4), round(at.z, 4), round(-at.y, 4)], 'axis': THREE_AXIS[axis], 'move': move, 'amount': amount})
        self.finish()

    # --- линии и поверхности ---------------------------------------------------
    def tube(self, paint, pts, r, sides=6, closed=False, **k):
        """Труба вдоль ломаной. r это число или список толщин."""
        pts = [Vector(p) for p in pts]; n = len(pts); rs = r if isinstance(r, (list, tuple)) else [r] * n
        v, f, up = [], [], None
        for i, p in enumerate(pts):
            a = pts[i - 1] if i or closed else p; b = pts[(i + 1) % n] if i < n - 1 or closed else p
            t = (b - a).normalized()
            up = (up - t * up.dot(t)).normalized() if up and (up - t * up.dot(t)).length > .01 else t.orthogonal().normalized()
            side = t.cross(up); v += [p + (up * math.cos(2 * math.pi * j / sides) + side * math.sin(2 * math.pi * j / sides)) * rs[i] for j in range(sides)]
        for i in range(n if closed else n - 1):
            m = (i + 1) % n; f += [(i * sides + j, i * sides + (j + 1) % sides, m * sides + (j + 1) % sides, m * sides + j) for j in range(sides)]
        if not closed: f += [tuple(range(sides)), tuple(range((n - 1) * sides, n * sides))]
        return self.poly(paint, v, f, **k)

    def torus(self, paint, R, r, n=14, sides=6, a0=0, a1=360, stand=False, **k):
        """Кольцо или его дуга. stand=True ставит кольцо лицом на -Y."""
        pts = [(x, 0, y) if stand else (x, y, 0) for x, y in circle(R, n, a0, a1)]
        return self.tube(paint, pts, r, sides, closed=a1 - a0 >= 360, **k)

    def patch(self, fn, profile, sides=12, turn=0, at=(0, 0, 0), **k):
        """Поверхность вращения, где цвет каждой клетки выбирает fn(столбец, ряд). None оставляет дыру."""
        jobs = {}
        P = lambda i, row: (math.cos(2 * math.pi * (i + turn) / sides) * profile[row][0], math.sin(2 * math.pi * (i + turn) / sides) * profile[row][0], profile[row][1])
        for row in range(len(profile) - 1):
            for i in range(sides):
                paint = fn(i, row)
                if paint is None: continue
                v, f = jobs.setdefault(paint, ([], [])); a = len(v)
                q = [P(i, row), P(i + 1, row), P(i + 1, row + 1), P(i, row + 1)]
                if profile[row + 1][0] < 1e-5: q = q[:3]
                elif profile[row][0] < 1e-5: q = [q[0], q[2], q[3]]
                v += q; f.append(tuple(range(a, a + len(q))))
        for paint, (v, f) in jobs.items():
            old = len(self.bm.faces); self.poly(paint, v, f, at=at, **k); self.bm.faces.ensure_lookup_table()
            M = self.stack[-1] @ Matrix.Translation(at); mid = M @ Vector((0, 0, (profile[0][1] + profile[-1][1]) / 2 * .6)); up = (M.to_3x3() @ Vector((0, 0, 1))).normalized()
            for face in self.bm.faces[old:]:   # отдельные клетки не знают, где наружа
                face.normal_update(); c = face.calc_center_median() - mid
                out = c - up * c.dot(up) * .5
                if face.normal.dot(out) < 0: face.normal_flip()

    # --- крыши -----------------------------------------------------------------
    def roof(self, paint, size, at=(0, 0, 0), rot=0, wall='wall', rows=3, thick=.05):
        """Двускатная черепичная крыша рядами, конёк вдоль X."""
        x, y, z = size[0] / 2, size[1] / 2, size[2]; L = math.hypot(y, z); box = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        with self.move(at, rot):
            for s in (-1, 1):
                nx, nz = s * z / L, y / L
                for i in range(rows):
                    t0, t1 = i / rows, (i + 1) / rows; low, top = thick + .022, thick * .75
                    P = lambda t, o: (s * y * (1 - t) + nx * o, z * t + nz * o)
                    prof = [P(t0, 0), P(t0, low), P(t1, top), P(t1, 0)]; w = x + .012 * (rows - 1 - i)
                    self.poly(tint(paint, (.92, 1.06, .98, 1.04)[i % 4]), [(sx * w, a, b) for sx in (-1, 1) for a, b in prof], box)
            self.box(tint(paint, .8), (x * 2 + .02, .06, .05), at=(0, 0, z + thick * .55), bevel=.012)
            if wall:
                w = x - .06; self.poly(wall, [(sx * w, a, b) for sx in (-1, 1) for a, b in ((-y * .9, -.01), (y * .9, -.01), (0, z * .97))], [(0, 1, 2), (5, 4, 3), (0, 1, 4, 3), (1, 2, 5, 4), (2, 0, 3, 5)])

    def cap(self, paint, r, h, at=(0, 0, 0), sides=4, rows=3, flare=.0, turn=.5, ball=None, **k):
        """Шатёр или конус рядами черепицы. Для квадратной башни r это половина стороны."""
        R = r * (math.sqrt(2) if sides == 4 else 1); prof = []
        for i in range(rows):
            a, b = i / rows, (i + 1) / rows; bend = lambda t: (1 - t) - flare * math.sin(math.pi * t)
            prof += [(R * bend(a) + (.022 if i else 0), h * a - (.012 if i else 0)), (max(0, R * bend(b)), h * b)]
        prof = [(prof[0][0], -.03)] + prof
        with self.move(at):
            for i in range(rows):
                j = 1 + 2 * i; piece = prof[max(0, j - 1) if i == 0 else j:j + 2]
                self.lathe(tint(paint, (.94, 1.05, .98)[i % 3]), piece, sides, turn=turn, **k)
            if ball: self.ball(ball, .035, at=(0, 0, h + .015), sides=6, rows=4)

    def tent(self, paints, profile, sides=12, at=(0, 0, 0), **k):
        """Полосатый шатёр: столбцы красятся по очереди."""
        self.patch(lambda i, row: paints[i % len(paints)], profile, sides, at=at, **k)

    def awning(self, w, d, at=(0, 0, 0), drop=.1, paints=('red', 'cloth'), n=7, rot=0):
        """Полосатый навес: задний край в точке at, передний ниже на drop и выступает на d."""
        s = w / n
        with self.move(at, rot):
            for i in range(n):
                x0, x1 = -w / 2 + i * s, -w / 2 + (i + 1) * s
                v = [(x, y, z) for x in (x0, x1) for y, z in ((0, 0), (0, .03), (-d, .03 - drop), (-d - .012, -drop - .055), (-d + .015, -drop - .055), (-d + .015, -drop))]
                self.poly(paints[i % len(paints)], v, [(0, 1, 2, 5), (11, 8, 7, 6), (2, 3, 4, 5), (11, 10, 9, 8), (1, 7, 8, 2), (2, 8, 9, 3), (3, 9, 10, 4), (0, 6, 7, 1), (4, 10, 11, 5), (5, 11, 6, 0)])

    # --- стены и детали --------------------------------------------------------
    def win(self, at, size=(.11, .15), rot=0, frame='wood', arch=False, pane='glow:glow'):
        """Светящееся окно на стене, которая смотрит на -Y. at это середина низа."""
        w, h = size
        with self.move(at, rot):
            if arch:
                a = [(x, h - w / 2 + z) for x, z in circle(w / 2, 5, 0, 180)]; pts = [(-w / 2, 0), (w / 2, 0)] + a
                self.extrude(frame, [(x * 1.36, z * 1.1 - .02) for x, z in pts], .03); self.extrude(pane, pts, .03, at=(0, -.01, 0))
            else: self.box(frame, (w * 1.32, .03, h * 1.24), at=(0, 0, -h * .12), bevel=0); self.box(pane, (w, .03, h), at=(0, -.01, 0), bevel=0)
            self.box(frame, (.014, .03, h), at=(0, -.016, 0), bevel=0); self.box(frame, (w, .03, .014), at=(0, -.016, h * .5), bevel=0)

    def entry(self, at, size=(.15, .24), rot=0, paint='wood', frame='stone'):
        """Дверь с полукруглым верхом."""
        w, h = size; pts = [(-w / 2, 0), (w / 2, 0)] + [(x, h - w / 2 + z) for x, z in circle(w / 2, 6, 0, 180)]
        with self.move(at, rot):
            self.extrude(frame, [(x * 1.36, z * 1.12) for x, z in pts], .04); self.extrude(paint, pts, .04, at=(0, -.012, 0)); self.ball('metal:gold', .014, at=(w * .28, -.04, h * .45), sides=5, rows=3)

    def arch(self, paint, w, h, ow, oh, depth, at=(0, 0, 0), rot=0, n=7):
        """Стена с проёмом. ow и oh это ширина и высота проёма, верх круглый."""
        hole = [(x, oh - ow / 2 + z) for x, z in circle(ow / 2, n, 0, 180)]
        self.extrude(paint, [(-w / 2, 0), (-w / 2, h), (w / 2, h), (w / 2, 0), (ow / 2, 0)] + hole + [(-ow / 2, 0)], depth, at=at, rot=rot)

    def house(self, w, d, h, roof='blue', peak=.3, wall='wall', base='stone', turn=False, over=.12, at=(0, 0, 0)):
        """Коробка дома с цоколем и черепичной крышей. turn=True ставит конёк поперёк, фронтоном вперёд."""
        with self.move(at):
            self.box(base, (w + .06, d + .06, .07)); self.box(wall, (w, d, h - .05), at=(0, 0, .05))
            if turn: self.roof(roof, (d + over, w + over, peak), at=(0, 0, h), rot=90, wall=wall)
            else: self.roof(roof, (w + over, d + over, peak), at=(0, 0, h), wall=wall)

    def dial(self, r, at, rot=0, tilt=(0, 0), hands=(35, 150), rim='metal:brass'):
        """Циферблат лицом вверх. tilt=(90, 0) ставит его лицом на -Y."""
        with self.move(at, rot, tilt):
            self.lathe(rim, [(r * 1.14, -.02), (r * 1.14, .02), (r, .03)], 16); self.cyl('glow:lamp' if r < .1 else 'white', r, .032, sides=16)
            for i, _ in self.ring(12 if r > .2 else 4, r * .82): self.box('dark', (r * .07, r * (.2 if i % 3 == 0 else .1), .006), at=(0, 0, .032), bevel=0)
            for a, L, w in ((hands[0], .5, .13), (hands[1], .74, .09)): self.box('dark', (r * w, r * L, .01), at=(math.sin(math.radians(a)) * r * L / 2, math.cos(math.radians(a)) * r * L / 2, .034), rot=-a, bevel=0)

    def bell(self, r, at=(0, 0, 0), paint='metal:bronze', sides=10, crown=True):
        """Колокол висит под точкой at."""
        h = r * 1.55
        with self.move(at):
            self.lathe(paint, [(r * .8, -h), (r, -h + r * .06), (r * .94, -h + r * .2), (r * .68, -h + r * .62), (r * .56, -h + r * 1.15), (r * .36, -h + r * 1.38), (0, -h + r * 1.42)], sides)
            self.ball('dark', r * .24, at=(0, 0, -h - r * .04), sides=6, rows=4)
            if crown: self.box('dark', (r * .3, r * .3, r * .2), at=(0, 0, -r * .2), bevel=0)

    def bellet(self, r, at=(0, 0, 0), paint='metal:gold'):
        """Мелкий колокольчик: та же форма в четыре раза дешевле."""
        h = r * 1.6; self.lathe(paint, [(r, -h), (r * .62, -h * .55), (r * .5, -h * .15), (0, 0)], 6, at=at); self.box('dark', (r * .5, r * .5, r * .3), at=(at[0], at[1], at[2] - h - r * .28), bevel=0)

    def crown(self, r, at=(0, 0, 0), paint='leaf', n=5, squash=.85):
        """Пухлая крона из нескольких шаров."""
        with self.move(at):
            self.ball(paint, r * .82, at=(0, 0, r * .16), sides=8, rows=5, squash=squash, jitter=.08)
            for i, _ in self.ring(n, r * .5, 20): self.ball(tint(paint, (.88, 1.08, .97)[i % 3]), r * .5, at=(0, 0, r * (-.12 + .1 * (i % 2))), sides=7, rows=4, jitter=.08)

    def lamp(self, at=(0, 0, 0), h=.42, k=1):
        with self.move(at):
            self.cyl('dark', .035 * k, .04, sides=6); self.cyl('dark', .014 * k, h, sides=5)
            self.lathe('glow:lamp', [(.028 * k, h), (.045 * k, h + .08 * k)], 6); self.cone('dark', .062 * k, .05 * k, at=(0, 0, h + .08 * k), sides=6)

    def sheaf(self, at=(0, 0, 0), h=.3, r=.09):
        with self.move(at):
            self.lathe('wheat', [(r * .8, 0), (r * .42, h * .45), (r * 1.15, h * .85), (r * .7, h)], 8, jitter=.1); self.lathe('red', [(r * .5, h * .38), (r * .5, h * .52)], 8)

    def flag(self, paint, at=(0, 0, 0), h=.16, w=.1):
        with self.move(at): self.cyl('dark', .008, h, sides=4); self.extrude(paint, [(0, h * .45), (0, h), (w, h * .72)], .01)

    def sack(self, at=(0, 0, 0), r=.07, paint='cloth'):
        self.lathe(paint, [(r * .8, 0), (r, r * .7), (r * .75, r * 1.5), (r * .3, r * 1.8), (r * .5, r * 2.1)], 8, at=at)


@contextmanager
def building(name, radius=.45, height=1.15):
    m = Building(name); yield m; m.close(radius, height)


@contextmanager
def prop(name):
    """Предмет сцены в своём размере, без вписывания в участок."""
    m = Building(name); yield m; m.finish(ground=not name.startswith('hand-')); PROPS.append(name)
