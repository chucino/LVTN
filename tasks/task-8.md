# Task 8

## [x] #073 - Đối chiếu toàn bộ Chương 2 với công nghệ thực dùng trong dự án

- Bắt đầu: 2026-11-29
- Phạm vi: rà soát mã nguồn và sửa tài liệu
- File liên quan: Drive 1ph2886O4GW57ynpSrrrc_ADDs5sY4hV7, package.json, client/package.json, client/src, src, docs/report-work/20261129-chapter2-audit
- Mô tả: Đọc toàn bộ Chương 2 cùng hình và bảng, kiểm tra khai báo phụ thuộc, khởi tạo và lời gọi thực tế. Giữ nguyên nội dung đúng, chỉ sửa những mô tả không khớp; không sửa mã nguồn.
- Backup: backup/docs/report-work/20261129-chapter2-audit/LUANVAN.docx.20261129-chapter2-audit.bak tải mới từ Drive trước khi sửa.
- Hoàn thành: 2026-11-29 UTC+7
- Tóm tắt thay đổi: Đọc đủ Chương 2, Hình 2.1 và Bảng 2.1. Đối chiếu khai báo phụ thuộc với khởi tạo và cách dùng trong giao diện, API, schema, phiên đăng nhập, OTP, gửi thư, thanh toán, kiểm thử và Swagger. Xác nhận các công nghệ đều có trong dự án. Phát hiện mô tả vai trò Vuetify chưa đúng: thư viện được đăng ký và nạp CSS nhưng 50 tệp Vue hiện tại không gọi trực tiếp thành phần Vuetify; biểu mẫu, bảng và hộp thoại dùng HTML, Vue tự viết, Tailwind và CSS riêng. Chỉ sửa hai đoạn mục 2.3.4 và một ô vai trò trong Bảng 2.1, giữ phần lý thuyết đúng của Vuetify và mọi công nghệ còn lại. Xác minh chỉ ba nút văn bản thay đổi, mọi định dạng, chú thích, hình, điều hướng, nội dung chương khác và các phần OOXML khác giữ nguyên. Xuất PDF nội bộ 129 trang và kiểm tra các trang thay đổi 66–67, 75 cùng vùng kế cận. Cập nhật đúng ID Drive, tải lại xác minh SHA-256 trùng bản cuối. Bằng chứng tại audit-evidence.json và publish-proof.json. Không sửa mã nguồn, không thay đổi cấu hình hoặc chạy giao dịch thật.

## [x] #072 - Chỉnh mục 7 Bố cục luận văn trong Phần I trên Drive

- Bắt đầu: 2026-11-29
- Phạm vi: tài liệu
- File liên quan: Drive 1ph2886O4GW57ynpSrrrc_ADDs5sY4hV7, mẫu 18JR_nho_wzpCWnAFZ75egj_btXsvH6ui, docs/report-work/20261129-section7
- Mô tả: Tham khảo cách trình bày mục bố cục trong mẫu, đối chiếu tên và nội dung bốn chương của NextCode, thay riêng bốn đoạn hiện có của mục 7 bằng phần giới thiệu rõ từng chương. Giữ định dạng và mọi nội dung ngoài phạm vi.
- Backup: backup/docs/report-work/20261129-section7/LUANVAN.docx.20261129-section7.bak từ bản mới tải trực tiếp trên Drive.
- Hoàn thành: 2026-11-29 UTC+7
- Tóm tắt thay đổi: Đọc mục bố cục trong mẫu và đối chiếu tên, nội dung bốn chương của bản NextCode hiện tại. Thay bốn đoạn mục 7 bằng tám đoạn, giới thiệu ba phần và riêng từng chương, diễn giải đúng công nghệ và nội dung NextCode. Giữ nguyên tiêu đề, định dạng, dấu trang và toàn bộ XML ngoài bốn đoạn đích; mọi thành phần khác trong DOCX được giữ nguyên. Xuất PDF nội bộ và kiểm tra trực quan mục 7 ở trang 22–23 cùng phần chuyển sang Chương 1 ở trang 24. Đã cập nhật đúng ID Drive theo yêu cầu và tải lại xác minh SHA-256 trùng bản cuối. Không sửa mã nguồn hoặc nội dung chương khác.

Tiếp nối các nhiệm vụ sau #070. Các nhiệm vụ đến #070 đã hoàn tất tại task-7.md.

## [x] #071 - Kéo dài khung thẻ thanh điều hướng dọc bằng chiều cao với cột nội dung bên phải tại trang Hồ sơ cá nhân

- Bắt đầu: 2026-11-28 18:19
- Phạm vi: client
- File liên quan: client/src/pages/student/ProfilePage.vue
- Mô tả: Điều chỉnh khung bố cục 2 cột tại `ProfilePage.vue` từ `lg:items-start` sang `lg:items-stretch` để khung thẻ trắng của thanh điều hướng dọc bên trái luôn kéo dài bằng đúng chiều cao với các thẻ nội dung bên phải, trong khi vị trí 5 mục điều hướng vẫn giữ nguyên ở phía trên khung.
- Backup: backup/client/src/pages/student/ProfilePage.vue.20261128-nav-stretch-height.bak
- Hoàn thành: 2026-11-28 18:20
- Tóm tắt thay đổi: Đã bỏ `lg:items-start` trên container 2 cột và đặt `<aside>` co giãn toàn chiều cao (`self-stretch`) tại `ProfilePage.vue`, giữ `<nav>` nằm gọn ở đầu thẻ để khung trắng bên trái dài bằng đúng các thẻ bên phải. Build client thành công.

## [x] #074 - Chatbot AI chỉ đọc, RAG, LangGraph, SSE và thẻ học tập

- Bắt đầu: 2026-11-29
- Phạm vi: cả hai
- Mô tả: triển khai theo kế hoạch chốt, response evidence index, UI chat góc phải.
- Backup: backup/<đường dẫn file>.20261129-chat.bak
- Hoàn thành: 2026-11-29 (bản nền tảng; cấu hình model và nghiệm thu E2E còn chờ)
- Tóm tắt thay đổi: UI góc phải, graph scope/retrieve/verify, tool đọc DB, evidence index kiểm tra lại, SSE, lexical RAG. Build hai phía và test thành công. Phạm vi chưa triển khai và cấu hình ghi trong docs/Chatbot_AI.md.


## [x] #075 - Gemini chính và provider AI dự phòng

- Bắt đầu: 2026-11-29
- Phạm vi: server
- Mô tả: Gemini gemini-3.5-flash-lite chính; Gemini/OpenAI phụ, chuyển khi lỗi API, giữ nguyên ràng buộc dữ liệu.
- Backup: backup/<đường dẫn file>.20261129-providers.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: Gemini 3.5 Flash-Lite chính, cấu hình khóa/model/provider dự phòng độc lập (Gemini hoặc OpenAI). Timeout và hủy request; chỉ chuyển trên lỗi API/mạng, không vượt ràng buộc scope/evidence. Tái sử dụng SDK OpenAI qua endpoint tương thích Gemini, không thêm dependency. Đã backup và thêm cấu hình trống trong .env, .env.example; chưa có khóa để gọi API thật. 91 test đạt, build backend thành công.

## [x] #076 - Sửa lỗi khởi động server do import Connection Mongoose

- Bắt đầu: 2026-11-29
- Phạm vi: server
- Mô tả: tái hiện lỗi Named export Connection not found khi chạy node dist/main.js, sửa import chỉ dùng kiểu và xác minh runtime.
- Backup: backup/src/modules/chat/chat.read.service.ts.20261129-runtime.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: Connection chuyển sang import type, giữ Types runtime và InjectConnection token. Build thành công; node dist/main.js khởi động, kết nối MongoDB, API categories HTTP 200; 2 test isolation đạt.

## [x] #077 - Kiểm tra AI thật và khắc phục cấu hình tắt chatbot

- Bắt đầu: 2026-11-29
- Phạm vi: server và client
- Mô tả: chẩn đoán run.failed, xác minh hai API bằng yêu cầu thử tối thiểu, bật AI, thêm log lỗi an toàn và kiểm tra luồng qua proxy client.
- Backup: backup/.env.20261129-live-ai.bak, backup/src/modules/chat/chat.controller.ts.20261129-live-ai.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: CHAT_ENABLED=false là nguyên nhân trực tiếp. Đã bật, xác minh khóa chính/phụ qua API thực tế. Thêm log lỗi SSE an toàn, HTTP 200, làm rõ điều hướng khóa có tên demo trong scope. Gemini reasoning minimal. Model phụ 3.1 bị 503/timeout ở luồng agent; đổi sang 3.5 với cùng khóa phụ sau kiểm thử thành công. Test proxy thật: danh sách khóa có thẻ/nguồn, từ chối ngoài phạm vi, tiếp tục đúng khóa/bài. Failover giả lập sự cố chính dùng API phụ thật thành công. 24 test chatbot đạt; server compile/watch hoạt động.

## [x] #078 - Làm gọn cách hiển thị kết quả chatbot

- Bắt đầu: 2026-11-29
- Phạm vi: cả hai
- Mô tả: bỏ lặp văn bản/thẻ, nhóm kết quả, tiến độ rõ ràng, nút học tiếp/ôn tập và nguồn gọn.
- Backup: backup/<file>.20261129-chat-ui.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: evidenceId nối văn bản/thẻ để không hiện lặp; thẻ có progressPercent/actionLabel từ DB, nhóm kết quả có số lượng, thanh tiến độ, học tiếp/ôn tập, gộp nguồn. Dừng cuộn tự động khi người dùng cuộn lên. Build client thành công; 24 test chatbot đạt. Kiểm tra trình duyệt bằng fixture riêng (đã xóa), tên dài và 0/42/100%, màn hình 375px không tràn ngang. Backend watch đã biên dịch DTO/SSE mới.

## [x] #079 - Câu trả lời chatbot có mở đầu, danh sách và kết luận

- Bắt đầu: 2026-11-29
- Phạm vi: cả hai
- Mô tả: định dạng câu trả lời thành đoạn mở đầu, danh sách với tiêu đề đậm, nội dung đầy đủ và câu kết; điều hướng gắn vào mỗi mục.
- Backup: backup/<file>.20261129-chat-prose.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: thêm formatter từ evidence xác minh, SSE answer.content có intro/items/closing. Tên khóa in đậm, bullet và câu chi tiết đúng trạng thái (100% là ôn tập), link gắn mỗi mục, không lặp danh sách thẻ. Vue render text an toàn, không v-html. Kiểm tra trình duyệt bằng fixture riêng (đã xóa). Build client đạt và 27 test chatbot đạt.

## [x] #080 - Tách ý định gợi ý, danh mục, chi tiết và ngữ cảnh chatbot

- Bắt đầu: 2026-11-29
- Phạm vi: cả hai
- Mô tả: gợi ý khóa chưa đăng ký, danh mục 3 khóa/lượt, xem thêm không lặp, chi tiết công khai và tham chiếu khóa vừa nhắc theo conversation có ownership.
- Backup: backup/<file>.20261129-chat-intents.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: thêm intents recommend/courses/course_details, public projection và 3 kết quả/lượt; exclude toàn bộ enrollment và ID đã xem. Context MongoDB userId:conversationId lưu refs/listing, TTL 24h, UUID mới khi reset/đổi người dùng. Theo ngữ cảnh sau chi tiết vẫn xem thêm được. Không có refs thì không trả chi tiết ngẫu nhiên. Formatter công khai phân biệt với tiến độ. Sửa reasoning theo API SDK được cài để backend build. API thật qua proxy 5173 xác nhận gợi ý loại khóa đã đăng ký, tham chiếu khóa đầu tiên đúng, xem thêm không lặp và khóa Mới trả chi tiết không trả tiến độ. Build hai phía đạt; bộ test hồi quy và test public projection/context đạt.
