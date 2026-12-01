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

export function basicKnowledge(
  kind: 'greeting' | 'about' | 'thanks' | 'goodbye',
): Evidence[] {
  if (kind === 'thanks' || kind === 'goodbye')
    return [
      {
        id: 'nextcode-' + kind + '-v1',
        text:
          kind === 'thanks'
            ? 'Không có gì! Khi cần tìm khóa học hoặc hướng dẫn sử dụng NextCode, bạn cứ hỏi mình nhé.'
            : 'Tạm biệt bạn! Bạn có thể quay lại đây khi cần tìm khóa học hoặc cần hỗ trợ trên NextCode.',
        source: 'Hướng dẫn giao tiếp NextCode v1',
      },
    ];
  return [
    {
      id: kind === 'greeting' ? 'nextcode-greeting-v1' : 'nextcode-about-v1',
      source: 'Giới thiệu và hướng dẫn NextCode v1',
      text:
        kind === 'greeting'
          ? 'Xin chào! Mình là trợ lý NextCode. Mình có thể gợi ý khóa học, giới thiệu nội dung và giảng viên, hướng dẫn cách học. Khi đăng nhập, mình còn hỗ trợ tra cứu dữ liệu trong phạm vi tài khoản của bạn.'
          : 'NextCode là nền tảng học lập trình trực tuyến với khóa Free và Pro. Bạn có thể xem thông tin khóa học, học theo chương và bài, làm trắc nghiệm, theo dõi tiến độ và nhận chứng chỉ khi đủ điều kiện hoàn thành. Khách được tìm hiểu khóa học và giảng viên công khai; học viên, giảng viên và quản trị viên có các chức năng riêng theo quyền. Chatbot chỉ tra cứu và hướng dẫn, không tự đăng ký học, thanh toán hay thay đổi dữ liệu.',
    },
  ];
}
export function basicIntent(
  prompt: string,
): 'greeting' | 'about' | 'capabilities' | 'thanks' | 'goodbye' | undefined {
  const text = normalize(prompt)
    .replace(/[!?.…,]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (/^(cam on( ban)?|thanks|thank you|ok cam on)$/.test(text))
    return 'thanks';
  if (/^(tam biet|bye|hen gap lai)$/.test(text)) return 'goodbye';
  if (
    /^(ban (co the )?(lam (duoc )?gi|ho tro (duoc )?gi)|toi co quyen hoi gi)$/.test(
      text,
    )
  )
    return 'capabilities';
  if (
    /^(xin chao|chao|chao ban|hello|hi|hey)( nextcode| ban| chatbot| ai)?$/.test(
      text,
    )
  )
    return 'greeting';
  if (
    /^(gioi thieu( ve)?( web| website| he thong| nen tang)?( nextcode| nay)?|nextcode la gi|web nay la gi|toi muon tim hieu ve web nay( gioi thieu them giup toi)?)$/.test(
      text,
    )
  )
    return 'about';
  return undefined;
}

export function roleKnowledge(role: string): Evidence[] {
  const extra: Record<string, string> = {
    GUEST:
      'Bạn đang dùng chế độ khách. Bạn có thể xem danh mục, gợi ý, chi tiết khóa học và giảng viên công khai. Hãy đăng nhập để tra cứu khóa đã đăng ký, tiến độ, đơn hàng và chứng chỉ.',
    STUDENT:
      'Bạn có thể tra cứu khóa đã đăng ký, bài học được mở, tiến độ, đơn hàng và chứng chỉ của mình.',
    INSTRUCTOR:
      'Bạn có thể tra cứu khóa mình dạy/phụ trách (kể cả nháp), số học viên và số đã hoàn thành trong các khóa phụ trách, tổng hợp báo cáo trong phạm vi được giao.',
    ADMIN:
      'Bạn có thể tra cứu danh sách khóa quản lý, khóa chờ duyệt, thống kê tài khoản/khóa học, tổng hợp báo cáo và đơn hàng/doanh thu đã lưu.',
    ACCOUNTANT: 'Bạn có thể xem tổng hợp đơn hàng và doanh thu đã hoàn tất.',
  };
  return [
    {
      id: 'nextcode-capabilities-' + role,
      text:
        'Mọi tài khoản đều có thể hỏi thông tin công khai về NextCode, khóa học và giảng viên. ' +
        (extra[role] ?? extra.GUEST) +
        ' Chatbot chỉ đọc dữ liệu và cung cấp liên kết, không thực hiện thao tác thay đổi.',
      source: 'Phạm vi chatbot NextCode theo vai trò v1',
    },
  ];
}
