from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import pypdfium2 as F
from PIL import Image,ImageDraw
import json
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
pdf=F.PdfDocument(str(P/'qa/LUANVAN.pdf'));texts=[];thumbs=[];bounds=[]
for i,p in enumerate(pdf):
 t=p.get_textpage();texts.append(t.get_text_range())
 for j in range(t.count_rects()):
  x0,y0,x1,y1=t.get_rect(j)
  if min(x0,y0)<-1 or x1>p.get_width()+1 or y1>p.get_height()+1:bounds.append(i+1);break
 img=p.render(scale=1.3).to_pil().convert('RGB');img.save(P/f'qa/page-{i+1:03}.png')
 img.thumbnail((210,300));c=Image.new('RGB',(220,325),'#eeeeee');c.paste(img,((220-img.width)//2,20));ImageDraw.Draw(c).text((5,3),str(i+1),fill='black');thumbs.append(c);t.close();p.close()
for i in range(0,len(thumbs),24):
 im=Image.new('RGB',(1320,1300),'white')
 for j,c in enumerate(thumbs[i:i+24]):im.paste(c,((j%6)*220,(j//6)*325))
 im.save(P/f'qa/contact-{i+1:03}.png')
(P/'qa/page-text.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
start=next(i+1 for i,t in enumerate(texts) if i>25 and 'CHƯƠNG 4 KIỂM THỬ' in t)
end=next(i+1 for i,t in enumerate(texts) if i>start and 'PHẦN III. KẾT LUẬN' in t)
mp=json.loads((P/'qa/page-map.json').read_text(encoding='utf-8-sig'))
with ZipFile(P/'LUANVAN.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);changes=[]
for h in r.xpath('//w:hyperlink',namespaces=N):
 a=h.get('{'+N['w']+'}anchor');v=mp.get(a);ts=h.xpath('.//w:t',namespaces=N)
 if v and v['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():
  num=str(v['adjusted'])
  if ts[-1].text!=num:changes.append([a,ts[-1].text,num]);ts[-1].text=num
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for inf in infos:z.writestr(inf,parts[inf.filename])
with ZipFile(P/'source.docx') as s:
 assert [n for n in s.namelist() if s.read(n)!=parts[n]]==['word/document.xml']
 a=E.fromstring(s.read('word/document.xml'))
ab=list(a.find('w:body',N));bb=list(r.find('w:body',N))
sa=next(i for i,e in enumerate(ab) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');ea=next(i for i,e in enumerate(ab) if tx(e)=='PHẦN III. KẾT LUẬN')
sb=next(i for i,e in enumerate(bb) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');eb=next(i for i,e in enumerate(bb) if tx(e)=='PHẦN III. KẾT LUẬN')
nav=[]
for i,x,y in [(i,x,bb[i]) for i,x in enumerate(ab[:sa])]+[(i+ea,x,y) for i,(x,y) in enumerate(zip(ab[ea:],bb[eb:]))]:
 if shape(x)==shape(y):continue
 xx=deepcopy(x);yy=deepcopy(y)
 for el in [xx,yy]:
  for h in el.xpath('.//w:hyperlink',namespaces=N):
   ts=h.xpath('.//w:t',namespaces=N)
   if ts and ts[-1].text and ts[-1].text.isdigit():ts[-1].text='PAGE'
 assert shape(xx)==shape(yy),i
 nav.append(i)
assert len(ab)-ea==len(bb)-eb
for path in ['.//w:tblPr','.//w:tblGrid','.//w:drawing','.//w:sectPr']:
 assert [shape(e) for e in a.xpath(path,namespaces=N)]==[shape(e) for e in r.xpath(path,namespaces=N)],path
assert [tx(e) for e in a.xpath('.//w:p[w:pPr/w:pStyle]',namespaces=N)]==[tx(e) for e in r.xpath('.//w:p[w:pPr/w:pStyle]',namespaces=N)]
result={'pages':len(texts),'chapter4_physical_start':start,'part3_physical_start':end,'out_of_page_text':bounds,'cached_page_updates':changes,'outside_chapter4_changes':'cached navigation page numbers only','navigation_body_indices':nav,'table_properties_and_grids_preserved':True,'other_zip_parts_preserved':True}
assert not bounds,bounds
(P/'qa/validation.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({k:v for k,v in result.items() if k!='cached_page_updates'},ensure_ascii=False));print('Updated cached page numbers:',len(changes))
