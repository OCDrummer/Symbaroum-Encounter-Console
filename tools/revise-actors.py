import json
from pathlib import Path
"""Editorial actor pass. Original NPC builds using native Symbaroum 1e reference keys.
Run as part of build-collection.py before packaging. No published rule descriptions
or stat blocks are reproduced; fallback text identifies rule and intended role.
"""
from copy import deepcopy
import hashlib
import re
ID='symbaroum-encounter-console'
# Role, lawful tactics, native ability selection (N/A/M or boon/burden).
# A tier is an editorial choice; native Item rules are resolved in Foundry.
rules={
'Madelia':('Human (Ambrian)', 'Magistrate', 53,'Silver-streaked hair, fur-lined court dress and an appraising gaze.', 'Keeps witnesses apart until their accounts have been heard. If threatened, calls for the bailiff, retreats behind the bench and protects the ledger.', (8,4,12), 'Leader:A,Loremaster:N,Steadfast:N'),
'Sarnio':('Human (Ambrian)','Forest courier',24,'A lean traveler with a weather-darkened hood and a guarded expression.','Stays off the open path and watches the flanks; breaks contact rather than contesting a superior force. Uses trail signs to lead allies away.',(1,6,3),'Bushcraft:B,Acrobatics:A,Backstab:N'),
'Drimak':('Dwarf','Mine worker',58,'Broad shoulders, braided rust-colored beard, a scarred mining pick.','Keeps his back to a stable wall, uses the pick defensively and directs others away from unsupported stone.',(2,5,8),'Earth Bound:T,Iron Fist:A,Two-handed Force:N,Steadfast:N'),
'Belaro':('Human (Ambrian)','Marsh boatman',48,'A narrow, weathered face beneath a battered reed hat.','Uses his pole to maintain distance; if pressed, ducks behind the boat and tries to negotiate an escape.',(0,8,8),'Staff Fighting:N,Acrobatics:N, Bushcraft:B'),
'Tobelo':('Human (Ambrian)','Quartermaster',25,'Young, neatly dressed, with an anxious jaw and an ink-stained cuff.','Organizes guards around the supplies and talks first. If a fight starts, protects the ledger and gives clear orders instead of charging.',(3,4,9),'Leader:A,Tactician:N,Sword Saint:N'),
'Ulmo':('Human (Ambrian)','Shrine keeper',67,'A long gray beard and a cloth over clouded eyes.','Uses familiar passages and wall echoes to keep away from danger; braces his staff and directs companions to shelter.',(0,6,4),'Sixth Sense:A,Steadfast:A,Staff Fighting:N'),
'Nerelia':('Human (Ambrian)','Orchard gardener',66,'A deeply lined face and a work coat smelling of fruit and soil.','Stays between strangers and the grafts, tries persuasion first and calls for help; abandons the orchard if lives are at stake.',(0,4,14),'Green Thumb:B,Beast Lore:N,Medicus:N'),
'Saledia':('Human (Ambrian)','Charcoal burner',37,'Soot-stained cheeks and tightly bound hair, carrying a working axe.','Herds bystanders into the open, uses the axe to bar pursuit and refuses to fight amid the burning stacks.',(0,7,5),'Axe Artist:A,Iron Fist:N,Bushcraft:B'),
'Mirela':('Human (Ambrian)','Marsh herbalist',32,'A damp leaf-green hood and small bundles of flowering marsh herbs.','Falls back along firm reed beds, aids injured companions and avoids fighting on soft ground.',(1,3,6),'Alchemy:A,Medicus:N,Bushcraft:B'),
'Ilaria':('Human (Ambrian)','Astronomer',29,'Dark curls, a star-embroidered collar and a brass measuring instrument.','Tries to move the records to safety before fighting. If trapped, uses cover and seeks a parley rather than pressing an attack.',(3,6,0),'Loremaster:A,Steadfast:N,Archivist:B'),
'Eraldo':('Human (Ambrian)','Watchman',42,'Unshaven, weary, with a worn cloak over his watch equipment.','Holds a narrow approach with his spear and signals allies; will surrender rather than abandon the post without a witness.',(1,4,11),'Polearm Mastery:A,Man-at-Arms:N,Steadfast:N'),
'Rovelia':('Human (Ambrian)','Pilgrim',73,'A lined face under a faded headscarf, with a pilgrim shell.','Protects fellow pilgrims with warnings and persuasion; raises her staff only to defend herself or an injured traveler.',(0,3,5),'Steadfast:A,Staff Fighting:N,Medicus:N'),
'Avelina':('Human (Ambrian)','Archivist',31,'Short dark curls, spectacles and an armful of papers.','Guards the duplicate register and tries to bring witnesses into the discussion; hides documents and withdraws if violence erupts.',(1,7,2),'Loremaster:A,Archivist:B,Steadfast:N'),
'Mavria':('Human (Ambrian)','Ferry master',39,'Strong arms, a thick braid and a salt-stained shoulder wrap.','Directs passengers to safety before contesting cargo. Uses the boat hook to keep threats away and retreats onto stable ground.',(2,6,7),'Leader:A,Acrobatics:N,Iron Fist:N'),
'Jorilo':('Human (Ambrian)','Shepherd',21,'Tousled brown hair and a rough sheepskin vest.','Calls the flock away, uses his staff to hold distance and asks the party for protection rather than starting a fight.',(0,3,9),'Beast Lore:A,Staff Fighting:N,Bushcraft:B'),
'Seradia':('Human (Ambrian)','Healer',65,'An elderly woman with capable hands and a small medicine case.','Moves the injured behind cover, calls for cooperation and refuses to abandon a patient to win a duel.',(1,5,4),'Medicus:A,Alchemy:N,Steadfast:N'),
'Skrib':('Goblin','Village sentry',19,'Angular features, green skin and a patched leather vest.','Calls the other sentries before committing, controls the gate with a spear and offers a truce if the community is safe.',(0,2,6),'Pariah:D,Short-lived:D,Polearm Mastery:A,Acrobatics:A,Steadfast:N'),
'Calerio':('Human (Ambrian)','Masked cleric',41,'A rain-dark cloak, pale ceremonial mask and a prayer cord.','Keeps the rope and retreat route visible, stands behind the front line and steadies frightened allies; uses the staff only if pressed.',(2,4,3),'Theurgy:A,Steadfast:A,Staff Fighting:N'),
'Pelario':('Human (Ambrian)','Farmer',43,'A haggard face, unkempt beard and worn farm clothes.','Protects the well and calls for the missing child; if threatened retreats toward the farm rather than fighting to the death.',(0,5,7),'Steadfast:N,Medicus:N,Iron Fist:N'),
'Kaldra':('Human (Ambrian)','Mountain guide',35,'Windburned cheeks, braided hair and a thick fur collar.','Commands a rope team, watches for unstable snow and uses her axe to hold back attackers until the others reach safe footing.',(2,5,7),'Bushcraft:B,Axe Artist:A,Acrobatics:A,Leader:N'),
'Alviero':('Human (Ambrian)','Spice trader',61,'A gray beard, red head wrap and hands scented with spices.','Bargains from a position with an escape route; uses the dagger only if cornered and avoids becoming the focus of a brawl.',(6,7,10),'Loremaster:N,Dominate:A,Feint:N'),
'Gordrek':('Dwarf','Engineer',61,'A braided beard, sturdy coat and goggles pushed up on his brow.','Directs others to the valves, shields the escape route and delivers measured hammer blows if attacked.',(3,8,1),'Earth Bound:T,Hammer Rhythm:A,Blacksmith:A,Steadfast:N'),
'Thara':('Human (Ambrian)','Mourner',57,'A black hood held by a modest memorial brooch.','Speaks for both groups under pressure; holds her staff defensively, withdraws with the vulnerable if talks collapse.',(0,5,2),'Steadfast:A,Loremaster:N,Staff Fighting:N'),
'Edrano':('Human (Ambrian)','Reed cutter',54,'A straw hat, gray beard and water-stained working clothes.','Moves along familiar reed channels, uses the sickle to discourage pursuit, and protects the hidden mooring.',(0,4,8),'Bushcraft:B,Acrobatics:N,Feint:N'),
'Porerio':('Human (Ambrian)','Priest',62,'A gray-haired man in worn red temple robes.','Rallies the frightened and works through the helpers; protects the food and the sick rather than chasing attackers.',(2,3,6),'Theurgy:A,Leader:A,Medicus:N'),
'Vedrano':('Human (Ambrian)','Smith',56,'A broad-shouldered smith with pale hair and a stained leather apron.','Uses a solid wall and the forge as cover, protects apprentices, and wields the hammer against anyone who forces close combat.',(1,5,6),'Blacksmith:A,Hammer Rhythm:N,Iron Fist:N'),
'Orelio':('Human (Ambrian)','Bridge warden',28,'A square-jawed young warden with a brown cloak and a bronze clasp.','Orders wagons to halt and controls a narrow approach with his spear; prioritizes rescue over pursuit.',(2,5,3),'Leader:A,Polearm Mastery:A,Man-at-Arms:N'),
'Lurena':('Human (Ambrian)','Gravedigger',38,'A solemn woman with a weathered head covering and work-stained hands.','Keeps grave markers undisturbed, offers to identify the site and uses the spade to defend herself only if cornered.',(0,4,12),'Steadfast:A,Loremaster:N,Iron Fist:N'),
'Deramo':('Human (Ambrian)','Miller',64,'A gray beard, hollow cheeks and a flour-stained coat.','Keeps clear of moving machinery, calls out instructions and tries to escape a fight through the mill yard.',(1,2,12),'Steadfast:N,Staff Fighting:N,Iron Fist:N'),
'Tiralia':('Human (Ambrian)','Hunter',34,'A fur-cloaked huntress with arrows on her shoulder.','Fights from cover, shifts position between attacks and leads others away from exposed ground. Preserves the party’s shelter over a kill.',(1,5,6),'Bushcraft:B,Marksman:A,Rapid Fire:A,Beast Lore:N'),
'Ravelo':('Human (Ambrian)','Surveyor',32,'A measuring frame, field slate and curly dark hair.','Maintains neutral ground, protects his survey notes and leaves the disputed boundary rather than joining a faction fight.',(2,3,8),'Cartographer:B,Loremaster:A,Steadfast:N'),
'Evelio':('Human (Ambrian)','Lake fisherman',46,'A thick dark beard, net and battered hood.','Uses shallow water and known footing to evade pursuers, warns allies off the slick stones and abandons gear to save lives.',(0,4,7),'Bushcraft:B,Acrobatics:A,Beast Lore:N'),
'Edrena Vass':('Human (Ambrian)','Tollkeeper',49,'A weary tollkeeper carrying the weight of old promises.','Protects her ledger, avoids the creditor’s reach and confesses rather than attacking when the bridge becomes dangerous.',(2,5,2),'Loremaster:N,Steadfast:A,Staff Fighting:N'),
'Hadrik Venn':('Human (Ambrian)','Injured treasure hunter',31,'Pale, injured, with dirt on his clothes and a strained expression.','Warns the party about the organism, calls directions from cover and cannot sustain melee while badly injured.',(1,1,4),'Bushcraft:B,Loremaster:A,Beast Lore:N'),
'Varda':('Human (Ambrian)','Caravan merchant',46,'A bundled merchant protecting her ledger from the snow.','Keeps the caravan together while arguing for the cargo; gives orders from behind the wagons rather than risking a melee.',(7,8,10),'Dominate:A,Leader:N,Loremaster:N'),
'Rhen':('Human (Ambrian)','Winter guide',37,'A hardened traveler in heavy winter layers.','Places the injured between capable walkers, holds the retreat route with his staff and abandons cargo if it slows the rescue.',(2,3,6),'Bushcraft:B,Staff Fighting:A,Acrobatics:A,Leader:N'),
# Creature identities preserve original individual names, not published stat blocks.
'Petal Wraith':('Wraith','Spring-bound spirit',None,'A translucent figure with blackened petals moving across its pale limbs.','Circles the contaminated spring and isolates anyone who carries its water. Stops attacking when the stolen material is returned.',(0,0,0),'Spirit Form:A,Terrify:A,Corrupting Attack:N'),
'Prism Skitter':('Abomination','Crystal-encrusted cave predator',None,'A reptilian shape with quartzlike growths across its hide.','Circles to the source of sharp echoes, lunges at separated prey and avoids steady distractions. Retreats when its prey regroups.',(0,0,0),'Armored:A,Natural Weapon:A,Leap:N'),
'Hollowwing':('Abomination','Corrupted scavenger',None,'A featherless beaked form with leathery skin and distorted limbs.','Drops from the canopy onto exposed prey, withdraws after driving intruders from its cache, and avoids a prolonged fight on the ground.',(0,0,0),'Wings:A,Natural Weapon:A,Corrupting Attack:A,Leap:N'),
'Blind Mirror Guardian':('Rune Guardian','Stone sentinel',None,'A carved, sightless stone figure marked with ancient runes.','Blocks the dull slab and drives intruders back. Does not chase anyone who completes the reflection sequence and leaves the lock intact.',(0,0,0),'Armored:A,Robust:A,Natural Weapon:N'),
'Sporebound Walker':('Abomination','Fungus-colonized humanoid',None,'A barklike figure carrying clusters of mushrooms and mottled flesh.','Blocks the damp path, lashes out if cornered and follows drifting spores. The party can retreat into clean air without pursuing it.',(0,0,0),'Armored:N,Natural Weapon:A,Infectious:A'),
'Mosswatch':('Rune Guardian','Woodland sentinel',None,'A weathered carved stone figure covered in moss and ancient marks.','Stands between intruders and the exit mechanism. Holds attacks against those completing the plinth sequence and does not pursue beyond the threshold.',(0,0,0),'Robust:A,Armored:A,Natural Weapon:N'),
'Gorebark':('Abomination','Corrupted rooted flora',None,'A cracked trunk with red sap dripping from a gaping fissure.','Waits for travelers to settle near the trunk, then lashes out at anyone cutting its feeding roots. Cannot pursue beyond its rooted reach.',(0,0,0),'Root Wall:A,Robust:A,Corrupting Attack:A,Regeneration:N'),
'Niche Crawler':('Troll','Cave-dwelling parent',None,'A pale, long-limbed troll with huge hands and a watchful gaze.','Stays between strangers and its young. Grabs or drives back anyone approaching the nests; abandons pursuit at the side passage.',(0,0,0),'Robust:A,Natural Weapon:A,Crushing Embrace:N'),
'The Creditor':('Wraith','Bridge-bound revenant',None,'A spectral figure trailing cords and echoes of unpaid promises.','Blocks the crossing, ensnares those who deny their debts, and uses its pressure effect only as described by the encounter. It cannot be permanently defeated while the ritual remains intact.',(0,0,0),'Spirit Form:A,Ensnare:A,Terrify:N'),
'Palehart':('Abomination','Corrupted stag',None,'A large antlered beast with corruption-distorted flesh.','Charges isolated targets, backs toward roots to recover and drives intruders away from the vessel. Stops pursuing when they leave the grove.',(0,0,0),'Natural Weapon:A,Robust:A,Regeneration:A,Corrupting Attack:N'),
'Rootbound Husk':('Undead','Root-bound corpse',None,'A dead treasure hunter animated by roots, with torn clothing and infected claws.','Closes on anyone near the vessel; claws exposed targets and blocks the path while the larger beast attacks. Does not pursue beyond the grove.',(0,0,0),'Undead:A,Infectious:N,Natural Weapon:A'),
}
traits={'Armored','Robust','Natural Weapon','Leap','Wings','Corrupting Attack','Infectious','Root Wall','Regeneration','Terrify','Spirit Form','Crushing Embrace','Undead','Earth Bound'}
refs={'Short-lived':'short-lived','Earth Bound':'earthbound'}
levels=['novice','adept','master']
native_rules=json.loads(Path(__file__).with_name("native-rule-metadata.json").read_text())["rules"]
def make(name,tier,actor):
 meta=native_rules[name];ref=meta['reference']
 kind={'B':'boon','D':'burden','T':'trait'}.get(tier,'trait' if name in traits else 'ability')
 # No reproduction of official prose. Native user item gives the rules.
 desc=f'Published Symbaroum 1e rule: {name}. Refer to the official rule or your installed Item for mechanics.\n\nSwap with your automated Item if required.'
 sys={'reference':ref,'description':desc}
 if tier in ('B','D'):sys['level']=1
 else:
  # All lesser levels remain active for cumulative native ability processing.
  maxlevel={'N':0,'A':1,'M':2,'T':0}[tier]
  sys.update({k:{'isActive':i<=maxlevel,'description':f'{name} — {k.title()}. See the published rule.', 'action':meta['actions'][i]} for i,k in enumerate(levels)})
 return {'name':name+' (EC)','type':kind,'img':'icons/svg/book.svg','system':sys,'flags':{ID:{'abilityTemplate':{'name':name,'reference':ref,'homebrew':False}}}}
def homebrew(it,actor):
 it=deepcopy(it);name=re.sub(r' \(EC\)$','',it['name']);it['name']=name+' (EC)'
 sys=it['system'];sys['reference']=''
 line='AI-generated homebrew — not an official published rule.'
 desc=re.sub(r'\s*AI-generated homebrew — not an official published rule\.$','',sys.get('description','')).strip()
 sys['description']=desc.removesuffix('Swap with your automated Item if required.').strip()+'\n\nSwap with your automated Item if required.\n\n'+line
 it.setdefault('flags',{}).setdefault(ID,{})['abilityTemplate']={'name':name,'homebrew':True,'variant':actor}
 return it
def revise(d):
 scaling=[]
 for a in d.get('actors',[]):
  name=a['name']
  if name not in rules:raise ValueError(f'Unreviewed actor: {name}')
  race,role,age,appearance,tactics,money,skills=rules[name]
  data=a['data'];sys=data['system'];bio=sys['bio']
  old=bio.get('race')
  bio.update(race=race,occupation=role,age=str(age) if age else 'Unknown',appearance=appearance,tactics=tactics)
  bio['shadow']='Dark, fractured hues' if race in ('Abomination','Undead') else 'Pale gray' if race in ('Wraith','Rune Guardian') else 'Not applicable — Earth Bound' if race=='Dwarf' else 'Natural, earthy tones'
  if age:
   seed=int(hashlib.sha256(name.encode()).hexdigest()[:8],16)
   height,weight=(125+seed%13,67+seed%21) if race=='Dwarf' else (110+seed%19,32+seed%11) if race=='Goblin' else (157+seed%27,54+seed%28)
   bio['height']=f'{height} cm';bio['weight']=f'{weight} kg'
  else:
   bio['height']='Varies / estimate from scene';bio['weight']='Unknown'
  if a['id']!='featured':
   bio['background']=d['background']
   bio['personalGoal']=tactics.split('.')[0]+'.'
  sys['money']={'thaler':0,'shilling':0,'orteg':0}  # Currency Items are the single source of funds.
  if name=='Drimak':
   for it in data.get('items',[]):
    if it['type']=='weapon' and it['name']=='Mining Pick':
     it['name']='Mining Pick';it['system'].update(reference='heavy',baseDamage='1d10',description='Heavy two-handed mining pick; NPC base fixed damage 5 before armor. Compatible with Two-handed Force.')
  existing=data.get('items',[])
  powers=[make(*x.strip().split(':'),name) for x in skills.split(',')]
  # Keep only encounter-defining original mechanics that still have a distinct role.
  if name=='The Creditor':powers.extend(homebrew(i,name) for i in existing if i['name'].removesuffix(' (EC)') in ('Binding','Echo of Debt','Reformation'))
  # The encounter's one-off environmental pressure rules stay in SEEF events.
  gear=[i for i in existing if i['type'] not in ('trait','ability','mysticalPower','ritual','boon','burden') and not i['name'].startswith('Currency - ')]
  for denom,qty in zip(('Thaler','Shilling','Orteg'),money):
   if qty:gear.append({'name':'Currency - '+denom,'type':'equipment','img':'icons/svg/coins.svg','system':{'number':qty,'cost':'0','description':denom+' currency. Carried personal funds, not an automatic encounter award.','state':'other','isArtifact':False}})
  if name=='Tiralia' and not any(i['name']=='Hunting Bow' for i in gear):
   gear.append({'name':'Hunting Bow','type':'weapon','img':'icons/svg/sword.svg','system':{'baseDamage':'1d8','attribute':'accurate','state':'other','description':'A spare ranged weapon for hunting and defending the shelter.'}})
   gear.append({'name':'Arrows','type':'equipment','img':'icons/svg/item-bag.svg','system':{'number':12,'state':'other','description':'Ordinary hunting arrows.'}})
  data['items']=gear+powers
  a['abilities']=[i['name'] for i in powers]
  a['description']=role+' · '+a.get('disposition','NPC')
  a['text']=tactics
  active=[x.strip().split(':')[0] for x in skills.split(',') if x.strip().endswith(':A')]
  if active:
   scaling.append(f'{name}: Veteran — use listed build. Experienced — reduce {active[0]} to Novice'+(f' and omit {active[1]}' if len(active)>1 else '')+'.')
  if old=='Original homebrew creature':
   d['background']=d['background'].replace('an original homebrew guardian','a spring-bound wraith')
   for p in d['phases']:
    p['guidance']=p['guidance'].replace('an original homebrew guardian','a spring-bound wraith')
 if scaling:
  base=d.get('scaling','').split('\nActor scaling —')[0]
  d['scaling']=base+'\nActor scaling — '+' '.join(scaling)+' Preserve the noncombat resolution; do not stack an encounter pressure event with the same actor effect.'
  # Add concrete scaling to decision-phase guidance and generated overview journal.
  for p in d['phases']:
   if p['id']=='decision':
    p['guidance']=p['guidance'].split('\nActor scaling —')[0]+'\nActor scaling — '+' '.join(scaling)
 return d
if __name__=='__main__':
 import pathlib,json
 root=pathlib.Path(__file__).resolve().parents[1]
 for f in sorted([*(root/'encounters').glob('*.json'),*(root/'collection/encounters').glob('*.json')]):
  d=json.loads(f.read_text())
  if not isinstance(d,dict) or not d.get('actors'):continue
  revise(d)
  for a in d['actors']:
   for n,it in enumerate(a['data']['items'],1):
    it.setdefault('flags',{}).setdefault(ID,{})['code']=a['code']+f'-ITEM-{n:02d}'
  f.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
