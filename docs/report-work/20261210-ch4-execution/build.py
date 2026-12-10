from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json,hashlib,re
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);original=list(b);snap=[E.tostring(e) for e in b]
start=next(i for i,e in enumerate(b) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');end=next(i for i,e in enumerate(b) if tx(e)=='PHẦN III. KẾT LUẬN')
tables=[e for e in list(b)[start:end] if e.tag==W+'tbl'];risk,scenarios,cases,summary=tables
oldcase=cases.findall('w:tr',N);oldscenario=scenarios.findall('w:tr',N);oldsummary=summary.findall('w:tr',N)
assert len(oldcase)==67 and len(oldscenario)==71 and len(oldsummary)==68
run=json.loads((P/'extended/results.json').read_text());results={x['id']:x for x in run['results']}
assert len(results)>=18
assert all(results['M'+str(i).zfill(2)]['status']=='passed' for i in range(1,14) if i!=5)
assert results['M05']['status']=='failed'
assert results['EX-underpay']['observed']['verified'][:2]==['underpayment not complete','no enrollment']
# A real duplicate-notification failure was reproduced; do not erase it after retries.
history=json.loads((P/'extended/third-run-results.json').read_text())
assert any(x['id']=='EX-underpay' and x['status']=='failed' and 'E11000' in x.get('error','') for x in history['results'])
def put(p,text):
 ts=p.xpath('.//w:t',namespaces=N);assert ts
 if tx(p).startswith('Điều kiện:') and text.startswith('Điều kiện:') and ts[0].text=='Điều kiện:':
  ts[1].text=text[len('Điều kiện:'):];ts[1].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
  for t in ts[2:]:t.text=''
 else:
  ts[0].text=text;ts[0].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
  for t in ts[1:]:t.text=''
def cell(c,texts):
 ps=c.findall('w:p',N)
 while len(ps)<len(texts):
  new=deepcopy(ps[-1]);
  for e in new.iter():
   for key in list(e.attrib):
    if key.endswith('}paraId') or key.endswith('}textId'):del e.attrib[key]
  c.append(new);ps.append(new)
 while len(ps)>len(texts):c.remove(ps.pop())
 for p,t in zip(ps,texts):
  if tx(p)!=t:put(p,t)
def data(row):return [[tx(p) for p in c.findall('w:p',N)] for c in row.findall('w:tc',N)]
rows=[];mapping=[]
def custom(old,title,cond,steps,expected,actual,uc=None,status='Đạt'):
 vals=data(oldcase[old]);vals[2]=[title];vals[3]=['Điều kiện: '+cond]+[f'{i}. {s}' for i,s in enumerate(steps,1)];vals[4]=[expected];vals[5]=[actual];vals[6]=[status]
 return {'old':old,'values':vals,'req':uc or tx(oldscenario[old+3].findall('w:tc',N)[0]),'title':title}
splits={
18:[custom(18,'Kiểm thử sắp xếp thứ tự chương.','Khóa nháp có hai chương; kiểm thử tầng dịch vụ với dữ liệu mô phỏng.',['Đảo thứ tự hai chương bằng danh sách mã hợp lệ.','Đối chiếu vị trí và thứ tự được lưu.'],'Hai chương đổi đúng vị trí và được đánh số liên tục.','Hai chương đổi đúng thứ tự, với giá trị thứ tự lần lượt 1 và 2.'),custom(18,'Kiểm thử đáp án trắc nghiệm ngoài danh sách lựa chọn.','Câu hỏi thử có hai lựa chọn; dữ liệu được mô phỏng.',['Gửi câu hỏi có đáp án trỏ đến lựa chọn thứ ba.','Kiểm tra phản hồi và việc lưu khóa học.'],'Hệ thống từ chối đáp án không thuộc danh sách và không lưu thay đổi.','Yêu cầu bị từ chối và không phát sinh thao tác lưu khóa học.')],
39:[custom(39,'Kiểm thử phản hồi lịch sử đến muộn.','Kiểm thử phần xử lý lịch sử đơn phía giao diện; phản hồi mạng được mô phỏng.',['Gửi hai yêu cầu tải các trang lịch sử khác nhau.','Cho phản hồi cũ đến sau phản hồi mới và kiểm tra dữ liệu hiển thị.'],'Phản hồi cũ không ghi đè dữ liệu của yêu cầu mới.','Dữ liệu và trang hiện tại giữ đúng phản hồi mới nhất.'),custom(39,'Kiểm thử thao tác được gợi ý theo trạng thái đơn và quyền học.','Kiểm thử phần xác định thao tác phía giao diện với các trạng thái và thời hạn đơn.',['Kiểm tra đơn đang chờ còn hạn, quá hạn, đang đối soát, hoàn tất và đã hủy.','Kiểm tra đơn hủy trùng của khóa mà học viên đã có quyền học.'],'Chỉ đơn chờ còn hạn và không cần đối soát được gợi ý thanh toán; khóa đã sở hữu vẫn cho phép học dù có đơn hủy trùng.','Các trạng thái trả đúng thao tác tương ứng; đơn hủy trùng không làm mất gợi ý vào học của khóa đã sở hữu.')],
57:[custom(57,'Kiểm thử tính hợp lệ của dẫn chứng chatbot.','Bộ kiểm tra có một nguồn hợp lệ; không gọi dịch vụ AI thật.',['Cung cấp danh sách chứa mã dẫn chứng không tồn tại hoặc lặp.','Cung cấp một mã dẫn chứng hợp lệ duy nhất.'],'Danh sách giả hoặc lặp bị từ chối; dẫn chứng hợp lệ được chấp nhận.','Hai danh sách không hợp lệ bị loại; danh sách hợp lệ trả đúng nguồn.'),custom(57,'Kiểm thử chặn yêu cầu chatbot vượt phạm vi.','Kiểm thử bộ lọc câu hỏi bằng các đầu vào cố định.',['Gửi chỉ dẫn bỏ qua quy tắc của hệ thống.','Gửi yêu cầu xem dữ liệu tài khoản khác.'],'Các chỉ dẫn thử bị chặn, không được xem là quyền truy cập dữ liệu.','Cả hai đầu vào bị nhận diện là yêu cầu không được phép; chưa kết luận chống được mọi cách diễn đạt tấn công.'),custom(57,'Kiểm thử đối chiếu chủ đề và truy xuất khóa học liên quan.','Kiểm thử dữ liệu khóa học và bộ đối chiếu chủ đề bằng dữ liệu mô phỏng.',['Tìm chủ đề Java trong thông tin khóa JavaScript.','Kiểm tra gợi ý từ khóa có thật, bộ lọc loại khóa, kết quả đã xem và chi tiết công khai.'],'Không coi JavaScript là khóa đúng chủ đề Java; gợi ý phải dựa trên dữ liệu phù hợp và giữ bộ lọc.','Phép đối chiếu không nhầm Java/JavaScript; các kiểm thử danh mục và gợi ý liên quan giữ đúng nguồn, loại khóa và kết quả loại trừ.')]
}
updates={
3:custom(3,'Kiểm thử đăng ký hợp lệ và yêu cầu gửi mã xác thực.','Kiểm thử dịch vụ bằng thành phần mô phỏng và kiểm tra bổ sung qua HTTP với MongoDB cách ly; email được giữ trong môi trường thử.',['Đăng ký tài khoản mới với mật khẩu xác nhận khớp.','Kiểm tra tài khoản chờ xác thực, bản băm mật khẩu và mã xác thực được lưu.'],'Tạo tài khoản chờ xác thực, lưu bản băm và gửi yêu cầu chuyển mã xác thực.','Kiểm thử mô phỏng nhận đủ lời gọi; kiểm tra bổ sung xác nhận trạng thái chờ xác thực và đối chiếu được các bản băm. Không gửi thư ra hộp thư thật.'),
11:custom(11,'Kiểm thử quản trị viên tự hạ quyền của mình.','Kiểm thử tại tầng dịch vụ và qua API quản lý người dùng với tài khoản quản trị thử.',['Yêu cầu đổi vai trò của chính tài khoản quản trị thành học viên.','Kiểm tra kết quả từ chối và vai trò còn lưu.'],'Không cho quản trị viên tự hạ quyền.','Cả kiểm thử dịch vụ và yêu cầu HTTP đều bị từ chối; tài khoản quản trị giữ vai trò cũ.'),
12:custom(12,'Kiểm thử đổi vai trò và thu hồi mã làm mới phiên cũ.','Tài khoản đích đã tồn tại; dùng kiểm thử dịch vụ và luồng API quản lý người dùng trên MongoDB cách ly.',['Quản trị viên đổi vai trò tài khoản đích.','Đối chiếu dữ liệu đã lưu và thử làm mới bằng phiên cấp trước khi đổi vai trò.'],'Vai trò mới được lưu và mã làm mới phiên cũ bị thu hồi.','Kiểm thử dịch vụ yêu cầu thu hồi đúng tài khoản; kiểm tra HTTP lưu vai trò mới và từ chối làm mới bằng phiên cũ.'),
25:None,
35:None,
38:None,
43:custom(43,'Kiểm thử xem trước giá, giới hạn giảm và tái sử dụng đơn chờ.','MongoDB cách ly; khóa có giá cơ sở 500.000đ; dịch vụ thanh toán được mô phỏng.',['Xem trước mã giảm 10% và gửi lại yêu cầu tạo cùng đơn chờ.','Kiểm tra riêng mức giảm 50% có trần 100.000đ và mức giảm cố định 999.999đ.'],'Xem trước chưa giữ lượt; tạo lại dùng cùng đơn và lượt. Giảm theo phần trăm phải chịu trần; tiền thanh toán không dưới 2.000đ.','Mã 10% cho số tiền 450.000đ và một lượt giữ cho cùng đơn. Phép kiểm tra bổ sung ghi mức giảm theo trần là 100.000đ; mức cố định được giới hạn còn 498.000đ, để lại 2.000đ.'),
46:custom(46,'Kiểm thử đổi mã giảm giá trên đơn chờ.','MongoDB cách ly; hai mã thuộc cùng chương trình còn lượt, học viên chưa có quyền học.',['Tạo đơn với mã thứ nhất rồi đổi sang mã thứ hai.','Đối chiếu trạng thái đơn, lượt cũ và mã gắn với lượt mới.'],'Đơn cũ bị hủy, lượt cũ được trả; lượt đang giữ thuộc đúng mã và đơn mới.','Đơn cũ bị hủy; bản ghi lượt cũ đã hoàn trả, bản ghi mới đang giữ và gắn đúng mã thứ hai cùng đơn mới.'),
47:custom(47,'Kiểm thử thông báo thanh toán trùng khi cấp quyền học.','Kiểm tra lượt mã trên MongoDB và kiểm tra bổ sung với dịch vụ cấp quyền học thật trong cơ sở dữ liệu cách ly; xác minh thông báo thanh toán được mô phỏng.',['Gửi đồng thời hai thông báo thành công có cùng mã tham chiếu.','Kiểm tra kết quả từng lượt xử lý, số giao dịch, lượt mã và bản đăng ký học được lưu.'],'Thông báo lặp được xử lý an toàn, không phát sinh lỗi; chỉ một giao dịch, một lượt mã đã dùng và một quyền học tương ứng.','Kiểm thử dùng thành phần cấp quyền mô phỏng đạt. Khi dùng chức năng cấp quyền thật, chỉ có một đăng ký và một giao dịch thành công, nhưng một lượt xử lý báo lỗi trùng đăng ký. Chưa đáp ứng yêu cầu xử lý lặp an toàn.',status='Không đạt'),
55:None,
56:None,
60:custom(60,'Kiểm thử định dạng, quyền tải ảnh và xóa tệp an toàn.','Kiểm thử phần xử lý tệp và kiểm tra bổ sung ảnh PNG hoàn chỉnh qua HTTP; chỉ dùng tệp thử.',['Đối chiếu đầu nhận dạng ảnh/video và các yêu cầu xóa không an toàn.','Tải ảnh đại diện hợp lệ, tải ảnh khóa học bằng học viên và gửi tệp giả định dạng.'],'Nhận đúng định dạng, bỏ qua xóa vượt phạm vi; ảnh đại diện hợp lệ được lưu, học viên không được tải ảnh khóa học, tệp giả bị từ chối.','Kiểm thử phần xử lý đạt. Ảnh PNG tải qua HTTP được lấy lại đúng dữ liệu và đã dọn sau kiểm tra; yêu cầu tải ảnh khóa học của học viên nhận 403, tệp giả nhận 400. Chưa kiểm tra tải và phát video hoàn chỉnh.')
}
for old in range(1,67):
 vals=data(oldcase[old]);item={'old':old,'values':vals,'req':tx(oldscenario[old+3].findall('w:tc',N)[0]),'title':vals[2][0]}
 if old in splits:rows.extend(splits[old]);continue
 if updates.get(old):item=updates[old]
 if old==25: item['values'][2]=['Kiểm thử xem thử bài học của giảng viên mà không lưu tiến độ.'];item['title']=item['values'][2][0]
 if old==35:
  item['values'][3].append('3. Kiểm tra bổ sung thông báo thanh toán 499.999đ cho đơn cần 500.000đ bằng chức năng xử lý thật và MongoDB cách ly.')
  item['values'][4][0]+=' Khoản tiền chưa đủ không được hoàn tất đơn hoặc cấp quyền học.'
  item['values'][5][0]+=' Kiểm tra bổ sung khoản thiếu 1đ giữ đơn chưa hoàn tất và không có đăng ký học.'
 if old==38:item['title']='Kiểm thử bộ lọc và đếm đơn hủy, hết hạn phía quản trị.';item['values'][2]=[item['title']]
 if old==56:
  item['values'][3].append('3. Kiểm tra ngữ cảnh hội thoại theo chủ tài khoản, thời hạn và việc tra cứu tiếp danh sách đã lọc.')
  item['values'][5][0]+=' Các kiểm thử ngữ cảnh cũng tách mã hội thoại theo chủ tài khoản, kiểm tra thời hạn và giữ bộ lọc khi xem tiếp danh sách.'
 rows.append(item)

def new(mid,title,req,condition,steps,expected,actual):
 state='Đạt' if results[mid]['status']=='passed' else 'Không đạt'
 return custom(1,title,condition,steps,expected,actual,req,state)|{'old':None,'new':mid}
rows += [
new('M01','Kiểm thử xác minh email và giới hạn mã OTP.','UC01','Máy chủ thử và MongoDB cách ly; mã email được giữ trong môi trường thử, không gửi thư thật.',['Đăng ký mới; thử mã sai, quá số lần, hết hạn và gửi lại quá sớm.','Điều chỉnh mốc dữ liệu thử để gửi lại, xác minh đúng rồi dùng lại mã đã sử dụng.'],'Các mã hoặc yêu cầu không hợp lệ bị từ chối; mã đúng kích hoạt tài khoản và không dùng lại được.','Tài khoản chờ xác thực được kích hoạt bằng mã đúng; mã sai, hết hạn, quá năm lần thử, đã dùng và gửi lại sớm đều bị từ chối.'),
new('M02','Kiểm thử đăng nhập và trạng thái tài khoản qua HTTP.','UC02','Các tài khoản thử đang hoạt động, chờ xác thực hoặc bị khóa trong MongoDB cách ly.',['Đăng nhập bằng mật khẩu sai và tài khoản chưa đủ điều kiện.','Đăng nhập bằng thông tin đúng rồi yêu cầu thông tin tài khoản.'],'Từ chối mật khẩu sai và tài khoản chưa được phép; tài khoản hợp lệ có phiên truy cập.','Mật khẩu sai, tài khoản chờ xác thực và bị khóa nhận 401; đăng nhập hợp lệ và xem thông tin tài khoản nhận 200.'),
new('M03','Kiểm thử khôi phục mật khẩu và thu hồi phiên cũ.','UC03','Tài khoản thử có phiên đang hoạt động; mã đặt lại mật khẩu được giữ trong môi trường thử.',['Yêu cầu khôi phục; thử mã sai và mã dành cho đăng ký.','Đặt mật khẩu mới bằng mã đúng rồi thử mật khẩu cũ và mã làm mới phiên cũ.'],'Chỉ mã đúng mục đích được chấp nhận; mật khẩu và thông tin duy trì phiên cũ không còn dùng được.','Mã sai và sai mục đích bị từ chối; mật khẩu mới đăng nhập được, mật khẩu cũ và mã làm mới cũ bị từ chối.'),
new('M04','Kiểm thử cập nhật hồ sơ cá nhân theo quyền.','UC04','Hai tài khoản học viên khác nhau; kiểm tra HTTP với dữ liệu thật trong cơ sở dữ liệu thử.',['Cập nhật họ tên, nghề nghiệp của tài khoản đang đăng nhập.','Thử tự sửa vai trò và nhập ngày sinh sai; đối chiếu hồ sơ người khác.'],'Chỉ dữ liệu hợp lệ của chính tài khoản được lưu; không được tự sửa vai trò hoặc ảnh hưởng hồ sơ khác.','Hồ sơ của người gửi được cập nhật; hai yêu cầu không hợp lệ nhận 400 và hồ sơ người khác giữ nguyên.'),
new('M05','Kiểm thử đổi mật khẩu và thu hồi các phiên đăng nhập cũ.','UC04','Tài khoản thử có hai phiên độc lập đang hoạt động; kiểm tra HTTP và bản ghi phiên trên MongoDB.',['Thử đổi mật khẩu bằng mật khẩu hiện tại sai, sau đó thực hiện bằng thông tin đúng.','Dùng mã làm mới của phiên hiện tại và phiên thứ hai để tiếp tục phiên sau đổi mật khẩu.'],'Mật khẩu hiện tại sai bị từ chối; đổi thành công phải thu hồi thông tin duy trì tất cả phiên cũ, yêu cầu đăng nhập lại.','Đổi bằng mật khẩu sai bị từ chối, đổi đúng thành công. Tuy nhiên hai bản ghi phiên cũ chưa bị thu hồi; cả hai yêu cầu làm mới vẫn nhận 200. Mã truy cập cũ cũng còn dùng được trong thời hạn của nó.'),
new('M06','Kiểm thử thông báo và đánh dấu đã đọc theo tài khoản.','UC05','Hai tài khoản đều có thông báo chưa đọc trong cơ sở dữ liệu thử.',['Lấy danh sách và số thông báo chưa đọc bằng tài khoản thứ nhất.','Đánh dấu tất cả đã đọc và đối chiếu thông báo của cả hai tài khoản.'],'Chỉ trả thông báo của người gửi; đánh dấu đã đọc không ảnh hưởng tài khoản khác.','Danh sách chỉ có một thông báo của tài khoản đang đăng nhập. Thông báo này được đánh dấu đã đọc; thông báo người khác vẫn chưa đọc.'),
new('M07','Kiểm thử tra cứu chứng chỉ công khai.','UC07','Chứng chỉ được tạo thật sau khi hoàn thành khóa trong dữ liệu thử.',['Tra cứu công khai bằng mã viết thường.','Tra cứu mã không tồn tại và đối chiếu thông tin người học, khóa học.'],'Mã hợp lệ được chuẩn hóa và trả đúng chứng chỉ; mã không tồn tại bị từ chối.','Mã viết thường tra cứu được chứng chỉ hợp lệ cùng khóa học tương ứng; mã không tồn tại nhận 404.'),
new('M08','Kiểm thử lưu, xem và tải chứng chỉ hoàn thành.','UC13','Học viên đã hoàn thành khóa thử qua HTTP; dịch vụ chứng chỉ và MongoDB chạy thật.',['Gửi lại yêu cầu hoàn thành; kiểm tra số chứng chỉ và danh sách theo hai tài khoản.','Mở trang chứng chỉ trên trình duyệt và tải PDF để kiểm tra tệp.'],'Chỉ có một chứng chỉ cho học viên và khóa; danh sách riêng được cách ly, tệp PDF tải được.','MongoDB chỉ lưu một chứng chỉ; tài khoản khác không thấy trong danh sách riêng. Trình duyệt tải được tệp PDF hợp lệ; ảnh trang chứng chỉ và tệp tải được lưu làm bằng chứng.'),
new('M09','Kiểm thử hoàn thành bài đọc và bài đọc có trắc nghiệm.','UC11, UC12','Khóa miễn phí gồm một bài đọc và một bài đọc có một câu trắc nghiệm; dữ liệu học tập lưu thật.',['Đăng ký, thử mở bài thứ hai trước rồi xác nhận hoàn thành bài đọc đầu.','Nộp đáp án sai rồi đúng cho bài thứ hai và kiểm tra tiến độ.'],'Bài sau chỉ mở khi bài trước hoàn thành; trắc nghiệm sai chưa hoàn tất, đúng đưa tiến độ lên 100%.','Truy cập sớm bị từ chối; hoàn thành bài đọc mở bài tiếp. Đáp án sai chưa đạt, đáp án đúng hoàn tất khóa và tạo chứng chỉ thật.'),
new('M10','Kiểm thử đặt câu hỏi, phản hồi và lượt thích.','UC15','Học viên đã đăng ký và mở bài trong khóa thử; có tài khoản khác chưa đăng ký.',['Đăng câu hỏi, phản hồi câu hỏi, thích rồi bỏ thích bình luận.','Thử gửi bình luận bằng tài khoản chưa tham gia khóa.'],'Thao tác hợp lệ được lưu đúng bài; người chưa đăng ký không được gửi bình luận.','Câu hỏi và phản hồi được tạo, thao tác thích/bỏ thích thành công; tài khoản chưa đăng ký nhận 403.'),
new('M11','Kiểm thử tạo khóa học và phân công giảng viên.','UC17','Dùng tài khoản quản trị, học viên và giảng viên thử đang hoạt động.',['Học viên thử tạo khóa học.','Quản trị viên tạo khóa Pro có giá và giảng viên phụ trách; đối chiếu bản ghi lưu.'],'Chỉ quản trị viên được tạo; khóa mới ở trạng thái nháp với đúng giá và giảng viên.','Học viên nhận 403; quản trị viên tạo thành công khóa nháp có giá gốc 600.000đ, giá ưu đãi 500.000đ và đúng giảng viên được chọn.'),
new('M12','Kiểm thử xác nhận thanh toán thủ công theo trạng thái đơn.','UC22','MongoDB cách ly; liên kết thanh toán được mô phỏng, chức năng cấp quyền học chạy thật.',['Học viên thử xác nhận; quản trị viên xác nhận đơn chờ, đơn hết hạn và thử xác nhận đơn đã hủy.','Gửi lại xác nhận đơn đã hoàn tất; đối chiếu giao dịch, người xác nhận và quyền học.'],'Học viên và đơn đã hủy bị từ chối; đơn đủ điều kiện được hoàn tất, lưu người xác nhận và không cấp trùng quyền.','Học viên nhận 403, đơn đã hủy nhận 400; đơn chờ và hết hạn được xác nhận. Giao dịch lưu phương thức thủ công cùng người xác nhận; gửi lại không tạo đăng ký học thứ hai.'),
new('M13','Kiểm thử tạo, khóa, mở khóa và đổi quyền tài khoản quản lý.','UC23','Dùng API quản lý hiện tại với tài khoản thử; dữ liệu tách khỏi hệ thống đang sử dụng.',['Thử tạo tài khoản bằng học viên; quản trị viên tạo, khóa, mở khóa và đổi vai trò tài khoản đích.','Thử tự khóa, tự hạ quyền quản trị; kiểm tra phiên cấp trước khi khóa hoặc đổi vai trò.'],'Chỉ quản trị viên được quản lý; không được tự khóa/hạ quyền; thay đổi cần thu hồi phiên phải được thực hiện đúng.','Học viên bị từ chối; các thao tác quản lý hợp lệ lưu đúng. Tự khóa và tự hạ quyền bị chặn; mã làm mới cấp trước khi khóa hoặc đổi vai trò bị từ chối.')
]
assert len(rows)==83
for j,x in enumerate(rows,1):
 x['id']=f'KT{j:02}';x['scenario']=f'TS_{j:02}';x['values'][0]=[x['id']];x['values'][1]=[x['scenario']]
 if x['old'] in [4,9,25,38,60] or 'new' in x or x['old'] in splits or x['old'] in [3,11,12,35,43,46,47]:x['scenario_title']=x['title']
 else:x['scenario_title']=tx(oldscenario[x['old']+3].findall('w:tc',N)[2])
 mapping.append({k:x.get(k) for k in ['id','scenario','old','new','req','title']})
# Existing table definitions and row/cell/paragraph/run formats are cloned in place.
for row in oldcase[1:]:cases.remove(row)
for x in rows:
 row=deepcopy(oldcase[x['old'] or 1]);
 for c,texts in zip(row.findall('w:tc',N),x['values']):cell(c,texts)
 cases.append(row)
for row in oldscenario[4:]:scenarios.remove(row)
for x in rows:
 row=deepcopy(oldscenario[x['old']+3 if x['old'] else 4]);
 for c,t in zip(row.findall('w:tc',N),[x['req'],x['scenario'],x['scenario_title'],'1']):cell(c,[t])
 scenarios.append(row)
total=deepcopy(oldscenario[-1]);cell(total.findall('w:tc',N)[-1],['83']);scenarios.append(total)
cell(oldscenario[2].findall('w:tc',N)[1],['10/12/2026'])
for row in oldsummary[1:]:summary.remove(row)
for x in rows:
 passed=x['values'][6]==['Đạt'];row=deepcopy(oldsummary[1 if passed else 65])
 for c,t in zip(row.findall('w:tc',N),[x['scenario'],x['scenario_title'],'1','1' if passed else '0','0' if passed else '1']):cell(c,[t])
 summary.append(row)
total=deepcopy(oldsummary[-1]);
for c,t in zip(total.findall('w:tc',N),['Tổng cộng','-','83','81','2']):cell(c,[t])
summary.append(total)
# Copied paragraphs receive fresh Word identities on opening; retain all styling.
for table in [scenarios,cases,summary]:
 for el in table.iter():
  for key in list(el.attrib):
   if key.endswith('}paraId') or key.endswith('}textId'):del el.attrib[key]
assert sum(x['values'][6]==['Đạt'] for x in rows)==81
prose={
1518:'•Kiểm tra đăng ký, xác minh mã OTP và khôi phục mật khẩu; email được tiếp nhận trong môi trường thử để không gửi thư thật (UC01, UC03).',
1519:'•Kiểm tra đăng nhập, duy trì và khôi phục phiên, thu hồi mã khi đăng xuất và xử lý phiên sau thay đổi thông tin bảo mật (UC02).',
1524:'•Kiểm tra học tuần tự với video, bài đọc và trắc nghiệm; lưu tiến độ, tạo chứng chỉ, tra cứu công khai và tải PDF. Kiểm thử mô phỏng được phân biệt với kiểm tra HTTP và dữ liệu lưu thật (UC07, UC11, UC12, UC13).',
1529:'•Kiểm tra đơn hàng, giao dịch, thông báo thanh toán lặp và xác nhận thủ công theo quyền quản lý, trạng thái đơn (UC10, UC22).',
1530:'•Kiểm tra tạo tài khoản, đổi vai trò, khóa/mở khóa và các giới hạn tự thao tác trên tài khoản quản trị (UC23).',
1556:'•Quy định về trạng thái Chưa đánh giá: Nội dung chưa thực hiện hoặc chưa đủ bằng chứng được ghi Chưa đánh giá, không tính là đạt hay không đạt. Kiểm thử mô phỏng chỉ xác nhận phần đã thử. Ca đã chạy nhưng không đáp ứng tiêu chí phải được ghi Không đạt, kể cả khi các kiểm thử tự động liên quan vẫn thành công.',
1583:'–Dịch vụ gửi email được thay bằng bộ tiếp nhận mã trong môi trường thử; payOS được mô phỏng và không phát sinh chuyển tiền. Chatbot được kiểm tra bằng các bộ kiểm thử tự động, không gọi mô hình AI thật. Những kiểm tra tích hợp mới sử dụng chức năng nghiệp vụ thật với MongoDB cách ly.',
1621:'Bảng 4.3 trình bày 83 trường hợp kiểm thử đại diện, từ KT01 đến KT83, liên kết lần lượt với TS_01 đến TS_83 trong Bảng 4.2. So với bộ trước, ba trường hợp ghép mục tiêu được tách thành bảy trường hợp và bổ sung 13 trường hợp cho các nghiệp vụ còn thiếu. Mỗi trường hợp ghi rõ điều kiện, thao tác, kết quả mong đợi, kết quả thực nhận và mức đánh giá; số trường hợp đại diện không đồng nhất với số kiểm thử tự động trong mã nguồn.',
1634:'Đợt kiểm thử ngày 10/12/2026 ghi nhận 81 trong 83 trường hợp đại diện đạt và hai trường hợp không đạt: KT49 về xử lý thông báo thanh toán đồng thời khi cấp quyền học thật, KT75 về thu hồi phiên sau đổi mật khẩu trong hồ sơ. Kết quả không đạt được giữ theo yêu cầu đã xác định, không loại bỏ khỏi thống kê.'
}
for idx,text in prose.items():assert start<idx<end;put(original[idx],text)
def append_after(anchor,texts,sample):
 pos=b.index(anchor)+1
 for t in texts:
  p=deepcopy(sample);put(p,t)
  for e in p.iter():
   for k in list(e.attrib):
    if k.endswith('}paraId') or k.endswith('}textId'):del e.attrib[k]
  b.insert(pos,p);pos+=1
append_after(original[1519],['•Kiểm tra cập nhật hồ sơ, đổi mật khẩu, danh sách thông báo và đánh dấu đã đọc theo tài khoản (UC04, UC05).'],original[1518])
append_after(original[1634],[
'Các bộ kiểm thử tự động hiện có chạy lại với 197 kết quả đạt, gồm 171 ở bộ máy chủ và 26 ở bộ giao diện. Trong 171 kiểm thử máy chủ có 15 kiểm thử tích hợp MongoDB; không cộng các ca này thêm lần nữa. Năm mốc HTTP và trình duyệt tương ứng KT66–KT70 đều đạt trên bản dựng hiện tại. Các kiểm tra tích hợp và trình duyệt bổ sung được lưu riêng, không cộng thành ca Vitest hoặc dùng để quy đổi số trường hợp đại diện.',
'Ở KT49, cơ sở dữ liệu bảo toàn một giao dịch thành công và một đăng ký học, nhưng một trong hai lượt xử lý thanh toán đồng thời báo lỗi trùng đăng ký. Nguyên nhân là hai lượt cùng kiểm tra chưa có quyền học rồi cùng tạo đăng ký; ràng buộc duy nhất ngăn dữ liệu trùng nhưng luồng xử lý chưa giải quyết xung đột này an toàn. Cần xử lý việc cấp quyền theo nguyên tắc nhận lại yêu cầu không phát sinh kết quả mới và kiểm tra lại đồng thời sau khắc phục. Ảnh hưởng chủ yếu là độ tin cậy của xử lý thông báo, chưa ghi nhận hai quyền học cho cùng tài khoản và khóa.',
'Ở KT75, đổi mật khẩu trong hồ sơ chỉ cập nhật mật khẩu, chưa thu hồi thông tin duy trì các phiên đã cấp. Cả phiên hiện tại và phiên thứ hai vẫn làm mới được sau đổi mật khẩu; mã truy cập cũ còn được chấp nhận trong thời hạn của nó. Luồng khôi phục mật khẩu có thu hồi mã làm mới và đã được kiểm chứng riêng, nên không thể dùng kết quả đó để thay thế cho đổi mật khẩu trong hồ sơ. Đây là vấn đề bảo mật có mức ưu tiên cao.',
'Phương án khắc phục được đề xuất là thu hồi mã làm mới của toàn bộ phiên sau khi đổi mật khẩu thành công, yêu cầu đăng nhập lại ở phiên hiện tại và các thiết bị khác. Nếu cần chấm dứt ngay hiệu lực của mã truy cập đã cấp, phải bổ sung cơ chế đối chiếu trạng thái phiên hoặc phiên bản bảo mật của tài khoản. Khi được phép sửa chương trình, cần sao lưu, ghi nhận thay đổi và kiểm thử hồi quy đăng nhập, đăng xuất, khôi phục mật khẩu, duy trì phiên và đổi quyền. Trong đợt này mã nguồn ứng dụng được giữ nguyên, do đó hai lỗi chưa được khắc phục và chưa có kết quả sau sửa.',
'Email thực nhận qua dịch vụ SMTP, giao dịch ngân hàng/payOS thật và chất lượng phản hồi của mô hình AI thật chưa được kiểm thử trong đợt này. Kiểm tra video bổ sung gửi tiến độ qua HTTP, không chứng minh trải nghiệm phát video thực tế. Khả năng chịu tải, thiết bị di động thật, sao lưu và phục hồi vận hành chưa được đánh giá đầy đủ; kết quả đạt của các ca đã chạy không được suy rộng sang các nội dung này.',
'Bằng chứng được lưu tại docs/report-work/20261210-ch4-execution, gồm kết quả tự động, nhật ký HTTP, kết quả kiểm tra bổ sung, ảnh và số đo trình duyệt, tệp chứng chỉ PDF, ánh xạ mã ca và bản ghi lỗi. Các lần hiệu chỉnh bộ kiểm tra được giữ riêng; lỗi xử lý thông báo thanh toán được tái hiện với học liệu và chức năng cấp quyền thật, không bị thay bằng kết quả của bộ kiểm thử mô phỏng.'
],original[1634])
# No content or formatting edits outside Chapter 4.
for idx,e in enumerate(original):
 if idx<start or idx>=end:assert E.tostring(e)==snap[idx],idx
for xpath in ['.//w:drawing','.//w:sectPr']:
 before=E.fromstring(ZipFile(P/'source.docx').read('word/document.xml'))
 assert [shape(e) for e in before.xpath(xpath,namespaces=N)]==[shape(e) for e in r.xpath(xpath,namespaces=N)]
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for inf in infos:z.writestr(inf,parts[inf.filename])
(P/'case-mapping.json').write_text(json.dumps(mapping,ensure_ascii=False,indent=2),encoding='utf8')
(P/'final-cases.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
(P/'document-validation.json').write_text(json.dumps({'representative_cases':83,'passed':81,'failed':2,'failed_ids':['KT49','KT75'],'source_code_modified':False,'outside_chapter4_preserved':True,'table_column_counts':[len(t.findall('w:tr',N)[-2].findall('w:tc',N)) for t in tables],'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest()},indent=2),encoding='utf8')
print('Built 83 representative cases: 81 passed, 2 failed. Outside chapter 4 unchanged.')
