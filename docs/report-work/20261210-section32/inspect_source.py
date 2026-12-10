from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
with ZipFile(W/'source.docx') as z:r=E.fromstring(z.read('word/document.xml'))
b=r.find('w:body',N)
def tx(p):return ''.join(p.xpath('.//w:t/text()',namespaces=N))
for i,p in enumerate(b):
 s=tx(p)
 if s.startswith('3.2.') and len(s)<130:
  print(i,s,E.tostring(p,encoding='unicode')[-3000:])
 if s.startswith('ChatService sử dụng') or s.startswith('Dịch vụ email dùng'):
  print(i,s,E.tostring(p,encoding='unicode')[-3500:])
print('END')
