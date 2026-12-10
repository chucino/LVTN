from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def txt(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:old=E.fromstring(z.read('word/document.xml'))
with ZipFile(W/'latest-source.docx') as z:
 root=E.fromstring(z.read('word/document.xml'));body=root.find('w:body',N)
 print('BODY',len(body),'OLD',len(old.find('w:body',N)))
 changes=[]
 for i,(a,b) in enumerate(zip(old.find('w:body',N),body)):
  if E.tostring(a)!=E.tostring(b):changes.append({'i':i,'text_changed':txt(a)!=txt(b),'before':txt(a)[-400:],'after':txt(b)[-400:]})
 print('DIFF',json.dumps(changes,ensure_ascii=False))
 for i in [303,307,312,320,1214,1216,1218,1219,1220,1232,1298,1303,1304,1320,1333,1334]:
  x=body[i];print('PATTERN',i,txt(x)[:80],E.tostring(x.find('w:pPr',N),encoding='unicode').split('>')[1:] if x.find('w:pPr',N) is not None else '')
 for i,x in enumerate(body):
  if E.QName(x).localname=='p' and txt(x).startswith(('PHẦN I','PHẦN II')):
   print('PART',i,txt(x))
 print('SECTION', E.tostring(body[-1],encoding='unicode').split('>')[1:])
 with ZipFile(W/'reference.docx') as r:
  rb=E.fromstring(r.read('word/document.xml')).find('w:body',N)
  for i in [685,687,688,706,707,718,719,721,805]:
   print('REFERENCE',i,txt(rb[i])[:100],E.tostring(rb[i].find('w:pPr',N),encoding='unicode').split('>')[1:])
