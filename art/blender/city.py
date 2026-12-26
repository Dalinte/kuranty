"""Собирает все модели: blender -b --factory-startup -P art/blender/city.py
OUT=папка кладёт результат не в игру, ONLY=lunatics,smugglers собирает только названные файлы. Вместе это быстрая проверка."""
import importlib, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import kit as K
import common as C
from slim import slim

out, only = os.environ.get('OUT') or 'public/models', os.environ.get('ONLY')
if only and out == 'public/models': sys.exit('ONLY без OUT стёр бы из игры остальные модели')
K.start(C.PALETTE, metal=(.5, .36))
for name in only.split(',') if only else ('common_guild', 'bakers', 'ringers', 'clockmakers', 'gardeners', 'lunatics', 'smugglers', 'alchemists', 'ghosts', 'props'):
    K.random.seed(name); importlib.import_module(name)

for file, names in (('city', [o.name for o in K.MODELS if o.name not in C.PROPS]), ('props', C.PROPS)):
    if names: K.export(f'{out}/{file}.glb', names); slim(f'{out}/{file}.glb')
json.dump(C.PARTS, open(f'{out}/parts.json', 'w'), indent=1)
print('ВЫШЕ БЮДЖЕТА:', [f'{o.name}: {K.triangles(o)}' for o in K.MODELS if K.triangles(o) > (4000 if o.name.startswith('tower-') else 1500)] or 'нет')
