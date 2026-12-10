from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
import pypdfium2 as P
from PIL import Image,ImageDraw
import json,re,hashlib
W=Path(__file__).parent;D=W/'qa';N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
path=W/'LUANVAN_cap_nhat_muc_3_2.docx'
with ZipFile(path) as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml'])
page_map=json.loads((D/'page-map.json').read_text(encoding='utf-8-sig'))
anchors={'nc_ch3_666','nc_s32_payment','nc_s32_chat'}
updates=[]
for p in r.xpath('//w:body/w:p',namespaces=N):
 link=p.find('w:hyperlink',N)
 if link is None or link.get('{'+N['w']+'}anchor') not in anchors:continue
 anchor=link.get('{'+N['w']+'}anchor')
 for run in p.findall('w:r',N):
  if run.find('w:instrText',N) is not None:
   run.find('w:t',N).text=str(page_map[anchor]);updates.append((anchor,page_map[anchor]))
assert len(updates)==3,updates
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(path,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
print('TOC cache updates',updates)

pdf=P.PdfDocument(str(D/'LUANVAN_cap_nhat_muc_3_2.pdf'));texts=[];bounds=[];selected=set();images=[]
for i in range(len(pdf)):
 page=pdf[i];tp=page.get_textpage();s=tp.get_text_range();texts.append(s)
 if any(v in s for v in ['3.2.4 Tích hợp email','3.2.5 Tính giá thanh toán','3.2.6 Chatbot và cơ chế','3.3 Thiết kế lớp']):selected.update(range(max(1,i),min(len(pdf),i+3)+1))
 for j in range(tp.count_rects()):
  rect=tp.get_rect(j)
  if rect[0]<-1 or rect[2]>page.get_width()+1 or rect[1]<-1 or rect[3]>page.get_height()+1:bounds.append({'page':i+1,'rect':rect})
 img=page.render(scale=1.0).to_pil().convert('RGB');img.save(D/f'page-{i+1:03}.png');images.append(img)
 tp.close();page.close()
for i in selected:
 page=pdf[i-1];page.render(scale=1.65).to_pil().save(D/f'full-{i:03}.png');page.close()
for start in range(0,len(images),20):
 thumbs=[]
 for k,img in enumerate(images[start:start+20],start):
  t=img.copy();t.thumbnail((244,340));cell=Image.new('RGB',(254,366),'#e5e5e5');cell.paste(t,((254-t.width)//2,22));ImageDraw.Draw(cell).text((8,5),str(k+1),fill='black');thumbs.append(cell)
 sheet=Image.new('RGB',(254*5,366*4),'white')
 for j,t in enumerate(thumbs):sheet.paste(t,((j%5)*254,(j//5)*366))
 sheet.save(D/f'contact-{start+1:03}.png')
report={'pages':len(pdf),'selected_pages':sorted(selected),'out_of_page_bounds':bounds,'toc_cache_updates':updates,'docx_sha256':hashlib.sha256(path.read_bytes()).hexdigest()}
(D/'layout-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(D/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
for i in sorted(selected):
 if i>25:print('PAGE',i,'START',texts[i-1][:100].replace('\r\n',' | '),'END',texts[i-1][-140:].replace('\r\n',' | '))
