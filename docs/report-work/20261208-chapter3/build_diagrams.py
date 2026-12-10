from pathlib import Path
import json, subprocess, html, xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parent
OUT=ROOT/'diagrams'; OUT.mkdir(exist_ok=True)
PAGES=[]

def graph(name,title,nodes,edges,kind='flow',ranks=None):
    # One graph definition drives both the printed figure and editable draw.io page.
    lines=['digraph G {', 'graph [bgcolor="white", pad="0.12", ranksep="0.18", nodesep="0.24", splines=spline, outputorder=edgesfirst];',
           'node [fontname="Times New Roman", fontsize=13, color="black", penwidth=1.0, margin="0.10,0.07"];',
           'edge [fontname="Times New Roman", fontsize=11, arrowsize=0.65, color="black"];']
    if kind=='class':lines.append('graph [ranksep="0.55",nodesep="0.40"];')
    for key,(label,shape) in nodes.items():
        attrs={'label':label,'shape':{'action':'box','decision':'diamond','start':'circle','end':'doublecircle','class':'record','note':'note'}.get(shape,'box')}
        if shape=='action':attrs['style']='rounded'
        if shape in ('start','end'):attrs.update(label='',width='0.18' if shape=='start' else '0.23',height='0.18' if shape=='start' else '0.23',style='filled',fillcolor='black',fixedsize='true')
        if shape=='class':
            cname,fields=label[1:-1].split('|',1)
            content=html.escape(fields).replace(r'\l','<BR ALIGN="LEFT"/>')
            attrs['shape']='plain';attrs['fontsize']='12'
            attrs['label']='<TABLE BORDER="1" CELLBORDER="0" CELLSPACING="0" CELLPADDING="6"><TR><TD><B>'+cname+'</B></TD></TR><HR/><TR><TD ALIGN="LEFT">'+content+'</TD></TR></TABLE>'
        lines.append(key+' ['+', '.join(k+'='+('<'+v+'>' if k=='label' and shape=='class' else json.dumps(v,ensure_ascii=False)) for k,v in attrs.items())+'];')
    if ranks:
        for rank in ranks:lines.append('{rank=same; '+';'.join(rank)+';}')
    if kind=='class' and len(nodes)>6:
        keys=list(nodes)
        for i in range(0,len(keys),2):
            lines.append('{rank=same; '+';'.join(keys[i:i+2])+';}')
            if i+1<len(keys):lines.append(keys[i]+' -> '+keys[i+1]+' [style=invis,weight=100];')
            if i+2<len(keys):lines.append(keys[i]+' -> '+keys[i+2]+' [style=invis,weight=100,minlen=2];')
    for edge in edges:
        a,b,label,*extra=edge;typ=extra[0] if extra else ''
        opts={'label':label}
        if kind=='class':
            opts.update(fontsize='10',labeldistance='0.8',labelangle='30')
            if len(nodes)>6:opts['constraint']='false'
            import re
            m=re.match(r'^(\d(?:\.\.\*|\.\.\d+)?) (?:— |chứa )?(\d(?:\.\.\*|\.\.\d+)?)(.*)$',label)
            if m:opts.update(label=m.group(3).strip(),taillabel=m.group(1),headlabel=m.group(2))
        if typ=='composition':opts.update(dir='both',arrowtail='diamond',arrowhead='none')
        elif typ=='association':opts.update(arrowhead='none')
        elif typ=='dependency':opts.update(style='dashed',arrowhead='open')
        lines.append(f'{a} -> {b} ['+', '.join(k+'='+json.dumps(v,ensure_ascii=False) for k,v in opts.items())+'];')
    lines.append('}')
    dot='\n'.join(lines).encode('utf8');(OUT/(name+'.dot')).write_bytes(dot)
    for fmt in ['png','svg','json']:
        result=subprocess.run(['dot','-T'+fmt,'-Gdpi=220'],input=dot,capture_output=True,check=True)
        (OUT/(name+'.'+fmt)).write_bytes(result.stdout)
    layout=json.loads((OUT/(name+'.json')).read_text(encoding='utf8'))
    PAGES.append((name,title,nodes,edges,layout))

def F(name,title,rows,edges):
    if name=='08_bien_soan_xet_duyet':
        rows=[(k,s,'Kết quả xét duyệt\nvà kiểm tra readiness?' if k=='g' else t) for k,s,t in rows]
        edges=[(a,b,'Từ chối' if a=='g' and b=='h' else 'Duyệt, đủ điều kiện' if a=='g' and b=='i' else label) for a,b,label in edges]
        edges.append(('g','f','Chưa đủ điều kiện: giữ PENDING'))
    graph(name,title,{k:(t,s) for k,s,t in rows},edges)

def C(name,title,items,edges):
    if name=='02_lop_hoc_tap':
        items={k:items[k] for k in ['User','Course','Enrollment','Certificate','LessonProgress','Lesson','QuizAttempt','QuizQuestion']}
        items['User']=['role: Role']
    if name=='03_lop_thanh_toan_khuyen_mai':
        items={k:v for k,v in items.items() if k in ['User','Course','Order','PaymentTransaction','CouponSnapshot']}
        items['User']=['_id: ObjectId'];items['Course']=['_id: ObjectId']
        items['Order']=['studentId, courseId','finalAmount: number','status: OrderStatus']
        edges=[e for e in edges if e[0] in items and e[1] in items]
    if name=='04_lop_cong_dong_chatbot':
        items={k:v for k,v in items.items() if not k.startswith('Chat')}
        edges=[e for e in edges if e[0] in items and e[1] in items]
        items['User']=['violationHistory: object[]']
        items['Report']=['targetType: ReportTargetType','targetId: ObjectId']
        items['LessonComment']=['authorId: ObjectId','parentId: ObjectId?']
        edges=[(a,b,'1 — 0..*' if a=='User' and typ=='association' else label,typ) for a,b,label,typ in edges]
    nodes={k:('{'+k+'|'+r'\l'.join(fields)+r'\l'+'}','class') for k,fields in items.items()}
    graph(name,title,nodes,edges,'class')

C('01_lop_tai_khoan_noi_dung','Lớp tài khoản và nội dung',{
 'User':['email: string','role: Role','status: UserStatus'],
 'Otp':['email: string','purpose: OtpPurpose','expiresAt: Date'],
 'RefreshToken':['userId: ObjectId','tokenHash: string','isRevoked: boolean'],
 'Category':['name: string'],
 'Course':['instructorId: ObjectId','categoryId: ObjectId?','status: CourseStatus','chapters: Chapter[]'],
 'Chapter':['title: string','order: number','lessons: Lesson[]'],
 'Lesson':['videoUrl: string','duration: number','quizQuestions: QuizQuestion[]'],
 'QuizQuestion':['content: string','options: string[]','correctOption: number'],
},[
 ('User','RefreshToken','1 — 0..*','association'),('User','Otp','email (liên kết logic)','dependency'),
 ('User','Course','1 — 0..* phụ trách','association'),('Category','Course','0..1 — 0..*','association'),
 ('Course','Chapter','1 chứa 0..*','composition'),('Chapter','Lesson','1 chứa 0..*','composition'),('Lesson','QuizQuestion','1 chứa 0..*','composition')])
C('02_lop_hoc_tap','Lớp học tập và chứng chỉ',{
 'User':['role: STUDENT'], 'Course':['chapters: Chapter[]'],
 'Enrollment':['studentId, courseId: ObjectId','status: EnrollmentStatus','progressPercent: number'],
 'LessonProgress':['enrollmentId: ObjectId','lessonId: ObjectId','status: LessonStatus','quizPassed: boolean'],
 'Lesson':['[nhúng trong Course]','_id: ObjectId'],
 'QuizQuestion':['[nhúng trong Lesson]','_id: ObjectId'],
 'QuizAttempt':['studentId, questionId: ObjectId','selectedOption: number','isCorrect: boolean'],
 'Certificate':['studentId, courseId: ObjectId','certificateCode: string','status: CertificateStatus'],
},[
 ('User','Enrollment','1 — 0..*','association'),('Course','Enrollment','1 — 0..*','association'),
 ('Enrollment','LessonProgress','1 — 0..*','association'),('Lesson','LessonProgress','1 — 0..* (mã bài)','association'),
 ('User','QuizAttempt','1 — 0..*','association'),('QuizQuestion','QuizAttempt','1 — 0..* (mã câu)','association'),
 ('User','Certificate','1 — 0..*','association'),('Course','Certificate','1 — 0..*','association')])
C('03_lop_thanh_toan_khuyen_mai','Lớp thanh toán và khuyến mãi',{
 'User':['[học viên / người được chỉ định]'], 'Course':['[khóa mua / phạm vi áp dụng]'],
 'Order':['studentId, courseId: ObjectId','campaignId, couponId: ObjectId?','couponSnapshot: CouponSnapshot?','paymentReviewReason: string?'],
 'PaymentTransaction':['orderId: ObjectId','reference: string (unique)','amount: number'],
 'CouponCampaign':['discountType, discountValue','perUserLimit: number','applicableCourseIds: ObjectId[]','policyLocked: boolean'],
 'CouponCode':['campaignId: ObjectId','assignedUserId: ObjectId?','usageLimit: number','code: string (unique)'],
 'CouponRedemption':['campaignId, couponId: ObjectId','userId, orderId: ObjectId','couponSlot, userSlot: number','status: RESERVED / USED / RELEASED'],
 'CouponSnapshot':['campaignName, code: string','discountType, discountValue','[giá trị nhúng trong Order]'],
},[
 ('User','Order','1 — 0..*','association'),('Course','Order','1 — 0..*','association'),
 ('Order','PaymentTransaction','1 — 0..*','association'),('Order','CouponSnapshot','1 chứa 0..1','composition'),
 ('CouponCampaign','CouponCode','1 — 0..*','association'),('CouponCode','CouponRedemption','1 — 0..*','association'),
 ('CouponCampaign','CouponRedemption','1 — 0..*','association'),('User','CouponRedemption','1 — 0..*','association'),
 ('Order','CouponRedemption','1 — 0..1','association'),('CouponCode','User','0..* — 0..1 chỉ định','association'),
 ('CouponCampaign','Course','0..* — 0..* áp dụng','association')])
C('04_lop_cong_dong_chatbot','Lớp cộng đồng và ngữ cảnh chatbot',{
 'User':['violationHistory: ViolationHistoryItem[]'],
 'LessonComment':['authorId, courseId, lessonId','parentId: ObjectId?','reactions, reports: object[]'],
 'CourseReview':['studentId, courseId: ObjectId','rating: number','violationRecorded: boolean'],
 'Report':['targetType: QUESTION / ANSWER / REVIEW','targetId: ObjectId','reporterId, targetAuthorId: ObjectId'],
 'Notification':['recipientId: ObjectId','type: NotificationType'],
 'ViolationHistoryItem':['reportId, commentId, courseId','resolvedBy, resolvedAt'],
 'ChatContext':['(interface / chat_contexts)','_id: ownerKey:conversationId','expiresAt: Date (TTL 24 giờ)'],
 'ChatCourseRef':['id, title: string','instructorName?: string'],
 'ChatListingContext':['kind, query, seenIds','courseType?, courseIds?, instructorName?'],
},[
 ('User','LessonComment','1 tác giả 0..*','association'),('User','CourseReview','1 — 0..*','association'),
 ('User','Report','1 người gửi 0..*','association'),('User','Notification','1 nhận 0..*','association'),
 ('User','ViolationHistoryItem','1 chứa 0..*','composition'),
 ('Report','LessonComment','0..* — 0..1 theo targetType','association'),('Report','CourseReview','0..* — 0..1 theo targetType','association'),
 ('ChatContext','ChatCourseRef','1 chứa 0..* refs','composition'),('ChatContext','ChatListingContext','1 chứa 0..1 listing','composition')])

C('04b_lop_khuyen_mai','Lớp chương trình, mã và lượt sử dụng',{
 'CouponCampaign':['perUserLimit: number','policyLocked: boolean'],
 'User':['_id: ObjectId'],
 'Order':['campaignId, couponId','couponSnapshot: object?'],
 'CouponCode':['campaignId: ObjectId','assignedUserId: ObjectId?','usageLimit: number'],
 'CouponRedemption':['campaignId, couponId','userId, orderId','couponSlot, userSlot','status: RedemptionStatus'],
},[
 ('CouponCampaign','CouponCode','1 — 0..*','association'),
 ('CouponCampaign','CouponRedemption','1 — 0..*','association'),
 ('CouponCode','CouponRedemption','1 — 0..*','association'),
 ('Order','CouponRedemption','1 — 0..1','association'),
 ('User','CouponRedemption','1 — 0..*','association'),
 ('User','CouponCode','0..1 — 0..* chỉ định','association'),
])
C('04c_lop_ngu_canh_chatbot','Lớp ngữ cảnh tham chiếu chatbot',{
 'ChatContext':['(interface / chat_contexts)','_id: string','kind, query: string','expiresAt: Date (TTL 24 giờ)'],
 'ChatCourseRef':['id, title: string','instructorName?: string'],
 'ChatListingContext':['kind, query, seenIds','courseType?, courseIds?','instructorName?'],
},[
 ('ChatContext','ChatCourseRef','1 chứa 0..* refs','composition'),
 ('ChatContext','ChatListingContext','1 chứa 0..1 listing','composition'),
])

F('05_dang_ky_otp','Đăng ký và xác minh OTP',[
 ('s','start',''),('a','action','Người dùng\nNhập thông tin đăng ký'),('b','action','Máy chủ\nChuẩn hóa email, kiểm tra dữ liệu'),
 ('c','decision','Được phép\nđăng ký?'),('x','action','Giao diện\nHiển thị lỗi / yêu cầu đăng nhập'),
 ('d','action','Máy chủ\nBăm mật khẩu, lưu tài khoản PENDING'),('e','action','Máy chủ + SMTP\nLưu bản băm OTP, gửi email'),
 ('f','action','Người dùng\nNhập OTP đăng ký'),('g','decision','OTP đúng, còn hạn\nvà chưa dùng?'),
 ('h','action','Máy chủ\nGhi nhận sai; giới hạn số lần / gửi lại'),('i','action','Máy chủ\nĐánh dấu OTP đã dùng; tài khoản ACTIVE'),('j','action','Giao diện\nThông báo xác minh thành công'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','x','Không'),('x','z',''),('c','d','Có'),('d','e',''),('e','f',''),('f','g',''),('g','h','Không'),('h','f','Thử lại khi được phép'),('g','i','Có'),('i','j',''),('j','z','')])
F('06_dang_nhap_phien','Đăng nhập và làm mới phiên',[
 ('s','start',''),('a','action','Người dùng\nGửi email và mật khẩu'),('b','decision','Tài khoản được phép\nvà mật khẩu đúng?'),
 ('x','action','Máy chủ\nTừ chối đăng nhập'),('c','action','Máy chủ\nCấp JWT; lưu bản băm refresh token'),
 ('d','action','Trình duyệt\nGiữ JWT trong bộ nhớ; cookie HttpOnly'),('e','action','Giao diện\nGọi API nghiệp vụ'),('f','decision','JWT cần làm mới?'),
 ('g','action','Giao diện\nGửi một yêu cầu /auth/refresh'),('h','decision','Refresh token\nhợp lệ, chưa thu hồi?'),
 ('i','action','Máy chủ\nThu hồi mã cũ, cấp cặp mã mới'),('j','action','Máy chủ / giao diện\nTừ chối; tái dùng mã: thu hồi phiên tài khoản'),
 ('k','action','Máy chủ\nKiểm tra vai trò và quyền dữ liệu'),('z','end','')],
 [('s','a',''),('a','b',''),('b','x','Không'),('x','z',''),('b','c','Có'),('c','d',''),('d','e',''),('e','f',''),('f','g','Có'),('g','h',''),('h','i','Có'),('i','k','Thử lại API một lần'),('h','j','Không'),('j','z',''),('f','k','Không'),('k','z','')])
F('07_tra_cuu_dang_ky_mien_phi','Tra cứu và đăng ký khóa miễn phí',[
 ('s','start',''),('a','action','Khách / học viên\nTìm kiếm, lọc và mở chi tiết khóa'),('b','action','Máy chủ\nTrả khóa công khai APPROVED'),
 ('c','action','Người dùng\nChọn đăng ký khóa miễn phí'),('d','decision','Đã đăng nhập\nvà là học viên?'),('x','action','Giao diện\nYêu cầu đăng nhập đúng vai trò'),
 ('e','decision','Khóa FREE, đã duyệt\nvà được đăng ký?'),('y','action','Máy chủ\nTừ chối hoặc trả bản đăng ký đã có'),
 ('f','action','Máy chủ\nTạo Enrollment; chuẩn bị tiến độ bài'),('g','action','Giao diện\nMở phòng học, tiếp tục bài được phép'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','d',''),('d','x','Không'),('x','z',''),('d','e','Có'),('e','y','Không / đã có'),('y','z',''),('e','f','Có, chưa có'),('f','g',''),('g','z','')])
F('08_bien_soan_xet_duyet','Biên soạn và xét duyệt khóa học',[
 ('s','start',''),('a','action','Quản trị viên\nTạo khóa nền, giá; phân công giảng viên'),('b','action','Giảng viên phụ trách\nBiên soạn chương, bài, học liệu, trắc nghiệm'),
 ('c','action','Giảng viên / quản trị viên\nGửi khóa DRAFT để xét duyệt'),('d','decision','Quyền, trạng thái\nvà readiness đạt?'),
 ('x','action','Máy chủ\nThông báo thiếu sót cần sửa'),('e','action','Máy chủ\nChuyển DRAFT → PENDING'),('f','action','Quản trị viên\nXem nội dung và quyết định'),
 ('g','decision','Phê duyệt và\nreadiness còn đạt?'),('h','action','Quản trị viên / máy chủ\nTừ chối kèm lý do → DRAFT'),
 ('i','action','Máy chủ\nChuyển PENDING → APPROVED'),('j','action','Khách / học viên\nTra cứu và đăng ký khóa được công bố'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','d',''),('d','x','Không'),('x','b',''),('d','e','Có'),('e','f',''),('f','g',''),('g','h','Không'),('h','b',''),('g','i','Có'),('i','j',''),('j','z','')])
F('09_thanh_toan_pro','Thanh toán Pro và xử lý lượt mã',[
 ('s','start',''),('a','action','Học viên\nChọn khóa Pro, nhập mã nếu có'),('b','action','Máy chủ\nTính giá; xem trước không giữ lượt'),
 ('c','action','Học viên\nXác nhận tạo đơn'),('d','decision','Điều kiện mua, giá\nvà giữ lượt mã đạt?'),('x','action','Máy chủ\nTừ chối / đóng đơn; trả lượt nếu cần'),
 ('e','action','Máy chủ + payOS\nLưu đơn PENDING, snapshot; tạo QR'),('f','decision','Tạo liên kết\nthành công?'),
 ('g','action','Học viên / ngân hàng\nThanh toán theo QR'),('h','decision','Webhook / đồng bộ\nđã xác minh, khớp tiền?'),
 ('i','action','Máy chủ\nGhi nhận giao dịch theo reference duy nhất'),('j','decision','Không dùng mã hoặc\nconsume lượt mã thành công?'),
 ('k','action','Máy chủ\nGhi paymentReviewReason; chưa cấp quyền'),('l','action','Máy chủ\nĐơn COMPLETED; cấp Enrollment'),
 ('m','action','Máy chủ\nHủy / hết hạn: đóng đơn, RELEASED'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','d',''),('d','x','Không'),('x','z',''),('d','e','Có'),('e','f',''),('f','x','Không'),('f','g','Có'),('g','h',''),('h','i','Có'),('h','m','Hủy / hết hạn, chưa trả đủ'),('m','z',''),('i','j',''),('j','k','Không / lượt đã trả'),('k','z',''),('j','l','Có'),('l','z','')])
F('10_hoc_tap_chung_chi','Học tuần tự, trắc nghiệm và cấp chứng chỉ',[
 ('s','start',''),('a','action','Học viên\nMở bài trong phòng học'),('b','decision','Đã đăng ký\nvà bài được mở?'),('x','action','Máy chủ\nTừ chối bài bị khóa / ngoài quyền'),
 ('c','action','Học viên\nXem video hoặc xác nhận đọc bài'),('d','decision','Đạt 60% video\nhoặc điều kiện bài đọc?'),('e','decision','Bài có trắc nghiệm?'),
 ('f','action','Học viên / máy chủ\nNộp đủ đáp án; chấm, lưu QuizAttempt'),('g','decision','1 câu: đúng 100%\n≥ 2 câu: đúng ≥ 70%?'),
 ('h','action','Máy chủ\nCOMPLETED bài; mở bài kế; tính tiến độ'),('i','decision','Hoàn thành mọi bài\nvà tổng bài > 0?'),
 ('j','action','Máy chủ\nEnrollment COMPLETED; cấp chứng chỉ nếu chưa có'),('k','action','Giao diện\nXem / tải PDF; tra cứu mã công khai'),('z','end','')],
 [('s','a',''),('a','b',''),('b','x','Không'),('x','z',''),('b','c','Có'),('c','d',''),('d','c','Chưa'),('d','e','Có'),('e','h','Không'),('e','f','Có'),('f','g',''),('g','f','Chưa đạt'),('g','h','Đạt'),('h','i',''),('i','a','Chưa'),('i','j','Có'),('j','k',''),('k','z','')])
F('11_bao_cao_kiem_duyet','Báo cáo nội dung và kiểm duyệt hai tuyến',[
 ('s','start',''),('a','action','Người dùng\nBáo cáo bình luận / đánh giá'),('b','action','Máy chủ\nKiểm tra quyền; lưu Report PENDING'),
 ('c','decision','Thuộc tuyến\ngiảng viên phụ trách?'),('d','action','Giảng viên\nXem báo cáo trong khóa được giao'),
 ('e','decision','Quyết định\ncủa giảng viên?'),('f','action','Máy chủ\nBác bỏ hoặc xóa / ẩn và nhắc nhở'),('g','action','Máy chủ\nChuyển ESCALATED đến quản trị viên'),
 ('h','action','Quản trị viên\nXem xét nội dung, lịch sử và mức độ'),('i','decision','Xác nhận vi phạm?'),('j','action','Máy chủ\nBác bỏ báo cáo'),
 ('k','action','Máy chủ\nÁp dụng chế tài; tránh cộng lặp vi phạm'),('l','action','Máy chủ\nCập nhật nhóm báo cáo, lịch sử, thông báo'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','d','Có'),('c','h','Không'),('d','e',''),('e','f','Bác bỏ / nhắc nhở'),('e','g','Chuyển cấp'),('g','h',''),('h','i',''),('i','j','Không'),('i','k','Có'),('f','l',''),('j','l',''),('k','l',''),('l','z','')])
F('12_quan_ly_ma_giam_gia','Chính sách, phát hành và vòng đời mã',[
 ('s','start',''),('a','action','Quản trị viên\nTạo chính sách, thời gian, perUserLimit'),('b','action','Máy chủ\nKiểm tra và lưu CouponCampaign'),
 ('c','action','Quản trị viên\nPhát hành mã và usageLimit từng mã'),('d','action','Máy chủ\nKhóa chính sách; lưu CouponCode'),
 ('e','action','Học viên / máy chủ\nXem trước mã theo quyền và hạn mức'),('f','decision','Tạo đơn và chèn\nslot đồng thời thành công?'),
 ('x','action','Máy chủ\nTừ chối khi không còn slot phù hợp'),('g','action','Máy chủ\nCouponRedemption RESERVED, active = true'),
 ('h','decision','Kết quả đơn hàng?'),('i','action','Máy chủ\nUSED; tiếp tục chiếm slot'),('j','action','Máy chủ\nRELEASED; active = false, giữ lịch sử'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','d',''),('d','e',''),('e','f',''),('f','x','Không'),('x','z',''),('f','g','Có'),('g','h',''),('h','i','Thanh toán đủ điều kiện'),('h','j','Hủy / hết hạn / lỗi tạo thanh toán'),('i','z',''),('j','z','')])
F('13_chatbot','Chatbot tra cứu và kiểm chứng bằng chứng',[
 ('s','start',''),('a','action','Người dùng\nGửi prompt và conversationId'),('b','action','ChatIdentityGuard / ChatReadService\nXác minh danh tính, trạng thái, vai trò hiện tại'),
 ('c','decision','Danh tính hợp lệ?'),('x','action','Máy chủ\nTừ chối; Bearer sai không thành khách'),('d','decision','Câu chào / giới thiệu\nxử lý trực tiếp?'),
 ('q','action','Máy chủ\nTrả nội dung cố định'),('e','action','LangGraph: scope\nKiểm tra phạm vi và yêu cầu chỉ đọc'),('f','decision','Trong phạm vi\nvà được phép?'),
 ('y','action','Máy chủ\nTừ chối / thông báo không có nguồn phù hợp'),('g','action','LangGraph: retrieve\nlookup_nextcode; kiểm tra quyền trước khi đọc'),
 ('h','action','LangGraph: verify\nChọn mã bằng chứng từ kết quả truy xuất'),('i','action','Máy chủ\nĐọc lại dữ liệu, quyền và bằng chứng'),('j','decision','Bằng chứng\ncòn hợp lệ?'),
 ('k','action','Máy chủ\nformatAnswer; SSE kèm nguồn và thẻ liên kết'),('l','action','ChatContextService\nLưu tham chiếu ngữ cảnh TTL 24 giờ'),('z','end','')],
 [('s','a',''),('a','b',''),('b','c',''),('c','x','Không'),('x','z',''),('c','d','Có'),('d','q','Có'),('q','z',''),('d','e','Không'),('e','f',''),('f','y','Không'),('f','g','Có'),('g','h',''),('h','i',''),('i','j',''),('j','y','Không'),('y','z',''),('j','k','Có'),('k','l',''),('l','z','')])

def drawio(pages,path):
    mx=ET.Element('mxfile',host='app.diagrams.net',agent='NextCode thesis',version='26.0.0',type='device')
    for name,title,nodes,edges,layout in pages:
        dia=ET.SubElement(mx,'diagram',id=name,name=title)
        model=ET.SubElement(dia,'mxGraphModel',dx='1200',dy='1000',grid='1',gridSize='10',page='0',pageScale='1',pageWidth='827',pageHeight='1169',math='0',shadow='0')
        root=ET.SubElement(model,'root');ET.SubElement(root,'mxCell',id='0');ET.SubElement(root,'mxCell',id='1',parent='0')
        objs={o['name']:o for o in layout.get('objects',[]) if 'pos' in o}
        _,_,gw,gh=map(float,layout['bb'].split(','));scale=1.2
        for key,(label,shape) in nodes.items():
            o=objs[key];px,py=map(float,o['pos'].split(','));w=float(o['width'])*72*scale;h=float(o['height'])*72*scale
            style='whiteSpace=wrap;html=1;fontFamily=Times New Roman;fontSize=15;strokeColor=#000000;fillColor=#ffffff;'
            value=html.escape(label).replace('\n','<br>')
            if shape=='class':
                title_,fields=label[1:-1].split('|',1)
                value='<b>'+html.escape(title_)+'</b><hr>'+html.escape(fields).replace(r'\l','<br>')
                style+='align=left;verticalAlign=top;spacing=7;'
            elif shape=='decision':style+='rhombus;'
            elif shape in ('start','end'):style+='ellipse;fillColor=#000000;'+('shape=doubleEllipse;' if shape=='end' else '')
            else:style+='rounded=1;arcSize=15;'
            cell=ET.SubElement(root,'mxCell',id=key,value=value,style=style,vertex='1',parent='1')
            ET.SubElement(cell,'mxGeometry',x=str(round((px-float(o['width'])*36)*scale+30,2)),y=str(round((gh-py-float(o['height'])*36)*scale+30,2)),width=str(round(w,2)),height=str(round(h,2)),**{'as':'geometry'})
        for n,(a,b,label,*extra) in enumerate(edges):
            typ=extra[0] if extra else '';style='edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;fontFamily=Times New Roman;fontSize=13;strokeColor=#000000;endArrow=block;endFill=1;'
            if typ=='association':style+='endArrow=none;'
            elif typ=='composition':style+='endArrow=none;startArrow=diamond;startFill=1;'
            elif typ=='dependency':style+='dashed=1;endArrow=open;endFill=0;'
            import re
            cards=re.match(r'^(\d(?:\.\.\*|\.\.\d+)?) (?:— |chứa )?(\d(?:\.\.\*|\.\.\d+)?)(.*)$',label) if typ in ['association','composition'] else None
            cell=ET.SubElement(root,'mxCell',id='edge'+str(n),value=cards.group(3).strip() if cards else label,style=style,edge='1',parent='1',source=a,target=b)
            ET.SubElement(cell,'mxGeometry',relative='1',**{'as':'geometry'})
            if cards:
                for j,x in [(1,'-0.8'),(2,'0.8')]:
                    lab=ET.SubElement(root,'mxCell',id='card'+str(n)+'_'+str(j),value=cards.group(j),style='edgeLabel;html=1;align=center;verticalAlign=middle;fontFamily=Times New Roman;fontSize=13;labelBackgroundColor=#ffffff;',vertex='1',connectable='0',parent='edge'+str(n))
                    geo=ET.SubElement(lab,'mxGeometry',x=x,y='-12',relative='1',**{'as':'geometry'})
                    ET.SubElement(geo,'mxPoint',x='0',y='0',**{'as':'offset'})
    ET.ElementTree(mx).write(path,encoding='utf-8',xml_declaration=True)

drawio(PAGES[:6],OUT/'NextCode_So_do_lop.drawio')
drawio(PAGES[6:],OUT/'NextCode_Cac_luong_xu_ly.drawio')
(OUT/'manifest.json').write_text(json.dumps([{'name':p[0],'title':p[1],'nodes':len(p[2]),'edges':len(p[3])} for p in PAGES],ensure_ascii=False,indent=2),encoding='utf8')
print('Generated',len(PAGES),'figures and two editable draw.io files')
