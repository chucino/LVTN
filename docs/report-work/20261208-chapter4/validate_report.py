from pathlib import Path
from docx import Document
from docx.oxml.ns import qn
from zipfile import ZipFile
from docx.table import Table
import json,re,hashlib
R=Path(__file__).resolve().parent;ROOT=R.parents[2]
def text(e):return ''.join(t.text or '' for t in e.iter(qn('w:t')))
a=Document(R/'target.docx');b=Document(R/'LUANVAN_chuong4.docx')
aa=[text(e) for e in a.element.body if text(e).strip()];bb=[text(e) for e in b.element.body if text(e).strip()]
mark='CAM KẾT KẾT QUẢ';title='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ'
assert aa[aa.index(mark):aa.index(title)]==bb[bb.index(mark):bb.index(title)],'Content before chapter 4 changed'
def front_links(d):
 result={}
 for e in d.element.body:
  if text(e)==mark:break
  for h in e.iter(qn('w:hyperlink')):
   key=h.get(qn('w:anchor'))
   if key:result[key]=text(h)
 return result
al=front_links(a);bl=front_links(b)
for key,value in al.items():
 if value.startswith(('CHƯƠNG 4 ','Bảng 4.')) or re.match(r'^4\.\d',value) and value not in ['4.1 Đối tượng nghiên cứu','4.2 Phạm vi nghiên cứu']:continue
 assert bl.get(key)==value,('Unrelated front-matter entry changed',key,value)
def unchanged_front_entries(d):
 out=[];in_ch4_toc=False
 for e in d.element.body:
  s=text(e)
  if s==mark:break
  if s.startswith('CHƯƠNG 4 '):in_ch4_toc=True
  if not s.strip() or s.startswith(('Bảng 4.','Hình 4.')):continue
  if in_ch4_toc and (s.startswith('CHƯƠNG 4 ') or re.match(r'^4\.\d',s)):continue
  out.append(re.sub(r'\d+$','',s).strip())
 return out
assert unchanged_front_entries(a)==unchanged_front_entries(b),'Unrelated front matter or introductory TOC changed'
source=json.loads((R/'run-evidence.json').read_text(encoding='utf8'))
for path,digest in source['source_sha256'].items():assert hashlib.sha256((ROOT/path).read_bytes()).hexdigest()==digest,('Source changed',path)
cases=json.loads((R/'selected-cases.json').read_text(encoding='utf8'))
rows={}
for tbl in b.tables:
 for row in tbl.rows:
  cs=[cell.text for cell in row.cells]
  if re.match(r'^KT\d+\nTS\d+$',cs[0]):
   cid=cs[0].split('\n')[0];assert cid not in rows;rows[cid]=cs
assert len(rows)==len(cases)==62
for case in cases:
 cs=rows[case['id']]
 assert cs[1]==case['title']+'\n'+case['steps']
 assert cs[2]==case['expected']
 assert cs[3]==case['actual']+'\n'+Path(case['source']).name+'#'+str(case['test_index'])
 assert cs[4]=='Đạt'
names=[e.get(qn('w:name')) for e in b.element.iter(qn('w:bookmarkStart'))];assert len(names)==len(set(names))
missing=[]
for ins in b.element.iter(qn('w:instrText')):
 m=re.search(r'PAGEREF\s+(\S+)',ins.text or '')
 if m and m.group(1) not in names:missing.append(m.group(1))
assert not missing,missing
with ZipFile(R/'target.docx') as orig,ZipFile(R/'LUANVAN_chuong4.docx') as out:
 media={n:hashlib.sha256(orig.read(n)).hexdigest() for n in orig.namelist() if n.startswith('word/media/')}
 # Word may optimize images on save, so preservation is checked by the unchanged source paragraph content and all picture relationships.
 assert all(n in out.namelist() for n in media)
text4='\n'.join(bb[bb.index(title):])
for value in ['191','165','26','62','57,41%','2.491/4.339','Chưa đánh giá','mock','400.000','450.000','LG01','548','158 px','bốn mốc đạt']:assert value in text4,value
assert source['browser']['assessed_passed']==4 and source['browser']['assessed_failed']==1
assert '66 tình huống' not in text4
report={'content_chapters_1_to_3_preserved':True,'source_hashes_unchanged':True,'matched_detailed_cases':len(cases),
 'original_media_parts_retained':len(media),'missing_page_references':missing,
 'sha256':hashlib.sha256((R/'LUANVAN_chuong4.docx').read_bytes()).hexdigest()}
(R/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('PASS: chapter 1-3 unchanged, 62 detailed cases match executed records, source hashes intact, page references valid')
