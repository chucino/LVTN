# Task 9

Tiếp nối nhiệm vụ sau #080.

## [x] #081 - Gợi ý khóa liên quan khi không có khóa đúng chủ đề

- Bắt đầu: 2026-11-29
- Phạm vi: server
- Mô tả: truy xuất hai bước, phân biệt Java/JavaScript, giải thích lý do thay thế và giữ ràng buộc Free/Pro, enrollment, pagination.
- Backup: backup/<file>.20261129-related.bak
- Hoàn thành: 2026-11-29
- Tóm tắt thay đổi: thêm truy xuất metadata đúng chủ đề trước, quan hệ chủ đề được duyệt khi không có khớp, evidence lý do liên quan/disclaimer; không áp dụng cho chi tiết khóa cụ thể. Java không khớp JavaScript ở bước trực tiếp. Ràng buộc Free/Pro tách khỏi query, cưỡng chế từ yêu cầu server và giữ trong context kể cả kết quả rỗng. Giữ APPROVED, loại enrollment/ID đã xem, tối đa 3 lựa chọn. Bổ sung ví dụ scope cho “muốn học” là hỏi gợi ý. Build backend đạt và 106 test đạt, đã thử API thật truy xuất Java miễn phí có 3 evidence thay thế.

## [x] #082 - Quản lý mã giảm giá trong DB theo chương trình cha và mã con

- Bắt đầu: 2026-11-29
- Phạm vi: server, client, database, tài liệu và kiểm thử
- Mô tả: thay các mã thương mại khai báo cố định bằng chương trình khuyến mãi và các mã con do admin quản lý. Mỗi mã có số lượt và thời hạn riêng; không đặt giới hạn tổng lượt cho chương trình cha. Giới hạn mỗi học viên áp dụng trên toàn chương trình.
- Hoàn thành: 2026-11-30
- Tóm tắt thay đổi:
  - Thêm module `src/modules/coupons/` với ba collection `coupon_campaigns`, `coupon_codes`, `coupon_redemptions`; lưu chính sách giảm theo phần trăm/số tiền, mức giảm tối đa, đơn tối thiểu, phạm vi khóa học, thời gian hiệu lực, đối tượng nhận và trạng thái. Khóa chính sách chương trình khi phát hành mã để bảo toàn dữ liệu đã cấp.
  - Bổ sung API `/api/v1/manage/coupons` chỉ dành cho `ADMIN`: tạo/sửa chương trình chưa phát hành mã, đổi trạng thái, tạo mã công khai/mã riêng/mã gán cho học viên, sinh hàng loạt, bật/tắt mã và xem lịch sử có phân trang.
  - Thêm trang `/dashboard/coupons` và mục “Mã giảm giá” trong menu quản trị; hỗ trợ tải CSV các mã vừa sinh, xem số lượt đã dùng/đang giữ/còn khả dụng, tổng tiền giảm và doanh thu đã thanh toán. Cập nhật checkout để hiển thị ưu đãi đủ điều kiện từ DB, số lượt còn lại và hạn dùng.
  - Tích hợp đơn hàng và thanh toán: xem trước không giữ lượt; tạo đơn giữ lượt trước khi gọi payOS; tái sử dụng đơn chờ không giữ thêm; đổi mã, hủy đơn, hết hạn hoặc tạo QR lỗi trả lại lượt. Dùng các chỉ mục duy nhất cho vị trí sử dụng của mã và của học viên trong chương trình để chống vượt lượt ngay trên MongoDB độc lập. Thêm tiến trình xử lý đơn quá hạn mỗi phút và phục hồi lượt giữ của đơn đã đóng.
  - Bổ sung `campaignId`, `couponId`, `couponSnapshot`, `paymentReviewReason` vào `Order`. Webhook lặp không sử dụng thêm lượt; thanh toán đến sau khi lượt đã trả được ghi nhận để đối soát, không tự cấp quyền học. Giữ nguyên giá đã lưu của đơn lịch sử; `TEST2K` tiếp tục là cơ chế kiểm thử riêng ngoài production. Chưa triển khai hoàn tiền tự động.
  - Thêm `src/seeds/coupons.seed.ts` và lệnh `npm run seed:coupons`. Đã tạo `NEXTCODE10`, `SINHVIEN20`, `PRO50K` trong DB dưới dạng bản nháp, mỗi mã 100 lượt, hiệu lực 30 ngày và mỗi học viên một lượt trong chương trình; admin cần kích hoạt. Chạy lại seed không ghi đè mã đã có.
  - Thêm `docs/Ma_Giam_Gia.md` gồm sơ đồ lớp, thuộc tính, quan hệ, quy tắc sử dụng, API và hướng dẫn vận hành. Thêm `scripts/qa-coupons.mjs`, lệnh `npm run qa:coupons` và integration test dùng database riêng; payOS được giả lập trong kiểm thử, không tạo giao dịch thật.
- Kiểm tra: backend và frontend build thành công; toàn bộ 117/117 kiểm thử đạt khi bật `COUPON_DB_TESTS=1`, gồm tranh chấp lượt cuối giữa 12 yêu cầu đồng thời, giới hạn xuyên các mã con, snapshot giá, tạo QR lỗi, hủy/hết hạn, đổi mã, webhook lặp và thanh toán muộn. Kiểm tra API xác nhận khách chưa đăng nhập nhận 401, học viên truy cập quản trị nhận 403. QA trình duyệt xác nhận admin tạo/tạm dừng mã và học viên áp dụng đúng ưu đãi; kiểm tra giao diện ở 1440/768/390px. Bộ đo giao diện danh sách/chi tiết đạt 0 FAIL, 0 WARN với các ngoại lệ được giải thích trong tài liệu. Lint backend không có lỗi, còn hai cảnh báo có sẵn ở kiểm thử chatbot và reviews.

## [x] #083 - Gộp tìm/chọn học viên và bổ sung xóa mềm mã giảm giá

- Bắt đầu: 2026-11-30 17:54
- Phạm vi: cả hai
- File liên quan: `client/src/pages/manage/ManageCouponsPage.vue`, component chọn học viên, `src/modules/coupons/`, API/type client, kiểm thử và `docs/Ma_Giam_Gia.md`.
- Mô tả: gộp hai trường tìm/chọn người nhận thành combobox có gợi ý theo tên/email và duyệt danh sách phân trang; thêm xóa mềm/khôi phục chương trình và mã con, chặn áp dụng/phát hành mới khi đã xóa nhưng bảo toàn lịch sử và lượt đã giữ.
- Skill: đọc `design-taste-frontend`, `.agent/skills/project-architecture`, `.agent/skills/security`, `.agent/skills/task-backup-safety`; giữ stack MongoDB/Mongoose đã chốt trong `references/tech-stack.md`.
- Backup: `backup/<đường dẫn file>.20261130-175419.bak`, gồm service/controller/DTO/schema coupons, integration test, trang quản lý/API/type client, script QA, tài liệu và task/index trước chỉnh sửa. Không chạy xóa dữ liệu thật hoặc migration.
- Hoàn thành: 2026-11-30 18:07
- Tóm tắt thay đổi:
  - Tạo `client/src/components/manage/StudentRecipientSelect.vue`, thay hai trường tìm/chọn bằng một combobox. Gợi ý theo tên/email sau 250ms, nút tìm ngay và mũi tên duyệt toàn bộ, 20 học viên/trang với Tải thêm. Hiển thị tên/email, chọn bằng chuột hoặc phím lên/xuống/Enter, đóng bằng Escape/bấm ngoài, bỏ chọn khi gõ lại. Chống kết quả truy vấn cũ ghi đè truy vấn mới; chỉ ID được chọn từ kết quả mới được gửi khi phát hành. Popup đổi hướng lên trên nếu thiếu khoảng trống bên dưới.
  - Thêm `deletedAt`, `deletedBy` vào schema chương trình và mã con; bổ sung API DELETE chương trình/mã và POST khôi phục, chỉ ADMIN sử dụng. Xóa mềm chặn áp dụng/phát hành mới, không xóa document, snapshot, lịch sử hoặc đặt lại lượt. Mã đã xóa vẫn giữ chuỗi mã duy nhất. Document cũ chưa có trường mới vẫn được đọc bình thường, không cần migration cập nhật hàng loạt.
  - Bổ sung bộ lọc Đã xóa/Mã đã xóa, nút Xóa có xác nhận tên đối tượng và nút Khôi phục. Khôi phục chương trình về Tạm dừng; khôi phục mã về Đã tắt, yêu cầu khôi phục cha trước. Khôi phục cha không tự khôi phục các mã đã xóa riêng. Đơn đã giữ lượt tiếp tục thanh toán/hủy/hết hạn theo chính sách đã lưu.
  - Cập nhật type/API client, tài liệu `docs/Ma_Giam_Gia.md`, sơ đồ lớp và script QA; tái sử dụng `ManageActionDialog`, không thêm dependency. Giữ giao diện Accent ladder/khung NextCode đang có.
- Kiểm tra: backend và frontend build đạt; 121/121 kiểm thử đạt với `COUPON_DB_TESTS=1`, gồm bốn integration test mới cho xóa mã đã dùng, xóa chương trình có đơn đang giữ lượt, khôi phục cha/con, document cũ và hủy đơn sau khi xóa mã. QA trình duyệt trên DB riêng đã duyệt 26 học viên qua hai trang, kiểm tra truy vấn trả chậm, chọn bằng bàn phím, lưu đúng ID người nhận, hủy/xác nhận xóa và khôi phục ở cả chương trình/mã. Kiểm tra API học viên không được xóa/khôi phục (403); giao diện 1440/768/390px đã được xem ảnh; inspector danh sách/chi tiết 0 FAIL, 0 WARN với ngoại lệ khung cũ đã ghi trong tài liệu. Lint backend không lỗi, còn hai cảnh báo có sẵn ở chatbot/reviews; lint giao diện không FAIL, các cảnh báo shadow dành cho popup nổi/ghi đè shadow về none và dấu gạch ngang biểu diễn dữ liệu trống. Không tạo giao dịch payOS thật và không xóa dữ liệu ứng dụng.

## [x] #084 - Đổi bộ lọc đã xóa của mã giảm giá sang thanh nút điều hướng

- Bắt đầu: 2026-11-30 18:13
- Phạm vi: client
- File liên quan: `client/src/pages/manage/ManageCouponsPage.vue`, `scripts/qa-coupons.mjs`, `docs/Ma_Giam_Gia.md`.
- Mô tả: thay checkbox ở danh sách chương trình và danh sách mã con bằng thanh nút Chưa xóa/Đã xóa có số lượng, nút được chọn tô màu theo mẫu trang quản lý đơn hàng; tìm kiếm và thao tác phát hành nằm cùng thanh công cụ, hỗ trợ điện thoại.
- Backup: `backup/<đường dẫn file>.20261130-181302.bak`, gồm trang quản lý, script QA, tài liệu và task/index.
- Hoàn thành: 2026-11-30 18:17
- Tóm tắt thay đổi: thay hai checkbox bằng nhóm nút Chưa xóa/Đã xóa có số lượng, trạng thái chọn `aria-pressed`, nền xanh/chữ trắng theo mẫu đơn hàng. Danh sách chương trình có bộ lọc bên trái và tìm kiếm bên phải; danh sách mã con có thanh lọc bên trái, Sinh nhiều mã/Tạo mã bên phải, vẫn giữ chuyển mục Các mã/Lịch sử sử dụng. Số lượng lấy từ tổng kết quả API cho cả hai trạng thái, không đếm riêng các dòng trên trang; lọc chương trình giữ từ khóa tìm kiếm, đổi bộ lọc đưa về trang đầu. Toolbar tự xuống hàng trên điện thoại. Cập nhật tài liệu và selector/kịch bản QA để kiểm tra nút lọc, số lượng sau xóa/khôi phục. Không sửa API backend hoặc nghiệp vụ mã giảm giá, không thêm dependency.
- Kiểm tra: frontend build đạt; QA trình duyệt với DB riêng kiểm tra chuyển danh sách chưa xóa/đã xóa, số lượng mã con sau xóa/khôi phục, trạng thái nút chọn và luồng phát hành/áp dụng mã; không tạo giao dịch thật. Đã xem ảnh ở 1440/768/390px; inspector danh sách và chi tiết đạt 0 FAIL, 0 WARN với các ngoại lệ khung cũ đã ghi trong tài liệu. Lint giao diện không FAIL, còn cảnh báo có sẵn về dấu gạch ngang biểu diễn dữ liệu trống. `tasks/INDEX.md` cập nhật task-9.md (4/10).

## [x] #085 - Đổi nhãn bộ lọc Chưa xóa thành Tất cả

- Bắt đầu: 2026-11-30 18:18
- Phạm vi: client
- Mô tả: đổi nhãn dùng chung ở danh sách chương trình và mã con sang Tất cả theo yêu cầu; cập nhật tài liệu và chuỗi kiểm tra QA tương ứng.
- Backup: `backup/<đường dẫn file>.20261130-181859.bak`, gồm trang quản lý, script QA, tài liệu và task/index.
- Hoàn thành: 2026-11-30 18:19
- Tóm tắt thay đổi: đổi `filterOptions` dùng chung sang nhãn Tất cả ở cả chương trình và mã con, đồng bộ chuỗi QA và tài liệu. Chỉ đổi chữ hiển thị, giữ nguyên cách lọc, số lượng và mục Đã xóa. Kiểm tra lại vị trí dùng nhãn; không chạy lại bộ kiểm thử/build cho thay đổi văn bản đơn giản. INDEX cập nhật task-9.md (5/10).

## [x] #086 - Ẩn icon Chatbot khi đang tải trang / ở trang xác thực và nâng cấp icon động kéo thả hít 2 bên màn hình

- Bắt đầu: 2026-11-30 18:47
- Phạm vi: client
- File liên quan: client/src/App.vue, client/src/components/chat/AiChatWidget.vue
- Mô tả: Ẩn hoàn toàn nút Chatbot AI khi ứng dụng đang tải trang lần đầu (màn hình trắng trước khi router và component trang sẵn sàng) cũng như tại các trang xác thực (`/login`, `/register`, `/verify-otp`, `/forgot-password`, `/reset-password`); nâng cấp nút Chatbot thành icon động có hiệu ứng chuyển động mượt và hỗ trợ kéo thả tự do bằng chuột/cảm ứng, tự động hít mượt vào mép Trái hoặc mép Phải màn hình ở bất kỳ độ cao nào.
- Backup: backup/client/src/App.vue.20261130-chatbot-icon.bak, backup/client/src/components/chat/AiChatWidget.vue.20261130-chatbot-icon.bak
- Hoàn thành: 2026-11-30 18:49
- Tóm tắt thay đổi: Đã cập nhật `App.vue` (`<router-view v-slot="{ Component }">`) và `AiChatWidget.vue` để chỉ hiển thị nút Chatbot sau khi `router.isReady()` và component trang đã nạp xong, đồng thời ẩn hoàn toàn tại các trang Đăng nhập, Đăng ký, Xác thực OTP, Quên/Đặt lại mật khẩu. Nâng cấp nút Chatbot thành icon động (hiệu ứng nổi nhẹ + vòng sáng xung quanh) hỗ trợ kéo thả tự do bằng chuột hoặc cảm ứng và tự động hít mượt vào mép Trái hoặc mép Phải gần nhất ở mọi độ cao (lưu vị trí vào `localStorage`, khung chat tự động căn trái/phải và bung trên/dưới theo vị trí nút). Build client thành công.

## [x] #087 - Nâng cấp toàn diện trải nghiệm Loading (Branded Boot Loader, Non-blocking Public Session Restore, Top Progress Bar & Skeleton Shimmer)

- Bắt đầu: 2026-11-30 19:02
- Phạm vi: client
- File liên quan: client/index.html, client/src/App.vue, client/src/stores/auth.store.ts, client/src/router/index.ts, client/src/components/public/PublicHeader.vue, client/src/components/course/CourseCardSkeleton.vue, client/src/pages/student/ProfilePage.vue, client/src/style.css
- Mô tả: Khắc phục triệt để tình trạng màn hình trắng khi tải/F5 trang bằng cơ chế Kết hợp: (1) Branded Loading có logo NextCode và thanh tiến trình mảnh đồng nhất từ `index.html` sang `App.vue` trong suốt lúc khởi tạo bundle và chờ route đầu tiên; (2) Tối ưu `router.beforeEach` & `authStore.ensureSessionRestored()` để các trang công khai hiển thị khung giao diện + Skeleton ngay lập tức trong khi phiên đăng nhập khôi phục song song ở nền (kèm skeleton chống nháy nút Đăng nhập trên `PublicHeader.vue`), vẫn giữ chặn bảo mật chặt chẽ cho các route `requiresAuth`/`guestOnly`/`roles`; (3) Thanh Top Navigation Progress Bar có ngưỡng chống nháy 120ms khi chuyển trang; (4) Hiệu ứng sóng sáng Skeleton Shimmer đồng bộ trên toàn hệ thống.
- Backup: backup/client/index.html.20261130-loading-ux.bak, backup/client/src/App.vue.20261130-loading-ux.bak, backup/client/src/stores/auth.store.ts.20261130-loading-ux.bak, backup/client/src/router/index.ts.20261130-loading-ux.bak, backup/client/src/components/public/PublicHeader.vue.20261130-loading-ux.bak, backup/client/src/components/course/CourseCardSkeleton.vue.20261130-loading-ux.bak, backup/client/src/pages/student/ProfilePage.vue.20261130-loading-ux.bak, backup/client/src/style.css.20261130-loading-ux.bak
- Hoàn thành: 2026-11-30 19:05
- Tóm tắt thay đổi: Đã bổ sung Branded Boot Loader liền mạch từ `index.html` sang `App.vue` (loại bỏ hoàn toàn màn hình trắng khi khởi tạo/F5), tối ưu `ensureSessionRestored()` trong `auth.store.ts` và `router/index.ts` giúp các trang công khai hiển thị ngay lập tức trong khi khôi phục phiên chạy song song ở nền (vẫn giữ nguyên bảo mật cho route `requiresAuth`/`guestOnly`/`roles`), bổ sung thanh Top Navigation Progress Bar có ngưỡng chống nháy 120ms khi chuyển trang và hiệu ứng sóng sáng Skeleton Shimmer đồng bộ trên toàn hệ thống. Build client thành công.

## [x] #088 - Xóa tên khóa học bị lặp lại trên phần ảnh bìa mặc định của thẻ khóa học

- Bắt đầu: 2026-11-30 19:11
- Phạm vi: client
- File liên quan: client/src/components/course/CourseCover.vue
- Mô tả: Xóa phần hiển thị tên khóa học (`{{ title }}`) nằm bên trong khung ảnh bìa mặc định tại `CourseCover.vue` để thẻ khóa học chỉ hiển thị duy nhất một tiêu đề tên khóa học ở phần thân thẻ bên dưới.
- Backup: backup/client/src/components/course/CourseCover.vue.20261130-no-duplicate-title.bak
- Hoàn thành: 2026-11-30 19:12
- Tóm tắt thay đổi: Đã xóa thẻ `<span>{{ title }}</span>` trong khung ảnh bìa mặc định của `CourseCover.vue`, chỉ giữ lại tiêu đề khóa học ở phần nội dung phía dưới thẻ khóa học. Build client thành công.

## [x] #089 - Thay thế Công cụ ước tính tiến độ trên Trang chủ bằng khối Theo dõi tiến độ học tập thực tế & Khám phá khóa học trực tiếp

- Bắt đầu: 2026-11-30 19:19
- Phạm vi: client
- File liên quan: client/src/pages/public/HomePage.vue
- Mô tả: Thay thế khối "Công cụ ước tính tiến độ" tĩnh không có hành động trên `HomePage.vue` bằng khối "Theo dõi tiến độ học tập thực tế": khi học viên đã đăng nhập và có khóa học đã đăng ký, hiển thị danh sách khóa học thực tế của học viên kèm thanh tiến độ %, số bài đã hoàn thành, trạng thái chứng chỉ và nút "Học tiếp ngay" / "Xem chứng chỉ"; khi khách chưa đăng nhập hoặc chưa đăng ký khóa học nào, hiển thị danh sách khóa học thực tế trên hệ thống kèm thông tin giảng viên, hình thức Free/Pro, quyền lợi chứng chỉ và nút "Xem & Đăng ký khóa học này" dẫn thẳng tới trang khóa học.
- Backup: backup/client/src/pages/public/HomePage.vue.20261130-real-progress-widget.bak
- Hoàn thành: 2026-11-30 19:21
- Tóm tắt thay đổi: Đã thay thế khối "Công cụ ước tính tiến độ" trên `HomePage.vue` bằng khối "Tiến độ học tập thực tế / Khám phá lộ trình thực tế" có kết nối trực tiếp với dữ liệu `enrollmentsApi.getMyCourses()` của học viên đang đăng nhập (hiển thị % tiến độ thật, số bài đã hoàn thành, trạng thái chứng chỉ và nút "Học tiếp ngay" / "Xem chứng chỉ") và chế độ khám phá trực tiếp cho khách chưa đăng ký khóa học (kèm nút "Xem & Đăng ký khóa học này" và "Tra cứu chứng chỉ công khai"). Build client thành công.

## [x] #090 - Chatbot cho guest, thông tin giảng viên và tra cứu theo vai trò

- Bắt đầu: 2026-12-01
- Phạm vi: cả hai
- Mô tả: mở tra cứu công khai cho guest, xác thực tùy chọn fail-closed, lời chào/giới thiệu, giảng viên phụ trách và khóa công khai theo giảng viên; tool riêng theo quyền, empty states và ví dụ câu hỏi.
- Backup: backup/<file>.20261201-chat-roles.bak
- Hoàn thành: 2026-12-01
- Tóm tắt thay đổi: optional JWT trên riêng route chat, guest cookie HMAC HttpOnly và context riêng; JWT sai không fallback guest, DB quyết định role/trạng thái mỗi lần đọc. Thêm access matrix, staff service chỉ đọc (khóa phụ trách, học viên tổng hợp, hàng đợi duyệt, thống kê, báo cáo/tài chính theo quyền). Tên giảng viên công khai và khóa đã xuất bản của họ từ context/tên khóa/tên giảng viên; không đọc email. Chào/giới thiệu/cảm ơn/tạm biệt/capabilities dùng nội dung duyệt, không cần fine-tune. Học viên chưa enrollment có gợi ý và trạng thái rỗng riêng. UI guest có input/prompt mẫu; giữ kéo thả và ẩn trang auth. Parse tool args trực tiếp qua schema. Build server/client đạt; 133 test đạt và 15 test tích hợp bị skip theo cấu hình. API thật và UI guest đã kiểm chứng; giảng viên/admin đọc đúng phạm vi. Empty student dùng fixture vì DB không có tài khoản Active chưa enrollment. Ví dụ và giới hạn tại docs/Chatbot_AI.md.
