from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,copy,hashlib
from revisions import R,TABLE
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def txt(p):return ''.join(p.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:entries={i.filename:(i,z.read(i.filename)) for i in z.infolist()}
root=E.fromstring(entries['word/document.xml'][1]);b=root.find('w:body',N)
scope=json.loads((W/'scope.json').read_text());assert scope=={'start':1216,'end':1307}
changes=[]
def replace(p,new,where):
 old=txt(p);assert old!=new,where
 assert not p.xpath('.//w:instrText|.//w:fldChar|.//w:drawing|.//w:hyperlink',namespaces=N),where
 ts=p.xpath('.//w:t',namespaces=N);assert ts,where
 # Keep every run and its properties. Retain any unchanged prefix (bullet/label).
 common=0
 for x,y in zip(old,new):
  if x!=y:break
  common+=1
 consumed=0;remaining=new
 for j,t in enumerate(ts):
  oldtext=t.text or '';length=len(oldtext)
  if consumed+length<=common:
   remaining=remaining[length:]
  else:
   count=length if j<len(ts)-1 else len(remaining)
   t.text,remaining=remaining[:count],remaining[count:]
  consumed+=length
  if (t.text or '').startswith(' ') or (t.text or '').endswith(' '):t.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
 assert not remaining and txt(p)==new,where
 changes.append({'location':where,'before':old,'after':new})
for i,new in R.items():
 assert scope['start']<=i<scope['end']
 replace(b[i],new,f'body/{i}')
rows=b[1305].findall('w:tr',N)
assert len(rows)==6
for (ri,ci),new in TABLE.items():
 ps=rows[ri].findall('w:tc',N)[ci].findall('w:p',N);assert len(ps)==1
 replace(ps[0],new,f'risk-table/row{ri}/col{ci}')
entries['word/document.xml']=(entries['word/document.xml'][0],E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True))
out=W/'LUANVAN_muc_4_1_4_2.docx'
with ZipFile(out,'w') as z:
 for info,data in entries.values():z.writestr(info,data)
(W/'changes.json').write_text(json.dumps(changes,ensure_ascii=False,indent=2),encoding='utf-8')
print('Edited passages:',len(changes),'SHA256:',hashlib.sha256(out.read_bytes()).hexdigest())
