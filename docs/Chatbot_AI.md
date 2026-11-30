# NextCode AI — bản triển khai đầu tiên

## Cấu hình

Điền trong `.env` ở thư mục gốc (không commit):

```dotenv
CHAT_ENABLED=true
CHAT_PRIMARY_PROVIDER=gemini
CHAT_PRIMARY_MODEL=gemini-3.5-flash-lite
CHAT_PRIMARY_API_KEY=<khóa Gemini chính>
CHAT_FALLBACK_PROVIDER=gemini
CHAT_FALLBACK_MODEL=gemini-3.5-flash-lite
CHAT_FALLBACK_API_KEY=<khóa Gemini dự phòng từ tài khoản/project riêng>
CHAT_PROVIDER_TIMEOUT_MS=10000
```

Gemini dùng endpoint chính thức tương thích OpenAI `https://generativelanguage.googleapis.com/v1beta/openai/` qua @langchain/openai hiện có. Không cần thêm SDK. Model chính mặc định là `gemini-3.5-flash-lite`. Chạy backend `npm run start:dev`, client `npm --prefix client run dev`.

Để dùng OpenAI dự phòng, đặt `CHAT_FALLBACK_PROVIDER=openai`, `CHAT_FALLBACK_MODEL=<ID model hỗ trợ tool calling và structured output>`, `CHAT_FALLBACK_API_KEY=<OpenAI API key>`. Endpoint OpenAI cố định là `https://api.openai.com/v1`. Không dùng URL tùy ý. Các biến cũ CHAT_API_KEY và CHAT_MODEL đã được thay bằng nhóm PRIMARY/FALLBACK.

Provider phụ chỉ được kích hoạt khi có khóa riêng; thiếu model cho OpenAI hoặc provider không hợp lệ là lỗi cấu hình. Cùng một project Gemini có thể dùng chung quota, nên hai khóa của cùng project không đảm bảo khắc phục lỗi quota. Dự phòng khác nhà cung cấp giúp giảm phụ thuộc vào cùng một dịch vụ. Khóa không được đưa vào giao diện hoặc gửi trong chat.

### Chuyển dự phòng

- Lỗi 401/403/404 (API/khóa/model), 408, 429, 5xx, lỗi mạng và timeout mới kích hoạt fallback. Không chuyển khi sai schema, sai bằng chứng, câu hỏi ngoài phạm vi hoặc model từ chối.
- Tối đa một lần chuyển mỗi lượt. Sau chuyển, các bước còn lại dùng provider phụ. Lượt mới thử lại API chính.
- Timeout mỗi lần gọi mặc định 10 giây, giới hạn cấu hình 1–10 giây; tắt retry ngầm để không kéo dài quá ngân sách SSE 60 giây. Nếu cả hai lỗi, kết thúc run.failed.
- Người dùng dừng/ngắt kết nối sẽ hủy request và không gọi API phụ.
- Hai provider áp dụng cùng prompt kiểm tra phạm vi, schema tool, kiểm tra quyền và evidence index. Chỉ kết quả server xác minh được phép ra ngoài.
- Dữ liệu tối thiểu phục vụ scope/retrieval/verification có thể gửi tới provider phụ khi chuyển. Không log prompt, evidence, khóa hoặc raw provider error.
- SSE hiển thị ngắn gọn “Đang kết nối dịch vụ dự phòng…”.

Tài liệu: [Gemini OpenAI compatibility](https://ai.google.dev/gemini-api/docs/openai), [Gemini models/pricing](https://ai.google.dev/gemini-api/docs/pricing).

## Luồng và hợp đồng

POST /api/v1/chat/stream, body `{ "prompt": "Khóa học của tôi" }`, Bearer JWT. Nhận thêm conversationId (UUID) để tham chiếu hội thoại; không nhận userId, role hoặc câu trả lời trước từ client. Luồng LangGraph: scope → retrieve → verify. Tool chỉ có lookup_nextcode, schema giới hạn loại tra cứu.

SSE: run.started, step.started, step.completed, answer.delta (thông báo ngắn) hoặc answer.content (intro/items/closing từ evidence), card, sources, run.completed hoặc run.failed. Heartbeat 15 giây, timeout lượt 60 giây, 10 lượt/phút, một lượt đang chạy/người dùng/process. Hủy client ngắt model qua AbortSignal. Giới hạn đồng thời hiện theo process; cần shared limiter khi scale nhiều replica.

Response evidence index theo từng lượt: model chỉ chọn ID trong danh sách evidence; ID giả hoặc trùng bị từ chối. Backend đọc lại dữ liệu trước khi phát để bỏ kết quả đã thay đổi. Chỉ văn bản/thẻ do backend tạo mới được gửi; không phát trực tiếp văn bản model. Mỗi SSE event có run ID và sequence. Nguồn có checkedAt.

Các tool đọc DB dùng projection, studentId lấy từ JWT và xác minh tài khoản ACTIVE từ DB. Bài học chỉ có thẻ nếu đăng ký tồn tại, khóa đã APPROVED và các bài tiên quyết đều hoàn tất. Chưa hỗ trợ quyền preview của giảng viên/admin trong chatbot. Model không thấy nội dung video, đáp án, mật khẩu hay token. Không có tool ghi DB, thanh toán, đăng ký hoặc tự cấp chứng chỉ.

## Giới hạn cần ghi đúng

- RAG hiện là lexical retrieval trên bốn tài liệu hướng dẫn đã duyệt trong chat.knowledge.ts; chưa có embedding, vector search hay pipeline index tài liệu quản trị.
- Tin nhắn hiển thị trong bộ nhớ trình duyệt. Backend lưu tham chiếu ID/tên các khóa vừa trả và danh sách đã xem trong collection chat_contexts, khóa theo userId:conversationId, hết hạn 24 giờ bằng TTL. Không lưu toàn bộ prompt/câu trả lời hoặc tiến độ trong context. Cuộc trò chuyện mới hoặc đổi người dùng tạo UUID mới. Chưa có trang lịch sử/checkpointer.
- Bài học yêu cầu cụ thể hiện dùng ID tường minh; chưa có resolver tên bài đầy đủ. Khóa tìm theo đoạn tên; public catalog/recommend/details tối đa 3 khóa/lượt, my_courses tối đa 6. Xem thêm giữ danh sách đã xem tối đa 1.000 ID trong context.
- Phản hồi phát theo đoạn bằng chứng sau kiểm tra, kèm trạng thái thực trong lúc xử lý; không giả lập token bằng delay.
- Phân loại ngoài phạm vi dùng model kết hợp bộ chặn; không tuyên bố chống mọi prompt injection tuyệt đối. Quyền truy xuất và không ghi nghiệp vụ được thực thi độc lập với model.
- Đã kiểm tra những luồng chính bằng API thật, nhưng chưa có đánh giá độ chính xác trên tập câu hỏi lớn. Kết quả vẫn chịu độ trễ/lỗi tạm thời từ provider.

## Kiểm thử

`npm test`: kiểm thử hồi quy và chatbot boundary, isolation, SSE UTF-8 chia chunk, kết nối ngắt. `npm run build`; `npm --prefix client run build`.

## Bước tiếp theo

Mở rộng eval các yêu cầu hợp lệ/ngoài phạm vi/mixed/injection; bổ sung resolver tên bài và index tìm kiếm ngữ nghĩa có version. Tiếp tục kiểm thử giao diện đã đăng nhập, thẻ dữ liệu thật và mobile.

## Xác minh API thực tế — 2026-11-29

- Đã bật CHAT_ENABLED trong môi trường local sau khi phát hiện đang false.
- Cả khóa chính/phụ được thử bằng yêu cầu tối thiểu và structured output; không lưu giá trị khóa.
- Luồng qua proxy client 5173: khóa học của tôi trả thẻ, nguồn và run.completed; câu ngoài phạm vi bị từ chối; tiếp tục khóa đã đăng ký trả route đúng khóa/bài.
- Model phụ 3.1 Flash-Lite gặp 503/timeout ở luồng agent, dù phép thử tối thiểu thành công. Đã chọn lại 3.5 Flash-Lite cho khóa phụ; thử sự cố chính giả lập và API phụ thật đã trả thẻ/nguồn thành công.
- Thêm reasoning minimal cho Gemini, log lỗi SSE chỉ có runId/status/cancelled, HTTP stream 200.
- Terminal client trước đó có ECONNREFUSED khi backend chưa chạy; đã xác minh proxy với backend hoạt động.

Phản hồi tra cứu dùng formatter server với đoạn mở đầu, danh sách mục có tiêu đề và chi tiết, câu kết. Các thẻ route giữ evidenceId và được ghép thành liên kết trong từng mục trên giao diện; không lặp dữ liệu thành hai danh sách.

## Các ý định tra cứu khóa học

- recommend: khóa APPROVED chưa có enrollment của người dùng, xếp theo rating và ID, 3 khóa/lượt. Không tuyên bố đây là gợi ý cá nhân hóa theo sở thích.
- courses: danh mục công khai, 3 khóa/lượt, thứ tự ID ổn định.
- course_details: tên, Free/Pro, mô tả, số chương/bài, cấp độ, kết quả học tập, yêu cầu và giá Pro. Chỉ projection các trường công khai; không lấy lesson bodies, URLs hoặc đáp án. Nếu không có tên/ID tham chiếu hợp lệ thì yêu cầu làm rõ.
- my_courses/continue: dữ liệu học tập của người dùng hiện tại, giữ quy tắc enrollment và mở bài tuần tự.
- “Xem thêm” dùng listing context để bỏ các ID đã trả; giữ được luồng danh mục ngay cả sau khi xem chi tiết. “Khóa đầu tiên/các khóa đó” dùng refs theo đúng thứ tự phản hồi trước. Mỗi lượt đều đọc lại DB, context không phải bằng chứng quyền.

Thêm test loại trừ enrollment, projection công khai, giới hạn trang và isolation context.

## Gợi ý thay thế khi không có khóa đúng chủ đề

Tra cứu danh mục/gợi ý thực hiện hai bước: (1) tìm chủ đề theo từ độc lập trong tên, mô tả, learningOutcomes; (2) nếu không có kết quả, dùng bảng quan hệ chủ đề được duyệt trong chat.related.ts, tìm và xếp hạng trên metadata công khai của khóa có thật. Không dùng kết quả model tự sáng tác hay vector index. Tối đa 3 gợi ý, tập ứng viên liên quan giới hạn 150 khóa, chỉ dùng các lĩnh vực trong bảng quan hệ. Nếu không có bằng chứng liên quan thì không ép gợi ý khóa bất kỳ.

Các bộ lọc APPROVED, Free/Pro, loại enrollment và ID đã xem giữ nguyên giữa hai bước. Java không khớp chuỗi JavaScript ở bước chính xác; JavaScript có thể xuất hiện như một lựa chọn nền tảng khác nhưng luôn kèm tuyên bố khác ngôn ngữ/không phải khóa Java. Evidence gợi ý thay thế chứa topic, reason và các từ liên quan thực sự xuất hiện trong metadata; formatter thông báo rõ chưa có đúng chủ đề và giải thích từng gợi ý.

courseType được tách khỏi query, yêu cầu miễn phí được thực thi lại phía server và lưu trong listing context cho “xem thêm”, kể cả khi trang hiện tại không có kết quả. Chi tiết khóa có tên cụ thể không sử dụng fallback chủ đề.
