from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import pypdfium2 as F
import json,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
pdf=F.PdfDocument(str(P/'final-qa/LUANVAN.pdf'));draft=F.PdfDocument(str(P/'qa/LUANVAN.pdf'));assert len(pdf)==len(draft)==170
changes=[]
for i in range(len(pdf)):
 p=pdf[i];q=draft[i]
 if p.render(scale=.7).to_pil().tobytes()!=q.render(scale=.7).to_pil().tobytes():
  changes.append(i+1);p.render(scale=1.3).to_pil().save(P/f'final-qa/page-{i+1:03}.png')
 p.close();q.close()
assert all(i in [162,163,164] for i in changes),changes
mp=json.loads((P/'final-qa/page-map.json').read_text(encoding='utf-8-sig'))
with ZipFile(P/'source.docx') as s,ZipFile(P/'LUANVAN.docx') as z:
 assert [n for n in s.namelist() if s.read(n)!=z.read(n)]==['word/document.xml']
 a=E.fromstring(s.read('word/document.xml'));b=E.fromstring(z.read('word/document.xml'))
ab=list(a.find('w:body',N));bb=list(b.find('w:body',N));assert len(ab)==len(bb)
lo=next(i for i,e in enumerate(ab) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');hi=next(i for i,e in enumerate(ab) if tx(e)=='PHẦN III. KẾT LUẬN')
for i,(x,y) in enumerate(zip(ab,bb)):
 if i<lo or i>=hi:assert shape(x)==shape(y),i
count=0
for h in b.xpath('//w:hyperlink',namespaces=N):
 anchor=h.get('{'+N['w']+'}anchor');v=mp.get(anchor);ts=h.xpath('.//w:t',namespaces=N)
 if v and v['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():
  assert ts[-1].text==str(v['adjusted']),(anchor,ts[-1].text,v)
  count+=1
result={'pages':170,'final_formatting_changed_pages':changes,'other_final_pages_identical_to_reviewed_draft':True,'outside_chapter4_preserved':True,'other_docx_parts_preserved':True,'navigation_page_numbers_verified':count,'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest()}
(P/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
zp=P/'Bang_chung_kiem_thu_sau_sua_20261210.zip'
with ZipFile(zp,'w',ZIP_DEFLATED) as z:
 for f in sorted((P.parent/'20261210-fix-review').rglob('*')):
  if f.is_file():z.write(f,'kiem-thu-sau-sua/'+str(f.relative_to(P.parent/'20261210-fix-review')))
 for f in ['changes.json','verification.json']:z.write(P/f,f)
print(json.dumps(result,ensure_ascii=False));print('Evidence bytes:',zp.stat().st_size)
