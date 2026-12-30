"""Standalone content edition; use v1.1.15 definitions as base, no application build."""
import json, re, csv, copy, zipfile, pathlib, shutil, subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
col=root/'collection'
base=col/'encounters'
data={}
for line in (col/'revision/adventures.txt').read_text().splitlines():
 if not line:continue
 if line.startswith('@'):
  n,duration=line[1:].split('|'); data[n]={'duration':duration,'A':[],'P':[]}; continue
 k,v=line.split(' ',1)
 if k in ('A','P'):
  parts=v.split('|')
  if k=='A' and len(parts)==2:
   aid,body=parts; cut=body.find('“'); parts=[aid,body[:cut].strip() if cut>0 else body,body[cut:] if cut>0 else body]
  data[n][k].append(parts)
 else:data[n][k]=v.split('|') if k in ('O','T') else v
assert len(data)==43
# Supporting actors are reusable native role sheets. Each is distinct, with context-specific gear and objectives.
support={
'004':[('alia','Alia','Widowed farmer','Plain wool dress, work-worn hands','Recover family field and winter food','Offers original tithe receipt; refuses to accuse someone without proof','Field receipt','Records the original boundary and tithe payments.')],
'005':[('lerna','Lerna','Courier apprentice','Mud-stained cloak and medicine satchel','Deliver fever medicine and survive the ambush','Leaves scratched trail clues; retreats rather than fights','Medicine satchel','Two patients await the wrapped medicine; not automatic loot.')],
'006':[('borrek','Borrek','Dwarf miner','Wet work clothes, bruised hands','Reach safety before shaft floods','Signals three knocks; accepts rope and instruction','Signal hammer','Used to signal Drimak across the shaft.')],
'009':[('leria','Leria','Ambrian artisan and pilgrim','Travel cloak and dusty sleeves','Get both companions out alive','Supports Edar and reports where the inner latch lies','Travel cord','Ordinary short cord for bundling supplies.'),('edar','Edar','Elderly pilgrim','Worn cloak and pilgrim staff','Escape the refuge and recover','Can be carried when faint; knows one prayer from the shrine','Pilgrim satchel','Water and ordinary devotional tokens.')],
'017':[('estario','Estario','Archive clerk','Ink-stained cuffs and plain vest','Protect employment while preserving truth','Offers key and witness statement when protected','Cabinet key','Opens the catalogue cabinet with permission.')],
'018':[('passenger','Neralo','Traveling toolmaker','Coarse wool shirt and patched cap','Save livelihood tools without endangering others','Will abandon chest if shown danger to fellow passengers','Tool chest','Heavy mundane chest of tools; cargo, not reward.')],
'021':[('woodcutter','Arvilo','Feverish woodcutter','Pale face, rough blanket','Survive fever and see family','Accepts assigned care and cannot fight','Family token','A simple carved token, not loot.'),('teamster','Selina','Refugee teamster','Travel cloak and fever-flushed face','Recover and continue journey','Asks for water and accepts treatment','Road papers','Identify the teamster; not valuable.')],
'022':[('valero','Valero','Ambrian forester','Weathered hat and tally board','Account for disputed wood and secure future agreement','Accepts compensation and corroboration of old permission','Wood tally','Lists two marked trees and employer claim.')],
'023':[('pilgrim','Irenia','Visiting pilgrim','Waterproof cloak and old prayer cord','Preserve family memorial without risking lives','Remembers where the dry pier leads','Prayer cloth','Mundane memorial cloth.')],
'028':[('clerk','Estario','Warehouse clerk','Plain vest, yellow-stained cuff','Return goods and face proportionate restitution','Confesses when confronted privately with proof','Warehouse receipt','Links the diverted shipment to storage.')],
'029':[('sarela','Sarela','Forest gatherer','Woven basket, dusty cloak','Escape the spore grove','Whistles from sheltered hollow, warns against powder','Foraging basket','Contaminated if left in cloud; not a reward.')],
'031':[('ralia','Ralia','Widow','Black travel shawl','Honor Elano near their home','Accepts a memorial in both places','Marriage token','Personal memory, not a reward.'),('edaro','Edaro','Sibling of Elano','Dark cloak with worn clasp','Honor family burial tradition','Accepts documented wishes and a separate memorial','Family letter','Ordinary letter describing earlier burial traditions.')],
'036':[('jevalo','Jevalo','Caravan merchant','Heavy cloak, ledger pouch','Avoid ruinous loss of loaded cargo','Offers labor and accepts safe delayed cargo transfer','Cargo ledger','List of crates and owners.')],
'038':[('riala','Riala','Exhausted traveler','Root-tangled travel coat','Leave the corrupted tree alive','Wakes when called, assists escape when able','Travel blanket','Caught in root arch; not a treasure.')],
'041':[('winter-traveler','Larion','Snowbound traveler','Iced cloak and empty pack straps','Shelter injured companion','Helps repair shutter and gather protected wood','Dry inner wrapping','Usable kindling only after removing wet outer layer.')],
'043':[('salvager','Marilo','Stranded salvage seeker','Soaked trousers and heavy pack','Return to shore','Throws pack aside when asked, holds stone','Salvage pack','Ordinary recovered goods; keep with owner.')]}
attrs=['accurate','cunning','discreet','persuasive','quick','resolute','strong','vigilant']
def supp(d,row):
 aid,name,role,appearance,goal,tactics,gear,desc=row
 race='Dwarf' if 'Dwarf' in role else 'Human (Ambrian)'
 vals=[9,11,10,10,10,11,10,11]
 icon='icons/svg/mystery-man.svg'
 code=d['code']+'-ACTORS-'+aid.upper()
 items=[{'name':gear,'type':'equipment','img':'icons/svg/item-bag.svg','system':{'description':desc,'number':1,'state':'other','isArtifact':False,'reference':'Original homebrew encounter equipment.'},'flags':{'symbaroum-encounter-console':{'code':code+'-ITEM-01'}}}]
 return {'id':aid,'code':code,'name':name,'description':role+' — non-hostile','disposition':'Non-hostile','text':goal+'. '+tactics+'.','phases':[p['id'] for p in d['phases'][:-1]],'abilities':[],'data':{'name':name,'type':'monster','img':icon,'prototypeToken':{'name':name,'texture':{'src':icon},'actorLink':False},'system':{'attributes':{a:{'value':v,'total':v,'temporaryMod':0} for a,v in zip(attrs,vals)},'health':{'toughness':{'max':10,'value':10,'threshold':5},'corruption':{'max':11,'temporary':0,'permanent':0,'threshold':6}},'defense':{'attribute':'quick'},'bio':{'race':race,'occupation':role,'age':'Adult','appearance':appearance,'background':goal,'personalGoal':goal,'tactics':tactics,'manner':'Non-hostile','resistance':'Ordinary','shadow':'Natural, earthy tones'}},'items':items}}
vals={(v['encounter_id'],v['item_id']):v['true_value'] for v in csv.DictReader((col/'Item_Identity_Associations.csv').open())}
def code(d,k,i):return d['code']+'-'+k.upper()+'-'+i.upper()
def write(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def replace_refs(x,map):
 if 'phases' in x:x['phases']=list(dict.fromkeys(map.get(p,p) for p in x['phases']))
 if x.get('trigger',{}).get('kind')=='phase':x['trigger']['phase']=map.get(x['trigger']['phase'],x['trigger']['phase'])
for f in sorted(base.glob('*.json')):
 d=json.loads(subprocess.check_output(['git','show','5a234b05be6531fc788419c3c69ac837dfa2864b:'+str(f.relative_to(root))],cwd=root));n=d['id'][3:6];a=data[n]; old=copy.deepcopy(d)
 d['version']='2.0.0';d['duration']=a['duration'];d['party']='3–5 PCs (see Scaling)'
 d['background']=a['B']+'\n\nCAST AND ROLEPLAY\n'+'\n'.join(next(x['name'] for x in d['actors'] if x['id']==aid)+': '+bio+' '+dialogue for aid,bio,dialogue in a['A'])
 d['preparation']='Review GM Background, read the phase guidance and mark named supporting characters. Use theater of the mind or your own compatible map. Keep private clues and actor motivations GM-only. Read narration only when the described situation is true; adapt to player actions. All new adventure-specific mechanics are original homebrew for Symbaroum 1e.'
 d['scaling']=a['S']
 d['synopsis']=old['synopsis']
 d['phases']=[]
 for i,(pid,title,narr,guidance) in enumerate(a['P']):
  # Strictly separate narration from hidden guidance.
  phase={'id':pid,'code':code(d,'phases',pid),'name':title,'summary':title,'narration':narr,'guidance':guidance}
  if i==0:phase['image']=d['image']
  if i==len(a['P'])-1:phase['guidance']+=' Reward and provenance: '+a['R']+' Use only the listed reward(s) once per earned outcome; see item powers and value. If the scene differs, describe the actual outcome instead of reading success text.'
  d['phases'].append(phase)
 pids=[p['id'] for p in d['phases']]
 # Preserve historic identifiers where possible; remap the one former Decision phase renamed Hearing; added phases retain new identities.
 mapping={p['id']:(p['id'] if p['id'] in pids else pids[min(i,len(pids)-1)]) for i,p in enumerate(old['phases'])}
 for group in ('actors','items','tables','events','objectives','counters','journals','scenes'):
  for x in d[group]:replace_refs(x,mapping)
 for aid,bio,dialogue in a['A']:
  actor=next(x for x in d['actors'] if x['id']==aid)
  ss=actor['data']['system']['bio'];ss['background']=bio;ss['personalGoal']=dialogue;ss['tactics']=dialogue;actor['text']=bio+' '+dialogue
  for item in actor['data']['items']:
   sys=item['system'];typ=item['type']
   # keep native rule metadata; tailor the usage descriptions rather than invent rules
   if typ in ('ability','trait','mysticalPower','ritual') or typ in ('weapon','armor'):
    sys['description']=sys.get('description','')+'\nEncounter use: '+dialogue
   elif typ=='equipment' and not item['name'].startswith('Currency'):
    if 'Mundane working equipment belonging' in sys.get('description','') or 'Ordinary clothing' in sys.get('description',''):
     sys['description']=item['name']+'. '+bio
  if n=='009':
   actor['data']['items']=[x for x in actor['data']['items'] if not x['name'].startswith('Sixth Sense')]
   actor['abilities']=[x for x in actor['abilities'] if not x.startswith('Sixth Sense')]
   ss['tactics']=ss['tactics'].replace('Sixth Sense is not magical sight and is only used with compatible gear; do not use it to diagnose the lock.','His practiced navigation is narrative expertise, not magical sight.')
 for row in support.get(n,[]):d['actors'].append(supp(d,row))
 if support.get(n):d['background']+='\n\nSUPPORTING CAST\n'+'\n'.join(row[1]+' — '+row[2]+'. '+row[4]+'. '+row[5]+'.' for row in support[n])
 if n=='009':d['background']=d['background'].replace('Sixth Sense is not magical sight and is only used with compatible gear; do not use it to diagnose the lock.','His practiced navigation is narrative expertise, not magical sight.')
 # Context-aware objectives and pressure events. Preserve existing phases and objective codes for the three complex samples.
 if int(n)>3:
  phase=pids[1]
  clue=a['P'][1][3].split(';')[0].split('. ')[0]
  d['objectives']=[{'id':'clue','code':code(d,'objectives','clue'),'label':'Establish the concrete evidence described in '+d['phases'][1]['name']+'. '+clue+'.','phases':[phase]},
   {'id':'safe','code':code(d,'objectives','safe'),'label':'Carry out a chosen resolution or safe retreat at '+d['phases'][2]['name']+'.','phases':[pids[2]]},
   {'id':'record','code':code(d,'objectives','record'),'label':'Record actual outcome, earned reward and remaining consequences.','phases':[pids[-1]]}]
  pressure=d['counters'][0]
  text=a['P'][2][3]; match=re.search(r'At '+re.escape(pressure['label'])+r' 3[^.]*\.',text,re.I)
  if not match: match=re.search(r'(?:At|When) [^.]*? 3[^.]*\.',text,re.I)
  if n=='009':match=re.search(r'At Air 3[^.]*\.',text)
  consequence=match.group(0) if match else text
  d['events']=[{'id':'pressure-peaks','code':code(d,'events','pressure-peaks'),'title':pressure['label']+' Peaks','text':consequence+' GM adjudicates once; do not apply it twice if resolved in phase guidance.','trigger':{'kind':'counter','id':pressure['id'],'value':pressure['max']}},
    {'id':'evidence','code':code(d,'events','evidence'),'title':'Evidence Secured','text':'Use the established clue, explain the available options without revealing unearned secrets; let players decide.','trigger':{'kind':'objectives','ids':['clue']},'phases':[pids[1]]}]
 else:
  if n=='002':
   for e in d['events']:
    if e['id']=='guardian':e['trigger']['value']=2;e['text']='Palehart approaches from an intact node; apply the phase guidance without a forced fight.'
    if e['id']=='husks':e['text']='Husks converge at Activity 4. Do not duplicate enemies already present.'
  if n=='001':
   d['events'][0]['text']='Creditor appears if stone threatened or captives approached; use Cross phase. The revenant cannot pursue beyond the banks.'
 # Keep optional local find tables and replace repetitive generic table contents.
 special=[t for t in d['tables'] if t.get('findCategory')]
 tid=next((t['id'] for t in d['tables'] if not t.get('findCategory')),'detail')
 d['tables']=[{'id':tid,'code':code(d,'tables',tid),'name':d['title']+' — Developments','description':'Optional developments that change the situation without gating required clues.','rollWhen':'When PCs investigate or need a new opening; choose any result consistent with the current situation.','frequency':'Once per encounter, or choose a suitable unused result.','entries':a['T'],'phases':[pids[1]]}]+special
 # Reward appraisals are synchronized with association catalog; preserve identity names/powers.
 for i,item in enumerate(d['items']):
  sys=item['data']['system'];formula=vals.get((d['id'],item['id']))
  if i==0:
   # Remove the old generic provenance and inconsistent fixed-price expectations.
   physical=old['items'][0]['description'].split('Estimated value (thaler')[0].strip()
   physical=re.sub(r'\s+\d+ thaler\b','',physical)
   item['description']=physical+' '+a['R']
   powers=' '.join(p['name']+': '+p['description'] for p in sys.get('power',{}).values())
   item['text']=item['description']+' '+powers
   sys['description']=item['description']
  if formula:
   sys['description']=re.sub(r'<p><strong>Estimated Value \(thaler\):</strong>.*?</p>','',sys['description'])
   sys['description']+=f'<p><strong>Estimated Value (thaler):</strong> [[/roll {formula}]] [[{formula}]]</p>'
   sys['cost']=''
   item['text']+=f' Estimated value (thaler): {formula}.'
  elif not str(sys.get('cost','')).strip():sys['cost']='0'
 d['resolutions']=['Success: '+a['O'][0],'Partial success: '+a['O'][1],'Failure or retreat: '+a['O'][2],'Reward: '+a['R'],'Corruption: Apply only the explicitly listed original encounter effects and normal Symbaroum 1e rules; do not duplicate events or assume ordinary hazards are corrupting.']
 for j in d['journals']:j['description']='Complete GM background, cast, phase narration, choices, outcomes, rewards and scaling.';j['text']=d['background']
 d['sources']=['Original AI-assisted homebrew for Symbaroum 1e; no official adventure, stat block or exact page citation claimed. Setting and core rules reference: Free League Publishing, Symbaroum Quick Guide (2019), https://freeleaguepublishing.com/wp-content/uploads/2023/08/Symbaroum-Quick-Guide_2019.pdf. New sites, characters, items, monster variants and scene mechanics are original additions.']
 write(f,d)
# Standalone definitions and packages use one portable path convention.
idx=[]
pack=col/'packages';pack.mkdir(exist_ok=True)
art=col/'artwork'
for f in sorted(base.glob('*.json')):
 d=json.loads(f.read_text());paths={}
 def portable(o):
  if isinstance(o,dict):return {k:portable(v) for k,v in o.items()}
  if isinstance(o,list):return [portable(v) for v in o]
  if isinstance(o,str):
   if o.startswith('modules/symbaroum-encounter-console/assets/') and (root/o.removeprefix('modules/symbaroum-encounter-console/')).is_file():
    name='assets/'+Path(o).name;src=root/o.removeprefix('modules/symbaroum-encounter-console/');paths[name]=src;return name
   if re.fullmatch(r'assets/[\w.-]+\.(webp|png|jpg)',o):
    src=art/Path(o).name
    if not src.exists():src=root/o
    assert src.is_file(),src
    paths[o]=src
  return o
 p=portable(d);write(f,p)
 with zipfile.ZipFile(pack/(d['id']+'.zip'),'w',zipfile.ZIP_STORED) as z:
  z.writestr('encounter.json',json.dumps(p,ensure_ascii=False,indent=2))
  for path,src in paths.items():z.write(src,path)
 idx.append({k:p[k] for k in ('id','code','title','region','habitat','resistance','provenance','type','synopsis','duration','version')})
write(col/'index.json',idx)
print('Compiled',len(idx),'collection definitions and individual ZIPs.')
