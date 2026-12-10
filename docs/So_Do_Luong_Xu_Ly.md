# SƠ ĐỒ CÁC LUỒNG XỬ LÝ CỦA HỆ THỐNG NEXTCODE

**Hệ thống:** NextCode – Website đăng ký và học tập trực tuyến các khóa học lập trình  
**Phạm vi tài liệu:** Mô hình hóa các luồng xử lý tiêu biểu (mục **3.4.1 – 3.4.10**) bằng **Sơ đồ hoạt động UML có làn trách nhiệm (UML Activity Diagram with Swimlanes)**, đối chiếu trực tiếp với mã nguồn Backend (`NestJS` + `MongoDB/Mongoose`) và Frontend (`Vue 3` + `TypeScript`) hiện hành.

> **Lưu ý về tệp hình ảnh:** Toàn bộ 9 sơ đồ hoạt động được xuất song song dưới hai định dạng tại thư mục [`docs/diagrams/activity/`](diagrams/activity/):
> - **`.png`** (độ phân giải cao 2x): chèn trực tiếp vào văn bản Word/báo cáo hoặc xem ngay trong Markdown.
> - **`.svg`** (vector): mở bằng trình duyệt hoặc công cụ đồ họa để phóng to không vỡ nét.
> - Mã nguồn trình sinh: [`generate_activity_diagrams.py`](diagrams/activity/generate_activity_diagrams.py).

---

## Quy ước ký hiệu sử dụng (Bảng 3.27)

Sơ đồ hoạt động UML được sử dụng để thể hiện thứ tự thực hiện, điều kiện rẽ nhánh, điểm đồng bộ song song và trách nhiệm của từng bên. Nút bắt đầu là chấm tròn đen; nút kết thúc là chấm đen có vòng bao.

| Ký hiệu | Ý nghĩa | Cách sử dụng |
| :--- | :--- | :--- |
| **Chấm tròn đen** (`●`) | Nút bắt đầu | Điểm khởi đầu của một hoạt động. |
| **Chữ nhật bo góc** | Hành động | Một bước xử lý do bên tương ứng thực hiện. |
| **Hình thoi** (`◇`) | Quyết định hoặc hợp nhất | Tách nhánh theo điều kiện trong ngoặc vuông `[...]`, hoặc gom các nhánh thay thế. |
| **Mũi tên** (`→`) | Luồng điều khiển | Chỉ thứ tự chuyển sang bước tiếp theo (đường vuông góc). |
| **Thanh đen** (`▬`) | Phân nhánh hoặc đồng bộ | Thể hiện hai hành động/xác nhận thực hiện độc lập và điểm chờ đủ hai phía. |
| **Chấm đen có vòng bao** (`◉`) | Nút kết thúc hoạt động | Kết thúc lượt xử lý đang được mô tả. |
| **Làn trách nhiệm** *(Swimlane)* | Phân công xử lý | Xác định bên chịu trách nhiệm cho từng bước trong cột dọc tương ứng. |

---

## Mục lục các luồng xử lý

1. [3.4.1 Đăng ký tài khoản và xác minh email (Hình 3.9)](#341-đăng-ký-tài-khoản-và-xác-minh-email)
2. [3.4.2 Đăng nhập, làm mới phiên và kiểm soát truy cập (Hình 3.11)](#342-đăng-nhập-làm-mới-phiên-và-kiểm-soát-truy-cập)
3. [3.4.3 Tra cứu khóa học và đăng ký học miễn phí (Hình 3.13)](#343-tra-cứu-khóa-học-và-đăng-ký-học-miễn-phí)
4. [3.4.4 Biên soạn, xét duyệt và công bố khóa học (Hình 3.16 & Bảng 3.25)](#344-biên-soạn-xét-duyệt-và-công-bố-khóa-học)
5. [3.4.5 Mua khóa Pro và thanh toán có áp dụng mã (Hình 3.19)](#345-mua-khóa-pro-và-thanh-toán-có-áp-dụng-mã)
6. [3.4.6 Học tuần tự, làm trắc nghiệm và cấp chứng chỉ (Hình 3.21)](#346-học-tuần-tự-làm-trắc-nghiệm-và-cấp-chứng-chỉ)
7. [3.4.7 Hỏi đáp, đánh giá và xử lý báo cáo vi phạm (Hình 3.23)](#347-hỏi-đáp-đánh-giá-và-xử-lý-báo-cáo-vi-phạm)
8. [3.4.8 Quản lý chương trình, phát hành và giữ lượt mã giảm giá (Hình 3.24)](#348-quản-lý-chương-trình-phát-hành-và-giữ-lượt-mã-giảm-giá)
9. [3.4.9 Tra cứu bằng chatbot và kiểm chứng nguồn (Hình 3.26)](#349-tra-cứu-bằng-chatbot-và-kiểm-chứng-nguồn)
10. [3.4.10 Tải học liệu và bảng các API đại diện (Bảng 3.26)](#3410-tải-học-liệu-và-các-api-phối-hợp)

---

## 3.4.1 Đăng ký tài khoản và xác minh email

Luồng bắt đầu khi khách nhập thông tin đăng ký và kết thúc khi email được xác minh thành công hoặc yêu cầu bị từ chối. Tài khoản chưa xác minh được lưu ở trạng thái `PENDING`; mã OTP đăng ký (`OtpPurpose.REGISTER`) được kiểm tra chặt chẽ về mục đích, thời hạn, tình trạng sử dụng và giới hạn số lần nhập sai/gửi lại.

![Hình 3.9 Luồng đăng ký tài khoản và xác minh OTP](diagrams/activity/01_dang_ky_otp.png)  
*Hình 3.9 Luồng đăng ký tài khoản và xác minh OTP ([Xem bản vector SVG](diagrams/activity/01_dang_ky_otp.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/auth/auth.service.ts`):**
- Chuẩn hóa email về chữ thường (`email.toLowerCase()`), kiểm tra xác nhận mật khẩu và từ chối nếu tài khoản đã ở trạng thái `ACTIVE` (`409 Conflict`) hoặc `LOCKED` (`401 Unauthorized`).
- Băm mật khẩu bằng **Argon2**; nếu email đã tồn tại ở trạng thái `PENDING`, máy chủ cập nhật lại hồ sơ chờ thay vì tạo bản ghi trùng lặp.
- Sinh mã OTP 6 chữ số, lưu bản băm kèm `purpose = REGISTER` và thời hạn vào collection `otps`, sau đó gửi email qua `MailService` (SMTP).
- Chức năng đặt lại mật khẩu sử dụng riêng `OtpPurpose.RESET_PASSWORD`; mã đăng ký không thể dùng thay cho mã đặt lại mật khẩu.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Khách / Người dùng|
start
:Mở trang đăng ký và nhập thông tin tài khoản;
|Giao diện|
:Gửi yêu cầu đăng ký (POST /auth/register);
|Máy chủ & SMTP|
:Chuẩn hóa email, kiểm tra dữ liệu và tồn tại;
if (Được phép đăng ký?) then ([Không])
  |Giao diện|
  :Hiển thị lỗi hoặc yêu cầu đăng nhập;
  stop
else ([Có])
  |Máy chủ & SMTP|
  :Băm mật khẩu (Argon2); lưu/cập nhật PENDING;
  :Tạo OTP 6 số, lưu bản băm và gửi email qua SMTP;
  repeat
    |Khách / Người dùng|
    :Nhập mã OTP đăng ký nhận qua email;
    |Giao diện|
    :Gửi mã xác minh OTP hoặc yêu cầu gửi lại;
    |Máy chủ & SMTP|
    if (OTP hợp lệ, đúng mục đích, còn hạn và chưa dùng?) then ([Có])
      :Đánh dấu OTP đã dùng; chuyển tài khoản ACTIVE;
      |Giao diện|
      :Thông báo xác minh thành công và mở phiên;
      stop
    else ([Không])
      :Ghi nhận sai; kiểm tra giới hạn thử / gửi lại;
    endif
    |Giao diện|
  repeat while (Còn lượt thử hoặc gửi lại?) is ([Có])
  -> [Không];
  stop
endif
@enduml
```

</details>

---

## 3.4.2 Đăng nhập, làm mới phiên và kiểm soát truy cập

Luồng đăng nhập xác minh tài khoản `ACTIVE` và mật khẩu trước khi cấp phiên. Trình duyệt lưu JWT truy cập trong bộ nhớ (`Pinia`) và lưu Refresh Token dạng `_id.secret` trong cookie `HttpOnly` để tự động làm mới phiên an toàn; mọi yêu cầu nghiệp vụ đều đi qua Guard xác thực, Guard vai trò và kiểm tra quyền dữ liệu tại Service.

![Hình 3.11 Luồng đăng nhập và làm mới phiên](diagrams/activity/02_dang_nhap_phien.png)  
*Hình 3.11 Luồng đăng nhập và làm mới phiên ([Xem bản vector SVG](diagrams/activity/02_dang_nhap_phien.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/auth/auth.service.ts`, `client/src/services/http.ts`):**
- Refresh Token mới mang định dạng `${objectId}.${80-hex}` giúp máy chủ tra cứu trực tiếp theo `_id` có chỉ mục rồi đối chiếu Argon2 (đồng thời vẫn tương thích ngược với dạng 80-hex cũ).
- Khi làm mới hợp lệ, mã cũ bị đánh dấu thu hồi (`isRevoked = true`) và cấp cặp mã mới; nếu phát hiện tái sử dụng mã đã thu hồi, hệ thống thu hồi toàn bộ phiên làm mới của tài khoản.
- Interceptor Axios (`client/src/services/http.ts`) thực hiện single-flight refresh (gộp chung một yêu cầu `POST /auth/refresh` khi nhiều API đồng thời gặp `401`) và chỉ thử lại yêu cầu gốc đúng 1 lần.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Người dùng|
start
:Nhập email, mật khẩu và bấm đăng nhập;
|Máy chủ|
:Kiểm tra trạng thái ACTIVE và đối chiếu Argon2;
if (Tài khoản hợp lệ và đúng mật khẩu?) then ([Không])
  |Giao diện & Trình duyệt|
  :Hiển thị lỗi đăng nhập;
  stop
else ([Có])
  |Máy chủ|
  :Cấp JWT; tạo và lưu băm Refresh Token (_id.secret);
  |Giao diện & Trình duyệt|
  fork
    :Giữ JWT trong bộ nhớ;
  fork again
    :Lưu cookie HttpOnly;
  end fork
  :Gửi yêu cầu API nghiệp vụ kèm Bearer JWT;
  if (JWT hết hạn cần làm mới?) then ([Có])
    :Axios gộp 1 yêu cầu POST /auth/refresh;
    |Máy chủ|
    if (Refresh token hợp lệ, chưa bị thu hồi?) then ([Có])
      :Thu hồi mã cũ, cấp cặp mới; thử lại API ban đầu 1 lần;
    else ([Không])
      :Từ chối; nếu tái dùng mã: thu hồi toàn bộ phiên;
      stop
    endif
  else ([Không])
  endif
  |Máy chủ|
  :Kiểm tra Guard vai trò và quyền trên dữ liệu;
  stop
endif
@enduml
```

</details>

---

## 3.4.3 Tra cứu khóa học và đăng ký học miễn phí

Khách vãng lai và học viên đều có thể tìm kiếm, lọc và xem chi tiết các khóa học đã được phê duyệt công khai (`APPROVED`). Quyền học trực tiếp qua API `POST /courses/:courseId/enroll` chỉ áp dụng cho học viên (`STUDENT`) đối với khóa học miễn phí (`FREE`); khóa học trả phí (`PRO`) bị chặn và chuyển sang luồng đặt đơn ở mục 3.4.5.

![Hình 3.13 Luồng tra cứu và đăng ký khóa miễn phí](diagrams/activity/03_tra_cuu_dang_ky_mien_phi.png)  
*Hình 3.13 Luồng tra cứu và đăng ký khóa miễn phí ([Xem bản vector SVG](diagrams/activity/03_tra_cuu_dang_ky_mien_phi.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/courses/courses.service.ts`, `src/modules/enrollments/enrollments.service.ts`):**
- Danh mục công khai chỉ truy vấn khóa có `status = APPROVED`, hỗ trợ lọc theo từ khóa, loại khóa (`FREE`/`PRO`), danh mục, trình độ, khoảng giá, mức đánh giá và sắp xếp.
- Khi đăng ký khóa miễn phí chưa sở hữu, `EnrollmentsService.initializeEnrollment` tạo bản ghi `Enrollment` và toàn bộ bản ghi `LessonProgress` theo thứ tự chương/bài, mở khóa bài học đầu tiên (`UNLOCKED`) và giữ các bài sau ở trạng thái `LOCKED`.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Khách / Học viên|
start
:Tìm kiếm, chọn bộ lọc và sắp xếp khóa học;
|Máy chủ|
:Lọc danh sách khóa học đã công bố (APPROVED);
|Giao diện|
:Hiển thị danh sách thẻ khóa học;
|Khách / Học viên|
:Chọn khóa học để xem trang chi tiết;
|Máy chủ|
:Trả mô tả, cấu trúc chương, bài học và đánh giá;
|Giao diện|
if (Chọn đăng ký khóa miễn phí?) then ([Không])
  |Khách / Học viên|
  :Xem giới thiệu, lộ trình và đánh giá khóa học;
  stop
else ([Có])
  |Giao diện|
  if (Đã đăng nhập và vai trò STUDENT?) then ([Không])
    |Khách / Học viên|
    :Chuyển đăng nhập hoặc báo không đúng vai trò;
    stop
  else ([Có])
    |Máy chủ|
    if (Khóa FREE, APPROVED và chưa đăng ký?) then ([Không / đã có])
      :Từ chối (Pro sang đơn hàng) hoặc giữ bản đăng ký cũ;
      stop
    else ([Có])
      :Tạo Enrollment, LessonProgress; mở khóa bài đầu tiên;
      |Giao diện|
      :Mở phòng học trực tuyến tại bài đầu tiên;
      stop
    endif
  endif
endif
@enduml
```

</details>

---

## 3.4.4 Biên soạn, xét duyệt và công bố khóa học

Quản trị viên (`ADMIN`) khởi tạo khung khóa học nền (`DRAFT`), thiết lập giá và phân công giảng viên phụ trách (`INSTRUCTOR`). Giảng viên biên soạn chương, bài học, tài liệu và câu hỏi trắc nghiệm trong phạm vi khóa được giao; khóa học chỉ được công bố công khai (`APPROVED`) sau khi vượt qua hàm kiểm tra điều kiện sẵn sàng (*readiness check*) và được Quản trị viên phê duyệt.

![Hình 3.16 Luồng biên soạn và xét duyệt khóa học](diagrams/activity/04_bien_soan_xet_duyet.png)  
*Hình 3.16 Luồng biên soạn và xét duyệt khóa học ([Xem bản vector SVG](diagrams/activity/04_bien_soan_xet_duyet.svg))*

### Bảng 3.25 Chuyển trạng thái công bố khóa học

| Thao tác | Chuyển trạng thái | Người thực hiện & điều kiện |
| :--- | :---: | :--- |
| Gửi duyệt | `DRAFT` → `PENDING` | Giảng viên phụ trách hoặc Quản trị viên (đạt readiness check). |
| Thu hồi | `PENDING` → `DRAFT` | Giảng viên phụ trách hoặc Quản trị viên. |
| Phê duyệt | `PENDING` → `APPROVED` | Quản trị viên, sau khi kiểm tra lại điều kiện sẵn sàng. |
| Từ chối | `PENDING` → `DRAFT` | Quản trị viên, bắt buộc kèm lý do từ chối (`rejectReason`). |
| Ẩn khóa | `APPROVED` → `HIDDEN` | Quản trị viên. |
| Hiện lại | `HIDDEN` → `APPROVED` | Quản trị viên, sau khi kiểm tra điều kiện sẵn sàng. |
| Sửa nội dung khóa đã duyệt | `APPROVED` → `DRAFT` | Giảng viên phụ trách (đưa về bản nháp để duyệt lại nội dung mới). |

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Quản trị viên|
start
:Tạo khóa nền (DRAFT), định giá và phân công GV;
repeat
  |Giảng viên phụ trách|
  :Biên soạn chương, bài học, tài liệu và câu trắc nghiệm;
  |Máy chủ|
  :Lưu nội dung; tính lại tổng chương, bài và thời lượng;
  |Giảng viên phụ trách|
  :Gửi yêu cầu xét duyệt khóa học DRAFT;
  |Máy chủ|
  :Kiểm tra quyền, trạng thái và điều kiện sẵn sàng;
  if (Đủ điều kiện gửi duyệt?) then ([Không])
    |Giảng viên phụ trách|
    :Xem thông báo thiếu sót và chỉnh sửa bổ sung;
  else ([Có])
    |Máy chủ|
    :Chuyển trạng thái DRAFT -> PENDING;
    |Quản trị viên|
    repeat
      :Xem nội dung khóa học và quyết định xét duyệt;
    repeat while (Kết quả duyệt và kiểm tra readiness?) is ([Chưa đạt])
    if (Từ chối?) then ([Từ chối])
      |Máy chủ|
      :Lưu lý do từ chối; chuyển PENDING -> DRAFT;
    else ([Duyệt, đạt])
      |Quản trị viên|
      :Chuyển PENDING -> APPROVED và công bố công khai;
      stop
    endif
  endif
repeat while (Cần chỉnh sửa lại?)
@enduml
```

</details>

---

## 3.4.5 Mua khóa Pro và thanh toán có áp dụng mã

Toàn bộ việc tính giá, giữ lượt mã giảm giá (`CouponRedemption`), khởi tạo yêu cầu thanh toán VietQR qua cổng **payOS** và xác minh hoàn tất đều do máy chủ NextCode quyết định. Việc trình duyệt quay về trang kết quả không tự động cấp quyền học; quyền học (`Enrollment`) chỉ được tạo khi giao dịch được xác minh chữ ký/trạng thái hợp lệ và lượt mã được tiêu thụ đúng điều kiện.

![Hình 3.19 Luồng thanh toán Pro, sử dụng mã và cấp quyền học](diagrams/activity/05_thanh_toan_pro.png)  
*Hình 3.19 Luồng thanh toán Pro, sử dụng mã và cấp quyền học ([Xem bản vector SVG](diagrams/activity/05_thanh_toan_pro.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/orders/orders.service.ts`, `src/modules/orders/payos.service.ts`):**
- Xem trước giá (`POST /orders/preview`) chỉ kiểm tra mã và tính toán, **chưa giữ lượt**.
- Tạo đơn (`POST /orders`) lưu đầy đủ `originalPrice`, `discountPrice`, `discountAmount`, `finalAmount`, `couponSnapshot` và giữ lượt mã (`RESERVED`) trước khi gọi payOS tạo mã VietQR. Nếu gọi payOS thất bại, đơn được đóng và lượt mã được giải phóng (`RELEASED`).
- Bộ quét nền (`expirePendingOrders`) chạy mỗi 60 giây để đối soát các đơn quá hạn mặc định 15 phút, đóng đơn `EXPIRED` và trả lại lượt mã đang giữ.
- Nếu thanh toán hợp lệ đến sau khi lượt mã đã `RELEASED`, hệ thống lưu `PaymentTransaction` và ghi nhận `paymentReviewReason` để Quản trị viên đối soát thay vì tự động cấp quyền học.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Học viên|
start
:Chọn khóa Pro; nhập hoặc chọn mã giảm giá;
|Máy chủ NextCode|
:Xem trước giá, kiểm tra mã (chưa giữ lượt);
|Học viên|
:Xác nhận tạo đơn hàng;
|Máy chủ NextCode|
if (Khóa APPROVED, giá và giữ lượt mã đạt?) then ([Không])
  |Học viên|
  :Hiển thị lỗi từ chối (trả lượt nếu lỗi);
  stop
else ([Có])
  |Máy chủ NextCode|
  :Lưu đơn PENDING, snapshot; yêu cầu tạo thanh toán;
  |Cổng payOS|
  :Tạo liên kết thanh toán và mã VietQR;
  |Máy chủ NextCode|
  if (Tạo liên kết và QR thành công?) then ([Không])
    |Học viên|
    :Thông báo tạo QR lỗi; máy chủ đóng đơn, trả lượt;
    stop
  else ([Có])
    |Học viên|
    :Quét mã VietQR và chuyển khoản ngân hàng;
    |Cổng payOS|
    :Gửi Webhook (HMAC-SHA256) hoặc trả kết quả đồng bộ;
    |Máy chủ NextCode|
    if (Xác minh chữ ký và khớp số tiền?) then ([Hủy / hết hạn])
      |Học viên|
      :Đơn hủy / hết hạn 15 phút: đóng đơn, trả lượt RELEASED;
      stop
    else ([Có])
      |Máy chủ NextCode|
      :Lưu PaymentTransaction theo reference duy nhất;
      if (Không dùng mã hoặc consume lượt đạt?) then ([Lượt đã trả])
        |Học viên|
        :Ghi paymentReviewReason để đối soát; chưa cấp quyền;
        stop
      else ([Có])
        |Máy chủ NextCode|
        :Đánh dấu USED; đơn COMPLETED và cấp quyền Enrollment;
        stop
      endif
    endif
  endif
endif
@enduml
```

</details>

---

## 3.4.6 Học tuần tự, làm trắc nghiệm và cấp chứng chỉ

Học viên học theo thứ tự chương/bài được sắp xếp theo trường `order`. Bài học bị khóa (`LOCKED`) bị từ chối tại API; bài mở (`UNLOCKED`) chỉ hoàn tất (`COMPLETED`) và mở khóa bài tiếp theo khi thỏa điều kiện nội dung (tối thiểu **60% thời lượng video** hoặc xác nhận đọc bài đọc) và vượt qua bài trắc nghiệm (nếu bài có câu hỏi). Khi đạt 100% số bài học, hệ thống tự động cấp chứng chỉ (`Certificate`).

![Hình 3.21 Luồng hoàn thành bài, cập nhật tiến độ và cấp chứng chỉ](diagrams/activity/06_hoc_tap_chung_chi.png)  
*Hình 3.21 Luồng hoàn thành bài, cập nhật tiến độ và cấp chứng chỉ ([Xem bản vector SVG](diagrams/activity/06_hoc_tap_chung_chi.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/enrollments/enrollments.service.ts`, `src/modules/certificates/certificates.service.ts`):**
- Đáp án đúng của câu trắc nghiệm không trả về giao diện khi học viên chưa đạt bài trắc nghiệm.
- Quy tắc đạt trắc nghiệm: bài có 1 câu yêu cầu đúng **100%**; bài từ 2 câu trở lên yêu cầu đúng từ **70%** trở lên; mọi lần nộp đều lưu vào `QuizAttempt`.
- Tiến độ khóa học tính theo tỷ lệ số bài đã `COMPLETED` trên tổng số bài; khi đạt 100% và tổng số bài > 0, `Enrollment` chuyển `COMPLETED` và gọi `CertificatesService` cấp mã chứng chỉ duy nhất trên cặp `(studentId, courseId)`.
- Chế độ xem thử (*Preview Mode*) của Giảng viên và Quản trị viên tách nhánh độc lập, không tạo tiến độ học viên và không cấp chứng chỉ.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Học viên|
start
repeat
  :Mở một bài học trong danh sách chương;
  |Máy chủ|
  if (Có Enrollment và bài đã mở?) then ([Không])
    |Giao diện phòng học|
    :Thông báo bài bị khóa hoặc ngoài quyền;
    stop
  else ([Có])
    |Máy chủ|
    :Trả nội dung bài học (ẩn đáp án nếu chưa đạt);
    repeat
      |Học viên|
      :Xem video hoặc đọc nội dung / tài liệu bài;
      |Máy chủ|
    repeat while (Đạt >= 60% video hoặc đã đọc bài?) is ([Chưa])
    -> [Đạt];
    if (Bài có câu hỏi trắc nghiệm?) then ([Có])
      repeat
        |Học viên|
        :Làm và nộp đủ đáp án trắc nghiệm;
        |Máy chủ|
        :Chấm điểm tại máy chủ và lưu QuizAttempt;
        if (1 câu: đúng 100%; >= 2 câu: đúng >= 70%?) then ([Chưa đạt])
          |Giao diện phòng học|
          :Hiển thị điểm và cho phép làm lại;
        else ([Đạt])
          break
        endif
      repeat while (Làm lại?)
    else ([Không])
    endif
    |Máy chủ|
    :Đánh dấu bài COMPLETED, mở bài kế và tính % tiến độ;
  endif
  |Giao diện phòng học|
repeat while (Hoàn thành 100% và tổng bài > 0?) is ([Chưa])
-> [Có];
|Máy chủ|
:Enrollment COMPLETED; cấp Certificate (nếu chưa có);
|Giao diện phòng học|
:Xem, tải PDF ngang và tra cứu mã công khai;
stop
@enduml
```

</details>

---

## 3.4.7 Hỏi đáp, đánh giá và xử lý báo cáo vi phạm

Nội dung bình luận (`LessonComment`) hoặc đánh giá (`CourseReview`) bị báo cáo được tiếp nhận qua `Report` và định tuyến theo **mô hình kiểm duyệt 2 tuyến**:
- **Tuyến 1 (Giảng viên phụ trách):** xử lý báo cáo về học viên trong khóa mình phụ trách khi tác giả chưa đạt ngưỡng tái phạm (`violationCount < 3`), với quyền bác bỏ, ẩn nội dung & nhắc nhở, hoặc chuyển cấp (`ESCALATED`).
- **Tuyến 2 (Quản trị viên):** tiếp nhận trực tiếp các báo cáo đã chuyển cấp, báo cáo nhắm vào Giảng viên hoặc báo cáo nhắm vào tác giả đã có từ **3 lần vi phạm trở lên**, áp dụng bảng chế tài lũy tiến tự động (`1–3`: nhắc nhở; `4–6`: cấm bình luận 24 giờ; `7–10`: cấm bình luận 7 ngày & cảnh cáo; `>10` hoặc vi phạm đặc biệt nghiêm trọng: khóa tài khoản `LOCKED` và thu hồi toàn bộ Refresh Token).

![Hình 3.23 Luồng tiếp nhận báo cáo và kiểm duyệt hai tuyến](diagrams/activity/07_bao_cao_kiem_duyet.png)  
*Hình 3.23 Luồng tiếp nhận báo cáo và kiểm duyệt hai tuyến ([Xem bản vector SVG](diagrams/activity/07_bao_cao_kiem_duyet.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/questions/questions.service.ts`, `src/modules/reviews/reviews.service.ts`):**
- Các báo cáo đang hoạt động (`PENDING` / `ESCALATED`) cùng trỏ về một bình luận hoặc đánh giá được xử lý đồng bộ theo nhóm.
- Cờ `violationRecorded` trên bình luận/đánh giá ngăn chặn việc cộng dồn vi phạm nhiều lần cho cùng một nội dung.
- Sau khi có quyết định, hệ thống cập nhật đồng thời nhóm báo cáo liên quan, ghi lịch sử `violationHistory` và tạo thông báo trong ứng dụng (`Notification`).

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Người báo cáo|
start
:Gửi báo cáo bình luận hoặc đánh giá vi phạm;
|Máy chủ|
:Kiểm tra quyền; lưu Report trạng thái PENDING;
if (Thuộc tuyến GV? (khóa dạy, < 3 vi phạm)) then ([Có])
  |Giảng viên|
  :Xem báo cáo thuộc khóa được phân công;
  if (Quyết định Tuyến 1?) then ([Bác bỏ / nhắc nhở])
    |Máy chủ|
    :Bác bỏ hoặc xóa/ẩn nội dung và nhắc nhở;
  else ([Chuyển cấp])
    |Giảng viên|
    :Chuyển ESCALATED lên quản trị viên;
    |Quản trị viên|
    :Xem nội dung, lịch sử và mức độ vi phạm;
    if (Xác nhận vi phạm?) then ([Không])
      |Giảng viên|
      :Máy chủ đánh dấu DISMISSED (bác bỏ);
    else ([Có])
      |Quản trị viên|
      :Áp chế tài lũy tiến; chống cộng lặp vi phạm;
    endif
  endif
else ([Không])
  |Quản trị viên|
  :Xem nội dung, lịch sử và mức độ vi phạm;
  if (Xác nhận vi phạm?) then ([Không])
    |Giảng viên|
    :Máy chủ đánh dấu DISMISSED (bác bỏ);
  else ([Có])
    |Quản trị viên|
    :Áp chế tài lũy tiến; chống cộng lặp vi phạm;
  endif
endif
|Máy chủ|
fork
  :Cập nhật nhóm Report cùng gốc;
fork again
  :Ghi lịch sử và gửi thông báo;
end fork
stop
@enduml
```

</details>

---

## 3.4.8 Quản lý chương trình, phát hành và giữ lượt mã giảm giá

Phân hệ khuyến mãi chỉ dành riêng cho `ADMIN` tại `/dashboard/coupons`, tổ chức trên 3 collection độc lập (`CouponCampaign`, `CouponCode`, `CouponRedemption`) nhằm bảo toàn chính sách đã phát hành, truy vết lịch sử đầy đủ và chống vượt lượt khi có nhiều yêu cầu tạo đơn đồng thời trên MongoDB độc lập.

![Hình 3.24 Luồng phát hành, giữ, sử dụng và trả lượt mã](diagrams/activity/08_quan_ly_ma_giam_gia.png)  
*Hình 3.24 Luồng phát hành, giữ, sử dụng và trả lượt mã ([Xem bản vector SVG](diagrams/activity/08_quan_ly_ma_giam_gia.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/coupons/coupons.service.ts`):**
- Khi phát hành mã con đầu tiên, chương trình tự động khóa chính sách (`policyLocked = true`) để các điều kiện áp dụng không bị sửa sai lệch với mã đã cấp.
- Khi giữ lượt (`reserve`), máy chủ tìm cặp `(couponSlot, userSlot)` khả dụng và chèn `CouponRedemption` (`status = RESERVED`, `active = true`), được bảo vệ bởi hai chỉ mục duy nhất có điều kiện (*partial unique indexes*) chống vượt giới hạn mã và giới hạn mỗi học viên (`perUserLimit`).
- Khi thanh toán hoàn tất đủ điều kiện, bản ghi chuyển `USED` (tiếp tục chiếm slot); khi đơn hủy, quá hạn hoặc lỗi tạo QR, bản ghi chuyển `RELEASED` (`active = false`) để hoàn trả slot cho học viên khác trong khi vẫn giữ nguyên lịch sử.
- Xóa chương trình/mã là xóa mềm (`deletedAt`, `deletedBy`); khôi phục chương trình đưa về `PAUSED` và khôi phục mã đưa về `DISABLED`.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Quản trị viên (ADMIN)|
start
:Tạo chương trình (chính sách, thời hạn, perUserLimit);
|Máy chủ|
:Kiểm tra chính sách và lưu CouponCampaign;
|Quản trị viên (ADMIN)|
:Phát hành mã con (đơn/lô) và đặt usageLimit từng mã;
|Máy chủ|
:Khóa chính sách (policyLocked); lưu CouponCode;
|Học viên|
:Nhập hoặc chọn mã khi xem trước đơn khóa Pro;
|Máy chủ|
:Chuẩn hóa mã, kiểm tra hiệu lực, khóa áp dụng và hạn mức;
|Học viên|
:Xác nhận tạo đơn hàng;
|Máy chủ|
:Tìm couponSlot, userSlot trống; chèn CouponRedemption;
if (Giữ lượt đồng thời thành công?) then ([Không])
  |Học viên|
  :Nhận thông báo từ chối do hết lượt / vượt hạn mức;
  stop
else ([Có])
  |Máy chủ|
  :Ghi nhận RESERVED (active = true) theo đơn;
  if (Kết quả thanh toán đơn hàng?) then ([Thanh toán đạt])
    :Chuyển USED; tiếp tục chiếm slot;
  else ([Hủy / hết hạn])
    :Chuyển RELEASED; trả slot, giữ lịch sử;
  endif
  stop
endif
@enduml
```

</details>

---

## 3.4.9 Tra cứu bằng chatbot và kiểm chứng nguồn

Chatbot NextCode AI phục vụ tra cứu chỉ đọc (*read-only*) theo đúng danh tính và vai trò hiện tại qua luồng SSE (`POST /api/v1/chat/stream`), vận hành theo đồ thị LangGraph 3 bước **`scope → retrieve → verify`** kết hợp bước máy chủ đọc lại dữ liệu thực tế trước khi phát câu trả lời.

![Hình 3.26 Luồng chatbot tra cứu theo quyền và kiểm chứng bằng chứng](diagrams/activity/09_chatbot.png)  
*Hình 3.26 Luồng chatbot tra cứu theo quyền và kiểm chứng bằng chứng ([Xem bản vector SVG](diagrams/activity/09_chatbot.svg))*

**Điểm kiểm chứng theo mã nguồn (`src/modules/chat/chat.service.ts`, `chat.guard.ts`, `chat.read.service.ts`):**
- `ChatIdentityGuard` xác minh Bearer token nếu được gửi lên (token sai bị từ chối ngay, **không tự hạ xuống khách**); khách nhận cookie ngữ cảnh có chữ ký; `ChatReadService` đọc lại trạng thái `ACTIVE` và vai trò mới nhất từ cơ sở dữ liệu.
- Câu chào/giới thiệu khả năng đi nhánh trả lời cố định không qua mô hình; các truy vấn nghiệp vụ đi qua `scope` (chặn ngoài phạm vi/yêu cầu sửa dữ liệu) → `retrieve` (gọi công cụ `lookup_nextcode` có kiểm tra quyền theo vai trò/chủ sở hữu) → `verify` (chỉ chọn mã bằng chứng tồn tại trong tập truy xuất).
- Trước khi phát phản hồi SSE, máy chủ gọi lại `refreshEvidence` đọc dữ liệu thật, dùng `formatAnswer` dựng câu trả lời kèm danh sách nguồn, thời điểm kiểm tra, thẻ điều hướng hợp lệ và lưu ngữ cảnh tham chiếu (`ChatContext`) với TTL 24 giờ.
- Giới hạn vận hành: tối đa 60 giây/lượt, 10 yêu cầu/phút theo IP, 1 lượt chạy đồng thời trên mỗi chủ thể trong tiến trình, chuyển nhà cung cấp dự phòng tối đa 1 lần qua `ProviderSession`.

<details>
<summary>Mã nguồn sơ đồ hoạt động (PlantUML)</summary>

```plantuml
@startuml
|Người dùng|
start
:Gửi prompt và conversationId (POST /api/v1/chat/stream);
|Máy chủ & Guard|
:Xác minh Bearer/cookie, ACTIVE, vai trò và giới hạn tốc độ;
if (Danh tính và phiên hợp lệ?) then ([Không])
  |Người dùng|
  :Nhận lỗi từ chối yêu cầu (Bearer sai không thành khách);
  stop
else ([Có])
  |Máy chủ & Guard|
  if (Câu chào / giới thiệu xử lý trực tiếp?) then ([Có])
    |Người dùng|
    :Nhận nội dung cố định kèm nguồn hệ thống;
    stop
  else ([Không])
    |Đồ thị LangGraph & AI|
    :Bước scope: kiểm tra phạm vi NextCode và chỉ đọc;
    if (Trong phạm vi và được phép?) then ([Không])
      |Máy chủ & Guard|
      :Từ chối yêu cầu ngoài phạm vi hoặc thay đổi dữ liệu;
      stop
    else ([Có])
      |Đồ thị LangGraph & AI|
      :Bước retrieve: gọi lookup_nextcode; kiểm tra quyền trước khi đọc;
      :Bước verify: chọn mã bằng chứng từ kết quả đã truy xuất;
      |Máy chủ & Guard|
      :Đọc lại dữ liệu thực tế, đối chiếu quyền và bằng chứng;
      if (Bằng chứng còn hợp lệ?) then ([Không])
        |Đồ thị LangGraph & AI|
        :Trả kết quả thiếu nguồn phù hợp để máy chủ báo;
        stop
      else ([Có])
        |Máy chủ & Guard|
        :formatAnswer; phát SSE kèm nguồn, thẻ liên kết; lưu ngữ cảnh 24h;
        |Người dùng|
        :Hiển thị câu trả lời, nguồn và thẻ điều hướng;
        stop
      endif
    endif
  endif
endif
@enduml
```

</details>

---

## 3.4.10 Tải học liệu và các API phối hợp

### Quy tắc tải lên học liệu (`src/modules/uploads/`)

| Loại tệp | Định dạng hỗ trợ | Giới hạn dung lượng | Kiểm tra & lưu trữ |
| :--- | :--- | :---: | :--- |
| Hình ảnh (ảnh đại diện, ảnh bìa khóa học) | `JPEG`, `PNG`, `WebP` | `5 MB` | Kiểm tra MIME & dấu hiệu nội dung tệp; lưu tại thư mục `public/` và công bố qua `/public/`. |
| Video bài giảng | `MP4`, `WebM` | `1 GB` | Kiểm tra định dạng, trích xuất thời lượng; khóa `PRO` kiểm tra ràng buộc nguồn YouTube nhúng. |
| Tài liệu đính kèm bài giảng | `PDF`, `DOCX`, `TXT`, `MD` | `25 MB` | Hỗ trợ đọc nội dung văn bản DOCX để hiển thị xem trước và tải về trên phòng học. |

### Bảng 3.26 Một số API đại diện của hệ thống

| API sau tiền tố `/api/v1` | Công việc & trách nhiệm chính |
| :--- | :--- |
| `POST /auth/register`, `/auth/verify-register-otp` | Tạo tài khoản chờ (`PENDING`) và xác minh đăng ký bằng OTP. |
| `POST /auth/login`, `/auth/refresh` | Đăng nhập cấp JWT/cookie `HttpOnly` và làm mới phiên có xoay vòng token. |
| `GET /courses`, `/courses/:id` | Tra cứu danh sách và chi tiết khóa học đã công bố (`APPROVED`). |
| `POST /courses/:courseId/enroll` | Đăng ký học miễn phí (`FREE`) cho học viên và mở bài đầu tiên. |
| `POST /orders`, `/orders/preview` | Xem trước giá/mã giảm giá hoặc tạo đơn `PRO` kèm giữ lượt mã và mã VietQR. |
| `POST /payments/payos/webhook` | Tiếp nhận thông báo thanh toán từ payOS, xác minh chữ ký `HMAC-SHA256`. |
| `GET /enrollments/courses/:courseId/learning` | Lấy cấu trúc chương/bài phòng học theo quyền truy cập hoặc chế độ xem thử. |
| `PATCH /enrollments/courses/:courseId/lessons/:lessonId/progress` | Ghi nhận vị trí xem, thời gian tích lũy (60%) và trạng thái hoàn thành bài. |
| `POST /enrollments/courses/:courseId/lessons/:lessonId/quiz-submit` | Nộp và chấm trắc nghiệm cuối bài tại máy chủ, lưu `QuizAttempt`. |
| `GET /manage/courses` | Xem danh sách khóa học theo phạm vi phân công (Giảng viên) hoặc toàn hệ thống (Admin). |
| `GET /manage/orders` | Xem, đối soát và xác nhận thủ công đơn hàng theo quyền quản trị. |
| `PATCH /manage/reports/:reportId/resolve` | Xử lý báo cáo vi phạm theo tuyến 1 (Giảng viên) hoặc tuyến 2 (Admin). |
| `GET`, `POST /manage/coupons` | Liệt kê hoặc tạo chương trình giảm giá (chỉ `ADMIN`). |
| `POST /manage/coupons/:id/codes` | Phát hành mã con đơn lẻ/hàng loạt cho chương trình giảm giá. |
| `POST /chat/stream` | Tra cứu chatbot AI theo danh tính/vai trò và phát luồng phản hồi `text/event-stream` (SSE). |
