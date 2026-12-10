from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
import re,json,hashlib
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
TITLE='XÂY DỰNG HỆ THỐNG QUẢN LÝ, ĐĂNG KÝ KHÓA HỌC VÀ THANH TOÁN TRỰC TUYẾN CHO TRUNG TÂM ĐÀO TẠO NGẮN HẠN'
OLD='Xây dựng website đăng ký và học tập trực tuyến các khóa học lập trình cho trung tâm đào tạo'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:infos=z.infolist();parts={p:z.read(p) for p in z.namelist()}
changes=[];modified={}
def replace(p,start,end,new):
 nodes=p.xpath('.//w:t',namespaces=N);pos=0;done=False
 for n in nodes:
  v=n.text or '';a=pos;c=pos+len(v);pos=c
  if c<=start or a>=end:continue
  n.text=v[:max(0,start-a)]+(new if not done else '')+(v[max(0,end-a):] if end<c else '');done=True
for part,data in parts.items():
 if not part.startswith('word/') or not part.endswith('.xml'):continue
 root=E.fromstring(data);count=0
 for i,p in enumerate(root.xpath('//w:p',namespaces=N)):
  s=tx(p)
  matches=list(re.finditer(re.escape(OLD)+'|'+re.escape(TITLE),s,flags=re.IGNORECASE))
  for m in reversed(matches):
   if m[0]==TITLE:continue
   if s.strip().lower()==(TITLE+' (NextCode)').lower():replace(p,0,len(s),TITLE)
   else:replace(p,m.start(),m.end(),TITLE)
   changes.append({'part':part,'paragraph':i,'before':s,'after':tx(p)});count+=1
 if count:modified[part]=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
assert len(changes)==5,len(changes)
for part,data in modified.items():
 a=E.fromstring(parts[part]);b=E.fromstring(data)
 aa=a.xpath('//w:p',namespaces=N);bb=b.xpath('//w:p',namespaces=N)
 assert len(aa)==len(bb)
 permitted={c['paragraph'] for c in changes if c['part']==part}
 for i,(p,c) in enumerate(zip(aa,bb)):
  if i not in permitted:assert E.tostring(p)==E.tostring(c),i
  else:
   for t in p.xpath('.//w:t',namespaces=N)+c.xpath('.//w:t',namespaces=N):t.text=''
   assert E.tostring(p)==E.tostring(c),('format',i)
out=W/'LUANVAN_thong_nhat_ten_de_tai.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,modified.get(info.filename,parts[info.filename]))
with ZipFile(out) as z:
 root=E.fromstring(z.read('word/document.xml'));alltext=' '.join(root.xpath('//w:t/text()',namespaces=N))
 assert OLD.lower() not in alltext.lower()
 assert len(re.findall(re.escape(TITLE),alltext))==7
report={'official_title':TITLE,'changed_occurrences':len(changes),'official_title_occurrences':7,'all_format_properties_preserved':True,'changes':changes,'changed_parts':list(modified),'output_sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
(W/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='changes'},ensure_ascii=False))
core=E.fromstring(parts['docProps/core.xml'])
print('Core document title:',core.xpath('//*[local-name()="title"]/text()'))
