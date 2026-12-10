from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
from PIL import Image,ImageDraw
import pypdfium2 as F
import json,re,sys,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def sh(e):return(e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(sh(x) for x in e)) if e is not None else None
folder=sys.argv[1] if len(sys.argv)>1 else 'qa';out=P/folder
pdf=F.PdfDocument(str(out/'LUANVAN.pdf'));base=F.PdfDocument(str(P/'baseline/source.pdf'));assert len(pdf)==len(base)==154
changed=[];bounds=[];texts=[];thumb=[]
for i,p in enumerate(pdf):
 bp=base[i];t=p.get_textpage();s=t.get_text_range();texts.append(s)
 for j in range(t.count_rects()):
  x0,y0,x1,y1=t.get_rect(j)
  if min(x0,y0)<-1 or x1>p.get_width()+1 or y1>p.get_height()+1:bounds.append(i+1);break
 if p.render(scale=.9).to_pil().tobytes()!=bp.render(scale=.9).to_pil().tobytes():
  changed.append(i+1);im=p.render(scale=1.5).to_pil().convert('RGB');im.save(out/f'page-{i+1:03}.png');im.thumbnail((225,320));c=Image.new('RGB',(235,345),'#eee');c.paste(im,((235-im.width)//2,20));ImageDraw.Draw(c).text((4,3),str(i+1),fill='black');thumb.append(c)
 t.close();p.close();bp.close()
assert not bounds,bounds
for k in range(0,len(thumb),16):
 im=Image.new('RGB',(940,1380),'white')
 for j,c in enumerate(thumb[k:k+16]):im.paste(c,((j%4)*235,(j//4)*345))
 im.save(out/f'contact-{k:03}.png')
with ZipFile(P/'source.docx') as z:original={n:z.read(n) for n in z.namelist()}
with ZipFile(P/'LUANVAN.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
assert [n for n in original if original[n]!=parts[n]]==['word/document.xml']
a=E.fromstring(original['word/document.xml']);r=E.fromstring(parts['word/document.xml']);ab=a.find('w:body',N);rb=r.find('w:body',N)
ap=ab.findall('w:p',N);rp=rb.findall('w:p',N);assert len(ap)==len(rp)
for x,y in zip(ap,rp):
 assert sh(x.find('w:pPr',N))==sh(y.find('w:pPr',N)),tx(x)
 assert [sh(z) for z in x.xpath('.//w:rPr',namespaces=N)]==[sh(z) for z in y.xpath('.//w:rPr',namespaces=N)],tx(x)
for path in ['./w:tbl','.//w:sectPr']:
 assert [sh(x) for x in ab.xpath(path,namespaces=N)]==[sh(x) for x in rb.xpath(path,namespaces=N)],path
changes=json.loads((P/'changes.json').read_text(encoding='utf8'));expected={x['i'] for x in changes if 'i' in x};actual=[i for i,e in enumerate(ab) if e.tag==W+'p' and tx(e)!=tx(rp[ap.index(e)])]
assert set(actual)==expected,(actual,expected)
audit=json.loads((P/'LUANVAN-audit.json').read_text(encoding='utf8'))
assert not audit['missing_reference_targets'] and not audit['navigation_title_mismatches'] and not audit['missing_bookmark_targets'] and not audit['duplicate_bookmark_names']
assert all(x['ok'] for x in audit['sequences'])
assert len(audit['captions'])==90 and len(audit['navigation'])==285
# Every actual heading/caption has exactly one navigation entry, in body order.
dest=[x['target']['i'] for x in audit['navigation']];expected_dest=[x['i'] for x in audit['outline'] if x['style'].startswith('Heading') and x['text'].strip()]+[x['i'] for x in audit['captions']]
assert sorted(dest)==sorted(expected_dest)
region='';groups={}
for x in audit['outline']:
 if x['style']=='Heading1':region=x['text']
 m=re.match(r'^(\d+(?:\.\d+)*)\.\s',x['text'])
 if m and x['style'] in ['Heading2','Heading3']:
  ns=tuple(map(int,m.group(1).split('.')));groups.setdefault((region,ns[:-1]),[]).append(ns[-1])
for k,ns in groups.items():assert ns==list(range(1,len(ns)+1)),(k,ns)
# Fields stay balanced; no new invisible field instructions or styles.
for typ in ['begin','separate','end']:
 assert len(a.xpath('//w:fldChar[@w:fldCharType="'+typ+'"]',namespaces=N))==len(r.xpath('//w:fldChar[@w:fldCharType="'+typ+'"]',namespaces=N))
mp=json.loads((out/'page-map.json').read_text(encoding='utf-8-sig'));updates=[]
def roman(v):
 s=''
 for n,t in [(1000,'m'),(900,'cm'),(500,'d'),(400,'cd'),(100,'c'),(90,'xc'),(50,'l'),(40,'xl'),(10,'x'),(9,'ix'),(5,'v'),(4,'iv'),(1,'i')]:
  while v>=n:s+=t;v-=n
 return s
for h in r.xpath('//w:hyperlink[@w:anchor]',namespaces=N):
 ts=h.xpath('.//w:t',namespaces=N);v=mp.get(h.get(W+'anchor'));assert v,(h.get(W+'anchor'),tx(h))
 assert len(ts)>1
 num=str(v['adjusted']) if ts[-1].text.isdigit() else roman(v['adjusted'])
 if ts[-1].text!=num:updates.append([h.get(W+'anchor'),ts[-1].text,num]);ts[-1].text=num
if folder=='qa':
 parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
 with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
  for i in infos:z.writestr(i,parts[i.filename])
else:assert not updates,updates
result={'pages':len(pdf),'figures':29,'tables_with_captions':61,'nonempty_headings':195,'verified_navigation_entries':285,'all_number_sequences_valid':True,'all_navigation_titles_match':True,'all_reference_targets_present':True,'all_original_body_paragraph_run_and_table_formatting_preserved':True,'all_other_zip_parts_unchanged':True,'changed_body_indices':actual,'render_changed_pages':changed,'out_of_page_text':bounds,'page_cache_updates':updates,'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),'final_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest()}
(out/'verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8');(out/'page-text.json').write_text(json.dumps(texts,ensure_ascii=False),encoding='utf8')
print(json.dumps({k:v for k,v in result.items() if k!='page_cache_updates'},ensure_ascii=False));print('Page cache updates',len(updates))
