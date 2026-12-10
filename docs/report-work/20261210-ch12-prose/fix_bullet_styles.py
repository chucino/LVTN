from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(P/'LUANVAN.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml'])
for label in ['Đang giữ','Đã sử dụng','Đã hoàn trả']:
 ps=[p for p in r.xpath('.//w:p',namespaces=N) if ''.join(p.xpath('.//w:t/text()',namespaces=N)).startswith(label+':')]
 assert len(ps)==1
 ts=ps[0].xpath('.//w:t',namespaces=N);s=''.join(t.text or '' for t in ts)
 ts[0].text=label+':';ts[1].text=s[len(label)+1:]
 ts[1].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
print('Preserved bold labels and regular explanations for 3 coupon states.')
