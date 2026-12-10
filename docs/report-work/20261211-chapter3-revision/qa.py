from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
from PIL import Image,ImageDraw
import pypdfium2 as F
import json,sys,re,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def sh(e):return(e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(sh(c) for c in e))
folder=sys.argv[1] if len(sys.argv)>1 else 'qa';out=P/folder
pdf=F.PdfDocument(str(out/'LUANVAN.pdf'));texts=[];thumb=[];bad=[]
for i,p in enumerate(pdf):
 t=p.get_textpage();s=t.get_text_range();texts.append(s)
 for j in range(t.count_rects()):
  x0,y0,x1,y1=t.get_rect(j)
  if min(x0,y0)<-1 or x1>p.get_width()+1 or y1>p.get_height()+1:bad.append(i+1);break
 t.close();p.close()
start=next(i for i,s in enumerate(texts) if i>25 and 'CHƯƠNG 3 THIẾT KẾ' in s)
end=next(i for i,s in enumerate(texts) if i>start and 'CHƯƠNG 4 KIỂM THỬ' in s)
for i in list(range(3,15))+list(range(start,end)):
 p=pdf[i];im=p.render(scale=1.3).to_pil().convert('RGB');im.save(out/f'page-{i+1:03}.png');im.thumbnail((195,280));c=Image.new('RGB',(205,305),'#eee');c.paste(im,((205-im.width)//2,20));ImageDraw.Draw(c).text((5,3),str(i+1),fill='black');thumb.append(c);p.close()
for k in range(0,len(thumb),20):
 im=Image.new('RGB',(1025,1220),'white')
 for j,c in enumerate(thumb[k:k+20]):im.paste(c,((j%5)*205,(j//5)*305))
 im.save(out/f'contact-{k:03}.png')
(out/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
with ZipFile(P/'source.docx') as z:a=E.fromstring(z.read('word/document.xml'))
with ZipFile(P/'LUANVAN.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);aa=list(a.find('w:body',N));bb=list(r.find('w:body',N))
def region(x,begin,end):
 lo=next(i for i,e in enumerate(x) if tx(e).startswith(begin));hi=next(i for i,e in enumerate(x) if i>lo and tx(e).startswith(end));return x[lo:hi]
assert [sh(x) for x in region(aa,'3.3. Thiết kế','3.4. Các luồng')]==[sh(x) for x in region(bb,'3.3. Thiết kế','3.4. Các luồng')]
assert [sh(x) for x in region(aa,'CHƯƠNG 4 KIỂM THỬ','PHẦN III. KẾT LUẬN')]==[sh(x) for x in region(bb,'CHƯƠNG 4 KIỂM THỬ','PHẦN III. KẾT LUẬN')]
# Normalize page cache only; no external content is allowed to change except UC22.
def norm(e):
 e=deepcopy(e)
 for p in e.xpath('.//w:p[w:hyperlink]',namespaces=N):
  if any(h.get(W+'anchor') in ['NC3_password_flows','NC3_figure_reset','NC3_figure_change'] for h in p.findall('w:hyperlink',N)):p.getparent().remove(p)
  elif tx(p).startswith('Hình 3.22 '):
   for rr in p.findall('w:r',N):
    if rr.find('w:fldChar',N) is not None:p.remove(rr)
 for h in e.xpath('.//w:hyperlink',namespaces=N):
  ts=h.xpath('.//w:t',namespaces=N)
  if ts and ts[-1].text and ts[-1].text.isdigit():ts[-1].text='PAGE'
 return sh(e)
navnames=['NC3_password_flows','NC3_figure_reset','NC3_figure_change']
ap=aa[:887];bp=bb[:bb.index(next(e for e in bb if tx(e)=='CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP'))]
assert len(ap)==len(bp)
changed=[i for i,(x,y) in enumerate(zip(ap,bp)) if norm(x)!=norm(y)]
assert len(changed)==1,changed
for i in changed:
 if aa[i].tag==W+'tbl':assert 'UC22' in tx(aa[i]) and len(aa[i].findall('w:tr',N))<15
 else:assert tx(aa[i]).startswith('Hình 3.22 ')
assert not bad,bad
mp=json.loads((out/'page-map.json').read_text(encoding='utf-8-sig'));updates=[]
for h in r.xpath('//w:hyperlink',namespaces=N):
 v=mp.get(h.get(W+'anchor'));ts=h.xpath('.//w:t',namespaces=N)
 if v and v['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():
  num=str(v['adjusted'])
  if ts[-1].text!=num:updates.append([h.get(W+'anchor'),ts[-1].text,num]);ts[-1].text=num
if folder=='qa':
 parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
 with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
  for inf in infos:z.writestr(inf,parts[inf.filename])
else:assert not updates,updates
result={'pages':len(pdf),'chapter3_physical_pages':[start+1,end],'out_of_page_text':bad,'section33_exactly_preserved':True,'chapter4_exactly_preserved':True,'outside_chapter3_content_changes':'UC22 actors and related role wording only; navigation additions/page cache','cached_page_updates':updates,'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest()}
(out/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(result,ensure_ascii=False)[:1800])
