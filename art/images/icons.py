"""Значки, которых не хватило на листах codex: сундук платы, монета пройденного раунда, корона, звено, запуск, участок, обновление, отмена.

    blender-queue render --factory-startup -P art/images/icons.py -- [имя …]
    python3 art/images/cut.py drawn

Рендер ложится в .shots/icons, cut.py обрезает его и кладёт в public/ui/icons рядом с остальными.
Свет тот же, что у рисованных: тёплый сверху слева, холодный отблеск справа.
"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector

OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../.shots/icons'))
# Значок в игре не больше 256 точек, поэтому рендер мелкий и быстрый: весь набор считается меньше минуты.
SIDE, SAMPLES = 320, 40


def lin(c): return c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4
def rgb(h): return (*(lin(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)), 1)


MATS = {}
def mat(name, base, metal=0., rough=.5, coat=0., grain=0., bump=0., scale=9., glow=0.):
    """grain разводит цвет шумом, bump добавляет потёртость: без них металл похож на пластмассу."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = rgb(base); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .2
    if glow: b.inputs['Emission Color'].default_value = rgb(base); b.inputs['Emission Strength'].default_value = glow
    if grain or bump:
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); noise = nt.nodes.new('ShaderNodeTexNoise')
        mp.inputs['Scale'].default_value = (scale * (.18 if name.startswith('wood') else 1), scale, scale); noise.inputs['Detail'].default_value = 5
        nt.links.new(co.outputs['Object'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], noise.inputs['Vector'])
        if grain:
            ramp = nt.nodes.new('ShaderNodeValToRGB'); dark = [c * (1 - grain) for c in rgb(base)[:3]]; light = [min(1, c * (1 + grain)) for c in rgb(base)[:3]]
            ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = .35, .68
            ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (*dark, 1), (*light, 1)
            nt.links.new(noise.outputs[0], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
        if bump:
            bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02
            nt.links.new(noise.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    MATS[name] = m
    return m


# ── формы ──
def mesh(name, verts, faces, paint, bevel=0., smooth=False, seg=3):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); ob.data.materials.append(MATS[paint])
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    if bevel:
        md = ob.modifiers.new('bevel', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(32)
    if smooth or bevel:
        for p in me.polygons: p.use_smooth = True
        md = ob.modifiers.new('normals', 'WEIGHTED_NORMAL'); md.keep_sharp = True
    return ob


def box(paint, size, at=(0, 0, 0), bevel=.02, rot=(0, 0, 0)):
    x, y, z = (s / 2 for s in size)
    v = [(i * x, j * y, k * z) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    ob = mesh('box', v, [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], paint, bevel)
    ob.location = at; ob.rotation_euler = [math.radians(a) for a in rot]
    return ob


def prism(paint, outline, depth, at=(0, 0, 0), bevel=.02, rot=(0, 0, 0), seg=3):
    """Контур в плоскости XZ, толщина по Y."""
    n = len(outline); v = [(x, -depth / 2, z) for x, z in outline] + [(x, depth / 2, z) for x, z in outline]
    f = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    ob = mesh('prism', v, f, paint, bevel, seg=seg); ob.location = at; ob.rotation_euler = [math.radians(a) for a in rot]
    return ob


def lathe(paint, profile, sides=64, at=(0, 0, 0), rot=(0, 0, 0), bevel=0.):
    """Тело вращения вокруг Z: профиль из пар (радиус, высота)."""
    v, f = [], []
    for r, z in profile: v += [(math.cos(2 * math.pi * i / sides) * r, math.sin(2 * math.pi * i / sides) * r, z) for i in range(sides)]
    for k in range(len(profile) - 1): f += [(k * sides + i, k * sides + (i + 1) % sides, (k + 1) * sides + (i + 1) % sides, (k + 1) * sides + i) for i in range(sides)]
    f += [tuple(range(sides)), tuple(range((len(profile) - 1) * sides, len(profile) * sides))]
    ob = mesh('lathe', v, f, paint, bevel, True); ob.location = at; ob.rotation_euler = [math.radians(a) for a in rot]
    return ob


def ball(paint, r, at): return lathe(paint, [(math.sin(math.pi * k / 16) * r + 1e-4, -math.cos(math.pi * k / 16) * r) for k in range(17)], 32, at)


def torus(paint, path, r, sides=20):
    """Труба радиуса r вдоль замкнутой плоской линии."""
    n = len(path); v, f = [], []
    for i, p in enumerate(path):
        p = Vector(p); t = (Vector(path[(i + 1) % n]) - Vector(path[i - 1])).normalized(); up = Vector((0, 1, 0)); side = t.cross(up).normalized()
        v += [tuple(p + side * math.cos(2 * math.pi * k / sides) * r + up * math.sin(2 * math.pi * k / sides) * r) for k in range(sides)]
    f = [(i * sides + k, i * sides + (k + 1) % sides, ((i + 1) % n) * sides + (k + 1) % sides, ((i + 1) % n) * sides + k) for i in range(n) for k in range(sides)]
    return mesh('torus', v, f, paint, 0, True)


def group(obs, at=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new('group', None); bpy.context.collection.objects.link(e)
    for o in obs: o.parent = e
    e.location = at; e.rotation_euler = [math.radians(a) for a in rot]
    return e


def star(r, inner=.45, n=5): return [((r if i % 2 == 0 else r * inner) * math.sin(math.pi * i / n), (r if i % 2 == 0 else r * inner) * math.cos(math.pi * i / n)) for i in range(2 * n)]


def coin(r=.3, at=(0, 0, 0), rot=(0, 0, 0)):
    a = lathe('gold', [(r * .94, 0), (r, r * .05), (r, r * .19), (r * .94, r * .24), (r * .8, r * .24), (r * .77, r * .19), (.001, r * .19)], 48)
    s = prism('gold', star(r * .52), r * .1, (0, 0, r * .2), r * .02, (90, 0, 0))
    return group([a, s], at, rot)


# ── значки ──
W, D, H = 1.5, .98, .62
def lid_line(r=0.):
    """Бочонок крышки в разрезе: от петли до замка."""
    return [(-D / 2 - r, 0)] + [(-math.cos(math.pi * k / 14) * (D / 2 + r), .1 + math.sin(math.pi * k / 14) * (.42 + r)) for k in range(15)] + [(D / 2 + r, 0)]


def chest(open_):
    base = [box('wood', (W, D, H), (0, 0, H / 2), .03), box('brass', (W + .05, D + .05, .09), (0, 0, .05), .025), box('brass', (W + .05, D + .05, .09), (0, 0, H - .05), .025)]
    base += [box('brass', (.17, D + .07, H + .01), (x, 0, H / 2), .02) for x in (-.55, .55)]
    base += [ball('brass', .032, (x, -D / 2 - .045, z)) for x in (-.55, .55) for z in (.18, .31, .44)]
    turn = lambda o: o
    def slab(paint, r, w, x):
        o = prism(paint, lid_line(r), w, (x, 0, 0), .02 if r else .025, (0, 0, 90)); return turn(o)
    # Ось крышки проходит через заднюю кромку, поэтому крышка собрана от петли.
    parts = [slab('wood', 0, W, 0)] + [slab('brass', .035, .17, x) for x in (-.55, .55)] + [slab('brass', .03, .07, x) for x in (-W / 2 + .02, W / 2 - .02)]
    parts += [box('brass', (W + .05, D + .05, .07), (0, 0, .035), .02)]
    if not open_: parts += [prism('brass', [(-.15, -.2), (.15, -.2), (.18, .1), (0, .2), (-.18, .1)], .08, (0, -D / 2 - .05, .02), .025), prism('dark', [(-.022, -.1), (.022, -.1), (.02, -.02), (.045, .02), (.03, .07), (0, .085), (-.03, .07), (-.045, .02), (-.02, -.02)], .03, (0, -D / 2 - .09, .02), .004)]
    else: parts += [box('velvet', (W - .12, D - .1, .05), (0, 0, .0), .02)]
    for o in parts: o.location.y += -D / 2
    group(parts, (0, D / 2, H + .01), (-74 if open_ else 0, 0, 0))
    if open_:
        box('dark', (W - .14, D - .14, .06), (0, 0, H - .02), .01)
        import random; random.seed(4)
        for i in range(46):
            a, k = random.random() * math.tau, math.sqrt(random.random())
            x, y = math.cos(a) * k * .6, math.sin(a) * k * .34
            coin(.17, (x, y, H + .02 + (1 - k * k) * .3 + random.random() * .03), (random.uniform(-26, 26) - y * 50, random.uniform(-26, 26) + x * 40, random.random() * 360))
        coin(.2, (.02, -.3, H + .2), (64, 6, 0)); coin(.19, (-.42, -.27, H + .1), (52, -20, 10)); coin(.19, (.46, -.25, H + .1), (56, 22, 0))
        lamp('AREA', (0, .1, H + .75), 14, '#ffc766', .5, (0, 0, H))


def passed():
    """Монета пройденного раунда: на ней не звезда, а галочка."""
    lathe('gold', [(.93, 0), (1, .05), (1, .17), (.93, .22), (.82, .22), (.78, .16), (.001, .16)], 96, rot=(90, 0, 0), bevel=0)
    for i in range(40):
        a = math.tau * i / 40; ball('gold', .028, (math.cos(a) * .875, -.225, math.sin(a) * .875))
    prism('ink', [(-.5, .02), (-.33, .2), (-.12, -.02), (.36, .5), (.53, .32), (-.12, -.38)], .1, (0, -.18, -.03), .03)


def crown():
    r, n = .82, 5
    lathe('gold', [(r, 0), (r + .06, .04), (r + .06, .14), (r, .19), (r - .05, .19), (r - .05, 0)], 80)
    lathe('gold', [(r + .02, .34), (r + .05, .36), (r + .05, .41), (r + .02, .43), (r - .04, .43), (r - .04, .34)], 80)
    v, f = [], []; m = n * 24
    for i in range(m):
        k = i / 24 % 1; a = math.tau * i / m; top = .52 + .62 * abs(2 * k - 1) ** 1.35; out = 1 + .16 * (top - .5)
        for z, q in ((.12, 1), (top, out)):
            for t in (0, -.05): v.append(((r + t) * q * math.sin(a), -(r + t) * q * math.cos(a), z))
    for i in range(m):
        a, b = i * 4, (i + 1) % m * 4; f += [(a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1), (a + 2, b + 2, b + 3, a + 3), (a, a + 1, b + 1, b)]
    mesh('teeth', v, f, 'gold', .012, True)
    for i in range(n):
        a = math.tau * i / n; q = r * 1.1; ball('gold', .11, (q * math.sin(a), -q * math.cos(a), 1.2)); b = a + math.pi / n; ball('ruby', .1, ((r + .03) * math.sin(b), -(r + .03) * math.cos(b), .27)); ball('ruby', .085, ((r + .04) * math.sin(a), -(r + .04) * math.cos(a), .27))
    lathe('velvet', [(.001, .75), (.4, .7), (.68, .5), (.74, .2), (.74, .1)], 48)


def link():
    """Два звена цепи: соседи."""
    line = lambda w, h: [(math.cos(a) * h + (w if math.cos(a) > 0 else -w), 0, math.sin(a) * h) for a in (math.tau * (i + .5) / 64 for i in range(64))]
    g = [group([torus('brass', line(.24, .34), .13)], (-.5, 0, 0)), group([torus('brass', line(.24, .34), .13)], (.5, 0, 0), (62, 0, 0))]; group(g, rot=(0, -32, 0))


def launch():
    """Молния: здание сработает ещё раз."""
    p = [(.16, 1.05), (-.62, -.12), (-.1, -.12), (-.3, -1.05), (.62, .24), (.1, .24), (.5, 1.05)]
    prism('gold', p, .34, bevel=.09, seg=4)


def bow(a, b, r=.7, w=.15, head=.2, tip=36):
    """Дуга со стрелкой на конце: углы от двенадцати по часовой, r середина полосы, w половина её ширины."""
    at = lambda deg, rad: (math.sin(math.radians(deg)) * rad, math.cos(math.radians(deg)) * rad); n = 28; line = [a + (b - a) * i / n for i in range(n + 1)]; way = 1 if b > a else -1
    return [at(d, r + w) for d in line] + [at(b, r + w + head), at(b + tip * way, r - .03), at(b, r - w - head)] + [at(d, r - w) for d in reversed(line)]


def renew():
    """Обновить: две стрелки гонятся друг за другом."""
    for turn in (0, 180): prism('gold', bow(-62 + turn, 44 + turn), .3, bevel=.06, seg=4)


def undo():
    """Отменить: стрелка разворачивается назад. На круглую стрелку обновления она не похожа."""
    x, z, r, w = .3, -.04, .46, .15; arc = lambda rad: [(x + math.sin(a) * rad, z + math.cos(a) * rad) for a in (math.pi * i / 20 for i in range(21))]
    top = z + r; prism('brass', [(-.42, top + w)] + arc(r + w) + [(-.5, z - r - w), (-.5, z - r + w)] + list(reversed(arc(r - w))) + [(-.42, top - w), (-.42, top - w - .22), (-1.02, top), (-.42, top + w + .22)], .3, bevel=.06, seg=4)


def pointer():
    """Указатель обучения: наконечник часовой стрелки с рубином, смотрит вниз."""
    half = [(.3, .98), (.17, .62), (.2, .18), (.34, .1), (.74, .16), (.52, -.28), (.16, -.78)]
    prism('gold', [(0, .84)] + half + [(0, -1.08)] + [(-x, z) for x, z in reversed(half)], .34, bevel=.08, seg=4)
    lathe('brass', [(.25, 0), (.25, .05), (.2, .09), (.001, .09)], 40, (0, -.15, -.18), (90, 0, 0)); o = ball('ruby', .17, (0, -.23, -.18)); o.scale = (1, .6, 1)


def empty():
    """Свободный участок: лужайка в камнях, посередине латунная втулка, как на циферблате."""
    box('lawn', (1.7, 1.7, .16), (0, 0, .08), .05)
    import random; random.seed(7)
    for side in range(4):
        for i in range(5):
            t = -.72 + i * .36; x, y = ((t, -.8), (.8, t), (-t, .8), (-.8, -t))[side]; s = random.uniform(.3, .34)
            box('stone', (s, .2, .24) if side % 2 == 0 else (.2, s, .24), (x, y, .12 + random.uniform(-.01, .02)), .05)
    lathe('brass', [(.34, .16), (.36, .2), (.33, .27), (.24, .28), (.22, .24), (.13, .24), (.12, .3), (.001, .31)], 48)


def cottage(x, roof, k=1.55):
    """Маленький толстый дом с большой крышей: его видно и в двадцать точек."""
    w, d, hh = .6 * k, .5 * k, .42 * k
    return group([box('wall', (w, d, hh), (0, 0, hh / 2), .03), box('door', (w * .3, .06, hh * .62), (0, -d / 2 - .01, hh * .33), .015),
                  prism(roof, [(-w * .68, 0), (w * .68, 0), (0, .46 * k)], d * 1.24, (0, 0, hh - .02), .04)], (x, 0, .1))


def opposite():
    """Напротив: два дома по краям циферблата, а стрелка идёт от одного к другому через середину."""
    lathe('brass', [(1.72, 0), (1.76, .07), (1.7, .14), (1.5, .14), (1.48, .06)], 96); lathe('lawn', [(1.5, .02), (1.5, .1), (.001, .1)], 96)
    cottage(-1.2, 'navy'); cottage(1.2, 'lit')
    prism('gold', [(-.5, -.1), (.06, -.1), (.06, -.3), (.56, 0), (.06, .3), (.06, .1), (-.5, .1)], .2, (0, -.1, .52), .04)


# ── съёмка ──
def lamp(kind, at, power, tone, size=1., aim=(0, 0, 0)):
    d = bpy.data.lights.new('lamp', kind); d.energy = power; d.color = rgb(tone)[:3]
    if kind == 'AREA': d.size = size
    o = bpy.data.objects.new('lamp', d); bpy.context.collection.objects.link(o); o.location = at
    o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    return o


def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
    # Металл не зеркальный до конца: у рисованных значков всегда виден свой цвет, даже в тени.
    mat('brass', '#e6b45a', .66, .3, grain=.2, bump=.1, scale=5); mat('gold', '#ffc848', .62, .26, grain=.1, bump=.05, scale=6)
    mat('wood', '#86351f', 0, .36, coat=.5, grain=.34, bump=.14, scale=9); mat('velvet', '#a01638', 0, .95, grain=.16, scale=30)
    mat('dark', '#1c0f0a', 0, .7); mat('wall', '#f0dfba', 0, .7, grain=.08, scale=6); mat('navy', '#2c4694', 0, .5, grain=.18, scale=9); mat('lit', '#d8452c', 0, .5, grain=.18, scale=9); mat('door', '#7a3b1c', 0, .6); mat('ink', '#6b3503', .3, .5); mat('ruby', '#d0123f', 0, .08, coat=1, glow=.25)
    mat('lawn', '#6f9a3f', 0, .95, grain=.35, bump=.6, scale=16); mat('stone', '#c3b79c', 0, .85, grain=.2, bump=.3, scale=8)
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = SAMPLES; s.cycles.use_denoising = True; s.cycles.max_bounces = 6
    s.render.resolution_x = s.render.resolution_y = SIDE; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'; s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; nt = w.node_tree
    # Металл живёт отражениями: сверху тёплый потолок мастерской, снизу темнота.
    co, sep, ramp = nt.nodes.new('ShaderNodeTexCoord'), nt.nodes.new('ShaderNodeSeparateXYZ'), nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(co.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], nt.nodes['Background'].inputs['Color'])
    e = ramp.color_ramp.elements; e[0].position, e[0].color = .22, rgb('#2a1c22'); e[1].position, e[1].color = .74, rgb('#fff0d2')
    m = ramp.color_ramp.elements.new(.5); m.color = rgb('#b48a5e')
    lamp('AREA', (-3.4, -4.2, 5.2), 420, '#ffe6bd', 2.2); lamp('AREA', (4.2, -2.6, 1.6), 90, '#9db4ff', 2.5); lamp('AREA', (.6, 3.6, 4.4), 160, '#ffd08a', 1.6); lamp('AREA', (-1.2, -6.5, 1.8), 210, '#fff1d8', 3.5)


def snap(name, turn, up, zoom, aim):
    """turn и up это направление взгляда в градусах, zoom это размах кадра в единицах."""
    a, b = math.radians(turn), math.radians(up); d = Vector((math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), math.sin(b)))
    c = bpy.data.cameras.new('cam'); c.type = 'PERSP'; c.lens = 90; o = bpy.data.objects.new('cam', c); bpy.context.collection.objects.link(o)
    o.location = Vector(aim) + d * zoom * 90 / 36; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    s = bpy.context.scene; s.camera = o; s.render.filepath = os.path.join(OUT, name + '.png'); bpy.ops.render.render(write_still=True)


ICONS = {
    # Сундуки сняты одной камерой: в игре крышка открывается, а сам сундук стоит на месте.
    'chest': (lambda: chest(False), (-24, 25, 2.6, (0, .1, .72))), 'chest-open': (lambda: chest(True), (-24, 25, 2.6, (0, .1, .72))),
    'passed': (passed, (-14, 8, 2.4, (0, 0, 0))), 'crown': (crown, (-10, 16, 2.4, (0, 0, .6))), 'link': (link, (0, 10, 2.5, (0, 0, 0))),
    'launch': (launch, (-22, 10, 2.5, (0, 0, 0))), 'tool-refresh': (renew, (-12, 8, 2.5, (0, 0, 0))), 'tool-undo': (undo, (-12, 8, 2.5, (-.1, 0, .04))), 'empty': (empty, (-28, 42, 2.6, (0, 0, .1))), 'pointer': (pointer, (-12, 8, 2.6, (0, 0, -.04))), 'opposite': (opposite, (0, 27, 4.1, (0, 0, .4))),
}
os.makedirs(OUT, exist_ok=True)
for name in sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else ICONS:
    build, view = ICONS[name]
    scene(); build(); snap(name, *view); print('значок', name)
