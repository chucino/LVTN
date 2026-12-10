from pathlib import Path
from lxml import etree as E
from zipfile import ZipFile
import json
W=Path(__file__).parent
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(W/'source.docx') as z: root=E.fromstring(z.read('word/document.xml'))
body=root.find('w:body',ns)
blocks=[]
for i,b in enumerate(body):
    if b.tag.endswith('}tbl'):
        rows=[[[''.join(p.itertext()) if False else ''.join(p.xpath('.//w:t/text()',namespaces=ns)) for p in c.findall('w:p',ns)] for c in r.findall('w:tc',ns)] for r in b.findall('w:tr',ns)]
        blocks.append({'i':i,'type':'table','rows':rows})
    else: blocks.append({'i':i,'type':'p','text':''.join(b.xpath('.//w:t/text()',namespaces=ns))})
(W/'blocks.json').write_text(json.dumps(blocks,ensure_ascii=False,indent=2),encoding='utf-8')
starts=[b['i'] for b in blocks if b['type']=='p' and 'CHƯƠNG 4' in b['text']]
print('chapter 4 starts',starts)
start=starts[-1]
(W/'chapter4.json').write_text(json.dumps([b for b in blocks if b['i']>=start],ensure_ascii=False,indent=2),encoding='utf-8')
for b in blocks:
    if b['i']>=start:
        print(json.dumps(b,ensure_ascii=False))
