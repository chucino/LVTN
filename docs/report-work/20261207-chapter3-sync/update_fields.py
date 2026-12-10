from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from copy import copy
import json, re

R=Path(__file__).resolve().parent
F=R/'LUANVAN_updated.docx'
pages=json.loads((R/'qa-first/page-map.json').read_text(encoding='utf-8-sig'))
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';N={'w':W}
with ZipFile(F) as z:
    raw=z.read('word/document.xml');root=E.fromstring(raw);count=0
    for p in root.findall('.//w:p',N):
        active=None;separated=False
        for r in p.findall('w:r',N):
            instr=r.find('w:instrText',N);fc=r.find('w:fldChar',N)
            if instr is not None:
                m=re.search(r'PAGEREF\s+(\S+)',instr.text or '')
                if m:active=m[1]
            if fc is not None and fc.get('{'+W+'}fldCharType')=='separate':separated=True
            if active and separated:
                t=r.find('w:t',N)
                if t is not None:
                    assert active in pages,active
                    t.text=str(pages[active]);count+=1;active=None;separated=False
    patched=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
    tmp=R/'fields-temp.docx'
    with ZipFile(tmp,'w') as out:
        for info in z.infolist():out.writestr(copy(info),patched if info.filename=='word/document.xml' else z.read(info.filename))
tmp.replace(F)
print('Refreshed PAGEREF cached pages using Word pagination:',count)

