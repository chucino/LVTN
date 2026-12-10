from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,re
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:
 r=E.fromstring(z.read('word/document.xml'));b=r.find('w:body',N)
 items=[];caps=[]
 for i,x in enumerate(b):
  t=txt(x);kind=E.QName(x).localname
  item={'i':i,'type':kind,'text':t,'drawings':x.xpath('.//a:blip/@r:embed',namespaces={**N,'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'})}
  if kind=='p':
   props=x.find('w:pPr',N);rp=x.find('w:r/w:rPr',N)
   item['pPr']=E.tostring(props,encoding='unicode').split('>')[1:] if props is not None else None
   item['rPr']=E.tostring(rp,encoding='unicode').split('>')[1:] if rp is not None else None
  if i>310 and re.match(r'^(Hình|Bảng)\s+\d|^Bảng\s+PL',t):caps.append(item)
  items.append(item)
 (W/'blocks.json').write_text(json.dumps(items,ensure_ascii=False,indent=2),encoding='utf-8')
 (W/'captions.json').write_text(json.dumps(caps,ensure_ascii=False,indent=2),encoding='utf-8')
 print('CAPTIONS',json.dumps([{'i':v['i'],'text':v['text']} for v in caps],ensure_ascii=False))
 for x in items:
  if x['i']>=1334:print('END',json.dumps(x,ensure_ascii=False))
 print('CLASS',json.dumps([v for v in items if 880<=v['i']<=891],ensure_ascii=False))
