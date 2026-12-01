# Tối ưu tải lại và khởi động NextCode

Thực hiện ngày 2026-12-02, nhiệm vụ #101.

## Nguyên nhân đã xác định

Refresh token trước đây là chuỗi ngẫu nhiên được lưu dưới dạng Argon2, nhưng không có selector để tìm bản ghi tương ứng. Mỗi lần khôi phục phiên, server lấy tất cả token chưa hết hạn và đối chiếu Argon2 tuần tự, bao gồm token đã thu hồi để phát hiện tái sử dụng. Thời gian xác thực tăng theo số phiên lưu trong DB.

Snapshot chỉ đọc trước khi sửa: 467 bản ghi refresh token, 195 chưa hết hạn, 448 đã thu hồi và 14 chưa thu hồi/còn hạn. Không xóa hoặc sửa hàng loạt dữ liệu để xử lý hiệu năng.

Router phải xác thực trước khi mở trang riêng tư hoặc quyết định chuyển khỏi trang đăng nhập. Request refresh/profile không có timeout nên màn hình khởi động có thể chờ lâu khi API chậm hoặc ngắt kết nối. Các request 401 đang xếp hàng cũng chưa được đánh dấu đã retry, có thể yêu cầu refresh thêm khi request phát lại vẫn trả 401.

Frontend đăng ký toàn bộ component/directive Vuetify và tải font MDI dù source Vue hiện dùng HTML/Tailwind và Lucide. Layout công khai và chatbot cũng nằm trong phần import khởi động dù chưa cần cho việc mở trang quản trị.

## Thay đổi

- Cookie mới có dạng `ObjectId.secret`, secret vẫn ngẫu nhiên 40 byte (320 bit). DB chỉ lưu Argon2 của toàn token. ObjectId chỉ dùng tìm bản ghi bằng index `_id`; server vẫn phải xác minh bí mật, hạn dùng, trạng thái thu hồi và trạng thái tài khoản.
- Cookie hex cũ vẫn được xác minh, ưu tiên các phiên còn hoạt động/gần đây trước. Lần xoay vòng thành công tiếp theo sẽ nhận định dạng mới. Không cần migration schema hoặc buộc đăng xuất toàn hệ thống. Lần dùng cookie cũ đầu tiên vẫn có thể chậm hơn cookie mới.
- Giữ nguyên phát hiện tái sử dụng token đã thu hồi và thu hồi các phiên của tài khoản theo chính sách hiện có. Đăng xuất tìm đúng bản ghi thay vì quét toàn bộ token.
- Store chia sẻ request refresh đang chạy giữa bootstrap và interceptor. Profile verification ban đầu không kích hoạt refresh lặp. Các request 401 xếp hàng cũng chỉ phát lại một lần.
- Timeout refresh/đăng xuất 8 giây, profile 5 giây. Trang riêng tư vẫn chờ xác thực; không cho qua guard để che màn hình tải. Không đặt timeout ngắn lên upload video/tài liệu.
- Giữ Vuetify theme và style nền, bỏ đăng ký component/directive/font MDI chưa dùng. Khi thêm component Vuetify trong tương lai cần đăng ký các component được dùng. Layout công khai và chatbot được import động; không bỏ chức năng.

## Kết quả đo

Kích thước build chưa gzip:

| Thành phần | Trước | Sau |
| --- | ---: | ---: |
| File JavaScript chính | 758,57 KB | 150,47 KB |
| CSS chính | 901,64 KB | 260,03 KB |

Sau tách mã còn có các chunk dùng chung/route riêng, gồm Vue runtime khoảng 63,55 KB; số trên là file chính, không phải tổng toàn bộ website. Không còn cảnh báo chunk lớn hơn 500 KB ở bản build này.

Đo HTTP local, sau khi server chạy và kết nối đã ấm: đăng nhập 610 ms, refresh hai lần 195/184 ms, lấy profile 18 ms. Phiên QA dùng cookie cổng riêng và được đăng xuất sau kiểm tra; không ghi token hoặc mật khẩu vào tài liệu.

Kiểm tra IAB trên dev server `localhost:5173`: mở trang quản trị có xác thực đến khi hiện tiêu đề 2591 ms, reload cùng trang 1059 ms. Đã quan sát bảng đơn hàng, sidebar, thống kê và nút chatbot. Đăng xuất thành công; truy cập lại `/dashboard/orders` hiển thị form đăng nhập, không hiển thị dữ liệu riêng tư. Console kiểm tra không có lỗi. Đây là các lần đo cục bộ, không phải cam kết tốc độ trên mọi máy hoặc benchmark cold start production. Thời gian biên dịch dev, cache, tải font và tốc độ DB vẫn ảnh hưởng lần mở đầu.

## Xác minh

- Build Nest và vue-tsc/Vite đạt.
- Backend: 150 test đạt, 15 integration test DB riêng bỏ qua theo cấu hình mặc định. Test mới bao gồm tra cứu một bản ghi, sai bí mật, hết hạn, token cũ, token thu hồi, tài khoản khóa, đăng xuất và định dạng token mới.
- Frontend: 26 test đạt. Test mới kiểm tra bootstrap chạy một lần, chia sẻ refresh với interceptor, lỗi/timeout kết thúc bootstrap, profile lỗi không cấp trạng thái đăng nhập, request 401 không retry vô hạn và hàng đợi được giải phóng khi refresh lỗi.
- Không đổi mật khẩu, TTL token, cách lưu access token trong bộ nhớ hoặc thuộc tính HttpOnly của cookie; không nới guard/RBAC và không đổi schema.
