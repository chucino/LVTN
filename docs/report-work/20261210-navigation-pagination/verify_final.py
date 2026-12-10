from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,re,hashlib
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
def q(s):return '{'+N['w']+'}'+s
paths=[W/'source.docx',W/'LUANVAN_dong_bo_muc_luc_va_so_trang.docx'];roots=[];packages=[]
for p in paths:
 with ZipFile(p) as z:
  assert z.testzip() is None
  packages.append({n:z.read(n) for n in z.namelist()});roots.append(E.fromstring(z.read('word/document.xml')))
source_b=roots[0].find('w:body',N);final_b=roots[1].find('w:body',N)
titles=['MỤC LỤC','DANH MỤC BẢNG','DANH MỤC HÌNH','CAM KẾT KẾT QUẢ']
points=[next(i for i,p in enumerate(source_b) if tx(p)==s) for s in titles]
def before(i):
 while i>0 and source_b[i-1].tag==q('bookmarkStart'):i-=1
 return i
excluded=set()
for a,c in zip(points[:-1],points[1:]):excluded.update(range(a+1,before(c)))
expected=[tx(x) for i,x in enumerate(source_b) if i not in excluded]
actual=[tx(x) for x in final_b if not x.xpath('./w:hyperlink[starts-with(@w:anchor,"nc_fmt_")]',namespaces=N)]
assert actual==expected,'An original content string changed'
for tag in ['tbl','oMath']:
 ns='m' if tag=='oMath' else 'w';aa=roots[0].xpath('//'+ns+':'+tag,namespaces=N);bb=roots[1].xpath('//'+ns+':'+tag,namespaces=N)
 assert [E.tostring(x) for x in aa]==[E.tostring(x) for x in bb],tag
for name,data in packages[0].items():
 if name not in ['word/document.xml','word/_rels/document.xml.rels','[Content_Types].xml']:assert packages[1][name]==data,name
manifest=json.loads((W/'navigation-manifest.json').read_text(encoding='utf-8'));page_map=json.loads((W/'final-qa/page-map.json').read_text(encoding='utf-8-sig'))
names=roots[1].xpath('//w:bookmarkStart/@w:name',namespaces=N);assert len(names)==len(set(names))
ids=roots[1].xpath('//w:bookmarkStart/@w:id',namespaces=N);assert len(ids)==len(set(ids))
for item in manifest['headings']+manifest['captions']:
 link=roots[1].xpath('//w:hyperlink[@w:anchor=$anchor]',namespaces=N,anchor=item['anchor']);assert len(link)==1
 assert tx(link[0])==item['text'];assert item['anchor'] in names
 if item.get('numbered',True):
  p=link[0].getparent();val=tx(p.find('w:fldSimple',N));assert val==str(page_map[item['anchor']]['number'])
layout=json.loads((W/'final-qa/layout-review.json').read_text(encoding='utf-8'))
assert not layout['footer_issues'] and not layout['navigation_field_errors'] and not layout['out_of_bounds']
assert layout['first_number']=='1'
proof={'all_original_body_text_unchanged':True,'all_table_contents_and_formats_identical':True,'all_equations_identical':True,'all_original_non_navigation_parts_preserved':True,'all_navigation_titles_match_body':True,'all_navigation_page_numbers_match_render':True,'footer_numbers_verified_on_every_page':True,'pages':layout['pages'],'main_first_number':layout['first_number'],'main_last_number':layout['last_number'],'physical_start_page':layout['numbering_starts_at_physical_page'],'navigation_counts':manifest['navigation_counts'],'sha256':hashlib.sha256(paths[1].read_bytes()).hexdigest()}
(W/'final-verification.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(proof,ensure_ascii=False))
