from pathlib import Path
from zipfile import ZipFile
from copy import deepcopy,copy
from lxml import etree as E
from PIL import Image
import re,json,hashlib
from content import *
import diagrams
R=Path(__file__).resolve().parent
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
N={'w':W,'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','a':'http://schemas.openxmlformats.org/drawingml/2006/main','pic':'http://schemas.openxmlformats.org/drawingml/2006/picture'}
REL='http://schemas.openxmlformats.org/package/2006/relationships'
def q(s):return '{'+W+'}'+s
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def replace(p,value):
 ts=p.findall('.//w:t',N);assert ts;ts[0].text=value
 for t in ts[1:]:t.text=''
 return p
def clone(p,value):
 x=E.Element(q('p'));pp=p.find('w:pPr',N)
 if pp is not None:x.append(deepcopy(pp))
 r=E.SubElement(x,q('r'));rp=p.find('.//w:rPr',N)
 if rp is not None:r.append(deepcopy(rp))
 E.SubElement(r,q('t')).text=value
 return x
def cell(tc,value):
 p=tc.find('w:p',N)
 for x in list(tc):
  if x.tag!=q('tcPr'):tc.remove(x)
 tc.append(clone(p,value))
def setprop(p,name,value='1'):
 pp=p.find('w:pPr',N)
 if pp is None:pp=E.SubElement(p,q('pPr'))
 x=pp.find('w:'+name,N)
 if x is None:x=E.SubElement(pp,q(name))
 x.set(q('val'),value)

with ZipFile(R/'source-drive.docx') as z:
 root=E.fromstring(z.read('word/document.xml'));body=root.find('w:body',N);blocks=list(body)
 rels=E.fromstring(z.read('word/_rels/document.xml.rels'));images={};new=[]
 bookmark_id=max(int(e.get(q('id'))) for e in root.iter(q('bookmarkStart')))+100
 drawing_id=max(int(e.get('id')) for e in root.findall('.//wp:docPr',N))+10
 def mark(p):
  global bookmark_id
  bm=E.Element(q('bookmarkStart'),{q('id'):str(bookmark_id),q('name'):f'nc_ch3_{bookmark_id}'})
  be=E.Element(q('bookmarkEnd'),{q('id'):str(bookmark_id)})
  p.insert(1 if p.find('w:pPr',N) is not None else 0,bm);p.append(be);bookmark_id+=1
  return bm.get(q('name'))
 def anchor(p):
  b=p.find('w:bookmarkStart',N)
  if b is not None:return b.get(q('name'))
  prev=p.getprevious()
  if prev is not None and prev.tag==q('bookmarkStart'):return prev.get(q('name'))
  return mark(p)
 def make(kind,value):
  if kind in ['body','h2','h3','caption']:
   peer=blocks[829 if kind=='body' else 831 if kind=='h2' else 833 if kind=='h3' else 837]
   p=clone(peer,value)
   if kind in ['h2','h3','caption']:mark(p)
   return [p]
  if kind=='fig':
   path,label=value;return [picture(path),*make('caption',label)]
  if kind=='table':
   label,rows=value;t=deepcopy(blocks[906]);rr=t.findall('w:tr',N)
   for row in rr[1:]:t.remove(row)
   for vals in rows:
    row=deepcopy(rr[1])
    for tc,v in zip(row.findall('w:tc',N),vals):cell(tc,v)
    t.append(row)
   for p in t.findall('.//w:p',N):setprop(p,'keepNext','0')
   for p in t.find('w:tr',N).findall('.//w:p',N):setprop(p,'keepNext')
   cap=make('caption',label)[0];setprop(cap,'keepNext');return [cap,t]
  raise ValueError(kind)
 def picture(path):
  global drawing_id
  f=R/path;assert f.exists(),path
  p=deepcopy(blocks[835]);assert p.findall('.//a:blip',N),'Missing image template'
  for b in p.findall('.//w:bookmarkStart',N)+p.findall('.//w:bookmarkEnd',N):b.getparent().remove(b)
  rid=f'rIdChapter3Img{len(images)+1}';target=f'media/ch3-{f.stem}.png'
  assert target not in images
  images[target]=f.read_bytes()
  E.SubElement(rels,'{'+REL+'}Relationship',Id=rid,Type=N['r']+'/image',Target=target)
  for b in p.findall('.//a:blip',N):b.set('{'+N['r']+'}embed',rid)
  w,h=Image.open(f).size;cx=5900000;cy=int(cx*h/w)
  if cy>7000000:cx=int(cx*7000000/cy);cy=7000000
  for e in p.findall('.//wp:extent',N)+p.findall('.//a:xfrm/a:ext',N):e.set('cx',str(cx));e.set('cy',str(cy))
  for e in p.findall('.//wp:docPr',N):e.set('id',str(drawing_id));e.set('name',f.stem);e.set('descr',f.stem+' – NextCode')
  for e in p.findall('.//pic:cNvPr',N):e.set('id',str(drawing_id));e.set('name',f.stem)
  drawing_id+=1;setprop(p,'keepNext');return p
 def seq(values):return [node for kind,v in values for node in make(kind,v)]
 def insert_after(old,nodes):
  idx=list(body).index(old)
  for j,x in enumerate(nodes):body.insert(idx+j+1,x)
 def swap(first,last,nodes):
  current=list(body);idx=current.index(first)
  for e in current[idx:current.index(last)+1]:body.remove(e)
  for j,x in enumerate(nodes):body.insert(idx+j,x)
 for i,value in REPLACE.items():replace(blocks[i],value)
 swap(blocks[848],blocks[877],seq(COMPONENTS))
 # Updated architecture and payment flow, current public and management screens.
 for idx,path in {835:'architecture.png',1025:'screens/login.png',1029:'screens/register.png',1035:'screens/catalog.png',1039:'screens/course.png',1047:'screens/certificate.png',1053:'screens/assigned.png',1057:'screens/editor.png',1083:'payment-flow.png'}.items():
  swap(blocks[idx],blocks[idx],[picture(path)])
 # Existing field documentation is retained except the changed order and module fields.
 table=blocks[846]
 for row in table.findall('w:tr',N)[1:]:
  cells=row.findall('w:tc',N)
  if txt(cells[0])=='src/modules':cell(cells[1],'Các module nghiệp vụ, gồm xác thực, người dùng, khóa học, học tập, chứng chỉ, đơn hàng, mã giảm giá, hỏi đáp, đánh giá và chatbot.')
  if txt(cells[0])=='client/src/components':cell(cells[1],'Các thành phần thẻ khóa, trình phát, tài liệu, trắc nghiệm, chứng chỉ, chatbot và hộp thoại.')
 for vals in ORDER_ROWS:
  row=deepcopy(blocks[980].findall('w:tr',N)[1])
  for tc,v in zip(row.findall('w:tc',N),vals):cell(tc,v)
  blocks[980].append(row)
 insert_after(blocks[1015],seq(NEW_DATA))
 insert_after(blocks[1060],seq(NEW_UI))
 insert_after(blocks[1115],seq(NEW_FLOWS))
 # Fix API spelling and expose the new capabilities without exhaustive endpoint listing.
 for p in blocks[1070].findall('.//w:p',N):
  if '/auth/verify-otp' in txt(p):replace(p,txt(p).replace('/auth/verify-otp','/auth/verify-register-otp'))
 for vals in [('GET, POST /manage/coupons','Liệt kê hoặc tạo chương trình giảm giá; chỉ ADMIN.'),('POST /manage/coupons/:id/codes','Phát hành mã con cho chương trình.'),('POST /chat/stream','Tra cứu chatbot theo danh tính và trả phản hồi SSE.')]:
  row=deepcopy(blocks[1070].findall('w:tr',N)[1])
  for tc,v in zip(row.findall('w:tc',N),vals):cell(tc,v)
  blocks[1070].append(row)
 # Add the edit-triggered publication transition to the existing state table.
 row=deepcopy(blocks[1078].findall('w:tr',N)[1])
 for tc,v in zip(row.findall('w:tc',N),['Sửa nội dung khóa đã duyệt','APPROVED → DRAFT','Giảng viên phụ trách, theo điều kiện biên soạn.']):cell(tc,v)
 blocks[1078].append(row)
 for vals in CHAT_CONFIG:
  row=deepcopy(blocks[1123].findall('w:tr',N)[1])
  for tc,v in zip(row.findall('w:tc',N),vals):cell(tc,v)
  blocks[1123].append(row)
 # Renumber chapter exhibits once in reading order; update all body references.
 current=list(body);chapter=current[current.index(blocks[828]):current.index(blocks[1138])]
 maps={};counts={'Hình':0,'Bảng':0}
 for e in chapter:
  label=txt(e);m=re.match(r'^(Hình|Bảng) 3\.(\d+) ',label)
  if m and e.xpath('./w:pPr/w:jc/@w:val',namespaces=N)==['center']:
   kind=m[1];counts[kind]+=1;maps[f'{kind} 3.{m[2]}']=f'{kind} 3.{counts[kind]}'
 for e in chapter:
  for p in ([e] if e.tag==q('p') else e.findall('.//w:p',N)):
   value=txt(p)
   updated=re.sub(r'(Hình|Bảng) 3\.\d+',lambda m:maps.get(m[0],m[0]),value)
   if value!=updated:replace(p,updated)
 # Rebuild navigation; body outside chapter 3 stays byte-for-byte structurally intact.
 def nav(label,target,level=2):
  p=E.Element(q('p'));pp=deepcopy(blocks[14].find('w:pPr',N));p.append(pp)
  ind=pp.find('w:ind',N)
  if ind is None:ind=E.SubElement(pp,q('ind'))
  ind.set(q('left'),str((level-1)*240));ind.set(q('firstLine'),'0')
  for key in ['hanging','right']:
   if q(key) in ind.attrib:del ind.attrib[q(key)]
  rp=deepcopy(blocks[14].find('.//w:rPr',N))
  for b in rp.findall('w:b',N)+rp.findall('w:bCs',N):rp.remove(b)
  if level==1:E.SubElement(rp,q('b'))
  h=E.SubElement(p,q('hyperlink'),{q('anchor'):target});r=E.SubElement(h,q('r'));r.append(deepcopy(rp));E.SubElement(r,q('t')).text=label
  r=E.SubElement(p,q('r'));E.SubElement(r,q('tab'))
  for k,v in [('fldChar','begin'),('instrText',f' PAGEREF {target} \\h '),('fldChar','separate'),('t','1'),('fldChar','end')]:
   r=E.SubElement(p,q('r'));r.append(deepcopy(rp));x=E.SubElement(r,q(k))
   if k=='fldChar':x.set(q('fldCharType'),v)
   else:x.text=v
  return p
 entries=[];caps=[]
 for e in list(body)[list(body).index(blocks[301]):]:
  if e.tag!=q('p'):continue
  style=e.find('w:pPr/w:pStyle',N);label=txt(e)
  if style is not None and style.get(q('val')) in ['Heading1','Heading2','Heading3']:
   entries.append((label,anchor(e),int(style.get(q('val'))[-1])))
  elif re.match(r'^(Bảng|Hình) [1-4]\.\d+ ',label) and e.xpath('./w:pPr/w:jc/@w:val',namespaces=N)==['center']:
   caps.append((label,anchor(e)))
 prefix=[(txt(blocks[i]),anchor(blocks[i]),1 if i in [3,208] else 2) for i in [3,208,210,278]]
 swap(blocks[14],blocks[206],[nav(*row) for row in prefix+entries])
 swap(blocks[211],blocks[277],[nav(a,b,2) for a,b in caps if a.startswith('Bảng')])
 swap(blocks[279],blocks[300],[nav(a,b,2) for a,b in caps if a.startswith('Hình')])
 # Relationships and all images stay valid; unchanged package parts retain original bytes.
 document=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
 replacements={'word/document.xml':document,'word/_rels/document.xml.rels':E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True)}
 with ZipFile(R/'LUANVAN_updated.docx','w') as out:
  for info in z.infolist():out.writestr(copy(info),replacements.get(info.filename,z.read(info.filename)))
  for path,data in images.items():out.writestr('word/'+path,data)
 (R/'revised-full.txt').write_text('\n'.join(txt(e) for e in body),encoding='utf-8')
 (R/'renumber-map.json').write_text(json.dumps(maps,ensure_ascii=False,indent=2),encoding='utf-8')
 print(json.dumps({'chapter3_figures':counts['Hình'],'chapter3_tables':counts['Bảng'],'new_images':len(images),'toc_entries':len(entries)+len(prefix),'captions':len(caps)},ensure_ascii=False))
