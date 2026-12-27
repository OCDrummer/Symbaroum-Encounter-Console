from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]; out=R/'docs/wiki/images';W=780
font='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def txt(draw,x,y,s,sz=13,b=False,color='#272e26'):
 draw.text((x,y),s,font=ImageFont.truetype(bold if b else font,sz),fill=color)
def box(d,x,y,w,h,fill='#f1f1e8',stroke='#aeb2a3'):d.rounded_rectangle((x,y,x+w,y+h),radius=4,fill=fill,outline=stroke)
def base(height,tab='GM Tools',connected=False):
 im=Image.new('RGB',(W,height),'#dedfd3');d=ImageDraw.Draw(im);d.rectangle((0,0,W,28),fill='#30332f');txt(d,8,6,'Symbaroum Encounter Console',13,True,'white');txt(d,8,36,'Expedition Day 9'+('   ↗' if connected else ''),17,True)
 if not connected:box(d,192,33,90,24);txt(d,199,38,'Advance Day',12)
 for i,(label,n) in enumerate([('Available',41),('Active',1),('Suspended',1),('Completed',0)]):
  x=8+i*192;box(d,x,64,184,45);txt(d,x+9,69,label,12);txt(d,x+84,87,str(n),15,True)
 box(d,8,115,764,25);txt(d,14,120,'▸ Region, Habitat and Party',12,True)
 for i,t in enumerate(['Library','Active Encounter','Encounter Editor','History','GM Tools']):
  x=8+i*153;box(d,x,146,147,25,'#2d553e' if t==tab else '#f1f1e8');txt(d,x+7,151,t,12,t==tab,'white' if t==tab else '#272e26')
 box(d,8,177,764,25,'#2d553e');txt(d,268,182,'Active: The Trees That Count',12,True,'white');return im,d
def section(d,y,name,h=28):box(d,8,y,764,h);txt(d,15,y+7,'▾ '+name,13,True)
def save(im,n):im.save(out/(n+'.webp'),quality=91)
im,d=base(356,connected=True);section(d,210,'Expedition Context',28);section(d,244,'Adventure Console Integration',80);txt(d,667,251,'Connected',12,True,'#2d553e');box(d,19,275,14,14,'#2d553e');txt(d,20,274,'✓',13,True,'white');txt(d,40,274,'Enable Integration');txt(d,20,300,'↗ Day 9 · Bright Davokar · Forest · 5 Characters',12);section(d,330,'Party Management',24);save(im,'13-integration')
im,d=base(424,'History');section(d,210,'The Trees That Count',67);txt(d,710,218,'Active',12,True,'#2d553e');txt(d,20,242,'Started Day 9 · 0 Elapsed Days',12);section(d,283,'The Weight of a Promise',134);txt(d,684,291,'Suspended',12,True,'#8d642b');txt(d,20,315,'Started Day 9 · 0 Elapsed Days',12);txt(d,20,339,'Current Phase');txt(d,675,339,'Crossing',13,True);txt(d,20,361,'Phases Completed');txt(d,710,361,'2 of 4',13,True);txt(d,20,385,'▸ Activity Log',12,True);box(d,302,385,174,25);txt(d,315,391,'Resume Encounter',12);save(im,'09-history')
im=Image.new('RGB',(570,220),'#dedfd3');d=ImageDraw.Draw(im);box(d,20,18,530,184);txt(d,40,34,'Importing Encounter Packages',17,True);box(d,40,75,490,18,'#dedfd3');d.rounded_rectangle((40,75,383,93),radius=4,fill='#2d553e');txt(d,40,108,'28 of 40 Processed',14,True);txt(d,40,135,'27 Imported · 1 Skipped · 0 Failed',13);txt(d,40,167,'A Harvest of Spores.zip',13);save(im,'14-import')
im,d=base(365,'Library');box(d,8,210,764,26);txt(d,16,216,'Roll Encounter     Import Encounter     Import Packages',12);box(d,8,242,764,24);txt(d,18,247,'Search Encounters…',12,color='#666e62');box(d,8,272,764,25);txt(d,18,277,'All                  All                  All                   Use Current Context',12);section(d,303,'The Trees That Count',27);txt(d,708,310,'Active',12,True,'#2d553e');section(d,334,'The Weight of a Promise',27);txt(d,683,341,'Suspended',12,True);save(im,'11-library-status')
im,d=base(596,'Encounter Editor');txt(d,10,213,'Encounter Editor',17,True);box(d,8,240,764,28);txt(d,18,247,'Copy Creation Template      Open Creation Kit      New Encounter',12);box(d,8,274,764,25);txt(d,18,280,'Editing: The Trees That Count',13);box(d,8,305,764,89);txt(d,17,314,'{',13);txt(d,30,334,'"schemaVersion": "1.2",',13);txt(d,30,353,'"title": "The Trees That Count",',13);txt(d,30,372,'…',13);box(d,8,400,764,25);txt(d,15,406,'Choose File      Validate & Preview      Duplicate      Export JSON      Export Package',12);txt(d,12,436,'Structure Valid — Review Before Saving',13,True,'#2d553e')
for i,(label,n) in enumerate([('Actors and Creatures',1),('Items and Rewards',1),('Narrative Phases',4),('Roll Tables',1)]):section(d,462+i*30,label,25);txt(d,735,468+i*30,str(n),12)
save(im,'15-editor-review')
