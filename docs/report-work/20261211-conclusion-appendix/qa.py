from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
from PIL import Image,ImageDraw
import pypdfium2 as F
import json,sys,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def sh(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(sh(x) for x in e))
folder=sys.argv[1] if len(sys.argv)>1 else 'qa';out=P/folder
pdf=F.PdfDocument(str(out/'LUANVAN.pdf'));base=F.PdfDocument(str(P/'baseline/source.pdf'));texts=[];bounds=[];thumb=[];unchanged=[]
for i,p in enumerate(pdf):
 t=p.get_textpage();s=t.get_text_range();texts.append(s)
 for j in range(t.count_rects()):
  x0,y0,x1,y1=t.get_rect(j)
  if min(x0,y0)<-1 or x1>p.get_width()+1 or y1>p.get_height()+1:bounds.append(i+1);break
 if i<148 and not 3<=i<=14:
  bp=base[i];assert p.render(scale=.8).to_pil().tobytes()==bp.render(scale=.8).to_pil().tobytes(),('changed prefix page',i+1);bp.close();unchanged.append(i+1)
 if i>=148 or 3<=i<=14:
  im=p.render(scale=1.5).to_pil().convert('RGB');im.save(out/f'page-{i+1:03}.png');im.thumbnail((230,330));c=Image.new('RGB',(240,355),'#eee');c.paste(im,((240-im.width)//2,20));ImageDraw.Draw(c).text((4,3),str(i+1),fill='black');thumb.append(c)
 t.close();p.close()
assert not bounds,bounds
assert len(texts[-1].strip())>10,'Accidental trailing blank page'
for k in range(0,len(thumb),12):
 im=Image.new('RGB',(960,1065),'white')
 for j,c in enumerate(thumb[k:k+12]):im.paste(c,((j%4)*240,(j//4)*355))
 im.save(out/f'contact-{k:03}.png')
with ZipFile(P/'source.docx') as z:original={x:z.read(x) for x in z.namelist()}
with ZipFile(P/'LUANVAN.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
assert [k for k in original if original[k]!=parts[k]]==['word/document.xml']
a=E.fromstring(original['word/document.xml']);r=E.fromstring(parts['word/document.xml']);aa=list(a.find('w:body',N));bb=list(r.find('w:body',N));ed=json.loads((P/'edits.json').read_text(encoding='utf8'))
extra={ed['added_limitation'],ed['added_password_guide']};bb0=[x for x in bb if tx(x) not in extra];assert len(bb0)==len(aa)
def navnorm(e):
 e=deepcopy(e)
 for h in e.xpath('.//w:hyperlink',namespaces=N):
  ts=h.xpath('.//w:t',namespaces=N)
  if ts and ts[0].text=='2.3. Đối với quản trị viên và kế toán':ts[0].text='2.3. Đối với quản trị viên'
  if ts and ts[-1].text and ts[-1].text.isdigit():ts[-1].text='PAGE'
 return sh(e)
edit_ids={int(i) for i in ed['edited_paragraphs']}
for i,(x,y) in enumerate(zip(aa,bb0)):
 if i in edit_ids:
  assert sh(x.find('w:pPr',N))==sh(y.find('w:pPr',N)),i
  assert [sh(z) for z in x.xpath('.//w:rPr',namespaces=N)]==[sh(z) for z in y.xpath('.//w:rPr',namespaces=N)],i
 else:assert navnorm(x)==navnorm(y),i
for path in ['.//w:tblPr','.//w:tblGrid','.//w:sectPr','.//w:drawing']:
 assert [sh(x) for x in a.xpath(path,namespaces=N)]==[sh(x) for x in r.xpath(path,namespaces=N)],path
refs=aa[1697:1716];nrefs=bb0[1697:1716];assert [sh(x) for x in refs]==[sh(x) for x in nrefs]
mp=json.loads((out/'page-map.json').read_text(encoding='utf-8-sig'));updates=[]
for h in r.xpath('//w:hyperlink',namespaces=N):
 v=mp.get(h.get(W+'anchor'));ts=h.xpath('.//w:t',namespaces=N)
 if v and v['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():
  num=str(v['adjusted'])
  if ts[-1].text!=num:updates.append([h.get(W+'anchor'),ts[-1].text,num]);ts[-1].text=num
if folder=='qa':
 parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
 with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
  for i in infos:z.writestr(i,parts[i.filename])
else:assert not updates,updates
result={'pages':len(pdf),'baseline_pages':len(base),'out_of_page_text':bounds,'edited_paragraphs':sorted(edit_ids),'added_paragraphs':2,'bibliography_exactly_preserved':True,'other_chapters_preserved':True,'all_existing_paragraph_and_run_properties_preserved':True,'all_other_zip_parts_unchanged':True,'verified_unchanged_render_pages':unchanged,'cached_page_updates':updates,'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest()}
(out/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');(out/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
print(json.dumps({k:v for k,v in result.items() if k not in ['verified_unchanged_render_pages','cached_page_updates']},ensure_ascii=False));print('Page cache updates',len(updates))
