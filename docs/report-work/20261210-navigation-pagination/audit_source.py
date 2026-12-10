from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import re,json
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:
 r=E.fromstring(z.read('word/document.xml'));b=r.find('w:body',N);rows=[]
 for i,x in enumerate(b):
  if x.tag!=('{'+N['w']+'}p'):continue
  s=tx(x);style=x.find('w:pPr/w:pStyle',N);style=style.get('{'+N['w']+'}val') if style is not None else ''
  if style.startswith('Heading') or re.match(r'^(PHẦN|CHƯƠNG|TÀI LIỆU THAM KHẢO|PHỤ LỤC|MỤC LỤC|DANH MỤC|LỜI CẢM ƠN|CAM KẾT|TÓM LƯỢC|ABSTRACT|(?:Hình|Bảng)\s+(?:[1-4]|PL)\.)',s) or x.find('w:pPr/w:sectPr',N) is not None:
   rows.append({'i':i,'style':style,'text':s,'has_link':x.find('w:hyperlink',N) is not None,'images':x.xpath('.//a:blip/@r:embed',namespaces=N),'bookmarks':x.xpath('.//w:bookmarkStart/@w:name',namespaces=N)})
 sections=[]
 for sp in r.xpath('//w:sectPr',namespaces=N):
  parent=sp.getparent();a=parent.getparent() if parent.tag.endswith('}pPr') else parent
  sections.append({'body_i':b.index(a) if a.getparent() is b else None,'xml':E.tostring(sp,encoding='unicode').split('>')[0] if False else ''.join(E.tostring(c,encoding='unicode').split('xmlns')[0]+'...' for c in sp),'properties':[{E.QName(c).localname:dict(c.attrib)} for c in sp]})
 report={'outline':rows,'sections':sections,'parts':z.namelist(),'tables':len(r.xpath('//w:tbl',namespaces=N)),'images':len(r.xpath('//a:blip',namespaces=N)),'fields':r.xpath('//w:instrText/text()|//w:fldSimple/@w:instr',namespaces=N)}
 (W/'source-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
 print('SECTIONS',json.dumps(sections,ensure_ascii=False))
 for row in rows:print(row['i'],row['style'],'LINK' if row['has_link'] else '',row['text'])
 print('TABLES',report['tables'],'IMAGES',report['images'])
