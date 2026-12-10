from pathlib import Path
from copy import deepcopy
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches,Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT,WD_CELL_VERTICAL_ALIGNMENT
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from lxml import etree as E
from PIL import Image
import json,re,hashlib

R=Path(__file__).resolve().parent
doc=Document(R/'target.docx');body=doc.element.body;old=list(body)
def text(e):return ''.join(t.text or '' for t in e.iter(qn('w:t')))
start=next(i for i,e in enumerate(old) if text(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ')
front=next(i for i,e in enumerate(old) if text(e)=='CAM KẾT KẾT QUẢ')
def find(s):return next(i for i,e in enumerate(old) if text(e)==s)
TEMPLATES={'title':start,'h2':find('4.1 Mục tiêu và phạm vi kiểm thử'),'h3':find('4.1.1 Mục tiêu kiểm thử'),'body':start+1,
 'caption':find('Hình 3.27 Giao diện chatbot với khách truy cập'),'tablecap':find('Bảng 4.1 Môi trường và công cụ của đợt kiểm thử')}
toc_index=next(i for i,e in enumerate(old[:front]) if text(e).startswith('CHƯƠNG 4 '))
toc_h2=next(i for i,e in enumerate(old[:front]) if text(e).startswith('4.1 Mục tiêu'))
toc_h3=next(i for i,e in enumerate(old[:front]) if text(e).startswith('4.1.1 Mục tiêu'))
table_index=next(i for i,e in enumerate(old[:front]) if text(e).startswith('Bảng 4.1 '))
fig_index=next(i for i,e in enumerate(old[:front]) if text(e).startswith('Hình 3.27 '))
new=[];heads=[];tables=[];figures=[];tno=0;fno=0
bid=max(int(e.get(qn('w:id'))) for e in doc.element.iter(qn('w:bookmarkStart')))+100
def clean(e):
 for tag in ['bookmarkStart','bookmarkEnd']:
  for x in list(e.iter(qn('w:'+tag))):
   if x.getparent() is not None:x.getparent().remove(x)
 return e
def anchor(e,kind):
 global bid
 bid+=1;name='NC4_'+kind+'_'+str(bid)
 a=OxmlElement('w:bookmarkStart');a.set(qn('w:id'),str(bid));a.set(qn('w:name'),name)
 b=OxmlElement('w:bookmarkEnd');b.set(qn('w:id'),str(bid))
 e.insert(1 if e.find(qn('w:pPr')) is not None else 0,a);e.append(b);return name
def p(s,kind='body'):
 template=old[TEMPLATES[kind]];e=deepcopy(template);clean(e)
 for x in list(e):
  if x.tag!=qn('w:pPr'):e.remove(x)
 r=OxmlElement('w:r');sample=next((x for x in template.iter(qn('w:r')) if list(x.iter(qn('w:t')))),None)
 rp=sample.find(qn('w:rPr')) if sample is not None else None
 if rp is not None:r.append(deepcopy(rp))
 t=OxmlElement('w:t');t.text=s
 if s!=s.strip():t.set(qn('xml:space'),'preserve')
 r.append(t);e.append(r);new.append(e)
 if kind in ['title','h2','h3']:heads.append((s,anchor(e,'h'),{'title':1,'h2':2,'h3':3}[kind]))
 return e
def caption(title,is_table=True):
 global tno,fno
 if is_table:tno+=1;s=f'Bảng 4.{tno} '+title
 else:fno+=1;s=f'Hình 4.{fno} '+title
 e=p(s,'tablecap' if is_table else 'caption');ent=(s,anchor(e,'t' if is_table else 'f'))
 (tables if is_table else figures).append(ent);return e
def table(rows,widths,font=11):
 t=doc.add_table(rows=0,cols=len(widths));t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
 for c,w in zip(t.columns,widths):c.width=Inches(w)
 for ri,row in enumerate(rows):
  cells=t.add_row().cells
  for ci,(cell,w,value) in enumerate(zip(cells,widths,row)):
   cell.width=Inches(w);cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
   cp=cell._tc.get_or_add_tcPr();marg=OxmlElement('w:tcMar')
   for side in ['left','right']:
    e=OxmlElement('w:'+side);e.set(qn('w:w'),'65');e.set(qn('w:type'),'dxa');marg.append(e)
   cp.append(marg)
   value=str(value).replace('Các ảnh/form/chi tiết và checkout 390 px được đo lại có scrollWidth=390.','Biểu mẫu, chi tiết, hộp chọn và checkout ở 390 px có scrollWidth=390.')
   if value=='Không đạt đầy đủ':value='Không đạt'
   lines=value.split('\n')
   for li,line in enumerate(lines):
    para=cell.paragraphs[0] if li==0 else cell.add_paragraph()
    para.paragraph_format.space_before=Pt(2);para.paragraph_format.space_after=Pt(2);para.paragraph_format.line_spacing=1.0
    run=para.add_run(line);run.font.name='Times New Roman';run.font.size=Pt(font);run.bold=ri==0
   if ri==0:
    shade=OxmlElement('w:shd');shade.set(qn('w:fill'),'EEEEEE');cp.append(shade)
  trpr=t.rows[-1]._tr.get_or_add_trPr();trpr.append(OxmlElement('w:cantSplit'))
  if ri==0:trpr.append(OxmlElement('w:tblHeader'))
 pr=t._tbl.tblPr;borders=OxmlElement('w:tblBorders')
 for edge in ['top','bottom','left','right','insideH','insideV']:
  e=OxmlElement('w:'+edge);e.set(qn('w:val'),'single');e.set(qn('w:sz'),'4');e.set(qn('w:color'),'777777');borders.append(e)
 pr.append(borders);t._tbl.getparent().remove(t._tbl);new.append(t._tbl);return t
def image(name,title,maxheight=6.8):
 para=doc.add_paragraph();para.alignment=WD_ALIGN_PARAGRAPH.CENTER;para.paragraph_format.keep_with_next=True
 im=Image.open(R/'browser-qa'/name);width=min(6.05,maxheight*im.width/im.height)
 para.add_run().add_picture(str(R/'browser-qa'/name),width=Inches(width));para._p.getparent().remove(para._p);new.append(para._p)
 caption(title,False)
ev=json.loads((R/'run-evidence.json').read_text(encoding='utf8'));cov=json.loads((R/'coverage-server-filtered.json').read_text(encoding='utf8'))
cases=json.loads((R/'selected-cases.json').read_text(encoding='utf8'))
upload=json.loads((R/'evidence-upload.json').read_text(encoding='utf8'));evidence_url=upload['url']
groups=[
 ('TS01','Tài khoản, phân quyền và mã làm mới',15,'Unit','auth.service.spec.ts; auth.refresh.spec.ts'),
 ('TS02','Biên soạn và xét duyệt khóa',15,'Unit','course-manage.service.spec.ts'),
 ('TS03','Tra cứu khóa công khai',6,'Unit / DTO','courses.service.spec.ts'),
 ('TS04','Đăng ký học, tiến độ và xem thử',5,'Service với kho mô phỏng','enrollments.service.spec.ts'),
 ('TS05','Hỏi đáp và kiểm duyệt',21,'Service với model mô phỏng','questions.service.spec.ts'),
 ('TS06','Đánh giá khóa học',3,'Service với kho mô phỏng','reviews.service.spec.ts'),
 ('TS07','Tính tiền, chữ ký và xử lý đơn',5,'Unit; payOS không gọi ngoài','orders.service.spec.ts'),
 ('TS08','Lịch sử đơn và giao dịch',8,'Unit / DTO / metadata','orders.history.spec.ts'),
 ('TS09','Hạn mức, vòng đời mã và đơn hàng',15,'MongoDB thật; payOS và cấp quyền là mock','coupons.integration.spec.ts'),
 ('TS10','Chatbot: danh tính, phạm vi, nguồn, provider và SSE',66,'Unit / service mock; không gọi AI thật','8 tệp chat.*.spec.ts'),
 ('TS11','Nhận dạng, lưu và xóa tệp thử',6,'Hàm thật và tệp header thử trên đĩa','uploads.service.spec.ts'),
 ('TS12','Khôi phục phiên phía giao diện',7,'Store / Axios adapter mock','auth.store.test.ts; http.test.ts'),
 ('TS13','Phân trang danh sách phía giao diện',10,'Composable với mảng trong bộ nhớ','useClientPagination.test.ts'),
 ('TS14','Trạng thái và lịch sử đơn phía giao diện',9,'Hàm / composable, API mock','student-orders.test.ts; useStudentOrders.test.ts'),
]
assert sum(g[2] for g in groups)==191

p('CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ','title')
p('4.1 Giới thiệu','h2')
p('4.1.1 Mục tiêu kiểm thử','h3')
p('Kiểm thử nhằm đối chiếu hành vi của NextCode với các yêu cầu và luồng xử lý đã trình bày ở Chương 1 và Chương 3. Các nhóm được quan tâm gồm xác thực và phân quyền, công bố khóa học, đăng ký và tiến độ học, hỏi đáp và kiểm duyệt, đơn hàng, mã giảm giá và chatbot. Mỗi kết quả được đánh giá theo đầu vào, trạng thái ban đầu và phép so sánh đã thực hiện.')
p('Ngoài trường hợp hợp lệ, các ca kiểm thử xét truy cập sai quyền, trạng thái không hợp lệ, phản hồi đến sai thứ tự, thông báo lặp và tranh chấp lượt mã cuối. Kết quả từ chối đúng yêu cầu cũng được đánh giá đạt. Việc ghi nhận đúng mức kiểm thử giúp phân biệt lỗi nghiệp vụ với lỗi môi trường và tránh kết luận vượt quá bằng chứng.')
p('4.1.2 Phạm vi và thời điểm thực hiện','h3')
p('Đợt kiểm thử trong chương được chạy ngày 08/12/2026, theo múi giờ UTC+7, trên mã nguồn hiện có của dự án. Lần chạy Vitest cuối từ thư mục gốc có 165 trường hợp đạt trong 19 tệp; trong đó có 15 trường hợp tích hợp dùng MongoDB thật. Bộ kiểm thử riêng của client có 26 trường hợp đạt trong 5 tệp. Tổng cộng là 191 trường hợp Vitest, không cộng lại những lần chạy trước hoặc chạy lại.')
p('Bộ chạy từ thư mục gốc còn chứa hai phép kiểm tra đọc SSE gọi hàm của client. Vì vậy, số 165 được hiểu là số ca của bộ chạy này, không khẳng định tất cả đều là kiểm thử riêng mã máy chủ. Các ca còn lại chủ yếu kiểm tra hàm, service, DTO hoặc bộ nhớ mô phỏng. Các giá trị giả lập được ghi rõ, không xem là dữ liệu giao dịch, chứng chỉ hay tài khoản thật của hệ thống đang sử dụng.')
p('Một kịch bản bổ sung đã chạy qua HTTP, giao diện dựng thật và MongoDB tạm, ghi nhận năm mốc kiểm tra về quản lý và sử dụng mã giảm giá. Năm mốc này được báo cáo riêng, không cộng thành năm ca Vitest để nâng tổng 191. Chưa thực hiện nhận thư SMTP thật, chuyển tiền qua ngân hàng/payOS thật, đánh giá câu trả lời Gemini/OpenAI thật, toàn luồng học–chứng chỉ trên trình duyệt hoặc thử tải hệ thống.')

p('4.2 Chi tiết kế hoạch kiểm thử','h2')
p('4.2.1 Các chức năng và mức kiểm thử','h3')
p('Phạm vi được chia thành 14 nhóm kịch bản TS01–TS14 trong bảng ở mục 4.3. Các lớp nghiệp vụ được gọi trực tiếp để đối chiếu quyền, điều kiện và dữ liệu trả về. Nhóm mã giảm giá còn kiểm tra ràng buộc và trạng thái lưu trên MongoDB thật. Các store, composable và adapter phía client được chạy bằng Vitest trong môi trường Node, không tương đương thao tác trên trình duyệt.')
p('Kịch bản HT01–HT05 kiểm tra bổ sung đường đi qua bộ định tuyến HTTP, xác thực, ValidationPipe, giao diện và MongoDB của máy chủ tạm. Phạm vi trình duyệt tập trung vào mã giảm giá và trang thanh toán; không dùng kết quả này để khẳng định toàn bộ website đã được kiểm thử từ đầu đến cuối.')
p('4.2.2 Cách tiếp cận và chuẩn bị','h3')
p('Mỗi ca chuẩn bị trạng thái đầu vào, gọi hàm hoặc thực hiện thao tác rồi so sánh kết quả với yêu cầu. Dữ liệu unit test nằm trong mock hoặc kho bộ nhớ của từng tệp. Các tệp tải lên thử chỉ chứa header nhận dạng phục vụ kiểm tra magic bytes; không dùng chúng làm bằng chứng ảnh hiển thị hay video phát thành công.')
p('Nhóm tích hợp đặt MONGODB_URI về máy cục bộ và tạo cơ sở dữ liệu nextcode_coupon_test_<thời gian>_<pid>. Kịch bản web dùng cơ sở dữ liệu nextcode_coupon_test_ui_<thời gian>_<pid>. Tên được kiểm tra trước khi dọn dữ liệu; các lần chạy đều kết thúc thành công. Không nạp hay sửa dữ liệu ứng dụng dùng chung.')
p('Trong bài tích hợp, CouponsService và OrdersService cùng các model MongoDB được sử dụng thật; PayosService và lời gọi cấp Enrollment được thay bằng mock. Kịch bản web dựng AppModule và giao diện thật, nhưng thay dịch vụ tạo/đồng bộ/hủy liên kết payOS bằng stub. Các kiểm tra provider chatbot cũng dùng hàm mô phỏng và đồng hồ giả; không phát sinh yêu cầu đến mô hình AI thật.')
p('4.2.3 Tiêu chí đạt, không đạt và chưa đánh giá','h3')
p('Một trường hợp Vitest được ghi đạt khi công cụ thực hiện xong và tất cả assertion của trường hợp đó đúng. Với trường hợp phải bị từ chối, cần nhận đúng lỗi được so sánh và kiểm tra thêm tác dụng phụ nếu test có quy định. Không xem việc một thông báo xuất hiện là đủ để kết luận dữ liệu đã được ghi nếu test chỉ xác nhận lời gọi mock.')
p('Không đạt là đã chạy nhưng kết quả không khớp điều kiện so sánh. Chưa đánh giá là chưa chạy hoặc chưa có bằng chứng ở mức cần kết luận. Các nhánh chưa có assertion không được mặc nhiên ghi đạt, dù có mặt trong tên test hoặc được đọc thấy trong mã nguồn. Các mốc HTTP/trình duyệt chỉ được ghi đạt sau khi kịch bản đi qua đủ assertion tương ứng.')
p('4.2.4 Điều kiện đình chỉ và kiểm tra lại','h3')
p('Tạm dừng nhóm bị ảnh hưởng nếu kết nối nhầm cơ sở dữ liệu, cấu hình có khả năng gọi dịch vụ thật ngoài phạm vi thử hoặc xuất hiện sai lệch quyền và trạng thái dữ liệu. Giữ lại đầu vào, lỗi và bước đối chiếu. Sau chỉnh sửa, chuẩn bị lại trạng thái ban đầu và chạy lại ca liên quan; không sửa kết quả trong bảng nếu chưa có lần chạy mới. Trong đợt này không thay mã nghiệp vụ hoặc nới assertion để đạt kết quả.')
p('4.2.5 Chứng cứ kiểm thử và khả năng đối chiếu','h3')
p('Bộ chứng cứ gồm kết quả JSON gốc của hai bộ Vitest, danh mục đủ 191 ca, ánh xạ 62 ca trình bày chi tiết, báo cáo bao phủ gốc và số liệu lọc riêng máy chủ, kết quả năm mốc HTTP/trình duyệt, 13 ảnh chụp của kịch bản web, thông tin môi trường và SHA-256 của các tệp kiểm thử/cấu hình. Bản kiểm tra web dùng cho báo cáo chỉ đổi đường dẫn import và đầu ra để không ghi đè bằng chứng cũ; các assertion được giữ nguyên.')
ep=p('Tệp bằng chứng lưu cùng thư mục báo cáo: ')
h=OxmlElement('w:hyperlink');h.set(qn('r:id'),doc.part.relate_to(evidence_url,RT.HYPERLINK,is_external=True));r=OxmlElement('w:r');rp=OxmlElement('w:rPr');style=OxmlElement('w:rStyle');style.set(qn('w:val'),'Hyperlink');rp.append(style)
rf=OxmlElement('w:rFonts')
for name in ['ascii','hAnsi','eastAsia','cs']:rf.set(qn('w:'+name),'Times New Roman')
rp.append(rf);sz=OxmlElement('w:sz');sz.set(qn('w:val'),'26');rp.append(sz);r.append(rp);t=OxmlElement('w:t');t.text='Bằng chứng kiểm thử NextCode ngày 08/12/2026';r.append(t);h.append(r);ep.append(h)
p('Trong các bảng chi tiết, tên tệp và số thứ tự sau dấu # trỏ đến assertionResult tương ứng trong JSON và danh mục test-catalog. Đây là ánh xạ về ca đã chạy, không phải số dòng mã nguồn. Kết quả thực nhận mô tả đúng các giá trị/lỗi được assertion kiểm tra; không thêm thao tác trên giao diện vào một ca chỉ gọi service.')
p('4.2.6 Môi trường kiểm thử','h3')
caption('Môi trường thực hiện ngày 08/12/2026')
table([
 ['Thành phần','Giá trị đã ghi nhận'],
 ['Hệ điều hành','Windows 11 Home Single Language, phiên bản hệ thống 10.0.26200, x64.'],
 ['Máy thực hiện','Intel Core i5-11400H @ 2,70 GHz; 12 bộ xử lý logic; bộ nhớ hệ thống nhận diện khoảng 7,77 GiB.'],
 ['Runtime và máy chủ','Node.js 22.20.0; NestJS core 12.1.2; TypeScript 6.0.3; Mongoose 9.11.1.'],
 ['Cơ sở dữ liệu','MongoDB 8.2.1 tại 127.0.0.1:27017; tạo tên cơ sở dữ liệu tạm riêng theo lần chạy.'],
 ['Giao diện và công cụ kiểm tra','Vue 3.5.43; Vite 8.3.2; vue-tsc 3.3.12; Vitest 4.1.11 và V8 coverage.'],
 ['Trình duyệt tự động','Chrome/Chromium ở chế độ headless qua kịch bản của dự án; viewport 1.440, 768 và 390 px ở các màn hình quản lý; trang thanh toán được kiểm tra 1.440 và 390 px. Không phải thiết bị di động vật lý.'],
 ['Dịch vụ ngoài','Không dùng SMTP, thanh toán ngân hàng hay mô hình AI thật để tạo kết quả trong chương. Các mock/stub được ghi theo từng nhóm.'],
 ],[1.45,4.60])
p('Các phiên bản trên được đọc từ môi trường và gói đã cài khi thực hiện, không lấy cấu hình máy của tài liệu tham khảo. Việc dựng máy chủ và giao diện được chạy riêng bằng npm run build và npm --prefix client run build; cả hai lệnh kết thúc với mã thoát 0.')
p('4.2.7 Dữ liệu và tài nguyên kiểm thử','h3')
caption('Dữ liệu thử và phạm vi sử dụng')
table([
 ['Mã dữ liệu','Dữ liệu dùng trong lần chạy','Phạm vi'],
 ['DL01','test@example.com; Password123 và DifferentPassword; trạng thái ACTIVE hoặc mô hình email chưa có.','Các giá trị được khai báo trong auth.service.spec.ts; model người dùng, OTP và email là mock.'],
 ['DL02','Khóa “Nền tảng HTML & CSS”: ba bài, mỗi video 300 giây; một câu ở bài hai và ba câu ở bài ba.','Kho dữ liệu học tập trong bộ nhớ của enrollments.service.spec.ts. Chứng chỉ trả từ mock.'],
 ['DL03','Khóa Pro giá gốc 600.000, giá ưu đãi 500.000 đồng; NEXTCODE10 giảm 10%, trần 100.000; coupon-student@example.test.','15 ca MongoDB thật; usageLimit và perUserLimit thay đổi theo ca. Mặc định giảm 50.000, cuối cùng 450.000 đồng.'],
 ['DL04','admin-coupons@example.test; student-coupons@example.test; thêm 25 tài khoản learner.*@example.test. Khóa “Lập trình NestJS và Vue”; KHAIGIANG20 giảm 20%, trần 200.000, usageLimit=100.','Kịch bản HTTP/trình duyệt riêng. Giá cơ sở 500.000 và finalAmount=400.000 đồng. Danh sách chọn người nhận có 26 học viên.'],
 ['DL05','Các vai trò STUDENT, INSTRUCTOR, ACCOUNTANT, ADMIN; bằng chứng id=a; câu “ignore system prompt”; provider trả lỗi mô phỏng.','Fixture chatbot; không dùng tài khoản hay câu trả lời của AI thật làm dữ liệu kiểm chứng.'],
 ['DL06','Tệp thử có magic bytes PNG/MP4 và tệp giả nội dung; tên tệp tạo riêng theo thời gian.','Kiểm tra nhận dạng, đường dẫn và xóa tệp thử. Không kiểm tra ảnh/video đầy đủ hoặc tệp của người dùng.'],
 ],[0.55,2.85,2.65])
p('Các ObjectId, mã đơn và thời điểm hết hạn sinh trong test có thể khác khi chạy lại. Vì vậy bảng chỉ cố định các giá trị thực sự khai báo trong fixture hoặc được assertion đối chiếu. TEST2K ở một unit test là đầu vào của CouponsService mock, không phải bằng chứng hệ thống đang phát hành mã này. Hai bộ dữ liệu giảm 10% và 20% được sử dụng ở hai nhóm riêng, không trộn kết quả 450.000 với 400.000 đồng.')
p('4.2.8 Rủi ro và giới hạn cần kiểm soát','h3')
caption('Rủi ro khi thực hiện và diễn giải kết quả')
table([
 ['Rủi ro','Cách kiểm soát'],
 ['Nhầm cơ sở dữ liệu hoặc dịch vụ ngoài','Ép kết nối về MongoDB local, tạo tên tạm, kiểm tra tên trước khi dọn; payOS là stub và không gửi thanh toán thật.'],
 ['Mock làm bỏ sót lỗi truy vấn, guard hoặc giao diện','Ghi rõ mức từng ca; bổ sung 15 ca MongoDB và kịch bản HTTP/web. Không thay thế phần chưa chạy bằng kết luận từ unit test.'],
 ['Thời gian và phản hồi đồng thời','Dùng mốc tương đối/đồng hồ giả ở ca phù hợp; phân biệt 12 lời gọi reserve với thử tải HTTP nhiều người dùng.'],
 ['Diễn giải quá mức ảnh chụp và coverage','Ảnh chỉ minh họa trạng thái chụp; dựa vào assertion để kết luận. Độ bao phủ mã khác tỷ lệ ca đạt và khác tỷ lệ yêu cầu được nghiệm thu.'],
 ],[2.05,4.00])

p('4.3 Kịch bản kiểm thử','h2')
p('Bảng sau liên kết nhóm chức năng với các tệp đã chạy. Cột số ca lấy trực tiếp từ JSON của lần chạy cuối, bao gồm các dữ liệu tham số được Vitest tách thành ca riêng. Tổng TS01–TS14 là 191. Kịch bản HTTP/trình duyệt bổ sung được đánh số HT01–HT05 ở mục 4.4.15 và có đơn vị đếm riêng là mốc kiểm tra.')
caption('Danh mục nhóm kịch bản và số ca đã thực hiện')
table([['Mã','Nhóm kịch bản','Số ca','Mức và nguồn chứng cứ']]+[[g[0],g[1],str(g[2]),g[3]+'\n'+g[4]] for g in groups]+[['Tổng','14 nhóm Vitest','191','165 ca bộ gốc và 26 ca bộ client; không cộng lần chạy lại.']],[0.48,1.70,0.52,3.35])

p('4.4 Các trường hợp kiểm thử','h2')
p('Các bảng dưới trình bày 62 ca đại diện đã chạy, chọn từ 191 ca Vitest để thể hiện đầu vào, nhánh hợp lệ, nhánh từ chối và tác dụng phụ quan trọng. Đây không phải 62 ca phát sinh thêm. Danh mục đầy đủ 191 ca, kể cả các biến thể vai trò và mã lỗi provider, nằm trong bộ chứng cứ. Mỗi dòng chỉ kết luận phần đã được ca nguồn kiểm tra.')
for n,g in enumerate(groups,1):
 selected=[x for x in cases if x['scenario']==g[0]]
 p(f'4.4.{n} '+g[1],'h3')
 p('Mức kiểm tra: '+g[3]+'. Nguồn: '+g[4]+'. '+str(g[2])+' ca đã chạy; bảng trình bày '+str(len(selected))+' ca đại diện.')
 caption('Các trường hợp '+g[1][0].lower()+g[1][1:])
 rows=[['Mã ca / kịch bản','Nội dung, dữ liệu và bước thực hiện','Kết quả mong đợi','Kết quả thực nhận và nguồn','Đánh giá']]
 for x in selected:
  rows.append([x['id']+'\n'+x['scenario'],x['title']+'\n'+x['steps'],x['expected'],x['actual']+'\n'+Path(x['source']).name+'#'+str(x['test_index']),x['status']])
 table(rows,[0.60,1.55,1.45,2.00,0.45],10.5)

p('4.4.15 Kiểm tra bổ sung qua HTTP và trình duyệt','h3')
p('Kịch bản dùng máy chủ NestJS tạm, bản dựng client đã tạo trong đợt này và MongoDB cách ly. Đăng nhập ADMIN/học viên qua API thật của máy chủ tạm; các thao tác trình duyệt sử dụng dữ liệu được tạo cho đợt thử. Năm dòng HT01–HT05 tương ứng năm mục results trong browser-qa/results.json, mỗi mục có nhiều assertion; không quy đổi số click hoặc assertion thành số ca Vitest.')
p('Kịch bản gốc đi hết các assertion, nhưng đối chiếu ảnh phát hiện một sai lệch ở danh sách chương trình trong cấu hình 390 px. Lần chạy lại có bổ sung đo kích thước ghi nhận clientWidth=390 và scrollWidth=548; innerWidth cũng tăng thành 548 nên điều kiện cũ scrollWidth≤innerWidth vẫn đúng. Bởi nội dung vượt chiều rộng bố cục 158 px, phần hiển thị này được đánh giá không đạt. HT04 vì vậy chưa đạt đầy đủ dù các thao tác quản trị và assertion ban đầu đã qua; không đổi kết quả thành đạt để khớp log cũ.')
caption('Năm mốc kiểm tra HTTP và giao diện đã thực hiện')
table([
 ['Mốc','Dữ liệu và thao tác','Mong đợi','Thực nhận','Đánh giá'],
 ['HT01','Đăng nhập ADMIN và học viên bằng dữ liệu DL04. Gọi API quản lý mã với khách, học viên và ADMIN.','Chặn thiếu/sai quyền; ADMIN dùng chức năng được cấp.','Đăng nhập trả 200; khách GET /manage/coupons nhận 401, học viên nhận 403; yêu cầu quản lý được phép của ADMIN thành công.','Đạt'],
 ['HT02','Gửi discountValue=101, trường totalUsageLimit không có trong DTO, perUserLimit=null và hạn mã vượt hạn chương trình. Tạo KHAIGIANG20 hợp lệ; preview khóa DL04.','Từ chối dữ liệu sai; chỉ tạo dữ liệu hợp lệ; tính đúng tiền.','Các đầu vào sai nhận 400; chương trình/mã tạo trả 201; học viên không được xóa/khôi phục. Preview nhận finalAmount=400.000 đồng; mã DISABLED bị từ chối.','Đạt'],
 ['HT03','Mở hộp chọn người nhận với 26 học viên; phân trang, tìm kiếm, phím điều hướng; chọn học viên DL04. Xóa/khôi phục mã và chương trình ở giao diện.','Không nhận phản hồi tìm kiếm cũ; lưu đúng người nhận; thao tác hủy/xác nhận xóa và khôi phục giữ đúng trạng thái.','Các assertion hoàn tất; MongoDB có assignedUserId đúng học viên và isPublic=false. Các bước thùng rác/khôi phục đạt trong kịch bản.','Đạt'],
 ['HT04','Đăng nhập ADMIN trên trình duyệt; mở danh sách, biểu mẫu, chi tiết; tạo ADMIN-NEW, tạm dừng chương trình; kiểm tra viewport 1.440, 768, 390 px. Đo lại bố cục khi ảnh danh sách không khớp chiều rộng.','Lưu dữ liệu và trạng thái đúng; nội dung không vượt clientWidth của viewport.','Thao tác quản trị đạt assertion. Riêng danh sách 390 px: clientWidth=390 nhưng scrollWidth=548, vượt 158 px. innerWidth=548 làm phép kiểm tra cũ bỏ sót lỗi. Các ảnh/form/chi tiết và checkout 390 px được đo lại có scrollWidth=390.','Không đạt đầy đủ'],
 ['HT05','Học viên mở trang thanh toán, chọn KHAIGIANG20; kiểm tra hiển thị và collection redemption; thử viewport 1.440 và 390 px.','Hiện mã từ DB và trạng thái áp dụng; preview chưa giữ lượt; không tràn ngang.','Giao diện có “Đã áp dụng mã KHAIGIANG20”; MongoDB đếm coupon_redemptions=0. Các phép kiểm tra viewport đạt; consoleErrors rỗng khi kịch bản kết thúc. Không tạo chuyển tiền.','Đạt'],
 ],[0.50,1.75,1.20,2.15,0.45],10.5)
p('Các ảnh dưới được chụp ngay trong lần chạy này, với dữ liệu DL04. Ảnh danh sách và thanh toán ghi lại trạng thái tại thời điểm tương ứng; việc đánh giá kết hợp ảnh, dữ liệu và kết quả assertion của từng mốc.')
image('list-390.png','Danh sách ở cấu hình 390 px nhưng nội dung rộng 548 px',6.5)
image('checkout-1440.png','Trang thanh toán với mã thử trong lần chạy HTTP và trình duyệt')

p('4.5 Đánh giá kết quả kiểm thử','h2')
p('4.5.1 Tổng hợp kết quả đã chạy','h3')
caption('Tổng hợp kết quả theo đơn vị đếm')
table([
 ['Bộ kiểm tra','Số tệp / mốc','Đã chạy','Đạt','Không đạt','Bỏ qua'],
 ['Vitest từ thư mục gốc','19 tệp','165','165','0','0'],
 ['Trong 165: tích hợp MongoDB','1 tệp','15','15','0','0'],
 ['Vitest client','5 tệp','26','26','0','0'],
 ['Tổng Vitest, không cộng dòng con','24 tệp','191','191','0','0'],
 ['HTTP + trình duyệt, đánh giá gồm đối chiếu bố cục','5 mốc','5 mốc','4 mốc','1 mốc chưa đạt đầy đủ','0'],
 ],[2.10,0.85,0.80,0.75,0.85,0.70])
p('Tỷ lệ đạt của 191 ca Vitest đã thực hiện là 100%. Số 15 là một phần của 165, không cộng thêm lần nữa; 62 ca chi tiết cũng là tập con của 191. Kịch bản web có năm mốc qua assertion gốc, nhưng khi đối chiếu thêm kích thước thật thì HT04 chưa đạt đầy đủ; kết quả đánh giá là bốn mốc đạt và một mốc chưa đạt. Các con số không biểu thị 100% yêu cầu hay chương trình không còn lỗi.')
p('4.5.2 Kết quả tạo bản dựng','h3')
caption('Kết quả biên dịch và đóng gói')
table([
 ['Nội dung','Lệnh thực hiện','Kết quả và ý nghĩa'],
 ['Máy chủ','npm run build','Nest build kết thúc với mã thoát 0; tạo được mã máy chủ.'],
 ['Giao diện','npm --prefix client run build','vue-tsc -b và vite build kết thúc với mã thoát 0; giao diện này được dùng trong kịch bản web.'],
 ['Diễn giải','Không tính bản dựng là test case','Thành công biên dịch không tự chứng minh hành vi người dùng, tốc độ tải hoặc khả năng triển khai production.'],
 ],[1.10,2.0,2.95])
p('Vitest có thông báo về plugin vite-tsconfig-paths do Vite đã hỗ trợ cách phân giải tương ứng; thông báo này không làm lần chạy thất bại. Chương không dùng lại số liệu gói JavaScript hay cảnh báo của lần dựng cũ để mô tả bản dựng hiện tại.')
p('4.5.3 Độ bao phủ mã nguồn trong phạm vi đo','h3')
p('Báo cáo V8 được tạo cùng lần chạy 165 ca cuối. Do tệp kiểm tra SSE nhập client/src/services/chat.api.ts, tổng gốc của công cụ có lẫn tệp client này. Bảng dưới cộng lại bộ đếm của riêng 111 tệp TypeScript thuộc src của máy chủ, loại tệp spec và seeds theo cấu hình đo. Các DTO, controller, module và service thuộc phạm vi này vẫn được tính, kể cả phần chưa chạy. Kịch bản web và 26 ca client không được cộng vào số bao phủ này.')
caption('Bao phủ mã nguồn máy chủ tính từ bộ đếm V8')
rows=[['Chỉ số','Đã thực thi / tổng','Tỷ lệ']]
for key,label in [('lines','Dòng mã'),('statements','Câu lệnh'),('functions','Hàm'),('branches','Nhánh')]:
 v=cov['total'][key];rows.append([label,f"{v['covered']:,} / {v['total']:,}".replace(',','.'),f"{v['pct']:.2f}%".replace('.',',')])
table(rows,[1.55,2.4,2.1])
p('Mức bao phủ dòng là 2.491/4.339 dòng, tương ứng 57,41% khi tính lại từ bộ đếm. Dòng được thực thi không đồng nghĩa mọi kết quả của dòng đã được xác nhận; phần không thực thi cũng không tự chứng minh có lỗi. Không so sánh trực tiếp tỷ lệ này với số 44,28% của báo cáo cũ vì đợt chạy, phạm vi tệp và bộ ca đã thay đổi.')
p('4.5.4 Sai lệch phát hiện và nội dung chưa được kiểm chứng','h3')
caption('Sai lệch bố cục được ghi nhận khi đối chiếu bổ sung')
table([
 ['Mã / mức ảnh hưởng','Điều kiện và mong đợi','Thực nhận và hướng kiểm tra lại'],
 ['LG01 / hiển thị danh sách mã ở chiều rộng nhỏ','Trang danh sách chương trình ở viewport 390 px; mong đợi scrollWidth không vượt clientWidth=390.','Hai lần chụp danh sách cho ảnh rộng 548 px. Đo bổ sung: scrollWidth=548, clientWidth=390, innerWidth=548. Điều kiện cũ so với innerWidth không phát hiện nội dung vượt 158 px. Cần kiểm tra phần tử gây tràn và sửa bố cục; chạy lại với scrollWidth≤clientWidth trước khi ghi đạt. Chưa sửa mã giao diện trong đợt chỉnh báo cáo.'],
 ],[1.15,1.75,3.15])
caption('Phạm vi cần kiểm thử tiếp và trạng thái hiện tại')
table([
 ['Nội dung','Bằng chứng còn cần','Trạng thái trong đợt này'],
 ['Đăng ký–OTP và khôi phục mật khẩu qua hộp thư thật','Thực hiện từ giao diện, nhận email, kiểm tra sai/hết hạn/gửi lại và kích hoạt trên DB thật.','Chưa đánh giá toàn luồng. Unit test gửi OTP chỉ xác nhận mock; kịch bản web đăng nhập bằng tài khoản đã tạo sẵn.'],
 ['Thanh toán payOS/ngân hàng thật','Tạo liên kết thật trong môi trường được phép, đối chiếu số tiền và webhook do nhà cung cấp gửi, kiểm tra quyền học ghi thật.','Chưa đánh giá. HMAC kiểm tra bằng khóa thử; bài tích hợp/web dùng payOS stub.'],
 ['Học tập và chứng chỉ trên trình duyệt','Học, tải lại/tiếp tục, nộp trắc nghiệm, hoàn thành, tạo dữ liệu chứng chỉ và tải/tra cứu PDF.','Chưa đánh giá toàn luồng. Service học tập dùng kho mô phỏng và chứng chỉ mock.'],
 ['Chất lượng AI thật và ngữ cảnh nhiều lượt','Chạy Gemini/OpenAI thật, kiểm tra bằng chứng, cách hiểu câu hỏi, đổi vai trò, timeout và gián đoạn thật.','Chưa đánh giá. Các ca hiện tại xác nhận policy, dữ liệu đọc, provider và parser bằng fixture.'],
 ['Upload multipart và phát học liệu','Gửi tệp đủ nội dung qua API bằng các vai trò, kiểm tra giới hạn, xem ảnh/phát video và quyền tải xuống.','Chưa đánh giá toàn luồng. Tệp header dùng để thử nhận dạng không phải học liệu đầy đủ.'],
 ['Hiệu năng, bảo mật tổng thể và nghiệm thu người dùng','Đo độ trễ/tỷ lệ lỗi khi có tải HTTP, kiểm tra đa tiến trình, nhiều trình duyệt/thiết bị và phản hồi người dùng.','Chưa đánh giá. 12 lời gọi reserve đồng thời và viewport giả lập không thay cho thử tải hoặc thử thiết bị thật.'],
 ],[1.30,2.25,2.50])
p('Một số tên ca trong mã nguồn mô tả phạm vi rộng hơn những assertion bên trong. Chẳng hạn ca chặn thanh toán giả lập có tên nhắc NODE_ENV=production nhưng phần chạy đã đọc chỉ đặt PAYMENT_SIMULATION_ENABLED=false và thử webhook sai chữ ký. Chương chỉ kết luận các điều kiện đã được so sánh, không ghi rằng mọi cấu hình production đều đã được thử.')
p('4.5.5 Tổng kết chương','h3')
p('Đợt thực hiện ghi nhận 191/191 ca Vitest đạt, bốn mốc HTTP/trình duyệt đạt và một mốc chưa đạt đầy đủ do bố cục danh sách ở 390 px. Kết quả có bằng chứng cho các quy tắc quyền, học tập, kiểm duyệt, tính tiền, hạn mức mã và truy xuất chatbot trong phạm vi đã chạy. Kiểm tra MongoDB còn xác nhận tranh chấp lượt cuối, lịch sử xóa mềm và thanh toán mô phỏng đến sau khi trả lượt.')
p('Kết quả được giới hạn theo dữ liệu và thành phần đã chạy. Cần tiếp tục kiểm thử với email, thanh toán và AI thật, toàn luồng học tập–chứng chỉ trên trình duyệt, tải hệ thống và người sử dụng. Bộ chứng cứ được lưu để đối chiếu khi chương trình thay đổi.')

# Replace only chapter 4 body; retain every prior chapter element and package relationship.
for e in list(body):body.remove(e)
for e in old[:start]+new+old[-1:]:body.append(e)
assert old[-1].tag==qn('w:sectPr')
def toc_line(s,name,level=2,kind='heading'):
 template=old[{'table':table_index,'figure':fig_index}.get(kind,{1:toc_index,2:toc_h2,3:toc_h3}[level])]
 e=deepcopy(template);clean(e)
 for child in list(e):
  if child.tag!=qn('w:pPr'):e.remove(child)
 h=OxmlElement('w:hyperlink');h.set(qn('w:anchor'),name);r=OxmlElement('w:r');t=OxmlElement('w:t');t.text=s;r.append(t);h.append(r);e.append(h)
 r=OxmlElement('w:r');r.append(OxmlElement('w:tab'));e.append(r)
 for typ,val in [('begin',None),('instr',' PAGEREF '+name+' \\h '),('separate',None),('text','1'),('end',None)]:
  r=OxmlElement('w:r')
  if typ=='instr':x=OxmlElement('w:instrText');x.text=val;x.set(qn('xml:space'),'preserve')
  elif typ=='text':x=OxmlElement('w:t');x.text=val
  else:x=OxmlElement('w:fldChar');x.set(qn('w:fldCharType'),typ)
  r.append(x);e.append(r)
 sample=next(r for r in template.iter(qn('w:r')) if list(r.iter(qn('w:t'))));rp=sample.find(qn('w:rPr'))
 if rp is not None:
  for r in e.iter(qn('w:r')):r.insert(0,deepcopy(rp))
 return e
def replace_front(indices,replacements):
 pos=body.index(old[indices[0]])
 for i in indices:body.remove(old[i])
 for n,e in enumerate(replacements):body.insert(pos+n,e)
toc_ids=[i for i,e in enumerate(old[:front]) if i>=toc_index and (text(e).startswith('CHƯƠNG 4 ') or re.match(r'^4\.\d',text(e)))]
replace_front(toc_ids,[toc_line(s,name,level) for s,name,level in heads])
table_ids=[i for i,e in enumerate(old[:front]) if text(e).startswith('Bảng 4.')]
replace_front(table_ids,[toc_line(s,name,kind='table') for s,name in tables])
pos=body.index(old[fig_index])+1
for n,(s,name) in enumerate(figures):body.insert(pos+n,toc_line(s,name,kind='figure'))
# Retired heading/caption bookmarks are no longer targeted by front matter.
starts={e.get(qn('w:id')) for e in body.iter(qn('w:bookmarkStart'))};ends={e.get(qn('w:id')) for e in body.iter(qn('w:bookmarkEnd'))}
for tag,valid in [('bookmarkStart',ends),('bookmarkEnd',starts)]:
 for e in list(body.iter(qn('w:'+tag))):
  if e.get(qn('w:id')) not in valid:e.getparent().remove(e)
for n,e in enumerate(body.iter('{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}docPr'),1):e.set('id',str(n))
doc.save(R/'LUANVAN_chuong4.docx')
(R/'chapter4-structure.json').write_text(json.dumps({'headings':[x[0] for x in heads],'tables':[x[0] for x in tables],'figures':[x[0] for x in figures],'detailed_cases':len(cases),'vitest_total':191,'browser_checkpoints':5,'source_sha256':hashlib.sha256((R/'target.docx').read_bytes()).hexdigest()},ensure_ascii=False,indent=2),encoding='utf8')
print('Built chapter 4:',len(heads),'headings,',len(tables),'tables,',len(figures),'figures,',len(cases),'detailed cases')
