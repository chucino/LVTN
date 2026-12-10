from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,copy,hashlib
from revisions import R,TABLE
W=Path(__file__).parent;ROOT=W.parents[2];N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
def read(name):
 with ZipFile(W/name) as z:return {n:z.read(n) for n in z.namelist()}
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def masked(e):
 c=copy.deepcopy(e)
 for t in c.xpath('.//w:t',namespaces=N):
  t.text='';t.attrib.pop('{http://www.w3.org/XML/1998/namespace}space',None)
 return E.tostring(c,method='c14n')
a=read('source.docx');b=read('LUANVAN_muc_4_1_4_2.docx')
assert a.keys()==b.keys()
changed=[n for n in a if a[n]!=b[n]];assert changed==['word/document.xml']
ra=E.fromstring(a['word/document.xml']);rb=E.fromstring(b['word/document.xml'])
assert masked(ra)==masked(rb),'Formatting/structure changed'
aa=ra.find('w:body',N);bb=rb.find('w:body',N)
assert len(aa)==len(bb)
scope=json.loads((W/'scope.json').read_text());allowed=set(R)|{1305}
for i,(x,y) in enumerate(zip(aa,bb)):
 if i not in allowed:assert E.tostring(x,method='c14n')==E.tostring(y,method='c14n'),i
for i,new in R.items():assert txt(bb[i])==new
for (ri,ci),new in TABLE.items():
 assert txt(bb[1305].findall('w:tr',N)[ri].findall('w:tc',N)[ci])==new
for i,(x,y) in enumerate(zip(aa,bb)):
 if x.tag.endswith('}tbl') and i!=1305:assert E.tostring(x)==E.tostring(y),i
headings_a=[txt(x) for x in aa if txt(x).startswith(('4.1 ','4.1.','4.2 ','4.2.')) and len(txt(x))<100]
headings_b=[txt(x) for x in bb if txt(x).startswith(('4.1 ','4.1.','4.2 ','4.2.')) and len(txt(x))<100]
assert headings_a==headings_b
hashes=json.loads((W.parent/'20261208-chapter4-review/source-hashes.json').read_text(encoding='utf-8'))
source_changed=[p for p,h in hashes.items() if hashlib.sha256((ROOT/p).read_bytes()).hexdigest()!=h]
before_chars=sum(len(txt(aa[i])) for i in allowed);after_chars=sum(len(txt(bb[i])) for i in allowed)
proof={'source_sha256':hashlib.sha256((W/'source.docx').read_bytes()).hexdigest(),'output_sha256':hashlib.sha256((W/'LUANVAN_muc_4_1_4_2.docx').read_bytes()).hexdigest(),'changed_package_parts':changed,'outside_scope_identical':True,'formatting_and_structure_identical':True,'all_headings_unchanged':True,'case_tables_unchanged':True,'relevant_code_changed_since_evidence':source_changed,'before_chars':before_chars,'after_chars':after_chars,'changed_passages':len(json.loads((W/'changes.json').read_text(encoding='utf-8')))}
(W/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(proof,ensure_ascii=False))
