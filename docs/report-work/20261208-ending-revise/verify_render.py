from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
import json,re
import pypdfium2 as pdfium
W=Path(__file__).parent;D=W/'qa';N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
path=W/'LUANVAN_rut_gon_tai_lieu_va_phu_luc.docx'
page_map=json.loads((D/'page-map.json').read_text(encoding='utf-8-sig'))
with ZipFile(path) as z:parts={n:z.read(n) for n in z.namelist()};infos=z.infolist()
r=E.fromstring(parts['word/document.xml']);count=0
for field in r.findall('.//w:fldSimple',N):
 m=re.search(r'PAGEREF\s+(_nc_caption_\S+)',field.get('{'+N['w']+'}instr',''))
 if m:
  nodes=field.findall('.//w:t',N);nodes[0].text=str(page_map[m[1]])
  for n in nodes[1:]:n.text=''
  count+=1
assert count==92,count
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(path,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
pdf=pdfium.PdfDocument(str(D/'LUANVAN_rut_gon_tai_lieu_va_phu_luc.pdf'));texts=[];bounds=[];selected=set([89,90,91])
for i in range(len(pdf)):
 page=pdf[i];t=page.get_textpage();s=t.get_text_range();texts.append(s)
 if 'DANH MỤC BẢNG VÀ HÌNH' in s or (re.match(r'\s*(?:Bảng|Hình) [1-4]\.',s) and i<25):selected.update([i+1])
 if i+1>=173:selected.add(i+1)
 for k in range(t.count_rects()):
  a=t.get_rect(k)
  if a[0]<-1 or a[2]>page.get_width()+1 or a[1]<-1 or a[3]>page.get_height()+1:bounds.append({'page':i+1,'rect':a})
 t.close();page.close()
for i in sorted(selected):pdf[i-1].render(scale=1.6).to_pil().save(D/f'page-{i:03}.png')
(D/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2),encoding='utf-8')
report={'pages':len(pdf),'materialized_caption_references':count,'selected_pages':sorted(selected),'bounds_issues':bounds}
(D/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report))
for i,s in enumerate(texts):
 if i+1 in selected:print('PAGE',i+1,'START',s[:100].replace('\r\n',' | '),'END',s[-100:].replace('\r\n',' | '))
