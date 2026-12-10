from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import hashlib,json
from datetime import datetime,timezone,timedelta
W=Path(__file__).parent;ROOT=W.parents[2]
catalog=json.loads((W/'current-test-catalog.json').read_text(encoding='utf-8'))
mapping={}
def link(n,filename,indices):
    records=[r for r in catalog if Path(r['source']).name==filename and r['index'] in indices]
    assert len(records)==len(indices),(n,filename,indices)
    mapping.setdefault(f'KT{n:02}',[]).extend(records)
for n,i in [(1,1),(2,2),(3,3),(11,4),(12,6)]:link(n,'auth.service.spec.ts',[i])
for n,ids in [(4,[1]),(5,[2]),(6,[4]),(7,[7,8]),(8,[9])]:link(n,'auth.refresh.spec.ts',ids)
link(9,'http.test.ts',[1]);link(10,'auth.store.test.ts',[1])
for n,ids in [(13,[1,2]),(14,[5]),(15,[6])]:link(n,'courses.service.spec.ts',ids)
for n,ids in [(16,[1]),(17,[5]),(18,[12,13]),(19,[6,9]),(20,[7,8])]:link(n,'course-manage.service.spec.ts',ids)
for n in range(21,26):link(n,'enrollments.service.spec.ts',[n-20])
for n,ids in [(26,[5,6]),(27,[2,3]),(28,[9,10]),(29,[11,12]),(30,[17,18])]:link(n,'questions.service.spec.ts',ids)
link(31,'reviews.service.spec.ts',[1,2]);link(32,'reviews.service.spec.ts',[3])
for n,ids in [(33,[1]),(34,[2,3]),(35,[4,5])]:link(n,'orders.service.spec.ts',ids)
for n,ids in [(36,[3]),(37,[5]),(38,[1])]:link(n,'orders.history.spec.ts',ids)
link(39,'useStudentOrders.test.ts',[1]);link(39,'student-orders.test.ts',[1,2])
for n in range(40,55):link(n,'coupons.integration.spec.ts',[n-39])
link(55,'chat.roles.spec.ts',[2,22])
link(56,'chat.roles.spec.ts',[4,5,6,7,8,9,17,18,20,21]);link(56,'chat.read.service.spec.ts',[2])
link(57,'chat.policy.spec.ts',[2,5]);link(57,'chat.related.spec.ts',[1])
link(58,'chat.provider.spec.ts',[10,11]);link(59,'chat.stream.spec.ts',[1,2])
link(60,'uploads.service.spec.ts',[1,2,3,4,5,6]);link(61,'useClientPagination.test.ts',[1,5,6])
for n in range(62,67):mapping[f'KT{n:02}']=[{'browser_checkpoint':f'HT{n-61:02}','source':'scripts/qa-coupons.mjs','result_file':'browser/results.json','status':'passed'}]
assert len(mapping)==66
(W/'case-evidence-map.json').write_text(json.dumps(mapping,ensure_ascii=False,indent=2),encoding='utf-8')
source_paths=sorted({r['source'] for r in catalog}|{'scripts/qa-coupons.mjs','client/src/pages/manage/ManageCouponsPage.vue','src/modules/auth/auth.service.ts','src/modules/orders/orders.service.ts','src/modules/courses/manage-course-readiness.ts','src/modules/courses/course-manage.service.ts','src/modules/enrollments/enrollments.service.ts','src/modules/questions/questions.service.ts','src/modules/reviews/reviews.service.ts','src/modules/chat/chat.read.service.ts','src/modules/chat/chat.policy.ts','src/modules/uploads/uploads.service.ts'})
hashes={p:hashlib.sha256((ROOT/p).read_bytes()).hexdigest() for p in source_paths}
(W/'source-hashes.json').write_text(json.dumps(hashes,ensure_ascii=False,indent=2),encoding='utf-8')
summary={'date':'2026-12-08','timezone':'UTC+7','server':{'passed':165,'failed':0,'skipped':0},'client':{'passed':26,'failed':0,'skipped':0},'browser':{'checkpoints':5,'passed':5,'screenshots':13,'layout_measurements':13,'list_390':{'clientWidth':390,'scrollWidth':390}},'builds':{'server_exit_code':0,'client_exit_code':0},'external_services':'SMTP, payOS and AI are not verified live. payOS uses a stub; learning access uses mocks in relevant integration cases.','old_evidence':'https://drive.google.com/file/d/1bWKaXV7o1B8LolPFbN7EB4fo_73NFRvM/view','formatting':'No table, cell, paragraph or run properties changed; only text values and the authorized Figure 4.1 bitmap changed.'}
(W/'rerun-summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
files=['changes.json','revisions.json','validation.json','source-hashes.json','case-evidence-map.json','current-test-catalog.json','rerun-summary.json','server-tests.json','client-tests.json','server-tests.log','client-tests.log','server-build.log','client-build.log','browser.log','qa-copy-proof.json','qa-coupons-review.mjs','cached-page-updates.json','render-scope-comparison.json']
readme='''BẰNG CHỨNG RÀ SOÁT CHƯƠNG 4 - 08/12/2026 (UTC+7)
Đích: LUANVAN.docx, Drive ID 1CJI3WMARIrKRH7V__prCvlSSkw3zXZOb.
Bản người dùng cung cấp có 66 trường hợp (KT01–KT66), bảng 7 cột.
case-evidence-map.json liên kết từng mã với các ca tự động đã chạy; việc gộp ca không làm tăng số ca Vitest.
191/191 ca Vitest đạt; 165 gốc bao gồm 15 tích hợp MongoDB cục bộ; 26 client. Không có ca bỏ qua.
Hai lệnh build máy chủ và client kết thúc mã 0. Không đo lại coverage; chỉ số coverage giữ từ đợt trước trong báo cáo.
Kịch bản HTTP/trình duyệt có 5 mốc, không cộng vào 191 ca Vitest. Cả 5 đạt ở lần chạy lại.
13 ảnh và 13 bộ số đo trong browser/. metrics-1,2,3 là list-1440,768,390; 4,5 là form-1440,390; 6,7,8 là detail-1440,768,390; 9,10,11 là recipient-1440,768,390; 12,13 là checkout-1440,390.
Danh sách ở 390 px: clientWidth=scrollWidth=390; KT65 đổi từ Không đạt sang Đạt dựa trên lần chạy mới, không sửa kết quả gốc.
Nguồn kịch bản được sao chép chỉ đổi đường dẫn nhập/xuất và thêm đọc kích thước; không thay assertion. Script gốc hiện đã kiểm tra scrollWidth <= clientWidth và clientWidth <= chiều rộng đã đặt.
SMTP/AI thật và chuyển tiền thật không được thực hiện. MongoDB dùng cơ sở dữ liệu tạm có kiểm tra tên trước khi dọn; payOS được thay bằng stub.
changes.json lưu nội dung trước/sau, gồm các sửa lỗi phạm vi ở KT03, KT07–08, KT23–25, KT29, KT31, KT33–34, KT38, KT43, KT48, KT51, KT54–55, KT57, KT60–61, KT63–65.
Giữ nguyên toàn bộ mã trường hợp/kịch bản, số dòng/cột và thuộc tính định dạng bảng/đoạn/chữ. Ngoài bảng chi tiết, chỉ cập nhật tổng hợp KT65 ở 4.5, Hình 4.1/caption tương ứng và số trang tham chiếu tự động.
Không có tệp .env hay thông tin đăng nhập thật trong gói này. Các khóa trong mã kiểm thử là dữ liệu thử.
'''
out=W/'Bang_chung_ra_soat_Chuong4_20261208.zip'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 z.writestr('DOC_TOI_TRUOC.txt',readme)
 for name in files:z.write(W/name,name)
 for p in sorted((W/'browser').glob('*')):
  if p.is_file():z.write(p,'browser/'+p.name)
 for p in source_paths:z.write(ROOT/p,'source/'+p)
print('Evidence ZIP',out.stat().st_size,hashlib.sha256(out.read_bytes()).hexdigest())
