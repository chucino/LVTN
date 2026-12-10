from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from copy import deepcopy
import pypdfium2 as F
from PIL import Image,ImageDraw
import json,re,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
src=ZipFile(P/'source.docx');out=ZipFile(P/'LUANVAN.docx')
a=E.fromstring(src.read('word/document.xml'));b=E.fromstring(out.read('word/document.xml'))
ab=list(a.find('w:body',N));bb=list(b.find('w:body',N))
rules=json.loads((P/'revisions.json').read_text(encoding='utf8'))
removed=set(rules['remove']);changed={int(i) for i in rules['paragraphs']}|{i for i,_,_ in rules['table_replacements']}
kept=[(i,e) for i,e in enumerate(ab) if i not in removed];assert len(kept)==len(bb)
nav=[];protected=0
for (i,x),y in zip(kept,bb):
 if i in changed:continue
 if shape(x)==shape(y):protected+=1;continue
 assert i in [17,23,28],i
 xx=deepcopy(x);yy=deepcopy(y)
 for el in [xx,yy]:
  for h in el.xpath('.//w:hyperlink',namespaces=N):
   ts=h.xpath('.//w:t',namespaces=N)
   if ts and ts[-1].text and ts[-1].text.isdigit():ts[-1].text='PAGE'
 assert shape(xx)==shape(yy),i
 nav.append(i)
assert [shape(e) for e in a.xpath('.//w:p[w:pPr/w:pStyle]',namespaces=N)]==[shape(e) for e in b.xpath('.//w:p[w:pPr/w:pStyle]',namespaces=N)]
for path in ['.//w:drawing','.//m:oMath','.//w:tblPr','.//w:tblGrid','.//w:trPr','.//w:tcPr','.//w:sectPr','.//w:footnoteReference']:
 assert [shape(e) for e in a.xpath(path,namespaces=N)]==[shape(e) for e in b.xpath(path,namespaces=N)],path
fa=E.fromstring(src.read('word/footnotes.xml'));fb=E.fromstring(out.read('word/footnotes.xml'))
for x,y in zip(fa,fb):
 if x.get(W+'id')!='22':assert shape(x)==shape(y)
 else:assert tx(y)==tx(x).replace('src/modules/chat/chat.service.ts','mã nguồn phân hệ chatbot của NextCode')
assert [n for n in src.namelist() if src.read(n)!=out.read(n)]==['word/footnotes.xml','word/document.xml']
body=b.find('w:body',N);chapter=[];capture=False
for e in body:
 if tx(e)=='CHƯƠNG 1 MÔ TẢ BÀI TOÁN':capture=True
 if tx(e)=='CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP':capture=False
 if capture:chapter.append(tx(e))
assert not re.search(r'lookup_nextcode|chat_contexts|active = true|orderId|expiresAt|/api/|@langchain', '\n'.join(chapter))

final=F.PdfDocument(str(P/'final-qa/LUANVAN.pdf'));draft=F.PdfDocument(str(P/'qa/LUANVAN.pdf'));base=F.PdfDocument(str(P/'baseline/source.pdf'))
assert len(final)==len(draft)
render_changed=[];texts=[]
for i in range(len(final)):
 p=final[i];q=draft[i];tp=p.get_textpage();texts.append(tp.get_text_range());tp.close()
 if p.render(scale=.5).to_pil().tobytes()!=q.render(scale=.5).to_pil().tobytes():
  render_changed.append(i+1);p.render(scale=1.5).to_pil().save(P/f'final-qa/page-{i+1:03}.png')
 p.close();q.close()
assert all(i<=14 or i==75 for i in render_changed),render_changed
def norm(t):return re.sub(r'\s+',' ',re.sub(r'^\s*\d+\s*\r?\n','',t)).strip()
start=next(i for i,t in enumerate(texts) if i>20 and 'CHƯƠNG 3 THIẾT KẾ' in t)
offset=len(base)-len(final);unchanged_later=[]
for i in range(start,len(final)):
 p=base[i+offset];tp=p.get_textpage();old=tp.get_text_range();tp.close();p.close()
 assert norm(texts[i])==norm(old),('later chapter reflow',i+1)
 unchanged_later.append(i+1)
mp=json.loads((P/'final-qa/page-map.json').read_text(encoding='utf-8-sig'));checked=0
for h in b.xpath('.//w:hyperlink',namespaces=N):
 anchor=h.get(W+'anchor');ts=h.xpath('.//w:t',namespaces=N)
 if anchor in mp and mp[anchor]['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():
  assert ts[-1].text==str(mp[anchor]['adjusted']),(anchor,ts[-1].text,mp[anchor]);checked+=1
stats={'verified':True,'pages':len(final),'chapter2_word_reduction_percent':json.loads((P/'validation.json').read_text())['chapter2']['reduction_percent'],
       'unchanged_elements_outside_edits':protected,'navigation_only_changes_outside_scope':nav,
       'headings_figures_tables_citations_formats_preserved':True,'internal_code_identifiers_removed_from_chapters1_2':True,
       'navigation_links_verified':checked,'navigation_render_changes':render_changed,
       'chapter3_onward_page_content_identical_except_page_numbers':len(unchanged_later),
       'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),
       'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest(),
       'final_sha256':hashlib.sha256((P/'LUANVAN.docx').read_bytes()).hexdigest()}
(P/'final-verification.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(stats,ensure_ascii=False,indent=2))
