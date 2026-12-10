REPLACE={
829:'Chương này trình bày cách thiết kế và cài đặt NextCode theo các yêu cầu ở Chương 1 và công nghệ ở Chương 2. Nội dung đi từ kiến trúc, trách nhiệm của các thành phần đến cấu trúc dữ liệu, giao diện và các luồng nghiệp vụ chính. Chương cũng làm rõ phần tích hợp mã giảm giá và chatbot, cùng điều kiện cấu hình để chạy hệ thống.',
838:'Ngoài MongoDB, máy chủ kết nối SMTP để gửi OTP và payOS để tạo, đối soát thanh toán. Module chatbot kết nối dịch vụ mô hình AI theo cấu hình, sử dụng LangChain và LangGraph để điều phối tra cứu. Hình ảnh, video và tài liệu tải lên nằm trong thư mục public của máy chủ; cơ sở dữ liệu lưu đường dẫn và thông tin mô tả tệp.',
839:'Trình duyệt gọi API tại /api/v1 để lấy hoặc thay đổi dữ liệu nghiệp vụ. API công khai chỉ trả khóa đã duyệt. Khi tạo đơn Pro, máy chủ đọc giá của khóa, kiểm tra chính sách mã giảm giá trong cơ sở dữ liệu và xác định số tiền trước khi liên hệ payOS. Riêng chatbot nhận yêu cầu POST và trả các sự kiện SSE qua cùng máy chủ; trình duyệt đọc luồng bằng Fetch API.',
840:'Các quyết định về quyền học, giá thanh toán, hạn mức mã và dữ liệu chatbot được kiểm tra tại máy chủ. Việc ẩn nút hoặc chặn tuyến đường trên giao diện chỉ hỗ trợ thao tác. Học liệu được cung cấp bằng đường dẫn tĩnh như mô tả tại mục 3.5.7. Các module nghiệp vụ cùng chạy trong một ứng dụng NestJS; kiến trúc hiện tại không tách thành các dịch vụ triển khai độc lập.',
882:'Dữ liệu gồm các nhóm tài khoản, nội dung và học tập, thanh toán và mã giảm giá, tương tác và kiểm duyệt. Chatbot đọc dữ liệu được phép từ các nhóm này, đồng thời lưu ngữ cảnh tham chiếu riêng. Mối liên hệ giữa các tài liệu được biểu diễn bằng mã định danh và kiểm tra trong service; MongoDB không tạo ràng buộc khóa ngoại như cơ sở dữ liệu quan hệ.',
892:'Phiên bản hiện tại sử dụng 18 tập hợp dữ liệu có schema Mongoose lưu riêng và tập hợp chat_contexts được truy cập qua kết nối MongoDB, tổng cộng 19 tập hợp trong phạm vi mô tả. Chapter, Lesson và QuizQuestion là tài liệu con của Course. Lịch sử vi phạm và phản ứng bình luận cũng được lưu lồng. Ba tập hợp coupon_campaigns, coupon_codes, coupon_redemptions lưu chính sách, mã phát hành và lịch sử giữ/sử dụng lượt; mã giảm giá không còn được khai báo cố định trong service đơn hàng.',
1021:'Các ảnh trong mục này được chụp từ bản dựng của mã nguồn đang rà soát, với tài khoản và khóa học minh họa trong cơ sở dữ liệu cách ly. Tên khóa, học phí, mã ưu đãi và số liệu trên ảnh chỉ phục vụ trình bày giao diện, không phải giao dịch hay kết quả học tập thực tế. Điều kiện xử lý tại máy chủ được trình bày ở mục 3.5.',
1034:'Trang khóa học đặt ô tìm kiếm ở phần đầu và các lựa chọn lọc cạnh kết quả. Người dùng lọc theo loại khóa, danh mục, trình độ, khoảng giá và mức đánh giá, đồng thời chọn cách sắp xếp. Mỗi thẻ thể hiện tên, giảng viên, số bài, thời lượng và học phí. Hình 3.10 minh họa bố cục danh sách với dữ liệu thử.',
1037:'Hình 3.10 Giao diện danh sách và bộ lọc khóa học',
1052:'Khu vực quản lý sử dụng thanh điều hướng bên trái và vùng làm việc chính. Giảng viên xem các khóa được phân công, tìm theo tên, lọc trạng thái và mở màn hình biên soạn hoặc theo dõi học viên. Quản trị viên sử dụng thêm quản lý người dùng, xét duyệt khóa, đơn hàng và mã giảm giá theo quyền được cấp.',
1066:'Đăng nhập kiểm tra tài khoản và mật khẩu rồi cấp JWT truy cập cùng mã làm mới ngẫu nhiên. Giao diện giữ mã truy cập trong bộ nhớ; cookie HttpOnly giữ mã làm mới. Dạng mã làm mới hiện tại gồm mã bản ghi và phần bí mật, giúp tìm bản ghi theo _id rồi đối chiếu bản băm Argon2; chương trình vẫn hỗ trợ dạng cũ. Làm mới hợp lệ thu hồi mã cũ, cấp mã mới; phát hiện sử dụng lại mã đã thu hồi dẫn đến thu hồi các mã làm mới của tài khoản. Axios phối hợp một yêu cầu làm mới khi nhiều API cùng gặp lỗi hết phiên và chỉ thử lại yêu cầu ban đầu một lần.',
1071:'API nghiệp vụ dùng cấu trúc phản hồi chung và ngoại lệ để giao diện thông báo lỗi. Luồng chatbot dùng text/event-stream thay cho gói JSON thông thường, với các sự kiện bắt đầu, trạng thái, nội dung, nguồn và kết thúc hoặc thất bại. Bảng 3.20 chỉ liệt kê một số API đại diện; chi tiết thao tác nằm trong controller của từng module.',
1079:'Service kiểm tra người thực hiện và trạng thái hiện tại trước khi chuyển trạng thái. Lệnh cập nhật có điều kiện khớp trạng thái đã đọc; nếu có thay đổi đồng thời, giao diện cần tải lại. Khóa APPROVED mới được truy vấn công khai. Giảng viên có thể sửa khóa được giao ở trạng thái DRAFT hoặc APPROVED theo điều kiện trong service; sửa nội dung của khóa APPROVED đưa khóa trở lại DRAFT để duyệt lại, thay vì giữ nguyên việc công bố nội dung vừa sửa.',
1086:'Khi mua khóa Pro, máy chủ kiểm tra khóa đã duyệt, giá và quyền sở hữu. Học viên chọn mã được gợi ý hoặc nhập mã; việc xem trước chỉ kiểm tra và tính giá, chưa giữ lượt. Khi tạo đơn, máy chủ lưu giá gốc, giá ưu đãi, số tiền giảm, finalAmount và bản chụp chính sách couponSnapshot, đồng thời giữ lượt mã nếu có. Đơn chờ còn phù hợp có thể được sử dụng lại; thay đổi lựa chọn mã phải xử lý đơn chờ cũ trước.',
1087:'Sau khi giữ lượt thành công, máy chủ yêu cầu payOS tạo liên kết và QR. Nếu không tạo xong yêu cầu thanh toán, đơn được đóng và lượt đang giữ được trả theo điều kiện xử lý. Webhook được kiểm tra chữ ký trước khi đối chiếu đơn và số tiền; việc đồng bộ lại trạng thái cũng lấy dữ liệu từ payOS. Đơn có thời hạn mặc định 15 phút, có thể cấu hình; tác vụ định kỳ kiểm tra các đơn chờ hết hạn để đóng đơn và giải phóng lượt mã.',
1088:'Luồng hoàn tất ghi nhận giao dịch, kiểm tra lượt mã, đánh dấu sử dụng khi đủ điều kiện, cập nhật đơn và cấp quyền học. Mã tham chiếu giao dịch có chỉ mục duy nhất; Enrollment cũng giới hạn một cặp học viên và khóa. Nếu tiền đến sau khi lượt mã đã được giải phóng, chương trình ghi paymentReviewReason để đối soát và chưa tự cấp quyền học. Các bước lưu diễn ra nối tiếp, chưa được bao trong một giao dịch cơ sở dữ liệu nhiều tài liệu; vì vậy không được đồng nhất cơ chế giữ lượt nguyên tử với tính nguyên tử của toàn bộ thanh toán.',
1089:'Quản trị viên hoặc kế toán có quyền ở API xác nhận thủ công theo trạng thái và điều kiện của đơn; đơn đã hủy bị từ chối. Giao dịch thủ công lưu người xác nhận, vai trò và thời điểm. Đơn có lượt mã đã trả vẫn phải đi qua kiểm tra đối soát, không mặc nhiên cấp quyền vì đã có thông tin thanh toán. Giả lập thanh toán chỉ phục vụ phát triển và trình diễn khi được bật ngoài môi trường production.',
1103:'Giao diện dựng chứng chỉ từ dữ liệu trả về và hỗ trợ tải PDF một trang theo chiều ngang ngay trong trình duyệt. Thành phần CertificateCardView vẽ nội dung lên canvas, mã hóa ảnh JPEG rồi đóng gói thành PDF và tải xuống. Máy chủ cấp bản ghi chứng chỉ, không dựng sẵn tệp PDF; fileUrl vẫn được gán trống khi cấp mới. Trường qrCode lưu liên kết tra cứu, còn hình dấu trang trí trên chứng chỉ không được xem là một mã QR xác thực.',
1108:'Đánh giá được lưu theo cặp học viên và khóa, với điểm từ 1 đến 5 và nhận xét tùy chọn. Học viên tạo đánh giá khi hoàn thành khóa; đánh giá đã có có thể sửa theo điều kiện service kể cả khi khóa được bổ sung bài làm thay đổi tiến độ. Đánh giá bị ẩn không được tự sửa. Tài khoản đang bị cấm bình luận không được gửi nhận xét bằng chữ nhưng có thể gửi điểm sao nếu đủ điều kiện. Điểm tổng hợp được tính lại từ đánh giá được phép hiển thị.',
1109:'Report lưu người gửi, loại nội dung, tác giả, khóa và lý do. Giảng viên xử lý báo cáo chờ trong khóa phụ trách; nội dung của chính giảng viên, báo cáo đã chuyển cấp hoặc tác giả đã có ít nhất ba vi phạm trước đó thuộc tuyến quản trị viên. Quản trị viên quyết định ở tuyến cuối: mức vi phạm 1–3 nhắc nhở, 4–6 cấm bình luận 24 giờ, 7–10 cấm bảy ngày, trên 10 hoặc vi phạm nghiêm trọng có thể khóa tài khoản. Khóa tài khoản đi kèm thu hồi mã làm mới.',
1120:'Máy chủ đọc cấu hình môi trường qua ConfigModule. Các nhóm chính gồm cổng chạy, địa chỉ giao diện, MongoDB, xác thực, email, OTP, thanh toán và chatbot. Bảng 3.22 mô tả các biến thực sự được sử dụng; khóa bí mật chỉ được thiết lập ở môi trường máy chủ.',
1133:'Khi kết nối thanh toán thật, payOS phải truy cập được /api/v1/payments/payos/webhook; SMTP phải kết nối được máy chủ thư. Chatbot cần cấu hình nhà cung cấp, mô hình và khóa hợp lệ cho các yêu cầu dùng mô hình; cấu hình dự phòng là tùy chọn. Các phản hồi chào hỏi và giới thiệu cố định có thể được xử lý trực tiếp. Thư mục public và MongoDB cần được lưu giữ khi thay đổi bản chạy. Với SSE, hạ tầng phân phối cần cho phép truyền phản hồi theo luồng thay vì đợi gom toàn bộ nội dung.',
1136:'Chương 3 đã trình bày kiến trúc và cách phối hợp các thành phần NextCode, thiết kế dữ liệu MongoDB, giao diện minh họa và các luồng xử lý chính. Mã giảm giá được gắn với chính sách, lượt giữ và lịch sử đơn hàng; chatbot tra cứu theo quyền và kiểm tra bằng chứng trước khi trả lời. Các quy tắc học tập, chứng chỉ và kiểm duyệt tiếp tục được kiểm tra tại máy chủ. Cấu hình và giới hạn triển khai nêu trong chương là cơ sở xác định phạm vi kiểm thử, đánh giá ở chương tiếp theo.'
}

COMPONENTS=[
('h2','3.2 Cài đặt các thành phần hệ thống'),
('body','Các công nghệ ở Chương 2 được phối hợp theo trách nhiệm cụ thể trong NextCode. Giao diện điều phối thao tác, máy chủ quyết định nghiệp vụ, MongoDB lưu kết quả, còn SMTP, payOS và dịch vụ mô hình AI cung cấp khả năng tích hợp. Hình 3.102 thể hiện cách xử lý bên trong ứng dụng, không biểu diễn các dịch vụ triển khai độc lập.'),
('fig',('components.png','Hình 3.102 Các thành phần xử lý trong ứng dụng NextCode')),
('h3','3.2.1 Giao diện web và quản lý trạng thái'),
('body','Vue 3 và TypeScript tổ chức các trang công khai, xác thực, phòng học và quản lý. Vue Router chuyển trang và kiểm tra điều kiện điều hướng theo tài khoản; Pinia giữ trạng thái xác thực dùng chung. Tailwind CSS và CSS riêng định dạng các thành phần Vue; Vuetify được đăng ký và nạp CSS nền khi khởi tạo. Các trang gọi API lấy kết quả sau thao tác; dữ liệu cục bộ chưa được coi là kết quả đã lưu.'),
('body','Axios xử lý các yêu cầu JSON, gắn mã truy cập và phối hợp làm mới phiên. Chatbot dùng Fetch API để gửi POST /api/v1/chat/stream và đọc từng khung SSE từ response.body; AbortController dừng việc nhận khi người dùng hủy. Hộp chat hiển thị tiến trình, nội dung, nguồn và các thẻ điều hướng, đồng thời ẩn ở những trang xác thực.'),
('h3','3.2.2 Máy chủ nghiệp vụ và kiểm soát truy cập'),
('body','NestJS chia ứng dụng thành các module tài khoản, khóa học, đăng ký học, chứng chỉ, đơn hàng, mã giảm giá, hỏi đáp, đánh giá, tải tệp và chatbot. Controller khai báo API; DTO và ValidationPipe kiểm tra đầu vào; guard xác thực và vai trò kiểm tra quyền chung; service tiếp tục kiểm tra chủ sở hữu, khóa được phân công và trạng thái bản ghi.'),
('body','Ví dụ, quyền INSTRUCTOR chưa đủ để sửa mọi khóa: service phải đối chiếu instructorId của khóa với người thực hiện. Với chatbot, danh tính và vai trò đang có hiệu lực được đọc lại từ users, không lấy quyền từ nội dung câu hỏi. Vai trò ACCOUNTANT có một số API đơn hàng và tổng hợp tài chính, nhưng chưa có khu vực giao diện kế toán độc lập hoàn chỉnh.'),
('h3','3.2.3 Truy cập dữ liệu và lưu trữ học liệu'),
('body','Mongoose ánh xạ schema và model đến MongoDB. Nội dung chương, bài và câu hỏi được lưu lồng trong Course; tiến độ và dữ liệu giao dịch được lưu riêng để truy vấn theo người dùng và trạng thái. Chỉ mục duy nhất bảo vệ các cặp đăng ký, chứng chỉ, mã giao dịch và các vị trí lượt mã. ChatContextService dùng kết nối MongoDB trực tiếp để lưu ngữ cảnh hội thoại có chỉ mục TTL.'),
('body','Module tải tệp lưu học liệu trong public, còn MongoDB giữ đường dẫn. Việc truy cập API bài học chịu điều kiện đăng ký và tiến độ; đường dẫn tệp vẫn được công bố theo cấu hình tĩnh hiện tại. Đây là hai phạm vi kiểm soát khác nhau và chưa có cơ chế đường dẫn video ký hết hạn.'),
('h3','3.2.4 Tích hợp email, thanh toán và chatbot'),
('body','Dịch vụ email dùng Nodemailer qua SMTP để gửi OTP đăng ký và đặt lại mật khẩu. Module đơn hàng gọi payOS để tạo liên kết, đồng bộ hoặc hủy thanh toán và xác minh webhook bằng khóa kiểm tra. CouponsService kiểm tra chính sách và giữ lượt mã trước khi yêu cầu tạo thanh toán.'),
('body','ChatService sử dụng đồ thị LangGraph gồm scope, retrieve và verify. Công cụ lookup_nextcode chỉ đọc dữ liệu nghiệp vụ theo quyền; ChatProvider kết nối Gemini hoặc OpenAI theo cấu hình qua thư viện LangChain. Máy chủ kiểm tra lại bằng chứng rồi định dạng câu trả lời. Kiến thức hướng dẫn được truy xuất theo từ khóa từ nội dung đã khai báo trong chương trình; phiên bản này không triển khai cơ sở dữ liệu vector hoặc huấn luyện mô hình riêng.')
]

CAMPAIGN=[
('name, description','Chuỗi','Tên và mô tả chương trình.'),
('discountType, discountValue','Chuỗi, số','PERCENT hoặc FIXED và mức giảm tương ứng.'),
('maxDiscountAmount','Số hoặc trống','Giới hạn số tiền giảm khi áp dụng chính sách.'),
('minOrderAmount','Số','Giá trị đơn tối thiểu để áp dụng.'),
('applicableCourseIds','Danh sách ObjectId','Các khóa được áp dụng; danh sách trống không giới hạn theo danh sách khóa.'),
('allowOnSaleCourses','Đúng hoặc sai','Cho phép áp dụng trên khóa đang có giá ưu đãi.'),
('startsAt, endsAt','Thời gian','Khoảng hiệu lực của chương trình.'),
('perUserLimit','Số','Số lượt mỗi người trong toàn chương trình, không tách theo từng mã con.'),
('status','Chuỗi','DRAFT, ACTIVE, PAUSED hoặc ENDED.'),
('policyLocked','Đúng hoặc sai','Khóa chính sách sau khi bắt đầu phát hành mã con.'),
('deletedAt, deletedBy','Thời gian, ObjectId hoặc trống','Thời điểm và người xóa mềm.'),
('createdBy, updatedBy','ObjectId','Người tạo và cập nhật chương trình.')]
CODE=[
('campaignId','ObjectId','Chương trình chứa chính sách áp dụng.'),
('code','Chuỗi','Mã được chuẩn hóa chữ hoa, không trùng toàn tập hợp.'),
('usageLimit','Số','Tổng số lượt tối đa của mã con.'),
('assignedUserId','ObjectId hoặc trống','Tài khoản được chỉ định, nếu có.'),
('isPublic','Đúng hoặc sai','Cho phép mã xuất hiện trong danh sách gợi ý phù hợp.'),
('startsAt, endsAt','Thời gian hoặc trống','Giới hạn hiệu lực riêng của mã, cùng chịu điều kiện chương trình cha.'),
('status','Chuỗi','ACTIVE hoặc DISABLED.'),
('deletedAt, deletedBy','Thời gian, ObjectId hoặc trống','Thông tin xóa mềm mã.'),
('createdBy, updatedBy','ObjectId','Người tạo và cập nhật mã.')]
REDEMPTION=[
('campaignId, couponId','ObjectId','Chương trình và mã được áp dụng.'),
('userId, orderId','ObjectId','Người sử dụng và đơn; orderId có chỉ mục duy nhất.'),
('discountAmount','Số','Số tiền giảm đã ghi nhận cho lượt này.'),
('status','Chuỗi','RESERVED, USED hoặc RELEASED.'),
('active','Đúng hoặc sai','Giữ vị trí hạn mức khi RESERVED hoặc USED; trả vị trí khi RELEASED.'),
('couponSlot','Số','Vị trí lượt trong hạn mức của mã.'),
('userSlot','Số','Vị trí lượt của người dùng trong chương trình.'),
('reservedAt, reservationExpiresAt','Thời gian','Thời điểm giữ và hạn giữ lượt.'),
('usedAt, releasedAt','Thời gian hoặc trống','Thời điểm sử dụng hoặc giải phóng.'),
('releaseReason','Chuỗi hoặc trống','Lý do trả lượt; bản ghi vẫn được giữ làm lịch sử.')]
CONTEXT=[
('_id','Chuỗi','Ghép chủ thể ngữ cảnh với conversationId; tài khoản được tách thêm theo vai trò.'),
('kind, query','Chuỗi','Loại tra cứu và truy vấn đã được xác định.'),
('refs','Danh sách đối tượng','Mã, tiêu đề và tên giảng viên tùy trường hợp của kết quả tham chiếu.'),
('seenIds','Danh sách chuỗi','Các mã đã hiển thị để hỗ trợ câu hỏi tiếp nối.'),
('listing','Đối tượng tùy chọn','Loại danh sách, truy vấn, mã đã xem, loại khóa, mã khóa và tên giảng viên khi có.'),
('expiresAt','Thời gian','Hết hạn sau 24 giờ từ lần lưu; có chỉ mục TTL và điều kiện thời hạn khi đọc.')]

NEW_DATA=[
('h3','3.3.20 Chương trình giảm giá'),
('body','CouponCampaign lưu chính sách dùng chung cho các mã phát hành. Tập hợp lưu trữ là coupon_campaigns. Các trường thời gian tạo, cập nhật được Mongoose ghi tự động. Chương trình có giới hạn lượt theo từng người, còn hạn mức tổng được đặt ở từng mã con, không có trường tổng lượt chung cho toàn chương trình.'),
('table',('Bảng 3.120 Các thuộc tính của CouponCampaign',CAMPAIGN)),
('h3','3.3.21 Mã giảm giá được phát hành'),
('body','CouponCode thuộc một chương trình và được lưu trong coupon_codes. Mã có thể công khai, riêng tư hoặc chỉ định cho một tài khoản; trạng thái, thời gian và xóa mềm đều được kiểm tra cùng chính sách cha. createdAt và updatedAt được ghi tự động.'),
('table',('Bảng 3.121 Các thuộc tính của CouponCode',CODE)),
('h3','3.3.22 Lượt giữ và sử dụng mã'),
('body','CouponRedemption nằm trong coupon_redemptions, lưu lịch sử giữ, dùng hoặc trả lượt theo đơn hàng. Hai chỉ mục duy nhất có điều kiện active = true trên (couponId, couponSlot) và (campaignId, userId, userSlot) ràng buộc đồng thời hạn mức mã và hạn mức người dùng. Một lần chèn bản ghi nhận cả hai vị trí; bản ghi đã trả lượt được giữ lại nhưng không chiếm vị trí. Các thời gian createdAt, updatedAt được ghi tự động.'),
('table',('Bảng 3.122 Các thuộc tính của CouponRedemption',REDEMPTION)),
('fig',('coupon-data.png','Hình 3.103 Liên kết dữ liệu mã giảm giá và đơn hàng')),
('h3','3.3.23 Ngữ cảnh tra cứu của chatbot'),
('body','ChatContext là cấu trúc TypeScript được ChatContextService đọc và ghi trực tiếp trong chat_contexts, không đăng ký thành model Mongoose riêng. Ngữ cảnh chỉ giữ tham chiếu phục vụ câu hỏi tiếp nối, không lưu toàn bộ lịch sử câu hỏi và trả lời. Đối với khách, chủ thể ngữ cảnh được tạo từ cookie có chữ ký; ngữ cảnh tài khoản được phân biệt theo userId và vai trò.'),
('table',('Bảng 3.123 Các trường của ChatContext',CONTEXT)),
('body','Bản ghi hết hạn bị loại ngay ở điều kiện truy vấn; tác vụ TTL của MongoDB xóa bản ghi sau đó theo cơ chế nền. Đổi tài khoản hoặc vai trò không làm ngữ cảnh cũ trở thành dữ liệu được phép cho chủ thể mới. Việc có ngữ cảnh cũng không thay thế kiểm tra quyền và đọc lại dữ liệu nghiệp vụ ở từng lượt hỏi.')
]

NEW_UI=[
('h3','3.4.6 Giao diện mã giảm giá và thanh toán'),
('body','Trang /dashboard/coupons dành cho quản trị viên, tổ chức danh sách chương trình, tìm kiếm, bộ lọc và thao tác theo trạng thái. Chi tiết chương trình có các vùng chính sách, mã phát hành và lịch sử sử dụng. Quản trị viên tạo mã đơn lẻ, phát hành theo lô, sao chép hoặc xuất CSV theo chức năng giao diện; xóa mềm và khôi phục giữ lại lịch sử liên quan.'),
('fig',('screens/coupons.png','Hình 3.104 Giao diện quản lý chương trình giảm giá')),
('body','Ở trang thanh toán, học viên xem số tiền trước và sau giảm, chọn mã được gợi ý hoặc nhập mã. Giao diện hiển thị kết quả kiểm tra từ máy chủ; mã hợp lệ lúc xem trước vẫn phải được kiểm tra và giữ lượt khi tạo đơn. Màn hình cũng xử lý đơn chờ, thao tác hủy và trạng thái cần đối soát nếu có.'),
('fig',('screens/checkout.png','Hình 3.105 Giao diện lựa chọn mã khi thanh toán khóa Pro')),
('h3','3.4.7 Giao diện chatbot'),
('body','Nút NextCode AI mở một hộp chat nổi có thể kéo sang hai bên. Người dùng nhập câu hỏi, theo dõi trạng thái xử lý, xem nguồn và mở thẻ liên kết tới nội dung được phép. Nút dừng hủy yêu cầu đang chạy; cuộc trò chuyện mới tạo ngữ cảnh mới. Hộp chat ẩn ở các tuyến đăng nhập, đăng ký, OTP và khôi phục mật khẩu.'),
('fig',('screens/chat.png','Hình 3.106 Giao diện chatbot với khách truy cập')),
('body','Ảnh minh họa câu trả lời giới thiệu khả năng được tạo từ nội dung cố định của hệ thống. Những câu hỏi về khóa, dữ liệu cá nhân và công việc quản lý đi qua các bước tra cứu, phân quyền và kiểm tra nguồn như mô tả tại mục 3.5.9; ảnh này không được dùng làm bằng chứng đã kiểm chứng chất lượng mọi câu trả lời của mô hình.')
]

NEW_FLOWS=[
('h3','3.5.8 Quản lý chính sách và giữ lượt mã giảm giá'),
('body','Quản trị viên tạo chương trình, xác định loại và mức giảm, thời gian, khóa áp dụng, điều kiện giá cùng giới hạn mỗi người. Khi phát hành mã đầu tiên, chương trình khóa chính sách để tránh sửa điều kiện đã gắn với mã. Mã con xác định chuỗi mã, tổng lượt, mức công khai và người được chỉ định nếu có. Chỉ ADMIN quản trị phần này; quyền xem tài chính của ACCOUNTANT không bao gồm quản lý mã giảm giá.'),
('body','Khi xem trước, service chuẩn hóa mã, đọc chương trình và mã còn hiệu lực, kiểm tra khóa Pro đã duyệt, giá, người dùng và các hạn mức. Khi tạo đơn, reserve tìm cặp couponSlot và userSlot khả dụng rồi chèn một CouponRedemption. Hai chỉ mục duy nhất có điều kiện cùng bảo vệ thao tác chèn; xung đột khiến service thử vị trí khác trong giới hạn xử lý, hoặc từ chối khi không còn lượt. Quy tắc này hoạt động trên MongoDB độc lập mà không đòi hỏi giao dịch nhiều tài liệu.'),
('fig',('coupon-flow.png','Hình 3.107 Luồng giữ, sử dụng và trả lượt mã giảm giá')),
('body','Lượt RESERVED chuyển sang USED khi thanh toán đủ điều kiện. Lượt được RELEASED khi đơn bị hủy, hết hạn hoặc không tạo xong thanh toán theo nhánh xử lý; active chuyển false để tái sử dụng vị trí, còn bản ghi lịch sử vẫn được giữ. Việc kiểm tra lặp lại trạng thái hạn chế dùng hoặc trả cùng lượt nhiều lần. Tiền đến sau khi lượt đã trả được ghi nhận để đối soát thay vì tự lấy lại lượt có thể đã cấp cho đơn khác.'),
('body','Xóa chương trình hoặc mã là xóa mềm, ghi deletedAt và deletedBy. Khôi phục chương trình đưa về PAUSED, khôi phục mã đưa về DISABLED để người quản trị chủ động xem xét trước khi bật lại. Đơn đã lập tiếp tục giữ bản chụp chính sách và liên kết lịch sử; thao tác xóa không xóa dấu vết đã áp dụng mã.'),
('h3','3.5.9 Tra cứu bằng chatbot và kiểm chứng câu trả lời'),
('body','Yêu cầu gửi đến POST /api/v1/chat/stream gồm prompt và conversationId tùy chọn. ChatIdentityGuard xác minh Bearer token nếu có; mã truy cập sai không được tự chuyển thành khách. Khách được nhận cookie ngữ cảnh có chữ ký. ChatReadService đọc lại người dùng và chỉ chấp nhận tài khoản đang ACTIVE, lấy vai trò hiện tại từ cơ sở dữ liệu. Chương trình xử lý trực tiếp một số câu chào, giới thiệu và khả năng; các truy vấn còn lại đi qua đồ thị LangGraph.'),
('fig',('chat-flow.png','Hình 3.108 Luồng tra cứu và kiểm tra bằng chứng của chatbot')),
('body','Bước scope xác định yêu cầu có nằm trong phạm vi NextCode và chỉ đọc dữ liệu hay không. Yêu cầu thay đổi dữ liệu, tiết lộ dữ liệu người khác hoặc trộn nội dung ngoài phạm vi bị từ chối. Bước retrieve cho mô hình gọi lookup_nextcode với tham số Zod quy định; service kiểm tra loại tra cứu, vai trò, chủ sở hữu và khóa được phân công rồi mới đọc dữ liệu. Nội dung hướng dẫn được tìm theo từ khóa từ nguồn khai báo trong chat.knowledge.ts.'),
('body','Khách đọc thông tin khóa và giảng viên công khai. Tài khoản đăng nhập đọc khóa đã đăng ký, tiến độ, đơn và chứng chỉ của mình. Giảng viên tra cứu dữ liệu giảng dạy và tổng hợp thuộc khóa phụ trách; quản trị viên có các tổng hợp quản lý; kế toán chỉ có phần tài chính được cho phép. Dữ liệu gửi tới mô hình là thông tin được lựa chọn cho mục đích tra cứu, không cung cấp toàn bộ video, nội dung bài hoặc đáp án trắc nghiệm.'),
('body','Bước verify chọn mã bằng chứng từ tập kết quả đã truy xuất, không chấp nhận mã tự tạo. Trước khi phát câu trả lời, máy chủ thực hiện lại truy vấn, chỉ giữ bằng chứng còn khớp và kiểm tra danh sách mã. formatAnswer dựng nội dung từ bằng chứng hợp lệ, phát nguồn cùng thời điểm kiểm tra và thẻ điều hướng. Thiếu nguồn phù hợp dẫn đến phản hồi không có kết quả hoặc từ chối; mô hình không được quyết định cấp quyền, ghi tiến độ, thanh toán hay sửa vai trò.'),
('body','Mỗi lượt có giới hạn 60 giây; API giới hạn 10 yêu cầu mỗi phút theo IP và một lượt đang chạy trên mỗi khóa chủ thể trong tiến trình máy chủ. Fetch đọc các sự kiện SSE, hiển thị tiến trình và dừng bằng AbortController. Khi lỗi nhà cung cấp thuộc nhóm được phép và có cấu hình phụ, ProviderSession chỉ chuyển dự phòng tối đa một lần trong lượt; không chuyển vì người dùng hủy hoặc vì yêu cầu không hợp lệ. Cơ chế chặn lượt đồng thời nằm trong bộ nhớ tiến trình, chưa phải khóa phân tán cho nhiều máy chủ.'),
('body','Ngữ cảnh chỉ lưu loại truy vấn và tham chiếu cần thiết trong 24 giờ. Đọc lại bằng chứng và phân quyền giúp hạn chế câu trả lời không có căn cứ nhưng không phải cam kết mọi câu hỏi đều được mô hình hiểu đúng. Phạm vi này cần được kiểm thử riêng với câu hỏi nhiều lượt, thay đổi vai trò, dữ liệu vừa cập nhật và lỗi dịch vụ AI.')
]

ORDER_ROWS=[('campaignId, couponId','Mã tham chiếu hoặc trống','Chương trình và mã con được áp dụng.'),('couponSnapshot','Đối tượng hoặc trống','Bản chụp chính sách giảm giá khi tạo đơn.'),('paymentReviewReason','Chuỗi hoặc trống','Lý do cần đối soát, chẳng hạn tiền đến sau khi lượt mã đã được trả.')]
CHAT_CONFIG=[('CHAT_ENABLED','Bật hoặc tắt các lượt chatbot cần kết nối mô hình.'),('CHAT_PRIMARY_PROVIDER, CHAT_PRIMARY_MODEL, CHAT_PRIMARY_API_KEY','Nhà cung cấp, mô hình và khóa của cấu hình chính; provider nhận gemini hoặc openai.'),('CHAT_FALLBACK_PROVIDER, CHAT_FALLBACK_MODEL, CHAT_FALLBACK_API_KEY','Cấu hình dự phòng tùy chọn; cần khóa và mô hình hợp lệ.'),('CHAT_PROVIDER_TIMEOUT_MS','Giới hạn thời gian cho mỗi lần gọi nhà cung cấp.')]
