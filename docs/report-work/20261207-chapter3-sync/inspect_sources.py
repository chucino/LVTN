from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from pypdf import PdfReader
import re,json

R=Path(__file__).resolve().parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
for filename in ['source-drive.docx','reference-primary.docx']:
    with ZipFile(R/filename) as z:
        root=E.fromstring(z.read('word/document.xml'));body=root.find('w:body',N)
        blocks=[{'i':i,'tag':E.QName(e).localname,'style':e.xpath('./w:pPr/w:pStyle/@w:val',namespaces=N),'text':txt(e)} for i,e in enumerate(body)]
        stem=Path(filename).stem
        (R/f'{stem}-blocks.json').write_text(json.dumps(blocks,ensure_ascii=False,indent=2),encoding='utf-8')
        (R/f'{stem}-full.txt').write_text('\n'.join(f"[{b['i']:04d}] [{','.join(b['style'])}] {b['text']}" for b in blocks),encoding='utf-8')
        heads=[b for b in blocks if b['style'] and re.search('heading|[123]$',b['style'][0],re.I)]
        (R/f'{stem}-headings.txt').write_text('\n'.join(f"{b['i']:04d} {b['style']}: {b['text']}" for b in heads),encoding='utf-8')
        print(filename,len(blocks),'blocks',len(heads),'headings')
reader=PdfReader(R/'reference-secondary.pdf')
pages=[{'page':i+1,'text':p.extract_text() or ''} for i,p in enumerate(reader.pages)]
(R/'reference-secondary-pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2),encoding='utf-8')
(R/'reference-secondary-full.txt').write_text('\n'.join(f"\n[PAGE {p['page']}]\n{p['text']}" for p in pages),encoding='utf-8')
print('PDF',len(pages),'pages')
for p in pages:
    if 'THIẾT KẾ VÀ CÀI ĐẶT' in p['text'].upper() or 'CHƯƠNG 3' in p['text'].upper():
        print('Possible chapter 3 PDF page:',p['page'],p['text'][:120].replace('\n',' '))
