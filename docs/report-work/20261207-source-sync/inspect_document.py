from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json

R=Path(__file__).resolve().parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def txt(e): return ''.join(e.itertext()) if False else ''.join(e.xpath('.//w:t/text()',namespaces=N))
with ZipFile(R/'source-drive.docx') as z:
    root=E.fromstring(z.read('word/document.xml'))
    body=root.find('w:body',N)
    rows=[]
    for i,e in enumerate(body):
        style=e.xpath('./w:pPr/w:pStyle/@w:val',namespaces=N)
        rows.append({'i':i,'tag':E.QName(e).localname,'style':style[0] if style else '', 'text':txt(e)})
    (R/'source-blocks.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    (R/'source-full.txt').write_text('\n'.join(f"[{r['i']:04d}] [{r['tag']}:{r['style']}] {r['text']}" for r in rows),encoding='utf-8')
    print('Blocks',len(rows),'Text characters',sum(len(r['text']) for r in rows),'Package parts',len(z.namelist()))
    for r in rows:
        if r['style'] or any(k in r['text'] for k in ['PHẦN I','PHẦN II','CHƯƠNG 1','CHƯƠNG 2','CHƯƠNG 3','CHƯƠNG 4']):
            print(f"{r['i']:04d} {r['style']}: {r['text'][:170]}")
