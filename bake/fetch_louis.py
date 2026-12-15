"""Fetch CC0 source geometry and fit data only. Run from Vesper root."""
from pathlib import Path
from urllib.request import urlretrieve
from concurrent.futures import ThreadPoolExecutor
import gzip
base=Path('.bake/louis')
base.mkdir(parents=True,exist_ok=True)
src='https://raw.githubusercontent.com/makehumancommunity/mpfb2/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/src/mpfb/data/'
files=['3dobjs/base.obj','rigs/standard/rig.mixamo.json','rigs/standard/weights.mixamo.json']
for age in ['young','old']:
    files+=['targets/macrodetails/'+f+'.target.gz' for f in [f'caucasian-male-{age}',f'universal-male-{age}-averagemuscle-averageweight',f'universal-male-{age}-maxmuscle-averageweight']]
files+=['targets/expression/units/caucasian/'+f+'.target.gz' for f in ('eye-left-closure','eye-right-closure','mouth-open','mouth-corner-puller','eyebrows-left-up','eyebrows-right-up')]
def fetch(f):
    p=base/Path(f).name
    if not p.exists():urlretrieve(src+f,p)
    if p.suffix=='.gz':p.with_suffix('').write_bytes(gzip.decompress(p.read_bytes()))
with ThreadPoolExecutor(6) as pool:list(pool.map(fetch,files))
if not (base/'pack.zip').exists():urlretrieve('https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip',base/'pack.zip')

import hashlib
with (base/'pack.zip').open('rb') as source:
    if hashlib.file_digest(source,'sha256').hexdigest()!='b542127a8e25547c7c29c19f2d1d2adb9a664c80396ecd694095dbc8028a0107':
        raise ValueError('MakeHuman system pack differs from the tested pack. Check the source and asset listing.')
