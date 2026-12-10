from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import math
R=Path(__file__).resolve().parent
F='C:/Windows/Fonts/'
class Canvas:
 def __init__(self,w,h):
  self.im=Image.new('RGB',(w,h),'white');self.d=ImageDraw.Draw(self.im);self.w=w;self.h=h
 def lines(self,s,width,size):
  font=ImageFont.truetype(F+'times.ttf',size);out=[]
  for part in s.split('\n'):
   line=''
   for word in part.split():
    candidate=(line+' '+word).strip()
    if self.d.textlength(candidate,font=font)>width and line:out.append(line);line=word
    else:line=candidate
   out.append(line)
  return out
 def text(self,x,y,s,width,size=32,bold=False,center=True):
  font=ImageFont.truetype(F+('timesbd.ttf' if bold else 'times.ttf'),size)
  lines=self.lines(s,width,size)
  for j,line in enumerate(lines):
   xx=x+(width-self.d.textlength(line,font=font))/2 if center else x
   self.d.text((xx,y+j*(size+8)),line,font=font,fill='black')
 def box(self,xy,title,body='',size=32):
  x,y,x2,y2=xy;self.d.rectangle(xy,outline='black',width=3)
  self.text(x+15,y+12,title,x2-x-30,size,True)
  if body:
   self.d.line((x,y+size+35,x2,y+size+35),fill='black',width=2)
   self.text(x+18,y+size+48,body,x2-x-36,size-2,False)
 def arrow(self,pts,label='',labelxy=None):
  self.d.line(pts,fill='black',width=3)
  x,y=pts[-1];px,py=pts[-2];a=math.atan2(y-py,x-px)
  self.d.polygon([(x,y),(x-17*math.cos(a-.48),y-17*math.sin(a-.48)),(x-17*math.cos(a+.48),y-17*math.sin(a+.48))],fill='black')
  if label and labelxy:
   xx,yy,ww=labelxy;self.text(xx,yy,label,ww,27)
 def save(self,name):self.im.save(R/name)

c=Canvas(1800,1110)
c.box((30,340,430,740),'Trình duyệt','Vue 3, Router, Pinia\nAxios: API JSON\nFetch: POST + SSE\nHọc tập và quản lý')
c.box((655,280,1185,800),'Máy chủ NextCode','NestJS /api/v1\nXác thực và phân quyền\nKhóa học, tiến độ, đơn hàng\nMã giảm giá và chatbot\nKiểm tra dữ liệu, bằng chứng')
c.box((1370,45,1770,240),'MongoDB','Dữ liệu nghiệp vụ\nchat_contexts (TTL)')
c.box((1370,310,1770,480),'Tệp học liệu','public/images\npublic/videos, files')
c.box((1370,550,1770,720),'SMTP','Gửi OTP qua email')
c.box((1370,790,1770,960),'payOS','Liên kết, QR, đối soát\nWebhook có chữ ký')
c.box((655,920,1185,1080),'Dịch vụ mô hình AI','Gemini / OpenAI theo cấu hình')
c.arrow([(430,470),(655,470)],'HTTP / JSON',(435,410,215));c.arrow([(655,640),(430,640)],'JSON hoặc SSE',(438,650,205))
c.arrow([(1185,340),(1270,340),(1270,140),(1370,140)])
c.arrow([(1185,440),(1370,440)]);c.arrow([(1185,630),(1370,630)])
c.arrow([(1185,740),(1270,740),(1270,875),(1370,875)])
c.arrow([(920,800),(920,920)])
c.text(30,45,'Kiến trúc máy khách – máy chủ của NextCode',1180,40,True)
c.text(30,820,'Các module cùng thuộc một ứng dụng NestJS.\nTrình duyệt tải học liệu qua đường dẫn /public/.',570,30,False)
c.save('architecture.png')

c=Canvas(1800,1030)
c.box((100,30,1700,180),'Giao diện Vue','Trang công khai, xác thực, học tập, quản lý; thành phần chatbot')
c.box((100,290,850,460),'Controller, DTO và guard','Kiểm tra đầu vào, danh tính, vai trò')
c.box((950,290,1700,460),'Điều phối chatbot','Identity → scope → retrieve → verify')
c.box((100,590,1700,770),'Service nghiệp vụ','Auth / Users · Courses · Enrollments · Certificates\nOrders + Coupons · Questions + Reviews · Uploads')
c.box((100,880,850,1010),'Truy cập MongoDB','Model Mongoose; kết nối cho chat_contexts')
c.box((950,880,1700,1010),'Dịch vụ và tệp bên ngoài','SMTP · payOS · AI · public/')
c.arrow([(470,180),(470,290)]);c.arrow([(1320,180),(1320,290)])
c.arrow([(470,460),(470,590)]);c.arrow([(1320,460),(1320,590)])
c.arrow([(470,770),(470,880)]);c.arrow([(1320,770),(1320,880)])
c.text(80,475,'Service tiếp tục kiểm tra đối tượng, trạng thái và phạm vi dữ liệu.',1640,30)
c.save('components.png')

c=Canvas(1800,1290)
c.box((40,40,760,290),'CouponCampaign','_id, chính sách, thời gian, trạng thái\nperUserLimit, policyLocked')
c.box((1040,40,1760,290),'CouponCode','_id, campaignId, code\nusageLimit, assignedUserId, trạng thái')
c.box((40,470,760,760),'User','_id, role, status\nNgười đặt đơn và dùng mã')
c.box((1040,470,1760,850),'CouponRedemption','campaignId, couponId, userId, orderId\nRESERVED / USED / RELEASED\nactive, couponSlot, userSlot\nThời điểm giữ, dùng và trả lượt')
c.box((40,960,850,1240),'Order','studentId, courseId, campaignId, couponId\ncouponSnapshot, discountAmount\nfinalAmount, paymentReviewReason')
c.box((1060,1030,1760,1220),'Course','_id, type, price, discountPrice\nKhóa Pro được đặt mua')
c.arrow([(760,160),(1040,160)],'1 → nhiều',(770,90,260))
c.arrow([(1410,290),(1410,470)],'1 → nhiều',(1430,360,270))
c.arrow([(760,615),(1040,615)],'1 → nhiều',(770,550,260))
c.arrow([(400,760),(400,960)],'1 → nhiều',(430,825,270))
c.arrow([(1040,810),(930,810),(930,1050),(850,1050)],'1 lượt / đơn',(960,890,330))
c.arrow([(1060,1140),(850,1140)])
c.text(40,320,'campaignId tham chiếu chính sách cha.\nLiên kết nghiệp vụ, không phải khóa ngoại.',950,32)
c.save('coupon-data.png')

def flow(name,title,steps,footer):
 h=190+len(steps)*200+160;c=Canvas(1800,h)
 c.text(50,20,title,1700,42,True)
 for i,(head,body) in enumerate(steps):
  y=110+i*200;c.box((180,y,1620,y+155),head,body,34)
  if i<len(steps)-1:c.arrow([(900,y+155),(900,y+200)])
 c.text(80,h-150,footer,1640,32);c.save(name)
flow('coupon-flow.png','Giữ lượt và xử lý mã giảm giá',[
 ('1. Xem trước và kiểm tra','Đọc khóa, giá, chương trình, mã, người dùng và hạn mức; chưa giữ lượt.'),
 ('2. Tạo đơn và giữ lượt','Lưu couponSnapshot; chèn một lượt RESERVED với hai vị trí hạn mức.'),
 ('3. Tạo thanh toán','Gọi payOS. Nếu tạo không thành công: đóng đơn và trả lượt theo điều kiện.'),
 ('4. Xử lý kết quả theo trạng thái','Đủ điều kiện thanh toán: USED. Hủy hoặc hết hạn: RELEASED, active = false.'),
 ('5. Lưu lịch sử và đối soát','Tiền đến sau khi lượt đã trả: ghi lý do đối soát, chưa tự cấp quyền học.')
 ],'Chỉ mục duy nhất bảo vệ việc nhận vị trí. Dùng và trả lượt kiểm tra trạng thái hiện tại.\nCác bước toàn luồng không nằm trong một giao dịch cơ sở dữ liệu nhiều tài liệu.')
flow('chat-flow.png','Luồng chatbot tra cứu có kiểm soát',[
 ('1. Nhận yêu cầu và xác định chủ thể','POST /chat/stream; kiểm tra token hoặc khách; đọc tài khoản ACTIVE và vai trò.'),
 ('2. scope: kiểm tra phạm vi','Yêu cầu chỉ đọc dữ liệu NextCode; ngoài phạm vi hoặc thao tác sửa dữ liệu: từ chối.'),
 ('3. retrieve: công cụ lookup_nextcode','Kiểm tra tham số, quyền, chủ sở hữu; lấy dữ liệu nghiệp vụ hoặc hướng dẫn khai báo.'),
 ('4. verify: lựa chọn mã bằng chứng','Mô hình chỉ chọn trong tập mã được cung cấp; kết quả theo cấu trúc Zod.'),
 ('5. Máy chủ đọc và kiểm tra lại','Loại bằng chứng không còn khớp; formatAnswer dựng câu trả lời từ nguồn hợp lệ.'),
 ('6. Trả kết quả bằng SSE','Nội dung, nguồn, thẻ điều hướng; lưu tham chiếu ngữ cảnh có thời hạn khi phù hợp.')
 ],'Chào hỏi, giới thiệu có thể được xử lý trực tiếp trước đồ thị.\nKhông có nguồn phù hợp: trả thông báo thiếu kết quả hoặc từ chối, không tự tạo dữ kiện.')
flow('payment-flow.png','Thanh toán và cấp quyền học khóa Pro',[
 ('Học viên yêu cầu mua khóa','Máy chủ kiểm tra khóa đã duyệt, giá và quyền sở hữu; kiểm tra mã nếu có.'),
 ('Tạo hoặc sử dụng lại đơn chờ phù hợp','Đơn mới lưu bản chụp giá, chính sách; giữ lượt mã trước khi tạo QR.'),
 ('Tạo liên kết payOS và nhận kết quả','Kiểm tra chữ ký webhook hoặc đồng bộ payOS; đối chiếu đơn và số tiền.'),
 ('Kiểm tra điều kiện hoàn tất','Đủ điều kiện: ghi giao dịch, dùng lượt mã nếu có, hoàn tất đơn và cấp Enrollment.'),
 ('Hủy, hết hạn hoặc cần đối soát','Trả lượt theo điều kiện; tiền đến sau khi trả lượt được giữ để đối soát, chưa tự cấp quyền.')
 ],'Mã tham chiếu giao dịch và cặp học viên – khóa có ràng buộc duy nhất.\nCác nhánh không đạt điều kiện không được coi là đã mua khóa thành công.')

# Alternative outcomes are branches, never unconditional steps after completion.
for filename,title,is_coupon in [
 ('payment-flow.png','Thanh toán và cấp quyền học khóa Pro',False),
 ('coupon-flow.png','Giữ lượt và xử lý mã giảm giá',True)]:
 c=Canvas(1800,1350);c.text(50,20,title,1700,42,True)
 tops=[('Kiểm tra yêu cầu','Khóa đã duyệt, giá, quyền sở hữu; mã, chính sách và hạn mức nếu có.'),
       ('Tạo đơn và giữ lượt mã nếu có','Lưu giá và couponSnapshot; chèn lượt RESERVED với hai vị trí hạn mức.'),
       ('Tạo liên kết payOS; tiếp nhận kết quả','Tạo không thành công: đóng đơn và trả lượt theo điều kiện.\nWebhook hợp lệ hoặc đồng bộ payOS: đối chiếu đơn và số tiền.')]
 for i,(head,body) in enumerate(tops):
  y=100+i*205;c.box((130,y,1670,y+165),head,body,34)
  if i<2:c.arrow([(900,y+165),(900,y+205)])
 c.arrow([(900,675),(900,725),(465,725),(465,800)])
 c.arrow([(900,725),(1335,725),(1335,800)])
 c.text(80,744,'[Thanh toán đủ điều kiện]',770,31)
 c.text(950,744,'[Hủy hoặc hết hạn]',770,31)
 c.box((80,800,850,1060),'Sử dụng lượt / hoàn tất',
       'RESERVED → USED; active vẫn true.\nGhi giao dịch, hoàn tất đơn và cấp quyền học khi đủ điều kiện.',33)
 c.box((950,800,1720,1060),'Giải phóng lượt',
       'RESERVED → RELEASED; active = false.\nVị trí có thể dùng lại; bản ghi lịch sử được giữ.',33)
 c.text(70,1110,'Tiền đến sau khi lượt đã được trả: ghi paymentReviewReason để đối soát, chưa tự cấp quyền.\nThiếu tiền hoặc dữ liệu không hợp lệ không được coi là hoàn tất thanh toán.\nToàn bộ luồng không nằm trong một giao dịch cơ sở dữ liệu nhiều tài liệu.',1660,32)
 c.save(filename)

# A separate state view explains coupon quota occupancy without repeating payment.
c=Canvas(1800,1350)
c.text(50,20,'Vòng đời lượt mã và ràng buộc hạn mức',1700,42,True)
c.box((140,100,1660,260),'Xem trước mã','Kiểm tra điều kiện và tính giá; chưa có lượt giữ.',36)
c.box((140,330,1660,555),'Giữ hai vị trí bằng một lần chèn',
      'Duy nhất khi active = true: (couponId, couponSlot)\nDuy nhất khi active = true: (campaignId, userId, userSlot)\nXung đột: thử vị trí khác theo giới hạn hoặc từ chối giữ lượt.',36)
c.arrow([(900,260),(900,330)])
c.box((470,625,1330,790),'RESERVED','active = true; đang chiếm hai vị trí hạn mức.',36)
c.arrow([(900,555),(900,625)])
c.arrow([(900,790),(900,845),(465,845),(465,940)])
c.arrow([(900,845),(1335,845),(1335,940)])
c.text(70,868,'[Thanh toán đủ điều kiện]',790,34)
c.text(940,868,'[Hủy, hết hạn hoặc lỗi tạo thanh toán]',790,34)
c.box((80,940,850,1135),'USED','active = true\nLượt đã dùng tiếp tục chiếm hạn mức.',36)
c.box((950,940,1720,1135),'RELEASED','active = false\nTrả vị trí; giữ bản ghi lịch sử.',36)
c.text(65,1190,'Không trả lại lượt USED theo nhánh giải phóng đơn chờ.\nTiền đến sau khi lượt đã trả được đưa về đối soát; không tự lấy lại vị trí đã giải phóng.',1670,34)
c.save('coupon-flow.png')
