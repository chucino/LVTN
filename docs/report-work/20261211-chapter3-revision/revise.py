from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
from PIL import Image
import json,hashlib
P=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','a':'http://schemas.openxmlformats.org/drawingml/2006/main','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','pic':'http://schemas.openxmlformats.org/drawingml/2006/picture'}
W='{'+N['w']+'}'
def tx(x):return ''.join(x.xpath('.//w:t/text()',namespaces=N))
def put(x,t):
 ts=x.xpath('.//w:t',namespaces=N);assert ts
 if len(ts)>1 and (ts[0].text or '').endswith(':') and len(ts[0].text)<25 and ':' in t:
  prefix,rest=t.split(':',1);ts[0].text=prefix+':';ts[1].text=rest;ts[1].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
  for z in ts[2:]:z.text=''
  return
 ts[0].text=t;ts[0].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
 for z in ts[1:]:z.text=''
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);old=list(b)
edits={
904:'Ngoài MongoDB, máy chủ kết nối dịch vụ thư điện tử qua SMTP để gửi mã xác minh dùng một lần (OTP) và kết nối payOS để tạo, đối soát thanh toán. Chatbot sử dụng LangChain và LangGraph để điều phối việc tra cứu, đồng thời kết nối mô hình AI theo cấu hình. Hình ảnh, video và tài liệu tải lên được lưu tại máy chủ; cơ sở dữ liệu lưu đường dẫn và thông tin mô tả tệp.',
905:'Trình duyệt trao đổi dữ liệu với máy chủ qua các giao diện lập trình ứng dụng (API), có tiền tố chung là /api/v1. Danh sách khóa học công khai chỉ hiển thị những khóa đã được duyệt. Khi tạo đơn mua khóa Pro, máy chủ xác định giá và kiểm tra mã giảm giá trước khi liên hệ payOS. Riêng chatbot truyền phản hồi từng phần bằng cơ chế sự kiện do máy chủ gửi (SSE), giúp giao diện cập nhật nội dung trong quá trình xử lý.',
917:'Ở máy chủ, bộ phận tiếp nhận yêu cầu chuyển dữ liệu đã kiểm tra đến bộ phận xử lý nghiệp vụ, sau đó truy cập MongoDB thông qua Mongoose. Ở giao diện, mỗi trang kết hợp các thành phần hiển thị và dịch vụ gọi API. Pinia quản lý trạng thái đăng nhập dùng chung; dữ liệu riêng của từng màn hình được quản lý tại màn hình hoặc phần xử lý liên quan.',
934:'Axios gửi các yêu cầu dữ liệu JSON, gắn mã truy cập và phối hợp làm mới phiên đăng nhập. Chatbot sử dụng Fetch API để đọc từng phần phản hồi SSE; người dùng có thể dừng nhận phản hồi đang diễn ra. Hộp chat hiển thị tiến trình, nội dung, nguồn dữ liệu và liên kết điều hướng, đồng thời được ẩn trên các trang xác thực.',
939:'NestJS chia ứng dụng thành các nhóm chức năng tài khoản, khóa học, đăng ký học, chứng chỉ, đơn hàng, mã giảm giá, hỏi đáp, đánh giá, tải tệp và chatbot. Máy chủ kiểm tra dữ liệu đầu vào, danh tính và vai trò trước khi xử lý yêu cầu; từng nghiệp vụ tiếp tục kiểm tra quyền sở hữu, khóa được phân công và trạng thái dữ liệu. Chẳng hạn, giảng viên chỉ được biên soạn khóa học do mình phụ trách. Với chatbot, quyền tra cứu được xác định từ thông tin tài khoản hiện hành trong cơ sở dữ liệu, không dựa vào lời khai trong câu hỏi.',
944:'Mongoose mô tả cấu trúc dữ liệu và hỗ trợ truy cập MongoDB. Chương, bài học và câu hỏi được lưu trong dữ liệu khóa học; tiến độ học tập và giao dịch được lưu riêng để thuận tiện truy vấn. Các chỉ mục duy nhất ngăn việc tạo trùng đăng ký học, chứng chỉ, mã tham chiếu giao dịch và lượt giữ mã giảm giá. Ngữ cảnh hội thoại được lưu với chỉ mục hết hạn để MongoDB dọn dữ liệu sau thời hạn lưu trữ.',
964:'Đối với câu hỏi hướng dẫn sử dụng, hệ thống chuẩn hóa câu hỏi và đối chiếu từ khóa với các tài liệu hướng dẫn có sẵn. Những tài liệu đáp ứng điều kiện khớp được xếp theo mức độ phù hợp để chọn nguồn trả lời. Cách lựa chọn này dựa trên từ khóa, không phải phép đo mức độ hiểu câu hỏi hay độ chính xác của câu trả lời.',
966:'Khi mở rộng tìm kiếm, hệ thống vẫn giữ các điều kiện về quyền truy cập, loại khóa học và kết quả cần loại trừ. Từ tập khóa học ứng viên, hệ thống chọn tối đa ba khóa phù hợp; các kết quả cùng mức ưu tiên có thứ tự ổn định.',
967:'Cơ chế tra cứu sử dụng quy tắc lựa chọn tài liệu và xếp hạng khóa học đã cài đặt trong NextCode, chưa sử dụng vector nhúng hoặc cơ sở dữ liệu vector. Máy chủ kiểm chứng nguồn trước khi định dạng câu trả lời và truyền dần qua SSE. Mô hình AI vẫn có thể hiểu chưa đúng ý định câu hỏi, nên việc kiểm tra nguồn không đồng nghĩa mọi truy vấn đều được trả lời đúng mong muốn.',
1219:'Luồng bắt đầu khi khách nhập thông tin đăng ký. Tài khoản được lưu ở trạng thái chờ xác minh email; mã OTP phải đúng mục đích, còn hạn, chưa dùng và chưa vượt giới hạn thử. Khi xác minh thành công, hệ thống kích hoạt tài khoản và cấp phiên đăng nhập.',
1226:'Máy chủ kiểm tra dữ liệu, chuẩn hóa email và xác định tài khoản đã tồn tại hay chưa. Mật khẩu được bảo vệ bằng hàm băm Argon2. Với yêu cầu hợp lệ, hệ thống tạo hoặc cập nhật tài khoản đang chờ theo điều kiện cho phép, lưu bản băm mã OTP và gửi mã qua email. Khi xác minh hợp lệ, mã được đánh dấu đã dùng, tài khoản được kích hoạt và người dùng có thể vào hệ thống.',
1227:'Trang đăng ký phân biệt bước nhập thông tin tài khoản với bước nhập mã nhận qua email. Nếu yêu cầu gửi lại mã, máy chủ kiểm tra khoảng thời gian chờ trước khi thay mã cũ bằng mã mới. Gửi lại mã không phải là bước xác minh; người dùng vẫn phải nhập mã mới để hoàn tất đăng ký.',
1234:'Mã đăng ký và mã khôi phục mật khẩu được kiểm tra theo hai mục đích riêng, không dùng thay thế cho nhau. Thời hạn, giới hạn nhập sai và khoảng cách gửi lại mã đăng ký được lấy từ cấu hình máy chủ. Luồng khôi phục mật khẩu được trình bày tại mục 3.4.11.',
1246:'Sau khi xác minh email, mật khẩu và trạng thái tài khoản, máy chủ cấp mã truy cập và mã làm mới phiên. Mã truy cập cho phép gọi API trong thời hạn hiệu lực và được giao diện giữ trong bộ nhớ. Mã làm mới được lưu trong cookie HttpOnly, nghĩa là mã lệnh trên trang không đọc trực tiếp được cookie này; trình duyệt gửi cookie khi thực hiện yêu cầu phù hợp.',
1247:'Khi nhận lỗi chưa xác thực, giao diện thử làm mới phiên nếu yêu cầu đó chưa được thử lại. Các yêu cầu đang chờ dùng chung một lần làm mới, sau đó mỗi yêu cầu ban đầu chỉ được gửi lại tối đa một lần. Máy chủ kiểm tra mã làm mới và trạng thái tài khoản, thu hồi mã cũ trước khi cấp mã mới. Nếu phát hiện tái sử dụng mã đã thu hồi, hệ thống thu hồi toàn bộ mã làm mới của tài khoản.',
1248:'Máy chủ kiểm tra xác thực, vai trò và quyền đối với dữ liệu của từng nghiệp vụ. Giảng viên chỉ được biên soạn khóa phụ trách; học viên phải có quyền học để truy cập bài học. Kiểm tra điều hướng trên giao diện không thay thế phân quyền tại máy chủ. Thu hồi mã làm mới ngăn tiếp tục gia hạn phiên, nhưng không tự làm mã truy cập đã cấp mất hiệu lực ngay lập tức.',
1266:'Với khóa miễn phí đã công bố, máy chủ kiểm tra người đăng ký có vai trò học viên và chưa đăng ký khóa đó. Hệ thống tạo quyền học và tiến độ ban đầu: mở bài đầu tiên, các bài sau chờ điều kiện học tiếp. Yêu cầu đăng ký trùng bị từ chối và giữ dữ liệu hiện có. Khóa Pro được cấp quyền học qua quy trình hoàn tất đơn hàng, không qua đăng ký miễn phí.',
1292:'Quản trị viên tạo khóa học ban đầu, xác định loại khóa, giá, mô tả và phân công giảng viên. Giảng viên biên soạn chương, bài, tài liệu và câu hỏi trong khóa được giao. Khi đổi thứ tự, hệ thống kiểm tra danh sách vẫn đầy đủ các chương hoặc bài hiện có. Tổng số chương, bài và thời lượng được tính từ nội dung đã lưu.',
1293:'Trước khi gửi duyệt và phê duyệt, hệ thống kiểm tra thông tin khóa cùng cấu trúc nội dung. Chẳng hạn, khóa phải có chương, mỗi chương có bài, giá phù hợp loại khóa và bài có video có thời lượng hợp lệ. Các điều kiện bắt buộc được phân biệt với gợi ý bổ sung ghi chép, tóm tắt cho bài Pro. Nếu chưa đủ điều kiện phê duyệt, khóa chưa được công bố; quản trị viên có thể từ chối hoặc người có quyền thu hồi về nháp để bổ sung.',
1301:'Mỗi lần chuyển trạng thái đều được kiểm tra quyền và trạng thái hiện tại. Nếu dữ liệu đã thay đổi bởi thao tác khác, yêu cầu không được cập nhật theo trạng thái cũ và giao diện cần tải lại. Chỉ khóa đã duyệt mới xuất hiện công khai. Giảng viên được biên soạn khóa phụ trách khi ở trạng thái nháp hoặc đã duyệt theo quy định; sửa khóa đã duyệt sẽ đưa khóa về nháp để xét duyệt lại. Quy tắc tự chuyển về nháp này không áp dụng chung cho mọi chỉnh sửa của quản trị viên.',
1302:'Khu vực quản lý có thanh điều hướng và vùng làm việc chính. Giảng viên tìm kiếm, lọc các khóa được phân công, mở màn hình biên soạn hoặc theo dõi danh sách học viên cùng tiến độ theo khóa. Các chức năng quản lý người dùng, xét duyệt, đơn hàng và mã giảm giá được hiển thị theo quyền của từng vai trò.',
1327:'Khi mua khóa Pro, máy chủ kiểm tra trạng thái công bố, giá và việc học viên đã có quyền học hay chưa. Học viên có thể chọn mã được gợi ý hoặc nhập mã. Xem trước chỉ kiểm tra và tính giá; khi tạo đơn, hệ thống kiểm tra lại, lưu các khoản tiền và chính sách giảm giá tại thời điểm áp dụng, đồng thời giữ lượt mã nếu có. Đơn chờ còn phù hợp có thể được dùng lại; thay đổi lựa chọn mã cần xử lý đơn chờ cũ trước.',
1329:'Khi khoản thanh toán hợp lệ và đủ tiền được xác nhận, máy chủ ghi giao dịch, kiểm tra lượt mã, ghi nhận đã dùng mã, hoàn tất đơn và cấp quyền học. Các ràng buộc dữ liệu ngăn trùng mã tham chiếu giao dịch và đăng ký cùng khóa. Nếu tiền đến sau khi lượt mã đã được trả, hệ thống ghi nhận cần đối soát và chưa tự cấp quyền học. Các bước được xử lý nối tiếp, chưa nằm trong một giao dịch cơ sở dữ liệu nhiều tài liệu; khả năng chống trùng không có nghĩa toàn bộ quy trình là một cập nhật nguyên tử.',
1330:'Quản trị viên và kế toán được quản lý đơn hàng, đồng bộ hoặc xác nhận thanh toán thủ công theo quyền và điều kiện của đơn. Đơn đã hủy bị từ chối xác nhận thủ công; thông tin người xác nhận, vai trò và thời điểm được lưu để truy vết. Lượt mã đã trả vẫn phải được đối soát, không mặc nhiên được sử dụng lại để cấp quyền học.',
1331:'Thông báo thanh toán sai chữ ký bị từ chối; thông báo không thành công bị bỏ qua. Khoản thanh toán thiếu tiền được ghi là giao dịch không thành công và chưa hoàn tất đơn. Những tình huống này không tự làm đơn bị hủy hoặc hết hạn. Đơn chỉ được đóng theo yêu cầu hủy hợp lệ hoặc tác vụ kiểm tra hết hạn định kỳ. Số tiền được chấp nhận phải ít nhất bằng số tiền cần thanh toán đã lưu trong đơn.',
1343:'Luồng dành cho học viên đã có quyền học. Các bài được mở theo thứ tự; điều kiện hoàn thành phụ thuộc vào video và trắc nghiệm của bài. Chứng chỉ được cấp sau khi hoàn thành toàn bộ bài học trong khóa.',
1350:'Hệ thống sắp xếp chương và bài theo thứ tự đã biên soạn. Khi học viên mở bài, máy chủ kiểm tra quyền học và trạng thái mở khóa. Bài chưa mở bị từ chối truy cập; bài được phép truy cập trả về nội dung và tiến độ tương ứng. Đáp án đúng của trắc nghiệm chưa được cung cấp khi học viên chưa đạt yêu cầu.',
1352:'Bài có video: Học viên cần đạt tối thiểu 60% thời lượng video. Máy chủ lưu vị trí phát gần nhất, kiểm tra giới hạn thời gian và không giảm số giây đã xem so với kết quả trước đó. Đạt ngưỡng này sẽ mở trắc nghiệm nếu bài có câu hỏi; nếu không có trắc nghiệm thì bài được hoàn thành.',
1353:'Bài không có video: Nếu có trắc nghiệm, học viên được làm bài kiểm tra ngay và cần đạt yêu cầu để hoàn thành. Chỉ bài không có cả video lẫn trắc nghiệm mới sử dụng thao tác xác nhận hoàn thành nội dung đọc.',
1354:'Trắc nghiệm: Bài có một câu hỏi cần trả lời đúng; bài có từ hai câu cần đúng ít nhất 70% số câu. Máy chủ kiểm tra câu trả lời, chấm điểm và lưu kết quả từng lượt làm. Điều kiện đạt dựa trên tỷ lệ đúng thực tế, không dựa vào phần trăm điểm đã làm tròn để hiển thị.',
1355:'Khi đủ điều kiện, máy chủ ghi bài đã hoàn thành và mở bài kế tiếp nếu có. Tiến độ hiển thị là tỷ lệ số bài hoàn thành trên tổng số bài, được làm tròn thành phần trăm. Việc hoàn thành khóa được kiểm tra riêng trên toàn bộ bài học, với điều kiện khóa có ít nhất một bài; hệ thống ghi nhận cả trạng thái và thời điểm hoàn thành.',
1360:'Phiên bản hiện tại còn một số giới hạn: dữ liệu xem video được gửi từ giao diện nên chưa chứng minh học viên đã xem liên tục; dấu trang trí trên chứng chỉ không phải mã QR xác thực. Trạng thái thu hồi chứng chỉ đã được định nghĩa trong cấu trúc dữ liệu nhưng chưa có đầy đủ chức năng quản lý tương ứng trên giao diện.',
1372:'Người học hỏi đáp và đánh giá theo quyền truy cập khóa học. Khi có nội dung bị phản ánh, hệ thống tiếp nhận báo cáo và phân tuyến cho giảng viên hoặc quản trị viên. Quyết định xử lý cần phản ánh đúng tình trạng nội dung, kết quả báo cáo và lịch sử vi phạm.',
1379:'Hỏi đáp gắn với khóa và bài học. Câu trả lời được liên kết với nội dung được trả lời; mỗi nội dung có tác giả, thời điểm, phản ứng và trạng thái hiển thị. Khi tạo hoặc tương tác, máy chủ kiểm tra quyền tham gia thảo luận và thời hạn hạn chế bình luận của tài khoản.',
1380:'Mỗi học viên có một đánh giá cho một khóa, gồm điểm từ 1 đến 5 và nhận xét tùy chọn. Học viên tạo đánh giá khi đã hoàn thành khóa. Đánh giá hiện có được sửa theo điều kiện của hệ thống, kể cả khi khóa bổ sung bài làm thay đổi tiến độ; đánh giá bị ẩn không được tự sửa. Người đang bị cấm bình luận có thể gửi điểm sao nếu đủ điều kiện nhưng không được gửi nhận xét bằng chữ. Điểm tổng hợp được tính lại từ các đánh giá được phép hiển thị.',
1381:'Báo cáo lưu người gửi, nội dung bị phản ánh, tác giả, khóa học và lý do. Giảng viên xử lý báo cáo đang chờ thuộc khóa phụ trách. Báo cáo về tác giả có vai trò giảng viên hoặc quản trị viên, tác giả đã có từ ba vi phạm, và báo cáo được chuyển cấp thuộc tuyến quản trị viên. Bỏ qua báo cáo giữ nguyên nội dung và không cộng vi phạm; xử lý xóa hoặc ẩn nội dung thì ghi nhận vi phạm theo quy tắc chống trùng.',
1382:'Khi quản trị viên chọn áp dụng chế tài, hệ thống xác định mức theo tổng số vi phạm và mức độ nghiêm trọng:',
1385:'Từ 7–10 lần: Hạn chế bình luận trong 7 ngày và gửi cảnh báo chính thức.',
1386:'Trên 10 lần hoặc vi phạm nghiêm trọng: Khóa tài khoản theo quy tắc xử lý.',
1387:'Nếu tài khoản đang bị cấm bình luận, thời hạn mới được cộng tiếp từ thời điểm hết cấm hiện tại; nếu đã hết cấm thì tính từ thời điểm xử lý. Khi khóa tài khoản, hệ thống thu hồi các mã làm mới phiên. Tài khoản quản trị viên không thuộc đối tượng áp dụng chế tài này.',
1388:'Các báo cáo chưa kết thúc về cùng nội dung được xử lý theo nhóm và chỉ ghi nhận vi phạm một lần cho nội dung đó. Kết quả phân biệt báo cáo bị bỏ qua với báo cáo đã xử lý. Hệ thống lưu lịch sử và gửi thông báo trong ứng dụng; người dùng xem thông báo, mở nội dung liên quan và đánh dấu đã đọc. Các cập nhật là những bước xử lý nối tiếp, không được mô tả như một giao dịch nguyên tử.',
1393:'Chỉ quản trị viên được quản lý chương trình và phát hành mã giảm giá. Hệ thống lưu riêng chính sách, từng mã được phát hành và lịch sử lượt sử dụng để theo dõi hạn mức và xử lý các đơn được tạo đồng thời.',
1401:'Khi xem trước giá, máy chủ chuẩn hóa mã và kiểm tra hiệu lực, phạm vi khóa Pro đã duyệt, điều kiện giá, quyền sử dụng và hạn mức. Khi tạo đơn, các điều kiện được kiểm tra lại trước khi giữ lượt theo cả hạn mức của mã và hạn mức mỗi học viên trong chương trình. Các chỉ mục duy nhất có điều kiện ngăn giữ trùng cùng một vị trí trong hạn mức. Nếu có yêu cầu đồng thời chiếm lượt, hệ thống thử vị trí khác trong giới hạn xử lý hoặc từ chối khi hết lượt.',
1406:'Khi trả lượt, hệ thống giải phóng vị trí đã giữ nhưng vẫn lưu lịch sử. Kiểm tra trạng thái giúp tránh ghi nhận hoặc trả cùng một lượt nhiều lần. Thanh toán đến sau khi lượt đã trả được ghi nhận để đối soát, không tự giữ lại lượt mã.',
1407:'Chương trình và mã giảm giá được xóa mềm, tức là ẩn khỏi danh sách sử dụng nhưng giữ thông tin phục vụ lịch sử và khôi phục. Sau khi khôi phục, chương trình ở trạng thái tạm dừng, còn mã ở trạng thái vô hiệu cho đến khi được kích hoạt theo điều kiện. Đơn đã tạo vẫn giữ chính sách giảm giá tại thời điểm áp dụng.',
1408:'Giao diện quản lý cung cấp danh sách chương trình, tìm kiếm, lọc và quản lý trạng thái. Trang chi tiết hiển thị chính sách, các mã phát hành và lịch sử sử dụng. Quản trị viên có thể tạo mã đơn lẻ, phát hành theo lô, sao chép, xuất CSV, xóa mềm và khôi phục chương trình hoặc mã giảm giá.',
1419:'Chatbot hỗ trợ tra cứu NextCode theo danh tính và quyền hiện tại. Luồng chính gồm xác định phạm vi câu hỏi, truy xuất dữ liệu, kiểm chứng nguồn và định dạng câu trả lời. Các câu chào hỏi, giới thiệu cơ bản được trả lời trực tiếp; yêu cầu không phù hợp được từ chối.',
1426:'Yêu cầu gồm câu hỏi và thông tin hội thoại nếu có. Máy chủ kiểm tra danh tính trước khi xử lý; mã truy cập không hợp lệ bị từ chối, không tự chuyển thành quyền khách. Khách được nhận cookie ngữ cảnh có chữ ký. Với người đăng nhập, hệ thống đọc trạng thái hoạt động và vai trò hiện hành từ cơ sở dữ liệu. Việc kiểm tra yêu cầu bị cấm được thực hiện trước nhánh trả lời cơ bản; các câu hỏi cần tra cứu tiếp tục qua quy trình điều phối.',
1428:'Xác định phạm vi: Kiểm tra câu hỏi thuộc NextCode và chỉ yêu cầu đọc; từ chối yêu cầu sửa dữ liệu, truy cập trái phép hoặc nội dung ngoài phạm vi.',
1429:'Truy xuất: Mô hình lựa chọn yêu cầu tra cứu; máy chủ kiểm tra tham số, vai trò, quyền sở hữu và khóa phụ trách trước khi đọc dữ liệu. Câu hỏi hướng dẫn được đối chiếu với tài liệu có sẵn theo từ khóa.',
1430:'Kiểm chứng: Đối chiếu các tham chiếu nguồn trong kết quả, thực hiện lại truy vấn và chỉ giữ dữ liệu còn hợp lệ. Trước khi trả lời, máy chủ đọc lại dữ liệu cùng quyền hiện tại của người hỏi.',
1431:'Định dạng: Máy chủ xây dựng câu trả lời từ nguồn đã kiểm chứng, kèm thời điểm kiểm tra và liên kết điều hướng. Mô hình không tự viết câu trả lời cuối cùng ngoài những dữ liệu được chấp nhận. Nếu không có nguồn phù hợp, hệ thống thông báo không tìm thấy kết quả hoặc từ chối theo tình huống.',
1433:'Mỗi yêu cầu có thời gian tối đa 60 giây, giới hạn 10 yêu cầu mỗi phút theo địa chỉ IP và một lượt xử lý đồng thời cho mỗi chủ thể trong một tiến trình máy chủ. Giao diện đọc phản hồi SSE và cho phép dừng nhận. Khi dịch vụ mô hình gặp loại lỗi được phép chuyển đổi, hệ thống thử nhà cung cấp dự phòng tối đa một lần nếu đã được cấu hình.',
1447:'Chức năng tải lên tiếp nhận ảnh, video và tài liệu; máy chủ kiểm tra định dạng, kích thước và một số dấu hiệu nội dung trước khi chấp nhận. Giới hạn hiện tại là 5 MB cho ảnh, 1 GB cho video và 25 MB cho tài liệu. Các định dạng được hỗ trợ gồm JPEG, PNG, WebP; MP4, WebM; PDF, DOCX, TXT và MD.',
1457:'API nghiệp vụ dùng cấu trúc phản hồi chung để giao diện đọc kết quả và thông báo lỗi. Chatbot truyền sự kiện SSE gồm trạng thái, nội dung, nguồn và kết quả kết thúc hoặc thất bại, thay cho một gói JSON thông thường. Bảng 3.26 liệt kê các điểm giao tiếp đại diện, không thay thế mô tả nghiệp vụ của từng chức năng.',
1466:'Máy chủ đọc cấu hình từ môi trường để xác định cổng chạy, địa chỉ giao diện, kết nối MongoDB, xác thực, email, OTP, thanh toán và chatbot. Bảng 3.27 giữ tên các biến cấu hình để có thể đối chiếu khi triển khai, đồng thời giải thích vai trò của từng nhóm.',
1473:'Bảng chỉ liệt kê các thiết lập thực sự được sử dụng trong luồng hiện tại. Mã làm mới phiên là chuỗi ngẫu nhiên có thời hạn bảy ngày; các thiết lập cho mã làm mới dạng JWT trong tệp mẫu không điều khiển cách cấp mã này.',
1478:'Để chạy từ mã nguồn, cần Node.js, trình quản lý gói và kết nối MongoDB. Máy chủ và giao diện có danh sách gói phụ thuộc riêng tại thư mục gốc và thư mục client. Sau khi cài các gói và chuẩn bị cấu hình, chạy npm run start:dev ở thư mục gốc để khởi động máy chủ; chạy npm run dev trong client để khởi động giao diện bằng Vite.',
}
for i,t in edits.items():assert 887<=i<1490 and not 968<=i<=1205;put(old[i],t)
# Purposeful directory names, API paths and environment keys stay in their tables.
for table in [old[916],old[1472]]:
 for p in table.xpath('.//w:p',namespaces=N):
  s=tx(p)
  if s=='Guard, decorator, hằng số, xử lý phản hồi và ngoại lệ dùng chung.':put(p,'Kiểm tra quyền, khai báo dùng chung, xử lý phản hồi và lỗi.')
  if 'provider nhận gemini hoặc openai' in s:put(p,s.replace('provider nhận gemini hoặc openai','nhà cung cấp là Gemini hoặc OpenAI'))
# Small UC22 correction to match the implemented order-management permissions.
uc=next(t for t in r.xpath('//w:tbl',namespaces=N) if len(t.findall('w:tr',N))<15 and any(tx(c).strip()=='UC22' for c in t.xpath('./w:tr/w:tc',namespaces=N)))
uc_changes=[]
for row in uc.findall('w:tr',N):
 cells=row.findall('w:tc',N)
 if len(cells)>1 and ('Tác nhân' in tx(cells[0]) or 'Đối tượng' in tx(cells[0])):
  for p in cells[1].findall('w:p',N):
   if tx(p):uc_changes.append(tx(p));put(p,'Quản trị viên, kế toán.');break
for p in uc.xpath('.//w:p',namespaces=N):
 s=tx(p)
 if ('Quản trị viên' in s or 'quản trị viên' in s) and s not in ['Quản trị viên, kế toán.']:
  put(p,s.replace('Quản trị viên','Người có quyền quản lý đơn hàng').replace('quản trị viên','người có quyền quản lý đơn hàng'))
# Replace the nine diagram assets in place and preserve the original figure width.
mapping={'image16.png':'01_dang_ky_otp','image11.png':'02_dang_nhap_phien','image12.png':'03_tra_cuu_dang_ky_mien_phi','image18.png':'04_bien_soan_xet_duyet','image2.png':'05_thanh_toan_pro','image4.png':'06_hoc_tap_chung_chi','image9.png':'07_bao_cao_kiem_duyet','image5.png':'08_quan_ly_ma_giam_gia','image8.png':'09_chatbot'}
# Word re-saved the latest Drive version and renumbered media parts. Resolve
# by original bytes, not by the old filenames, preserving every screenshot.
with ZipFile(P/'source-before-drive-update.docx') as baseline:
 byhash={hashlib.sha256(data).hexdigest():name.split('/')[-1] for name,data in parts.items() if name.startswith('word/media/')}
 mapping={byhash[hashlib.sha256(baseline.read('word/media/'+name)).hexdigest()]:flow for name,flow in mapping.items()}
rels=E.fromstring(parts['word/_rels/document.xml.rels']);R='{http://schemas.openxmlformats.org/package/2006/relationships}'
target={x.get('Id'):x.get('Target') for x in rels}
def resize(p,path):
 im=Image.open(path);w,h=im.size;ext=p.find('.//wp:extent',N);cx=min(int(ext.get('cx')),int(6.1*914400));cy=round(cx*h/w)
 if cy>int(8.05*914400):cy=int(8.05*914400);cx=round(cy*w/h)
 for e in [ext,p.find('.//pic:spPr/a:xfrm/a:ext',N)]:e.set('cx',str(cx));e.set('cy',str(cy))
for p in old[1206:1458]:
 for blip in p.xpath('.//a:blip',namespaces=N):
  part=target[blip.get('{'+N['r']+'}embed')].split('/')[-1]
  if part in mapping:
   path=P/'diagrams'/(mapping[part]+'.png');parts['word/media/'+part]=path.read_bytes();resize(p,path)
def clean(p):
 for x in p.xpath('.//w:bookmarkStart|.//w:bookmarkEnd|.//w:sectPr|.//w:fldChar|.//w:instrText',namespaces=N):x.getparent().remove(x)
 for e in p.iter():
  for k in list(e.attrib):
   if k.endswith('}paraId') or k.endswith('}textId'):del e.attrib[k]
 return p
bid=max(int(x.get(W+'id')) for x in r.xpath('//w:bookmarkStart',namespaces=N))+1
def bookmark(p,name):
 global bid
 s=E.Element(W+'bookmarkStart',{W+'id':str(bid),W+'name':name});e=E.Element(W+'bookmarkEnd',{W+'id':str(bid)});bid+=1
 p.insert(1 if p.find('w:pPr',N) is not None else 0,s);p.append(e)
def para(text,base=1219):p=clean(deepcopy(old[base]));put(p,text);return p
heading='3.4.11. Khôi phục và thay đổi mật khẩu'
new=[para(heading,1446)];bookmark(new[0],'NC3_password_flows')
new.append(para('Hai luồng dưới đây tương ứng với khôi phục mật khẩu ở UC03 và đổi mật khẩu trong quản lý hồ sơ ở UC04. Khôi phục sử dụng mã gửi qua email, không yêu cầu nhớ mật khẩu cũ; đổi mật khẩu yêu cầu người dùng đã đăng nhập và cung cấp đúng mật khẩu hiện tại.'))
new.append(para('Khi khôi phục, hệ thống trả thông báo tiếp nhận chung dù email không tồn tại hoặc tài khoản không hoạt động, nhằm hạn chế dò tìm tài khoản. Với tài khoản đủ điều kiện, máy chủ thay mã khôi phục cũ bằng mã mới và gửi email. Người dùng nhập mã, mật khẩu mới và xác nhận; máy chủ kiểm tra đúng mục đích, thời hạn, số lần thử và tình trạng chưa dùng của mã trước khi cập nhật. Mã đăng ký không được dùng cho bước này.'))
imagebase=next(p for p in old[1219:1225] if p.xpath('.//w:drawing',namespaces=N))
docid=max(int(x.get('id')) for x in r.xpath('//wp:docPr',namespaces=N))+1
for j,(file,caption,name) in enumerate([
 ('10_khoi_phuc_mat_khau','Hình 3.23 Luồng khôi phục mật khẩu','NC3_figure_reset'),
 ('11_doi_mat_khau','Hình 3.24 Luồng đổi mật khẩu khi đang đăng nhập','NC3_figure_change')]):
 if j:new.append(para('Khi đổi mật khẩu trong hồ sơ, hệ thống xác thực yêu cầu, đối chiếu mật khẩu hiện tại, kiểm tra mật khẩu mới khác mật khẩu cũ và khớp phần xác nhận. Sau khi lưu mật khẩu mới, máy chủ thu hồi toàn bộ mã làm mới đã cấp cho tài khoản, đồng thời yêu cầu trình duyệt xóa cookie làm mới hiện tại. Giao diện xóa thông tin đăng nhập và chuyển về trang đăng nhập.'))
 path=P/'diagrams'/(file+'.png');part='media/NC3_password_'+str(j)+'.png';rid='rIdNC3Password'+str(j)
 parts['word/'+part]=path.read_bytes();E.SubElement(rels,R+'Relationship',Id=rid,Type=N['r']+'/image',Target=part)
 ip=clean(deepcopy(imagebase));ip.find('.//a:blip',N).set('{'+N['r']+'}embed',rid)
 dp=ip.find('.//wp:docPr',N);dp.set('id',str(docid+j));dp.set('name',caption);dp.set('descr',caption)
 resize(ip,path);new.append(ip)
 cp=para(caption,1225);bookmark(cp,name);new.append(cp)
new.append(para('Cả hai luồng đều thu hồi mã làm mới của các phiên trên những thiết bị đã đăng nhập và không tự cấp phiên mới. Sau khôi phục, người dùng đăng nhập bằng mật khẩu mới; sau đổi mật khẩu trong hồ sơ, giao diện hiện tại cũng yêu cầu đăng nhập lại. Mã truy cập đã cấp có thể tiếp tục được chấp nhận đến khi hết hạn vì cơ chế xác thực hiện tại kiểm tra chữ ký và thời hạn, chưa thu hồi riêng từng mã truy cập ngay khi mật khẩu thay đổi. Các thiết bị khác không được gia hạn bằng mã làm mới cũ.'))
at=b.index(old[1458])
for p in new:b.insert(at,p);at+=1
# Add navigation using the exact existing row styles. Preserve terminal list field.
navs=r.xpath('//w:p[w:hyperlink]',namespaces=N)
nh=next(p for p in navs if tx(p).startswith('3.4.10.'))
nf=next(p for p in navs if tx(p).startswith('Hình 3.22 '))
def nav(base,title,anchor):
 p=clean(deepcopy(base));h=p.find('w:hyperlink',N);h.set(W+'anchor',anchor);ts=h.xpath('.//w:t',namespaces=N);assert len(ts)>=2;ts[0].text=title
 for t in ts[1:-1]:t.text=''
 ts[-1].text='0';return p
nh.addnext(nav(nh,heading,'NC3_password_flows'))
endruns=[x for x in nf.findall('w:r',N) if x.xpath('./w:fldChar[@w:fldCharType="end"]',namespaces=N)]
for x in endruns:nf.remove(x)
last=nf
for caption,name in [('Hình 3.23 Luồng khôi phục mật khẩu','NC3_figure_reset'),('Hình 3.24 Luồng đổi mật khẩu khi đang đăng nhập','NC3_figure_change')]:
 p=nav(nf,caption,name);last.addnext(p);last=p
for x in endruns:last.append(x)
parts['word/_rels/document.xml.rels']=E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True)
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for inf in infos:z.writestr(inf,parts.pop(inf.filename))
 for name,data in parts.items():z.writestr(name,data)
(P/'edits.json').write_text(json.dumps({'paragraphs':edits,'new_heading':heading,'uc22_actor_previous':uc_changes,'replaced_diagrams':mapping,'new_figures':[23,24]},ensure_ascii=False,indent=2),encoding='utf8')
print('Edited paragraphs:',len(edits),'UC22:',uc_changes,'new elements:',len(new))
