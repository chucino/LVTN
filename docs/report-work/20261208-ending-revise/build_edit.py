from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import re,json,hashlib
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def q(n):return '{'+N['w']+'}'+n
def el(tag,**attrs):
 e=E.Element(q(tag))
 for k,v in attrs.items():e.set(q(k),str(v))
 return e
def text(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
def prop(p,tag,**attrs):
 x=p.find('w:'+tag,N)
 if x is None:x=el(tag);p.append(x)
 for k,v in attrs.items():x.set(q(k),str(v))
 return x
with ZipFile(W/'source.docx') as z:parts={i:z.read(i) for i in z.namelist()};infos=z.infolist()
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);original=list(b)
assert text(b[1352])=='TÀI LIỆU THAM KHẢO' and text(b[1381])=='PHỤ LỤC'
changes=[]
def replace(p,old,new):
 nodes=p.xpath('.//w:t',namespaces=N);s=''.join(n.text or '' for n in nodes);assert old in s,(old,s)
 # Preserve all run properties, including separately formatted source links.
 start=s.index(old);end=start+len(old);pos=0;inserted=False
 for n in nodes:
  value=n.text or '';a=pos;c=pos+len(value);pos=c
  if c<=start or a>=end:continue
  left=value[:max(0,start-a)];right=value[max(0,end-a):] if end<c else ''
  n.text=left+(new if not inserted else '')+right;inserted=True
 changes.append({'before':old,'after':new})
def make_p(label,prototype):
 p=el('p');p.append(deepcopy(prototype.find('w:pPr',N)));rr=el('r')
 rp=prototype.find('w:r/w:rPr',N)
 if rp is None:rp=prototype.find('w:pPr/w:rPr',N)
 if rp is not None:rr.append(deepcopy(rp))
 t=el('t');t.set('{http://www.w3.org/XML/1998/namespace}space','preserve');t.text=label;rr.append(t);p.append(rr);return p
def set_text(p,label):
 old=text(p);nodes=p.xpath('.//w:t',namespaces=N)
 assert nodes
 nodes[0].text=label
 for n in nodes[1:]:n.text=''
 changes.append({'before':old,'after':label})

# Four author-supplied textbooks, independently corroborated by CTU catalog/course sources.
books=[
 ('Huỳnh Xuân Hiệp và Phan Phương Lan, ','Giáo trình Nhập môn Công nghệ phần mềm','. Nhà xuất bản Đại học Cần Thơ, 2011.'),
 ('Trần Cao Đệ và Nguyễn Công Danh, ','Giáo trình Đảm bảo chất lượng phần mềm','. Nhà xuất bản Đại học Cần Thơ, 2014.'),
 ('Phạm Thị Xuân Lộc và Phạm Thị Ngọc Diễm, ','Giáo trình Ngôn ngữ UML (Unified Modeling Language)', '. Nhà xuất bản Đại học Cần Thơ, 2014.'),
 ('Phan Tấn Tài, ','Giáo trình Phân tích thiết kế hệ thống thông tin','. Trường Đại học Cần Thơ, 2010.')]
new_bib=[]
for i,(authors,title,publisher) in enumerate(books,1):
 p=make_p(f'[{i}] '+authors,original[1353]);title_run=deepcopy(p.find('w:r',N));title_run.find('w:t',N).text=title
 prop(title_run.find('w:rPr',N),'i',val='1');p.append(title_run)
 tail=deepcopy(p.find('w:r',N));tail.find('w:t',N).text=publisher;p.append(tail);new_bib.append(p)
selected=[1,2,4,5,13,15,16,20,21,24,25]
for i,old_num in enumerate(selected,5):
 p=deepcopy(original[1352+old_num]);replace(p,f'[{old_num}]',f'[{i}]')
 label=re.search(r'\s+\[Online\]\. Available:',text(p))
 if label:replace(p,label[0],' Địa chỉ:')
 new_bib.append(p)
for p in original[1353:1380]:b.remove(p)
idx=list(b).index(original[1352])+1
for p in new_bib:b.insert(idx,p);idx+=1

# Appendix: retain the author's existing paragraphs and the existing use instructions.
set_text(original[1382],'YÊU CẦU MÔI TRƯỜNG VÀ HƯỚNG DẪN SỬ DỤNG HỆ THỐNG')
set_text(original[1383],'Phụ lục trình bày môi trường cần chuẩn bị, cách sử dụng NextCode theo từng vai trò và các lưu ý khi chạy chương trình. Các bước cấu hình và khởi chạy chi tiết xem tại mục 3.5; giao diện và luồng xử lý xem tại mục 3.4.')
environment=[
 ('Node.js và npm','Môi trường đã dùng để kiểm thử sử dụng Node.js 22.20.0. Cài các gói của máy chủ và giao diện theo tệp quản lý phụ thuộc tương ứng; không chỉ cài gói ở một trong hai thư mục.'),
 ('Cơ sở dữ liệu','Chuẩn bị kết nối MongoDB và cơ sở dữ liệu phù hợp. Phiên bản MongoDB 8.2.1 đã được sử dụng trong môi trường kiểm thử cục bộ của luận văn.'),
 ('Trình duyệt','Sử dụng trình duyệt web hiện đại có hỗ trợ phát video và nhận phản hồi theo luồng. Đợt kiểm thử dùng Chrome/Chromium; chưa đánh giá trên thiết bị di động thật.'),
 ('Lưu trữ và kết nối','Chuẩn bị dung lượng cho dữ liệu và học liệu tải lên; nhu cầu phụ thuộc số lượng, kích thước tệp thực tế. Máy sử dụng cần truy cập được địa chỉ giao diện và máy chủ.'),
 ('Dịch vụ tích hợp','Chuẩn bị cấu hình SMTP, payOS và nhà cung cấp AI cho các chức năng tương ứng. Thông tin xác thực được quản lý riêng trên máy chủ; không đưa khóa hoặc mật khẩu vào tài liệu hướng dẫn.')]
env_heading=make_p('1. Yêu cầu môi trường',original[1384])
env_body=make_p('Bảng PL.1 nêu các thành phần cần chuẩn bị. Các phiên bản ghi trong bảng là môi trường đã sử dụng, không phải kết quả xác định cấu hình tối thiểu cho mọi quy mô triển khai.',original[1383])
env_cap=make_p('Bảng PL.1 Yêu cầu môi trường sử dụng NextCode',original[1406])
env_table=deepcopy(original[1407]);rows=env_table.findall('w:tr',N)
for row,values in zip(rows,[('Thành phần','Yêu cầu và lưu ý')]+environment):
 for cell,value in zip(row.findall('w:tc',N),values):
  ps=cell.findall('w:p',N);set_text(ps[0],value)
  for p in ps[1:]:cell.remove(p)
idx=list(b).index(original[1384])
for p in [env_heading,env_body,env_cap,env_table]:b.insert(idx,p);idx+=1
replace(original[1384],'1. Hướng dẫn','2. Hướng dẫn')
for i in [1385,1391,1396,1401]:
 old=text(original[i]);assert old.startswith('1.')
 replace(original[i],old.split(' ',1)[0],'2'+old.split(' ',1)[0][1:])
replace(original[1404],'2. Lưu ý','3. Lưu ý')
replace(original[1405],'Bảng PL.1','Bảng PL.2')
replace(original[1406],'Bảng PL.1','Bảng PL.2')
for p in original[1409:1416]:b.remove(p)

# One overall class diagram now replaces the former six-part diagrams.
class_cap=make_p('Hình 3.3 Sơ đồ lớp tổng thể của NextCode',original[866])
idx=list(b).index(original[888])+1;b.insert(idx,class_cap)
set_text(original[885],'Thiết kế được trình bày từ sơ đồ lớp tổng thể và các mối quan hệ đến cấu trúc dữ liệu lưu trữ. Hình 3.3 thể hiện các lớp nghiệp vụ của NextCode; các bảng ở phần sau mô tả chi tiết trường dữ liệu theo mã nguồn hiện tại.')
for p in list(b):
 if E.QName(p).localname!='p' or p in original[270:276]:continue
 s=text(p)
 matches=list(re.finditer(r'Hình 3\.(\d+)\b',s))
 for match in reversed(matches):
  n=int(match[1])
  if n>=9:replace(p,match[0],f'Hình 3.{n-5}')

# Rebuild only the figure/table list entries, retaining the current list formatting.
for p in original[201:261]+original[262:297]:
 if p in b:b.remove(p)
max_id=max(int(v) for v in r.xpath('//w:bookmarkStart/@w:id',namespaces=N));bookmark_id=max_id+1
captions=[]
for p in list(b):
 if E.QName(p).localname!='p':continue
 s=text(p)
 if not re.match(r'^(?:Hình|Bảng) (?:\d+\.\d+|PL\.\d+) ',s):continue
 pp=p.find('w:pPr',N);jc=pp.find('w:jc',N) if pp is not None else None
 if jc is None or jc.get(q('val'))!='center':continue
 typ='fig' if s.startswith('Hình') else 'tbl';num=s.split(' ',2)[1]
 anchor='_nc_caption_'+typ+'_'+num.replace('.','_')
 start=el('bookmarkStart',id=bookmark_id,name=anchor);end=el('bookmarkEnd',id=bookmark_id);bookmark_id+=1
 p.insert(1,start);p.append(end);captions.append({'type':typ,'number':num,'title':s,'anchor':anchor})
def list_entry(c):
 p=deepcopy(original[201]);pp=p.find('w:pPr',N)
 for child in list(p):
  if child is not pp:p.remove(child)
 h=el('hyperlink',anchor=c['anchor']);tr=deepcopy(original[201].find('w:hyperlink/w:r',N))
 tr.find('w:t',N).text=c['title'];h.append(tr);p.append(h)
 tab=el('r');tab.append(el('tab'));p.append(tab)
 f=el('fldSimple',instr=' PAGEREF '+c['anchor']+' \\h ')
 fr=el('r');source_field_run=next(x for x in original[201].findall('w:r',N) if x.find('w:fldChar',N) is not None)
 fr.append(deepcopy(source_field_run.find('w:rPr',N)));t=el('t');t.text='1';fr.append(t);f.append(fr);p.append(f)
 return p
insert_at=list(b).index(original[200])+1
for c in [v for v in captions if v['type']=='tbl']:
 b.insert(insert_at,list_entry(c));insert_at+=1
insert_at=list(b).index(original[261])+1
for c in [v for v in captions if v['type']=='fig']:
 b.insert(insert_at,list_entry(c));insert_at+=1

for typ in ['fig','tbl']:
 grouped={}
 for c in captions:
  if c['type']!=typ:continue
  ch,no=c['number'].split('.');grouped.setdefault(ch,[]).append(int(no))
 for ch,seq in grouped.items():assert seq==list(range(1,len(seq)+1)),(typ,ch,seq)

# Preserve the test-case table, chapter conclusion, footnotes and every image byte.
assert E.tostring(original[1317])==E.tostring(E.fromstring(parts['word/document.xml']).find('w:body',N)[1317])
changed={'word/document.xml':E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)}
out=W/'LUANVAN_rut_gon_tai_lieu_va_phu_luc.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,changed.get(info.filename,parts[info.filename]))
(W/'captions-new.json').write_text(json.dumps(captions,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'edit-validation.json').write_text(json.dumps({'source_sha256':hashlib.sha256((W/'source.docx').read_bytes()).hexdigest(),'output_sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bibliography_count':len(new_bib),'selected_original_references':selected,'captions':captions,'changes':changes,'images_and_footnotes_unchanged':True,'changed_parts':list(changed)},ensure_ascii=False,indent=2),encoding='utf-8')
print('Bibliography',len(new_bib),'Figures',sum(c['type']=='fig' for c in captions),'Tables',sum(c['type']=='tbl' for c in captions))
