from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import re,json
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
with ZipFile(W/'report.docx') as z:r=E.fromstring(z.read('word/document.xml'))
paragraphs=[''.join(p.xpath('.//w:t/text()',namespaces=N)) for p in r.xpath('//w:body/w:p',namespaces=N)]
hits=[p for p in paragraphs if re.search(r'3N|N_t|K_d|S\s*=|D_0|W_\{',p)]
print(json.dumps({'native_math_equations':len(r.xpath('//m:oMath',namespaces=N)),'previous_preview_formula_hits':hits},ensure_ascii=False))
for filename in ['server-tests.json','client-tests.json']:
 p=W.parent/'20261208-chapter4-review'/filename
 data=json.loads(p.read_text(encoding='utf-8'))
 print(filename,{k:data.get(k) for k in ['numTotalTests','numPassedTests','numFailedTests','numPendingTests','success']})
