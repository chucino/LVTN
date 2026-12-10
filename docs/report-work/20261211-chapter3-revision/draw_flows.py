from pathlib import Path
import importlib.util,sys,copy,heapq,math,json
P=Path(__file__).parent;O=P/'diagrams';O.mkdir(exist_ok=True)
f=P.parents[1]/'diagrams/activity/generate_activity_diagrams.py'
spec=importlib.util.spec_from_file_location('report_flowbase',f);m=importlib.util.module_from_spec(spec);sys.modules[spec.name]=m;spec.loader.exec_module(m)
N=m.Node;E=m.Edge;D=m.DiagramSpec
def a(i,l,y,*s):return N(i,l,y,'action',list(s))
def d(i,l,y,*s):return N(i,l,y,'decision',list(s))
def e(i,j,label='',sa='bottom',da='top'):return E(i,j,sa,da,label)
def make(name,lanes,h,nodes,edges,w=280):return D(name,'',lanes,w,h,nodes,edges)
flows=[]
flows.append(make('01_dang_ky_otp',['Người đăng ký','Giao diện','Máy chủ và email'],990,[
 N('s',0,26,'start'),a('input',0,90,'Nhập thông tin đăng ký'),a('send',1,90,'Gửi yêu cầu tạo tài khoản'),a('check',2,90,'Kiểm tra dữ liệu, email','và trạng thái tài khoản'),d('allowed',2,180,'Được phép đăng ký?'),a('error',1,180,'Hiển thị lý do từ chối'),a('save',2,270,'Bảo vệ mật khẩu; lưu','tài khoản chờ xác minh'),a('mail',2,350,'Tạo mã xác minh, lưu mã','đã bảo vệ và gửi email'),a('otp',0,430,'Nhập mã nhận qua email','hoặc chọn gửi lại mã'),d('resend',1,520,'Yêu cầu gửi lại mã?'),d('cooldown',2,520,'Đủ thời gian chờ?'),a('newotp',2,610,'Thay mã cũ bằng mã mới','và gửi lại email'),a('wait',1,610,'Thông báo cần chờ','trước khi gửi lại'),a('verifyrequest',1,700,'Gửi mã cần xác minh'),d('valid',2,700,'Mã đúng, còn hạn, chưa dùng','và chưa quá số lần thử?'),a('badotp',1,790,'Thông báo mã không hợp lệ;','cho phép thử lại theo giới hạn'),a('activate',2,870,'Đánh dấu mã đã dùng; kích hoạt','tài khoản và cấp phiên'),a('success',1,870,'Hiển thị xác minh thành công','và chuyển vào hệ thống'),N('end',1,950,'end')
],[e('s','input'),e('input','send',sa='right',da='left'),e('send','check',sa='right',da='left'),e('check','allowed'),e('allowed','error','[Không]','left','right'),e('error','end','', 'left','left'),e('allowed','save','[Có]'),e('save','mail'),e('mail','otp','', 'left','top'),e('otp','resend','', 'right','left'),e('resend','cooldown','[Có]','right','left'),e('cooldown','newotp','[Có]'),e('cooldown','wait','[Chưa đủ]','left','right'),e('newotp','otp','', 'right','left'),e('wait','otp','', 'left','left'),e('resend','verifyrequest','[Không]'),e('verifyrequest','valid','', 'right','left'),e('valid','badotp','[Không]','left','right'),e('badotp','end','', 'left','left'),e('valid','activate','[Có]'),e('activate','success','', 'left','right'),e('success','end')]))
flows.append(make('02_dang_nhap_phien',['Người dùng','Giao diện và trình duyệt','Máy chủ'],1090,[
 N('s',0,26,'start'),a('input',0,90,'Nhập email và mật khẩu'),a('verify',2,90,'Kiểm tra mật khẩu và','trạng thái hoạt động'),d('valid',2,180,'Đăng nhập hợp lệ?'),a('err',1,180,'Hiển thị lỗi đăng nhập'),a('issue',2,270,'Cấp mã truy cập và mã','làm mới; gửi cookie bảo vệ'),a('keep',1,270,'Giữ mã truy cập trong bộ nhớ;','trình duyệt tiếp nhận cookie'),a('request',1,370,'Gửi yêu cầu nghiệp vụ','kèm mã truy cập'),a('authorize',2,370,'Kiểm tra xác thực, vai trò','và quyền trên dữ liệu'),a('response',2,460,'Trả kết quả hoặc lỗi'),d('need',1,460,'Lỗi chưa xác thực và','chưa thử làm mới?'),a('display',0,460,'Nhận kết quả hoặc lỗi'),a('refresh',1,560,'Gửi một yêu cầu làm mới','cho các yêu cầu đang chờ'),d('refreshok',2,560,'Mã làm mới hợp lệ và','tài khoản còn hoạt động?'),a('reject',2,660,'Từ chối; xử lý tái sử dụng','mã đã thu hồi nếu có'),a('clear',1,660,'Xóa trạng thái đăng nhập;','yêu cầu đăng nhập lại'),a('rotate',2,760,'Thu hồi mã cũ và','cấp bộ mã mới'),a('retry',1,760,'Nhận mã mới và gửi lại','yêu cầu ban đầu một lần'),a('result',2,860,'Kiểm tra lại và trả phản hồi'),a('show',1,860,'Hiển thị kết quả hoặc lỗi;','không lặp làm mới vô hạn'),N('end',1,1030,'end')
],[e('s','input'),e('input','verify','', 'right','left'),e('verify','valid'),e('valid','err','[Không]','left','right'),e('err','end','', 'left','left'),e('valid','issue','[Có]'),e('issue','keep','', 'left','right'),e('keep','request'),e('request','authorize','', 'right','left'),e('authorize','response'),e('response','need','', 'left','right'),e('need','display','[Không]','left','right'),e('display','end','', 'bottom','left'),e('need','refresh','[Có]'),e('refresh','refreshok','', 'right','left'),e('refreshok','reject','[Không]'),e('reject','clear','', 'left','right'),e('clear','end','', 'left','left'),e('refreshok','rotate','[Có]','right','top'),e('rotate','retry','', 'left','right'),e('retry','result','', 'bottom','left'),e('result','show','', 'left','right'),e('show','end')]))
free=copy.deepcopy(m.DIAGRAMS[2]);free.nodes[0].lines=[]
labels={'a2':['Lọc khóa học đã được','công bố công khai'],'a8':['Không tạo đăng ký mới;','khóa Pro chuyển sang luồng mua'],'d2':['Đã đăng nhập bằng','tài khoản học viên?'],'d3':['Khóa miễn phí đã công bố','và chưa đăng ký?'],'a9':['Tạo quyền học và tiến độ;','chỉ mở bài đầu tiên']}
for n in free.nodes:
 if n.id in labels:n.lines=labels[n.id]
flows.append(free)
flows.append(make('04_bien_soan_xet_duyet',['Giảng viên phụ trách','Máy chủ','Quản trị viên'],940,[
 N('s',2,26,'start'),a('create',2,90,'Tạo khóa nháp, học phí','và phân công giảng viên'),a('edit',0,190,'Biên soạn chương, bài,','học liệu và trắc nghiệm'),a('save',1,190,'Kiểm tra và lưu nội dung;','cập nhật thông tin tổng hợp'),a('submit',0,280,'Gửi yêu cầu xét duyệt'),a('check',1,280,'Kiểm tra quyền, trạng thái','và điều kiện nội dung'),d('ready',1,370,'Đủ điều kiện gửi duyệt?'),a('fix',0,370,'Xem thiếu sót và','bổ sung nội dung'),a('pending',1,460,'Chuyển sang chờ duyệt'),a('review',2,460,'Xem nội dung khóa học'),d('decision',2,550,'Quyết định xét duyệt?'),a('reject',1,550,'Lưu lý do từ chối;','đưa khóa về nháp'),a('recheck',1,650,'Kiểm tra lại điều kiện','trước khi phê duyệt'),d('ok',1,740,'Nội dung đủ điều kiện?'),a('notyet',2,740,'Chưa công bố;','hiển thị các thiếu sót'),a('approve',1,830,'Phê duyệt và công bố khóa'),N('end',1,910,'end'),N('pendingend',2,830,'end')
],[e('s','create'),e('create','edit','', 'left','top'),e('edit','save','', 'right','left'),e('save','submit','', 'bottom','top'),e('submit','check','', 'right','left'),e('check','ready'),e('ready','fix','[Không]','left','right'),e('fix','edit','', 'left','left'),e('ready','pending','[Có]'),e('pending','review','', 'right','left'),e('review','decision'),e('decision','reject','[Từ chối]','left','right'),e('reject','edit','', 'left','left'),e('decision','recheck','[Duyệt]','bottom','right'),e('recheck','ok'),e('ok','notyet','[Không]','right','left'),e('notyet','pendingend'),e('ok','approve','[Có]'),e('approve','end')]))
flows.append(make('05_thanh_toan_pro',['Học viên / giao diện','Máy chủ NextCode','Cổng thanh toán'],1130,[
 N('s',0,26,'start'),a('choose',0,90,'Chọn khóa Pro và','mã giảm giá nếu có'),a('preview',1,90,'Tính giá, kiểm tra mã;','chưa giữ lượt sử dụng'),a('buy',0,180,'Xác nhận tạo đơn'),d('eligible',1,180,'Khóa, giá và lượt mã','đáp ứng điều kiện?'),a('reject',0,270,'Hiển thị lý do từ chối'),a('order',1,270,'Lưu đơn chờ và chính sách;','giữ lượt mã nếu áp dụng'),a('paylink',2,270,'Tạo liên kết và mã thanh toán'),d('created',1,360,'Tạo thanh toán thành công?'),a('pay',0,450,'Thanh toán hoặc','gửi yêu cầu hủy'),a('callback',2,450,'Gửi thông báo hoặc','trả kết quả đồng bộ'),d('event',1,450,'Yêu cầu hủy hợp lệ','hoặc đơn đã hết hạn?'),a('close',1,540,'Đóng đơn và trả lượt giữ;','không cấp quyền học'),d('valid',1,640,'Nguồn hợp lệ, giao dịch','thành công và số tiền đủ?'),a('show',0,640,'Hiển thị phản hồi hoặc','trạng thái xử lý của đơn'),a('tx',1,740,'Ghi nhận giao dịch;','không tạo trùng mã tham chiếu'),d('slot',1,830,'Không dùng mã hoặc','lượt mã được ghi sử dụng?'),a('review',1,930,'Ghi nhận cần đối soát;','chưa cấp quyền học'),a('complete',1,1020,'Hoàn tất đơn và cấp quyền học;','không tạo trùng đăng ký'),N('end',0,1080,'end')
],[e('s','choose'),e('choose','preview','', 'right','left'),e('preview','buy','', 'bottom','top'),e('buy','eligible','', 'right','left'),e('eligible','reject','[Không]','left','top'),e('reject','end','', 'left','left'),e('eligible','order','[Có]'),e('order','paylink','', 'right','left'),e('paylink','created','', 'bottom','right'),e('created','close','[Không]','right','right'),e('created','pay','[Có]','left','top'),e('pay','callback','[Thanh toán]','right','left'),e('pay','event','[Hủy]','bottom','left'),e('callback','event','', 'bottom','right'),e('event','close','[Có]'),e('event','valid','[Không]','right','right'),e('close','show','', 'left','top'),e('valid','show','[Không]','left','right'),e('show','end','', 'left','left'),e('valid','tx','[Có]'),e('tx','slot'),e('slot','review','[Lượt đã trả]'),e('review','end','', 'left','right'),e('slot','complete','[Có]','right','right'),e('complete','end','', 'left','right')]))
flows.append(make('06_hoc_tap_chung_chi',['Học viên','Giao diện phòng học','Máy chủ'],1130,[
 N('s',0,26,'start'),a('open',0,90,'Chọn bài học trong khóa'),d('access',2,90,'Có quyền học và','bài đã được mở?'),a('denied',1,90,'Thông báo điều kiện','chưa đáp ứng'),a('content',2,190,'Trả nội dung được phép;','chưa lộ đáp án khi chưa đạt'),a('read',0,290,'Xem video hoặc đọc','nội dung, tài liệu'),d('video',2,290,'Bài có video?'),a('watch',0,390,'Tiếp tục xem và','gửi tiến độ xem'),d('quota',2,390,'Đã xem ít nhất 60%?'),d('quiz',2,490,'Bài có trắc nghiệm?'),a('confirm',0,570,'Xác nhận hoàn thành','bài chỉ có nội dung đọc'),a('answer',0,660,'Làm và nộp đủ câu trả lời'),a('grade',2,660,'Kiểm tra, chấm điểm','và lưu kết quả'),d('pass',2,750,'Một câu: trả lời đúng;','nhiều câu: đúng ít nhất 70%?'),a('retry',1,750,'Hiển thị kết quả;','chưa đạt thì cho làm lại'),a('done',2,850,'Hoàn thành bài; cập nhật','tiến độ và mở bài kế tiếp'),d('all',2,940,'Đã hoàn thành mọi bài','và khóa có ít nhất một bài?'),a('continue',1,940,'Hiển thị tiến độ và','cho tiếp tục học'),a('cert',2,1030,'Ghi hoàn thành khóa;','cấp chứng chỉ nếu chưa có'),a('certificate',1,1030,'Xem, tải chứng chỉ','hoặc tra cứu công khai'),N('end',1,1100,'end')
],[e('s','open'),e('open','access','', 'right','left'),e('access','denied','[Không]','left','right'),e('denied','end','', 'left','left'),e('access','content','[Có]'),e('content','read','', 'left','top'),e('read','video','', 'right','left'),e('video','watch','[Có]','left','top'),e('watch','quota','', 'right','left'),e('quota','watch','[Chưa đủ]','left','bottom'),e('quota','quiz','[Đủ]'),e('video','quiz','[Không]','right','right'),e('quiz','confirm','[Không; không video]','left','top'),e('confirm','done','', 'bottom','left'),e('quiz','answer','[Có]','left','right'),e('answer','grade','', 'right','left'),e('grade','pass'),e('pass','retry','[Chưa đạt]','left','right'),e('retry','answer','', 'left','bottom'),e('pass','done','[Đạt]'),e('quiz','done','[Không; có video]','right','right'),e('done','all'),e('all','continue','[Chưa]','left','right'),e('continue','open','', 'left','left'),e('all','cert','[Đủ]'),e('cert','certificate','', 'left','right'),e('certificate','end')]))
flows.append(make('07_bao_cao_kiem_duyet',['Người báo cáo','Máy chủ','Giảng viên','Quản trị viên'],1090,[
 N('s',0,26,'start'),a('report',0,90,'Báo cáo nội dung','cần xem xét'),a('create',1,90,'Kiểm tra quyền; lưu báo cáo','chờ hoặc chuyển cấp'),d('route',1,180,'Thuộc tuyến giảng viên?'),a('teacher',2,180,'Xem báo cáo thuộc','khóa phụ trách'),a('admin',3,180,'Xem nội dung và','lịch sử vi phạm'),d('tchoice',2,280,'Quyết định xử lý?'),d('achoice',3,280,'Quyết định xử lý?'),a('escalate',1,370,'Chuyển các báo cáo','liên quan lên quản trị'),a('dismiss',1,460,'Bỏ qua; giữ nội dung;','thông báo kết quả'),a('hide',1,550,'Ẩn nội dung; tính lại điểm','nếu ẩn đánh giá'),a('record',1,640,'Ghi vi phạm và lịch sử;','không cộng trùng'),d('penalty',1,730,'Có áp dụng chế tài?'),a('apply',1,820,'Tính mức theo quy tắc;','cấm bình luận hoặc khóa'),a('resolve',1,910,'Lưu kết quả xử lý cho','các báo cáo cùng nội dung'),a('notify',1,1000,'Gửi thông báo nhắc nhở','hoặc cảnh cáo'),N('end',1,1060,'end')
],[e('s','report'),e('report','create','', 'right','left'),e('create','route'),e('route','teacher','[Có]','right','left'),e('route','admin','[Không]','right','top'),e('teacher','tchoice'),e('admin','achoice'),e('tchoice','escalate','[Chuyển cấp]','left','right'),e('escalate','admin','', 'right','right'),e('tchoice','dismiss','[Bỏ qua]','left','right'),e('achoice','dismiss','[Bỏ qua]','left','right'),e('dismiss','end','', 'left','left'),e('tchoice','hide','[Ẩn, nhắc nhở]','bottom','right'),e('achoice','hide','[Ẩn / áp dụng chế tài]','bottom','right'),e('hide','record'),e('record','penalty'),e('penalty','apply','[Có]'),e('penalty','resolve','[Không]','right','right'),e('apply','resolve'),e('resolve','notify'),e('notify','end')],205))
coupon=copy.deepcopy(m.DIAGRAMS[7])
labels={'a1':['Tạo chính sách, thời hạn','và giới hạn mỗi học viên'],'a2':['Kiểm tra và lưu','chương trình giảm giá'],'a3':['Phát hành mã và đặt','hạn mức của từng mã'],'a4':['Khóa chính sách đã phát hành;','lưu mã giảm giá'],'a6':['Kiểm tra điều kiện sử dụng;','tính giá xem trước'],'a8':['Kiểm tra lại khi tạo đơn;','giữ lượt theo hai hạn mức'],'a10':['Ghi nhận lượt đang giữ','gắn với đơn hàng'],'a11':['Ghi lượt đã sử dụng;','tiếp tục tính vào hạn mức'],'a12':['Trả lượt giữ;','bảo toàn lịch sử']}
for n in coupon.nodes:
 if n.id in labels:n.lines=labels[n.id]
flows.append(coupon)
chat=copy.deepcopy(m.DIAGRAMS[8]);labels={'a1':['Gửi câu hỏi và thông tin','hội thoại nếu có'],'a2':['Xác minh danh tính, vai trò','và giới hạn yêu cầu'],'a3':['Nhận thông báo từ chối;','không hạ mã sai thành khách'],'a5':['Xác định phạm vi câu hỏi','và yêu cầu chỉ đọc'],'a7':['Tra cứu nguồn theo yêu cầu;','kiểm tra quyền trước khi đọc'],'a8':['Chọn dẫn chứng phù hợp','từ kết quả đã truy xuất'],'a10':['Thông báo chưa có nguồn','phù hợp để xác minh'],'a11':['Định dạng và gửi câu trả lời','kèm nguồn; lưu ngữ cảnh']}
for n in chat.nodes:
 if n.id in labels:n.lines=labels[n.id]
flows.append(chat)
flows.append(make('10_khoi_phuc_mat_khau',['Người dùng','Giao diện','Máy chủ và email'],850,[
 N('s',0,26,'start'),a('email',0,90,'Chọn quên mật khẩu','và nhập email'),a('request',1,90,'Gửi yêu cầu khôi phục'),d('eligible',2,90,'Tài khoản đủ điều kiện?'),a('mail',2,200,'Tạo mã đúng mục đích','và gửi email'),a('notice',1,200,'Thông báo tiếp nhận chung;','không tiết lộ email tồn tại'),a('input',0,330,'Nhập mã xác minh và','mật khẩu mới, xác nhận'),a('submit',1,330,'Gửi yêu cầu đặt lại mật khẩu'),a('check',2,330,'Kiểm tra mã, thời hạn,','số lần thử và mật khẩu'),d('valid',2,440,'Thông tin hợp lệ?'),a('error',1,440,'Thông báo lỗi;','chưa đổi mật khẩu'),a('change',2,550,'Đánh dấu mã đã sử dụng','và lưu mật khẩu mới'),a('revoke',2,650,'Thu hồi mã làm mới','của các phiên đã cấp'),a('login',1,650,'Thông báo thành công;','yêu cầu đăng nhập lại'),N('end',1,790,'end')
],[e('s','email'),e('email','request','', 'right','left'),e('request','eligible','', 'right','left'),e('eligible','mail','[Có]'),e('eligible','notice','[Không]','left','top'),e('mail','notice','', 'left','right'),e('notice','input','', 'bottom','top'),e('input','submit','', 'right','left'),e('submit','check','', 'right','left'),e('check','valid'),e('valid','error','[Không]','left','right'),e('error','end','', 'left','left'),e('valid','change','[Có]'),e('change','revoke'),e('revoke','login','', 'left','right'),e('login','end')]))
flows.append(make('11_doi_mat_khau',['Người dùng đã đăng nhập','Giao diện','Máy chủ'],820,[
 N('s',0,26,'start'),a('input',0,100,'Mở hồ sơ; nhập mật khẩu','hiện tại và mật khẩu mới'),a('send',1,100,'Kiểm tra dữ liệu nhập','và gửi yêu cầu thay đổi'),a('check',2,100,'Xác thực yêu cầu; đối chiếu','mật khẩu và xác nhận mới'),d('valid',2,230,'Thông tin hợp lệ?'),a('error',1,230,'Thông báo lỗi;','không đổi mật khẩu'),a('save',2,350,'Bảo vệ và lưu mật khẩu mới'),a('revoke',2,460,'Thu hồi mã làm mới','của các phiên đã cấp'),a('cookie',2,570,'Phản hồi xóa cookie','làm mới của phiên hiện tại'),a('clear',1,570,'Xóa thông tin xác thực','đang giữ tại giao diện'),a('redirect',1,680,'Về trang đăng nhập;','thông báo đổi thành công'),N('end',1,780,'end')
],[e('s','input'),e('input','send','', 'right','left'),e('send','check','', 'right','left'),e('check','valid'),e('valid','error','[Không]','left','right'),e('error','end','', 'left','left'),e('valid','save','[Có]'),e('save','revoke'),e('revoke','cookie'),e('cookie','clear','', 'left','right'),e('clear','redirect'),e('redirect','end')]))

# Route on an orthogonal visibility grid around node rectangles. Symbols/fonts
# remain those of the original report, while arrows cannot cross node bodies.
active=None
def route(p1,sa,p2,da,*_):
 if (p1[0]==p2[0] or p1[1]==p2[1]) and abs(p1[0]-p2[0])+abs(p1[1]-p2[1])<27:return [p1,p2]
 dirs={'top':(0,-1),'bottom':(0,1),'left':(-1,0),'right':(1,0)}
 v=dirs[sa];w=dirs[da];s=(round(p1[0]+v[0]*13,2),round(p1[1]+v[1]*13,2));t=(round(p2[0]+w[0]*13,2),round(p2[1]+w[1]*13,2))
 boxes=[]
 for n in active.nodes:
  cx,cy=m.node_center(n,active.lane_width);ww,hh=m.node_dims(n,active.lane_width);boxes.append((cx-ww/2-2,cy-hh/2-2,cx+ww/2+2,cy+hh/2+2))
 xs={s[0],t[0],m.PAD+4,m.PAD+len(active.lanes)*active.lane_width-4};ys={s[1],t[1]}
 for x0,y0,x1,y1 in boxes:xs.update([round(x0-7,2),round(x1+7,2)]);ys.update([round(y0-7,2),round(y1+7,2)])
 xs=sorted(x for x in xs if m.PAD+1<=x<=m.PAD+len(active.lanes)*active.lane_width-1);ys=sorted(y for y in ys if m.PAD+m.HEADER_H+1<=y<=m.PAD+m.HEADER_H+active.body_height-1)
 def clear(xa,ya,xb,yb):
  for x0,y0,x1,y1 in boxes:
   if xa==xb and x0<xa<x1 and max(min(ya,yb),y0)<min(max(ya,yb),y1):return False
   if ya==yb and y0<ya<y1 and max(min(xa,xb),x0)<min(max(xa,xb),x1):return False
  return True
 si=(xs.index(s[0]),ys.index(s[1]));ti=(xs.index(t[0]),ys.index(t[1]));heap=[(0,0,si,0)];dist={(si,0):0};prev={};finish=None
 while heap:
  _,g,xy,direction=heapq.heappop(heap)
  if g!=dist.get((xy,direction)):continue
  if xy==ti:finish=(xy,direction);break
  ix,iy=xy
  for nx,ny,nd in [(ix-1,iy,1),(ix+1,iy,1),(ix,iy-1,2),(ix,iy+1,2)]:
   if not(0<=nx<len(xs) and 0<=ny<len(ys)):continue
   if not clear(xs[ix],ys[iy],xs[nx],ys[ny]):continue
   cost=g+abs(xs[nx]-xs[ix])+abs(ys[ny]-ys[iy])+(10 if direction and direction!=nd else 0);key=((nx,ny),nd)
   if cost<dist.get(key,float('inf')):dist[key]=cost;prev[key]=(xy,direction);heapq.heappush(heap,(cost+abs(xs[nx]-t[0])+abs(ys[ny]-t[1]),cost,(nx,ny),nd))
 if finish is None:raise RuntimeError(('No route',active.filename,p1,p2))
 pts=[];cur=finish
 while cur in prev:xy,_=cur;pts.append((xs[xy[0]],ys[xy[1]]));cur=prev[cur]
 pts.append(s);pts.reverse();return m.dedupe_points([p1]+pts+[p2])
m.route_orthogonal=route
def labelpos(pts,anchor):
 pairs=[(a,b) for a,b in zip(pts,pts[1:]) if abs(a[0]-b[0])+abs(a[1]-b[1])>=26]
 if not pairs:pairs=list(zip(pts,pts[1:]))
 if not pairs:return pts[0][0],pts[0][1]-7,'middle'
 a,b=pairs[0]
 return ((a[0]+b[0])/2, (a[1]+b[1])/2-7 if a[1]==b[1] else (a[1]+b[1])/2,'middle')
m.default_label_position=labelpos
for flow in flows:
 active=flow
 if flow.filename=='09_chatbot':
  flow.lanes=['Người dùng','Máy chủ và kiểm chứng','Điều phối tra cứu và AI']
  next(n for n in flow.nodes if n.id=='d1').lines=['Danh tính hợp lệ, yêu cầu','không bị chặn trước?']
 if flow.filename=='05_thanh_toan_pro':
  next(n for n in flow.nodes if n.id=='event').lines=['Đang xử lý hủy hợp lệ','hoặc hết hạn định kỳ?']
 if flow.filename=='07_bao_cao_kiem_duyet':
  next(n for n in flow.nodes if n.id=='apply').lines=['Áp mức xử lý theo quy tắc;','thu hồi mã làm mới nếu khóa']
 for edge in flow.edges:edge.label_pos=None;edge.label_offset=(0,0)
 # All branches must be explicit and reach a defined node.
 ids={n.id for n in flow.nodes};assert len(ids)==len(flow.nodes)
 assert all(x.src in ids and x.dst in ids for x in flow.edges)
 # Keep decision text inside the diamond and labels inside the page.
 import textwrap
 for node in flow.nodes:
  if node.kind=='decision':
   text=' '.join(node.lines)
   node.lines=textwrap.wrap(text,width=23,break_long_words=False)
   node.w=min(flow.lane_width-28,236)
   node.h=max(60,22+len(node.lines)*17)
  elif node.kind=='action':
   node.lines=[line for original in node.lines for line in textwrap.wrap(original,width=26 if flow.lane_width<230 else 36,break_long_words=False)]
 if flow.filename=='06_hoc_tap_chung_chi':
  for edge in flow.edges:
   if edge.src=='quiz' and edge.dst=='done':edge.label_pos=(770,575)
   if edge.src=='quiz' and edge.dst=='confirm':edge.label_pos=(465,535)
 svg=m.render_svg(flow)
 from lxml import etree as ET
 root=ET.fromstring(svg.encode());sw=m.PAD*2+len(flow.lanes)*flow.lane_width
 for t in root.findall('{http://www.w3.org/2000/svg}text'):
  if t.get('font-size')=='13':
   half=len(t.text or '')*3.25+3
   t.set('x',str(max(half+8,min(sw-half-8,float(t.get('x'))))))
 svg=ET.tostring(root,encoding='unicode')
 path=O/(flow.filename+'.svg');path.write_text(svg,encoding='utf8');m.svg_to_png(path,O/(flow.filename+'.png'),int(m.PAD*2+len(flow.lanes)*flow.lane_width),int(m.PAD*2+m.HEADER_H+flow.body_height));print('Rendered',flow.filename,flush=True)
(P/'flow-specs.json').write_text(json.dumps([{'file':x.filename,'lanes':x.lanes,'nodes':[vars(n) for n in x.nodes],'edges':[vars(e) for e in x.edges]} for x in flows],ensure_ascii=False,indent=2),encoding='utf8')
