from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import pypdfium2 as F
import json,hashlib,re
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
def norm(t):return re.sub(r'\s+',' ',re.sub(r'^\s*\d+\s*','',t)).strip()
pdf=F.PdfDocument(str(P/'final-qa/LUANVAN.pdf'));draft=F.PdfDocument(str(P/'qa/LUANVAN.pdf'));base=F.PdfDocument(str(P.parent/'20261210-ch4-postfix/final-qa/LUANVAN.pdf'))
assert len(pdf)==len(draft)==150 and len(base)==170
changed=[];prefix=[];suffix=[]
for i in range(len(pdf)):
 p=pdf[i];q=draft[i]
 if p.render(scale=.7).to_pil().tobytes()!=q.render(scale=.7).to_pil().tobytes():
  changed.append(i+1);p.render(scale=1.3).to_pil().save(P/f'final-qa/page-{i+1:03}.png')
 if i<126 and not 4<=i+1<=14:
  assert p.render(scale=.7).to_pil().tobytes()==base[i].render(scale=.7).to_pil().tobytes(),('prefix layout',i+1)
  prefix.append(i+1)
 if i>=144:
  t=p.get_textpage();u=base[i+20].get_textpage();assert norm(t.get_text_range())==norm(u.get_text_range()),('suffix text',i+1);t.close();u.close()
  x=p.render(scale=.7).to_pil();y=base[i+20].render(scale=.7).to_pil();assert x.crop((0,0,x.width,x.height-55)).tobytes()==y.crop((0,0,y.width,y.height-55)).tobytes(),('suffix layout',i+1);suffix.append(i+1)
 p.close();q.close()
assert all(i<=14 for i in changed),changed
mp=json.loads((P/'final-qa/page-map.json').read_text(encoding='utf-8-sig'))
with ZipFile(P/'source.docx') as s,ZipFile(P/'LUANVAN.docx') as z:
 assert [n for n in s.namelist() if s.read(n)!=z.read(n)]==['word/document.xml']
 a=E.fromstring(s.read('word/document.xml'));b=E.fromstring(z.read('word/document.xml'))
ab=list(a.find('w:body',N));bb=list(b.find('w:body',N));lo=next(i for i,e in enumerate(ab) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');ea=next(i for i,e in enumerate(ab) if tx(e)=='PHẦN III. KẾT LUẬN');eb=next(i for i,e in enumerate(bb) if tx(e)=='PHẦN III. KẾT LUẬN')
nav=[]
for i,x,y in [(i,x,bb[i]) for i,x in enumerate(ab[:lo])]+[(i+ea,x,y) for i,(x,y) in enumerate(zip(ab[ea:],bb[eb:]))]:
 if shape(x)==shape(y):continue
 xx=deepcopy(x);yy=deepcopy(y)
 for el in [xx,yy]:
  for h in el.xpath('.//w:hyperlink',namespaces=N):
   ts=h.xpath('.//w:t',namespaces=N)
   if ts and ts[-1].text and ts[-1].text.isdigit():ts[-1].text='PAGE'
 assert shape(xx)==shape(yy),i
 nav.append(i)
assert len(ab)-ea==len(bb)-eb
count=0
for h in b.xpath('//w:hyperlink',namespaces=N):
 v=mp.get(h.get('{'+N['w']+'}anchor'));ts=h.xpath('.//w:t',namespaces=N)
 if v and v['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():assert ts[-1].text==str(v['adjusted']);count+=1
tables=[e for e in bb[lo:eb] if e.tag.endswith('}tbl')];assert [len(t.findall('w:tr',N)) for t in tables]==[6,26,39,23]
assert [tx(row.findall('w:tc',N)[0]) for row in tables[2].findall('w:tr',N)[1:]]==[f'KT{i:02}' for i in range(1,39)]
assert [tx(c) for c in tables[3].findall('w:tr',N)[-1].findall('w:tc',N)]==['Tổng cộng','-','38','38','0']
result={'pages':150,'previous_pages':170,'chapter4_pages':18,'previous_chapter4_pages':38,'representative_cases':38,'scenarios':21,'use_cases':25,'all_83_old_cases_audited':True,'known_extended_failed_checks':2,'final_cached_navigation_changed_pages':changed,'cached_page_numbers_verified':count,'unchanged_prefix_pages_verified':prefix,'unchanged_suffix_pages_except_footer_verified':suffix,'outside_chapter4_changes':'cached navigation page numbers only','navigation_body_indices':nav,'changed_chapter_pages_visually_reviewed':list(range(127,145)),'table_layout_preserved':True,'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest(),'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest()}
(P/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
zp=P/'Ra_soat_kiem_thu_NextCode_20261210.zip'
with ZipFile(zp,'w',ZIP_DEFLATED) as z:
 for f in sorted(P.rglob('*')):
  if not f.is_file() or f==zp:continue
  rel=f.relative_to(P)
  if rel.parts[0] in ['qa','final-qa'] or f.name.startswith('reference') or f.suffix=='.docx':continue
  z.write(f,P.name+'/'+str(rel))
 for f in sorted((P.parent/'20261210-ch4-execution/browser').rglob('*')):
  if f.is_file():z.write(f,'20261210-ch4-execution/browser/'+str(f.relative_to(P.parent/'20261210-ch4-execution/browser')))
 for f in sorted((P.parent/'20261210-fix-review/enrollment-check').rglob('*')):
  if f.is_file():z.write(f,'20261210-fix-review/enrollment-check/'+str(f.relative_to(P.parent/'20261210-fix-review/enrollment-check')))
print(json.dumps({k:v for k,v in result.items() if not isinstance(v,list)},ensure_ascii=False));print('Changed navigation pages:',changed);print('Evidence ZIP bytes:',zp.stat().st_size)
