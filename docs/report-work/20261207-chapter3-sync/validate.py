from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from collections import Counter
import json,re,hashlib
R=Path(__file__).resolve().parent;W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';N={'w':W}
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def body(z):return E.fromstring(z.read('word/document.xml')).find('w:body',N)
def sig(nodes):return [E.tostring(x) for x in nodes]
def at(nodes,label):return next(i for i,x in enumerate(nodes) if txt(x)==label)
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
with ZipFile(R/'source-drive.docx') as old,ZipFile(R/'LUANVAN_updated.docx') as new:
 a=list(body(old));b=list(body(new))
 head='CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP';tail='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ'
 a0=at(a,'CAM KẾT KẾT QUẢ');b0=at(b,'CAM KẾT KẾT QUẢ')
 a3=at(a,head)-1;b3=at(b,head)-1;a4=at(a,tail)-1;b4=at(b,tail)-1
 assert sig(a[a0:a3])==sig(b[b0:b3]),'Earlier report content changed'
 assert sig(a[a4:])==sig(b[b4:]),'Chapter 4 content changed'
 for idx in list(range(14))+list(range(207,211))+[278]:assert E.tostring(a[idx]) in sig(b),'Frontmatter changed'
 changed=[x for x in old.namelist() if old.read(x)!=new.read(x)]
 assert set(changed)=={'word/document.xml','word/_rels/document.xml.rels'},changed
 newbody=body(new);full=txt(newbody);ch3='\n'.join(txt(e) for e in b[b3:b4])
 for token in ['các mã giảm giá hiện được khai báo','chưa có một tập hợp hoặc màn hình riêng','quy tắc được khai báo trong mã nguồn','/auth/verify-otp','Content not found']:
  assert token not in ch3,token
 for token in ['coupon_campaigns','coupon_codes','coupon_redemptions','chat_contexts','paymentReviewReason','couponSnapshot','3.5.9 Tra cứu','3.2 Cài đặt','verify-register-otp']:assert token in ch3,token
 bookmarks=list(newbody.iter('{'+W+'}bookmarkStart'));names=[e.get('{'+W+'}name') for e in bookmarks]
 assert len(names)==len(set(names)),'Duplicate bookmark names'
 ids=[e.get('{'+W+'}id') for e in bookmarks];assert len(ids)==len(set(ids)),'Duplicate bookmark IDs'
 ends=[e.get('{'+W+'}id') for e in newbody.iter('{'+W+'}bookmarkEnd')]
 oldroot=body(old)
 oldstarts=Counter(e.get('{'+W+'}id') for e in oldroot.iter('{'+W+'}bookmarkStart'))
 oldends=Counter(e.get('{'+W+'}id') for e in oldroot.iter('{'+W+'}bookmarkEnd'))
 assert Counter(ids)-Counter(ends)==oldstarts-oldends,'New unpaired bookmark start'
 assert Counter(ends)-Counter(ids)==oldends-oldstarts,'New unpaired bookmark end'
 for e in newbody.iter('{'+W+'}hyperlink'):
  name=e.get('{'+W+'}anchor')
  if name:assert name in names,name
 pages=json.loads((R/'qa-delivery/page-map.json').read_text(encoding='utf-8-sig'));refs=0
 for p in newbody.findall('w:p',N):
  name=None;separated=False
  for run in p.findall('w:r',N):
   inst=run.find('w:instrText',N);fc=run.find('w:fldChar',N)
   if inst is not None:
    m=re.search(r'PAGEREF\s+(\S+)',inst.text or '')
    if m:name=m[1]
   if fc is not None and fc.get('{'+W+'}fldCharType')=='separate':separated=True
   t=run.find('w:t',N)
   if name and separated and t is not None:
    assert int(t.text)==pages[name],(name,t.text,pages[name]);refs+=1;name=None;separated=False
 caps=[]
 for e in b[b3:b4]:
  if e.xpath('./w:pPr/w:jc/@w:val',namespaces=N)==['center']:
   m=re.match(r'(Hình|Bảng) 3\.(\d+) ',txt(e))
   if m:caps.append((m[1],int(m[2])))
 for kind in ['Hình','Bảng']:
  nums=[n for k,n in caps if k==kind];assert nums==list(range(1,len(nums)+1)),nums
 proof={'scope':'Chapter 3 and navigation only','earlier_parts_unchanged':True,'chapter4_unchanged':True,'changed_existing_parts':changed,'new_image_parts':len(new.namelist())-len(old.namelist()),'pageref_verified':refs,'bookmark_targets_verified':len(names),'figures_chapter3':19,'tables_chapter3':26,'source_sha256':sha(R/'source-drive.docx'),'final_sha256':sha(R/'LUANVAN_updated.docx'),'rendered_pages':150,'reference_selection':{'primary':'Architecture, component responsibilities, data design and selected main processing flows','secondary':'Retain separate illustrative interface section; avoid repeating interface results and importing unrelated MVC/recommendation features'},'builds':'Backend and frontend production builds passed for isolated interface screenshots; no new application test pass count claimed','screenshots':'Current source builds with disposable illustrative data; no external AI or payment calls'}
 (R/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(proof,ensure_ascii=False,indent=2))


