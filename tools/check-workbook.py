#!/usr/bin/env python3
"""Check the actual XLSX archive and reconstruct every SEEF definition.

With --normalize, repair the artifact exporter representation of literal
strings and add the workbook view referenced by the frozen worksheet views.
The source workbook must already satisfy Excel's text limits.
"""
import argparse
import collections
import json
import posixpath
import re
import tempfile
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

X = "http://schemas.openxmlformats.org/spreadsheetml/2006/main"
R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
XML = "http://www.w3.org/XML/1998/namespace"
PKG = "http://schemas.openxmlformats.org/package/2006/relationships"
ET.register_namespace("x", X)
ET.register_namespace("r", R)
def tag(name): return f"{{{X}}}{name}"
def xml(root): return ET.tostring(root, encoding="utf-8", xml_declaration=True)
def normalize(path):
    with tempfile.NamedTemporaryFile(dir=path.parent, suffix=".xlsx", delete=False) as temp:
        dest=Path(temp.name)
    try:
        with ZipFile(path) as src, ZipFile(dest,'w') as out:
            for part in src.infolist():
                data=src.read(part.filename)
                if re.fullmatch(r"xl/worksheets/sheet\d+\.xml",part.filename):
                    root=ET.fromstring(data)
                    for cell in root.iter(tag("c")):
                        # Literal text is inline string data, not a formula's cached string.
                        if cell.get("t")=="str" and cell.find(tag("f")) is None:
                            value=cell.find(tag("v"))
                            if value is None: continue
                            cell.remove(value)
                            cell.set("t","inlineStr")
                            inline=ET.SubElement(cell,tag("is"))
                            text=ET.SubElement(inline,tag("t"),{f"{{{XML}}}space":"preserve"})
                            text.text=value.text or ""
                    data=xml(root)
                elif part.filename=="xl/workbook.xml":
                    root=ET.fromstring(data)
                    if root.find(tag("bookViews")) is None:
                        views=ET.Element(tag("bookViews"))
                        ET.SubElement(views,tag("workbookView"),{"activeTab":"0","firstSheet":"0"})
                        root.insert(list(root).index(root.find(tag("sheets"))),views)
                    data=xml(root)
                out.writestr(part,data)
        dest.replace(path)
    finally:
        dest.unlink(missing_ok=True)

def validate(path,definitions_dir):
    definitions={d["code"]:d for p in sorted(definitions_dir.glob("*.json")) for d in [json.loads(p.read_text())]}
    with ZipFile(path) as z:
        assert z.testzip() is None, "Invalid ZIP CRC"
        names=set(z.namelist());assert len(names)==len(z.namelist()),"Duplicate package member"
        roots={name:ET.fromstring(z.read(name)) for name in names if name.endswith((".xml",".rels"))}
        for name,root in roots.items():
            if not name.endswith(".rels"): continue
            ids=[e.get("Id") for e in root]
            assert len(ids)==len(set(ids)),f"Duplicate relationship ID: {name}"
            base="" if name=="_rels/.rels" else posixpath.dirname(posixpath.dirname(name))
            for e in root:
                t=e.get("Target")
                if e.get("TargetMode")=="External": continue
                target=t.lstrip("/") if t.startswith("/") else posixpath.normpath(posixpath.join(base,t))
                assert target in names,f"Missing relationship target: {name} -> {target}"
        workbook=roots["xl/workbook.xml"]
        workbook_rels={e.get("Id"):e.get("Target") for e in roots["xl/_rels/workbook.xml.rels"]}
        sheets=workbook.find(tag("sheets"))
        assert len(sheets)==15, f"Unexpected sheet count: {len(sheets)}"
        shared=roots.get("xl/sharedStrings.xml")
        strings=[] if shared is None else ["".join(t.text or "" for t in si.iter(tag("t"))) for si in shared]
        def value(c):
            t=c.get("t")
            if t=="inlineStr": return "".join(e.text or "" for e in c.iter(tag("t")))
            v=c.findtext(tag("v")) or ""
            if t=="s": return strings[int(v)]
            return v
        parts=collections.defaultdict(list)
        for sheet in sheets:
            target=workbook_rels[sheet.get(f"{{{R}}}id")]
            name=target.lstrip("/") if target.startswith("/") else posixpath.normpath("xl/"+target)
            root=roots[name]
            refs=set()
            for cell in root.iter(tag("c")):
                ref=cell.get("r"); assert ref not in refs,f"Duplicate cell: {sheet.get('name')} {ref}"
                refs.add(ref)
                val=value(cell)
                if cell.get("t") in ("s","inlineStr","str"):
                    assert len(val.encode("utf-16-le"))//2<=32767,f"Excel character limit: {sheet.get('name')} {ref}"
                    assert val.count("\n")<=253,f"Excel line-feed limit: {sheet.get('name')} {ref}"
                assert cell.get("t")!="e",f"Excel error data: {sheet.get('name')} {ref}"
            if sheet.get("name")!="SEEF JSON": continue
            for row in root.iter(tag("row")):
                if int(row.get("r"))<6: continue
                cells={re.sub(r"\d+$","",c.get("r")):value(c) for c in row.findall(tag("c"))}
                parts[cells["C"]].append((int(cells["E"]),int(cells["F"]),cells["H"]))
        assert set(parts)==set(definitions),"SEEF codes differ from collection"
        for code,cs in parts.items():
            cs.sort()
            assert [x[0] for x in cs]==list(range(1,len(cs)+1)),f"Missing part: {code}"
            assert all(x[1]==len(cs) for x in cs),f"Incorrect total: {code}"
            assert json.loads("".join(x[2] for x in cs))==definitions[code],f"Data mismatch: {code}"
        expected_images=sum(bool(d.get("image"))+sum(bool(a.get("image")) for a in d["actors"])+sum(bool(i.get("image")) for i in d["items"]) for d in definitions.values())
        actual_images=sum(name.startswith("xl/media/") for name in names)
        assert actual_images==expected_images,(actual_images,expected_images)
        calc=workbook.find(tag("calcPr"))
        assert calc is not None and calc.get("calcMode")=="autoNoTable","Incorrect calculation settings"
        assert calc.get("iterate") in ("1","true") and calc.get("iterateCount")=="100" and float(calc.get("iterateDelta"))==0.001
        print(f"Verified {len(definitions)} complete SEEF definitions, {len(sheets)} worksheets, {actual_images} embedded images, Excel text limits and package relationships.")

if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("xlsx",type=Path);p.add_argument("definitions",type=Path);p.add_argument("--normalize",action="store_true")
    args=p.parse_args()
    validate(args.xlsx,args.definitions)
    if args.normalize:
        normalize(args.xlsx)
        validate(args.xlsx,args.definitions)
