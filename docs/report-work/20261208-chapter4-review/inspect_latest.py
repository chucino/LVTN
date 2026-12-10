from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from difflib import SequenceMatcher
import json
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
def read(name):
 with ZipFile(W/name) as z:return E.fromstring(z.read('word/document.xml')).find('w:body',N)
def text(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
a=read('source.docx');b=read('latest-source.docx')
mapping={}
for tag,i,j,k,l in SequenceMatcher(a=[text(x) for x in a],b=[text(x) for x in b],autojunk=False).get_opcodes():
 if tag=='equal':mapping.update({i+n:k+n for n in range(j-i)})
for old in [292,1051,1053,1056,1058,1060,1061,1062,1063]:
 print('MAP',old,mapping.get(old))
 if old not in mapping:
  t=text(a[old]);matches=[i for i,x in enumerate(b) if text(x).startswith(t) and t]
  print('matches',matches)
for i in range(1313,len(b)):
 x=b[i]
 print(i,E.QName(x).localname,text(x)[:170],x.xpath('.//a:blip/@r:embed',namespaces=N))
ar=a[1053].findall('w:tr',N);br=b[1318].findall('w:tr',N)
for i,(x,y) in enumerate(zip(ar,br)):
 for k,(u,v) in enumerate(zip(x.findall('w:tc',N),y.findall('w:tc',N))):
  if [text(p) for p in u.findall('w:p',N)]!=[text(p) for p in v.findall('w:p',N)]:print('cell changed',i,k)
print('Latest ch4 fields',b[1318].xpath('count(.//w:instrText)',namespaces=N))
(W/'body-index-map.json').write_text(json.dumps(mapping,indent=2),encoding='utf-8')
