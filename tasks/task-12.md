# Task Log 12

## [x] #111 - Xóa dấu ngoặc kép quanh tên khóa học trên chứng chỉ
- Ngày: 2026-12-11
- Phạm vi: `client/src/components/certificate/CertificateCardView.vue`
- Backup: `backup/client/src/components/certificate/CertificateCardView.vue.20261211-cert-no-quotes.bak`
- Kết quả: Đã bỏ dấu ngoặc kép `“...”` quanh tên khóa học ở cả giao diện hiển thị trên web và bản vẽ Canvas khi tải PDF.
- Kiểm tra: `npm --prefix client run build` mã thoát 0.


## [x] #112 - Bổ sung script dev:5176 và cấu hình CLIENT_ORIGIN cổng 5176
- Ngày: 2026-12-11
- Phạm vi: `client/package.json`, `.env.example`, `.env`
- Backup: `backup/client/package.json.20261211-port-5176.bak`, `backup/.env.example.20261211-port-5176.bak`
- Kết quả: Đã thêm script `"dev:5176": "vite --port 5176 --strictPort"` trong `client/package.json` và bổ sung `http://localhost:5176` vào `CLIENT_ORIGIN` trong `.env.example` và `.env`.


## [x] #113 - Nghiên cứu và cải thiện toàn diện kiến trúc chatbot AI NextCode
- Ngày: 2026-12-13
- Phạm vi: `src/modules/chat/chat.tools.service.ts`, `src/modules/chat/chat.service.ts`, `src/modules/chat/chat.module.ts`, `src/modules/chat/chat.knowledge.ts`, `src/modules/chat/chat.context.ts`, `src/modules/chat/chat.policy.ts`, `src/modules/chat/chat.answer.ts`, `src/modules/chat/chat.provider.ts`, `src/modules/chat/chat.roles.spec.ts`, `src/modules/chat/chat.tools.spec.ts`, `client/src/components/chat/AiChatWidget.vue`
- Backup: Đã sao lưu 11 tệp gốc tại `backup/<relative-path>.20261213-chat-upgrade.bak`.
- Kết quả:
  - Xây dựng kiến trúc 7 công cụ nghiệp vụ chỉ đọc có tham số (`query_courses`, `query_learning`, `query_finance`, `query_users`, `query_coupons`, `query_moderation`, `lookup_guide`) kèm kiểm soát phân quyền và sở hữu thực thi ở backend.
  - Thay thế luồng cứng 1 công cụ + mẫu câu cố định bằng vòng lặp đa công cụ (tối đa 4 vòng, tương thích hoàn toàn với Gemini 3.5 OpenAI-compat không lỗi `thought_signature`), lưu ngữ cảnh đa lượt `turns` + `refs` cô lập theo `userId:role:conversationId`, loại bỏ giới hạn cứng 3 khóa (linh hoạt 1–20 kết quả + `totalMatched`/`hasMore`).
  - Xây dựng kho hướng dẫn thao tác thực tế đối chiếu từ router và giao diện (phân tách theo vai trò); nâng cấp `AiChatWidget.vue` hiển thị Markdown an toàn (`marked` + `DOMPurify`) và mở rộng whitelist đường dẫn thẻ điều hướng.
- Kiểm tra: `npm run build` mã thoát 0; `npm test` đạt 22/22 tệp hoạt động (167 test, gồm 5/5 `chat.tools.spec.ts` và 29/29 `chat.roles.spec.ts`); `npm --prefix client run build` mã thoát 0; client vitest đạt 6/6 tệp (29/29 test); kiểm thử trực tiếp trên MongoDB thật + Gemini thật qua cả 4 vai trò (Admin, Giảng viên, Học viên, Khách) khớp 100% số liệu thực tế (`29` khóa, `14` miễn phí, `19` khóa ẩn, `1.193.000 đồng` từ `9` đơn).



## [x] #114 - Bổ sung tính năng thay đổi kích thước (resize) 8 hướng cho cửa sổ NextCode AI
- Ngày: 2026-12-13
- Phạm vi: `client/src/components/chat/AiChatWidget.vue`, `client/src/lib/chat-window-resize.ts`, `client/src/lib/chat-window-resize.test.ts`
- Backup: `backup/client/src/components/chat/AiChatWidget.vue.20261213-chat-resize.bak`
- Kết quả:
  - Tái cấu trúc cơ chế lưu/định vị cửa sổ trong `chat-window-resize.ts` từ tọa độ `left/top` tuyệt đối sang trạng thái neo theo mép gần launcher (`nextcode-ai-window-rect-v2`, tự động xóa khóa `v1` cũ): giữ nguyên cạnh/góc đối diện tuyệt đối khi kéo 8 hướng (`n`, `s`, `e`, `w`, `nw`, `ne`, `sw`, `se`), giới hạn tối thiểu (`320×380 px`) & biên viewport (`12 px`), giữ đồng bộ vị trí khi zoom/đổi độ phân giải và tự neo lại cạnh launcher khi kéo biểu tượng sang bên trái/phải.
  - Tách vỏ ngoài `.chat-panel` (`overflow: visible`) và khung nội dung `.chat-panel-inner` (`overflow: hidden`) để 8 vùng kéo trong suốt vắt ngang viền ngoài (`-4 px`), không đè thanh cuộn, không cản chọn văn bản/nhập liệu, khóa `event.target === event.currentTarget` + `setPointerCapture` và dọn dẹp đầy đủ listener khi đóng/unmount.
  - Làm mới khu vực nhập tin nhắn (`.chat-composer` + `.chat-input-wrap` dùng hiệu ứng `:focus-within` mềm mại, bỏ hoàn toàn đường viền `outline: 2px solid` thô cứng trên `<textarea>`).
- Kiểm tra: `npx vitest run --config client/vitest.config.ts` đạt 7/7 tệp (44/44 test, gồm 15 test trong `chat-window-resize.test.ts`); `npm --prefix client run build` (`vue-tsc -b && vite build`) mã thoát 0; kiểm thử trực tiếp trên Chrome headless qua CDP đạt 9/9 kịch bản (8 hướng kéo + neo cạnh đối diện, con trỏ chuẩn, không còn viền focus thô, khôi phục `localStorage v2` sau reload, đồng bộ viewport `1440×900` / `1920×1080` / `1024×700`, kéo launcher sang trái tự neo lại giữ kích thước, và responsive `390×844` không tràn ngang).



## [x] #115 - Chuẩn hóa ngôn ngữ nghiệp vụ thân thiện người dùng cuối cho NextCode AI
- Ngày: 2026-12-13
- Phạm vi: `src/modules/chat/chat.knowledge.ts`, `src/modules/chat/chat.tools.service.ts`, `src/modules/chat/chat.service.ts`, `src/modules/chat/chat.tools.spec.ts`
- Backup: `backup/src/modules/chat/chat.{knowledge,service,tools.service}.ts.20261213-friendly-ux.bak`
- Kết quả:
  - Chuẩn hóa toàn bộ 11 hướng dẫn trong `FEATURE_GUIDES` (`chat.knowledge.ts`) sang trình tự thao tác thực tế theo đúng tên menu/nút bấm trên giao diện, loại bỏ hoàn toàn đường dẫn nội bộ (`/dashboard/...`, `/profile?...`, `/register`) và mã enum kỹ thuật (`ACTIVE`, `ADMIN`, `PENDING`, `ESCALATED`), vẫn giữ thẻ điều hướng bấm trực tiếp.
  - Chuẩn hóa toàn bộ dữ liệu trả về và thông báo giới hạn quyền của 7 công cụ trong `chat.tools.service.ts` sang nhãn nghiệp vụ tiếng Việt (trạng thái khóa học, đơn hàng, đăng ký học, chứng chỉ, người dùng, chương trình/lượt mã giảm giá, báo cáo vi phạm và vai trò), bỏ hoàn toàn tham số/enum nội bộ (`scope=...`, `PENDING`, `APPROVED`, `ADMIN`...).
  - Cập nhật `systemPrompt` trong `chat.service.ts` với nguyên tắc diễn đạt thống nhất cho người dùng cuối: phân biệt rõ hỏi cách làm (hướng dẫn trực tiếp, không mở đầu bằng từ chối) với yêu cầu làm thay (giải thích ngắn gọn 1 câu rồi hướng dẫn), cấm lộ đường dẫn/API/enum/ID nội bộ nhưng vẫn giữ nguyên thuật ngữ lập trình khi người dùng hỏi nội dung khóa học.
- Kiểm tra: `npm run build` mã thoát 0; `npx vitest run src/modules/chat/chat.tools.spec.ts src/modules/chat/chat.roles.spec.ts` đạt 35/35 test (gồm test mới chặn rò rỉ đường dẫn & enum kỹ thuật); kiểm thử trực tiếp trên MongoDB thật + Gemini thật qua 8 kịch bản thuộc cả 4 vai trò (Admin, Giảng viên, Học viên, Khách) đạt 8/8 sạch hoàn toàn, không rò rỉ thông tin kỹ thuật nội bộ.
