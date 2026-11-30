from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
from copy import deepcopy
import re,json,hashlib,html
R=Path(__file__).resolve().parent;W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';N={'w':W}
def q(s):return '{'+W+'}'+s
def text(p):return ''.join(t.text or '' for t in p.iter(q('t')))
NEW=[
'Ngoài các trang đầu và tài liệu tham khảo, nội dung luận văn được tổ chức thành ba phần.',
'Phần I – Giới thiệu trình bày lý do chọn đề tài, khảo sát các giải pháp liên quan, mục tiêu, phạm vi, nội dung nghiên cứu và những đóng góp chính.',
'Phần II – Nội dung gồm bốn chương, lần lượt trình bày bài toán, cơ sở lý thuyết, thiết kế và cài đặt giải pháp, cùng việc kiểm thử và đánh giá hệ thống.',
'Chương 1 – Mô tả bài toán xác định các nhóm người dùng, tình huống sử dụng, yêu cầu chức năng, yêu cầu chất lượng và quy tắc nghiệp vụ. Chương này làm rõ các quy trình cung cấp khóa học, đăng ký, thanh toán và học tập trực tuyến.',
'Chương 2 – Cơ sở lý thuyết trình bày mô hình ứng dụng web và các công nghệ được sử dụng trong dự án, gồm TypeScript, Vue, NestJS và MongoDB. Nội dung cũng giải thích cơ sở về xác thực, phân quyền, gửi email, thanh toán và kiểm thử.',
'Chương 3 – Thiết kế và cài đặt giải pháp trình bày kiến trúc hệ thống, sơ đồ phân rã chức năng, thiết kế dữ liệu, giao diện và các luồng xử lý chính. Chương này cũng mô tả cách cài đặt chức năng, cấu hình và chạy hệ thống.',
'Chương 4 – Kiểm thử và đánh giá trình bày mục tiêu, phạm vi, môi trường, các tình huống và kết quả kiểm thử, đồng thời đánh giá những quy tắc đã được kiểm chứng và những nội dung cần kiểm tra thêm.',
'Phần III – Kết luận tổng hợp kết quả đạt được, những hạn chế và hướng phát triển của đề tài. Tài liệu tham khảo liệt kê các nguồn được sử dụng trong luận văn.',
]
with ZipFile(R/'source-drive.docx') as z:
 raw=z.read('word/document.xml');root=E.fromstring(raw);body=root.find('w:body',N);nodes=list(body)
 i=next(i for i,p in enumerate(nodes) if text(p)=='7 Bố cục luận văn')
 j=i+5
 assert text(next(p for p in nodes[j:] if p.tag==q('p')))=='PHẦN II NỘI DUNG'
 old=nodes[i+1:j];assert len(old)==4 and all(p.tag==q('p') for p in old)
 assert all(not p.findall('w:bookmarkStart',N) and not p.findall('w:commentRangeStart',N) for p in old)
 template=old[0];style=template.find('w:r/w:rPr',N)
 def serial(p):
  b=E.tostring(p,encoding='utf-8')
  def decl(m):
   k=m.group(1).decode() if m.group(1) else None
   return b'' if root.nsmap.get(k)==m.group(2).decode() else m.group()
  return re.sub(rb' xmlns(?::([A-Za-z0-9_]+))?="([^"]*)"',decl,b)
 made=[]
 for s in NEW:
  p=E.Element(q('p'));pr=template.find('w:pPr',N)
  if pr is not None:p.append(deepcopy(pr))
  run=E.SubElement(p,q('r'))
  if style is not None:run.append(deepcopy(style))
  t=E.SubElement(run,q('t'));t.text=s;made.append(p)
 matches=list(re.finditer(rb'<w:p(?=[\s>])[^>]*>.*?</w:p>',raw,re.S))
 def plain(m):return html.unescape(''.join(x.decode() for x in re.findall(rb'<w:t[^>]*>(.*?)</w:t>',m.group())))
 first=next(m for m in matches if plain(m)==text(old[0]));last=next(m for m in matches if plain(m)==text(old[-1]))
 updated=raw[:first.start()]+b''.join(serial(p) for p in made)+raw[last.end():]
 # Exact byte preservation outside the four replaced paragraphs.
 assert updated.startswith(raw[:first.start()]) and updated.endswith(raw[last.end():])
 nr=E.fromstring(updated);nb=list(nr.find('w:body',N))
 assert [text(p) for p in nb[i+1:i+9]]==NEW
 assert len(nb)==len(nodes)+4
 for a,b in zip(nodes[:i+1],nb[:i+1]):assert E.tostring(a)==E.tostring(b)
 for a,b in zip(nodes[j:],nb[i+9:]):assert E.tostring(a)==E.tostring(b)
 with ZipFile(R/'LUANVAN_updated.docx','w') as out:
  for info in z.infolist():out.writestr(info,updated if info.filename=='word/document.xml' else z.read(info.filename))
(R/'new-section.txt').write_text('\n\n'.join(NEW),encoding='utf-8')
result={'section':'7 Bố cục luận văn','old_paragraphs':4,'new_paragraphs':8,'outside_target_xml_bytes_preserved':True,
 'all_other_package_parts_preserved':True,'source_sha256':hashlib.sha256((R/'source-drive.docx').read_bytes()).hexdigest(),
 'output_sha256':hashlib.sha256((R/'LUANVAN_updated.docx').read_bytes()).hexdigest()}
(R/'validation.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding='utf-8');print(json.dumps(result,ensure_ascii=False))
