from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:
 r=E.fromstring(z.read('word/document.xml'));b=r.find('w:body',N)
 rel=E.fromstring(z.read('word/_rels/document.xml.rels'));rels={x.get('Id'):x.get('Target') for x in rel}
 meta={}
 for i,x in enumerate(b):
  s=tx(x)
  if s.startswith('Hình 2.1') and len(s)<180:
   ids=[]
   for j in range(i-1,max(-1,i-7),-1):
    p=b[j];ids=p.xpath('.//a:blip/@r:embed|.//@r:id',namespaces=N)
    if ids:break
   print('FIGURE CAPTION',i,s,'PREVIOUS',j,tx(p),ids)
   if ids:
    target='word/'+rels[ids[0]];img=W/Path(target).name;img.write_bytes(z.read(target));meta['figure']={'caption_index':i,'image_index':j,'target':target,'local':str(img),'relationship':ids[0]};print('FIGURE',meta['figure'])
  if x.tag.endswith('}tbl'):
   rows=[[tx(c) for c in row.findall('w:tc',N)] for row in x.findall('w:tr',N)]
   if rows and 'Ký hiệu' in rows[0]:
    meta['legend']={'index':i,'rows':rows};print('LEGEND',json.dumps(meta['legend'],ensure_ascii=False))
    print('BEFORE',i-1,tx(b[i-1]));print('AFTER',i+1,tx(b[i+1]))
 (W/'source-index.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
