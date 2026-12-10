from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,re
W=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def text(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
for name in ['source','reference']:
 with ZipFile(W/(name+'.docx')) as z:r=E.fromstring(z.read('word/document.xml'))
 body=r.find('w:body',N);blocks=[];lines=[]
 for i,x in enumerate(body):
  kind=E.QName(x).localname
  if kind=='tbl':
   rows=[['\n'.join(text(p) for p in c.findall('w:p',N)) for c in tr.findall('w:tc',N)] for tr in x.findall('w:tr',N)]
   blocks.append({'i':i,'type':kind,'rows':rows});lines.append(f'[{i} TABLE]\n'+'\n'.join(' | '.join(row) for row in rows))
  elif kind=='p':
   t=text(x);style=x.xpath('./w:pPr/w:pStyle/@w:val',namespaces=N)
   blocks.append({'i':i,'type':kind,'text':t,'style':style[0] if style else ''})
   if t:lines.append(f'[{i}] {t}')
 (W/(name+'-blocks.json')).write_text(json.dumps(blocks,ensure_ascii=False,indent=2),encoding='utf-8')
 master='\n'.join(lines);(W/(name+'-full.txt')).write_text(master,encoding='utf-8')
 headings=[b for b in blocks if b['type']=='p' and (b['style'].startswith('Heading') or re.search(r'PHẦN III|TÀI LIỆU THAM KHẢO|PHỤ LỤC',b['text']))]
 print(name,'chars',len(master),'blocks',len(body))
 print('END HEADINGS',json.dumps(headings[-22:],ensure_ascii=False))
 end_starts=[b['i'] for b in blocks if b['type']=='p' and re.match(r'PHẦN III\b',b['text'])]
 if end_starts:
  start=end_starts[-1];tail='\n'.join(line for line in lines if int(re.match(r'\[(\d+)',line)[1])>=start)
 else:tail='\n'.join(lines[-15:])
 (W/(name+'-ending.txt')).write_text(tail,encoding='utf-8')
 print('TAIL\n',tail[:22000])
 if name=='source':
  cites=[{'i':b['i'],'text':b['text']} for b in blocks if b['type']=='p' and re.search(r'\[\d+(?:[–,\- ]\d+)*\]',b['text'])]
  (W/'existing-citations.json').write_text(json.dumps(cites,ensure_ascii=False,indent=2),encoding='utf-8')
  # Preserve complete readable document in bounded, ordered chunks.
  buf=[];size=0;k=1
  for line in lines:
   if size+len(line)>22000 and buf:
    (W/f'source-read-{k:02}.txt').write_text('\n'.join(buf),encoding='utf-8');k+=1;buf=[];size=0
   buf.append(line);size+=len(line)
  if buf:(W/f'source-read-{k:02}.txt').write_text('\n'.join(buf),encoding='utf-8')
