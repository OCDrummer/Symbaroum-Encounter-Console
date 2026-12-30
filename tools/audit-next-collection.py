"""Check item appraisals and contextual rewards for every shipped encounter."""
import json,re
from pathlib import Path
items=0
for p in sorted(Path('collection/encounters').glob('*.json')):
 d=json.loads(p.read_text())
 for x in d.get('items',[]):
  items+=1;sys=x['data']['system'];desc=sys.get('description','')
  assert x['name'] and x['data']['type'] and desc,(p,x['id'])
  assert str(sys.get('cost','')).strip() or re.search(r'\[\[|unappraised|priceless|value|GM adjudicat',desc,re.I),(p,x['name'])
  if sys.get('isArtifact'):assert sys.get('power') or sys.get('power1') or any(z in desc.lower() for z in ('power','binding','no binding')),(p,x['name'])
print('Audited',items,'encounter reward templates for description, type, appraisal and power metadata.')
