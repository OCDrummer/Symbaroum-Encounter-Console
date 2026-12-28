"""Create opaque, non-spoiling aliases for packaged ordinary reward illustrations."""
import json
from pathlib import Path
from shutil import copyfile
rows=json.loads(Path('encounters/identity-associations.json').read_text())['entries']
folder=Path('assets/identity-mundane');folder.mkdir(exist_ok=True)
for i,row in enumerate(rows,1):
    path=Path(row['mundane_art'].removeprefix('modules/symbaroum-encounter-console/'))
    if not path.is_file():path=Path('collection/artwork')/path.name
    assert path.is_file(),path
    dest=folder/f'{i:04d}.webp'
    if path.suffix.lower()!='.webp':raise SystemExit('Expected WebP source: '+str(path))
    if not dest.is_file():copyfile(path,dest)
