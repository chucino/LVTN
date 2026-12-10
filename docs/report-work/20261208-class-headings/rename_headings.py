from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
import re,json,hashlib
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
names={2:'users',3:'otps',4:'refreshtokens',5:'categories',6:'courses',
       7:'chapters (nhúng trong courses)',8:'lessons (nhúng trong chapters)',
       9:'quizQuestions (nhúng trong lessons)',10:'enrollments',11:'lesson_progresses',
       12:'quiz_attempts',13:'certificates',14:'orders',15:'payment_transactions',
       16:'lesson_comments',17:'course_reviews',18:'reports',19:'notifications',
       20:'coupon_campaigns',21:'coupon_codes',22:'coupon_redemptions',23:'chat_contexts'}
with ZipFile(W/'source.docx') as z:infos=z.infolist();parts={i:z.read(i) for i in z.namelist()}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N)
tx=lambda e:''.join(e.xpath('.//w:t/text()',namespaces=N))
headings={}
for i,p in enumerate(b):
 if E.QName(p).localname!='p':continue
 m=re.match(r'^3\.3\.(\d+)\s+',tx(p))
 if m and int(m[1]) in names and p.xpath('./w:pPr/w:pStyle[@w:val="Heading3"]',namespaces=N):
  headings[int(m[1])]=(i,tx(p))
assert len(headings)==22,len(headings)
changes=[]
def replace(p,old,new):
 nodes=p.xpath('.//w:t',namespaces=N);s=tx(p);start=s.index(old);end=start+len(old);pos=0;done=False
 for n in nodes:
  v=n.text or '';a=pos;c=pos+len(v);pos=c
  if c<=start or a>=end:continue
  n.text=v[:max(0,start-a)]+(new if not done else '')+(v[max(0,end-a):] if end<c else '')
  done=True
for number,(body_index,old) in headings.items():
 new=f'3.3.{number} Bảng {names[number]}'
 matches=[]
 for i,p in enumerate(b):
  if E.QName(p).localname=='p' and tx(p).startswith(old):
   replace(p,old,new);matches.append(i)
 assert len(matches)==2,(number,matches)
 changes.append({'section':f'3.3.{number}','before':old,'after':new,'body_indices':matches})
oldroot=E.fromstring(parts['word/document.xml']);oldbody=oldroot.find('w:body',N)
allowed={i for c in changes for i in c['body_indices']}
for i,(a,c) in enumerate(zip(oldbody,b)):
 if i not in allowed:assert E.tostring(a)==E.tostring(c),i
 else:
  aa=E.fromstring(E.tostring(a));cc=E.fromstring(E.tostring(c))
  for t in aa.xpath('.//w:t',namespaces=N)+cc.xpath('.//w:t',namespaces=N):t.text=''
  assert E.tostring(aa)==E.tostring(cc),('format',i)
out=W/'LUANVAN_doi_ten_muc_3_3.docx'
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
report={'changed_headings':22,'changed_toc_titles':22,'all_format_properties_preserved':True,'all_other_body_nodes_identical':True,'changed_package_parts':['word/document.xml'],'changes':changes,'output_sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
(W/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='changes'},ensure_ascii=False))
