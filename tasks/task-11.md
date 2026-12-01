# Nhật ký nhiệm vụ — phần 11

## [x] #101 - Khắc phục tải lại/khởi động ứng dụng chậm

- Bắt đầu: 2026-12-02
- Phạm vi: cả hai
- Mô tả: đo khởi động và khôi phục phiên; tối ưu refresh token tra cứu theo ID trước khi kiểm tra Argon2, tương thích cookie cũ và giữ phát hiện tái sử dụng; timeout khôi phục phiên, single-flight refresh và chống retry lặp; giảm dependency frontend tải sớm.
- Bằng chứng ban đầu: 467 refresh token, 195 chưa hết hạn, 448 đã thu hồi, 14 còn hoạt động. Code refresh cũ đối chiếu Argon2 tuần tự toàn bộ token chưa hết hạn. API public 279ms, Vite main 119ms, refresh khách không cookie 401/32ms (đo ấm, không phải thời gian tải trang).
- Backup: backup/ giữ nguyên đường dẫn file, hậu tố .20261202-010611-boot-performance.bak.
- Hoàn thành: 2026-12-02
- Tóm tắt thay đổi: token mới kèm selector ObjectId, tra cứu index rồi xác minh Argon2 một bản ghi; cookie hex cũ chuyển dần khi refresh, giữ kiểm tra thu hồi/reuse/tài khoản. Bootstrap/interceptor chia sẻ refresh, giới hạn retry và timeout auth. Bỏ import component/directive Vuetify và font MDI chưa dùng; lazy layout công khai/chatbot, giữ theme/styles và chức năng. Không đổi schema hoặc giảm kiểm tra quyền.
- Kiểm tra: build client/server đạt; backend 150 test đạt, 15 integration test DB riêng bỏ qua; frontend 26 test đạt. HTTP phiên QA riêng: refresh 195/184ms, profile18ms. Trình duyệt dev thật: mở trang quản trị2591ms, reload1059ms tới tiêu đề; bảng/sidebars/chat hiển thị, logout và redirect khách đúng. JS chính758,57→150,47KB, CSS901,64→260,03KB. Giới hạn và chi tiết tại docs/Boot_Performance.md.
