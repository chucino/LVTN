from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import urllib.request,json
R=Path(__file__).resolve().parent;j=R/'download.json'
with urllib.request.urlopen(json.loads(j.read_text(encoding='utf-8'))['url']) as f:data=f.read()
(R/'source-drive.docx').write_bytes(data);j.unlink()
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
root=E.fromstring(ZipFile(R/'source-drive.docx').read('word/document.xml'));body=list(root.find(W+'body'))
text=lambda p:''.join(t.text or '' for t in p.iter(W+'t'))
i=next(i for i,p in enumerate(body) if text(p)=='CHƯƠNG 2 CƠ SỞ LÝ THUYẾT');k=next(k for k in range(i+1,len(body)) if text(body[k])=='CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP')
lines=[]
for n,p in enumerate(body[i:k],i):
 if p.tag==W+'tbl':lines.append(f'[{n} TABLE] '+'\n'.join(' | '.join(text(c) for c in r.findall(W+'tc')) for r in p.findall(W+'tr')))
 else:lines.append(f'[{n}] '+text(p))
(R/'chapter2.txt').write_text('\n\n'.join(lines),encoding='utf-8');print('\n\n'.join(lines))
