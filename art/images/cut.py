#!/usr/bin/env python3
"""Готовит картинки codex к игре: чистит край, режет листы 4x4 на иконки, сохраняет webp в public/ui.

  python3 art/images/cut.py            всё новое
  python3 art/images/cut.py sheet-goods tray
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'public/ui'

SHEETS = {
    'sheet-goods': 'grain flour bread pie fish apple honey watch coin chime coil growth ruby basket basket-full lock',
    'sheet-kinds': 'kind-garden kind-workshop kind-shop kind-bell kind-device kind-house guild-bakers guild-ringers guild-clockmakers guild-gardeners level-1 level-2 level-3 forbid wait flag',
    'sheet-gears-1': 'gear-butterfly gear-fork gear-loupe gear-scales gear-oil gear-ladle gear-broom gear-rattle gear-trowel gear-lattice gear-vane gear-rooster gear-clapper gear-can gear-plane gear-ratchet',
    'sheet-gears-2': 'gear-moneybox gear-knocker gear-gong gear-cam gear-mirror gear-compass gear-mug gear-bottom gear-twin gear-flywheel gear-crown gear-cookbook gear-fuse gear-chisel reward-gear gear-broken',
    'sheet-signs': 'sign-double sign-golden sign-rusty sign-booming sign-lavish sign-winding sign-desert sign-blooming sign-mirrored sign-lucky reward-blueprint reward-sign reward-spring reward-master reward-goldGear reward-tooth',
    'sheet-hours': 'hour-cuckoo hour-lagging hour-fog hour-gust hour-hush hour-leaky hour-tight hour-short step-1 step-2 step-3 step-4 step-5 moon-full moon-half moon-new',
    'sheet-tools': 'tool-hammer tool-refresh tool-undo tool-speed tool-book tool-pause tool-drawer tag seat medallion pocket done tool-pay close tool-settings lantern',
    'sheet-wave2': 'guild-lunatics guild-smugglers dream gear-moonstone gear-penny gear-ledger gear-sunbeam gear-emptypocket gear-lockpick gear-draft gear-bobbin gear-temper gear-dynamo hour-ice hour-miser hour-patrol',
    'sheet-wave3': 'herb elixir gold guild-alchemists guild-ghosts sign-magnet sign-trade sign-busy sign-solid sign-tailwind sign-hungry gear-maul gear-thirdeye gear-seal gear-awning gear-bellows',
}
# Одиночные предметы и ширина в игре. Полные сцены (без прозрачности) сохраняем как есть.
SINGLE = {'card-watch': 512, 'card-watch-copper': 512, 'card-watch-silver': 512, 'counter': 760, 'moon': 560, 'spring': 512, 'key': 512, 'key-plate': 512,
          'tray': 1600, 'stand': 1200, 'tip': 640, 'button': 640, 'door': 720, 'logo': 1100, 'book': 1700}
# Рама с бархатом для экранов: середина витрины, режется в CSS на девять частей.
# Кнопка вышла темнее образца, надпись на ней не читалась.
BRIGHTER = {'button': 1.42}
CROPS = {'panel': ('stand', (24, 200, 1424, 930), 840)}
SCENES = {'table': 1920, 'heart': 1920, 'win': 1920, 'lose': 1920}


def grow(mask, n):
    """Расширяет белое на n пикселей; отрицательное n сужает."""
    im = Image.fromarray((mask * 255).astype('uint8'))
    for _ in range(abs(n)):
        im = im.filter(ImageFilter.MaxFilter(3) if n > 0 else ImageFilter.MinFilter(3))
    return np.asarray(im) > 127


def parts(mask, scale=4):
    """Связные куски маски: номера на уменьшенной картинке."""
    h, w = mask.shape
    small = mask[: h // scale * scale, : w // scale * scale].reshape(h // scale, scale, w // scale, scale).max(axis=(1, 3))
    lab, n = np.zeros(small.shape, int), 0
    for y0, x0 in zip(*np.nonzero(small)):
        if lab[y0, x0]:
            continue
        n += 1
        lab[y0, x0] = n
        todo = [(y0, x0)]
        while todo:
            y, x = todo.pop()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                a, b = y + dy, x + dx
                if 0 <= a < lab.shape[0] and 0 <= b < lab.shape[1] and small[a, b] and not lab[a, b]:
                    lab[a, b] = n
                    todo.append((a, b))
    full = np.kron(lab, np.ones((scale, scale), int))
    return np.pad(full, ((0, h - full.shape[0]), (0, w - full.shape[1]))), n


def around(x):
    """Сумма по квадрату 3x3 вокруг каждого пикселя."""
    p = np.pad(x, ((1, 1), (1, 1)) + ((0, 0),) * (x.ndim - 2))
    c = p[:-2] + p[1:-1] + p[2:]
    return c[:, :-2] + c[:, 1:-1] + c[:, 2:]


def checker(a):
    """Иногда вместо прозрачности приходит нарисованная клетка: светлая и совсем серая. Делаем её прозрачной."""
    rgb = a[..., :3]
    grey = (rgb.max(-1) - rgb.min(-1) < 11) & (rgb.min(-1) > 212)
    lab, n = parts(grow(grey, -1), 2)
    count = np.bincount(lab.ravel(), minlength=n + 1)
    big = np.nonzero(count > 250)[0]
    return np.where(grow(np.isin(lab, big[big > 0]) & grey, 2) & (rgb.min(-1) > 190), 0, 255)


def clean(im):
    """Codex оставляет по краю цветную кайму и мусор на фоне. Срезаем край и тянем в него цвет изнутри."""
    a = np.asarray(im.convert('RGBA')).astype('float32')
    if a[..., 3].min() > 250:
        a[..., 3] = checker(a)
    alpha = a[..., 3]
    solid = alpha > 150
    lab, n = parts(solid)
    count = np.bincount(lab.ravel(), minlength=n + 1)
    small = np.nonzero(count < 500)[0]
    solid &= ~np.isin(lab, small[small > 0])
    keep, inner = grow(solid, -2), grow(solid, -5)
    rgb = np.where(inner[..., None], a[..., :3], 0)
    filled = inner.copy()
    for _ in range(8):
        w, near = around(filled.astype('float32')), around(rgb)
        new = (w > 0) & ~filled
        rgb[new] = near[new] / w[new][:, None]
        filled |= new
    # Тонкие детали, которые целиком попали в край, оставляем со своим цветом.
    rgb = np.where(filled[..., None], rgb, a[..., :3])
    soft = np.asarray(Image.fromarray((keep * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.9)))
    glass = np.where(inner, alpha, 255)
    return Image.fromarray(np.dstack([rgb.clip(0, 255), np.minimum(soft, glass)]).astype('uint8'), 'RGBA')


def fit(im, side, pad=0.02):
    """В квадрат side с одинаковыми полями."""
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
    k = side * (1 - 2 * pad) / max(im.size)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (side, side))
    out.paste(im, ((side - im.width) // 2, (side - im.height) // 2))
    return out


def sheet(name, names, side=128):
    im = clean(Image.open(source(name)))
    a = np.asarray(im)
    lab, n = parts(a[..., 3] > 100)
    h, w = lab.shape
    cell = {}
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i)
        if len(ys) < 400:
            continue
        # Кусок относится к той клетке, где лежит его середина.
        c = min(3, int((ys.min() + ys.max()) / 2 / h * 4)) * 4 + min(3, int((xs.min() + xs.max()) / 2 / w * 4))
        cell.setdefault(c, []).append(i)
    lost = [names[i] for i in range(16) if i not in cell]
    if lost:
        print(f'{name}: пустые клетки {lost}')
    (OUT / 'icons').mkdir(parents=True, exist_ok=True)
    for c, ids in cell.items():
        b = a.copy()
        b[..., 3] = np.where(np.isin(lab, ids), b[..., 3], 0)
        fit(Image.fromarray(b, 'RGBA'), side).save(OUT / 'icons' / f'{names[c]}.webp', quality=88, method=4)


def source(name):
    """Свежий png от codex или его лёгкая копия, которая лежит в репозитории."""
    png = HERE / f'{name}.png'
    return png if png.exists() else HERE / f'{name}.webp'


def stale(name, out):
    """Есть исходник, и он новее результата."""
    src = source(name)
    return src.exists() and (not out.exists() or out.stat().st_mtime < src.stat().st_mtime)


def pack(name):
    """Исходник хранится в webp высокого качества: в восемь раз легче png, для повторной нарезки его хватает."""
    png, out = HERE / f'{name}.png', HERE / f'{name}.webp'
    if png.exists() and not (out.exists() and out.stat().st_mtime >= png.stat().st_mtime):
        Image.open(png).save(out, quality=95, method=2)


def retouch(names):
    """Эти картинки читались не так, как задумано, и правятся без новой генерации."""
    icons = OUT / 'icons'
    load = lambda n: Image.open(icons / f'{n}.webp').convert('RGBA')
    if 'guild-lunatics' in names:
        # Месяц со звездой похож на чужой символ: звезду закрываем эмалью, остаётся один месяц.
        im = load('guild-lunatics')
        a = np.asarray(im).astype(float)
        yy, xx = np.mgrid[0:128, 0:128]
        spot = np.hypot(xx - 87, yy - 58)
        round_ = np.hypot(xx - 64, yy - 64) < 47
        around_ = (spot > 23) & (spot < 28) & round_ & (a[..., 2] > a[..., 0] + 12)
        cover = np.clip((24 - spot) / 4, 0, 1)[..., None] * round_[..., None]
        a[..., :3] = a[..., :3] * (1 - cover) + a[around_][:, :3].mean(0) * cover
        Image.fromarray(a.astype('uint8'), 'RGBA').save(icons / 'guild-lunatics.webp', quality=88, method=4)
    if 'reward-master' in names:
        # Звезда с молотом похожа на советский орден: вместо неё щит мастера и молоток.
        out = load('level-3')
        hammer = load('tool-hammer').resize((92, 92), Image.LANCZOS)
        shade = Image.new('RGBA', (92, 92), (20, 10, 5, 0))
        shade.putalpha(hammer.getchannel('A').point(lambda v: v // 2))
        out.alpha_composite(shade.filter(ImageFilter.GaussianBlur(2)), (34, 38))
        out.alpha_composite(hammer, (32, 34))
        out.save(icons / 'reward-master.webp', quality=88, method=4)
    if 'gear-seal' in names:
        # На сургуче вышла красная пятиконечная звезда: заливаем её воском и ставим оттиск шестерни.
        a = np.asarray(load('gear-seal')).astype(float)
        yy, xx = np.mgrid[0:128, 0:128]
        r = np.hypot(xx - 64, yy - 50)
        wax = a[(r > 27) & (r < 30)][:, :3].mean(0)
        light = (1.12 - (xx + yy - 114) * 0.004)[..., None]
        cover = np.clip((29 - r) / 3, 0, 1)[..., None]
        a[..., :3] = a[..., :3] * (1 - cover) + wax * light * cover
        out = Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA')
        stamp = load('reward-gear').getchannel('A').resize((44, 44), Image.LANCZOS)
        for shift, colour in ((2, (70, 6, 12)), (-1, (236, 104, 96)), (0, (150, 20, 28))):
            layer = Image.new('RGBA', (44, 44), (*colour, 0))
            layer.putalpha(stamp)
            out.alpha_composite(layer, (42 + shift, 28 + shift))
        out.save(icons / 'gear-seal.webp', quality=88, method=4)


def main():
    want = sys.argv[1:]
    for name, names in SHEETS.items():
        if name in want or (not want and stale(name, OUT / 'icons' / f'{names.split()[-1]}.webp')):
            sheet(name, names.split())
            retouch(names.split())
            print('лист', name)
    for name, width in {**SINGLE, **SCENES}.items():
        if not (name in want or (not want and stale(name, OUT / f'{name}.webp'))):
            continue
        im = Image.open(source(name))
        if name in SINGLE:
            im = clean(im)
            im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox())
        else:
            im = im.convert('RGB')
        if name in BRIGHTER:
            a = im.getchannel('A')
            im = ImageEnhance.Color(ImageEnhance.Brightness(im.convert('RGB')).enhance(BRIGHTER[name])).enhance(0.72).convert('RGBA')
            im.putalpha(a)
        if im.width > width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        im.save(OUT / f'{name}.webp', quality=86, method=4)
        print('предмет', name, im.size)
    for name, (src, box, width) in CROPS.items():
        out = OUT / f'{name}.webp'
        if name in want or (not want and stale(src, out)):
            im = Image.open(source(src)).convert('RGB').crop(box)
            im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(out, quality=86, method=4)
            print('рама', name)
    for name in [*SHEETS, *SINGLE, *SCENES]:
        pack(name)


main()
