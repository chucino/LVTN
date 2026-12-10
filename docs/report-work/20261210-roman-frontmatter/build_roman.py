from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json,hashlib
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
PK='http://schemas.openxmlformats.org/package/2006/relationships';CT='http://schemas.openxmlformats.org/package/2006/content-types'
def q(s):
 p,t=s.split(':');return '{'+N[p]+'}'+t
def node(s,**attrs):return E.Element(q(s),{q(k):str(v) for k,v in attrs.items()})
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);before=list(b);before_text=[tx(x) for x in before]
find=lambda title:next(p for p in b if p.tag==q('w:p') and tx(p)==title)
thanks=find('LỜI CẢM ƠN');abstract=find('ABSTRACT');after=find('PHẦN I GIỚI THIỆU')
sections=r.xpath('//w:sectPr',namespaces=N);assert len(sections)==4
assert sections[0].getparent().getparent() is b[b.index(after)-1]
tables=[E.tostring(x) for x in r.xpath('//w:tbl',namespaces=N)];maths=[E.tostring(x) for x in r.xpath('//m:oMath',namespaces=N)]
rels=E.fromstring(parts['word/_rels/document.xml.rels']);ct=E.fromstring(parts['[Content_Types].xml'])
newparts={}
def add_footer(name,number=False):
 f=E.Element(q('w:ftr'),nsmap={'w':N['w']});p=E.SubElement(f,q('w:p'))
 if number:
  pp=E.SubElement(p,q('w:pPr'));pp.append(node('w:spacing',**{'w:before':0,'w:after':0,'w:line':240,'w:lineRule':'auto'}));pp.append(node('w:jc',**{'w:val':'center'}));pp.append(node('w:ind',**{'w:left':-1984,'w:right':-1133,'w:firstLine':0}))
  field=node('w:fldSimple',**{'w:instr':' PAGE \\* roman '});rr=node('w:r');rp=node('w:rPr');rp.append(node('w:rFonts',**{'w:ascii':'Times New Roman','w:hAnsi':'Times New Roman','w:eastAsia':'Times New Roman','w:cs':'Times New Roman'}));rp.append(node('w:sz',**{'w:val':26}));rp.append(node('w:color',**{'w:val':'000000'}));rr.append(rp);E.SubElement(rr,q('w:t')).text='i';field.append(rr);p.append(field)
 path='word/'+name+'.xml';newparts[path]=E.tostring(f,xml_declaration=True,encoding='UTF-8',standalone=True)
 rid='rId_'+name
 E.SubElement(rels,'{'+PK+'}Relationship',Id=rid,Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer',Target=name+'.xml')
 E.SubElement(ct,'{'+CT+'}Override',PartName='/'+path,ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml')
 return rid
roman_rid=add_footer('footer_front_roman',True);blank_rid=add_footer('footer_outside_roman_blank')
def assign(sp,rid):
 for c in list(sp):
  if E.QName(c).localname=='footerReference':sp.remove(c)
 for kind in reversed(['default','even','first']):sp.insert(0,node('w:footerReference',**{'w:type':kind,'r:id':rid}))
cover_sp=deepcopy(sections[0])
for c in list(cover_sp):
 if E.QName(c).localname in ('pgNumType','type'):cover_sp.remove(c)
assign(cover_sp,blank_rid)
cover_sp.insert(3,node('w:type',**{'w:val':'nextPage'}))
cover_end=node('w:p');pp=E.SubElement(cover_end,q('w:pPr'));pp.append(node('w:spacing',**{'w:before':0,'w:after':0,'w:line':20,'w:lineRule':'exact'}));rp=E.SubElement(pp,q('w:rPr'));rp.append(node('w:sz',**{'w:val':2}));pp.append(cover_sp)
b.insert(b.index(thanks),cover_end)
pb=thanks.find('w:pPr/w:pageBreakBefore',N)
if pb is not None:pb.getparent().remove(pb)
assign(sections[0],roman_rid)
pg=sections[0].find('w:pgNumType',N)
if pg is None:pg=node('w:pgNumType');sections[0].append(pg)
pg.set(q('w:fmt'),'lowerRoman');pg.set(q('w:start'),'1')
for sp in sections[1:]:assign(sp,blank_rid)
next_id=max(int(x) for x in r.xpath('//w:bookmarkStart/@w:id',namespaces=N))+1
for p,name in [(thanks,'nc_roman_start'),(abstract,'nc_roman_abstract'),(after,'nc_roman_after')]:
 p.insert(1,node('w:bookmarkStart',**{'w:name':name,'w:id':next_id}));p.append(node('w:bookmarkEnd',**{'w:id':next_id}));next_id+=1
assert [tx(x) for x in b if x is not cover_end]==before_text
assert [E.tostring(x) for x in r.xpath('//w:tbl',namespaces=N)]==tables
assert [E.tostring(x) for x in r.xpath('//m:oMath',namespaces=N)]==maths
assert len(r.xpath('//w:sectPr',namespaces=N))==5
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
parts['word/_rels/document.xml.rels']=E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True)
parts['[Content_Types].xml']=E.tostring(ct,xml_declaration=True,encoding='UTF-8',standalone=True)
out=W/'LUANVAN_danh_so_la_ma_phan_dau.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
 for path,data in newparts.items():z.writestr(path,data)
proof={'all_body_text_preserved':True,'all_table_xml_preserved':True,'all_equation_xml_preserved':True,'all_original_media_and_other_parts_preserved':True,'number_format':'lowerRoman','number_start':'LỜI CẢM ƠN = i','last_numbered_section':'ABSTRACT','cover_and_after_abstract_blank_footer':True,'source_sha256':hashlib.sha256((W/'source.docx').read_bytes()).hexdigest(),'final_sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
(W/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(proof,ensure_ascii=False))
