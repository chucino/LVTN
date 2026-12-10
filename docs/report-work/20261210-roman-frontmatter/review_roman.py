from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,hashlib
import pypdfium2 as P
from PIL import Image,ImageDraw
W=Path(__file__).parent;D=W/'qa';N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
page_map=json.loads((D/'page-map.json').read_text(encoding='utf-8-sig'))
start=page_map['nc_roman_start']['physical'];after=page_map['nc_roman_after']['physical'];end=after-1
assert start==3,('Unexpected extra cover page',start)
def roman(n):
 s=''
 for val,word in [(1000,'m'),(900,'cm'),(500,'d'),(400,'cd'),(100,'c'),(90,'xc'),(50,'l'),(40,'xl'),(10,'x'),(9,'ix'),(5,'v'),(4,'iv'),(1,'i')]:
  while n>=val:s+=word;n-=val
 return s
pdf=P.PdfDocument(str(D/'LUANVAN_danh_so_la_ma_phan_dau.pdf'));texts=[];issues=[];bounds=[];images=[]
selected=set(range(1,after+1));selected.update([len(pdf)-1,len(pdf)])
for i in range(len(pdf)):
 page=pdf[i];tp=page.get_textpage();s=tp.get_text_range();texts.append(s)
 footer=tp.get_text_bounded(left=page.get_width()/2-45,bottom=0,right=page.get_width()/2+45,top=55).strip()
 expected=roman(i+2-start) if start<=i+1<=end else ''
 if footer!=expected:issues.append({'page':i+1,'expected':expected,'actual':footer})
 for j in range(tp.count_rects()):
  rect=tp.get_rect(j)
  if rect[0]<-1 or rect[2]>page.get_width()+1 or rect[1]<-1 or rect[3]>page.get_height()+1:bounds.append({'page':i+1,'rect':rect})
 if page.get_width()>page.get_height():selected.add(i+1)
 img=page.render(scale=1.0).to_pil().convert('RGB');img.save(D/f'page-{i+1:03}.png');images.append(img)
 tp.close();page.close()
for i in sorted(selected):
 page=pdf[i-1];page.render(scale=1.65).to_pil().save(D/f'full-{i:03}.png');page.close()
for a in range(0,len(images),20):
 sheet=Image.new('RGB',(1270,1464),'white')
 for j,img in enumerate(images[a:a+20]):
  t=img.copy();t.thumbnail((244,340));cell=Image.new('RGB',(254,366),'#e5e5e5');cell.paste(t,((254-t.width)//2,22));ImageDraw.Draw(cell).text((8,5),str(a+j+1),fill='black');sheet.paste(cell,((j%5)*254,(j//5)*366))
 sheet.save(D/f'contact-{a+1:03}.png')
paths=[W/'source.docx',W/'LUANVAN_danh_so_la_ma_phan_dau.docx'];packages=[];roots=[]
for p in paths:
 with ZipFile(p) as z:
  assert z.testzip() is None;packages.append({n:z.read(n) for n in z.namelist()});roots.append(E.fromstring(z.read('word/document.xml')))
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
original=[tx(x) for x in roots[0].find('w:body',N)];edited=[tx(x) for x in roots[1].find('w:body',N)]
del edited[2]
assert original==edited
for tag,prefix in [('tbl','w'),('oMath','m')]:assert [E.tostring(x) for x in roots[0].xpath('//'+prefix+':'+tag,namespaces=N)]==[E.tostring(x) for x in roots[1].xpath('//'+prefix+':'+tag,namespaces=N)]
for name,data in packages[0].items():
 if name not in ['word/document.xml','word/_rels/document.xml.rels','[Content_Types].xml']:assert packages[1][name]==data,name
assert not issues,issues
report={'pages':len(pdf),'first_numbered_physical_page':start,'last_numbered_physical_page':end,'abstract_physical_page':page_map['nc_roman_abstract']['physical'],'first_roman':'i','last_roman':roman(end-start+1),'no_numbers_on_covers_or_after_abstract':True,'footer_issues':issues,'out_of_bounds':bounds,'all_original_content_and_media_preserved':True,'final_sha256':hashlib.sha256(paths[1].read_bytes()).hexdigest()}
(D/'review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');(D/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=False))
