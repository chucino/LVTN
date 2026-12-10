ĐỢT KIỂM THỬ VÀ CẬP NHẬT CHƯƠNG 4 — 10/12/2026

83 trường hợp đại diện: 81 Đạt, 2 Không đạt (KT49, KT75).
197 kiểm thử tự động hiện có đều đạt (171 máy chủ, trong đó có 15 MongoDB; 26 giao diện).
Năm mốc HTTP/trình duyệt của KT62–KT66 cũ (KT66–KT70 mới) chạy lại thành công.
13 nghiệp vụ bổ sung đã chạy, gồm 12 đạt và đổi mật khẩu không đạt.
Các phép kiểm tra bổ sung về xử lý thanh toán đồng thời tái hiện lỗi với dịch vụ cấp quyền học thật; xem execution-summary.json và extended/results.json.
Các con số của ba nhóm trên không cộng gộp với nhau.

Không chỉnh sửa mã nguồn ứng dụng. Chỉ thêm kịch bản kiểm chứng và tài liệu trong docs/report-work. Đối chiếu 239 tệp nguồn trước/sau không có thay đổi; xem source-preservation.json.
Không có kết quả sau khắc phục vì chưa sửa chương trình. Yêu cầu thu hồi phiên sau đổi mật khẩu được giữ nguyên.
Chỉ dùng dữ liệu tổng hợp trong MongoDB cách ly có tiền tố nextcode_report_qa_/nextcode_coupon_test_; dọn sau khi chạy. Email chỉ tiếp nhận trong bộ nhớ, thanh toán mô phỏng và AI tắt. Không gửi tiền hoặc thư thật.

Tệp chính:
- case-mapping.json: mã cũ/mới và yêu cầu/kịch bản.
- case-changes.json: giữ/chỉnh/tách/bổ sung.
- case-evidence-map.json: bằng chứng đợt hiện tại cho từng trường hợp đại diện.
- server-current.json, client-current.json: kết quả thực thi Vitest, có tên từng kiểm thử.
- browser/results.json, browser/*.png và metrics: HTTP/trình duyệt đợt hiện tại.
- extended/results.json: kết quả cuối cùng của bộ kiểm chứng nghiệp vụ, trace HTTP chỉ ghi đường dẫn/phương thức/trạng thái.
- extended/certificate.png, extended/downloads-*/: tra cứu/tải chứng chỉ; tệp PDF và ảnh dùng tài khoản/dữ liệu thử.
- defects.json: nguyên nhân, ảnh hưởng, đề xuất và kiểm thử cần chạy sau sửa.
- source.docx: bản sao báo cáo trước cập nhật, được lưu bên cạnh gói này trong thư mục làm việc.

Lịch sử hiệu chỉnh bộ kiểm chứng được giữ để đối chiếu:
Lần 1: assertion xác nhận thủ công đọc nhầm trường; sửa bộ kiểm chứng từ data sang rawPayload.
Lần 2: dữ liệu khóa học kiểm tra thanh toán thiếu bài học; bổ sung học liệu cho dữ liệu thử.
Lần 3: dữ liệu hợp lệ tái hiện lỗi trùng đăng ký khi xử lý đồng thời.
Lần 4: một lượt thử đồng thời không lỗi; đây là vấn đề phụ thuộc thời điểm, không phải bằng chứng đã sửa.
Lần cuối: tám lượt thử riêng biệt để kiểm tra đồng thời; giữ kết quả thất bại thực tế. Các lần hiệu chỉnh không được dùng làm kết quả Đạt của chương trình.

Giới hạn: không đánh giá giao dịch ngân hàng thật, email thực nhận, chất lượng AI thật, trải nghiệm phát video hoàn chỉnh, tải vận hành, thiết bị di động thật hoặc sao lưu/phục hồi triển khai.
Không đủ căn cứ lịch sử để xác định vì sao bộ cũ có đúng 66 ca như báo cáo tham khảo.
