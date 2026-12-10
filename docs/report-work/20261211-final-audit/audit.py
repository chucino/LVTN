from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from collections import Counter,defaultdict
import re,json,sys
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
input_name=sys.argv[1] if len(sys.argv)>1 else 'source'
with ZipFile(P/(input_name+'.docx')) as z:r=E.fromstring(z.read('word/document.xml'));styles=E.fromstring(z.read('word/styles.xml'))
b=r.find('w:body',N);body=list(b);outline=[];captions=[];refs=[];suspicious=[];allp=[]
for i,e in enumerate(body):
 if e.tag==W+'p':
  s=tx(e);pstyle=e.find('w:pPr/w:pStyle',N);style=pstyle.get(W+'val') if pstyle is not None else ''
  if style.startswith('Heading') or re.match(r'^(PHẦN|CHƯƠNG|TÀI LIỆU THAM KHẢO|PHỤ LỤC|LỜI CẢM ƠN|CAM KẾT|TÓM LƯỢC|ABSTRACT|MỤC LỤC|DANH MỤC)',s):outline.append({'i':i,'style':style,'text':s})
  jc=e.find('w:pPr/w:jc',N)
  if re.match(r'^(Hình|Bảng)\s+(?:\d+|PL)\.\d+\s',s) and jc is not None and jc.get(W+'val')=='center':captions.append({'i':i,'text':s,'key':re.match(r'^(Hình|Bảng)\s+((?:\d+|PL)\.\d+)',s).group(0)})
 for p in ([e] if e.tag==W+'p' else e.xpath('.//w:p',namespaces=N)):
  if p.xpath('.//w:hyperlink',namespaces=N) and e.tag!=W+'p':continue
  s=tx(p);allp.append([i,s])
  for m in re.finditer(r'\b(Hình|Bảng)\s+((?:\d+|PL)\.\d+)(?!\d)',s):refs.append({'i':i,'key':m.group(0),'text':s[:1300]})
  reasons=[]
  if re.search(r'(?<!\.)\.\.(?!\.)|\s+[.,;:]|[.,;:]\s*[.,;:](?!\d)',s):reasons.append('punctuation')
  if re.search(r'\b(\w+)\s+\1\b',s,re.I):reasons.append('repeated_word')
  if re.search(r'Error!|Bookmark not defined|Reference source not found|Lỗi!|lỗi tham chiếu|lỗi nguồn tham chiếu|luồn xử|chức năg|thây đổi|tài liêu|kiển thử',s,re.I):reasons.append('suspect_text')
  if reasons:suspicious.append({'i':i,'reasons':reasons,'text':s})
# Locate each navigation target at its first body paragraph after bookmark start.
target={}
for bm in r.xpath('//w:bookmarkStart',namespaces=N):
 e=bm
 while e.getparent() is not b and e.getparent() is not None:e=e.getparent()
 if e.getparent() is not b:continue
 i=b.index(e);name=bm.get(W+'name')
 if e.tag==W+'p':target[name]={'i':i,'text':tx(e)}
 elif e.tag==W+'bookmarkStart':
  j=next((j for j in range(i+1,len(body)) if tx(body[j]).strip()),None)
  if j is not None:target[name]={'i':j,'text':tx(body[j])}
nav=[]
for h in r.xpath('//w:hyperlink[@w:anchor]',namespaces=N):
 s=tx(h);anchor=h.get(W+'anchor');ts=h.xpath('.//w:t/text()',namespaces=N)
 nav.append({'anchor':anchor,'text':s,'label':''.join(ts[:-1]) if len(ts)>1 and re.fullmatch(r'\d+|[ivxlcdm]+',ts[-1]) else s,'page':ts[-1] if len(ts)>1 and re.fullmatch(r'\d+|[ivxlcdm]+',ts[-1]) else None,'target':target.get(anchor)})
seq=[]
for kind in ['Hình','Bảng']:
 for ch in ['1','2','3','4','PL']:
  cs=[x for x in captions if x['key'].startswith(kind+' '+ch+'.')];ns=[int(x['key'].split('.')[-1]) for x in cs]
  seq.append({'kind':kind,'chapter':ch,'numbers':ns,'expected':list(range(1,max(ns)+1)) if ns else [],'ok':ns==list(range(1,len(ns)+1))})
keys={x['key'] for x in captions};missing=[x for x in refs if x['key'] not in keys]
navmismatch=[x for x in nav if x['target'] and x['label']!=x['target']['text']]
seen=Counter(x.get(W+'name') for x in r.xpath('//w:bookmarkStart',namespaces=N));duplicates={k:v for k,v in seen.items() if v>1}
res={'outline':outline,'captions':captions,'sequences':seq,'references':refs,'missing_reference_targets':missing,'navigation':nav,'navigation_title_mismatches':navmismatch,'missing_bookmark_targets':[x for x in nav if not x['target']],'duplicate_bookmark_names':duplicates,'suspicious':suspicious,'fields':r.xpath('//w:instrText/text()|//w:fldSimple/@w:instr',namespaces=N)}
(P/(input_name+'-audit.json')).write_text(json.dumps(res,ensure_ascii=False,indent=2),encoding='utf8');(P/(input_name+'-paragraphs.json')).write_text(json.dumps(allp,ensure_ascii=False),encoding='utf8')
(P/(input_name+'-outline.txt')).write_text('\n'.join(str(x['i'])+' '+x['style']+' '+x['text'] for x in outline),encoding='utf8')
print('HEADINGS',len(outline),'CAPTIONS',len(captions),'NAV',len(nav),'SUSPICIOUS',len(suspicious));print('SEQUENCE ISSUES',[x for x in seq if not x['ok']]);print('MISSING REF',missing);print('NAV TITLE MISMATCHES',json.dumps(navmismatch,ensure_ascii=False));print('MISSING BOOKMARKS',json.dumps(res['missing_bookmark_targets'],ensure_ascii=False));print('DUPLICATE BOOKMARKS',duplicates)
