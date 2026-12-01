# Đơn hàng & Giao dịch học viên

## Hạn chế và phương án cải tiến

Giao diện trước đặt toàn bộ đơn hàng và bảng giao dịch thành công nối tiếp nhau. Người học phải cuộn qua nhiều đơn mới đến lịch sử thanh toán; dữ liệu khóa học và số tiền bị lặp, chưa có tìm kiếm hoặc khoảng ngày. API cũ chỉ trả tối đa 50 đơn và 50 giao dịch, nên không thể dùng số dòng đó làm thống kê toàn bộ. Lỗi tải từng bị chuyển thành danh sách rỗng.

Giao diện mới giữ header, thanh điều hướng, màu và typography hiện có của NextCode. Hai tab Đơn hàng và Lịch sử giao dịch chỉ hiện một danh sách mỗi lần. Bốn số tổng quan theo thứ tự: Giá trị các đơn hoàn tất, Tổng số đơn hàng, Đơn hoàn tất, Đã hủy. Hai tab không kèm số lượng. Bảng gọn trên desktop chuyển thành card trên màn hình nhỏ; bộ lọc thời gian và sắp xếp được thu gọn dưới 1280px. Các bảng cuộn trong khung khi cần, tên khóa và mã giao dịch được phép xuống dòng.

Tìm kiếm theo mã đơn/tên khóa; tab giao dịch thêm mã giao dịch. Lọc trạng thái đơn tách biệt với giao dịch thành công, không gán trạng thái đơn cho giao dịch. Ngày lọc tính trọn ngày theo lịch của trình duyệt, cuối khoảng là đầu ngày kế tiếp (không bao gồm). Đơn hàng lọc ngày đặt; giao dịch lọc ngày ghi nhận trong hệ thống, được chú thích ngay trên danh sách. Sắp xếp ngày hoặc số tiền, có khóa phụ ổn định khi bằng nhau.

Mỗi danh sách 5 dòng/trang, dùng lại AppPagination với Trước · trang/tổng · Sau. Tìm kiếm có debounce, các bộ lọc đưa về trang đầu; hủy request cũ và bỏ qua phản hồi lỗi thời. Loading, lỗi kèm thử lại, lịch sử rỗng và không có kết quả lọc có thông điệp riêng.

## Số liệu và thao tác

Hai tab tiếp tục tách biệt vì đơn hàng phản ánh yêu cầu mua (kể cả chưa trả tiền/hủy/quá hạn), còn lịch sử giao dịch là khoản thanh toán được ghi nhận. Thứ tự cột được tinh chỉnh ngày 2026-12-02:

- Đơn hàng: Khóa học | Mã đơn hàng | Ngày đặt | Số tiền | Trạng thái | Thao tác.
- Lịch sử giao dịch: Khóa học | Mã đơn hàng | Mã giao dịch | Số tiền | Thời gian thanh toán.

Mã đơn mở drawer chi tiết. Coupon và phương thức thanh toán nằm trong chi tiết để danh sách gọn; card mobile giữ cùng thứ tự thông tin chính.

Đặt mua lại chỉ mở checkout. Sau khi xác nhận tạo thanh toán, backend tạo đơn mới với mã mới, giữ nguyên đơn đã hủy/quá hạn. Khi thanh toán thành công, đơn mới chuyển sang COMPLETED, đơn cũ không bị sửa thành hoàn tất. Nếu đã tồn tại đơn PENDING còn hợp lệ với cùng coupon, hệ thống có thể tiếp tục đơn chờ đó theo luồng chống tạo trùng hiện tại. Giá và coupon được kiểm tra lại ở server. Không thay đổi nghiệp vụ backend trong lần tinh chỉnh này.

- Tổng đơn/chờ/hoàn tất: đếm toàn bộ đơn thuộc học viên từ DB, không bị giới hạn bởi trang hoặc bộ lọc hiện tại.
- Thẻ Đã hủy cộng các đơn CANCELLED và EXPIRED, cùng định nghĩa thống kê quản trị, có tooltip giải thích. Backend bổ sung cancelledOrders trong summary học viên. Thẻ thứ tư quản trị cũng hiển thị số hủy và nút lọc Đã hủy kèm chỉ số; bộ lọc quản trị khớp cả hai trạng thái, giữ nguyên trạng thái từng dòng và toàn bộ nghiệp vụ thanh toán.
- Đã thanh toán: tổng `finalAmount` của đơn `COMPLETED`, cùng định nghĩa với doanh thu quản trị. Không cộng đơn chờ, hủy hay quá hạn; không cộng lại dòng giao dịch vào tổng tiền đơn.
- Lịch sử giao dịch: chỉ các bản ghi `SUCCESS`, đúng phạm vi API cũ. Không tự tạo các lần thanh toán thất bại/chờ chưa được lưu. Phương thức payOS, mô phỏng hoặc thủ công xem trong chi tiết đơn.
- Đơn hoàn tất hoặc khóa đã có trong danh sách sở hữu: Vào học ngay. Điều này tránh đề nghị mua lại từ một đơn cũ đã hủy khi người học đã mua thành công ở đơn khác.
- Đơn đang chờ còn hạn: Thanh toán. Đơn chờ đã hết hạn hoặc có cảnh báo đối soát: Xem thanh toán, để checkout đồng bộ trạng thái theo logic hiện có.
- Đơn hủy/quá hạn chưa sở hữu: Đặt mua lại, chuyển tới checkout hiện có, không tự tạo đơn.
- Bấm mã đơn/Xem chi tiết mở drawer: tên khóa, giảng viên, giá gốc, ưu đãi khóa, coupon, giảm từ mã, giá trị đơn, thời gian và dữ liệu thanh toán hiện có. Có liên kết sang các giao dịch của chính đơn đó. Đóng bằng nút hoặc Escape, dùng dialog native như các dialog quản trị hiện tại.

## Phạm vi backend

Thêm `GET /api/v1/orders/my-history`, JWT và vai trò STUDENT. Identity chỉ lấy từ CurrentUser; mọi truy vấn, tổng hợp và bộ lọc mã đơn đều giữ `studentId` đó. Query được validate, từ khóa được escape trước khi tạo regex, mỗi trang tối đa 50. API phân trang và thống kê trên DB, không cắt lịch sử ở 50 bản ghi đầu.

Endpoint mới chỉ đọc, không khởi tạo thanh toán hoặc thay đổi đơn. Giữ nguyên API cũ, schema, webhook, xác nhận thanh toán, coupon và cấp quyền học. Drawer tái sử dụng API chi tiết sẵn có, bao gồm cơ chế đồng bộ trạng thái của API đó.

## Kiểm tra và giới hạn

- Build frontend (vue-tsc/Vite) và backend (Nest): đạt. Vite còn cảnh báo bundle lớn đã tồn tại.
- Frontend: 19 test đạt, gồm 10 test phân trang dùng chung và 9 test mới về hành động, khoảng ngày, request lỗi, đổi bộ lọc và phản hồi lỗi thời.
- Backend: 140 test đạt, 15 integration test DB riêng bỏ qua theo cấu hình mặc định. Có 7 test mới về scope, DTO, route, tổng tiền, dữ liệu rỗng, hơn 50 bản ghi và tìm kiếm/khoảng ngày.
- Đối chiếu đọc trực tiếp bằng service mới trên DB hiện tại: tài khoản có 8 đơn, 6 giao dịch thành công, tổng hoàn tất 649.000đ, 2 trang. Kiểm tra trang không lặp, tìm mã đơn, liên kết giao dịch và truy vấn mã đơn của học viên khác không trả dữ liệu. Không tạo dữ liệu, không gọi lifecycle job, không gọi cổng thanh toán.
- Request HTTP không đăng nhập tới endpoint mới trả 401.
- Lint thiết kế các component mới: 0 FAIL, 0 WARN. `git diff --check` đạt.
- Chưa xác minh trực quan các viewport: công cụ Computer Use dừng vì không xác định chắc URL Chrome trên Windows. Không khẳng định đã kiểm tra screenshot hoặc thao tác trình duyệt. Cần kiểm tra tiếp trên 1366×768, 1440×900, 1920×1080, tablet và mobile ở zoom 100%.
