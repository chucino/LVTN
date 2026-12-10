from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
import json,re
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
mp=json.loads((P/'qa/page-map.json').read_text(encoding='utf-8-sig'))
texts=json.loads((P/'qa/page-text.json').read_text(encoding='utf-8'))
with ZipFile(P/'LUANVAN.docx') as z:
 infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);updates=[]
for link in r.xpath('//w:hyperlink',namespaces=N):
 anchor=link.get('{'+N['w']+'}anchor')
 if anchor not in mp:continue
 page=mp[anchor]
 if page<18:continue
 num=str(page-17)
 result=False
 for run in link.findall('w:r',N):
  fld=run.find('w:fldChar',N)
  if fld is not None:
   kind=fld.get('{'+N['w']+'}fldCharType')
   if kind=='separate':result=True
   elif kind=='end':result=False
  if result:
   for t in run.findall('w:t',N):
    if t.text and t.text.isdigit() and t.text!=num:
     updates.append([anchor,t.text,num]);t.text=num
if updates:
 parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
 with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
  for info in infos:z.writestr(info,parts[info.filename])
(P/'navigation-check.json').write_text(json.dumps(updates,indent=2),encoding='utf-8')
print('Navigation cache updates:',len(updates));print(updates[:8])
