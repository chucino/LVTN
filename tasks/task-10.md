# Task 10

Tiếp nối nhiệm vụ sau #090.

## [x] #091 - Nút chatbot chỉ hiển thị biểu tượng

- Bắt đầu: 2026-12-01
- Phạm vi: client
- Mô tả: bỏ chữ AI khỏi nút nổi và căn giữa icon trong nút tròn 50px.
- Backup: backup/client/src/components/chat/AiChatWidget.vue.20261201-icon-only.bak
- Hoàn thành: 2026-12-01
- Tóm tắt thay đổi: bỏ nhãn AI và CSS nhãn, nút tròn 50x50 căn giữa icon, đồng bộ kích thước khởi tạo cho kéo thả. Kiểm tra vue-tsc đạt.

## [x] #092 - Tinh gọn chú thích trang chủ và bổ sung mô tả khóa đang chọn

- Bắt đầu: 2026-12-01
- Phạm vi: client
- Mô tả: xóa 9 nhãn phụ, cân lại khoảng cách; bỏ nhãn danh mục/trình độ trong khung khóa bên phải, sửa hướng dẫn, lấy mô tả thật theo khóa được chọn.
- Backup: backup/client/src/pages/public/HomePage.vue.20261201-home-cleanup.bak; backup/client/src/components/public/PublicFooter.vue.20261201-home-cleanup.bak
- Hoàn thành: 2026-12-01
- Tóm tắt thay đổi: bỏ 9 nhãn phụ và khoảng cách đi kèm; sửa câu hướng dẫn, bỏ danh mục/trình độ ở khung phải; tải và cache mô tả thật theo ID, hiển thị giữa tên khóa và giảng viên. Chống tràn mô tả dài và email chân trang trên tablet.
- Kiểm tra: build client (vue-tsc + Vite) thành công; kiểm tra trình duyệt desktop 1440px, tablet 768px, điện thoại 390px; đổi khóa xác minh mô tả đúng, mô tả dài xuống dòng và không gây tràn ngang. Vite còn cảnh báo kích thước bundle đã có sẵn.

## [x] #093 - Chuẩn hóa tỷ lệ và mật độ giao diện toàn website

- Bắt đầu: 2026-12-01
- Phạm vi: client
- Mô tả: rà soát tokens và component; chuẩn hóa typography, spacing, control, bảng, card, header/sidebar; tối ưu công khai, hồ sơ, quản trị và phòng học, giữ nhận diện và toàn bộ nghiệp vụ.
- Backup: các file chỉnh sửa trong backup/client/src/ giữ nguyên đường dẫn, hậu tố .20261201-density.bak.
- Đo trước (1366×768): header công khai 72.8px; hero 572.8px; card nổi bật 411px; vùng kết quả danh mục bắt đầu y441.6px; sidebar quản trị 256px; bảng đơn hàng bắt đầu y428px.
- Hoàn thành: 2026-12-01
- Tóm tắt thay đổi: chuẩn hóa type role, spacing, control, bảng và container trong style.css; dùng lại token trên 38 file Vue. Tinh gọn header/sidebar/card, bộ lọc, hồ sơ, dialog, quản trị, phòng học và chat. Giữ rem 16px, chữ dữ liệu 14px, vùng bấm mobile của control dùng chung 44px. Không sửa script xử lý, API hoặc DB.
- Đo sau (1366×768): header công khai 60.8px; hero 472.6px; card 343px; danh mục y306.4px; sidebar 224px; bảng đơn hàng y346.8px. Không tràn ngang toàn trang trên các viewport đã kiểm tra.
- Kiểm tra: build vue-tsc/Vite đạt; browser 1366×768, 1440×900, 1920×1080 và 390×844; AST của 38 Vue file giữ nội dung/directive nghiệp vụ; không thêm important/zoom/scale. Lint thiết kế trước/sau không thêm finding, còn các finding nhận diện đã có sẵn.
- Báo cáo và giới hạn xác minh: docs/UI_Density.md.

## [x] #094 - Bổ sung và đồng bộ phân trang toàn hệ thống

- Bắt đầu: 2026-12-01
- Phạm vi: client
- Mô tả: khóa học học viên 6/trang, quản lý khóa học admin/giảng viên 8/trang, báo cáo 3/trang, người dùng và đơn hàng admin 5/trang; component phân trang chung Trước · trang/tổng · Sau, áp dụng cả danh mục công khai, mã giảm giá và học viên khóa học.
- Backup: các file chỉnh sửa dưới backup/client/src/ với hậu tố .20261201-pagination.bak.
- Hoàn thành: 2026-12-01
- Tóm tắt thay đổi:
  - Tạo bộ phân trang dùng chung: `client/src/lib/pagination.ts` (`normalizePage`), `client/src/composables/useClientPagination.ts` (kèm 10 unit test tại `client/src/composables/useClientPagination.test.ts`) và component `client/src/components/ui/AppPagination.vue` (định dạng `Trước · trang / tổng · Sau`, tự khóa nút ở trang đầu/cuối và khi đang tải/lỗi).
  - Đồng bộ áp dụng `AppPagination` trên toàn bộ 8 trang danh sách với đúng giới hạn yêu cầu: `ProfilePage.vue` (khóa học học viên 6/trang), `ManageCoursesPage.vue` (8/trang), `ManageReportsPage.vue` (3/trang), `ManageUsersPage.vue` (5/trang), `ManageOrdersPage.vue` (5/trang), `CoursesPage.vue` (12/trang), `ManageCouponsPage.vue` (chương trình, mã con & lịch sử) và `ManageCourseStudentsPage.vue` (10/trang).
  - Bổ sung kiểm tra chuẩn hóa số trang, tự động đưa về trang hợp lệ khi số trang vượt biên hoặc bộ lọc thay đổi, và chống race condition cho `ManageCourseStudentsPage.vue` đồng bộ với các trang quản trị còn lại.
- Kiểm tra:
  - `npm --prefix client run build` (`vue-tsc -b && vite build`): thành công (0 lỗi).
  - `npx vitest run --config client/vite.config.ts client/src/composables/useClientPagination.test.ts`: 10/10 test đạt.
  - `npm test` (backend Vitest): 16/16 file test chạy đạt (133 passed, 15 integration test DB riêng được bỏ qua theo mặc định).
  - Đối chiếu DTO backend xác nhận toàn bộ endpoint đều chấp nhận giới hạn `limit` (5, 8, 10, 12) hợp lệ, không còn thanh phân trang cũ trùng lặp.

## [x] #095 - Tổ chức lại Đơn hàng & Giao dịch học viên

- Bắt đầu: 2026-12-01
- Phạm vi: cả hai
- Mô tả: tách tab đơn hàng/giao dịch, thống kê thật, bộ lọc/tìm kiếm/sắp xếp, phân trang chung, drawer chi tiết và thao tác đúng trạng thái; giữ luồng thanh toán hiện tại.
- Lý do backend: API cũ giới hạn 50 đơn/50 giao dịch nên không đủ cho thống kê toàn bộ và tra cứu lịch sử lâu dài. Thêm GET orders/my-history có scope học viên, phân trang/thống kê, giữ nguyên API cũ và schema.
- Backup: backup/ giữ nguyên đường dẫn file với hậu tố .20261201-student-orders.bak.
- Hoàn thành: 2026-12-01
- Tóm tắt thay đổi: tách StudentOrdersPanel/composable/helper khỏi Profile; tổng quan toàn bộ, tab độc lập, bảng/card responsive, bộ lọc ngày/trạng thái/tìm kiếm/sắp xếp, 5 dòng/trang bằng AppPagination, drawer chi tiết và hành động đúng trạng thái/quyền học. Không nuốt lỗi thành lịch sử rỗng. GET my-history chỉ đọc, JWT/STUDENT và luôn scope CurrentUser; không sửa schema/luồng thanh toán/API cũ.
- Kiểm tra: build client/backend đạt; 19 frontend test và 140 backend test đạt (15 integration test DB riêng bỏ qua theo mặc định); lint component mới 0 FAIL/0 WARN; diff check đạt. Đối chiếu service chỉ đọc với DB hiện tại: 8 đơn, 6 giao dịch SUCCESS, 649.000đ, 2 trang; kiểm tra tìm kiếm, liên kết, không lặp trang và scope đơn của học viên khác. HTTP không đăng nhập trả 401.
- Giới hạn: công cụ Computer Use tự dừng do không xác định chắc URL Chrome trên Windows; chưa xác minh trực quan các viewport, không khẳng định đã kiểm tra screenshot. Chi tiết phân tích/thiết kế/backend/kiểm tra tại docs/UI_Student_Orders.md.


## [x] #096 - Tinh chỉnh cột đơn hàng và lịch sử giao dịch học viên

- Bắt đầu: 2026-12-02
- Phạm vi: client
- Mô tả: giữ hai tab; tách riêng cột khóa/mã đơn/mã giao dịch theo yêu cầu; đồng bộ card mobile; xác minh luồng mua lại và giữ thao tác đơn chờ/khóa đã sở hữu theo nghiệp vụ hiện có.
- Backup: backup/ giữ nguyên đường dẫn StudentOrdersPanel.vue và docs/UI_Student_Orders.md, hậu tố .20261202-000725-order-columns.bak.
- Hoàn thành: 2026-12-02
- Tóm tắt thay đổi: bảng Đơn hàng gồm 6 cột và Giao dịch gồm 5 cột đúng thứ tự yêu cầu; mã đơn tiếp tục mở drawer, coupon/phương thức xem trong chi tiết; card mobile ưu tiên tên khóa rồi mã đơn/mã giao dịch. Giữ thao tác theo quyền học và trạng thái, không sửa backend.
- Kiểm tra: build frontend đạt; 19 test frontend đạt; lint component 0 FAIL/0 WARN; diff check đạt. Đọc createOrder/checkout xác nhận không tái sử dụng đơn hủy/quá hạn; tạo mã mới khi xác nhận thanh toán, có thể tiếp tục PENDING hợp lệ để tránh trùng. Chưa xác minh trực quan trình duyệt, giữ giới hạn công cụ đã ghi ở #095.

## [x] #097 - Đồng bộ thẻ thống kê đơn hàng admin và học viên

- Bắt đầu: 2026-12-02
- Phạm vi: cả hai
- Mô tả: thay thẻ chờ bằng đã hủy, bổ sung chỉ số bộ lọc hủy admin; đổi nhãn/thứ tự tổng quan học viên và bỏ chỉ số hai tab. Bổ sung cancelledOrders scope học viên, đồng bộ nhóm hủy/quá hạn với quản trị và bộ lọc admin để chỉ số khớp danh sách.
- Backup: backup/ giữ nguyên đường dẫn file, hậu tố .20261202-003036-order-stats.bak.
- Hoàn thành: 2026-12-02
- Tóm tắt thay đổi: admin hiển thị thẻ và bộ lọc Đã hủy có số; học viên hiển thị Giá trị các đơn hoàn tất → Tổng số đơn hàng → Đơn hoàn tất → Đã hủy, không lặp nhãn tiền và không có số trên hai tab. Bổ sung summary.cancelledOrders từ aggregate scope học viên. Nhóm Đã hủy gồm CANCELLED/EXPIRED theo thống kê admin sẵn có; sửa bộ lọc admin khớp nhóm, giữ nguyên trạng thái và nghiệp vụ thanh toán.
- Kiểm tra: build client/server đạt; 19 frontend test và 13 test module orders đạt; lint component 0 FAIL/0 WARN, diff check đạt. Đối chiếu service chỉ đọc DB: admin 3 đơn hủy/quá hạn và danh sách lọc khớp; học viên 8 đơn, 6 hoàn tất, 2 hủy/quá hạn, 649.000đ. Chưa xác minh trực quan trình duyệt (giới hạn đã ghi ở #095).

## [x] #098 - Tinh gọn tiêu đề đơn hàng và nhãn điều hướng hồ sơ

- Bắt đầu: 2026-12-02
- Phạm vi: client
- Mô tả: xóa chú thích đơn hàng; phần điều hướng hồ sơ tự nới theo nhãn dài để Đơn hàng & Giao dịch và Đổi mật khẩu & Bảo mật nằm một hàng, giữ cỡ chữ và bố cục responsive.
- Backup: backup/ giữ nguyên đường dẫn file, hậu tố .20261202-004012-profile-nav.bak.
- Hoàn thành: 2026-12-02
- Tóm tắt thay đổi: bỏ đoạn mô tả dưới tiêu đề đơn hàng; sidebar hồ sơ dùng chiều rộng theo nội dung tại desktop, giữ min-width token hiện có, nhãn một hàng; mobile vẫn full width, có cuộn nội bộ dự phòng khi màn hình cực hẹp hoặc tăng cỡ chữ. Không sửa font, màu, route hay logic.
- Kiểm tra: build vue-tsc/Vite và diff check đạt. Đã thử mở hồ sơ qua IAB nhưng trang dừng ở trạng thái khôi phục/tải ứng dụng, chưa đo trực quan nhãn trên trang đăng nhập; không khẳng định đã kiểm tra screenshot responsive.

## [x] #099 - Tinh gọn tiêu đề và chú thích trang quản trị

- Bắt đầu: 2026-12-02
- Phạm vi: client
- Mô tả: đổi tiêu đề quản lý người dùng/đơn hàng; bỏ chú thích danh sách mã giảm giá và nhãn kiểm duyệt báo cáo, cân lại khoảng cách.
- Backup: backup/ giữ nguyên đường dẫn file, hậu tố .20261202-005225-admin-titles.bak.
- Hoàn thành: 2026-12-02
- Tóm tắt thay đổi: hai tiêu đề đổi đúng yêu cầu; xóa chú thích lượt dùng mã ở chế độ danh sách/chi tiết, giữ hướng dẫn tạo/sửa chương trình; bỏ nhãn kiểm duyệt và icon Flag không còn dùng, bỏ margin thừa trên tiêu đề báo cáo. Không sửa nghiệp vụ/API.
- Kiểm tra: build vue-tsc/Vite đạt; diff check đạt; tìm kiếm source xác nhận không còn bốn chuỗi cũ. Không chạy test nghiệp vụ cho chỉnh sửa văn bản.

## [x] #100 - Tinh gọn vai trò trên trang quản lý người dùng

- Bắt đầu: 2026-12-02
- Phạm vi: client
- Mô tả: bỏ tab/lựa chọn Kế toán; nhãn Vai trò và các tên vai trò tiếng Việt ở bảng, mobile, tạo tài khoản và thống kê; giữ mã API/phân quyền nội bộ.
- Backup: backup/client/src/pages/manage/ManageUsersPage.vue.20261202-005922-role-labels.bak.
- Hoàn thành: 2026-12-02
- Tóm tắt thay đổi: bỏ tab Kế toán, lựa chọn Kế toán trong bảng/mobile/form tạo tài khoản và lọc URL tương ứng. Cột/form đổi thành Vai trò; tên Học viên/Giảng viên/Quản trị viên bỏ mã tiếng Anh ở dropdown và thống kê. Giữ nguyên value STUDENT/INSTRUCTOR/ADMIN gửi API và backend phân quyền.
- Kiểm tra: build vue-tsc/Vite và diff check đạt; source không còn nhãn Kế toán hoặc mã vai trò ở nội dung hiển thị trên trang. Không thêm test cho chỉnh sửa nhãn/lựa chọn UI.
