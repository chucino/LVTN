from pathlib import Path
from docx import Document
from docx.oxml.ns import qn
from docx.table import Table
import json,re,hashlib,xml.etree.ElementTree as ET
R=Path(__file__).resolve().parent
a=Document(R/'target.docx');b=Document(R/'LUANVAN_chuong3.docx')
def text(e):return ''.join(t.text or '' for t in e.iter(qn('w:t')))
aa=[text(e) for e in a.element.body if text(e).strip()];bb=[text(e) for e in b.element.body if text(e).strip()]
begin=aa.index('CAM KẾT KẾT QUẢ');bbegin=bb.index('CAM KẾT KẾT QUẢ')
cut=aa.index('3.3 Thiết kế dữ liệu');bcut=bb.index('3.3 Thiết kế lớp và cơ sở dữ liệu')
assert aa[begin:cut]==bb[bbegin:bcut],'Unexpected edits before 3.3'
end=aa.index('CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');bend=bb.index('CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ')
assert aa[end:]==bb[bend:],'Unexpected edits after chapter 3'
old=list(a.element.body);current=list(b.element.body)
checked=0
for idx in [900,907,914,921,928,934,940,946,953,960,967,974,981,988,995,1002,1009,1016,1020,1024,1028,1034]:
    rows=[[c.text for c in row.cells] for row in Table(old[idx],a).rows][1:]
    match=[]
    for e in current:
        if e.tag!=qn('w:tbl'):continue
        rr=[[c.text for c in row.cells] for row in Table(e,b).rows]
        if len(rr[0])==5 and len(rr)==len(rows)+1 and [[r[1],r[2],r[4]] for r in rr[1:]]==rows:match.append(e)
    assert len(match)==1,('Schema table not preserved',idx,len(match));checked+=1
names=[x.get(qn('w:name')) for x in b.element.iter(qn('w:bookmarkStart'))]
assert len(names)==len(set(names)), 'Duplicate bookmark names'
missing=[]
for ins in b.element.iter(qn('w:instrText')):
    m=re.search(r'PAGEREF\s+(\S+)',ins.text or '')
    if m and m.group(1) not in names:missing.append(m.group(1))
assert not missing,missing
live={}
for f in (R/'diagrams').glob('*.drawio'):
    root=ET.parse(f).getroot();details=[]
    for diagram in root.findall('diagram'):
        cells=diagram.findall('.//mxCell');ids={x.get('id') for x in cells}
        vertices=[x for x in cells if x.get('vertex')=='1'];edges=[x for x in cells if x.get('edge')=='1']
        assert len(ids)==len(cells)
        for e in edges:assert e.get('source') in ids and e.get('target') in ids
        assert vertices and edges
        details.append({'page':diagram.get('name'),'editable_shapes':len(vertices),'editable_edges':len(edges)})
    live[f.name]=details
assert len(live['NextCode_So_do_lop.drawio'])==6
assert len(live['NextCode_Cac_luong_xu_ly.drawio'])==9
report={'original_content_before_3_3_preserved':True,'content_after_chapter3_preserved':True,
 'schema_tables_preserved':checked,'missing_bookmarks':missing,'diagrams':live,
 'report_sha256':hashlib.sha256((R/'LUANVAN_chuong3.docx').read_bytes()).hexdigest()}
(R/'validation.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print('PASS: preserved content outside scope, 22 schema tables, all page references and 15 editable diagrams')
