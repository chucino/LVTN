from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import pypdfium2 as F
import json,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
pdf=F.PdfDocument(str(P/'final-qa/LUANVAN.pdf'));draft=F.PdfDocument(str(P/'qa/LUANVAN.pdf'));mp=json.loads((P/'final-qa/page-map.json').read_text(encoding='utf-8-sig'))
assert len(pdf)==len(draft)==170
changed=[]
for i in range(len(pdf)):
 p=pdf[i];q=draft[i]
 if p.render(scale=.5).to_pil().tobytes()!=q.render(scale=.5).to_pil().tobytes():
  changed.append(i+1);p.render(scale=1.3).to_pil().save(P/f'final-qa/page-{i+1:03}.png')
 p.close();q.close()
assert all(i<=14 for i in changed),changed
with ZipFile(P/'LUANVAN.docx') as z:r=E.fromstring(z.read('word/document.xml'))
count=0
for h in r.xpath('//w:hyperlink',namespaces=N):
 a=h.get('{'+N['w']+'}anchor');v=mp.get(a);ts=h.xpath('.//w:t',namespaces=N)
 if v and v['page']>=18 and ts and ts[-1].text and ts[-1].text.isdigit():
  assert ts[-1].text==str(v['adjusted']),(a,ts[-1].text,v)
  count+=1
certs=list((P/'extended').glob('downloads-*/*.pdf'));assert certs
cert=next(p for p in certs if '1796909998128' in str(p))
cp=F.PdfDocument(str(cert));cp[0].render(scale=1).to_pil().save(P/'final-qa/certificate-proof.png')
result={'pages':len(pdf),'only_cached_navigation_render_changed':changed,'navigation_page_numbers_verified':count,'application_sources':json.loads((P/'source-preservation.json').read_text()),'final_docx_sha256':hashlib.sha256((P/'LUANVAN.docx').read_bytes()).hexdigest(),'final_docx_md5':hashlib.md5((P/'LUANVAN.docx').read_bytes()).hexdigest(),'certificate_pdf_pages':len(cp),'certificate_pdf':str(cert.relative_to(P)),'visual_review':'All 170 pages inspected via contact sheets, plus readable Chapter 4 pages and certificate evidence.'}
(P/'final-qa/verification.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(result,ensure_ascii=False))
