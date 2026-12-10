from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from copy import deepcopy
from lxml import etree as E
from collections import defaultdict,Counter
import re,json,hashlib
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
PK='http://schemas.openxmlformats.org/package/2006/relationships'
CT='http://schemas.openxmlformats.org/package/2006/content-types'
def q(s):
 p,t=s.split(':');return '{'+N[p]+'}'+t
def node(s,**attrs):return E.Element(q(s),{q(k):str(v) for k,v in attrs.items()})
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);source_children=list(b)
def find_title(title):return next(x for x in b if x.tag==q('w:p') and tx(x)==title)
toc_title=find_title('MỤC LỤC');tables_title=find_title('DANH MỤC BẢNG');figures_title=find_title('DANH MỤC HÌNH');commit_title=find_title('CAM KẾT KẾT QUẢ');part1=find_title('PHẦN I GIỚI THIỆU')
toc_i=b.index(toc_title);tab_i=b.index(tables_title);fig_i=b.index(figures_title);commit_i=b.index(commit_title);part1_i=b.index(part1)
# Retain the external bookmark immediately preceding each navigation heading.
def range_end_before(p):
 i=b.index(p)
 while i>0 and b[i-1].tag==q('w:bookmarkStart'):i-=1
 return i
nav_ranges=[(toc_i+1,range_end_before(tables_title)),(tab_i+1,range_end_before(figures_title)),(fig_i+1,range_end_before(commit_title))]
nav_indices={i for a,c in nav_ranges for i in range(a,c)}
source_nav_elements={id(source_children[i]) for i in nav_indices}
protected_elements=[x for i,x in enumerate(source_children) if i not in nav_indices]
protected_text=[tx(x) for x in protected_elements]
original_tables=[E.tostring(x) for x in r.xpath('//w:tbl',namespaces=N)]
original_math=[E.tostring(x) for x in r.xpath('//m:oMath',namespaces=N)]

# Keep the existing separate-page organization when removing old blank navigation paragraphs.
for title in (tables_title,figures_title):
 pp=title.find('w:pPr',N)
 if pp.find('w:pageBreakBefore',N) is None:pp.insert(0,node('w:pageBreakBefore',**{'w:val':1}))
 if pp.find('w:keepNext',N) is None:pp.insert(0,node('w:keepNext'))

# Repair the one real section heading that was manually formatted as body text.
repaired=find_title('3.3. Thiết kế lớp và cơ sở dữ liệu')
pp=repaired.find('w:pPr',N)
if pp.find('w:pStyle',N) is None:pp.insert(0,node('w:pStyle',**{'w:val':'Heading2'}))

headings=[];captions=[]
for i,p in enumerate(source_children):
 if i in nav_indices or p.tag!=q('w:p'):continue
 s=tx(p).strip()
 style=p.xpath('./w:pPr/w:pStyle/@w:val',namespaces=N)
 if s and style and re.fullmatch('Heading[123]',style[0]):headings.append({'element':p,'text':s,'level':int(style[0][-1]),'numbered':i>=part1_i,'original_i':i})
 m=re.match(r'^(Hình|Bảng) ((?:\d+|PL)\.(\d+))\s+(.+)$',s)
 if i>commit_i and m and p.xpath('./w:pPr/w:jc/@w:val',namespaces=N)==['center']:
  captions.append({'element':p,'text':s,'kind':m[1],'group':m[2].rsplit('.',1)[0],'number':int(m[3]),'original_i':i})
assert len(headings)>160,len(headings)
assert Counter(x['kind'] for x in captions)=={'Bảng':61,'Hình':27}
caption_groups=defaultdict(list)
for c in captions:caption_groups[(c['kind'],c['group'])].append(c['number'])
for k,nums in caption_groups.items():assert nums==list(range(1,len(nums)+1)),(k,nums)

# Verify numeric heading order independently inside each part/chapter.
scope='front';sequences=defaultdict(list);available=defaultdict(set)
for h in headings:
 s=h['text']
 if s.startswith('PHẦN'):scope=s
 if s.startswith('CHƯƠNG'):scope=s
 if s in ('TÀI LIỆU THAM KHẢO','PHỤ LỤC'):scope=s
 m=re.match(r'^(\d+(?:\.\d+)*)\.?\s',s)
 if m:
  ns=tuple(map(int,m[1].split('.')));key=(scope,ns[:-1]);sequences[key].append(ns[-1]);available[scope].add(ns)
for k,seq in sequences.items():assert seq==list(range(1,len(seq)+1)),('heading order',k,seq)
for scope,vals in available.items():
 for v in vals:
  if len(v)>1 and not scope.startswith('CHƯƠNG'):assert v[:-1] in vals,(scope,v)
  if len(v)>2 and scope.startswith('CHƯƠNG'):assert v[:-1] in vals,(scope,v)

next_id=max(int(v) for v in r.xpath('//w:bookmarkStart/@w:id',namespaces=N))+1
existing_names=set(r.xpath('//w:bookmarkStart/@w:name',namespaces=N))
def anchor(p,name):
 global next_id
 assert name not in existing_names
 existing_names.add(name)
 start=node('w:bookmarkStart',**{'w:name':name,'w:id':next_id});end=node('w:bookmarkEnd',**{'w:id':next_id});next_id+=1
 idx=1 if p.find('w:pPr',N) is not None else 0;p.insert(idx,start);p.append(end)
 return name
for i,h in enumerate(headings,1):h['anchor']=anchor(h['element'],f'nc_fmt_h{i:03}')
for i,c in enumerate(captions,1):c['anchor']=anchor(c['element'],f'nc_fmt_c{i:03}')

def run(text,bold=False):
 rr=node('w:r');rp=node('w:rPr');rp.append(node('w:rFonts',**{'w:ascii':'Times New Roman','w:hAnsi':'Times New Roman','w:eastAsia':'Times New Roman','w:cs':'Times New Roman'}));rp.append(node('w:color',**{'w:val':'000000'}));rp.append(node('w:sz',**{'w:val':26}));rp.append(node('w:szCs',**{'w:val':26}))
 if bold:rp.append(node('w:b',**{'w:val':1}))
 rr.append(rp)
 if text is not None:
  t=E.SubElement(rr,q('w:t'));t.set('{http://www.w3.org/XML/1998/namespace}space','preserve');t.text=text
 return rr
def entry(item,role):
 p=node('w:p');pp=node('w:pPr');p.append(pp)
 tabs=E.SubElement(pp,q('w:tabs'));tabs.append(node('w:tab',**{'w:val':'right','w:leader':'dot','w:pos':8789}))
 pp.append(node('w:spacing',**{'w:before':0,'w:after':60 if role=='toc' else 80,'w:line':276,'w:lineRule':'auto'}))
 indent=(item.get('level',1)-1)*240 if role=='toc' else 0
 pp.append(node('w:ind',**{'w:left':indent,'w:right':0,'w:firstLine':0}))
 link=node('w:hyperlink',**{'w:anchor':item['anchor'],'w:history':1});link.append(run(item['text']));p.append(link)
 if item.get('numbered',True):
  rr=run(None);rr.append(node('w:tab'));p.append(rr)
  field=node('w:fldSimple',**{'w:instr':' PAGEREF '+item['anchor']+' \\h '});field.append(run('1'));p.append(field)
 return p
new_toc=[entry(h,'toc') for h in headings]
new_tabs=[entry(c,'list') for c in captions if c['kind']=='Bảng']
new_figs=[entry(c,'list') for c in captions if c['kind']=='Hình']
for (a,c),replacement in reversed(list(zip(nav_ranges,[new_toc,new_tabs,new_figs]))):
 for x in source_children[a:c]:b.remove(x)
 for offset,x in enumerate(replacement):b.insert(a+offset,x)

# Separate preliminary pages from the consecutively numbered main report.
sections=r.xpath('//w:sectPr',namespaces=N);assert len(sections)==3
front=deepcopy(sections[0])
for c in list(front):
 if E.QName(c).localname in ('footerReference','headerReference','pgNumType','titlePg','type'):front.remove(c)
front.insert(0,node('w:type',**{'w:val':'nextPage'}))
part1_pos=b.index(part1)
previous=next(x for x in reversed(list(b)[:part1_pos]) if x.tag==q('w:p'))
pr=previous.find('w:pPr',N)
if pr is None:pr=node('w:pPr');previous.insert(0,pr)
assert pr.find('w:sectPr',N) is None
pr.append(front)
pb=part1.find('w:pPr/w:pageBreakBefore',N)
if pb is not None:pb.getparent().remove(pb)

rels=E.fromstring(parts['word/_rels/document.xml.rels']);ct=E.fromstring(parts['[Content_Types].xml'])
newparts={}
def footer(name,left,right):
 root=E.Element(q('w:ftr'),nsmap={'w':N['w']});p=E.SubElement(root,q('w:p'));pp=E.SubElement(p,q('w:pPr'))
 pp.append(node('w:spacing',**{'w:before':0,'w:after':0,'w:line':240,'w:lineRule':'auto'}));pp.append(node('w:jc',**{'w:val':'center'}))
 # The footer paragraph spans the physical page, so unequal thesis margins do not shift its center.
 pp.append(node('w:ind',**{'w:left':-left,'w:right':-right,'w:firstLine':0}))
 f=node('w:fldSimple',**{'w:instr':' PAGE '});f.append(run('1'));p.append(f)
 path='word/'+name+'.xml';newparts[path]=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
 rid='rId_'+name
 E.SubElement(rels,'{'+PK+'}Relationship',Id=rid,Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer',Target=name+'.xml')
 E.SubElement(ct,'{'+CT+'}Override',PartName='/'+path,ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml')
 return rid
portrait_rid=footer('footer_nc_center_portrait',1984,1133)
landscape_rid=footer('footer_nc_center_landscape',1700,1133)
for i,sp in enumerate(sections):
 for c in list(sp):
  if E.QName(c).localname in ('footerReference','pgNumType'):sp.remove(c)
 landscape=sp.find('w:pgSz',N).get(q('w:orient'))=='landscape';rid=landscape_rid if landscape else portrait_rid
 for kind in reversed(['default','even','first']):sp.insert(0,node('w:footerReference',**{'w:type':kind,'r:id':rid}))
 pg=node('w:pgNumType',**{'w:fmt':'decimal'})
 if i==0:pg.set(q('w:start'),'1')
 # pgNumType follows page size/margins in CT_SectPr.
 at=next((j+1 for j,c in reversed(list(enumerate(sp))) if E.QName(c).localname in ('pgMar','paperSrc','pgBorders')),len(sp));sp.insert(at,pg)

# All existing words, captions, table cells, equations, figures and their formatting remain unchanged.
assert [tx(x) for x in protected_elements]==protected_text
assert [E.tostring(x) for x in r.xpath('//w:tbl',namespaces=N)]==original_tables
assert [E.tostring(x) for x in r.xpath('//m:oMath',namespaces=N)]==original_math
assert len(r.xpath('//w:sectPr',namespaces=N))==4
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
parts['word/_rels/document.xml.rels']=E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True)
parts['[Content_Types].xml']=E.tostring(ct,xml_declaration=True,encoding='UTF-8',standalone=True)
out=W/'LUANVAN_dong_bo_muc_luc_va_so_trang.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
 for name,data in newparts.items():z.writestr(name,data)
manifest={'headings':[{k:v for k,v in h.items() if k!='element'} for h in headings],'captions':[{k:v for k,v in c.items() if k!='element'} for c in captions],'start_anchor':next(h['anchor'] for h in headings if h['element'] is part1),'navigation_counts':{'toc':len(new_toc),'tables':len(new_tabs),'figures':len(new_figs)},'caption_sequences':{str(k):v for k,v in caption_groups.items()}}
(W/'navigation-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
proof={'content_text_preserved':True,'all_tables_exactly_preserved':True,'all_equations_exactly_preserved':True,'all_media_parts_preserved':True,'heading_number_sequences_valid':True,'caption_number_sequences_valid':True,'counts':manifest['navigation_counts'],'repaired_heading_style':'3.3. Thiết kế lớp và cơ sở dữ liệu','page_number_start':'PHẦN I GIỚI THIỆU = 1','source_sha256':hashlib.sha256((W/'source.docx').read_bytes()).hexdigest(),'output_sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
(W/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(proof,ensure_ascii=False))
