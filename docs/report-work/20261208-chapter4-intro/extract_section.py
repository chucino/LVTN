from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(W/'source.docx') as z:r=E.fromstring(z.read('word/document.xml'))
b=r.find('w:body',N)
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
start=max(i for i,x in enumerate(b) if txt(x)=='4.1 Giới thiệu')
end=next(i for i in range(start+1,len(b)) if txt(b[i])=='4.3 Kịch bản kiểm thử')
out=[]
for i in range(start,end):
 x=b[i]
 if x.tag.endswith('}tbl'):
  row={'i':i,'type':'table','rows':[[[txt(p) for p in c.findall('w:p',N)] for c in t.findall('w:tc',N)] for t in x.findall('w:tr',N)]}
 else:row={'i':i,'type':E.QName(x).localname,'text':txt(x)}
 out.append(row);print(json.dumps(row,ensure_ascii=False))
(W/'section.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'scope.json').write_text(json.dumps({'start':start,'end':end}),encoding='utf-8')
