# NextCode AI — phạm vi và vận hành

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

POST /api/v1/chat/stream, body `{ "prompt": "Khóa học của tôi" }`. Bearer JWT tùy chọn: không có header là guest; có header nhưng sai/hết hạn trả 401 và không chuyển sang guest. Nhận thêm conversationId (UUID) để tham chiếu hội thoại; không nhận userId, role hoặc câu trả lời trước từ client. Luồng LangGraph: scope → retrieve → verify. Tool chỉ có lookup_nextcode, schema giới hạn loại tra cứu.

SSE: run.started, step.started, step.completed, answer.delta (thông báo ngắn) hoặc answer.content (intro/items/closing từ evidence), card, sources, run.completed hoặc run.failed. Heartbeat 15 giây, timeout lượt 60 giây, 10 lượt/phút theo IP, một lượt đang chạy/người dùng/process; guest thêm khóa đồng thời theo IP. Hủy client ngắt model qua AbortSignal. Giới hạn đồng thời hiện theo process; cần shared limiter khi scale nhiều replica.

Response evidence index theo từng lượt: model chỉ chọn ID trong danh sách evidence; ID giả hoặc trùng bị từ chối. Backend đọc lại dữ liệu trước khi phát để bỏ kết quả đã thay đổi. Chỉ văn bản/thẻ do backend tạo mới được gửi; không phát trực tiếp văn bản model. Mỗi SSE event có run ID và sequence. Nguồn có checkedAt.

Các tool đọc DB dùng projection, studentId lấy từ JWT và xác minh tài khoản ACTIVE từ DB. Bài học chỉ có thẻ nếu đăng ký tồn tại, khóa đã APPROVED và các bài tiên quyết đều hoàn tất. Chưa hỗ trợ xem nội dung bài giảng theo quyền preview của giảng viên/admin trong chatbot; tra cứu quản lý chỉ trả metadata và số liệu tổng hợp theo vai trò. Model không thấy nội dung video, đáp án, mật khẩu hay token. Không có tool ghi DB, thanh toán, đăng ký hoặc tự cấp chứng chỉ.

## Giới hạn cần ghi đúng

- RAG hiện là lexical retrieval trên các tài liệu hướng dẫn đã duyệt cùng câu chào/giới thiệu/phạm vi theo vai trò trong chat.knowledge.ts; chưa có embedding, vector search hay pipeline index tài liệu quản trị.
- Tin nhắn hiển thị trong bộ nhớ trình duyệt. Backend lưu tham chiếu ID/tên các khóa vừa trả và danh sách đã xem trong collection chat_contexts, khóa theo userId:role:conversationId cho tài khoản và guestOwner:conversationId cho khách, hết hạn 24 giờ bằng TTL. Không lưu toàn bộ prompt/câu trả lời hoặc tiến độ trong context. Cuộc trò chuyện mới hoặc đổi người dùng tạo UUID mới. Chưa có trang lịch sử/checkpointer.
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

## Nâng cấp guest và vai trò — 2026-12-01

### Ma trận quyền và câu hỏi mẫu

| Người hỏi | Có thể tra cứu | Ví dụ |
| --- | --- | --- |
| Mọi người | Lời chào, cảm ơn/tạm biệt, giới thiệu NextCode, khả năng chatbot, hướng dẫn hệ thống công khai | “Xin chào”; “Giới thiệu về web NextCode”; “Bạn có thể làm gì?” |
| Mọi người | Khóa đã xuất bản, gợi ý liên quan, chi tiết, tên giảng viên và khóa công khai của họ | “Gợi ý khóa học miễn phí”; “Người dạy khóa đầu tiên là ai?”; “Giảng viên đó dạy những khóa nào?”; “Giảng viên Nguyễn Văn B có khóa nào?” |
| Guest | Chỉ thông tin công khai; dữ liệu cá nhân yêu cầu đăng nhập | “Khóa học của tôi” → giải thích đang ở chế độ khách và mời đăng nhập |
| Học viên | Khóa đã đăng ký, tiến độ/bài được mở, đơn hàng/chứng chỉ của chính mình | “Tôi muốn học tiếp khóa A”; “Đơn hàng của tôi”; “Chứng chỉ của tôi” |
| Giảng viên | Khóa được giao (bao gồm nháp/ẩn/chờ duyệt), số đăng ký và đã hoàn thành theo khóa phụ trách; tổng hợp báo cáo không escalated trong khóa phụ trách | “Tôi dạy những khóa nào?”; “Có bao nhiêu học viên trong các khóa tôi phụ trách?”; “Tổng hợp báo cáo tôi phụ trách” |
| Admin | Danh sách khóa quản lý, khóa chờ duyệt, tổng quan tài khoản/khóa học; báo cáo và tài chính tổng hợp | “Những khóa nào đang chờ duyệt?”; “Thống kê tổng quan hệ thống”; “Tổng hợp đơn hàng và doanh thu” |
| Kế toán | Tổng hợp trạng thái đơn và doanh thu đã hoàn tất; không được xem khóa nháp/hàng đợi duyệt | “Tổng hợp đơn hàng và doanh thu” |

Dữ liệu riêng của người học vẫn chỉ của chính người đang đăng nhập. Tra cứu học viên trong chatbot giảng viên là số liệu tổng hợp theo khóa, không trả tên/email/hồ sơ học viên. Trang quản lý có thể có quyền rộng hơn nhưng chatbot chỉ hỗ trợ danh sách tool đã cho phép. Admin cũng không thể yêu cầu chatbot đăng ký học, thanh toán, duyệt/sửa/xóa khóa, phân quyền hay thay đổi dữ liệu nghiệp vụ.

### Xác thực và ngữ cảnh

Route chat dùng @Public để cho phép khách, kèm ChatIdentityGuard xác thực JWT nếu có. Các route khác giữ JwtAuthGuard bắt buộc. Header token sai không được coi là guest. ChatReadService kiểm tra trạng thái ACTIVE và vai trò hiện tại từ DB ở mỗi lần đọc; không tin role/userId trong prompt, DTO hoặc bộ nhớ model. Tool riêng kiểm tra quyền trong chat.access.ts, giảng viên dùng điều kiện instructorId đồng thời với courseId yêu cầu. Dữ liệu bài học và tiến độ vẫn dùng kiểm tra khóa tuần tự như trước.

Guest có cookie HMAC ký bằng secret server, HttpOnly, SameSite=Lax, path /api/v1/chat, Secure trong production. Cookie này chỉ định danh context công khai, không dùng làm JWT đăng nhập hệ thống. conversationId từ client không đủ để đọc context người khác. Đăng nhập/đăng xuất/đổi vai trò tạo cuộc chat mới trên client; context tài khoản được tách theo vai trò và đọc lại dữ liệu trước khi phát.

### Kiến thức và trạng thái rỗng

Không fine-tune hoặc huấn luyện lại mô hình. Bổ sung nội dung được duyệt và phân loại intent, ví dụ tiếng Việt và các kiểm tra quyền bằng code. Câu chào/giới thiệu chuẩn có thể trả ngay mà không gọi model. Các cách diễn đạt khác vẫn qua LangGraph. Không dùng câu chào làm đường tắt cho yêu cầu hỗn hợp hoặc ngoài phạm vi.

Chi tiết công khai luôn bổ sung tên giảng viên từ DB bằng projection fullName; không lấy email, mật khẩu hoặc hồ sơ cá nhân. Câu hỏi “giảng viên của khóa A còn dạy gì” có thể giải quyết từ khóa đã nhắc trước hoặc tên khóa trong yêu cầu. Nếu có nhiều giảng viên trùng tên/không xác định được thì yêu cầu làm rõ.

Khi học viên không có enrollment, chatbot thông báo chưa đăng ký và gợi ý tối đa 3 khóa có thật. Nếu enrollment tồn tại nhưng các khóa không còn được xuất bản, dùng thông báo khác; không nói sai rằng chưa từng đăng ký. Đơn hàng, chứng chỉ, khóa phụ trách và hàng đợi duyệt rỗng có câu trả lời riêng. Liên kết quản trị chỉ là điều hướng tới giao diện và vẫn qua route/API guards.

### Kiểm chứng

- Build server/client và kiểm thử quyền, optional auth, guest cookie, projection tên giảng viên, ownership khóa, trạng thái rỗng.
- API thật: guest chào/giới thiệu/danh mục, hỏi giảng viên và các khóa của họ, guest hỏi dữ liệu riêng bị yêu cầu đăng nhập; giảng viên hỏi khóa và số học viên, admin hỏi hàng đợi duyệt/tổng quan.
- Giao diện thật chưa đăng nhập: có prompt mẫu, ô nhập và câu trả lời hiển thị; giữ chức năng kéo/thả, ẩn ở trang xác thực và kiểm tra liên kết allowlist.
- Trường hợp học viên Active chưa có enrollment kiểm thử bằng fixture vì DB hiện không có tài khoản như vậy; không tự tạo tài khoản hoặc đăng ký học để demo.
