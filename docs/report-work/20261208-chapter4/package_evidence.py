from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json,hashlib
R=Path(__file__).resolve().parent;ROOT=R.parents[2]
manifest=json.loads((R/'run-evidence.json').read_text(encoding='utf8'))
names=['BANG_CHUNG.txt','run-evidence.json','test-catalog.json','test-catalog.csv','selected-cases.json','final-server-tests.json','client-tests.json','coverage-server-filtered.json','environment.json','browser-qa-run.log','browser-layout-run.log','layout-validation.json','qa-copy-proof.json','qa-coupons-run.mjs','qa-layout-review.mjs','final-coverage/coverage-summary.json']
dest=R/'Bang_chung_kiem_thu_NextCode_20261208.zip'
with ZipFile(dest,'w',ZIP_DEFLATED) as z:
 for name in names:z.write(R/name,name)
 for folder in ['browser-qa','browser-layout-review']:
  for f in sorted((R/folder).glob('*')):z.write(f,folder+'/'+f.name)
 for rel,digest in manifest['source_sha256'].items():
  assert hashlib.sha256((ROOT/rel).read_bytes()).hexdigest()==digest
  z.write(ROOT/rel,'source-tests/'+rel)
with ZipFile(dest) as z:
 assert all('.env' not in Path(n).name for n in z.namelist())
 assert 'browser-layout-review/layout-metrics.json' in z.namelist()
print('Evidence archive:',dest.stat().st_size,'bytes; SHA256',hashlib.sha256(dest.read_bytes()).hexdigest())
