"""Refresh immutable source values from the canonical association CSV."""
from pathlib import Path
import csv
from openpyxl import load_workbook
root=Path(__file__).resolve().parents[1]
rows={r['association_id']:r['true_value'] for r in csv.DictReader((root/'collection/Item_Identity_Associations.csv').open())}
path=root/'collection/Symbaroum Encounter Item Identity Associations.xlsx'
wb=load_workbook(path);sh=wb['Associations'] if 'Associations' in wb.sheetnames else wb.active
for row in sh.iter_rows():
 names=[str(c.value or '').strip().lower().replace(' ','_') for c in row]
 if 'association_id' in names:
  header={k:i for i,k in enumerate(names)};first=row[0].row+1;break
changed=False
for row in sh.iter_rows(min_row=first):
 key=row[header['association_id']].value
 if key in rows and row[header['true_value']].value!=rows[key]:
  row[header['true_value']].value=rows[key];changed=True
if changed:wb.save(path)
