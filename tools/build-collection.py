from pathlib import Path
import json, re, csv, zipfile, copy
from runpy import run_path
revise_actors=run_path(str(Path(__file__).with_name("revise-actors.py")))["revise"]
root=Path(__file__).resolve().parents[1]
collection=root/'collection'; out=collection/'encounters'; out.mkdir(exist_ok=True)
P='modules/symbaroum-encounter-console/'
ref='Original Homebrew — SEEF collection; use GM adjudication, not an official rule citation.'
attrs=['accurate','cunning','discreet','persuasive','quick','resolute','strong','vigilant']
def equip(name,desc,img='icons/svg/item-bag.svg'): return {'name':name,'type':'equipment','img':img,'system':{'description':desc,'reference':ref,'state':'other','number':1}}
def weapon(name,die,fixed):return {'name':name,'type':'weapon','img':'icons/svg/sword.svg','system':{'baseDamage':die,'state':'active','attribute':'accurate','description':f'Homebrew stat block. NPC fixed damage {fixed} before PC armor; player Defense uses opponent Accurate modifier.','reference':ref}}
def armor(name,die,fixed):return {'name':name,'type':'armor','img':'icons/svg/shield.svg','system':{'baseProtection':die,'state':'active','description':f'NPC fixed protection {fixed}. Homebrew encounter value.','reference':ref}}
def ability(name,desc,img,kind='ability',action='Free'):
 return {'name':name,'type':kind,'img':img,'system':{'description':desc,'reference':ref,'novice':{'isActive':True,'description':desc,'action':action},'adept':{'isActive':False,'description':'','action':''},'master':{'isActive':False,'description':'','action':''}}}
def slug(s):return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def codes(d):
 d['code']=d['id'].upper()
 for k in ['phases','objectives','counters','events','actors','items','journals','tables','scenes']:
  for x in d.get(k,[]):x['code']=d['code']+'-'+k.upper()+'-'+x['id'].upper()
  for x in d.get('actors',[]) if k=='actors' else []:
   for j,i in enumerate(x.get('data',{}).get('items',[]),1):i.setdefault('flags',{}).setdefault('symbaroum-encounter-console',{})['code']=x['code']+f'-ITEM-{j:02d}'
 return d
ACTIONS={'Active':'A','Movement':'M','Full Turn':'T','Free':'F','Passive':'P','Reaction':'R','Special':'S','None':'-','Manual':'A'}
def sentence(t):
 return t[:1].upper()+t[1:] if isinstance(t,str) and t else t
valuations={(r['encounter_id'],r['item_id']):r['true_value'] for r in csv.DictReader((collection/'Item_Identity_Associations.csv').open())}
def apply_values(d):
 d['version']='1.4.0'
 for item in d.get('items',[]):
  sys=item['data']['system'];formula=valuations.get((d['id'],item['id']))
  if formula:
   if not re.search(r'Estimated Value \(thaler\)',sys.get('description',''),re.I):sys['description']=sys.get('description','')+f'<p><strong>Estimated Value (thaler):</strong> [[/roll {formula}]] [[{formula}]]</p>'
   sys['cost']=formula
   suffix=f' Estimated value (thaler, original appraisal): {formula}.'
   for k in ('description','text'):
    if 'Estimated value (thaler, original appraisal):' not in item.get(k,''):item[k]=item.get(k,'')+suffix
  elif not sys.get('cost'):
   # A mundane clue with no market price is not a sellable treasure.
   sys['cost']='0'
   if 'No sale value' not in sys.get('description',''):sys['description']=sys.get('description','')+'<p>No sale value; encounter clue.</p>'
 return d
def normalize(d):
 for a in d.get('actors',[]):
  for it in a.get('data',{}).get('items',[]):
   sys=it.get('system',{})
   for lvl in ('novice','adept','master'):
    level=sys.get(lvl)
    if level and level.get('isActive'):
     level['action']=ACTIONS.get(level.get('action'),level.get('action') or '-')
     if level['action']=='-' and 'passive' in level.get('description','').lower():level['action']='P'
     if level['action']=='-':level['action']={'Charge':'A','Rootbound Regeneration':'P','Corrupting Presence':'S','Infectious Claws':'P'}.get(it['name'],'-')
   if 'description' in sys:sys['description']=sentence(sys['description'])
 for it in d.get('items',[]):
  sys=it['data']['system']
  if it['data']['type']=='artifact':
   powers={str(i-1):dict(sys['power'+str(i)]) for i in range(1,4) if sys.get('power'+str(i),{}).get('name')}
   for power in powers.values():power['action']=ACTIONS.get(power.get('action'),power.get('action') or '-')
   desc={'vessel':'A dark vessel with a tightly fitted lid, its worn surface marked with leaflike incisions.','scales':'A pair of tarnished bronze scales, suspended from a delicate upright stem. The pans move even in still air.','seed':'A dark seed flecked with pale veins, cool to the touch.'}.get(it['id'],sentence(it.get('description','An ancient relic.')))
   sys.update(description=desc+' Bind with 1 XP or 1 permanent Corruption.',isArtifact=True,power=powers,number=1,state='other')
   for i in range(1,4):sys.pop('power'+str(i),None)
   it['data']['type']='equipment';it['description']=desc;it['rewardClass']='Artifact'
  elif 'description' in sys:sys['description']=sentence(sys['description'])
  if sys.get('isArtifact') and sys.get('power'):
   for power in sys['power'].values():
    power['action']=ACTIONS.get(power.get('action'),power.get('action') or '-')
    if 'temporary' in power.get('corruption','').lower():power['corruption']=power['corruption'].split()[0].lower()
  for k in ('text','description'):
   if k in it:it[k]=sentence(it[k])
 return d
reward_powers={int(r[0]):r[1:] for r in csv.reader((root/'tools/reward-powers.tsv').open(),delimiter='\t')}
def magical_reward(d,idx):
 name,rarity,flavor,power=reward_powers[idx]
 item=d['items'][0];old=item['name'];action=power.split(';')[0];cost=re.search(r'(1d[46]|1) temporary',power).group(1)
 binding=' No binding required.' if rarity=='Mystical Treasure' else ' Bind with 1 XP or 1 permanent Corruption before using any power.'
 acquisition='Award only if the party earns the existing reward through the stated resolution; the object is an old heirloom or recovered tool, not the cause of the encounter.'
 # Keep the original art and ordinary physical role; the additional effect is distinct from the mystery.
 desc=sentence(item['description'].split(';')[0].split(', mundane')[0].replace(', not magical','').replace(', nonmagical','').replace('nonmagical ','').replace('mundane ','').strip())+'. '+flavor+binding
 powers={'0':{'name':name,'action':ACTIONS[action],'corruption':cost,'description':power+binding}}
 if rarity=='Greater Artifact':
  powers['1']={'name':'Trace of the Hour','action':'F','corruption':'1','description':'Free; once per day, touch the relic to learn whether its greater power has been used since the previous dawn. No test. 1 temporary Corruption. Binding required.'}
  powers['2']={'name':'Seal the Moment','action':'A','corruption':'1d4','description':'Active; Resolute -3; mark a location within reach for one day so the bearer recognizes it even in darkness or illusion. No teleportation or protection. 1d4 temporary Corruption; once per day. Binding required.'}
 item.update(name=name,description=desc,text=rarity+'. '+desc+' '+power+' '+acquisition,rewardClass=rarity)
 item['data']['name']=name;item['data']['system'].update(description=desc,isArtifact=True,power=powers)
 for p in d['phases']:
  if p['id']=='aftermath':p['guidance']=p['guidance'].replace(old,name)+' '+acquisition+' '+rarity+': '+power
 d['resolutions']=[x.replace(old,name) for x in d['resolutions']]
 if idx in (20,23,40):
  hook={20:'After securing a stable retreat from the crystal chamber, examine the loose crystal at the exit.',23:'After sealing the dangerous opening, search the exposed landing from a secured position.',40:'Once the party reaches the exit without disturbing the nesting animals, examine the loose stone by the passage.'}[idx]
  d['tables'].append({'id':'local-find','name':d['title']+' — Recoverable Relic','description':'A finite, optional local find; this is not an additional award.','rollWhen':hook,'frequency':'Once per encounter run, after a successful safe resolution.','entries':['The party recovers '+name+'. Award only if the GM confirms the search was safe.','The relic is too damaged or inaccessible to recover. No magical reward.'],'phases':['aftermath'],'findCategory':rarity,'findItem':'reward'})
  d['phases'][-1]['guidance']=d['phases'][-1]['guidance'].replace('If successful, grant '+name,'If successful, the party may search for '+name)+' '+hook+' Use the Recoverable Relic table once; do not award the relic separately.'
  d['resolutions']=[x.replace('Reward: '+name,'Potential Find: '+name) for x in d['resolutions']]
 return d
# Upgrade sample inventory with role-appropriate gear; keep name/ID to preserve UUIDs.
extra={
'edrena': [('Tollhouse Keys','A ring of keys to the tollhouse and its ledger chest.'),('Refugee Ledger','Records names and unpaid promises; inspect to reveal clues.'),('Hooded Lantern','Provides ordinary light while fueled.')],
'creditor':[], 'hadrik-actor':[('Field Notes','Notes on local plants and forest clues.'),('Foraging Pouch','Mundane food and identification samples.')],
'palehart':[], 'husk':[], 'varda':[('Trade Ledger','Records prices, cargo and payments.'),('Coin Purse','Ordinary trade change, not an additional reward.')], 'rhen':[('Travel Rope','20 meters of hemp rope.'),('Winter Blanket','Ordinary protection from cold.'),('Trail Map','Marks the shepherd shelter and pass.')]
}
for f in [root/'encounters'/n for n in ('bridge.json','stillroot.json','caravan.json')]:
 d=json.loads(f.read_text()); d['version']='1.3.2';d['schemaVersion']='1.2'; d['scaling']='For 2–3 PCs, give one clue freely and reduce the strongest hostile NPC Toughness by 3. For 5–6 PCs, add one obstacle or one extra lesser foe only if plausible. Keep noncombat solutions open; do not scale corruption automatically.'
 for a in d['actors']:
  aid=a['id'];data=a['data'];gear=data['items']; already={x['name'] for x in gear};
  for nm,desc in extra.get(aid,[]):
   if nm not in already:gear.append(equip(nm,desc))
  # Hadrik sometimes has a different local stable ID.
  if a['name'].startswith('Hadrik') and 'Field Notes' not in {x['name'] for x in gear}:gear.extend([equip('Field Notes','Local flora and paths.'),equip('Foraging Pouch','Samples and field supplies.')])
  if aid=='edrena' and 'Tollkeeper’s Records' not in already:gear.append(ability('Tollkeeper’s Records','Homebrew Novice, free once per scene. When Edrena willingly consults her ledger, disclose a recorded promise without a roll. Does not reveal unrecorded secrets.',a['image']))
  if aid=='varda' and 'Trade Appraisal' not in already:gear.append(ability('Trade Appraisal','Homebrew Novice, free once per scene. Identify ordinary trade goods by examining them; does not set artifact value.',a['image']))
  if aid=='rhen' and 'Snow Route' not in already:gear.append(ability('Snow Route','Homebrew Novice, free once per scene. Identify the safest visible snow route; one PC following the route gains +1 to the next relevant Vigilant test.',a['image']))
  for it in gear:
   if it['name']=='Echo of Debt':
    it['system'].update(description='Original homebrew, Active, once per combat round, one visible creature within 10 meters. Target tests Resolute −5. Success: no effect. Failure: [[/roll 1d4]] temporary Corruption. Instantaneous; GM applies corruption manually.',reference=ref)
    it['system']['novice'].update(description=it['system']['description'],action='Active')
   if it['name']=='Binding':it['system']['description']='Homebrew, Active, one creature within melee reach. After a successful cords attack, target tests Strong −5; failure binds until a later successful Strong −5 test in place of its movement or an ally cuts the cords. No additional damage.';it['system']['novice'].update(description=it['system']['description'],action='Active')
   if it['name']=='Reformation':it['system']['description']='Homebrew passive trait. If destroyed while ritual stone remains active, reforms at sunset at full Toughness. No reformation after stone is destroyed or deactivated.';it['system']['novice'].update(description=it['system']['description'],action='Passive')
   if it['type']=='weapon':it['system']['state']='active'
  a['abilities']=[it['name'] for it in gear if it['type'] in ('trait','ability','mysticalPower','ritual')]
  a['description']=a.get('disposition','NPC')+'; '+(', '.join(a['abilities']) or 'no special powers')
  data['system']['bio'].setdefault('occupation',a['name']);data['system']['bio'].setdefault('personalGoal',d['background'])
 if d['id']=='ee-003-caravan':
  it=d['items'][0];it['name']='Caravan Seal of Safe Passage';it['rewardClass']='Mystical Treasure'
  it['description']='A worn metal caravan seal that warms when pressed to a route marker personally placed by its bearer.'
  it['text']=it['description']+' Free, Resolute; recognize one previously marked trail post within 10 m. Once per day; 1 temporary Corruption; no binding. Earned by helping the caravan survive.'
  it['data']['name']=it['name'];it['data']['system'].update(description=it['description'],isArtifact=True,power={'0':{'name':'Recognize the Route','action':'F','corruption':'1','description':it['text']}})
 normalize(d);revise_actors(d);apply_values(d);codes(d);f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
 # copies packaged separately, preserving module-relative paths until package creation
 (out/(d['id']+'.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
# New encounters; no duplicated official stats. Each scenario has specific clue chain, dilemma, consequences and original role ability.
rows=list(csv.reader((root/'tools/encounter-seeds.tsv').open(),delimiter='\t'))
creature_roles={'manifestation','cave predator','corrupted scavenger','stone construct','fungal creature','stone guardian','corrupted tree creature','cave scavenger'}
role_gear={
'magistrate':('Dagger','Court Robes','Court Ledger','Ink and Stylus'),'forest courier':('Knife','Leather Vest','Satchel','Trail Cord'),'dwarven mine worker':('Mining Pick','Leather Apron','Pit Rope','Oil Lamp'),'marsh boatman':('Staff','Travel Coat','Boat Pole','Sounding Line'),'quartermaster':('Sword','Leather Coat','Grain Tally','Key Ring'),'blind keeper':('Staff','Wool Robes','Airflow Thread','Clay Bell'),'orchard gardener':('Pruning Knife','Work Clothes','Grafting Kit','Seed Basket'),'charcoal burner':('Axe','Leather Apron','Kiln Hook','Water Flask'),'marsh herbalist':('Knife','Travel Coat','Herb Pouch','Reed Pole'),'astronomer':('Knife','Study Robes','Lens Cloth','Brass Dividers'),'watchman':('Spear','Leather Coat','Signal Log','Lantern'),'pilgrim':('Staff','Travel Cloak','Prayer Beads','Votive Bag'),'archivist':('Knife','Robes','Duplicate Register','Ink Bottle'),'ferry master':('Knife','Leather Coat','Tow Rope','Boat Hook'),'shepherd':('Staff','Wool Coat','Herding Cord','Travel Rations'),'healer':('Knife','Linen Robes','Bandage Roll','Medicine Case'),'goblin sentry':('Spear','Leather Vest','Signal Whistle','Woodcutting Receipts'),'masked cleric':('Staff','Robes','Prayer Cord','Lantern'),'farmer':('Knife','Work Clothes','Well Rope','Lamp'),'mountain guide':('Axe','Leather Coat','Climbing Rope','Ice Pick'),'spice trader':('Dagger','Travel Coat','Cargo List','Spice Pouch'),'dwarf engineer':('Hammer','Leather Apron','Valve Spanner','Oil Lantern'),'mourner':('Staff','Wool Cloak','Memorial Cloth','Travel Rations'),'reed cutter':('Sickle','Work Clothes','Reed Cord','Mooring Rope'),'priest':('Staff','Robes','Ration Register','Key Ring'),'smith':('Hammer','Leather Apron','Forge Wedge','Tongs'),'bridge warden':('Spear','Leather Coat','Spare Rope','Pin Hammer'),'gravedigger':('Spade','Work Clothes','Burial Register','Lantern'),'miller':('Staff','Work Clothes','Sluice Key','Wooden Wedge'),'hunter':('Spear','Leather Coat','Flint and Steel','Winter Blanket'),'surveyor':('Knife','Travel Coat','Measuring Chain','Field Slate'),'lake fisherman':('Knife','Wool Coat','Sounding Line','Fishing Net')}
creature_attacks={'manifestation':('Petal Lash','1d10',5, 'Pollen Veil','1d4',2),'cave predator':('Crystal Fangs','1d8',4,'Quartz Scales','1d6',3),'corrupted scavenger':('Raking Talons','1d12',6,'Leathery Hide','1d6',3),'stone construct':('Stone Fist','1d10',5,'Stone Shell','1d8',4),'fungal creature':('Fungal Limbs','1d8',4,'Fungal Hide','1d4',2),'stone guardian':('Stone Fist','1d10',5,'Stone Shell','1d8',4),'corrupted tree creature':('Root Lash','1d12',6,'Thick Bark','1d8',4),'cave scavenger':('Claws','1d10',5,'Tough Hide','1d4',2)}
# Distinct player-facing beats for all three later phases, kept free of GM secrets.
beats=[('A fresh seal glistens against old parchment.','The bailiff’s boots sound outside the door.','The courtyard waits to hear the verdict.'),('A frayed ribbon catches on a low branch.','A twig breaks beyond the false trail.','The last knot vanishes into the leaves.'),('The lift shudders against the shaft.','The counterweight starts to creep.','Cold air rises from the freed passage.'),('Your pole touches something hard beneath the mud.','The current pulls at the guide rope.','A dry bank rises from the flood.'),('An ink blot covers a name on the manifest.','The gate hinges groan.','Hands gather around the sacks.'),('Dust trails toward a hollow in the wall.','The clay lips tremble in the moving air.','The stone door exhales.'),('A green shoot stands among white leaves.','The fruit falls one by one.','The saplings wait in their baskets.'),('Smoke coils around the floorboards.','The shelter shutter rattles.','The kiln settles into a low glow.'),('A light circles a broken post.','Reeds bow toward deeper water.','The boat noses toward solid ground.'),('A thin beam crosses rows of parchment.','The cabinet begins to smoke.','Dust settles in the cooling light.'),('An old tally ends without a final mark.','The whistle trembles in his fingers.','The watch road lies open.'),('Petals gather against the rim of the cup.','The flowers rise against the flow.','Water slips into the stones.'),('An engraved plate slips against a crack.','The shrine floor grinds underfoot.','Rain gathers on the cairn.'),('A page has been cut almost to the binding.','A lantern passes the shutters.','The folio closes with a soft rasp.'),('A rope draws tight beneath the ferry.','The deck tilts toward the bar.','The ferry steadies against the bank.'),('The animals turn their ears toward the ridge.','A gust shakes the distant roof.','The first sheep lowers its head to graze.'),('A pebble rings across the chamber.','Crystals tremble overhead.','The echoes fade behind you.'),('The healer sets two bowls side by side.','Hooves sound on the road outside.','A clean cloth is laid on the bedside table.'),('Fresh sawdust sticks to the gate hinges.','A sentry calls down to the road.','The palisade door swings inward.'),('The rope disappears beneath a beam.','The bell vibrates beneath the water.','The chapel falls quiet.'),('A nest swings above a torn sack.','The shadow drops toward the clearing.','The canopy swallows the last wingbeat.'),('The pump chain jerks once.','The whisper repeats from below.','A narrow trail leads beyond the farm.'),('The lantern splits in the dark stone.','A slab grinds against its frame.','Air moves from the opened passage.'),('A crack threads across the ice.','The sun edges above the ridge.','The rope slackens on solid rock.'),('A corner of saffron-stained cloth protrudes from a crate.','Another shutter falls closed.','Someone lifts the market bar.'),('Powder hangs in a shaft of light.','The log shifts like wet parchment.','Clean air moves through the clearing.'),('A pressure arrow points toward a narrow pipe.','The lower valve rattles.','The stair emerges from the receding water.'),('The two stones rest in the snow.','Voices rise beneath the mourning poles.','A cloth strip flutters over the sheltered cairn.'),('The barge turns slowly toward the reeds.','A distant oar splashes.','The knots disappear beneath a dry mat.'),('A baker sets a loaf beside the tally.','The waiting crowd falls silent.','The granary door creaks.'),('A chip of stone moves beneath the anvil.','The forge answers with a hollow knock.','A hammer rings cleanly on the platform.'),('A plinth rotates a finger’s breadth.','The guardian shakes moss from its head.','A passage appears between the statues.'),('The bridge pin lies beside an empty hole.','Wind catches the loaded wagon.','The far bank lies within reach.'),('The erased ink shows faintly in the light.','Two families gather at the grave.','A new plaque rests against the soil.'),('Roots shift beneath the dry leaves.','The red drops fall faster.','Cold air touches your face beyond the crown.'),('A sluice board trembles in its groove.','The millstone scrapes against its stop.','Clear water runs down the channel.'),('Fresh dust lies before one niche.','Long fingers grip the hollow stone.','The passage bends into quiet darkness.'),('Wet logs steam near the doorway.','The last flame sinks low.','Gray dawn reaches the shelter.'),('The measuring chain touches a fixed rock.','Two voices call from opposite sides.','A new stake stands against the stone.'),('The paving slopes toward a dark shelf.','The glow spreads past the boat hook.','Ripples swallow the last light.')]
# Each d3 table offers a situation-specific clue, pressure or opening; rolls never gate necessary information.
for idx,row in enumerate(rows,4):
 title,region,habitat,resistance,types,name,role,premise,narration,motivation,clues,solution,fail,twist,reward,rewarddesc,value,tracker=row
 code=f'{idx:03d}';eid=f'ee-{code}-{slug(title)}'; tags=types.split(',');is_creature=role in creature_roles;cover=f'assets/{code}-covers.webp';portrait=f'assets/{code}-portraits.webp';prize=f'assets/{code}-rewards.webp';
 checks=re.split(r';\s*|, and (?=[a-z])',clues); checks=[c.strip().rstrip('.') for c in checks if c.strip()]
 # Three concrete clues in many seeds; preserve exact author text, no success-gated essential clue.
 lvl={'Ordinary':0,'Challenging':1,'Strong':2,'Mighty':3}[resistance]
 if is_creature:
  a=[11+lvl,7,9,5,10+lvl,9+lvl,11+lvl,11];w,die,damage,arm,adie,prot=creature_attacks[role];gear=[weapon(w,die,damage),armor(arm,adie,prot)];trait='Territorial Response';effect=f'Homebrew, passive. {motivation} Trigger once when the boundary is violated; if combat begins, use its listed weapon and normal Foundry combat. No extra attack unless the event explicitly calls for one.';gear.append(ability(trait,effect,portrait,'trait','Passive'))
  if 'Corruption' in tags:gear.append(ability('Corrupting Exposure',f'Homebrew, Active, one exposed target within 5 m, once per scene. {fail} Apply only the stated effect if it is relevant to that target; otherwise no effect. This is the same consequence as the pressure event, not an additional instance.',portrait,'mysticalPower','Active'))
 else:
  a=[9,12+lvl,10,12,10,11+lvl,10,12];w,arm,g1,g2=role_gear[role];die='1d8' if w in ('Sword','Axe','Spear','Mining Pick') else '1d6' if w in ('Staff','Hammer','Spade','Sickle') else '1d4';damage=int(die[2:])//2;prot=2 if 'Leather' in arm else 0;gear=[weapon(w,die,damage)]
  if prot:gear.append(armor(arm,'1d4',prot))
  else:gear.append(equip(arm,'Ordinary clothing; no armor protection.'))
  gear.extend([equip(g1,f'Mundane working equipment belonging to the {role}.'),equip(g2,f'Mundane working equipment belonging to the {role}.')]);trait=role.title()+' Expertise';gear.append(ability(trait,f'Homebrew Novice, free once per scene. When consulted willingly, {name} reveals one relevant clue from Search without a test. This is a narrative expertise, not automatic success on a PC action.',portrait))
 tough=max(10,a[6]);pain=(a[6]+1)//2;testmod=10-a[0];defmod=10-a[4];
 stat=f'Acc {a[0]}, Cun {a[1]}, Dis {a[2]}, Per {a[3]}, Quick {a[4]}, Res {a[5]}, Str {a[6]}, Vig {a[7]}; Toughness {tough}; Pain Threshold {pain}; Defense modifier {defmod:+}; {gear[0]["name"]} {damage} damage; Armor {prot}; PC Defense {testmod:+} against attack. Original homebrew.'
 actor={'id':'featured','name':name,'text':stat,'phases':['arrival','search','decision'],'description':role.title(),'disposition':'Conditional Hostility' if is_creature else 'Non-hostile','abilities':[g['name'] for g in gear if g['type'] in ['trait','ability','mysticalPower']],'image':portrait,'data':{'name':name,'type':'monster','img':portrait,'prototypeToken':{'name':name,'texture':{'src':portrait},'actorLink':False},'system':{'attributes':{k:{'value':v,'total':v,'temporaryMod':0} for k,v in zip(attrs,a)},'health':{'toughness':{'max':tough,'value':tough,'threshold':pain},'corruption':{'max':a[5],'temporary':0,'permanent':0,'threshold':(a[5]+1)//2}},'defense':{'attribute':'quick'},'bio':{'race':'Original homebrew creature' if is_creature else ('Dwarf' if 'dwarf' in role else 'Goblin' if 'goblin' in role else 'Human'),'occupation':role,'resistance':resistance,'background':premise+' '+twist,'personalGoal':motivation,'manner':'Conditional Hostility' if is_creature else 'Non-hostile','tactics':motivation+' Normal player-facing Defense tests against attacks. '+stat}},'items':gear}}
 elements=[{'name':tag,'description':{'Combat':'Triggered only by provocation; use native combat and the listed NPC statistics.','Investigation':'Obtain the essential clue freely after a plausible approach; tests avoid cost or reveal detail.','Exploration':'Identify terrain and choose the safer route.','Hazards':f'Use the {tracker} tracker; apply the stated consequence at 3.','Survival':'Manage supplies, exposure and retreat.','Negotiation':motivation,'Moral Dilemma':'Compare the human cost of the available resolutions.','Puzzles':'Use the physical clues; a failed attempt advances pressure.','Corruption':'Apply the explicitly stated temporary Corruption, once per triggered consequence.','Mystical':'The strange effect is original homebrew; use the stated resolution.','Stealth':'Avoid notice or disruption by using the indicated routes.'}.get(tag,'Use the stated GM guidance.'),**({'potential':True} if tag=='Combat' else {})} for tag in tags]
 b=beats[idx-4]; instructions='Tests are d20 roll ≤ adjusted attribute. A failed relevant attempt advances '+tracker+' by 1 (GM control); essential information is still available, but not without the cost. Do not force duplicate rolls for the same action.'
 phases=[{'id':'arrival','name':'Approach','summary':premise,'narration':narration,'guidance':motivation+' Present the situation without revealing the explanation. '+instructions,'image':cover,'elements':elements[:1]}, {'id':'search','name':'Search','summary':'Locate the evidence and test the situation.','narration':b[0],'guidance':clues+' Grant a concrete essential clue if the party investigates plausibly. GM truth: '+twist,'elements':[e for e in elements if e['name'] in ('Investigation','Exploration','Puzzles','Stealth')]}, {'id':'decision','name':'Decision','summary':'Choose an approach before pressure peaks.','narration':b[1],'guidance':solution+' If '+tracker+' reaches 3, resolve the pressure event once: '+fail+' For combat, use the native actor sheet and retreat conditions in its motivation.','elements':elements}, {'id':'aftermath','name':'Aftermath','summary':'Resolve the outcome and record lasting consequences.','narration':b[2],'guidance':'If successful, grant '+reward+' (fair value '+value+' thaler) when plausible; do not award it for theft or needless harm. If unsuccessful, apply the listed consequence and allow retreat or a later return. '+twist}]
 objectives=[{'id':'clue','label':'Establish the key evidence: '+twist,'phases':['search']},{'id':'safe','label':'Agree on or execute the chosen approach.','phases':['decision']},{'id':'record','label':'Record outcome, reward and any lasting consequence.','phases':['aftermath']}]
 table={'id':'detail','name':title+' — Situation Details','description':'Optional scene detail; never removes a required clue.','rollWhen':'When the PCs stall or ask what changes during Search.','frequency':'Once per encounter, or choose a fitting result.','entries':['An opening: '+checks[0]+'. Give the first clue without rolling, then let a PC act.','Pressure: '+b[1]+' Advance '+tracker+' by 1 only if the party delays or fails an attempt.','Alternative: '+solution+' Reveal a safe opportunity without forcing this decision.'],'phases':['search']}
 d={'schemaVersion':'1.2','id':eid,'title':title,'version':'1.1.2','author':'OCDrummer — AI-assisted original content','provenance':'AI-Assisted','region':region,'habitat':habitat,'type':', '.join(tags),'resistance':resistance,'duration':'30–60 min' if lvl<2 else '45–90 min','party':'3–5 PCs','preparation':'Review the homebrew stat block and confirm native embedded items in Symbaroum. No scene map needed; theater of the mind. All artwork included in the ZIP.','synopsis':premise,'background':premise+' '+motivation+' GM-only truth: '+twist,'scaling':f'For 2–3 inexperienced PCs, give one clue free, start {tracker} at 0, and reduce hostile Toughness by 3 (minimum 10). For 5–6 veteran PCs, start pressure at 1 only if appropriate or add a second obstacle; do not add mandatory rolls. Keep retreat/noncombat options.','image':cover,'elements':elements,'phases':phases,'objectives':objectives,'counters':[{'id':'pressure','label':tracker,'min':0,'max':3,'initial':0}],'events':[{'id':'pressure-peaks','title':tracker+' Peaks','text':fail+' GM resolves once; no automatic sheet changes.','trigger':{'kind':'counter','id':'pressure','value':3},'phases':['decision']},{'id':'evidence','title':'Evidence Secured','text':'GM truth: '+twist+' Let the players act on the evidence, without automatically advancing the phase.','trigger':{'kind':'objectives','ids':['clue']},'phases':['search']}], 'actors':[actor],'items':[{'id':'reward','name':reward,'text':rewarddesc+'; mundane homebrew, '+value+' thaler.','description':rewarddesc+'; mundane, no supernatural power.','image':prize,'phases':['aftermath'],'data':equip(reward,rewarddesc+'; value '+value+' thaler. No supernatural effect.',prize)}],'tables':[table],'journals':[{'id':'guide','name':title+' — GM Guide','description':'Illustrated GM guide with phases, mechanics and outcomes.','text':premise+' '+twist,'generated':True}],'scenes':[],'resolutions':['Success: '+solution+' Reward: '+reward+' ('+value+' thaler), if earned.','Failure or retreat: '+fail+' Record the consequence; allow later return if appropriate.','Corruption: only as specifically described above; otherwise none.'],'sources':['Original homebrew encounter and statistics. No official stat block or book/page citation asserted. Setting: Symbaroum 1e; no new named canon locations or clan affiliations asserted.']}
 magical_reward(d,idx);
 if idx in (20,23,40):d['version']='1.1.2'
 normalize(d);revise_actors(d);apply_values(d);codes(d);(out/(eid+'.json')).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
# Individual ZIPs include each asset in portable paths; JSON is standalone definition with relative artwork (ZIP recommended).
packdir=collection/'packages';packdir.mkdir(exist_ok=True);index=[]
for f in sorted(out.glob('*.json')):
 d=json.loads(f.read_text()); assets={}
 def portable(o):
  if isinstance(o,dict):return {k:portable(v) for k,v in o.items()}
  if isinstance(o,list):return [portable(v) for v in o]
  if isinstance(o,str):
   if o.startswith(P+'assets/') and (root/o.removeprefix(P)).is_file():assets['assets/'+Path(o).name]=root/o.removeprefix(P);return 'assets/'+Path(o).name
   if re.fullmatch(r'assets/\d{3}-(covers|portraits|rewards)\.webp',o):assets[o]=collection/'artwork'/Path(o).name
  return o
 portable_d=portable(d)
 with zipfile.ZipFile(packdir/(d['id']+'.zip'),'w',zipfile.ZIP_STORED) as z:
  z.writestr('encounter.json',json.dumps(portable_d,ensure_ascii=False,indent=2));
  for path,src in assets.items():z.write(src,path)
 index.append({k:d[k] for k in ('id','code','title','region','habitat','resistance','provenance','type','synopsis')})
(collection/'index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2)+'\n')
print(f'{len(index)} encounters and packages; {len(rows)} new')
