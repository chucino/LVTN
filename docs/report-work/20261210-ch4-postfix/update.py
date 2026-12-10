from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
def put(p,text):
 ts=p.xpath('.//w:t',namespaces=N);assert ts
 ts[0].text=text;ts[0].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
 for t in ts[1:]:t.text=''
def cell(c,text):
 ps=c.findall('w:p',N);assert len(ps)==1
 put(ps[0],text)
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);original=list(b);snap=[shape(e) for e in b]
start=next(i for i,e in enumerate(b) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');end=next(i for i,e in enumerate(b) if tx(e)=='PHẦN III. KẾT LUẬN')
tables=[e for e in list(b)[start:end] if e.tag==W+'tbl'];risk,scenario,cases,summary=tables
rows={tx(row.findall('w:tc',N)[0]):row for row in cases.findall('w:tr',N)[1:]}
assert len(rows)==83
ev=json.loads((P.parent/'20261210-fix-review/extended/results.json').read_text());ev={x['id']:x for x in ev['results']}
assert ev['M05']['status']==ev['KT75-browser']['status']==ev['EX-duplicate-race']['status']=='passed'
assert ev['KT75-refresh-in-flight']['status']==ev['KT75-stale-after-new-login']['status']=='failed'
for f,c in [('server.json',177),('client.json',26)]:
 a=json.loads((P.parent/'20261210-fix-review'/f).read_text());assert a['numPassedTests']==c and a['numFailedTests']==a['numPendingTests']==0
changes={
'KT49':'Sau khắc phục, tám lượt thử đồng thời đều hoàn tất không lỗi; mỗi lượt chỉ có một giao dịch và một đăng ký học. Kiểm thử lượt mã vẫn đạt. Kiểm tra bổ sung tạo đủ tiến độ còn thiếu và giữ nguyên vị trí học, thời gian xem cùng kết quả trắc nghiệm đã lưu.',
'KT75':'Mật khẩu hiện tại sai bị từ chối. Sau đổi thành công, cả hai mã làm mới cũ bị từ chối; mật khẩu cũ không đăng nhập được, mật khẩu mới được chấp nhận. Trình duyệt xóa cookie, chuyển về trang đăng nhập và hiển thị thông báo. Mã truy cập cũ còn hiệu lực đến khi hết hạn.'
}
for k,text in changes.items():
 cs=rows[k].findall('w:tc',N);cell(cs[5],text);cell(cs[6],'Đạt')
sr=summary.findall('w:tr',N);passrow=sr[1]
for row in sr[1:-1]:
 cs=row.findall('w:tc',N)
 if tx(cs[0]) in ['TS_49','TS_75']:
  cell(cs[3],'1');cell(cs[4],'0')
  # Match the existing passed-row shading without changing borders or widths.
  for c,template in zip(cs,passrow.findall('w:tc',N)):
   pr=c.find('w:tcPr',N);ref=template.find('w:tcPr',N)
   for shd in list(pr.findall('w:shd',N)):pr.remove(shd)
   for shd in ref.findall('w:shd',N):pr.append(deepcopy(shd))
   ref_runs=template.xpath('.//w:r[w:t]',namespaces=N)
   ref_props=ref_runs[0].find('w:rPr',N) if ref_runs else None
   for run in c.xpath('.//w:r',namespaces=N):
    props=run.find('w:rPr',N)
    if props is not None:run.remove(props)
    if ref_props is not None:run.insert(0,deepcopy(ref_props))
total=sr[-1].findall('w:tc',N);cell(total[3],'83');cell(total[4],'0')
prose={
1635:'Sau khi khắc phục và kiểm tra lại KT49, KT75 ngày 10/12/2026, bảng tổng hợp ghi nhận 83 trường hợp đại diện đạt theo các bước và kết quả mong đợi đã xác định. Trước khắc phục, hai trường hợp này không đạt. Kết quả sau sửa không được dùng để kết luận hệ thống đã hết mọi sai lệch; các kiểm tra mở rộng và giới hạn còn lại được trình bày riêng dưới đây.',
1636:'Bộ kiểm thử tự động chạy lại với 203 kết quả đạt, gồm 177 ở máy chủ và 26 ở giao diện; không có kiểm thử thất bại hoặc bỏ qua. Trong bộ máy chủ có 17 kiểm thử tích hợp MongoDB và không cộng các ca này thêm lần nữa. Năm mốc HTTP và trình duyệt tương ứng KT66–KT70 đã đạt trong đợt kiểm thử trước; đợt kiểm tra lại tập trung vào phần sửa KT49, KT75 và các nghiệp vụ liên quan. Số kiểm thử tự động được thống kê riêng với 83 trường hợp đại diện.',
1637:'Ở KT49, lỗi trước sửa xảy ra khi hai lượt xử lý cùng tạo đăng ký học. Sau sửa, hệ thống sử dụng lại đăng ký đã có khi phát sinh xung đột và bổ sung những bản ghi tiến độ còn thiếu. Tám lượt thử, mỗi lượt xử lý đồng thời hai thông báo có cùng mã tham chiếu, đều hoàn tất không lỗi và chỉ lưu một giao dịch, một đăng ký học. Kiểm tra riêng tám yêu cầu cấp quyền đồng thời cũng tạo đủ tiến độ, không ghi đè vị trí học, thời gian xem hoặc kết quả trắc nghiệm đã lưu.',
1638:'Ở KT75, sau sửa, đổi mật khẩu thành công thu hồi mã làm mới của các phiên cũ; kiểm tra HTTP xác nhận cả hai phiên thử đều bị từ chối làm mới. Mật khẩu cũ bị từ chối khi đăng nhập, mật khẩu mới được chấp nhận. Kiểm tra trên trình duyệt xác nhận cookie làm mới được xóa, trạng thái đăng nhập được xóa và người dùng trở về trang đăng nhập kèm thông báo. Phương án hiện tại chưa vô hiệu hóa ngay mã truy cập đã cấp; mã này còn hiệu lực đến khi hết hạn.',
1639:'Các bước kiểm tra hiện tại của KT75 chưa bao gồm hai tình huống mở rộng đã thực hiện. Khi một yêu cầu làm mới bắt đầu trước đổi mật khẩu và tiếp tục cấp mã sau bước thu hồi, phiên phát sinh vẫn làm mới được. Ngoài ra, khi thiết bị cũ gửi lại mã đã thu hồi sau khi người dùng đăng nhập lại, cơ chế phát hiện tái sử dụng có thể thu hồi cả phiên mới hợp lệ. Hai sai lệch này còn tồn tại tại thời điểm lập báo cáo và được lưu riêng để theo dõi; kết quả đạt của KT75 không xác nhận hai tình huống đó đã được khắc phục.',
1641:'Bằng chứng trước sửa được lưu tại docs/report-work/20261210-ch4-execution; bằng chứng sau sửa tại docs/report-work/20261210-fix-review. Hồ sơ gồm kết quả tự động, nhật ký HTTP, kết quả thử đồng thời, ảnh trình duyệt và kết quả kiểm tra tiến độ. Hai kiểm tra mở rộng về phiên có kết quả không đạt được giữ đầy đủ, không tính là đạt hoặc gộp vào số 203 kiểm thử tự động. Việc đánh giá dựa trên bằng chứng tương ứng từng đợt và không thay đổi kết quả mong đợi để phù hợp với sai lệch.'
}
for i,text in prose.items():assert start<i<end;put(original[i],text)
for i,e in enumerate(b):
 if i<start or i>=end:assert shape(e)==snap[i],i
for x in ['.//w:tblPr','.//w:tblGrid','.//w:drawing','.//w:sectPr']:
 a=E.fromstring(parts['word/document.xml']);assert [shape(e) for e in a.xpath(x,namespaces=N)]==[shape(e) for e in r.xpath(x,namespaces=N)],x
assert len(cases.findall('w:tr',N))==84 and len(summary.findall('w:tr',N))==85
assert all(tx(row.findall('w:tc',N)[6])=='Đạt' for row in cases.findall('w:tr',N)[1:])
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
(P/'changes.json').write_text(json.dumps({'representative_total':83,'passed':83,'failed_in_selected_cases':0,'extended_session_checks_failed':2,'automated_passed':203,'updated_cases':list(changes),'updated_body_paragraphs':list(prose),'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),'application_source_modified':False,'outside_chapter4_preserved':True},ensure_ascii=False,indent=2),encoding='utf8')
print('Updated cases, totals and assessment; preserved the two observed extended failures.')
