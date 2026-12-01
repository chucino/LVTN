# Tỷ lệ và mật độ giao diện NextCode

Ngày rà soát: 01/12/2026. Phạm vi: frontend, giữ nhận diện NextCode và toàn bộ nghiệp vụ.

## Nguyên nhân và cách điều chỉnh

- Màu và radius đã có token, nhưng cỡ chữ, khoảng cách và chiều cao điều khiển chưa được chuẩn hóa. Giữ `html` ở 16px; đặt từng vai trò chữ trong Tailwind `@theme`, không đổi zoom hoặc scale toàn trang.
- Header công khai 72px, nhiều section padding 64–80px, card có phần ảnh và phần thân lớn. Giảm riêng các thành phần này, thay khoảng cách lặp lại bằng CSS variables.
- Sidebar quản trị 256px cộng gutter 40px làm bảng bị hẹp. Sidebar mới 224px, gutter 24px; bảng dùng padding chung và giữ chữ dữ liệu 14px.
- Nút, nhãn trạng thái và thao tác xuống dòng làm hàng dữ liệu quá cao. Thêm biến thể compact 32px trên desktop, giữ vùng bấm 44px trên điện thoại.
- Danh mục có vùng mở đầu quá cao. Kết quả được đưa lên gần bộ lọc hơn; desktop rộng dùng 4 cột, laptop dùng 3 cột, màn hình nhỏ giảm cột.
- Video và tài liệu cần chiều cao phù hợp viewport. Giữ bố cục phòng học 7/3, giới hạn video theo chiều cao màn hình, mục lục cuộn riêng, PDF không còn cao cố định 680px.

## Token dùng chung

Nguồn: `client/src/style.css`. Không thêm dependency hay tầng CSS ghi đè bằng `!important`.

| Vai trò | Token / giá trị |
| --- | --- |
| Chữ nội dung | `--text-base`: 15px; `--text-sm`: 14px; metadata: 12px |
| Tiêu đề card | `--text-card`: 16px |
| Tiêu đề | `--text-2xl`: 22px; `--text-3xl`: 28px; hero tối đa 42px |
| Nội dung công khai | `--content-max`: 1600px |
| Không gian quản trị | `--manage-content-max`: 1800px |
| Header | Công khai 60px; quản trị/phòng học 52px, có thể tăng khi nội dung xuống dòng |
| Sidebar | `--sidebar-width`: 224px |
| Panel / khoảng cách | `--space-panel`, `--space-panel-lg`, `--space-layout`, `--space-stack`, `--space-page`, `--space-section` |
| Điều khiển | `--control-height`: 38px, quản trị 36px; compact 32px; mobile 44px |
| Bảng | `--table-cell-x`, `--table-cell-y`; dùng `manage-cell`, `manage-cell-heading`, `manage-table` |
| Ảnh card | `--course-cover-ratio`: 2/1 trong card, giữ 16/9 ở vị trí khác |
| Phòng học | `--learning-video-height`, `--learning-document-height`, `--learning-header-height` |
| Chat | `--chat-panel-width`, `--chat-panel-height`; chiều rộng mobile theo vùng chứa, tránh lỗi `100vw` tính cả scrollbar |

Các component dùng chung được cập nhật trước: header, layout, card/skeleton/cover, section khóa học, input/button/icon button, bảng, dialog, video/document viewer và panel chat. Các trang sử dụng lại token thay cho padding/gap riêng.

## Số đo đối chiếu

Cùng viewport 1366×768, zoom 100%, dữ liệu đang có trong hệ thống. Số đo làm tròn.

| Thành phần | Trước | Sau |
| --- | ---: | ---: |
| Header công khai | 73px | 61px |
| Hero trang chủ | 573px | 473px |
| Card nổi bật trang chủ | 411px | 343px |
| Vùng kết quả danh mục bắt đầu | y442px | y306px |
| Chiều cao toàn trang chủ | 6044px | 5024px |
| Sidebar quản trị | 256px | 224px |
| Bảng đơn hàng bắt đầu | y428px | y347px |

Card và section có thể cao hơn khi tên hoặc nội dung dài. Không ép chiều cao cố định làm mất thông tin. Bảng đơn hàng vừa vùng nội dung laptop; trên điện thoại cuộn ngang bên trong khung bảng.

## Kiểm tra

- Build frontend: `npm --prefix client run build` đạt, gồm vue-tsc và Vite. Cảnh báo bundle lớn đã có từ trước vẫn còn.
- Trình duyệt thực tại 1366×768, 1440×900, 1920×1080; kiểm tra bổ sung 390×844. Dùng viewport CSS thực, không đổi zoom.
- Quan sát và đo các trang đại diện: trang chủ, danh mục, chi tiết khóa, hồ sơ, tổng quan, quản lý khóa/người dùng/đơn hàng/mã giảm giá/báo cáo, biên soạn, đăng nhập/đăng ký và phòng học.
- Kiểm tra tương tác: menu mobile, mở/đóng bộ lọc, mở/đóng dialog bài giảng, các tab biên soạn, thu gọn/mở mục lục, chuyển bài và panel chat. Không tạo hoặc cập nhật dữ liệu nghiệp vụ trong quá trình kiểm tra.
- Không có tràn ngang toàn trang trên các màn hình đã kiểm tra. Nhãn dài có thể xuống dòng; bảng lớn cuộn trong khung trên mobile. Control dùng chung giữ vùng bấm 44px trên điện thoại.
- So sánh AST của 38 file Vue được sửa với bản backup: script, nội dung và các directive ngoài class/style giữ nguyên. Kiểm tra thêm không tăng số lượng `!important`, `zoom` hoặc `scale()`.
- Lint thiết kế trên 39 file trước/sau không phát sinh finding mới. Các finding cũ về màu thương hiệu, gradient, placeholder guard và nhãn trang trí vẫn được giữ theo phạm vi giữ nhận diện; không tuyên bố toàn bộ lint đã sạch.

Giới hạn kiểm tra: phiên đăng nhập thực dùng quản trị; hồ sơ được kiểm tra trong vai trò này, phòng học dùng chế độ xem trước. Các trạng thái đơn hàng/chứng chỉ/học tập riêng của học viên chưa được thao tác bằng phiên học viên trong lượt rà soát này. Khung PDF được kiểm tra kích thước; khả năng render PDF còn phụ thuộc trình xem PDF của trình duyệt.
