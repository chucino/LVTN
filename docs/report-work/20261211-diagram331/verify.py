from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json,sys,hashlib
import pypdfium2 as F
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','a':'http://schemas.openxmlformats.org/drawingml/2006/main','pic':'http://schemas.openxmlformats.org/drawingml/2006/picture'};W='{'+N['w']+'}'
def sh(e):return(e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(sh(x) for x in e))
with ZipFile(P/'source.docx') as z:src={n:z.read(n) for n in z.namelist()}
with ZipFile(P/'LUANVAN.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
assert [n for n in src if src[n]!=parts[n]]==['word/document.xml']
a=E.fromstring(src['word/document.xml']);r=E.fromstring(parts['word/document.xml']);aa=a.find('w:body',N);bb=r.find('w:body',N);check=deepcopy(r);cc=check.find('w:body',N)
for i in [728,730]:
 sp=cc[i].find('w:pPr/w:sectPr',N);assert sp is not None;sp.getparent().remove(sp)
for xp in ['.//wp:extent','.//pic:spPr/a:xfrm/a:ext']:
 x=aa[729].find(xp,N);y=cc[729].find(xp,N);y.set('cx',x.get('cx'));y.set('cy',x.get('cy'))
asp=next(s for x in list(aa)[729:] for s in x.xpath('.//w:sectPr|self::w:sectPr',namespaces=N));csp=next(s for x in list(cc)[731:] for s in x.xpath('.//w:sectPr|self::w:sectPr',namespaces=N));pn=asp.find('w:pgNumType',N);csp.find('w:pgNumType',N).set(W+'start',pn.get(W+'start'))
for x,y in zip(a.xpath('//w:hyperlink',namespaces=N),check.xpath('//w:hyperlink',namespaces=N)):
 xt=x.xpath('.//w:t',namespaces=N);yt=y.xpath('.//w:t',namespaces=N)
 if xt and yt and (xt[-1].text or '').isdigit() and (yt[-1].text or '').isdigit():yt[-1].text=xt[-1].text
assert sh(a)==sh(check),'Unexpected change outside diagram layout/page caches'
mode=sys.argv[1] if len(sys.argv)>1 else 'qa';mp=json.loads((P/mode/'page-map.json').read_text(encoding='utf-8-sig'));base=json.loads((P/'baseline/page-map.json').read_text(encoding='utf-8-sig'));updates=[]
for h in r.xpath('//w:hyperlink[@w:anchor]',namespaces=N):
 key=h.get(W+'anchor');v=mp.get(key);old=base.get(key);ts=h.xpath('.//w:t',namespaces=N)
 if not(v and old and ts and (ts[-1].text or '').isdigit()):continue
 if v['page']!=old['page']:
  num=str(v['adjusted'])
  if ts[-1].text!=num:updates.append([key,ts[-1].text,num]);ts[-1].text=num
if mode=='qa':
 parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
 with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
  for i in infos:z.writestr(i,parts[i.filename])
else:assert not updates
pdf=F.PdfDocument(str(P/mode/'LUANVAN.pdf'));baseline=F.PdfDocument(str(P/'baseline/source.pdf'));di=[]
for i,q in enumerate(pdf):
 t=q.get_textpage();s=t.get_text_range()
 if 'Hình 3.3 Sơ đồ lớp tổng thể' in s and i>25:
  assert q.get_width()>q.get_height();assert len(s.strip())<100;di.append(i+1);q.render(scale=1.5).to_pil().save(P/mode/'diagram.png')
  assert pdf[i+1].get_width()<pdf[i+1].get_height()
 t.close();q.close()
assert len(di)==1
assert len(pdf)==len(baseline)+1
res={'pages_before':len(baseline),'pages_after':len(pdf),'diagram_physical_page':di[0],'diagram_alone_on_landscape_page':True,'following_pages_portrait':True,'all_non_layout_content_preserved':True,'all_images_unchanged_bytes':True,'other_package_parts_unchanged':True,'page_cache_updates':updates,'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest()}
(P/mode/'verification.json').write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps({k:v for k,v in res.items() if k!='page_cache_updates'},ensure_ascii=False));print('Affected page-cache updates',len(updates))
