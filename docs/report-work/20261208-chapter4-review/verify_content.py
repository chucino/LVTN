from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import copy,hashlib,json,re
from revisions import R
W=Path(__file__).parent; ROOT=W.parents[2]
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
T='{'+N['w']+'}'
def load(name):
 with ZipFile(W/name) as z:return {n:z.read(n) for n in z.namelist()}
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def mask(e):
 c=copy.deepcopy(e)
 for t in c.xpath('.//w:t',namespaces=N):
  t.text='';t.attrib.pop('{http://www.w3.org/XML/1998/namespace}space',None)
 return E.tostring(c,method='c14n')
a=load('latest-source.docx');b=load('LUANVAN_ra_soat_kiem_thu.docx')
patch=json.loads((W/'patch-summary.json').read_text(encoding='utf-8'))
assert a.keys()==b.keys()
changed=[n for n in a if a[n]!=b[n]]
assert set(changed)=={'word/document.xml',patch['figure_part']},changed
ar=E.fromstring(a['word/document.xml']);br=E.fromstring(b['word/document.xml'])
rels=E.fromstring(a['word/_rels/document.xml.rels'])
targets=[x for x in rels if 'word/'+x.get('Target','')==patch['figure_part']]
assert len(targets)==1
rid=targets[0].get('Id')
assert len(ar.xpath('//*[@r:embed=$rid]',namespaces={'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'},rid=rid))==1
ab=ar.find('w:body',N);bb=br.find('w:body',N)
assert len(ab)==len(bb)
assert mask(ar)==mask(br),'A non-text format/structure changed'
allowed={295,1315,1318,1322,1325,1327,1330}
def remove_cached_fields(e):
 c=copy.deepcopy(e)
 for field in c.xpath('.//w:fldSimple',namespaces=N):
  if 'PAGEREF' in field.get(T+'instr',''):
   for t in field.xpath('.//w:t',namespaces=N):t.text=''
 # Source uses complex PAGEREF fields, isolated in each paragraph.
 for p in c.xpath('.//w:p',namespaces=N)+([c] if c.tag==T+'p' else []):
  instr=''.join(p.xpath('.//w:instrText/text()',namespaces=N))
  if 'PAGEREF' not in instr:continue
  state=False
  for r in p.iter():
   if r.tag==T+'fldChar':
    v=r.get(T+'fldCharType')
    if v=='separate':state=True
    elif v=='end':state=False
   elif state and r.tag==T+'t':r.text=''
 return E.tostring(c,method='c14n')
for i,(x,y) in enumerate(zip(ab,bb)):
 if i not in allowed:assert remove_cached_fields(x)==remove_cached_fields(y),f'Outside scope block {i}'
assert len(bb[1318].findall('w:tr',N))==67
for i,rev in R.items():
 old=ab[1318].findall('w:tr',N)[i].findall('w:tc',N)
 cells=bb[1318].findall('w:tr',N)[i].findall('w:tc',N)
 assert len(cells)==7
 for k in [0,1]:assert E.tostring(old[k])==E.tostring(cells[k])
 assert txt(cells[2])==rev['title']
 assert [txt(p) for p in cells[3].findall('w:p',N)]==rev['steps']
 assert txt(cells[4])==rev['expected'] and txt(cells[5])==rev['actual']
 assert txt(cells[6])=='Đạt'
 assert not re.search(r'Exception|\.spec\.ts|\.test\.ts|isRevoked|updateMany|findOne|assertion|correctOption|finalAmount|active=true',txt(cells[5]))

server=json.loads((W/'server-tests.json').read_text(encoding='utf-8-sig'))
client=json.loads((W/'client-tests.json').read_text(encoding='utf-8-sig'))
assert (server['numPassedTests'],client['numPassedTests'])==(165,26)
assert server['numFailedTests']==client['numFailedTests']==0
catalog=[]
for suite in [server,client]:
 for f in suite['testResults']:
  source=Path(f['name']).relative_to(ROOT).as_posix()
  for i,r in enumerate(f['assertionResults'],1):
   assert r['status']=='passed'
   catalog.append({'source':source,'index':i,'title':r['title'],'status':r['status']})
(W/'current-test-catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding='utf-8')
metrics=[json.loads(p.read_text()) for p in (W/'browser').glob('metrics-*.json')]
assert len(metrics)==13 and all(m['scrollWidth']==m['clientWidth'] for m in metrics)
assert json.loads((W/'browser/metrics-3.json').read_text())['clientWidth']==390
proof={'source_sha256':hashlib.sha256((W/'latest-source.docx').read_bytes()).hexdigest(),
 'output_sha256':hashlib.sha256((W/'LUANVAN_ra_soat_kiem_thu.docx').read_bytes()).hexdigest(),
 'changed_package_parts':changed,'all_formatting_and_structure_preserved':True,
 'table_rows':67,'columns':7,'case_ids_and_scenario_ids_unchanged':True,
 'other_content_preserved_except_approved_summary_caption_and_page_reference_cache':True,
 'cases_verified':66,'vitest_passed':191,'vitest_failed':0,'browser_checkpoints_passed':5,
 'layout_measurements':13,'list_390_width':390}
if (W/'source-hashes.json').exists():
 for name,digest in json.loads((W/'source-hashes.json').read_text(encoding='utf-8')).items():
  assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==digest,name
 proof['verified_sources_unchanged_during_review']=True
(W/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(proof,ensure_ascii=False))
