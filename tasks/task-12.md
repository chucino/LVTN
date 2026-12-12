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
