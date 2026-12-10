from pathlib import Path
from copy import deepcopy
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.table import Table
from lxml import etree as E
from zipfile import ZipFile
import json,re,hashlib
from PIL import Image

R=Path(__file__).resolve().parent;D=R/'diagrams'
doc=Document(R/'target.docx');body=doc.element.body;old=list(body)
W=qn('w:p');T=qn('w:t')
def txt(e):return ''.join(t.text or '' for t in e.iter(T))
before=[E.tostring(e) for e in old]
new=[];heads=[];figs=[];tabs=[];bid=10000;fno=2
def clean(e):
    for tag in ['bookmarkStart','bookmarkEnd']:
        for x in list(e.iter(qn('w:'+tag))):x.getparent().remove(x)
    return e
def anchor(e,prefix):
    global bid
    name='NC3_'+prefix+'_'+str(bid);bid+=1
    a=OxmlElement('w:bookmarkStart');a.set(qn('w:id'),str(bid));a.set(qn('w:name'),name)
    b=OxmlElement('w:bookmarkEnd');b.set(qn('w:id'),str(bid))
    e.insert(1 if e.find(qn('w:pPr')) is not None else 0,a);e.append(b)
    return name
def para(text,kind='body'):
    text=text.replace('Bội số được đọc theo thứ tự tên lớp ở hai đầu quan hệ.','Bội số được đặt cạnh đầu quan hệ của lớp tương ứng.')
    sample={'body':883,'h2':880,'h3':882,'caption':886,'tablecap':899}[kind]
    p=deepcopy(old[sample]);clean(p)
    for x in list(p):
        if x.tag!=qn('w:pPr'):p.remove(x)
    r=OxmlElement('w:r');rp=old[sample].find(qn('w:r')+'/'+qn('w:rPr'))
    if rp is not None:r.append(deepcopy(rp))
    t=OxmlElement('w:t');t.text=text;r.append(t);p.append(r)
    new.append(p)
    if kind in ['h2','h3']:heads.append((text,anchor(p,'h'),2 if kind=='h2' else 3))
    return p
def addcopy(i):
    e=clean(deepcopy(old[i]));new.append(e);return e
def prose(i):
    text=txt(old[i])
    for a,b in [('mục 3.5.9','mục 3.4.9'),('mục 3.5','mục 3.4'),('Hình 3.8 minh họa','Hình dưới minh họa'),('Bảng 3.24','Bảng 3.26'),('Bảng 3.26 mô tả','Bảng 3.27 mô tả')]:text=text.replace(a,b)
    return para(text)
def cap(text,table=False):
    p=para(text,'tablecap' if table else 'caption');entry=(text,anchor(p,'t' if table else 'f'))
    (tabs if table else figs).append(entry);return p
def fig(stem,title):
    global fno
    p=doc.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next=True;p.paragraph_format.space_after=Pt(0)
    img=Image.open(D/(stem+'.png'));w,h=img.size
    width=min(6.05,7.75*w/h)
    p.add_run().add_picture(str(D/(stem+'.png')),width=Inches(width))
    p._p.getparent().remove(p._p);new.append(p._p)
    fno+=1;cap('Hình 3.'+str(fno)+' '+title)
def ui(image_i,caption_i,description_i=None):
    global fno
    if description_i:prose(description_i)
    # Images are retained in the same OPC package, so their relationships remain valid.
    image_i=next(i for i in range(caption_i-1,caption_i-6,-1) if list(old[i].iter(qn('w:drawing'))))
    p=addcopy(image_i)
    pp=p.find(qn('w:pPr'))
    if pp is None:pp=OxmlElement('w:pPr');p.insert(0,pp)
    keep=OxmlElement('w:keepNext');pp.append(keep)
    fno+=1;title=re.sub(r'^Hình 3\.\d+\s*','',txt(old[caption_i]));cap('Hình 3.'+str(fno)+' '+title)
def table(rows,widths):
    t=doc.add_table(rows=0,cols=len(widths));t.alignment=WD_TABLE_ALIGNMENT.CENTER;t.autofit=False
    for col,w in zip(t.columns,widths):col.width=Inches(w)
    for ri,row in enumerate(rows):
        cells=t.add_row().cells
        for c,w,value in zip(cells,widths,row):
            c.width=Inches(w);c.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.TOP
            p=c.paragraphs[0];p.paragraph_format.space_after=Pt(3);p.paragraph_format.space_before=Pt(3);p.paragraph_format.line_spacing=1.0
            r=p.add_run(value);r.font.name='Times New Roman';r.font.size=Pt(11);r.bold=ri==0
            if ri==0:
                shade=OxmlElement('w:shd');shade.set(qn('w:fill'),'EEEEEE');c._tc.get_or_add_tcPr().append(shade)
        trpr=t.rows[-1]._tr.get_or_add_trPr();trpr.append(OxmlElement('w:cantSplit'))
        if ri==0:trpr.append(OxmlElement('w:tblHeader'))
    pr=t._tbl.tblPr;borders=OxmlElement('w:tblBorders')
    for edge in ['top','left','bottom','right','insideH','insideV']:
        x=OxmlElement('w:'+edge);x.set(qn('w:val'),'single');x.set(qn('w:sz'),'4');x.set(qn('w:color'),'777777');borders.append(x)
    pr.append(borders);t._tbl.getparent().remove(t._tbl);new.append(t._tbl)
    return t._tbl
def data_table(e):
    rows=[]
    for row in Table(e,doc).rows:
        rows.append([c.text for c in row.cells])
    result=[['STT','Tên trường','Kiểu dữ liệu','Ghi chú','Mô tả']]
    for n,(field,typ,meaning) in enumerate(rows[1:],1):
        notes=[]
        if 'trống' in typ:notes.append('Có thể trống')
        if 'không trùng' in meaning or 'duy nhất' in meaning:
            notes.append(('Cặp duy nhất' if 'cặp' in meaning else 'Xem mô tả') if ',' in field else 'Duy nhất')
        if 'bắt buộc' in meaning:notes.append('Bắt buộc')
        if field in ['chapters','lessons','quizQuestions','replyToUser','reactions','reports','violationHistory','couponSnapshot','refs','listing']:notes.append('Nhúng')
        result.append([str(n),field,typ,'; '.join(notes) or '—',meaning])
    return table(result,[0.45,1.55,0.85,0.80,2.40])

para('3.3 Thiết kế lớp và cơ sở dữ liệu','h2')
para('Thiết kế được trình bày từ các lớp nghiệp vụ và quan hệ giữa chúng đến cấu trúc dữ liệu lưu trữ. Các sơ đồ được chia theo nhóm để đọc rõ tên lớp, thuộc tính tiêu biểu và bội số; những lớp xuất hiện lại ở nhiều hình biểu diễn cùng một lớp của hệ thống. Các bảng ở phần sau mô tả chi tiết trường dữ liệu theo mã nguồn hiện tại.')
para('3.3.1 Sơ đồ lớp và quan hệ giữa các nhóm dữ liệu','h3')
para('Đường liền biểu diễn association giữa các tài liệu độc lập; hình thoi đặc ở phía chứa biểu diễn composition của giá trị nhúng; đường nét đứt biểu diễn dependency hoặc liên kết tra cứu. Bội số được đọc theo thứ tự tên lớp ở hai đầu quan hệ. Những thuộc tính tham chiếu sử dụng ObjectId không tạo khóa ngoại hoặc thao tác xóa dây chuyền trong MongoDB. Các hình chỉ chọn thuộc tính chính; bảng mô tả bên dưới giữ tên trường của chương trình.')
fig('01_lop_tai_khoan_noi_dung','Sơ đồ lớp tài khoản và cấu trúc nội dung khóa học')
para('User dùng chung cho STUDENT, INSTRUCTOR, ACCOUNTANT và ADMIN; quyền được xác định bằng role thay vì tạo bốn lớp tài khoản kế thừa. RefreshToken tham chiếu User qua userId, còn Otp gắn với email và mục đích xác minh. Một giảng viên có thể phụ trách nhiều Course; categoryId của khóa có thể trống. Course chứa Chapter, Chapter chứa Lesson và Lesson chứa QuizQuestion dưới dạng tài liệu con.')
fig('02_lop_hoc_tap','Sơ đồ lớp đăng ký học, tiến độ và chứng chỉ')
para('Enrollment nối học viên với khóa học và là tài liệu độc lập. LessonProgress tham chiếu Enrollment cùng mã Lesson nằm trong khóa; QuizAttempt tham chiếu học viên và mã QuizQuestion. Các liên kết này không phải composition giữa những collection. Một cặp học viên–khóa có tối đa một Enrollment và một Certificate; một cặp đăng ký–bài có tối đa một LessonProgress. Quan hệ tổng thể Course–Certificate hoặc User–Certificate vẫn là một–nhiều.')
fig('03_lop_thanh_toan_khuyen_mai','Sơ đồ lớp đơn hàng, giao dịch và bản chụp chính sách')
fig('04b_lop_khuyen_mai','Sơ đồ lớp chương trình giảm giá, mã phát hành và lượt sử dụng')
para('Mỗi Order thuộc một học viên và một khóa, có thể có nhiều PaymentTransaction phục vụ ghi nhận, nhưng tối đa một CouponRedemption theo chỉ mục orderId duy nhất. CouponCode thuộc một CouponCampaign; mỗi lượt dùng tham chiếu chương trình, mã, người dùng và đơn. assignedUserId của mã là tùy chọn. Danh sách applicableCourseIds trống được hiểu là không giới hạn theo danh sách khóa, không phải chương trình không áp dụng cho khóa nào. Order lưu thêm campaignId, couponId và CouponSnapshot nhúng để giữ chính sách tại thời điểm mua. Xóa mềm chương trình hoặc mã không xóa lịch sử đơn và lượt dùng.')
fig('04_lop_cong_dong_chatbot','Sơ đồ lớp tương tác và kiểm duyệt nội dung')
para('LessonComment liên kết tác giả, khóa và bài; parentId tham chiếu một bình luận khác khi trả lời. Report trỏ đến LessonComment hoặc CourseReview theo targetType, không đồng thời bắt buộc cả hai. Notification thuộc người nhận; ViolationHistoryItem là giá trị nhúng trong User. Các liên kết khóa học, người xử lý và người bị phản ánh được lưu bằng mã như mô tả trong bảng chi tiết. Các cấu trúc nhỏ replyToUser, reactions và reports của nội dung được lưu nhúng, không tạo collection riêng.')
para('ChatContext là interface cho dữ liệu trong chat_contexts. Chủ thể và conversationId được ghép vào _id; tài khoản được phân biệt thêm theo vai trò, khách dùng chủ thể từ cookie có chữ ký. Vì vậy ChatContext không có khóa ngoại userId và không biểu diễn bằng composition User–ChatContext. ChatCourseRef và ChatListingContext là tên mô hình hóa cho các cấu trúc inline refs và listing, không phải collection hay class TypeScript độc lập. Ngữ cảnh chỉ lưu tham chiếu, có thời hạn 24 giờ và không thay thế việc kiểm tra quyền trong từng lượt hỏi.')
fig('04c_lop_ngu_canh_chatbot','Sơ đồ cấu trúc ngữ cảnh tham chiếu của chatbot')
prose(892);prose(893)

# Preserve every existing schema table and its factual descriptions, with the reference table layout.
for i in range(895,1036):
    if i in [1029,1030]:continue
    e=old[i];text=txt(e)
    if e.tag==qn('w:tbl'):data_table(e)
    elif re.match(r'^3\.3\.\d+ ',text):para(text,'h3')
    elif re.match(r'^Bảng 3\.\d+ ',text):cap(text,True)
    elif text.strip():prose(i)

para('3.4 Các luồng xử lý chính','h2')
para('Mục này trình bày các luồng tiêu biểu theo trình tự: mục đích và điều kiện, sơ đồ hoạt động, quy tắc xử lý và giao diện minh họa. Tên chủ thể được ghi trong từng hành động để phân biệt người dùng, máy chủ và dịch vụ ngoài. Những thao tác quản trị chỉ được thực hiện sau khi kiểm tra vai trò và quyền trên dữ liệu cụ thể.')
cap('Bảng 3.24 Các ký hiệu dùng trong sơ đồ hoạt động',True)
table([
 ['Ký hiệu','Tên thành phần','Ý nghĩa'],
 ['Tròn tô đen','Bắt đầu','Điểm bắt đầu của luồng được mô tả.'],
 ['Chữ nhật bo góc','Hành động','Công việc của chủ thể được ghi trong hình.'],
 ['Hình thoi','Quyết định','Rẽ nhánh theo điều kiện; nhãn trên mũi tên nêu kết quả.'],
 ['Đường có mũi tên','Luồng điều khiển','Thứ tự chuyển từ hành động hoặc quyết định sang bước kế.'],
 ['Tròn kép có tâm đen','Kết thúc','Kết thúc luồng trong phạm vi sơ đồ.'],
 ],[1.4,1.5,3.15])
para('Các ảnh giao diện được giữ từ bản dựng minh họa của dự án. Tài khoản, khóa học, học phí và số liệu trên ảnh là dữ liệu thử, không đại diện giao dịch hay kết quả học tập thực tế. Giao diện gồm khu vực công khai, tài khoản, phòng học và quản lý; dưới đây các màn hình được đặt cùng chức năng mà chúng phục vụ.')

para('3.4.1 Đăng ký tài khoản và xác minh email','h3')
para('Luồng bắt đầu khi khách nhập thông tin đăng ký và kết thúc khi email được xác minh hoặc yêu cầu bị từ chối. Tài khoản chưa xác minh ở trạng thái PENDING; OTP đăng ký phải được kiểm tra đúng mục đích, thời hạn, tình trạng sử dụng và giới hạn nhập sai.')
fig('05_dang_ky_otp','Luồng đăng ký tài khoản và xác minh OTP')
prose(1097);ui(1050,1051,1048)
para('Chức năng đặt lại mật khẩu dùng OTP với mục đích RESET_PASSWORD và kiểm tra riêng; mã đăng ký không được dùng thay cho mã đặt lại mật khẩu. Thời hạn, số lần thử và khoảng gửi lại được lấy từ cấu hình máy chủ.')

para('3.4.2 Đăng nhập, làm mới phiên và kiểm soát truy cập','h3')
para('Luồng đăng nhập xác minh thông tin tài khoản trước khi cấp phiên. Khi mã truy cập cần làm mới, trình duyệt sử dụng cookie HttpOnly; mọi yêu cầu nghiệp vụ vẫn đi qua kiểm tra quyền tại máy chủ.')
fig('06_dang_nhap_phien','Luồng đăng nhập và làm mới phiên')
prose(1098);prose(1099);ui(1046,1047,1044)

para('3.4.3 Tra cứu khóa học và đăng ký học miễn phí','h3')
para('Khách và học viên có thể tìm kiếm, lọc, xem thông tin khóa đã công bố. Quyền học chỉ được tạo khi người dùng đăng nhập đúng vai trò và đáp ứng điều kiện của loại khóa. Sơ đồ dưới mô tả nhánh khóa miễn phí; khóa Pro chuyển sang quy trình đơn hàng ở mục 3.4.5.')
fig('07_tra_cuu_dang_ky_mien_phi','Luồng tra cứu và đăng ký khóa miễn phí')
prose(1114);ui(1056,1057,1054);ui(1060,1061,1058)

para('3.4.4 Biên soạn, xét duyệt và công bố khóa học','h3')
para('Quản trị viên tạo khóa nền và phân công; giảng viên biên soạn trong phạm vi được giao. Chỉ khóa vượt qua kiểm tra nội dung và được phê duyệt mới được công bố cho người học.')
fig('08_bien_soan_xet_duyet','Luồng biên soạn và xét duyệt khóa học')
prose(1106);prose(1107);cap('Bảng 3.25 Chuyển trạng thái công bố khóa học',True);addcopy(1110);prose(1111)
ui(1074,1075,1072);ui(1078,1079,1076);prose(1080)

para('3.4.5 Mua khóa Pro và thanh toán có áp dụng mã','h3')
para('Học viên mua một khóa Pro đã được duyệt. Máy chủ quyết định giá, giữ lượt mã khi có mã và xác minh dữ liệu thanh toán; việc giao diện chuyển sang trang thành công chưa đủ để cấp quyền học.')
fig('09_thanh_toan_pro','Luồng thanh toán Pro, sử dụng mã và cấp quyền học')
for i in [1118,1119,1120,1121]:prose(i)
para('Sơ đồ gom các trường hợp chưa thanh toán đủ vào nhánh chờ xử lý hủy hoặc hết hạn. Webhook sai chữ ký hoặc không khớp thông tin không hoàn tất đơn; yêu cầu không hợp lệ bị từ chối hoặc bỏ qua theo nhánh kiểm tra. Bộ quét hết hạn chạy định kỳ mỗi phút. Nếu tiền hợp lệ đến sau khi lượt mã đã RELEASED, giao dịch được ghi nhận để đối soát và chưa tự cấp Enrollment.')
ui(1086,1087,1085)

para('3.4.6 Học tuần tự, làm trắc nghiệm và cấp chứng chỉ','h3')
para('Luồng học bắt đầu từ một Enrollment hợp lệ. Mỗi bài được mở theo thứ tự, kết hợp điều kiện nội dung và kết quả trắc nghiệm; chứng chỉ được cấp khi học viên hoàn thành toàn bộ bài của khóa.')
fig('10_hoc_tap_chung_chi','Luồng hoàn thành bài, cập nhật tiến độ và cấp chứng chỉ')
for i in [1124,1128,1129,1130,1131,1134,1135,1136]:prose(i)
para('Số giây xem được giao diện gửi và máy chủ kiểm tra giới hạn; điều kiện 60% không phải cơ chế chứng minh người dùng đã xem video một cách liên tục. Việc xem thử của giảng viên hoặc quản trị viên không tạo kết quả học và chứng chỉ cho học viên.')
prose(1064);prose(1065);ui(1068,1069,1066)

para('3.4.7 Hỏi đáp, đánh giá và xử lý báo cáo vi phạm','h3')
para('Người học tương tác trong khóa theo quyền truy cập. Nội dung bị phản ánh được tiếp nhận qua Report và xử lý theo hai tuyến giảng viên, quản trị viên; quyết định phải cập nhật đồng bộ tình trạng nội dung, báo cáo và lịch sử xử lý trong phạm vi nghiệp vụ.')
fig('11_bao_cao_kiem_duyet','Luồng tiếp nhận báo cáo và kiểm duyệt hai tuyến')
for i in [1139,1140,1141,1142]:prose(i)
para('Nhánh giảng viên chỉ áp dụng cho báo cáo thuộc khóa phụ trách và đủ điều kiện tuyến xử lý. Báo cáo về nội dung của chính giảng viên, nội dung đã chuyển cấp hoặc tác giả đã có ít nhất ba vi phạm trước đó được xử lý tại tuyến quản trị viên. Việc kiểm tra nhóm báo cáo cùng nội dung và cờ violationRecorded giúp tránh cộng lặp một vi phạm.')

para('3.4.8 Quản lý chương trình, phát hành và giữ lượt mã giảm giá','h3')
para('Chỉ ADMIN quản lý chương trình và mã phát hành. Chính sách, mã cụ thể và lượt sử dụng được tách thành ba collection để truy vết lịch sử và ràng buộc hạn mức khi tạo đơn đồng thời.')
fig('12_quan_ly_ma_giam_gia','Luồng phát hành, giữ, sử dụng và trả lượt mã')
for i in [1149,1150,1153,1154]:prose(i)
ui(1083,1084,1082)

para('3.4.9 Tra cứu bằng chatbot và kiểm chứng nguồn','h3')
para('Chatbot hỗ trợ tra cứu thông tin NextCode theo danh tính hiện tại. Luồng sử dụng mô hình là scope → retrieve → verify, sau đó máy chủ đọc lại dữ liệu trước khi trả lời. Sơ đồ cũng thể hiện nhánh chào hỏi cố định và các trường hợp từ chối.')
fig('13_chatbot','Luồng chatbot tra cứu theo quyền và kiểm chứng bằng chứng')
for i in [1156,1159,1160,1161,1162,1163]:prose(i)
ui(1090,1091,1089);prose(1092)

para('3.4.10 Tải học liệu và các API phối hợp','h3')
for i in [1145,1146,1147]:prose(i)
cap('Bảng 3.26 Một số API đại diện của hệ thống',True);addcopy(1102);prose(1103)

para('3.5 Cấu hình và chạy hệ thống','h2')
for i in range(1167,1182):
    text=txt(old[i]);e=old[i]
    if re.match(r'^3\.6\.\d+',text):para(text.replace('3.6.','3.5.',1),'h3')
    elif text.startswith('Bảng 3.26'):cap(text.replace('Bảng 3.26','Bảng 3.27',1),True)
    elif e.tag==qn('w:tbl'):addcopy(i)
    elif text.strip():prose(i)
para('3.6 Tổng kết chương','h2');prose(1184)

# Preserve everything before 3.3 and after chapter 3; front matter entries alone are rebuilt below.
for e in list(body):body.remove(e)
for e in old[:880]+new+old[1185:]:body.append(e)

def toc_line(text,name,template):
    p=deepcopy(old[template]);clean(p)
    for child in list(p):
        if child.tag!=qn('w:pPr'):p.remove(child)
    h=OxmlElement('w:hyperlink');h.set(qn('w:anchor'),name)
    run=OxmlElement('w:r');t=OxmlElement('w:t');t.text=text;run.append(t);h.append(run);p.append(h)
    r=OxmlElement('w:r');r.append(OxmlElement('w:tab'));p.append(r)
    for typ,content in [('begin',None),('instr',' PAGEREF '+name+' \\h '),('separate',None),('text','1'),('end',None)]:
        r=OxmlElement('w:r')
        if typ=='instr':x=OxmlElement('w:instrText');x.set(qn('xml:space'),'preserve');x.text=content
        elif typ=='text':x=OxmlElement('w:t');x.text=content
        else:x=OxmlElement('w:fldChar');x.set(qn('w:fldCharType'),typ)
        r.append(x);p.append(r)
    original_run=next(r for r in old[template].iter(qn('w:r')) if list(r.iter(qn('w:t'))))
    rp=original_run.find(qn('w:rPr'))
    if rp is not None:
        for r in p.iter(qn('w:r')):r.insert(0,deepcopy(rp))
    return p
def replace_range(first,last,items):
    pos=body.index(old[first])
    for i in range(first,last):body.remove(old[i])
    for n,e in enumerate(items):body.insert(pos+n,e)
replace_range(141,188,[toc_line(text,name,133 if level==2 else 134) for text,name,level in heads])
replace_range(249,274,[toc_line(text,name,249) for text,name in tabs])
replace_range(299,316,[toc_line(text,name,299) for text,name in figs])

# Remove orphaned bookmark endpoints from retired figures, while leaving existing valid anchors intact.
starts={x.get(qn('w:id')) for x in body.iter(qn('w:bookmarkStart'))}
ends={x.get(qn('w:id')) for x in body.iter(qn('w:bookmarkEnd'))}
for tag,valid in [('bookmarkStart',ends),('bookmarkEnd',starts)]:
    for e in list(body.iter(qn('w:'+tag))):
        if e.get(qn('w:id')) not in valid:e.getparent().remove(e)
for e in new:
    if e.tag==qn('w:tbl'):
        for r in e.iter(qn('w:r')):
            rp=r.find(qn('w:rPr'))
            if rp is None:rp=OxmlElement('w:rPr');r.insert(0,rp)
            rf=rp.find(qn('w:rFonts'))
            if rf is None:rf=OxmlElement('w:rFonts');rp.insert(0,rf)
            rf.attrib.clear()
            for name in ['ascii','hAnsi','eastAsia','cs']:rf.set(qn('w:'+name),'Times New Roman')
for n,e in enumerate(body.iter('{http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing}docPr'),1):e.set('id',str(n))
doc.save(R/'LUANVAN_chuong3.docx')

assert all(txt(old[i])==txt(list(doc.element.body)[list(doc.element.body).index(old[i])]) for i in range(843,880) if old[i].tag in [qn('w:p'),qn('w:tbl')])
chapter_text='\n'.join(txt(e) for e in new)
assert 'BuiltinCouponRule' not in chapter_text
assert len(figs)==25 and len(tabs)==26,(len(figs),len(tabs))
summary={'headings':[x[0] for x in heads],'figures':[x[0] for x in figs],'tables':[x[0] for x in tabs],
 'preserved_schema_tables':22,'new_class_figures':6,'new_activity_diagrams':9,'preserved_ui_figures':10,
 'source_drive_sha256':hashlib.sha256((R/'target.docx').read_bytes()).hexdigest()}
(R/'change-evidence.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8')
print('Saved revised report:',len(heads),'headings,',len(figs),'chapter figures after existing 3.1/3.2,',len(tabs),'chapter tables after existing 3.1')
