from pathlib import Path
from lxml import etree as E
from zipfile import ZipFile
from PIL import Image
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
W=Path(__file__).parent
with ZipFile(W/'source.docx') as z:
 root=E.fromstring(z.read('word/document.xml')); body=root.find('w:body',N)
 table=body[1053]
 for i in [1,3,8,23,65]:
  row=table.findall('w:tr',N)[i]
  for ci in [2,3,4,5]:
   for p in row.findall('w:tc',N)[ci].findall('w:p',N):
    print('row',i,'col',ci,'RUNS',[(r.xpath('string(.)')[:60],E.tostring(r.find('w:rPr',N)).decode()[-200:] if r.find('w:rPr',N) is not None else '') for r in p.findall('w:r',N)])
 for i in [1061,1063]: print('FIG',i,E.tostring(body[i]).decode()[:6000])
 print('All media',len([n for n in z.namelist() if n.startswith('word/media/')]))
for p in (W/'browser').glob('*.png'):
 with Image.open(p) as im: print(p.name,im.size)
