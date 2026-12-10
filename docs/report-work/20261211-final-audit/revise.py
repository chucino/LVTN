from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import re,json
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def replace(p,old,new):
 ts=p.xpath('.//w:t',namespaces=N);s=''.join(x.text or '' for x in ts);assert s.count(old)==1,(s,old)
 start=s.index(old);end=start+len(old);off=0;inserted=False
 for t in ts:
  v=t.text or '';lo=off;hi=off+len(v);off=hi
  if hi<=start or lo>=end:continue
  left=max(0,start-lo);right=min(len(v),end-lo)
  t.text=v[:left]+(new if not inserted else '')+v[right:];inserted=True;t.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
def rewrite(p,new):
 old=tx(p)
 if old!=new:replace(p,old,new)
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);old=list(b);changes=[]
def change(i,before,after,kind):
 replace(old[i],before,after);changes.append({'i':i,'kind':kind,'before':before,'after':after})
# Missing punctuation in seven section numbers; retain every formatting property.
for i in [233,244,441,740,875,976,1575]:
 s=tx(old[i]);m=re.match(r'^(\d+(?:\.\d+)+)\s',s);assert m,(i,s);change(i,m.group(1)+' ',m.group(1)+'. ','heading punctuation')
change(1000,'Các thuộc tính của Otps','Các thuộc tính của Otp','schema name in caption')
change(1234,'mục 3.4.11','mục 3.4.3','cross-reference after moved section')
figmap={23:8,24:9,**{i:i+2 for i in range(8,23)}}
for i,p in enumerate(old):
 if p.tag==W+'p':
  s=tx(p)
  matches=list(re.finditer(r'\bHình 3\.(\d+)(?!\d)',s))
  for m in reversed(matches):
   num=int(m.group(1))
   if num in figmap:change(i,m.group(0),'Hình 3.'+str(figmap[num]),'figure numbering')
# Update accessible image descriptions, if they include the old caption number.
for dp in r.xpath('//*[local-name()="docPr"]'):
 for attr in ['name','descr','title']:
  s=dp.get(attr)
  if s:dp.set(attr,re.sub(r'\bHình 3\.(\d+)(?!\d)',lambda m:'Hình 3.'+str(figmap.get(int(m.group(1)),int(m.group(1)))),s))
# Find real captions by the retained centered-caption formatting, not prose
# paragraphs that happen to begin with a reference such as "Bảng 4.2 gồm...".
captions={}
for i,p in enumerate(old):
 if p.tag==W+'p':
  s=tx(p);jc=p.find('w:pPr/w:jc',N)
  if re.match(r'^(Hình|Bảng)\s+(?:\d+|PL)\.\d+\s',s) and jc is not None and jc.get(W+'val')=='center':captions[s]=p
bm={x.get(W+'name'):x for x in r.xpath('//w:bookmarkStart',namespaces=N)}
def target(anchor):
 x=bm.get(anchor)
 if x is None:return None
 while x.getparent() is not b and x.getparent() is not None:x=x.getparent()
 if x.getparent() is not b:return None
 if x.tag==W+'p':return x
 return next((e for e in old[b.index(x)+1:] if tx(e).strip()),None)
nav=[]
for p in r.xpath('//w:p[w:hyperlink[@w:anchor]]',namespaces=N):
 h=p.find('w:hyperlink',N);anchor=h.get(W+'anchor');ts=h.xpath('.//w:t',namespaces=N)
 if not ts:continue
 label=''.join(x.text or '' for x in ts[:-1]);dest=target(anchor)
 if dest is None:
  assert label=='2.4. Sử dụng chatbot tra cứu',label
  # The user removed this appendix section; remove only its stale TOC row.
  parent=p.getparent();prev=p.getprevious();assert prev is not None
  for rr in list(p.findall('w:r',N)):
   if rr.find('w:fldChar',N) is not None:p.remove(rr);prev.append(rr)
  parent.remove(p);changes.append({'kind':'remove orphan TOC entry','before':label});continue
 if label=='Bảng 4.2 Bảng kịch bản kiểm thử':
  dest=captions[label]
  # Keep the original bookmark name/ID but anchor it at the actual caption.
  marker=bm[anchor];ident=marker.get(W+'id');end=next(x for x in r.xpath('//w:bookmarkEnd',namespaces=N) if x.get(W+'id')==ident)
  marker.getparent().remove(marker);end.getparent().remove(end);dest.insert(1,marker);dest.append(end)
  changes.append({'kind':'repair caption bookmark','before':anchor,'after':label})
 newlabel=tx(dest)
 if newlabel!=label:replace(h,label,newlabel);changes.append({'kind':'navigation title','before':label,'after':newlabel})
 nav.append((p,h,dest))
# Sort the retained TOC/list rows by the actual body order. This follows the
# user's new section position rather than moving the report content back.
groups={}
for p,h,dest in nav:groups.setdefault(p.getparent(),[]).append((p,h,dest))
for parent,rows in groups.items():
 before=list(parent);positions=[before.index(p) for p,h,d in rows];assert positions==list(range(min(positions),max(positions)+1))
 fieldends=[]
 for p,h,d in rows:
  for rr in list(p.findall('w:r',N)):
   fld=rr.find('w:fldChar',N)
   if fld is not None and fld.get(W+'fldCharType')=='end':p.remove(rr);fieldends.append(rr)
 ordered=sorted(rows,key=lambda row:b.index(row[2]))
 for p,h,d in rows:parent.remove(p)
 for j,(p,h,d) in enumerate(ordered):parent.insert(min(positions)+j,p)
 for rr in fieldends:ordered[-1][0].append(rr)
 if [p for p,h,d in rows]!=[p for p,h,d in ordered]:changes.append({'kind':'navigation row order','rows':len(rows)})
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for i in infos:z.writestr(i,parts[i.filename])
(P/'changes.json').write_text(json.dumps(changes,ensure_ascii=False,indent=2),encoding='utf8')
print('Changes',len(changes),'captions',len(captions),'navigation',len(nav));print(json.dumps(changes,ensure_ascii=False)[-1800:])
