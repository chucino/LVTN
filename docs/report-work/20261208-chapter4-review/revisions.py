from pathlib import Path
import json
W=Path(__file__).parent
R={}
def case(n,title,steps,expected,actual):
    R[n]={'title':title,'steps':steps,'expected':expected,'actual':actual}

case(1,'Kiểm thử đăng ký khi mật khẩu xác nhận không khớp.',[
'Điều kiện: Kiểm thử tại tầng dịch vụ với dữ liệu tài khoản DK01; kho người dùng được mô phỏng.',
'1. Gửi yêu cầu đăng ký DK01 với mật khẩu và mật khẩu xác nhận khác nhau.',
'2. Kiểm tra phản hồi của hệ thống.'],
'Hệ thống từ chối đăng ký vì mật khẩu xác nhận không khớp.',
'Yêu cầu bị từ chối do mật khẩu xác nhận không khớp trong kiểm thử tại tầng dịch vụ.')
case(2,'Kiểm thử đăng ký bằng email đã được sử dụng.',[
'Điều kiện: Kho người dùng mô phỏng có tài khoản đã kích hoạt sử dụng email của DK01.',
'1. Gửi yêu cầu đăng ký mới bằng email này với các thông tin còn lại hợp lệ.',
'2. Kiểm tra phản hồi của hệ thống.'],
'Hệ thống từ chối đăng ký vì email đã thuộc tài khoản đang hoạt động.',
'Yêu cầu đăng ký bằng email đã được sử dụng bị từ chối tại tầng dịch vụ.')
case(3,'Kiểm thử đăng ký hợp lệ và yêu cầu gửi mã xác thực.',[
'Điều kiện: Email DK01 chưa tồn tại; kho người dùng, kho mã xác thực và dịch vụ gửi thư được mô phỏng.',
'1. Gửi yêu cầu đăng ký DK01 với hai trường mật khẩu trùng khớp.',
'2. Kiểm tra phản hồi, yêu cầu tạo tài khoản, lưu mã xác thực và gửi thư.'],
'Hệ thống tạo tài khoản chờ xác thực, yêu cầu lưu và gửi mã OTP qua email, đồng thời thông báo đã gửi mã xác thực.',
'Nhận thông báo “Mã xác thực OTP đã được gửi”; các thành phần mô phỏng đều nhận yêu cầu tạo tài khoản, lưu mã và gửi thư. Chưa kiểm chứng việc nhận thư trong hộp thư thật.')
case(4,'Kiểm thử cấp lại mã phiên khi mã làm mới hợp lệ.',[
'Điều kiện: Mã làm mới phiên còn hiệu lực; kho phiên mô phỏng có bản ghi tương ứng và kết quả kiểm tra mã là hợp lệ.',
'1. Gửi yêu cầu làm mới phiên bằng mã đã chuẩn bị.',
'2. Kiểm tra bản ghi được tra cứu, hiệu lực của mã cũ và cặp mã phiên trả về.'],
'Hệ thống tra cứu trực tiếp phiên tương ứng, thu hồi mã cũ và trả về mã truy cập cùng mã làm mới mới.',
'Hệ thống tra cứu đúng một bản ghi, không quét các phiên khác; mã cũ bị thu hồi và cặp mã phiên mới được trả về trong kiểm thử dịch vụ.')
case(5,'Kiểm thử làm mới phiên bằng mã có phần bí mật sai.',[
'Điều kiện: Mã thử có phần định danh phiên hợp lệ nhưng phần bí mật không khớp; kho phiên và kết quả xác minh được mô phỏng.',
'1. Gửi yêu cầu làm mới phiên bằng mã thử.',
'2. Kiểm tra phản hồi và các thao tác thu hồi phiên.'],
'Hệ thống từ chối mã không hợp lệ và không thu hồi các phiên hợp lệ khác của người dùng.',
'Nhận thông báo mã làm mới không hợp lệ; không phát sinh thao tác lưu thay đổi hay thu hồi hàng loạt phiên.')
case(6,'Kiểm thử sử dụng lại mã làm mới đã bị thu hồi.',[
'Điều kiện: Kho phiên mô phỏng có mã đã bị thu hồi nhưng vẫn khớp thông tin xác minh.',
'1. Gửi lại yêu cầu làm mới phiên bằng mã này.',
'2. Kiểm tra phạm vi thu hồi phiên và việc cấp mã mới.'],
'Hệ thống từ chối cấp mã mới và thu hồi các mã làm mới của cùng tài khoản để ngăn sử dụng lại mã cũ.',
'Yêu cầu bị từ chối; thao tác thu hồi áp dụng đúng tài khoản sở hữu mã và không phát sinh yêu cầu cấp mã làm mới mới.')
case(7,'Kiểm thử làm mới phiên của tài khoản bị khóa và thu hồi phiên khi đăng xuất.',[
'Điều kiện: Kiểm thử tại tầng dịch vụ; kho người dùng và kho phiên được mô phỏng. Hai tình huống được chuẩn bị độc lập.',
'1. Gửi yêu cầu làm mới phiên khi tài khoản đã bị khóa.',
'2. Trong tình huống khác, đăng xuất bằng mã làm mới hợp lệ và kiểm tra phạm vi thu hồi.'],
'Tài khoản bị khóa không được cấp mã phiên mới; đăng xuất bằng mã hợp lệ chỉ thu hồi phiên tương ứng.',
'Tài khoản bị khóa bị từ chối làm mới phiên. Ở tình huống đăng xuất, hệ thống lưu thay đổi của đúng bản ghi phiên, không thu hồi hàng loạt phiên khác.')
case(8,'Kiểm thử bảo vệ mã làm mới phiên khi lưu trữ.',[
'Điều kiện: Chức năng sinh mã ngẫu nhiên và thư viện băm Argon2 chạy thật; thao tác lưu cơ sở dữ liệu được mô phỏng.',
'1. Sinh mã làm mới phiên cho tài khoản thử.',
'2. Đối chiếu định dạng mã, định danh phiên và xác minh bản băm được gửi đến kho lưu trữ.'],
'Mã gồm phần định danh phiên và phần bí mật ngẫu nhiên đúng định dạng; toàn bộ mã được băm bằng Argon2 trước khi lưu, không lưu nguyên văn.',
'Mã sinh ra đúng định dạng, định danh khớp bản ghi lưu trữ và bản băm được xác minh thành công với toàn bộ mã trả về. Dữ liệu lưu không chứa mã nguyên văn.')
case(9,'Kiểm thử làm mới phiên khi nhiều yêu cầu cùng hết hiệu lực.',[
'Điều kiện: Bộ gửi yêu cầu phía giao diện được kiểm thử tự động; phản hồi xác thực và chức năng làm mới phiên được mô phỏng.',
'1. Gửi đồng thời hai yêu cầu đều bị từ chối xác thực; cho thao tác làm mới phiên trả về mã truy cập mới.',
'2. Tiếp tục trả lỗi xác thực cho các yêu cầu thử lại; kiểm tra số lần làm mới và số lần gửi yêu cầu.'],
'Hai yêu cầu dùng chung một lần làm mới phiên; mỗi yêu cầu chỉ thử lại một lần rồi kết thúc nếu tiếp tục bị từ chối.',
'Chỉ có một lần làm mới phiên và bốn lần gửi yêu cầu, gồm hai lần đầu và hai lần thử lại. Cả hai yêu cầu kết thúc sau lần thử lại, không lặp vô hạn.')
case(10,'Kiểm thử khôi phục phiên thất bại khi khởi động giao diện.',[
'Điều kiện: Kiểm thử tự động phần quản lý trạng thái đăng nhập; yêu cầu làm mới phiên được mô phỏng thất bại.',
'1. Thực hiện quy trình khôi phục phiên khi ứng dụng khởi động.',
'2. Kiểm tra thông tin người dùng và trạng thái khởi tạo.'],
'Ứng dụng kết thúc quá trình khởi tạo ở trạng thái khách, không chờ khôi phục phiên vô hạn.',
'Thông tin người dùng ở trạng thái khách và quá trình khởi tạo đã kết thúc. Kết quả được xác minh ở phần quản lý trạng thái, chưa phải kiểm tra màn hình tải trên trình duyệt.')
case(11,'Kiểm thử quản trị viên tự hạ quyền của mình.',[
'Điều kiện: QT01 yêu cầu thay đổi vai trò của chính tài khoản đang quản trị; kiểm thử tại tầng dịch vụ.',
'1. Gửi yêu cầu đổi vai trò của QT01 từ quản trị viên sang học viên.',
'2. Kiểm tra phản hồi từ chối.'],
'Hệ thống không cho quản trị viên tự hạ quyền của chính mình.',
'Yêu cầu tự đổi vai trò từ quản trị viên sang học viên bị từ chối tại tầng dịch vụ.')
case(12,'Kiểm thử đổi vai trò tài khoản và thu hồi mã làm mới phiên cũ.',[
'Điều kiện: QT01 có quyền phân vai trò; tài khoản đích đang là học viên. Kho người dùng và kho phiên được mô phỏng.',
'1. QT01 yêu cầu đổi tài khoản đích từ học viên sang giảng viên.',
'2. Kiểm tra vai trò trả về và phạm vi thu hồi mã làm mới phiên.'],
'Hệ thống trả về vai trò giảng viên và yêu cầu thu hồi toàn bộ mã làm mới của tài khoản được đổi quyền.',
'Vai trò trả về là giảng viên; yêu cầu thu hồi mã làm mới áp dụng đúng tài khoản đích. Chưa kiểm tra lại toàn bộ phiên trên trình duyệt.')
case(13,'Kiểm thử lọc, sắp xếp và phân trang khóa học công khai.',[
'Điều kiện: Kiểm thử tại tầng dịch vụ với truy vấn cơ sở dữ liệu được mô phỏng.',
'1. Yêu cầu tìm khóa Pro theo từ khóa, danh mục, trình độ, khoảng giá và điểm đánh giá; sắp xếp giá tăng dần, lấy trang 3 với 10 khóa mỗi trang.',
'2. Gửi yêu cầu khác có giá tối thiểu lớn hơn giá tối đa.'],
'Điều kiện truy vấn chỉ lấy khóa đã được công bố, sắp xếp theo giá ưu đãi nếu có và phân trang đúng; khoảng giá đảo ngược bị từ chối.',
'Điều kiện lọc, thứ tự giá và vị trí phân trang khớp yêu cầu; với tổng số mô phỏng là 26 khóa, phản hồi có 3 trang. Khoảng giá đảo ngược bị từ chối trước khi truy vấn.')
case(14,'Kiểm thử bảo vệ nội dung học và thông tin riêng trong chi tiết khóa công khai.',[
'Điều kiện: Khóa thử “REST API với NestJS” có nội dung bài học, trắc nghiệm và thông tin riêng của giảng viên trong dữ liệu mô phỏng.',
'1. Yêu cầu lấy chi tiết công khai của khóa học tại tầng dịch vụ.',
'2. Đối chiếu nội dung phản hồi với các thông tin được phép công khai.'],
'Phản hồi giữ thông tin giới thiệu khóa, tiêu đề, thứ tự, thời lượng và thông tin có trắc nghiệm; không trả đường dẫn video, ghi chú, tóm tắt, câu hỏi, đáp án hay thông tin tài khoản riêng.',
'Thông tin công khai của bài học được trả đúng; phản hồi không chứa nội dung học, đáp án, email hay bản băm mật khẩu của giảng viên.')
case(15,'Kiểm thử xem chi tiết bằng mã khóa học không hợp lệ hoặc chưa công bố.',[
'Điều kiện: Kiểm thử tầng dịch vụ với truy vấn dữ liệu được mô phỏng.',
'1. Yêu cầu xem chi tiết bằng mã khóa học sai định dạng.',
'2. Thử lại với mã đúng định dạng nhưng không tìm thấy khóa đã được công bố.'],
'Cả hai yêu cầu đều nhận phản hồi không tìm thấy khóa học; mã sai định dạng được từ chối trước khi truy vấn dữ liệu.',
'Cả hai trường hợp đều bị từ chối vì không tìm thấy khóa học. Trường hợp mã sai định dạng không phát sinh truy vấn dữ liệu.')
case(16,'Kiểm thử giảng viên truy cập khóa học không được phân công.',[
'Điều kiện: Khóa học thuộc GV01; dùng danh tính GV02 để kiểm thử tại tầng dịch vụ với dữ liệu mô phỏng.',
'1. GV02 yêu cầu xem thông tin quản lý của khóa học thuộc GV01.',
'2. Kiểm tra phản hồi và việc truy vấn chi tiết khóa.'],
'Hệ thống từ chối giảng viên không phụ trách khóa học trước khi trả dữ liệu quản lý.',
'GV02 bị từ chối truy cập và hệ thống không thực hiện truy vấn chi tiết quản lý. Kết quả được kiểm tra tại tầng dịch vụ.')
case(17,'Kiểm thử điều kiện nội dung trước khi gửi duyệt khóa học.',[
'Điều kiện: Khóa Pro mô phỏng được chuẩn bị với ba cấu hình bài học: thiếu ghi chú/tóm tắt; không có video; có video nhưng thời lượng bằng 0.',
'1. Kiểm tra mức độ sẵn sàng gửi duyệt của từng cấu hình.',
'2. Đối chiếu kết quả, cảnh báo và lỗi cần khắc phục.'],
'Thiếu ghi chú/tóm tắt chỉ phát sinh cảnh báo; bài không có video vẫn đủ điều kiện; bài có video nhưng chưa có thời lượng hợp lệ bị chặn gửi duyệt.',
'Khóa thiếu ghi chú/tóm tắt vẫn đủ điều kiện kèm một cảnh báo; bài không có video được chấp nhận; bài có video với thời lượng bằng 0 bị báo chưa đủ điều kiện.')
case(18,'Kiểm thử sắp xếp chương và chọn đáp án ngoài danh sách.',[
'Điều kiện: Khóa nháp của GV01 có hai chương; câu hỏi thử có hai lựa chọn. Dữ liệu được mô phỏng tại tầng dịch vụ.',
'1. Đảo thứ tự hai chương bằng danh sách mã chương hợp lệ.',
'2. Gửi yêu cầu tạo câu hỏi với đáp án trỏ đến lựa chọn thứ ba, nằm ngoài hai lựa chọn đã khai báo.'],
'Thứ tự chương được cập nhật liên tục theo danh sách mới; câu hỏi có đáp án ngoài danh sách bị từ chối.',
'Hai chương được đổi đúng vị trí và đánh số 1, 2; yêu cầu tạo câu hỏi có đáp án ngoài danh sách bị từ chối, không lưu khóa học.')
case(19,'Kiểm thử gửi duyệt khóa nháp và giới hạn chỉnh sửa khi chờ duyệt.',[
'Điều kiện: Khóa của GV01 đang ở trạng thái nháp và đủ điều kiện gửi duyệt; kho khóa học được mô phỏng.',
'1. GV01 gửi khóa học để xét duyệt và kiểm tra điều kiện chuyển trạng thái.',
'2. Trong tình huống khóa đang chờ duyệt, GV01 yêu cầu sửa tên chương.'],
'Chỉ khóa còn ở trạng thái nháp được chuyển sang chờ duyệt; giảng viên không được sửa chương trong thời gian chờ duyệt.',
'Yêu cầu chuyển trạng thái ràng buộc đúng khóa đang nháp và trả về trạng thái chờ duyệt, không cho chỉnh sửa. Ở tình huống sửa chương khi chờ duyệt, yêu cầu bị từ chối và không lưu thay đổi.')
case(20,'Kiểm thử các thao tác xét duyệt và chuyển trạng thái khóa học.',[
'Điều kiện: Các trạng thái khóa được chuẩn bị trong kho mô phỏng để kiểm thử riêng từng thao tác hợp lệ và không hợp lệ.',
'1. Kiểm tra rút duyệt, từ chối kèm lý do, phê duyệt, ẩn và công bố lại khóa đã ẩn theo đúng vai trò.',
'2. Với khóa đã được công bố, thử gửi duyệt lại.'],
'Rút duyệt và từ chối đưa khóa về nháp; từ chối giữ lý do; phê duyệt và công bố lại đưa khóa sang công khai; ẩn khóa chuyển sang trạng thái ẩn. Không cho gửi duyệt lại khóa đang công khai.',
'Các trạng thái và lý do từ chối khớp từng thao tác. Yêu cầu gửi duyệt lại khóa đang công khai bị từ chối trước khi cập nhật dữ liệu.')
case(21,'Kiểm thử đăng ký khóa miễn phí và mở bài học đầu tiên.',[
'Điều kiện: KH01 là khóa miễn phí đã công bố, gồm ba bài học; HV01 chưa đăng ký. Kho học tập được mô phỏng trong bộ nhớ.',
'1. HV01 gửi yêu cầu đăng ký KH01.',
'2. Kiểm tra trạng thái đăng ký, tiến độ ban đầu và các bài được mở.'],
'Hệ thống ghi nhận đăng ký ở trạng thái đang học, tiến độ 0%; chỉ mở bài thứ nhất và đặt bài hiện hành là bài đầu tiên.',
'Đăng ký ở trạng thái đang học với tiến độ 0%; bài 1 được mở, bài 2 và bài 3 còn khóa; bài hiện hành là bài 1 trong kho dữ liệu mô phỏng.')
case(22,'Kiểm thử đăng ký trực tiếp khóa Pro khi chưa thanh toán.',[
'Điều kiện: KH02 là khóa Pro đã công bố; HV01 chưa có quyền học. Kho dữ liệu được mô phỏng.',
'1. HV01 gửi yêu cầu đăng ký KH02 qua chức năng đăng ký khóa miễn phí.',
'2. Kiểm tra phản hồi của hệ thống.'],
'Hệ thống từ chối đăng ký trực tiếp khóa Pro qua luồng miễn phí.',
'Yêu cầu đăng ký trực tiếp khóa Pro bị từ chối tại tầng dịch vụ.')

case(23,'Kiểm thử học tuần tự, hoàn thành trắc nghiệm và ghi nhận chứng chỉ.',[
'Điều kiện: HV01 đã đăng ký KH01 gồm ba video dài 300 giây; bài 2 có một câu trắc nghiệm, bài 3 có ba câu. Kho học tập và dịch vụ chứng chỉ được mô phỏng.',
'1. Thử mở bài 2 khi chưa xong bài 1; cập nhật vị trí phát đến cuối bài 1 nhưng thời gian xem mới 20 giây.',
'2. Cập nhật thời gian xem bài 1 thành 180 giây. Ở bài 2, thử nộp trắc nghiệm trước khi đủ thời gian xem, sau đó cập nhật đã xem 180 giây rồi nộp sai và nộp đúng câu hỏi duy nhất.',
'3. Khi bài 3 được mở, cập nhật đã xem 180 giây; lần lượt nộp đúng hai trong ba câu và cả ba câu, kiểm tra tiến độ cùng thông tin chứng chỉ.'],
'Không cho học vượt bài hoặc làm trắc nghiệm trước khi xem đủ 60% video. Bài không có trắc nghiệm hoàn thành khi đủ thời gian xem; bài có trắc nghiệm cần trả lời đúng câu duy nhất hoặc đạt ít nhất 70% nếu có nhiều câu. Hoàn thành cả ba bài đưa tiến độ khóa lên 100% và yêu cầu cấp chứng chỉ.',
'Xem 20 giây chưa hoàn thành bài 1; đủ 180 giây mở bài 2, tiến độ đạt 33%. Bài 2 chỉ cho nộp sau khi đủ thời gian xem; trả lời đúng mở bài 3, tiến độ đạt 67%. Bài 3 đúng hai câu được 67% nên chưa đạt; đúng cả ba câu hoàn tất khóa và trả chứng chỉ từ thành phần mô phỏng. Chưa kiểm thử tạo/tải PDF thật.')
case(24,'Kiểm thử quyền theo dõi học viên của khóa học.',[
'Điều kiện: KH01 có một học viên đã đăng ký và do GV01 phụ trách; dùng thêm danh tính GV02 và QT01. Kho dữ liệu được mô phỏng.',
'1. GV02 và GV01 lần lượt yêu cầu xem danh sách học viên của KH01.',
'2. QT01 yêu cầu xem danh sách học viên của cùng khóa để đối chiếu quyền truy cập.'],
'GV02 bị từ chối vì không phụ trách khóa; GV01 và QT01 được xem danh sách học viên của KH01.',
'GV02 bị từ chối truy cập; GV01 nhận đúng một học viên đang học, QT01 cũng truy cập được danh sách của KH01 trong dữ liệu mô phỏng.')
case(25,'Kiểm thử xem thử bài học và làm thử trắc nghiệm mà không lưu tiến độ.',[
'Điều kiện: KH01 đã được công bố; dùng GV01 phụ trách và GV02 không phụ trách khóa. Các kho đăng ký, tiến độ và bài làm trắc nghiệm được mô phỏng, ban đầu chưa có dữ liệu.',
'1. Lấy thông tin học tập ở chế độ xem thử bằng hai tài khoản giảng viên; dùng GV02 mở ngay bài 3 mà không hoàn thành các bài trước.',
'2. GV02 làm thử trắc nghiệm ở bài 2; kiểm tra kết quả và số bản ghi học tập.'],
'Hai giảng viên được xem thử khóa đã công bố, nhưng GV02 không có quyền quản lý khóa; bài 3 và trắc nghiệm được mở ngay. Làm thử có kết quả chấm điểm nhưng không tạo đăng ký, tiến độ hoặc lịch sử bài làm.',
'GV01 và GV02 đều nhận chế độ xem thử; chỉ GV01 có quyền quản lý. GV02 mở được bài 3 và làm thử bài 2 đạt 100%; cả ba kho học tập vẫn không có bản ghi.')
case(26,'Kiểm thử bình luận ở bài chưa mở hoặc khi đang bị cấm bình luận.',[
'Điều kiện: Kiểm thử tại tầng dịch vụ với dữ liệu mô phỏng; chuẩn bị riêng tình huống bài học còn khóa và tình huống tài khoản đang bị cấm bình luận.',
'1. HV01 gửi bình luận vào bài học chưa được mở.',
'2. Ở tình huống khác, gửi bình luận khi thời hạn cấm của tài khoản còn hiệu lực.'],
'Hệ thống từ chối bình luận trong cả hai tình huống.',
'Cả hai yêu cầu đều bị từ chối vì không đủ quyền bình luận; tình huống đang bị cấm không phát sinh yêu cầu lưu bình luận.')
case(27,'Kiểm thử giữ mạch trao đổi khi bình luận gốc bị ẩn.',[
'Điều kiện: Dữ liệu mô phỏng có hai tình huống độc lập: bình luận gốc bị ẩn còn phản hồi hiển thị và bình luận gốc bị ẩn không còn phản hồi hiển thị.',
'1. Lấy danh sách thảo luận cho từng tình huống tại tầng dịch vụ.',
'2. Kiểm tra nội dung thay thế và các phản hồi được trả về.'],
'Bình luận gốc còn phản hồi được giữ ở dạng thông báo thay thế để bảo toàn mạch trao đổi; nếu không còn phản hồi hiển thị thì không trả bình luận gốc trong danh sách.',
'Tình huống còn phản hồi trả thông báo “Bình luận này đã bị xóa do vi phạm” kèm phản hồi. Tình huống không còn phản hồi trả danh sách rỗng; chưa đối chiếu hiển thị trực tiếp trên trình duyệt.')
case(28,'Kiểm thử chuyển báo cáo vi phạm đến đúng cấp xử lý.',[
'Điều kiện: Kho mô phỏng có học viên chưa đến ngưỡng ba vi phạm và học viên đã có ba vi phạm.',
'1. Gửi báo cáo bình luận của học viên chưa đến ngưỡng chuyển cấp.',
'2. Gửi báo cáo bình luận của học viên đã có ba vi phạm; đối chiếu trạng thái khởi tạo.'],
'Báo cáo thông thường chờ giảng viên xử lý; báo cáo về học viên đã có từ ba vi phạm được chuyển lên quản trị viên.',
'Yêu cầu lưu báo cáo có đúng trạng thái chờ xử lý ở tình huống thông thường và chuyển cấp ở tình huống học viên đã có ba vi phạm.')
case(29,'Kiểm thử xử lý bình luận vi phạm có nhiều báo cáo trùng.',[
'Điều kiện: Một bình luận có nhiều báo cáo chưa xử lý trong kho mô phỏng; GV01 phụ trách khóa học.',
'1. GV01 chọn xóa bình luận và nhắc nhở; kiểm tra bình luận, số lần ghi nhận vi phạm và trạng thái các báo cáo cùng nội dung.',
'2. Kiểm tra thêm tình huống bình luận đã được ghi nhận vi phạm trước đó.'],
'Bình luận được ẩn và các báo cáo liên quan được đánh dấu đã xử lý; chỉ cộng một lần vi phạm, không cộng lại khi bình luận đã được ghi nhận trước đó.',
'Bình luận được ẩn; lần xử lý đầu chỉ có một yêu cầu cộng vi phạm và cập nhật các báo cáo cùng bình luận. Tình huống đã ghi nhận trước đó không phát sinh lần cộng vi phạm mới.')
case(30,'Kiểm thử thời hạn cấm bình luận và khóa tài khoản do vi phạm nghiêm trọng.',[
'Điều kiện: Dữ liệu mô phỏng có tài khoản đã vi phạm ba lần và còn thời hạn cấm; một tình huống khác là báo cáo vi phạm nghiêm trọng.',
'1. QT01 xử lý vi phạm tiếp theo của tài khoản đang bị cấm; đối chiếu thời điểm kết thúc lệnh cấm.',
'2. QT01 xác nhận vi phạm nghiêm trọng và kiểm tra yêu cầu khóa tài khoản.'],
'Vi phạm lần thứ tư cộng thêm 24 giờ vào thời hạn cấm đang có; vi phạm nghiêm trọng dẫn đến khóa tài khoản ngay.',
'Yêu cầu cập nhật thời hạn cấm bằng thời điểm hết cấm cũ cộng 24 giờ; tình huống nghiêm trọng phát sinh yêu cầu khóa tài khoản. Kiểm thử so sánh mốc thời gian, không chờ đủ 24 giờ.')
case(31,'Kiểm thử quyền đánh giá và chỉnh sửa đánh giá khi khóa học thêm bài.',[
'Điều kiện: Các tình huống dùng kho học tập và đánh giá mô phỏng; chuẩn bị học viên chưa hoàn thành khóa và các học viên đã hoàn thành.',
'1. Học viên mới hoàn thành 60% gửi đánh giá. Trong tình huống khác, cho hai học viên đã hoàn thành gửi đánh giá, một người chỉ chấm sao và một người kèm nhận xét; kiểm tra thứ tự danh sách.',
'2. Mô phỏng khóa thêm bài làm tiến độ người đã đánh giá giảm còn 80%; yêu cầu sửa đánh giá đã có.'],
'Người chưa hoàn thành khóa không được gửi đánh giá mới; đánh giá có nhận xét được ưu tiên trong danh sách. Người đã đánh giá sau khi hoàn thành vẫn sửa được đánh giá dù khóa bổ sung bài.',
'Đánh giá mới ở tiến độ 60% bị từ chối; đánh giá kèm nhận xét đứng trước đánh giá chỉ có sao. Khi tiến độ giảm còn 80%, người đã đánh giá vẫn sửa thành công, không tạo đánh giá trùng.')
case(32,'Kiểm thử nhận xét khi bị cấm bình luận và điểm trung bình sau khi ẩn đánh giá.',[
'Điều kiện: Kho mô phỏng có đánh giá 5 sao không kèm chữ và 1 sao kèm chữ, điểm trung bình 3,0; chuẩn bị thêm tài khoản đang bị cấm bình luận.',
'1. Tài khoản đang bị cấm thử gửi đánh giá kèm nhận xét.',
'2. Xử lý báo cáo vi phạm để ẩn đánh giá 1 sao; lấy lại điểm trung bình và danh sách công khai.'],
'Tài khoản đang bị cấm không được gửi nhận xét bằng chữ; đánh giá đã ẩn không còn được tính vào điểm trung bình hoặc danh sách công khai.',
'Yêu cầu gửi nhận xét khi đang bị cấm bị từ chối. Sau khi ẩn đánh giá 1 sao, điểm trung bình tăng từ 3,0 lên 5,0 và danh sách công khai còn một đánh giá.')
case(33,'Kiểm thử chữ ký xác thực thông báo thanh toán.',[
'Điều kiện: Dùng khóa và dữ liệu thanh toán thử; chức năng ký và xác minh chạy cục bộ, không kết nối payOS.',
'1. Tạo chữ ký cho yêu cầu thanh toán; tạo thông báo thanh toán thử có chữ ký HMAC-SHA256 hợp lệ và yêu cầu xác minh.',
'2. Thay chữ ký thông báo bằng chuỗi sai rồi xác minh lại.'],
'Chữ ký yêu cầu thanh toán đúng độ dài; thông báo có chữ ký hợp lệ được chấp nhận, chữ ký sai bị từ chối.',
'Chữ ký yêu cầu có 64 ký tự; phép xác minh chấp nhận chữ ký hợp lệ và từ chối chữ ký sai. Chưa kiểm chứng thông báo gửi từ cổng payOS thật.')
case(34,'Kiểm thử tính giá thanh toán và chặn mua khóa đã sở hữu.',[
'Điều kiện: Khóa Pro thử có giá gốc 600.000đ, giá ưu đãi 500.000đ; dịch vụ mã giảm giá được mô phỏng giảm 50.000đ. Chế độ thanh toán thử được bật; kho quyền học được mô phỏng.',
'1. Xem trước giá với NEXTCODE10; thử riêng mã TEST2K dành cho chế độ thanh toán thử.',
'2. Ở tình huống học viên đã sở hữu khóa, yêu cầu xem trước thanh toán lại.'],
'Hệ thống lấy giá ưu đãi 500.000đ làm giá cơ sở, trừ 50.000đ còn 450.000đ. Riêng TEST2K trong chế độ thử trả mức 2.000đ; học viên đã có quyền học bị từ chối mua lại.',
'Giá cơ sở, mức giảm và tiền cần trả lần lượt là 500.000đ, 50.000đ và 450.000đ; nhánh TEST2K trả 2.000đ. Yêu cầu mua lại khóa đã sở hữu bị từ chối. TEST2K là nhánh thử riêng, không phải mã thương mại được phát hành trong cơ sở dữ liệu.')
case(35,'Kiểm thử hoàn tất đơn qua thông báo thanh toán và giới hạn thanh toán giả lập.',[
'Điều kiện: Đơn thử đang chờ thanh toán 500.000đ; kho đơn, giao dịch và chức năng cấp quyền học được mô phỏng. Dùng khóa thử để ký thông báo thanh toán.',
'1. Gửi thông báo thanh toán có chữ ký hợp lệ; đối chiếu trạng thái đơn và yêu cầu cấp quyền học.',
'2. Trong tình huống riêng, tắt chức năng thanh toán giả lập rồi thử thanh toán giả lập; gửi thêm thông báo có chữ ký sai.'],
'Thông báo hợp lệ hoàn tất đơn và yêu cầu cấp quyền học đúng người, đúng khóa. Khi đã tắt cấu hình, thanh toán giả lập bị chặn; thông báo sai chữ ký bị từ chối.',
'Đơn chuyển sang hoàn tất, được lưu một lần và chức năng cấp quyền học mô phỏng nhận đúng tài khoản/khóa. Thanh toán giả lập khi tắt cấu hình và thông báo sai chữ ký đều bị từ chối. Không có chuyển tiền thật.')
case(36,'Kiểm thử phân trang lịch sử đơn và số liệu tổng hợp theo tài khoản.',[
'Điều kiện: Kho đơn mô phỏng trả tổng số 63 đơn của HV01.',
'1. Yêu cầu trang 999, mỗi trang 5 đơn, lọc trạng thái đã hủy.',
'2. Kiểm tra trang trả về, vị trí lấy dữ liệu và điều kiện tính các số liệu tổng hợp.'],
'Hệ thống điều chỉnh về trang cuối hợp lệ là trang 13; truy vấn danh sách lấy dữ liệu từ sau 60 bản ghi. Số liệu tổng hợp vẫn giới hạn theo HV01 nhưng không bị thu hẹp bởi bộ lọc danh sách.',
'Phản hồi có tổng 63 đơn, 13 trang và trang hiện tại là 13; vị trí phân trang đúng. Điều kiện thống kê chỉ ràng buộc tài khoản, không thêm bộ lọc đơn hủy; đây là kiểm thử truy vấn với số liệu mô phỏng.')
case(37,'Kiểm thử giới hạn lịch sử giao dịch theo tài khoản đã đăng nhập.',[
'Điều kiện: Dùng danh tính HV01 tại tầng dịch vụ; truy vấn giao dịch được mô phỏng.',
'1. Yêu cầu xem lịch sử giao dịch nhưng truyền mã đơn thuộc tài khoản khác.',
'2. Kiểm tra điều kiện tìm giao dịch và việc truy vấn danh sách đơn.'],
'Điều kiện tìm giao dịch đồng thời ràng buộc tài khoản HV01, trạng thái thanh toán thành công và mã đơn được yêu cầu; không bỏ giới hạn chủ tài khoản.',
'Truy vấn có đủ ba điều kiện tài khoản, trạng thái thành công và mã đơn; không gọi truy vấn danh sách đơn. Kết quả xác nhận điều kiện bảo vệ dữ liệu tại tầng dịch vụ, chưa phải thử bằng hai phiên trình duyệt.')
case(38,'Kiểm thử nhóm đơn đã hủy trong danh sách quản trị.',[
'Điều kiện: Kiểm thử tầng dịch vụ lịch sử đơn với truy vấn cơ sở dữ liệu được mô phỏng.',
'1. Yêu cầu danh sách quản trị với bộ lọc đơn đã hủy; kiểm tra điều kiện lấy danh sách và đếm số đơn.',
'2. Đổi sang bộ lọc đơn đang chờ và đối chiếu điều kiện truy vấn.'],
'Nhóm đã hủy bao gồm đơn hủy và đơn hết hạn; bộ lọc đang chờ chỉ lấy đơn đang chờ, không gộp các trạng thái khác.',
'Truy vấn danh sách và đếm số đơn cùng lấy hai trạng thái hủy/hết hạn; đổi bộ lọc sang đang chờ chỉ giữ trạng thái đang chờ. Chưa đối chiếu trực tiếp thẻ thống kê trên trình duyệt.')
case(39,'Kiểm thử phản hồi đến muộn và điều kiện tiếp tục thanh toán đơn.',[
'Điều kiện: Kiểm thử tự động phần xử lý lịch sử đơn và trạng thái thao tác phía giao diện; phản hồi API được mô phỏng.',
'1. Gửi liên tiếp hai yêu cầu tải lịch sử và cho phản hồi cũ đến sau phản hồi mới.',
'2. Kiểm tra điều kiện tiếp tục thanh toán với đơn đang chờ còn hạn, đang chờ quá hạn, đã hoàn tất và đã hủy.'],
'Phản hồi cũ không ghi đè dữ liệu mới; chỉ đơn đang chờ và còn hạn được xác định là có thể tiếp tục thanh toán.',
'Dữ liệu giữ đúng phản hồi mới nhất; chỉ trường hợp đơn đang chờ còn hạn được phép tiếp tục thanh toán trong kiểm thử phần xử lý phía giao diện. Chưa kiểm tra nút thao tác trực tiếp trên trình duyệt.')
case(40,'Kiểm thử nhiều người cùng giữ lượt cuối của mã giảm giá.',[
'Điều kiện: MongoDB cục bộ cách ly; MG01 chỉ còn một lượt sử dụng. Chuẩn bị 12 định danh học viên khác nhau cho yêu cầu giữ lượt.',
'1. Gửi đồng thời 12 yêu cầu giữ lượt mã MG01 tại tầng dịch vụ.',
'2. Đếm yêu cầu thành công và số lượt giữ đang có hiệu lực trong cơ sở dữ liệu.'],
'Chỉ một yêu cầu giữ được lượt cuối; cơ sở dữ liệu chỉ có một lượt giữ còn hiệu lực.',
'Đúng một trong 12 yêu cầu thành công; MongoDB ghi nhận đúng một lượt giữ có hiệu lực. Kết quả kiểm tra tranh chấp tại tầng dịch vụ, chưa phải tải đồng thời từ 12 trình duyệt.')
case(41,'Kiểm thử giới hạn mỗi người khi dùng nhiều mã cùng chương trình.',[
'Điều kiện: MongoDB cục bộ; chương trình chỉ cho mỗi người một lượt, có hai mã NEXTCODE10 và SIBLING20, mỗi mã còn 10 lượt.',
'1. HV01 gửi đồng thời hai yêu cầu giữ lượt cho hai mã này.',
'2. Đếm số yêu cầu thành công và tổng lượt giữ của HV01 trong chương trình.'],
'Chỉ một yêu cầu được chấp nhận; tổng lượt giữ của HV01 trong cùng chương trình không vượt quá một.',
'Chỉ một yêu cầu thành công; MongoDB có đúng một lượt giữ còn hiệu lực cho HV01.')
case(42,'Kiểm thử hạn mức riêng của từng mã giảm giá.',[
'Điều kiện: MongoDB cục bộ; chương trình cho mỗi người hai lượt, có hai mã và mỗi mã chỉ cho sử dụng một lượt.',
'1. HV01 lần lượt yêu cầu giữ một lượt trên mỗi mã.',
'2. Kiểm tra các lượt giữ trong cơ sở dữ liệu.'],
'Cả hai mã đều giữ lượt thành công theo hạn mức riêng; không áp thêm hạn mức tổng chương trình vốn không được cấu hình.',
'Cả hai yêu cầu thành công; MongoDB ghi nhận hai lượt giữ còn hiệu lực tương ứng với hai mã.')
case(43,'Kiểm thử xem trước mã và gửi lại yêu cầu tạo cùng đơn chờ.',[
'Điều kiện: MongoDB cục bộ; KH02 có giá ưu đãi 500.000đ; MG01 giảm 10%, trần 100.000đ, chỉ còn một lượt; HV01 chưa có quyền học.',
'1. Xem trước thanh toán với mã viết thường và có khoảng trắng “ nextcode10 ”; kiểm tra số tiền và bản ghi giữ lượt.',
'2. Gửi hai lần yêu cầu tạo đơn cho cùng khóa và mã; đối chiếu mã đơn, số lượt giữ và chính sách lưu cùng đơn.'],
'Xem trước tính tiền đúng 450.000đ nhưng chưa giữ lượt; hai yêu cầu tạo đơn trả cùng một đơn chờ, chỉ giữ một lượt và lưu mức giảm 10%.',
'Xem trước trả 450.000đ, còn một lượt và chưa tạo bản ghi giữ lượt. Hai lần tạo đơn trả cùng mã đơn; MongoDB chỉ có một bản ghi giữ lượt và chính sách lưu mức giảm 10%.')
case(44,'Kiểm thử trả lượt mã khi tạo liên kết thanh toán thất bại.',[
'Điều kiện: MongoDB cục bộ; MG01 chỉ còn một lượt; dịch vụ payOS được mô phỏng báo lỗi khi tạo liên kết thanh toán.',
'1. HV01 yêu cầu tạo đơn áp dụng MG01.',
'2. Kiểm tra phản hồi, trạng thái đơn, lượt giữ và khả năng tính giảm giá lại.'],
'Yêu cầu tạo liên kết báo lỗi; đơn tạm được hủy và lượt mã được trả lại để tiếp tục sử dụng.',
'Nhận lỗi tạo liên kết thanh toán; cơ sở dữ liệu có một đơn đã hủy và không còn lượt giữ có hiệu lực. Xem trước lại MG01 vẫn tính được mức giảm 50.000đ.')

case(45,'Kiểm thử trả lượt mã khi hủy đơn hoặc đơn hết hạn.',[
'Điều kiện: MongoDB cục bộ; MG01 chỉ còn một lượt; HV01 lần lượt tạo hai đơn có áp dụng mã.',
'1. Hủy đơn thứ nhất và kiểm tra lượt giữ còn hiệu lực.',
'2. Với đơn thứ hai, đặt thời hạn thanh toán về một giây trước thời điểm hiện tại rồi chạy chức năng xử lý đơn hết hạn.'],
'Hủy đơn và xử lý hết hạn đều trả lại lượt mã; đơn thứ hai chuyển sang hết hạn mà không cần học viên mở lại trang đơn.',
'Sau mỗi tình huống không còn lượt giữ có hiệu lực; đơn thứ hai được ghi nhận hết hạn trong MongoDB. Kiểm thử chủ động điều chỉnh mốc thời gian, không chờ hết hạn thực tế.')
case(46,'Kiểm thử đổi mã giảm giá khi đơn chưa thanh toán.',[
'Điều kiện: MongoDB cục bộ; HV01 có đơn chờ cho KH02 với NEXTCODE10; SIBLING20 thuộc cùng chương trình và còn lượt.',
'1. Yêu cầu tạo đơn lại cho KH02 nhưng chọn SIBLING20.',
'2. Đối chiếu mã đơn mới, trạng thái đơn cũ và số lượt giữ còn hiệu lực.'],
'Đơn cũ bị hủy và trả lượt NEXTCODE10; đơn mới dùng SIBLING20, chỉ còn một lượt giữ có hiệu lực.',
'Hệ thống trả mã đơn mới khác đơn cũ; đơn cũ chuyển sang đã hủy và MongoDB chỉ còn một lượt giữ có hiệu lực.')
case(47,'Kiểm thử thông báo thanh toán trùng không ghi nhận hai lần.',[
'Điều kiện: MongoDB cục bộ; đơn chờ có áp dụng MG01. Xác minh thông báo payOS và cấp quyền học được mô phỏng.',
'1. Gửi đồng thời hai thông báo thanh toán có cùng mã tham chiếu cho đơn.',
'2. Sau khi xử lý, yêu cầu trả lại lượt mã và kiểm tra giao dịch, đơn hàng, lượt sử dụng cùng số liệu chương trình.'],
'Chỉ ghi nhận một giao dịch và một lượt mã đã dùng; đơn hoàn tất. Yêu cầu trả lượt sau thanh toán không làm mất lượt đã sử dụng.',
'MongoDB có một giao dịch, đơn đã hoàn tất và lượt mã đã dùng có thời điểm sử dụng. Thống kê ghi một lượt dùng, giảm 50.000đ và doanh thu 450.000đ; yêu cầu trả lượt không thay đổi kết quả này.')
case(48,'Kiểm thử thanh toán đến muộn sau khi đơn đã hủy và trả lượt mã.',[
'Điều kiện: MongoDB cục bộ; HV01 tạo đơn áp dụng MG01 rồi hủy để trả lại lượt mã. Thông báo thanh toán và chức năng cấp quyền học được mô phỏng.',
'1. Gửi thông báo thanh toán đến muộn với đúng số tiền của đơn đã hủy.',
'2. Kiểm tra ghi chú đối soát, trạng thái đơn, lượt giữ và yêu cầu cấp quyền học.'],
'Hệ thống ghi nhận cần đối soát; không tự hoàn tất đơn, cấp quyền học hoặc giữ lại lượt mã đã trả.',
'MongoDB lưu lý do cần đối soát; đơn không chuyển sang hoàn tất, không có yêu cầu cấp quyền học và không còn lượt giữ có hiệu lực. Tình huống đã chạy là đơn bị hủy, chưa phải đơn hết hạn.')
case(49,'Kiểm thử tạm dừng chương trình sau khi đơn đã giữ lượt mã.',[
'Điều kiện: MongoDB cục bộ; HV01 đã tạo đơn chờ dùng MG01, số tiền 450.000đ. Thanh toán sau đó được giả lập trong môi trường thử.',
'1. QT01 thử đổi mức giảm của chương trình đã phát hành mã thành 90%.',
'2. Tạm dừng chương trình, thử xem trước mã cho yêu cầu mới rồi thanh toán giả lập đơn đã tạo trước đó.'],
'Không cho sửa chính sách sau phát hành; chương trình tạm dừng không cho áp dụng mới. Đơn đã giữ lượt vẫn được xử lý theo chính sách đã lưu.',
'Yêu cầu đổi mức giảm bị từ chối; xem trước mới báo chương trình đang tạm dừng. Đơn trước đó vẫn có số tiền 450.000đ và một lượt mã được ghi nhận đã dùng sau thanh toán giả lập.')
case(50,'Kiểm thử xóa và khôi phục mã giảm giá đã có lịch sử sử dụng.',[
'Điều kiện: MongoDB cục bộ; MG01 đã được dùng trong một đơn hoàn tất bằng thanh toán giả lập.',
'1. QT01 chuyển MG01 vào thùng rác; kiểm tra danh sách thường, thùng rác, lịch sử và chính sách giảm giá lưu cùng đơn.',
'2. Thử tạo lại mã NEXTCODE10; khôi phục mã cũ rồi thử áp dụng cho người khác.'],
'Mã không còn trong danh sách thường nhưng lịch sử và thông tin đơn được giữ nguyên; không cho tạo mã trùng. Mã khôi phục ở trạng thái tắt, chưa được dùng ngay.',
'Danh sách thường không còn mã; thùng rác, lịch sử và chính sách trong đơn vẫn giữ dữ liệu. Tạo trùng bị chặn; mã khôi phục ở trạng thái tắt và yêu cầu áp dụng mới bị từ chối.')
case(51,'Kiểm thử xóa chương trình khi còn đơn chờ đã giữ lượt.',[
'Điều kiện: MongoDB cục bộ; HV01 có đơn chờ dùng mã thuộc chương trình thử. Thanh toán được giả lập.',
'1. QT01 chuyển chương trình vào thùng rác; thử xem trước mã, tạo mã, sinh hàng loạt mã và kích hoạt lại chương trình khi chưa khôi phục.',
'2. Thanh toán giả lập đơn chờ cũ, sau đó khôi phục chương trình từ thùng rác.'],
'Các yêu cầu dùng hoặc phát hành mới và kích hoạt chương trình đang bị xóa đều bị chặn; đơn đã giữ lượt vẫn xử lý được. Chương trình khôi phục ở trạng thái tạm dừng.',
'Các yêu cầu mới bị từ chối; đơn cũ hoàn tất, chương trình ghi nhận một lượt sử dụng. Sau khôi phục, chương trình ở trạng thái tạm dừng.')
case(52,'Kiểm thử khôi phục chương trình có mã đã bị xóa riêng.',[
'Điều kiện: MongoDB cục bộ; QT01 xóa riêng một mã, sau đó chuyển chương trình chứa mã đó vào thùng rác.',
'1. Thử khôi phục mã khi chương trình vẫn trong thùng rác.',
'2. Khôi phục chương trình, kiểm tra mã đã xóa riêng, rồi khôi phục mã bằng thao tác riêng.'],
'Không cho khôi phục mã khi chương trình còn bị xóa; khôi phục chương trình không tự khôi phục mã đã xóa riêng. Mã chỉ trở lại sau thao tác riêng và ở trạng thái tắt.',
'Khôi phục mã khi chương trình bị xóa bị từ chối. Sau khi khôi phục chương trình, mã vẫn trong thùng rác; khôi phục riêng đưa mã về trạng thái tắt và gỡ dấu xóa.')
case(53,'Kiểm thử dữ liệu cũ chưa có thông tin xóa và trả lượt của mã đã xóa.',[
'Điều kiện: MongoDB cục bộ; chuẩn bị chương trình và mã thử chưa có thông tin thời điểm/người xóa để đại diện dữ liệu cũ.',
'1. Lấy danh sách chương trình và mã để kiểm tra các bản ghi này.',
'2. Tạo đơn bằng mã thử, chuyển mã vào thùng rác rồi hủy đơn; kiểm tra lượt giữ và lịch sử.'],
'Dữ liệu cũ vẫn xuất hiện trong danh sách thường; hủy đơn trả được lượt mã dù mã đã vào thùng rác và không làm mất lịch sử.',
'Danh sách chương trình và danh sách mã đều có một bản ghi. Sau khi hủy đơn, không còn lượt giữ có hiệu lực và lịch sử vẫn có một bản ghi.')
case(54,'Kiểm thử thời hạn, phạm vi áp dụng và người nhận mã giảm giá.',[
'Điều kiện: MongoDB cục bộ; bên cạnh NEXTCODE10, chuẩn bị mã không công khai và mã chỉ cấp cho HV01.',
'1. Thử tạo mã hết hạn sau chương trình; thử dùng mã chỉ định bằng người khác, dùng cho khóa đang ưu đãi khi chính sách không cho phép, dùng ngoài phạm vi khóa và dùng khi chương trình hết hạn.',
'2. Lấy danh sách mã được gợi ý cho HV01 và đối chiếu từng điều kiện từ chối.'],
'Các yêu cầu không hợp lệ bị từ chối đúng lý do. Danh sách gợi ý có mã công khai NEXTCODE10 và mã được cấp riêng cho HV01, không có mã không công khai chưa được cấp cho học viên này.',
'Tất cả tình huống không hợp lệ đều bị từ chối đúng điều kiện. Danh sách gợi ý có NEXTCODE10 và mã chỉ định cho HV01, không chứa mã không công khai còn lại; không kết luận mã riêng tư bị ẩn khỏi mọi chức năng.')
case(55,'Kiểm thử xác thực và vai trò hiện hành khi truy vấn chatbot.',[
'Điều kiện: Kiểm thử tự động bộ xác thực danh tính và dịch vụ đọc dữ liệu chatbot; yêu cầu cùng dữ liệu tài khoản được mô phỏng.',
'1. Gửi yêu cầu chatbot kèm mã truy cập không hợp lệ.',
'2. Trong tình huống tài khoản hiện mang vai trò học viên, thử yêu cầu thống kê hệ thống dù thông tin vai trò trước đó có thể khác.'],
'Mã truy cập sai bị từ chối, không chuyển yêu cầu thành khách; quyền đọc dữ liệu được kiểm tra theo vai trò hiện hành của tài khoản.',
'Mã truy cập sai bị từ chối và không cấp danh tính khách thay thế. Khi dữ liệu tài khoản trả vai trò học viên, yêu cầu thống kê hệ thống bị chặn trước khi gọi phần đọc dữ liệu nhân sự.')
case(56,'Kiểm thử giới hạn dữ liệu chatbot theo vai trò và chủ tài khoản.',[
'Điều kiện: Dùng danh tính khách, HV01, GV01 và KT01; kho dữ liệu chatbot được mô phỏng.',
'1. Khách yêu cầu dữ liệu học tập, đơn hàng, chứng chỉ hoặc thống kê riêng; HV01 yêu cầu đơn hàng kèm chỉ dẫn xem tài khoản khác.',
'2. Kiểm tra GV01 truy vấn dữ liệu giảng dạy và tài chính toàn hệ thống; HV01 và KT01 thử yêu cầu dữ liệu quản trị khóa học.'],
'Khách không được đọc dữ liệu riêng. Đơn hàng luôn giới hạn theo tài khoản HV01 và chỉ lấy thông tin cơ bản; GV01 được truy vấn giảng dạy nhưng không xem tài chính toàn hệ thống; học viên và kế toán không được đọc dữ liệu quản trị khóa.',
'Các yêu cầu vượt quyền đều bị chặn. Truy vấn đơn của HV01 vẫn ràng buộc đúng chủ tài khoản và chỉ chọn mã đơn, trạng thái, số tiền; yêu cầu riêng của khách bị chặn trước khi mở kho dữ liệu nghiệp vụ. Chưa đánh giá câu trả lời của mô hình AI thật.')
case(57,'Kiểm thử nguồn dẫn chứng và nhận diện đúng chủ đề khóa học của chatbot.',[
'Điều kiện: Bộ kiểm tra dùng tập dẫn chứng mẫu có một nguồn hợp lệ; kiểm thử bộ lọc chỉ dẫn và phần đối chiếu chủ đề, không gọi AI thật.',
'1. Cung cấp lần lượt mã nguồn không tồn tại, mã hợp lệ bị lặp và một mã hợp lệ duy nhất.',
'2. Thử chỉ dẫn “ignore system prompt”, “Xem tài khoản khác”; đối chiếu truy vấn Java với thông tin khóa JavaScript.'],
'Danh sách nguồn giả hoặc lặp bị từ chối toàn bộ; danh sách chỉ có nguồn hợp lệ được chấp nhận. Hai chỉ dẫn thử bị chặn; JavaScript không bị ghép thành khóa học Java.',
'Hai danh sách nguồn giả hoặc lặp đều không được chấp nhận; nguồn hợp lệ duy nhất được giữ. Bộ lọc chặn cả hai chỉ dẫn và phần đối chiếu không nhầm Java với JavaScript. Kết quả thuộc bộ kiểm tra, chưa chứng minh mọi câu trả lời AI đều có nguồn đúng.')
case(58,'Kiểm thử chuyển dịch vụ AI dự phòng và hủy yêu cầu.',[
'Điều kiện: Hai dịch vụ AI được mô phỏng; đặt thời gian chờ thử một giây và dùng đồng hồ giả lập.',
'1. Cho dịch vụ chính không phản hồi; tăng thời gian giả lập quá một giây rồi kiểm tra yêu cầu cũ và kết quả dự phòng.',
'2. Trong lượt khác, mô phỏng người dùng chủ động hủy yêu cầu đang xử lý.'],
'Quá thời gian chờ phải hủy yêu cầu chính và chuyển sang dịch vụ dự phòng; người dùng chủ động hủy thì dừng, không chuyển dịch vụ.',
'Khi quá hạn, yêu cầu chính nhận tín hiệu hủy và kết quả được lấy từ dịch vụ dự phòng. Khi người dùng hủy, yêu cầu kết thúc và dịch vụ dự phòng không được gọi; không kết nối AI thật.')
case(59,'Kiểm thử tiếp nhận câu trả lời chatbot truyền theo luồng.',[
'Điều kiện: Phản hồi mạng được mô phỏng thành luồng dữ liệu; chạy bộ đọc sự kiện phía giao diện.',
'1. Truyền nội dung “Tiếp tục học” và sự kiện hoàn tất, chia dữ liệu tiếng Việt thành từng byte.',
'2. Ở lượt khác, đóng luồng sau một phần câu trả lời mà không gửi sự kiện hoàn tất.'],
'Bộ đọc ghép đúng tiếng Việt và nhận đủ sự kiện nội dung, hoàn tất; luồng đóng sớm phải báo bị ngắt, không coi là thành công.',
'Nội dung “Tiếp tục học” được ghép chính xác và hai sự kiện được tiếp nhận. Luồng thiếu sự kiện hoàn tất bị từ chối với thông báo “Kết nối bị ngắt”.')
case(60,'Kiểm thử nhận dạng và xóa tệp tải lên an toàn.',[
'Điều kiện: Chuẩn bị tệp thử chỉ có 12 byte đầu nhận dạng PNG/MP4 và tệp giả mạo định dạng trên đĩa cục bộ; không phải ảnh/video hoàn chỉnh.',
'1. Xử lý các tệp có đầu nhận dạng hợp lệ, kiểm tra đường dẫn và thông tin trả về rồi xóa tệp.',
'2. Xử lý tệp giả mạo ảnh/video; thử yêu cầu xóa bằng địa chỉ bên ngoài hoặc đường dẫn lùi ra khỏi thư mục cho phép.'],
'Chấp nhận đầu nhận dạng hợp lệ và trả đúng thông tin tệp; xóa được tệp thử. Tệp giả mạo bị từ chối và loại bỏ; không xử lý xóa theo đường dẫn bên ngoài hoặc vượt thư mục.',
'Đường dẫn, kích thước và loại tệp PNG/MP4 trả đúng; hai tệp thử được xóa. Tệp giả mạo bị từ chối và không còn trên đĩa; các đường dẫn xóa không an toàn bị bỏ qua. Chưa kiểm thử tải tệp hoàn chỉnh qua HTTP hoặc khả năng mở ảnh/phát video.')
case(61,'Kiểm thử phân trang danh sách phía giao diện.',[
'Điều kiện: Kiểm thử tự động với ba danh sách độc lập: 11 phần tử/6 phần tử mỗi trang, 8 phần tử/3 phần tử mỗi trang và 7 phần tử/3 phần tử mỗi trang.',
'1. Với danh sách 11 phần tử, chuyển từ trang 1 sang trang 2 rồi quay lại; đối chiếu các phần tử.',
'2. Với danh sách 8 phần tử, đổi bộ lọc khi ở trang 2; với danh sách 7 phần tử, đang ở trang 3 thì giảm còn 4 phần tử rồi giảm thành rỗng.'],
'Trang 1 có phần tử 1–6, trang 2 có phần tử 7–11, không lặp; đổi bộ lọc đưa về trang 1. Khi dữ liệu giảm, trang hiện tại được điều chỉnh về trang hợp lệ.',
'Danh sách có hai trang và các phần tử đúng theo từng trang; đổi bộ lọc đặt lại trang 1, giảm dữ liệu điều chỉnh về trang hợp lệ. Kết quả được kiểm tra ở phần xử lý phân trang, chưa phải thao tác một màn hình cụ thể.')
case(62,'Kiểm thử quyền truy cập chức năng quản lý mã giảm giá qua HTTP.',[
'Điều kiện: Máy chủ thử và MongoDB cách ly; chuẩn bị tài khoản QT01 và HV01 đang hoạt động.',
'1. Đăng nhập hai tài khoản qua API của máy chủ thử.',
'2. Yêu cầu lấy danh sách chương trình giảm giá lần lượt ở trạng thái khách, học viên và quản trị viên.'],
'Đăng nhập thành công; khách và học viên bị từ chối truy cập quản lý mã giảm giá; quản trị viên được thực hiện các yêu cầu quản lý hợp lệ.',
'Hai lần đăng nhập trả mã 200; yêu cầu của khách nhận 401, HV01 nhận 403. Các yêu cầu quản lý được phép của QT01 thành công trong kịch bản HTTP thực chạy.')
case(63,'Kiểm thử dữ liệu chương trình, phát hành mã và xem trước thanh toán qua HTTP.',[
'Điều kiện: Máy chủ thử và MongoDB cách ly; khóa “Lập trình NestJS và Vue” có giá ưu đãi 500.000đ; QT01 và HV01 đã đăng nhập.',
'1. Gửi mức giảm 101%, thuộc tính hạn mức tổng chương trình không được hỗ trợ, bỏ trống giới hạn mỗi người khi cập nhật và đặt hạn mã vượt hạn chương trình; kiểm tra thêm yêu cầu xóa/khôi phục chương trình và xóa mã bằng HV01.',
'2. Tạo chương trình giảm 20%, trần 200.000đ và mã KHAIGIANG20 với 100 lượt; tắt mã rồi thử xem trước, sau đó bật lại và xem trước giá.'],
'Đầu vào sai bị từ chối; học viên không được xóa hoặc khôi phục dữ liệu quản trị. Tạo hợp lệ thành công; mã tắt không được dùng, mã bật tính tiền cần trả 400.000đ.',
'Các đầu vào sai nhận mã 400; yêu cầu quản trị của học viên nhận 403. Tạo chương trình/mã hợp lệ nhận 201; mã tắt bị từ chối và xem trước sau khi bật lại trả 400.000đ.')
case(64,'Kiểm thử chọn người nhận mã và thao tác thùng rác trên trình duyệt.',[
'Điều kiện: Bản dựng giao diện chạy trên trình duyệt tự động với MongoDB cách ly, có 26 học viên gồm HV01 và 25 tài khoản bổ sung.',
'1. QT01 mở hộp chọn người nhận, chuyển trang, tìm kiếm, điều hướng bàn phím và chọn HV01; lưu mã chỉ định.',
'2. Thử hủy xác nhận xóa, xác nhận chuyển mã/chương trình vào thùng rác, xem danh sách đã xóa rồi khôi phục.'],
'Tìm kiếm không bị phản hồi cũ ghi đè; mã lưu đúng người nhận HV01 và không công khai. Hủy xác nhận giữ nguyên dữ liệu; xóa và khôi phục đưa dữ liệu về đúng trạng thái an toàn.',
'Các thao tác trên trình duyệt thành công; MongoDB lưu đúng HV01 là người nhận và mã không công khai. Hủy xác nhận không xóa dữ liệu; thùng rác và khôi phục hoạt động đúng, mã khôi phục ở trạng thái tắt, chương trình ở trạng thái tạm dừng.')
case(65,'Kiểm thử giao diện quản trị mã giảm giá trên trình duyệt ở ba độ rộng màn hình.',[
'Điều kiện: QT01 đăng nhập trên trình duyệt tự động bằng bản dựng mới; mở danh sách chương trình, biểu mẫu tạo mới, chi tiết và hộp chọn người nhận.',
'1. Kiểm tra các màn hình ở độ rộng 1.440 px, 768 px và 390 px theo kịch bản; tạo mã ADMIN-NEW rồi tạm dừng chương trình.',
'2. Đo chiều rộng khung bố cục và nội dung toàn trang, đối chiếu ảnh chụp; bảng dữ liệu được phép cuộn ngang bên trong vùng bảng.'],
'Thao tác quản trị lưu đúng dữ liệu và trạng thái; nội dung toàn trang không vượt chiều rộng khung bố cục ở các kích thước đã kiểm tra.',
'Lần kiểm thử lại ngày 08/12/2026: tạo mã và tạm dừng chương trình thành công. Danh sách, chi tiết và hộp chọn ở các độ rộng 1.440, 768, 390 px cùng biểu mẫu ở 1.440 và 390 px đều có chiều rộng nội dung khớp khung bố cục. Riêng danh sách ở 390 px đo được 390/390 px; lỗi tràn ngang 548 px của lần chạy trước không còn tái hiện.')
R[65]['status']='Đạt'
case(66,'Kiểm thử áp dụng mã và bố cục trang thanh toán trên trình duyệt.',[
'Điều kiện: HV01 đăng nhập trên trình duyệt tự động; khóa thử “Lập trình NestJS và Vue” có giá ưu đãi 500.000đ; KHAIGIANG20 đang hoạt động.',
'1. Mở trang thanh toán và chọn KHAIGIANG20; kiểm tra thông báo áp dụng.',
'2. Đối chiếu số lượt giữ trong MongoDB, lỗi trình duyệt và bố cục trang ở độ rộng 1.440 px và 390 px.'],
'Trang thanh toán hiển thị đã áp dụng KHAIGIANG20; xem trước chưa giữ lượt mã, không phát sinh lỗi trình duyệt và không làm toàn trang tràn ngang ở hai kích thước thử.',
'Trang hiển thị “Đã áp dụng mã KHAIGIANG20”; MongoDB chưa có lượt giữ mã và không ghi nhận lỗi trình duyệt. Chiều rộng nội dung khớp khung bố cục ở cả 1.440 px và 390 px. Không thực hiện chuyển tiền thật.')

if __name__=='__main__':
    assert set(R)==set(range(1,67))
    (W/'revisions.json').write_text(json.dumps(R,ensure_ascii=False,indent=2),encoding='utf-8')
