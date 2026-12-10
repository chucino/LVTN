from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,re
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}; T='{'+N['w']+'}'
path=W/'LUANVAN_ra_soat_kiem_thu.docx'
page_map=json.loads((W/'qa/page-map.json').read_text(encoding='utf-8-sig'))
with ZipFile(path) as z: entries={i.filename:(i,z.read(i.filename)) for i in z.infolist()}
root=E.fromstring(entries['word/document.xml'][1]);changes=[];missing=[]
for p in root.xpath('.//w:p',namespaces=N):
 instr=''.join(p.xpath('.//w:instrText/text()',namespaces=N))
 m=re.search(r'PAGEREF\s+(\S+)',instr)
 if not m:continue
 name=m[1]
 if name not in page_map:missing.append(name);continue
 nodes=[];inside=False
 for r in p.iter():
  if r.tag==T+'fldChar':
   if r.get(T+'fldCharType')=='separate':inside=True
   elif r.get(T+'fldCharType')=='end':inside=False
  elif inside and r.tag==T+'t':nodes.append(r)
 if not nodes:continue
 before=''.join(t.text or '' for t in nodes);after=str(page_map[name])
 if before!=after:
  nodes[0].text=after
  for t in nodes[1:]:t.text=''
  changes.append({'bookmark':name,'before':before,'after':after})
(W/'preexisting-missing-page-references.json').write_text(json.dumps(missing,ensure_ascii=False,indent=2),encoding='utf-8')
entries['word/document.xml']=(entries['word/document.xml'][0],E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True))
with ZipFile(path,'w') as z:
 for i,b in entries.values():z.writestr(i,b)
(W/'cached-page-updates.json').write_text(json.dumps(changes,ensure_ascii=False,indent=2),encoding='utf-8')
print('Refreshed cached page references:',len(changes))
