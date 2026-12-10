from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import copy,hashlib,json,re
from revisions import R
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
WT='{'+N['w']+'}'
changes=[]
def text(p): return ''.join(p.xpath('.//w:t/text()',namespaces=N))
def write_nodes(nodes,new):
    assert nodes
    left=new
    for i,t in enumerate(nodes):
        count=len(t.text or '') if i<len(nodes)-1 else len(left)
        t.text,left=left[:count],left[count:]
        if (t.text or '').startswith(' ') or (t.text or '').endswith(' '): t.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
    assert not left
def replace(p,new,location):
    old=text(p)
    if old==new:return
    nodes=p.xpath('.//w:t',namespaces=N)
    assert not p.xpath('.//w:drawing|.//w:instrText',namespaces=N),location
    if old.startswith('Điều kiện:'):
        assert new.startswith('Điều kiện:')
        count=0; boundary=None
        for k,t in enumerate(nodes):
            count+=len(t.text or '')
            if count==len('Điều kiện:'):boundary=k+1;break
            if count>len('Điều kiện:'):break
        if boundary is not None:write_nodes(nodes[boundary:],new[len('Điều kiện:'):])
        else:write_nodes(nodes,new)
    else: write_nodes(nodes,new)
    assert text(p)==new
    changes.append({'location':location,'before':old,'after':new})
def cell(tc,strings,location):
    ps=tc.findall('w:p',N)
    assert len(ps)==len(strings),(location,len(ps),len(strings))
    for n,(p,s) in enumerate(zip(ps,strings)): replace(p,s,f'{location}/p{n}')

with ZipFile(W/'latest-source.docx') as z:
    entries={i.filename:(i,z.read(i.filename)) for i in z.infolist()}
root=E.fromstring(entries['word/document.xml'][1]);raw_body=root.find('w:body',N)
index_map={292:295,1051:1315,1053:1318,1056:1322,1058:1325,1060:1327,1061:1328,1062:1330}
body={old:raw_body[new] for old,new in index_map.items()}
assert len(R)==66
replace(body[1051],
'Bảng 4.3 trình bày chi tiết 66 trường hợp kiểm thử đại diện (KT01 đến KT66) tương ứng với 66 kịch bản trong Bảng 4.2. Mỗi trường hợp ghi rõ điều kiện thực hiện, mức kiểm thử, các bước thao tác, kết quả mong đợi, kết quả thực nhận và mức đánh giá cuối cùng. KT65 được kiểm thử lại trên bản dựng mới và chuyển sang Đạt theo số đo cùng ảnh chụp mới; kết quả Không đạt của lần chạy trước vẫn được lưu để đối chiếu.',
'cases/introduction')
table=body[1053]; rows=table.findall('w:tr',N)
assert len(rows)==67
for n,rev in R.items():
    tcs=rows[n].findall('w:tc',N)
    assert text(tcs[0])==f'KT{n:02}'
    assert text(tcs[1])==f'TS_{n:02}'
    cell(tcs[2],[rev['title']],f'KT{n:02}/title')
    cell(tcs[3],rev['steps'],f'KT{n:02}/steps')
    cell(tcs[4],[rev['expected']],f'KT{n:02}/expected')
    cell(tcs[5],[rev['actual']],f'KT{n:02}/actual')
    if 'status' in rev:cell(tcs[6],[rev['status']],f'KT{n:02}/status')
replace(body[1056],
'Sau khi rà soát nội dung và kiểm thử lại trên mã nguồn hiện tại ngày 08/12/2026, 66/66 trường hợp đại diện tại Bảng 4.4 đạt trong phạm vi đã thực hiện. KT65 đã được kiểm tra lại sau thay đổi giao diện và chuyển từ Không đạt sang Đạt; kết quả lần chạy trước được giữ trong bộ bằng chứng cũ để đối chiếu.',
'summary/1056')
summary=body[1058].findall('w:tr',N)
assert text(summary[65].findall('w:tc',N)[0])=='TS_65'
cell(summary[65].findall('w:tc',N)[3],['1'],'summary/TS65/pass')
cell(summary[65].findall('w:tc',N)[4],['0'],'summary/TS65/fail')
cell(summary[-1].findall('w:tc',N)[3],['66'],'summary/total/pass')
cell(summary[-1].findall('w:tc',N)[4],['0'],'summary/total/fail')
replace(body[1060],
'Kịch bản HTTP và trình duyệt được chạy lại bằng bản dựng mới, vẫn sử dụng cơ sở dữ liệu cách ly và không thanh toán thật. Cả năm mốc HT01–HT05, tương ứng KT62–KT66, đều đạt. Riêng KT65, lần chạy trước ghi nhận nội dung danh sách rộng 548 px trong khung bố cục 390 px. Ở lần kiểm thử lại sau thay đổi giao diện, chiều rộng nội dung và khung bố cục đều bằng 390 px; sai lệch cũ không còn tái hiện. Các phép kiểm tra mới đối chiếu trực tiếp chiều rộng nội dung với khung bố cục và độ rộng đã đặt, tránh bỏ sót lỗi khi cửa sổ hiển thị bị giãn. Danh sách, chi tiết và hộp chọn người nhận được kiểm tra ở 1.440, 768 và 390 px; biểu mẫu ở 1.440 và 390 px; trang thanh toán ở 1.440 và 390 px. Hình 4.1 được thay bằng ảnh danh sách ở lần kiểm thử lại; Hình 4.2 tiếp tục minh họa trạng thái áp dụng mã trên trang thanh toán. Kết quả chỉ xác nhận các màn hình và thao tác đã chạy, không thay cho đánh giá toàn bộ giao diện.',
'summary/1060')
caption='Hình 4.1 Danh sách chương trình ở khung nhìn 390 px sau khi kiểm thử lại'
replace(body[1062],caption,'figure/caption')
# Matching front list entry: preserve the page-reference field and all its run formatting.
p=body[292]
assert text(p).startswith('Hình 4.1 Danh sách ở cấu hình 390 px nhưng nội dung rộng 548 px')
nodes=[]
for child in p:
    if child.tag==WT+'r' and child.find('w:fldChar',N) is not None:break
    nodes.extend(child.xpath('.//w:t',namespaces=N))
assert ''.join(t.text or '' for t in nodes)=='Hình 4.1 Danh sách ở cấu hình 390 px nhưng nội dung rộng 548 px'
write_nodes(nodes,caption)
changes.append({'location':'figure/list-caption','before':'Hình 4.1 Danh sách ở cấu hình 390 px nhưng nội dung rộng 548 px','after':caption})

rels=E.fromstring(entries['word/_rels/document.xml.rels'][1])
rid=body[1061].xpath('.//a:blip/@r:embed',namespaces=N)[0]
target=next(r.get('Target') for r in rels if r.get('Id')==rid)
media='word/'+target
assert target.startswith('media/')
entries[media]=(entries[media][0],(W/'browser/list-390.png').read_bytes())
doc_bytes=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
entries['word/document.xml']=(entries['word/document.xml'][0],doc_bytes)
out=W/'LUANVAN_ra_soat_kiem_thu.docx'
with ZipFile(out,'w') as z:
    for info,data in entries.values():z.writestr(info,data)
(W/'changes.json').write_text(json.dumps(changes,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'patch-summary.json').write_text(json.dumps({'baseline':'latest-source.docx','index_map':index_map,'changed_passages':len(changes),'figure_part':media,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()},ensure_ascii=False,indent=2),encoding='utf-8')
print('Patched passages:',len(changes),'figure:',media)
