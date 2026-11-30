import { normalize, type Evidence } from './chat.policy.js';
// Reviewed, versioned knowledge only; never ingest arbitrary project files.
const documents = [
  {
    id: 'help-learning-v1',
    terms: 'hoc tiep tien do bai khoa video trac nghiem',
    text: 'Khóa học mở bài theo thứ tự. Xem đủ 60% thời lượng video để mở trắc nghiệm; bài không có trắc nghiệm được hoàn thành khi đủ điều kiện xem. Hoàn thành bài hiện tại để mở bài tiếp theo.',
    source: 'NextCode: quy tắc học tập v1',
  },
  {
    id: 'help-enroll-v1',
    terms: 'dang ky mien phi free pro mua thanh toan',
    text: 'Khóa Free cần đăng ký học. Khóa Pro cần hoàn tất thanh toán để được cấp quyền học. Bạn thực hiện trên trang khóa học; chatbot không đăng ký hoặc thanh toán thay bạn.',
    source: 'NextCode: đăng ký khóa học v1',
  },
  {
    id: 'help-certificate-v1',
    terms: 'chung chi hoan thanh',
    text: 'Chứng chỉ được cấp khi hoàn thành khóa học. Xem chứng chỉ trong Hồ sơ cá nhân → Chứng chỉ; dùng mã chứng chỉ để tra cứu trên trang xác thực.',
    source: 'NextCode: chứng chỉ v1',
  },
  {
    id: 'help-account-v1',
    terms: 'ho so mat khau quen dang nhap tai khoan',
    text: 'Trong Hồ sơ cá nhân, bạn có thể xem khóa học, chứng chỉ, đơn hàng và bảo mật. Nếu quên mật khẩu, sử dụng chức năng Quên mật khẩu trên trang đăng nhập.',
    source: 'NextCode: tài khoản v1',
  },
];
export function retrieveKnowledge(query: string): Evidence[] {
  const words = new Set(
    normalize(query)
      .split(/\W+/)
      .filter((w) => w.length > 2),
  );
  return documents
    .map((d) => ({
      d,
      score: d.terms.split(' ').filter((w) => words.has(w)).length,
    }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => ({ id: x.d.id, text: x.d.text, source: x.d.source }));
}
