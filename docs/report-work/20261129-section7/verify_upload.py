from pathlib import Path
import json,urllib.request,hashlib
R=Path(__file__).resolve().parent;j=R/'readback.json';job=json.loads(j.read_text(encoding='utf-8'))
with urllib.request.urlopen(job['url']) as f:data=f.read()
assert data==(R/'LUANVAN_updated.docx').read_bytes()
(R/'published-readback.docx').write_bytes(data);j.unlink()
proof={'file_id':'1ph2886O4GW57ynpSrrrc_ADDs5sY4hV7','readback_matches':True,'sha256':hashlib.sha256(data).hexdigest(),'modified_time':job['modified_time']}
(R/'publish-proof.json').write_text(json.dumps(proof,indent=2),encoding='utf-8');print(json.dumps(proof))
