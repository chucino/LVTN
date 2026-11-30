from pathlib import Path
import json,urllib.request,hashlib
from docx import Document
R=Path(__file__).resolve().parent
j=R/'download.json'
with urllib.request.urlopen(json.loads(j.read_text(encoding='utf-8'))['url']) as f:data=f.read()
(R/'source-drive.docx').write_bytes(data)
B=R.parents[2]/'backup/docs/report-work/20261129-section7/LUANVAN.docx.20261129-section7.bak'
B.parent.mkdir(parents=True,exist_ok=True);B.write_bytes(data);j.unlink()
d=Document(R/'source-drive.docx')
ps=d.paragraphs
i=next(i for i,p in enumerate(ps) if p.text=='7 Bố cục luận văn')
print('Target paragraphs',[(j,ps[j].style.name,ps[j].text) for j in range(i,i+7)])
print('Chapters',[(p.style.name,p.text) for p in ps if p.text.startswith(('CHƯƠNG ','PHẦN ')) and p.style.name.startswith('Heading')])
print('Source SHA256',hashlib.sha256(data).hexdigest())
