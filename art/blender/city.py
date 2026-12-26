"""Собирает все модели: blender -b --factory-startup -P art/blender/city.py
WHOLE=папка кладёт туда здания целиком, вместе с подвижными частями: так их снимает витрина.
ONLY=bakers вместе с WHOLE собирает одну гильдию в свой файл, поэтому гильдии можно собирать одновременно."""
import importlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kit as K
import common as C
from slim import slim

only = os.environ.get('ONLY'); out = os.environ.get('WHOLE') or 'public/models'
K.start(C.PALETTE, metal=(.5, .36))
for name in [only] if only else ('common_guild', 'bakers', 'ringers', 'clockmakers', 'gardeners', 'props'):
    if os.path.exists(f'{HERE}/{name}.py'): K.random.seed(name); importlib.import_module(name)

over = [f'{o.name}: {K.triangles(o)}' for o in K.MODELS if K.triangles(o) > (4000 if o.name.startswith('tower-') else 1500)]
files = {only: None} if only else {'city': [o.name for o in K.MODELS if o.name not in C.PROPS], 'props': C.PROPS}
for file, names in files.items(): K.export(f'{out}/{file}.glb', names); slim(f'{out}/{file}.glb')
if not only:
    if not C.WHOLE: json.dump(C.PARTS, open(f'{out}/parts.json', 'w'), indent=1)
print('ВЫШЕ БЮДЖЕТА:', over or 'нет')
