from zipfile import ZipFile
from lxml import etree as E
from pathlib import Path
import re,json
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
with ZipFile(W/'source.docx') as z:
 r=E.fromstring(z.read('word/document.xml'));b=r.find('w:body',N);results=[];heading=''
 for i,x in enumerate(b):
  s=''.join(x.xpath('.//w:t/text()',namespaces=N))
  if x.xpath('./w:pPr/w:pStyle[starts-with(@w:val,"Heading")]',namespaces=N):heading=s
  if E.QName(x).localname=='p' and re.search(r'công thức|từ khóa|xếp hạng|tính giá|giá thực|phần trăm|70%|60%|70 phần trăm|60 phần trăm|trung bình|chia|làm tròn|giới hạn lượt|bao phủ|độ tương đồng',s,re.I):
   if i>310:results.append({'i':i,'section':heading,'text':s})
 print('NATIVE_EQUATIONS',len(r.xpath('//m:oMath',namespaces=N)))
 (W/'report-formula-passages.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf-8')
 print('EXPLICIT_FORMULA_PARAGRAPHS')
 for i,p in enumerate(b):
  s=''.join(p.xpath('.//w:t/text()',namespaces=N))
  if i>310 and E.QName(p).localname=='p' and re.search(r'=|×|÷|\bmin\(|\bmax\(',s):print(i,s[:700])
 print('RELEVANT_PASSAGES',len(results))
