# Mã giảm giá trong NextCode

## Phạm vi

Chương trình cha chứa chính sách giảm giá. Mỗi mã con có giới hạn lượt riêng, không có giới hạn tổng của chương trình. Giới hạn mỗi học viên áp dụng trên toàn chương trình, bao gồm các mã con khác nhau.

Admin quản lý tại `/dashboard/coupons`: tạo/sửa chương trình chưa phát hành mã, kích hoạt/tạm dừng/kết thúc, tạo mã dùng chung, mã riêng hoặc mã gán cho học viên, sinh hàng loạt và tải CSV, bật/tắt mã, xem số lượt và lịch sử.

Khi gán riêng, ô **Học viên nhận mã** kết hợp tìm kiếm và lựa chọn: gõ tên/email để nhận gợi ý sau 250ms, bấm biểu tượng tìm kiếm hoặc Enter để tìm ngay, bấm mũi tên để duyệt toàn bộ học viên. Danh sách tải 20 học viên mỗi trang, có nút **Tải thêm**; mỗi kết quả hiển thị tên và email để phân biệt trùng tên. Có thể dùng phím lên/xuống và Enter để chọn, Escape hoặc bấm ra ngoài để đóng. Gõ chữ chưa đồng nghĩa đã chọn học viên; phải chọn một kết quả để lưu đúng ID. Phản hồi tìm kiếm cũ không được ghi đè kết quả mới.

## Xóa và khôi phục

Hệ thống hỗ trợ **xóa mềm** chương trình và từng mã con. Nút **Xóa** mở hộp xác nhận nêu rõ đối tượng và tác động; chỉ cập nhật `deletedAt`, `deletedBy`, không xóa document khỏi DB. Chương trình/mã bị xóa không nhận lượt áp dụng mới. Xóa chương trình cũng chặn tạo/sinh mã mới và chặn sử dụng mọi mã con thuộc chương trình.

- **Tắt mã/Tạm dừng**: ngừng sử dụng mới, vẫn hiện trong danh sách thông thường.
- **Xóa**: đưa ra khỏi danh sách thông thường. Chọn nút **Đã xóa** trong thanh lọc ở danh sách chương trình hoặc danh sách mã con để xem và khôi phục; chọn **Tất cả** để quay lại danh sách thông thường (các mục chưa xóa, bao gồm mọi trạng thái). Hai nút hiển thị số lượng từ API, nút đang chọn có nền màu như trang quản lý đơn hàng. Số lượng chương trình theo từ khóa tìm kiếm hiện tại; số lượng mã con theo chương trình đang xem, không chỉ số dòng trên trang. Chuyển bộ lọc đưa phân trang về trang đầu.
- Đơn đã giữ lượt trước khi xóa vẫn tiếp tục theo snapshot đã lưu, có thể thanh toán/hủy/hết hạn bình thường. Lượt đã dùng, lịch sử áp dụng và liên kết đơn hàng không bị xóa, không đặt lại số lượt.
- Khôi phục chương trình đưa về **Tạm dừng**; admin kiểm tra thời hạn rồi kích hoạt. Các mã con bị xóa riêng vẫn giữ trạng thái đã xóa, không tự khôi phục theo cha.
- Khôi phục mã đưa về **Đã tắt**, cần bật lại trước khi dùng. Nếu chương trình cha đã xóa, phải khôi phục cha trước.
- Chuỗi mã vẫn duy nhất kể cả khi đã xóa, không dùng lại cho mã khác để tránh nhầm lịch sử. Khôi phục không gia hạn thời gian hiệu lực.

Không cần migration xóa hoặc cập nhật hàng loạt: document cũ chưa có `deletedAt` vẫn xuất hiện trong danh sách đang dùng. Hai trường mới là tùy chọn và mặc định `null`.

## Sơ đồ lớp dữ liệu

```mermaid
classDiagram
  class CouponCampaign {
    ObjectId _id
    String name
    String description
    DiscountType discountType
    Number discountValue
    Number maxDiscountAmount
    Number minOrderAmount
    ObjectId[] applicableCourseIds
    Boolean allowOnSaleCourses
    Date startsAt
    Date endsAt
    Number perUserLimit
    CampaignStatus status
    Date deletedAt
    ObjectId deletedBy
    Boolean policyLocked
    ObjectId createdBy
    ObjectId updatedBy
    Date createdAt
    Date updatedAt
  }
  class CouponCode {
    ObjectId _id
    ObjectId campaignId
    String code
    Number usageLimit
    ObjectId assignedUserId
    Boolean isPublic
    Date startsAt
    Date endsAt
    CouponCodeStatus status
    Date deletedAt
    ObjectId deletedBy
    ObjectId createdBy
    ObjectId updatedBy
    Date createdAt
    Date updatedAt
  }
  class CouponRedemption {
    ObjectId _id
    ObjectId campaignId
    ObjectId couponId
    ObjectId userId
    ObjectId orderId
    Number discountAmount
    RedemptionStatus status
    Boolean active
    Number couponSlot
    Number userSlot
    Date reservedAt
    Date reservationExpiresAt
    Date usedAt
    Date releasedAt
    String releaseReason
    Date createdAt
    Date updatedAt
  }
  class Order {
    ObjectId campaignId
    ObjectId couponId
    String couponCode
    Object couponSnapshot
    Number discountAmount
    Number finalAmount
    String paymentReviewReason
  }
  class User
  class Course
  CouponCampaign "1" --> "0..*" CouponCode : chứa
  CouponCampaign "1" --> "0..*" CouponRedemption : lịch sử
  CouponCode "1" --> "0..*" CouponRedemption : được áp dụng
  User "1" --> "0..*" CouponCampaign : tạo / cập nhật (ADMIN)
  User "0..1" <-- "0..*" CouponCode : gán riêng
  User "1" --> "0..*" CouponRedemption : sử dụng
  Course "0..*" <-- "0..*" CouponCampaign : phạm vi áp dụng
  Order "1" --> "0..1" CouponRedemption : giữ / dùng lượt
  CouponCampaign "0..1" <-- "0..*" Order : chương trình đã dùng
  CouponCode "0..1" <-- "0..*" Order : mã đã dùng
```

Ba collection mới: `coupon_campaigns`, `coupon_codes`, `coupon_redemptions`. Các thuộc tính khác của `Order`, `User`, `Course` được lược bỏ trong sơ đồ trên.

- `maxDiscountAmount = null`: không có trần giảm riêng; số tiền cuối vẫn ít nhất 2.000đ theo quy tắc hiện tại của ứng dụng.
- `applicableCourseIds = []`: áp dụng cho mọi khóa Pro đủ điều kiện.
- `assignedUserId = null`: không gán riêng cho tài khoản nào. Mã không công khai vẫn có thể được người có mã nhập vào; muốn giới hạn người nhận phải gán học viên.
- `startsAt`, `endsAt` của mã con là `null`: kế thừa từ chương trình. Nếu có thời hạn riêng, phải nằm trong thời hạn chương trình.
- `couponSnapshot`: dữ liệu nhúng gồm `campaignName`, `code`, `discountType`, `discountValue`, `maxDiscountAmount`, `minOrderAmount`.
- `createdBy`, `updatedBy`: tham chiếu `User` có vai trò admin; không thêm lớp admin riêng.

## Trạng thái và số lượng

- Chương trình: `DRAFT`, `ACTIVE`, `PAUSED`, `ENDED`. Ngày bắt đầu/kết thúc vẫn được kiểm tra độc lập với trạng thái.
- Mã con: `ACTIVE`, `DISABLED`.
- Lượt áp dụng: `RESERVED`, `USED`, `RELEASED`.

`Còn khả dụng = usageLimit - số USED - số RESERVED`.

`active = true` chỉ cho lượt giữ và đã dùng. Không tự bỏ lượt giữ chỉ vì thời gian đã qua; tiến trình xử lý đơn phải đồng bộ trạng thái thanh toán rồi đóng đơn/trả lượt. Tiến trình chạy mỗi phút, tối đa 100 đơn mỗi đợt, đồng thời phục hồi lượt giữ quá hạn của đơn đã đóng nếu tiến trình trước đó bị ngắt.

MongoDB độc lập không hỗ trợ transaction nhiều document. Để tránh vượt số lượng, một lần chèn `CouponRedemption` đồng thời giữ:

1. Một vị trí `couponSlot` từ `0` đến `usageLimit - 1`.
2. Một vị trí `userSlot` từ `0` đến `perUserLimit - 1` của cặp chương trình/học viên.

Hai chỉ mục duy nhất có điều kiện `active = true`:

```text
(couponId, couponSlot)
(campaignId, userId, userSlot)
```

`orderId` có chỉ mục duy nhất riêng. Do đó một lần chèn được chấp nhận đồng thời đáp ứng cả hai giới hạn và không giữ thêm lượt cho cùng đơn. Chỉ mục được tạo trước khi nhận yêu cầu. Khi trả lượt, bản ghi chuyển sang `active = false`; lịch sử vẫn được giữ và vị trí có thể được sử dụng lại.

Chính sách chương trình được khóa nguyên tử trước khi phát hành mã đầu tiên. Sau đó chỉ đổi trạng thái, không thay đổi mức giảm/thời hạn/phạm vi/giới hạn mỗi học viên. Mã con cũng không sửa số lượng sau khi phát hành. Điều này bảo toàn giới hạn vị trí đã cấp và lịch sử giao dịch. Cần chính sách khác thì tạo chương trình/mã mới.

## Luồng thanh toán

1. Xem trước: server đọc giá khóa học và chính sách từ DB, kiểm tra điều kiện, không giữ lượt.
2. Tạo đơn: lưu đơn và chính sách, giữ lượt, sau đó mới gọi payOS để tạo QR.
3. Tạo QR lỗi: yêu cầu hủy link có thể đã được tạo, đóng đơn và trả lượt.
4. Tái sử dụng cùng đơn chờ: trả lại đơn/QR cũ; không giữ thêm lượt, không tính lại giá đã chốt.
5. Đổi mã: đồng bộ đơn cũ, đóng/hủy link cũ và trả lượt trước khi tạo đơn mới.
6. Thanh toán thành công: chuyển lượt sang `USED` bằng cập nhật có điều kiện; webhook lặp không sử dụng thêm lượt.
7. Hủy/hết hạn: đóng đơn có điều kiện `PENDING`, trả lượt nếu vẫn `RESERVED`.
8. Thanh toán đến sau khi lượt đã được trả: ghi nhận giao dịch và `paymentReviewReason`, không tự cấp quyền học hay chiếm thêm lượt. Admin/kế toán cần đối soát và xử lý khoản tiền bên ngoài luồng cấp quyền tự động. Chưa có chức năng hoàn tiền tự động.

Tạm dừng chương trình/tắt mã chặn đơn mới; đơn đã giữ lượt tiếp tục thanh toán theo chính sách đã lưu. Giới hạn không giới hạn theo địa chỉ email hoặc số thiết bị, mà theo tài khoản `User`.

Đơn lịch sử không có `couponId` tiếp tục sử dụng số tiền đã lưu. Không tạo lịch sử giữ lượt giả cho các đơn cũ. `TEST2K` là cơ chế kiểm thử riêng, chỉ dùng khi mô phỏng được bật ngoài production, không xuất hiện trong danh sách mã thương mại và admin không thể tạo mã trùng tên này.

## Dữ liệu khởi tạo

```powershell
npm run seed:coupons
```

Tạo ba chương trình **bản nháp**, mỗi chương trình có một mã tương ứng `NEXTCODE10`, `SINHVIEN20`, `PRO50K`. Mỗi mã 100 lượt, mỗi học viên một lượt trong chương trình, thời hạn 30 ngày từ khi tạo. Chạy lại không ghi đè mã đã có. Admin kiểm tra chính sách và kích hoạt tại màn hình quản lý. Tên `SINHVIEN20` không đồng nghĩa hệ thống đã xác minh giấy tờ sinh viên; muốn cấp riêng cần tạo/gán mã cho học viên đủ điều kiện.

## API quản trị

Tất cả endpoint sau yêu cầu tài khoản `ADMIN`, có tiền tố `/api/v1`:

| Method | Endpoint | Chức năng |
| --- | --- | --- |
| GET / POST | `/manage/coupons` | Danh sách / tạo chương trình |
| GET / PATCH | `/manage/coupons/:id` | Chi tiết / sửa trước khi phát hành mã |
| PATCH | `/manage/coupons/:id/status` | Đổi trạng thái chương trình |
| GET / POST | `/manage/coupons/:id/codes` | Danh sách / tạo mã |
| POST | `/manage/coupons/:id/codes/generate` | Sinh 1–100 mã riêng mỗi đợt |
| PATCH | `/manage/coupons/codes/:id/status` | Bật/tắt mã |
| GET | `/manage/coupons/:id/history` | Lịch sử, phân trang |
| DELETE | `/manage/coupons/:id` | Xóa mềm chương trình, giữ mã con và lịch sử |
| POST | `/manage/coupons/:id/restore` | Khôi phục chương trình ở trạng thái tạm dừng |
| DELETE | `/manage/coupons/codes/:id` | Xóa mềm mã con |
| POST | `/manage/coupons/codes/:id/restore` | Khôi phục mã ở trạng thái đã tắt |

Danh sách chương trình và danh sách mã hỗ trợ `view=active` (mặc định: chưa xóa) hoặc `view=deleted`. Chi tiết và lịch sử vẫn truy cập được bởi admin khi chương trình đã xóa.

Checkout tiếp tục dùng `POST /orders/preview` và `POST /orders`. Danh sách gợi ý chỉ gồm mã công khai hoặc mã gán cho chính học viên, còn hạn, còn lượt và đủ điều kiện. Số lượt trên giao diện là ảnh chụp tại thời điểm tải; tạo đơn luôn kiểm tra và giữ lượt lại.

## Kiểm tra

```powershell
npm test
$env:COUPON_DB_TESTS='1'
npx vitest run src/modules/coupons/coupons.integration.spec.ts
npm run qa:coupons
```

Integration test tạo database có tên bắt đầu bằng `nextcode_coupon_test_`, kiểm tra tranh chấp lượt cuối, giới hạn xuyên mã con, giá và snapshot, QR lỗi, hủy/hết hạn, đổi mã, webhook lặp, thanh toán muộn, tạm dừng và điều kiện sử dụng. Database test được dọn riêng sau khi chạy; không xóa dữ liệu ứng dụng.

QA trình duyệt dùng ứng dụng thật và database riêng, payOS được thay bằng bộ giả lập trong tiến trình QA. Kết quả và ảnh 1440/768/390px được lưu tại `.taste-skill/coupons-qa`, gồm ảnh `recipient-*` cho combobox. QA kiểm tra duyệt 26 học viên qua phân trang, phản hồi tìm kiếm cũ trả chậm, chọn bằng bàn phím, lưu đúng tài khoản nhận mã, xác nhận/hủy xóa và khôi phục chương trình/mã. Hướng giao diện: Accent ladder, seed `1117236356`, giữ màu/chữ và khung quản trị NextCode hiện có. Dữ liệu test không được đưa vào database ứng dụng. Bóng của popup chọn học viên chỉ dùng cho menu nổi; ô nhập giữ một viền focus chung với nhóm nút.

Chạy `node scripts/qa-coupons.mjs --inspect` sau khi build để kiểm tra thêm bằng trình đo giao diện. Các ngoại lệ được giữ có chủ đích: `button-fx` cho nút chatbot đang có của ứng dụng, `ui-wrapper` cho quy ước `data-ui` của khung quản trị hiện tại, `hero-void` cho khoảng trống của danh sách ít chương trình, `sidebar-phone` vì bộ đo đếm cả sidebar đã dịch ra ngoài khung nhìn (ảnh điện thoại xác nhận menu đã thu gọn). Không thêm số liệu giả để lấp màn hình. Dấu gạch ngang ở dữ liệu thiếu là ký hiệu giá trị trống, không phải dấu câu trong nội dung.
