from pathlib import Path
import json, zipfile, hashlib, shutil, os, io
from PIL import Image
import sys
root=Path(sys.argv[1]); col=root/'collection'; art=Path(sys.argv[2]); dist=root/'collection-dist'
old_version='2.0.0'; version='2.1.0'
def dump(d): return json.dumps(d,ensure_ascii=False,indent=2)+'\n'
encs=sorted((col/'encounters').glob('*.json'))
assert len(encs)==43
shas=set(); count=0
for f in encs:
 d=json.loads(f.read_text()); orig=json.loads(f.read_text()); assert d['version'] in (old_version,version)
 code=d['id'].split('-')[1]
 pack=col/'packages'/(d['id']+'.zip')
 temp=pack.with_suffix('.tmp')
 with zipfile.ZipFile(pack) as old:
  cover=old.read(d['image'])
  with Image.open(io.BytesIO(cover)) as im: digest=hashlib.sha256(im.convert('RGB').tobytes()).hexdigest()
  assert digest not in shas; shas.add(digest)
  for i,phase in enumerate(d['phases']):
   p=art/f'ee-{code}-phase-{i}.webp'
   with Image.open(p) as im:
    im.load(); assert im.width>=500 and im.height>=230, (p,im.size)
    digest=hashlib.sha256(im.convert('RGB').tobytes()).hexdigest()
    assert digest not in shas; shas.add(digest)
   phase['image']='assets/'+p.name
   shutil.copyfile(p,col/'artwork'/p.name)
   count+=1
  d['version']=version
  with zipfile.ZipFile(temp,'w',compression=zipfile.ZIP_STORED) as new:
   for i in old.infolist():
    if i.filename!='encounter.json' and i.filename not in [p['image'] for p in d['phases']]: new.writestr(i,old.read(i.filename))
   new.writestr('encounter.json',dump(d))
   for p in d['phases']:new.write(art/Path(p['image']).name,p['image'])
 with zipfile.ZipFile(temp) as z:
  assert z.testzip() is None
  assert json.loads(z.read('encounter.json'))==d
  assert all(p['image'] in z.namelist() for p in d['phases'])
 temp.replace(pack)
 f.write_text(dump(d))
 for p,q in zip(d['phases'],orig['phases']):p.pop('image',None);q.pop('image',None)
 d.pop('version');orig.pop('version');assert d==orig
assert count==175 and len(shas)==218
idx=col/'index.json'; d=json.loads(idx.read_text()); assert len(d)==43
for e in d:e['version']=version
idx.write_text(dump(d))
guide=col/'README.md'; s=guide.read_text().replace('Edition 2.0.0','Edition 2.1.0').replace('1.1.15','1.1.20').replace('Collection / Edition 2','Collection / Edition 2.1')
s=s.replace('## Install or update the collection','## What changed in Edition 2.1.0\n\n- All 43 covers are retained and each of the 175 narrative phases now has its own original, scene-specific illustration. The 218 cover and phase assets are distinct.\n- The art-only update preserves encounter IDs, phase IDs, mechanics, narration, rewards, actors and journals. The workbook records the new artwork paths.\n- In Active Encounter, expand Encounter Artwork to see the cover, or Current Phase → Phase Artwork for the current scene. Use only the relevant artwork when narrating.\n- Package integrity, artwork decoding and uniqueness, schema, import parser and workbook reconstruction are checked; live Foundry import verification is not performed.\n\n## Install or update the collection')
guide.write_text(s)
print('Updated',len(encs),'encounters;',count,'phase artworks; 218 unique art assets.')
