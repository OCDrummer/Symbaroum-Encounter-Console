import json, pathlib, re, zipfile, hashlib, shutil
from pathlib import Path
col=Path('collection');dist=Path('collection-dist');dist.mkdir(exist_ok=True);pack=col/'packages';pack.mkdir(exist_ok=True)
def dump(o):return json.dumps(o,ensure_ascii=False,indent=2)
def art(o,files):
 if isinstance(o,dict):
  for v in o.values():art(v,files)
 elif isinstance(o,list):
  for v in o:art(v,files)
 elif isinstance(o,str) and re.fullmatch(r'assets/[\w.-]+\.(webp|png|jpg)',o):
  src=col/'artwork'/Path(o).name
  if not src.exists():src=Path(o)
  assert src.is_file(),src
  files[o]=src
definitions=sorted((col/'encounters').glob('*.json'))
assert len(definitions)==43
for f in definitions:
 d=json.loads(f.read_text());assert d['version']=='2.0.0';files={};art(d,files)
 with zipfile.ZipFile(pack/(d['id']+'.zip'),'w',zipfile.ZIP_STORED) as z:
  z.writestr('encounter.json',dump(d));[z.write(src,path) for path,src in files.items()]
with zipfile.ZipFile(dist/'Symbaroum-Encounter-Collection.zip','w',zipfile.ZIP_DEFLATED) as z:
 for n in ('encounters','packages','artwork','index.json','Symbaroum-Encounter-Collection.xlsx'):
  p=col/n
  for f in [p] if p.is_file() else sorted(p.rglob('*')):
   if f.is_file():z.write(f,f.relative_to(col))
 z.write(col/'revision/README.md','README.md')
for f in pack.glob('*.zip'):shutil.copyfile(f,dist/f.name)
shutil.copyfile(col/'Symbaroum-Encounter-Collection.xlsx',dist/'Symbaroum-Encounter-Collection.xlsx')
shutil.copyfile(col/'revision/README.md',dist/'Collection-Guide.md')
for f in dist.glob('*.zip'):
 with zipfile.ZipFile(f) as z:assert not z.testzip(),f
(dist/'SHA256SUMS.txt').write_text(''.join(hashlib.file_digest(f.open('rb'),'sha256').hexdigest()+'  '+f.name+'\n' for f in sorted(dist.iterdir()) if f.is_file() and f.name!='SHA256SUMS.txt'))
print('Packaged and checked',len(definitions),'individual adventures and cumulative archive.')
