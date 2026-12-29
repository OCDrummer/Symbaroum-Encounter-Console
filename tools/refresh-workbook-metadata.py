"""Refresh changed action labels, fallback notes and SEEF JSON while preserving workbook art and layout."""
import json,re,sys
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
from collections import defaultdict
X="http://schemas.openxmlformats.org/spreadsheetml/2006/main"; R="http://schemas.openxmlformats.org/officeDocument/2006/relationships"; XML="http://www.w3.org/XML/1998/namespace"
ET.register_namespace("x",X);ET.register_namespace("r",R)
def tag(n):return "{"+X+"}"+n
def xml(r):return ET.tostring(r,encoding="utf-8",xml_declaration=True)
base=Path(__file__).resolve().parents[1]
path=base/"collection/Symbaroum-Encounter-Collection.xlsx"
defs={d["code"]:d for p in sorted((base/"collection/encounters").glob("*.json")) for d in [json.loads(p.read_text())]}
gear={}
for d in defs.values():
 for a in d["actors"]:
  for j,i in enumerate(a["data"]["items"]):
   code=i.get("flags",{}).get("symbaroum-encounter-console",{}).get("code",a["code"]+"-ITEM-"+str(j+1))
   sys=i.get("system",{});active=next((x for x in ("master","adept","novice") if sys.get(x,{}).get("isActive")), "novice")
   gear[code]=(sys.get(active,{}).get("action",""),sys.get("description") or sys.get("novice",{}).get("description",""))
with ZipFile(path) as src:
 strings=[];names=set(src.namelist())
 if "xl/sharedStrings.xml" in names:strings=["".join(t.text or "" for t in si.iter(tag("t"))) for si in ET.fromstring(src.read("xl/sharedStrings.xml"))]
 wb=ET.fromstring(src.read("xl/workbook.xml"));rels={e.get("Id"):e.get("Target") for e in ET.fromstring(src.read("xl/_rels/workbook.xml.rels"))}
 def value(c):
  if c.get("t")=="inlineStr":return "".join(t.text or "" for t in c.iter(tag("t")))
  v=c.findtext(tag("v")) or "";return strings[int(v)] if c.get("t")=="s" else v
 def write(c,v):
  for el in list(c):c.remove(el)
  c.set("t","inlineStr");ET.SubElement(ET.SubElement(c,tag("is")),tag("t"),{"{"+XML+"}space":"preserve"}).text=str(v)
 changes={}
 for sh in wb.find(tag("sheets")):
  if sh.get("name") not in ["Embedded Items","SEEF JSON"]:continue
  target=rels[sh.get("{"+R+"}id")];part=target.lstrip("/") if target.startswith("/") else "xl/"+target
  root=ET.fromstring(src.read(part));rows=[]
  for row in root.iter(tag("row")):
   if int(row.get("r"))<6:continue
   cells={re.sub(r"\d+$","",c.get("r")):c for c in row.findall(tag("c"))};rows.append(cells)
  if sh.get("name")=="Embedded Items":
   for cells in rows:
    if "D" not in cells:continue
    code=value(cells["D"])
    if code not in gear:raise ValueError("Unrecognized embedded item "+code)
    act,desc=gear[code]
    for col,v in (("J",act),("K",desc)):
     if col not in cells:continue
     if value(cells[col])!=str(v):write(cells[col],v)
  else:
   parts=defaultdict(list)
   for cells in rows:
    if "C" in cells:parts[value(cells["C"])].append(cells)
   assert set(parts)==set(defs)
   for code,cs in parts.items():
    cs.sort(key=lambda c:int(value(c["E"])))
    definition=json.dumps(defs[code],ensure_ascii=False,separators=(",",":"));size=(len(definition)+len(cs)-1)//len(cs)
    for i,cells in enumerate(cs):write(cells["H"],definition[i*size:(i+1)*size])
  changes[part]=xml(root)
 dest=path.with_suffix(".tmp.xlsx")
 with ZipFile(dest,"w") as out:
  for info in src.infolist():out.writestr(info,changes.get(info.filename,src.read(info.filename)))
dest.replace(path)
print("Refreshed workbook metadata without replacing artwork or layout.")
