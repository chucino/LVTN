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

## [x] #102 - Tạo tài liệu sơ đồ luồng xử lý toàn hệ thống dạng UML Activity phân làn (docs/So_Do_Luong_Xu_Ly.md)

- Bắt đầu: 2026-12-08 08:58
- Phạm vi: tài liệu (docs)
- File liên quan: docs/So_Do_Luong_Xu_Ly.md, docs/diagrams/activity/generate_activity_diagrams.py, docs/diagrams/activity/*.svg, docs/diagrams/activity/*.png
- Mô tả: Rà soát toàn bộ mã nguồn dự án và xây dựng tài liệu `docs/So_Do_Luong_Xu_Ly.md` mô tả đầy đủ 9 luồng xử lý tiêu biểu (3.4.1 đến 3.4.9) cùng bảng API đại diện (3.4.10), kèm 9 sơ đồ hoạt động UML phân làn trách nhiệm (swimlane) chuẩn ký hiệu Bảng 3.27 được xuất đồng bộ SVG/PNG độ phân giải cao.
- Backup: Không ghi đè file cũ (tạo mới trong `docs/` và `docs/diagrams/activity/`).
- Hoàn thành: 2026-12-08 09:07
- Tóm tắt thay đổi: Đã rà soát đối chiếu mã nguồn các module backend (`auth`, `courses`, `enrollments`, `orders`, `certificates`, `questions`, `reviews`, `coupons`, `chat`, `uploads`) và xây dựng tài liệu `docs/So_Do_Luong_Xu_Ly.md` kèm 9 sơ đồ hoạt động UML phân làn (SVG vector + PNG 2x) và mã nguồn PlantUML gấp gọn cho từng luồng 3.4.1–3.4.9, bảng chuyển trạng thái khóa học (Bảng 3.25), bảng ký hiệu (Bảng 3.27) và bảng API đại diện (Bảng 3.26). Đã kiểm tra trực quan toàn bộ 9 ảnh PNG xác nhận không chồng chéo chữ/mũi tên.

## [x] #103 - Chuẩn hóa Chương 4 (Kiểm thử và đánh giá) trong docs/bao_cao/LUANVAN.docx theo tài liệu tham khảo

- Bắt đầu: 2026-12-08
- Phạm vi: tài liệu (docs/bao_cao)
- File liên quan: docs/bao_cao/LUANVAN.docx
- Mô tả: Rà soát toàn bộ dự án NextCode và bộ kiểm thử thực tế (191 ca Vitest + 5 mốc HTTP/Chromium), chuẩn hóa trình bày, bố cục, định dạng và các bảng kiểm thử của Chương 4 trong `docs/bao_cao/LUANVAN.docx` theo phong cách tài liệu tham khảo `HE_THONG_HO_TRO_KHAM_PHA_VA_CUNG_CAP_DICH_VU_DIA_PHUONG.docx`, giữ nguyên Chương 1–3, đảm bảo 100% dữ liệu trung thực không bịa đặt.
- Backup: backup/docs/bao_cao/LUANVAN.docx.20261208-chapter4.bak
- Hoàn thành: 2026-12-08
- Tóm tắt thay đổi: Đã rà soát toàn bộ 191 ca kiểm thử Vitest (24 tệp) và 5 mốc kiểm thử HTTP/Chromium headless của dự án NextCode, đối chiếu với 25 Use Case Chương 1 (UC01–UC25) và cấu trúc tài liệu tham khảo. Xây dựng lại toàn bộ Chương 4 (trang 143–179) trong `docs/bao_cao/LUANVAN.docx` theo đúng cấu trúc chuẩn gồm `4.1`–`4.5` và 4 bảng (`Bảng 4.1 Bảng các rủi ro`, `Bảng 4.2 Bảng kịch bản kiểm thử`, `Bảng 4.3 Bảng các trường hợp kiểm thử` đặt trên khổ ngang A4 Landscape với 66 ca đại diện `KT01`–`KT66`, `Bảng 4.4 Bảng kết quả kiểm thử` ghi nhận trung thực 65 Đạt / 1 Không đạt ở `KT65` tràn ngang 390 px), giữ nguyên 2 hình bằng chứng (`Hình 4.1`, `Hình 4.2`), liên kết tệp bằng chứng ngày 08/12/2026 và giữ nguyên hoàn toàn Phần I và Chương 1–3. Đã cập nhật đồng bộ Mục lục, Danh mục bảng, Danh mục hình bằng Microsoft Word COM (0 lỗi trường, 179 trang) và kiểm tra trực quan PDF.

## [ ] #104 - Khắc phục lỗi tràn ngang 390 px (KT65 / HT04), kiểm thử lại trên Chromium và cập nhật Chương 4 LUANVAN.docx

- Bắt đầu: 2026-12-08
- Phạm vi: client, scripts, docs/bao_cao
- File liên quan: client/src/components/chat/AiChatWidget.vue, client/src/pages/manage/ManageCouponsPage.vue, scripts/qa-coupons.mjs, docs/bao_cao/LUANVAN.docx
- Mô tả: Khắc phục nguyên nhân gây tràn ngang 548 px ở khung nhìn 390 px trên trang danh sách chương trình giảm giá (`/dashboard/coupons`), siết chặt điều kiện kiểm tra `scrollWidth <= clientWidth` trong `scripts/qa-coupons.mjs`, dựng lại bản client, chạy lại kịch bản HTTP/Chromium headless để xác nhận đạt 390 px và cập nhật trung thực kết quả + ảnh bằng chứng mới vào Chương 4 `docs/bao_cao/LUANVAN.docx`.
- Backup: backup/...20261208-fix-kt65-390px.bak

## [x] #105 - Khắc phục KT49 (cấp quyền học an toàn khi webhook đồng thời) và KT75 Phương án A (thu hồi toàn bộ refresh token và đăng nhập lại khi đổi mật khẩu)

- Bắt đầu: 2026-12-10
- Phạm vi: cả hai (server & client)
- File liên quan: src/modules/enrollments/enrollments.service.ts, src/modules/users/users.service.ts, src/modules/users/users.controller.ts, client/src/stores/auth.store.ts, client/src/pages/student/ProfilePage.vue, client/src/pages/public/LoginPage.vue, src/modules/users/users.change-password.spec.ts, src/modules/enrollments/enrollments.concurrency.spec.ts
- Mô tả:
  1. KT49: Làm cho `createEnrollmentForCompletedOrder` và `initializeEnrollment` chịu được lời gọi lặp và đồng thời (bắt lỗi duplicate key `11000` trên cả `enrollments` và `lesson_progresses`, đảm bảo khởi tạo đủ tiến độ bài học trước khi trả về).
  2. KT75 (Phương án A theo UC04): Thu hồi toàn bộ `RefreshToken` của người dùng ngay sau khi `changePassword` thành công, xóa cookie `refreshToken` trên response và xóa phiên cục bộ + chuyển hướng về `/login` kèm thông báo trên giao diện.
- Backup: backup/...20261210-fix-kt49-kt75.bak
- Hoàn thành: 2026-12-10
- Tóm tắt thay đổi: Đã sửa idempotent khi tạo `Enrollment`/`LessonProgress` trong `EnrollmentsService` (KT49), bổ sung thu hồi toàn bộ `RefreshToken` trong `UsersService.changePassword`, xóa cookie `refreshToken` trong `UsersController.changePassword`, bổ sung `authStore.clearSession()` và chuyển hướng `/login?passwordChanged=1` kèm thông báo trên `ProfilePage.vue`/`LoginPage.vue` (KT75 Phương án A).
- Kiểm tra: Chạy toàn bộ bộ test backend kèm MongoDB cục bộ cách ly (`COUPON_DB_TESTS=1`): 21/21 tệp (177/177 test đạt, gồm 8/8 lượt webhook đồng thời KT49 và kiểm thử 2 thiết bị KT75 trên MongoDB thật); 5/5 tệp client (26/26 test đạt); `npm run build` và `npm --prefix client run build` đều mã thoát 0.


## [x] #106 - Chỉnh sửa và xóa các chú thích giao diện theo yêu cầu
- Ngày: 2026-12-10
- Phạm vi: `client/src/components/manage/CourseInfoForm.vue`, `client/src/components/manage/LessonEditorDialog.vue`, `client/src/pages/student/ProfilePage.vue`, `client/src/pages/manage/ManageCouponsPage.vue`, `client/src/components/manage/CouponCampaignForm.vue`, `client/src/components/learning/LessonDiscussionDrawer.vue`, `client/src/pages/manage/ManageReportsPage.vue`
- Backup: Đã sao lưu cả 7 tệp tại `backup/<relative-path>.20261210-ui-copy-cleanup.bak`.
- Kết quả: Đã xóa/cập nhật đúng 7 nhóm chú thích và nhãn theo yêu cầu người dùng; giữ nguyên toàn bộ logic kiểm tra định dạng tệp và các luồng nghiệp vụ hiện có.
- Kiểm tra: Quét toàn bộ `client/src` không còn chuỗi cũ; `npm --prefix client run build` (`vue-tsc -b && vite build`) đạt mã thoát 0; `npx vitest run --config client/vitest.config.ts` đạt 5/5 tệp (26/26 test).


## [x] #107 - Nâng cấp hỗ trợ nhiều định dạng tài liệu/mã nguồn và cải thiện hiển thị Word, Markdown, Code
- Ngày: 2026-12-11
- Phạm vi: `src/main.ts`, `src/modules/uploads/uploads.service.ts`, `src/modules/uploads/uploads.controller.ts`, `src/modules/uploads/uploads.service.spec.ts`, `src/modules/courses/dto/manage-course.dto.ts`, `client/package.json`, `client/src/lib/document-files.ts`, `client/src/lib/document-files.test.ts`, `client/src/components/learning/LessonDocumentViewer.vue`, `client/src/components/manage/LessonEditorDialog.vue`
- Backup: Đã sao lưu toàn bộ tệp chỉnh sửa tại `backup/<relative-path>.20261211-doc-viewer-upgrade.bak`.
- Kết quả:
  - Mở rộng 51 định dạng tệp tài liệu, bảng tính/slide/nén (`.pdf`, `.docx`, `.md`, `.txt`, `.csv`, `.xlsx`, `.pptx`, `.zip`) và mã nguồn/cấu hình (`.html`, `.css`, `.scss`, `.js`, `.ts`, `.jsx`, `.tsx`, `.vue`, `.c`, `.cpp`, `.h`, `.cs`, `.java`, `.py`, `.go`, `.rs`, `.php`, `.sql`, `.json`, `.xml`, `.yaml`, `.sh`, `.ps1`, `.dockerfile`...) đồng bộ giữa `UploadsService`, `CreateLessonDto` và `LessonEditorDialog`.
  - Bổ sung header bảo mật (`X-Content-Type-Options: nosniff`, `Content-Type: text/plain; charset=utf-8`, `Content-Security-Policy: sandbox`) cho file văn bản/mã nguồn trong `/public/files/` nhằm chống Stored XSS khi mở trực tiếp file `.html`/`.xml`/`.js`.
  - Nâng cấp `LessonDocumentViewer.vue`: dựng Word `.docx` chuẩn bố cục bằng `docx-preview` (tải động riêng chunk, có dự phòng `parseDocxArrayBuffer`); render Markdown `.md` chuẩn GFM có bảng và khối code bằng `marked` + `DOMPurify`; hiển thị bảng dữ liệu cho `.csv`; hiển thị mã nguồn có tô màu cú pháp (`highlight.js`), đánh số dòng, ngắt dòng và sao chép nhanh; hiển thị thẻ tệp đính kèm gọn gàng cho `.xlsx`, `.pptx`, `.zip`.
- Kiểm tra: `npm run build` mã thoát 0; `npm test` đạt 20/20 tệp hoạt động (162 test, gồm 8/8 test `uploads.service.spec.ts`); `npm --prefix client run build` mã thoát 0 (không cảnh báo); `npx vitest run --config client/vitest.config.ts` đạt 6/6 tệp (29/29 test, gồm 3/3 test `document-files.test.ts`).


## [x] #108 - Xử lý học tiếp khóa HIDDEN, tạm khóa khóa DRAFT/PENDING và đồng bộ tự động tiến độ học tập
- Ngày: 2026-12-11
- Phạm vi: `src/modules/enrollments/enrollments.service.ts`, `src/modules/enrollments/dto/enrollment-response.dto.ts`, `src/modules/enrollments/enrollments.service.spec.ts`, `src/modules/questions/questions.service.ts`, `client/src/types/learning.ts`, `client/src/lib/course-format.ts`, `client/src/pages/student/ProfilePage.vue`, `client/src/pages/student/CourseLearningPage.vue`
- Backup: Đã sao lưu toàn bộ 8 tệp tại `backup/<relative-path>.20261211-hidden-progress-fix.bak`.
- Kết quả:
  - **Phương án A (HIDDEN / DRAFT / PENDING):** Cho phép học viên đã đăng ký (`Enrollment`) tiếp tục vào phòng học, làm trắc nghiệm và hỏi đáp khi khóa ở trạng thái `HIDDEN` (trong khi vẫn ẩn khỏi tìm kiếm công khai và chặn đăng ký/mua mới); khi khóa về `DRAFT`/`PENDING`, tạm chặn phòng học và hỏi đáp với thông báo rõ ràng *"Khóa học đang được cập nhật nội dung, vui lòng quay lại sau"*.
  - **Giao diện học viên:** Trả thêm `courseStatus` trong `MyEnrolledCourseItemDto` và `CourseLearningOverviewDto`; ở `ProfilePage.vue`, gắn nhãn *"Tạm ẩn công khai"* (vẫn học tiếp được, tiêu đề dẫn thẳng vào phòng học) khi `HIDDEN`, gắn nhãn *"Đang cập nhật nội dung"* và vô hiệu hóa nút "Học tiếp" khi `DRAFT`/`PENDING`; sửa `getCourseErrorMessage` ưu tiên hiển thị thông báo thực tế từ backend; thêm nút *"Về khóa học của tôi"* tại `CourseLearningPage.vue`.
  - **Đồng bộ tự động tiến độ:** Thêm `syncEnrollmentProgress()` tính động và đồng bộ `progressPercent = Math.round((completedLessons / totalLessons) * 100)` theo danh sách bài hiện có tại `getCourseLearning`, `getMyCourses`, `getEnrollmentStatus` và `getCourseStudentsForManager`, đồng thời bảo toàn trạng thái `COMPLETED` và chứng chỉ đã cấp khi khóa được bổ sung bài mới.
- Kiểm tra: `npm run build` mã thoát 0; `npm test` đạt 20/20 tệp hoạt động (164 test, gồm 7/7 test `enrollments.service.spec.ts`); `npm --prefix client run build` mã thoát 0; `npx vitest run --config client/vitest.config.ts` đạt 6/6 tệp (29/29 test).


## [x] #109 - Tinh chỉnh thông báo hoàn thành bài mới cập nhật và nút học bài mới
- Ngày: 2026-12-11
- Phạm vi: `client/src/pages/student/CourseLearningPage.vue`, `client/src/pages/student/ProfilePage.vue`
- Backup: Đã sao lưu 2 tệp tại `backup/<relative-path>.20261211-recomplete-copy.bak`.
- Kết quả:
  - Phân biệt thông báo khi hoàn thành bài mới bổ sung của khóa đã có chứng chỉ (`wasCourseCompleted`) so với lần đầu nhận chứng chỉ tại cả nhánh học bài và nhánh nộp trắc nghiệm.
  - Đổi nhãn nút trên thẻ khóa học ở `ProfilePage.vue` thành `"Học bài mới"` khi `status === 'COMPLETED' && progressPercent < 100`.
- Kiểm tra: `npm --prefix client run build` mã thoát 0; `npx vitest run --config client/vitest.config.ts` đạt 6/6 tệp (29/29 test).


## [x] #110 - Lưu bản chụp thông tin trên chứng chỉ và chặn xóa cứng khóa học đã phát sinh dữ liệu
- Ngày: 2026-12-11
- Phạm vi: `src/modules/certificates/schemas/certificate.schema.ts`, `src/modules/certificates/certificates.service.ts`, `src/modules/certificates/certificates.service.spec.ts`, `src/modules/courses/courses.module.ts`, `src/modules/courses/course-manage.service.ts`, `src/modules/courses/course-manage.service.spec.ts`
- Backup: Đã sao lưu toàn bộ 5 tệp gốc tại `backup/<relative-path>.20261211-cert-snapshot-delete-guard.bak`.
- Kết quả:
  - Bổ sung 3 trường bản chụp (`courseTitle`, `instructorName`, `studentName`) vào `Certificate` và ghi ngay lúc cấp chứng chỉ (tự điền bổ sung cho chứng chỉ cũ nếu còn dữ liệu); ưu tiên đọc từ bản chụp khi xem/xác thực chứng chỉ để không bị rơi về `"Khóa học NextCode"` / `"Giảng viên NextCode"`.
  - Đăng ký schema `Enrollment`, `Order`, `Certificate` vào `CoursesModule` và chặn xóa cứng trong `CourseManageService.deleteCourse` (`ConflictException`) nếu khóa đã có học viên đăng ký, đơn hàng hoặc chứng chỉ; giữ quyền xóa cứng cho khóa nháp/ẩn chưa phát sinh dữ liệu.
- Kiểm tra: `npm run build` mã thoát 0; `npm test` đạt 21/21 tệp hoạt động (166 test, gồm `certificates.service.spec.ts` 1/1 và `course-manage.service.spec.ts` 16/16).
