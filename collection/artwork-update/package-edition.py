from pathlib import Path
import zipfile, hashlib, shutil, sys
root=Path(sys.argv[1]);col=root/'collection';dist=root/'collection-dist';dist.mkdir(exist_ok=True)
with zipfile.ZipFile(dist/'Symbaroum-Encounter-Collection.zip','w',zipfile.ZIP_DEFLATED) as z:
 for n in ('encounters','packages','artwork','index.json','Symbaroum-Encounter-Collection.xlsx','README.md'):
  p=col/n
  for f in [p] if p.is_file() else sorted(p.rglob('*')):
   if f.is_file():z.write(f,f.relative_to(col))
for f in (col/'packages').glob('*.zip'):shutil.copyfile(f,dist/f.name)
shutil.copyfile(col/'Symbaroum-Encounter-Collection.xlsx',dist/'Symbaroum-Encounter-Collection.xlsx')
shutil.copyfile(col/'README.md',dist/'Collection-Guide.md')
for f in dist.glob('*.zip'):
 with zipfile.ZipFile(f) as z: assert not z.testzip(),f
(dist/'SHA256SUMS.txt').write_text(''.join(hashlib.file_digest(f.open('rb'),'sha256').hexdigest()+'  '+f.name+'\n' for f in sorted(dist.iterdir()) if f.is_file() and f.name!='SHA256SUMS.txt'))
print('Packaged',len(list(dist.iterdir())),'release assets.')
