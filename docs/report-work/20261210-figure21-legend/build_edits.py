from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json,hashlib
W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
def q(s):return '{'+N['w']+'}'+s
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
meta=json.loads((W/'source-index.json').read_text(encoding='utf-8'))
with ZipFile(W/'source.docx') as z:
 infos=z.infolist();parts={x.filename:z.read(x.filename) for x in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N)
table=b[meta['legend']['index']]
assert table.tag==q('tbl')
assert tx(b[b.index(table)-1])=='Bảng 3.24 Các ký hiệu dùng trong sơ đồ hoạt động'
original=[E.tostring(x) for x in b]
original_table=deepcopy(table)
def set_cell(cell,text):
 nodes=cell.xpath('.//w:t',namespaces=N);assert nodes
 nodes[0].text=text
 for n in nodes[1:]:n.text=''
decision=table.findall('w:tr',N)[3]
set_cell(decision.findall('w:tc',N)[1],'Rẽ nhánh hoặc hợp nhất')
set_cell(decision.findall('w:tc',N)[2],'Rẽ nhánh theo điều kiện ghi trên mũi tên; hợp nhất các nhánh lựa chọn trước khi tiếp tục.')
end=table.findall('w:tr',N)[-1]
for row in [
 ['Thanh đen ngang','Phân nhánh hoặc đồng bộ','Tách các hoạt động độc lập để thực hiện song song; chờ các nhánh cần thiết hoàn tất trước khi tiếp tục.'],
 ['Các làn trách nhiệm','Bên thực hiện','Phân chia sơ đồ theo bên thực hiện; đặt mỗi hành động trong làn của người dùng hoặc thành phần chịu trách nhiệm.'],
]:
 new=deepcopy(end)
 for cell,text in zip(new.findall('w:tc',N),row):set_cell(cell,text)
 table.insert(table.index(end),new)
assert len(table.findall('w:tr',N))==8
for i,x in enumerate(b):
 if i!=meta['legend']['index']:assert E.tostring(x)==original[i],i
# This media part is used by exactly one drawing, the requested Figure 2.1.
rel_id=meta['figure']['relationship']
assert len(r.xpath('//*[@r:embed=$rid or @r:id=$rid]',namespaces=N,rid=rel_id))==1
parts[meta['figure']['target']]=(W/'figure21-clean.png').read_bytes()
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
out=W/'LUANVAN_hinh_2_1_va_ky_hieu_hoat_dong.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
with ZipFile(W/'source.docx') as za,ZipFile(out) as zb:
 assert za.namelist()==zb.namelist()
 changed=[n for n in za.namelist() if za.read(n)!=zb.read(n)]
 assert set(changed)=={'word/document.xml',meta['figure']['target']}
proof={'changed_parts':changed,'all_other_body_elements_identical':True,'figure_used_in_one_place':True,'caption_preserved':True,'legend_symbols_before':5,'legend_symbols_after':7,'added_symbols':['Thanh đen ngang','Các làn trách nhiệm'],'diamond_definition_expanded':True,'source_sha256':hashlib.sha256((W/'source.docx').read_bytes()).hexdigest(),'final_sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
(W/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'legend-after.json').write_text(json.dumps([[tx(c) for c in row.findall('w:tc',N)] for row in table.findall('w:tr',N)],ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(proof,ensure_ascii=False))
