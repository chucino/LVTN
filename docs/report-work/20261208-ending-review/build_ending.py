from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from copy import deepcopy
from lxml import etree as E
import json, hashlib

W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
   'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
REL='http://schemas.openxmlformats.org/package/2006/relationships'
def q(name): return '{'+N['w']+'}'+name
def el(tag, **attrs):
 x=E.Element(q(tag))
 for k,v in attrs.items(): x.set(q(k),str(v))
 return x
def text(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
def setprop(parent,name,**attrs):
 x=parent.find('w:'+name,N)
 if x is None:x=el(name);parent.append(x)
 for k,v in attrs.items():x.set(q(k),str(v))
 return x

source=W/'latest-source.docx'
with ZipFile(source) as z:
 parts={p:z.read(p) for p in z.namelist()};infos=z.infolist()
root=E.fromstring(parts['word/document.xml']);body=root.find('w:body',N)
assert len(body)==1335 and text(body[1333]).startswith('Tuy nhiên, kết quả trên')
original=[E.tostring(x) for x in body]
rels=E.fromstring(parts['word/_rels/document.xml.rels'])
numbering=E.fromstring(parts['word/numbering.xml'])
base_body=body[1219];base_h1=body[1214];base_h2=body[1216];base_h3=body[1218]
templates={'body':base_body,'part':base_h1,'h2':base_h2,'h3':base_h3,'subtitle':base_h2}
new_nodes=[];new_links=[]
bookmark_id=max(int(x) for x in root.xpath('//w:bookmarkStart/@w:id',namespaces=N))+1

def run(content, props=None, italic=False):
 r=el('r');rp=deepcopy(props if props is not None else base_body.find('w:r/w:rPr',N))
 if rp is not None:
  if italic:setprop(rp,'i',val='1')
  r.append(rp)
 t=el('t');t.set('{http://www.w3.org/XML/1998/namespace}space','preserve');t.text=content;r.append(t)
 return r

def paragraph(content,kind='body'):
 global bookmark_id
 template=templates[kind];p=el('p');pp=deepcopy(template.find('w:pPr',N));p.append(pp)
 if kind in ['part','h2','h3','subtitle']:
  setprop(pp,'keepNext',val='1');setprop(pp,'keepLines',val='1')
 if kind=='subtitle':
  for x in list(pp):
   if E.QName(x).localname in ['pStyle','pageBreakBefore']:pp.remove(x)
  setprop(pp,'jc',val='center');setprop(pp,'spacing',before='0',after='160',line='288',lineRule='auto')
 if kind=='part':
  marker=el('bookmarkStart',id=bookmark_id,name='_NextCode_End_'+str(bookmark_id));p.append(marker)
  p.append(el('bookmarkEnd',id=bookmark_id));bookmark_id+=1
 p.append(run(content,template.find('w:r/w:rPr',N)))
 return p

def add(p):new_nodes.append(p);body.insert(len(body)-1,p)

def hyperlink(p,label,url):
 ident='rIdNextCodeEnd'+str(len(new_links)+1)
 assert not rels.xpath('//*[@Id="'+ident+'"]')
 relation=E.Element('{'+REL+'}Relationship',Id=ident,Type=N['r']+'/hyperlink',Target=url,TargetMode='External');rels.append(relation)
 h=el('hyperlink');h.set('{'+N['r']+'}id',ident);h.set(q('history'),'1')
 r=run(label);rp=r.find('w:rPr',N);setprop(rp,'color',val='0000FF');setprop(rp,'u',val='single');h.append(r);p.append(h)
 new_links.append({'label':label,'url':url,'id':ident})

abstract_id=max((int(x) for x in numbering.xpath('./w:abstractNum/@w:abstractNumId',namespaces=N)),default=-1)+1
abstract=el('abstractNum',abstractNumId=abstract_id);abstract.append(el('multiLevelType',val='singleLevel'))
lvl=el('lvl',ilvl='0')
for name,attrs in [('start',{'val':'1'}),('numFmt',{'val':'decimal'}),('lvlText',{'val':'%1.'}),('lvlJc',{'val':'left'})]:lvl.append(el(name,**attrs))
lp=el('pPr');tabs=el('tabs');tabs.append(el('tab',val='num',pos='420'));lp.append(tabs);lp.append(el('ind',left='420',hanging='420'));lvl.append(lp);abstract.append(lvl)
nums=numbering.findall('w:num',N);numbering.insert(list(numbering).index(nums[0]) if nums else len(numbering),abstract)
num_id=max((int(x) for x in numbering.xpath('./w:num/@w:numId',namespaces=N)),default=0)+1
def steps(items):
 global num_id
 n=el('num',numId=num_id);n.append(el('abstractNumId',val=abstract_id))
 override=el('lvlOverride',ilvl='0');override.append(el('startOverride',val='1'));n.append(override);numbering.append(n)
 for value in items:
  p=paragraph(value);pp=p.find('w:pPr',N);np=el('numPr');np.append(el('ilvl',val='0'));np.append(el('numId',val=num_id));pp.insert(0,np)
  setprop(pp,'ind',left='420',hanging='420');setprop(pp,'spacing',after='100',line='288',lineRule='auto');add(p)
 num_id+=1

def table(data):
 t=el('tbl');pr=el('tblPr');pr.append(el('tblW',w='8789',type='dxa'));pr.append(el('tblLayout',type='fixed'))
 borders=el('tblBorders')
 for side in ['top','left','bottom','right','insideH','insideV']:borders.append(el(side,val='single',sz='4',color='000000'))
 pr.append(borders);m=el('tblCellMar')
 for side,amount in [('top',80),('left',100),('bottom',80),('right',100)]:m.append(el(side,w=amount,type='dxa'))
 pr.append(m);t.append(pr);grid=el('tblGrid')
 for width in data['widths']:grid.append(el('gridCol',w=width))
 t.append(grid)
 for index,row in enumerate([data['headers']]+data['rows']):
  tr=el('tr');trpr=el('trPr');trpr.append(el('cantSplit'))
  if index==0:trpr.append(el('tblHeader'))
  tr.append(trpr)
  for width,value in zip(data['widths'],row):
   c=el('tc');cp=el('tcPr');cp.append(el('tcW',w=width,type='dxa'));cp.append(el('vAlign',val='top'))
   if index==0:cp.append(el('shd',fill='F2F2F2',val='clear'))
   c.append(cp);p=paragraph(value);pp=p.find('w:pPr',N);setprop(pp,'jc',val='left');setprop(pp,'spacing',after='40',before='0',line='288',lineRule='auto')
   if index==0:
    setprop(pp,'keepNext',val='1')
    for rp in p.findall('w:r/w:rPr',N):setprop(rp,'b',val='1')
   c.append(p);tr.append(c)
  t.append(tr)
 return t

def section(items):
 for kind,value in items:
  if kind=='steps':steps(value)
  elif kind=='table':add(table(value))
  elif kind=='caption':
   p=paragraph(value);pp=p.find('w:pPr',N);setprop(pp,'jc',val='center');setprop(pp,'keepNext',val='1');setprop(pp,'keepLines',val='1');add(p)
  elif kind=='link':
   p=paragraph('');p.remove(p.find('w:r',N));hyperlink(p,*value);add(p)
  else:
   p=paragraph(value,kind)
   if new_nodes and E.QName(new_nodes[-1]).localname=='tbl':setprop(p.find('w:pPr',N),'spacing',before='100')
   add(p)

content=json.loads((W/'ending-content.json').read_text(encoding='utf-8'))
section(content['conclusion'])

# Each entry below corresponds to an existing footnote, in first-appearance order.
sources=[
 ('Moodle','Activity completion','MoodleDocs 5.1',None),
 ('F8','F8 – Học lập trình để đi làm','F8',None),
 ('MDN Web Docs','Overview of HTTP','MDN Web Docs',None),
 ('Microsoft','TypeScript for the New Programmer','TypeScript Documentation',None),
 ('Vue.js','Introduction','Vue.js Guide',None),
 ('Vue Router','Introduction','Vue Router Documentation',None),
 ('Pinia','Introduction','Pinia Documentation',None),
 ('Vuetify','Why Vuetify?','Vuetify Documentation','https://vuetifyjs.com/vuetify/why-vuetify'),
 ('Tailwind CSS','Styling with utility classes','Tailwind CSS Documentation',None),
 ('Vite','Getting Started','Vite Guide',None),
 ('Axios','First steps','Axios Documentation',None),
 ('Node.js','Introduction to Node.js','Node.js Learn',None),
 ('NestJS','Providers','NestJS Documentation',None),
 ('NestJS','Validation','NestJS Documentation',None),
 ('MongoDB','Data Modeling in MongoDB','MongoDB Manual',None),
 ('Mongoose','Schemas','Mongoose Documentation',None),
 ('M. Jones, J. Bradley và N. Sakimura','JSON Web Token (JWT)','IETF, RFC 7519, tháng 5 năm 2015',None),
 ('Dự án node-argon2','node-argon2','GitHub',None),
 ('Nodemailer','SMTP transport','Nodemailer Documentation',None),
 ('payOS','payOS API','payOS Documentation',None),
 ('Vitest','Getting Started','Vitest Guide',None),
 ('NestJS','OpenAPI (Swagger)','NestJS Documentation',None),
 ('MongoDB','Unique Indexes and Duplicate Values','MongoDB Database Manual',None),
 ('LangChain','Retrieval','Docs by LangChain',None),
 ('LangChain','LangGraph overview','Docs by LangChain',None),
 ('Google','OpenAI compatibility','Gemini API Documentation',None),
 ('MDN Web Docs','Using server-sent events','MDN Web Docs',None)
]
footnotes=json.loads((W/'footnotes.json').read_text(encoding='utf-8'))
assert len(sources)==len(footnotes)==27 and all(f['contexts'] for f in footnotes)
add(paragraph('TÀI LIỆU THAM KHẢO','part'))
biblio=[]
for index,((author,title,site,new_url),footnote) in enumerate(zip(sources,footnotes),1):
 url=new_url or footnote['urls'][0]
 p=paragraph(f'[{index}] {author}, “{title},” {site}. Truy cập ngày 08/12/2026. [Trực tuyến]. Địa chỉ: ')
 pp=p.find('w:pPr',N);setprop(pp,'ind',left='560',hanging='560');setprop(pp,'jc',val='left');setprop(pp,'keepLines',val='1');setprop(pp,'spacing',after='80',before='0',line='288',lineRule='auto')
 hyperlink(p,url,url);add(p)
 biblio.append({'number':index,'author':author,'title':title,'site':site,'url':url,'original_citation':footnote['text'],'original_url':footnote['urls'][0]})

section(content['appendix'])
assert [E.tostring(x) for x in body[:1334]]==original[:1334]
assert E.tostring(body[-1])==original[-1]

changed={'word/document.xml':E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True),
         'word/_rels/document.xml.rels':E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True),
         'word/numbering.xml':E.tostring(numbering,xml_declaration=True,encoding='UTF-8',standalone=True)}
out=W/'LUANVAN_hoan_thien_ba_phan_cuoi.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,changed.get(info.filename,parts[info.filename]))
audit={'source_sha256':hashlib.sha256(source.read_bytes()).hexdigest(),
       'output_sha256':hashlib.sha256(out.read_bytes()).hexdigest(),
       'original_body_nodes_preserved':1334,'original_section_properties_preserved':True,
       'changed_package_parts':list(changed),'added_body_elements':len(new_nodes),
       'new_hyperlinks':new_links,'bibliography':biblio}
(W/'ending-validation.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'ending-preview.txt').write_text('\n\n'.join(text(n) for n in new_nodes),encoding='utf-8')
print(json.dumps({k:v for k,v in audit.items() if k not in ['new_hyperlinks','bibliography']},ensure_ascii=False))
