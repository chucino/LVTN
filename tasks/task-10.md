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

## [ ] #094 - Bổ sung và đồng bộ phân trang toàn hệ thống

- Bắt đầu: 2026-12-01
- Phạm vi: client
- Mô tả: khóa học học viên 6/trang, quản lý khóa học admin/giảng viên 8/trang, báo cáo 3/trang, người dùng và đơn hàng admin 5/trang; component phân trang chung Trước · trang/tổng · Sau, áp dụng cả danh mục công khai, mã giảm giá và học viên khóa học.
- Backup: các file chỉnh sửa dưới backup/client/src/ với hậu tố .20261201-pagination.bak.
- Hoàn thành: —

