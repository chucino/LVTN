from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from difflib import SequenceMatcher,unified_diff
import json
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def parse(name):
 with ZipFile(W/name) as z:
  root=E.fromstring(z.read('word/document.xml'))
  return z.namelist(),root.find('w:body',N)
def text(b):return ''.join(b.xpath('.//w:t/text()',namespaces=N))
_,a=parse('source.docx');_,b=parse('latest-source.docx')
at=[text(x) for x in a];bt=[text(x) for x in b]
print('blocks',len(a),len(b))
out=[]
for tag,i,j,k,l in SequenceMatcher(a=at,b=bt,autojunk=False).get_opcodes():
 if tag=='equal':continue
 entry={'tag':tag,'old_range':[i,j],'new_range':[k,l],'old':at[i:j],'new':bt[k:l]}
 out.append(entry)
 print(tag,i,j,k,l)
 print('BEFORE',json.dumps(at[i:j],ensure_ascii=False)[:1200])
 print('AFTER',json.dumps(bt[k:l],ensure_ascii=False)[:1200])
(W/'concurrent-changes.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
for label,body in [('old',a),('new',b)]:
 for i,x in enumerate(body):
  if x.tag.endswith('}tbl') and 'KT01' in text(x) and 'KT66' in text(x):
   print(label,'cases table',i,'rows',len(x.findall('w:tr',N)))
   (W/(label+'-cases.xml')).write_bytes(E.tostring(x))
