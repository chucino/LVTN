from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as E
import pypdfium2 as F
from PIL import Image, ImageDraw
import json, re, hashlib
P=Path(__file__).parent; N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
pdf=F.PdfDocument(str(P/'qa/LUANVAN.pdf')); base=F.PdfDocument(str(P/'baseline/source.pdf'))
def read(d):
 out=[]
 for p in d:
  t=p.get_textpage();out.append(t.get_text_range());t.close();p.close()
 return out
texts=read(pdf); bt=read(base)
(P/'qa/page-text.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
for k in ['CHƯƠNG 1 MÔ TẢ','CHƯƠNG 2 CƠ SỞ','CHƯƠNG 3 THIẾT KẾ']:
 print(k, [i+1 for i,t in enumerate(texts) if k in t])
thumbs=[];bounds=[]
for i,p in enumerate(pdf):
 tp=p.get_textpage()
 for j in range(tp.count_rects()):
  x0,y0,x1,y1=tp.get_rect(j)
  if x0 < -1 or y0 < -1 or x1 > p.get_width()+1 or y1 > p.get_height()+1:bounds.append(i+1);break
 img=p.render(scale=1.5).to_pil().convert('RGB');img.save(P/f'qa/page-{i+1:03}.png')
 img.thumbnail((240,345));cell=Image.new('RGB',(250,370),'#e5e5e5');cell.paste(img,((250-img.width)//2,20));ImageDraw.Draw(cell).text((5,3),str(i+1),fill='black');thumbs.append(cell)
 tp.close();p.close()
for start in range(0,len(thumbs),20):
 sheet=Image.new('RGB',(250*5,370*4),'white')
 for j,img in enumerate(thumbs[start:start+20]):sheet.paste(img,((j%5)*250,(j//5)*370))
 sheet.save(P/f'qa/contact-{start+1:03}.png')

# Only cached page-number results are refreshed outside the edited chapters.
mp=json.loads((P/'qa/page-map.json').read_text(encoding='utf-8-sig'))
with ZipFile(P/'LUANVAN.docx') as z: infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);changes=[]
for link in r.xpath('//w:hyperlink',namespaces=N):
 anchor=link.get('{'+N['w']+'}anchor')
 if anchor not in mp:continue
 val=mp[anchor];num=str(val['adjusted'])
 if val['page']<18:continue
 ts=link.xpath('.//w:t',namespaces=N)
 if ts and ts[-1].text and ts[-1].text.isdigit():
  t=ts[-1]
  if t.text!=num:changes.append([anchor,t.text,num]);t.text=num
  continue
 result=False
 for run in link.findall('w:r',N):
  fld=run.find('w:fldChar',N)
  if fld is not None:
   kind=fld.get('{'+N['w']+'}fldCharType')
   if kind=='separate':result=True
   elif kind=='end':result=False
  if result:
   for t in run.findall('w:t',N):
    if t.text and t.text.isdigit() and t.text!=num:changes.append([anchor,t.text,num]);t.text=num
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
(P/'navigation-changes.json').write_text(json.dumps(changes,indent=2),encoding='utf8')

def norm(t):return re.sub(r'\s+',' ',re.sub(r'\r?\n\s*[\divxlcdm]+\s*$', '',t,flags=re.I)).strip()
bm={norm(t):i for i,t in enumerate(bt)}
same=[];changed=[]
for i,t in enumerate(texts):
 if norm(t) in bm:same.append([i+1,bm[norm(t)]+1])
 else:changed.append(i+1)
report={'pages':len(pdf),'baseline_pages':len(base),'outside_page_bounds':bounds,'cached_page_numbers_updated':len(changes),'pages_with_same_text_as_source':same,'pages_with_changed_text_or_reflow':changed}
(P/'qa/layout.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps({k:v for k,v in report.items() if k!='pages_with_same_text_as_source'}))
