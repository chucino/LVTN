import { normalize, type ChatCard, type Evidence } from './chat.policy.js';

export interface FeatureGuide {
  id: string;
  topic: string;
  allowedRoles: string[]; // 'ALL' hoặc danh sách role cụ thể
  terms: string[];
  title: string;
  steps: string;
  card?: ChatCard;
  deniedHint?: string;
}

// Kho hướng dẫn chức năng thực tế của NextCode — đối chiếu trực tiếp từ router và giao diện hiện tại.
export const FEATURE_GUIDES: FeatureGuide[] = [
  {
    id: 'guide-register-account',
    topic: 'register',
    allowedRoles: ['GUEST'],
    terms: ['dang ky', 'tao tai khoan', 'mo tai khoan', 'register', 'otp'],
    title: 'Đăng ký tài khoản mới',
    steps:
      '1. Nhấn nút "Đăng ký học" ở góc trên bên phải màn hình (hoặc mở trang Đăng ký).\n2. Nhập họ tên, email và mật khẩu mong muốn rồi gửi đăng ký.\n3. Kiểm tra hộp thư email để lấy mã xác nhận OTP và nhập mã để kích hoạt tài khoản.',
    card: {
      title: 'Đăng ký tài khoản',
      subtitle: 'Tạo tài khoản học viên mới',
      path: '/register',
      actionLabel: 'Mở trang đăng ký',
    },
  },
  {
    id: 'guide-admin-create-user',
    topic: 'admin_users',
    allowedRoles: ['ADMIN'],
    terms: [
      'tao tai khoan',
      'them tai khoan',
      'them nguoi dung',
      'quan ly nguoi dung',
      'khoa tai khoan',
      'phan quyen',
      'doi vai tro',
    ],
    title: 'Quản lý và tạo tài khoản người dùng',
    steps:
      '1. Vào trang quản trị và chọn mục "Quản lý người dùng" trên thanh điều hướng bên trái.\n2. Nhấn nút "Tạo tài khoản mới".\n3. Nhập họ tên, email, mật khẩu khởi tạo và chọn vai trò phù hợp (Học viên, Giảng viên, Kế toán hoặc Quản trị viên).\n4. Nhấn "Tạo tài khoản" để hoàn tất — tài khoản do Quản trị viên tạo sẽ được kích hoạt ngay.\n5. Tại danh sách người dùng, bạn cũng có thể đổi vai trò hoặc khóa/mở khóa tài khoản khi cần.',
    card: {
      title: 'Quản lý người dùng',
      subtitle: 'Tạo tài khoản, phân quyền, khóa/mở khóa',
      path: '/dashboard/users',
      actionLabel: 'Mở Quản lý người dùng',
    },
    deniedHint:
      'Chức năng tạo hoặc quản lý tài khoản người dùng khác chỉ dành cho Quản trị viên.',
  },
  {
    id: 'guide-account-security',
    topic: 'account_security',
    allowedRoles: ['ALL'],
    terms: [
      'ho so',
      'doi mat khau',
      'quen mat khau',
      'mat khau',
      'dang nhap',
      'cap nhat thong tin',
      'anh dai dien',
    ],
    title: 'Hồ sơ cá nhân và bảo mật tài khoản',
    steps:
      'Khi đã đăng nhập, bạn mở menu tài khoản ở góc trên bên phải và chọn "Hồ sơ cá nhân" để cập nhật thông tin, ảnh đại diện, hoặc chuyển sang mục "Đổi mật khẩu & Bảo mật" để đổi mật khẩu (các phiên đăng nhập cũ sẽ tự động đăng xuất sau khi đổi). Nếu quên mật khẩu khi chưa đăng nhập, hãy nhấn "Quên mật khẩu" trên màn hình Đăng nhập để nhận mã xác nhận qua email và đặt lại mật khẩu.',
    card: {
      title: 'Hồ sơ cá nhân',
      subtitle: 'Thông tin cá nhân & bảo mật',
      path: '/profile',
      actionLabel: 'Mở hồ sơ cá nhân',
    },
  },
  {
    id: 'guide-enroll-purchase',
    topic: 'enroll_purchase',
    allowedRoles: ['GUEST', 'STUDENT'],
    terms: [
      'dang ky khoa',
      'mua khoa',
      'thanh toan',
      'vietqr',
      'payos',
      'ma giam gia',
      'ap dung ma',
      'free',
      'pro',
    ],
    title: 'Đăng ký khóa miễn phí và mua khóa Pro',
    steps:
      '1. Chọn mục "Giáo trình & Khóa học" trên thanh điều hướng và mở khóa học bạn quan tâm.\n2. Với khóa miễn phí: nhấn "Đăng ký học ngay" để vào học lập tức.\n3. Với khóa Pro: nhấn "Đăng ký khóa học Pro" để chuyển sang trang thanh toán, chọn hoặc nhập mã giảm giá (nếu có) rồi quét mã QR thanh toán. Quyền học sẽ được mở ngay khi hệ thống xác nhận thanh toán thành công.',
    card: {
      title: 'Giáo trình & Khóa học',
      subtitle: 'Khám phá khóa miễn phí và khóa Pro',
      path: '/courses',
      actionLabel: 'Xem khóa học',
    },
  },
  {
    id: 'guide-learning-rules',
    topic: 'learning_rules',
    allowedRoles: ['ALL'],
    terms: [
      'cach hoc',
      'hoc tiep',
      'tien do',
      'mo khoa bai',
      'video',
      'trac nghiem',
      'quiz',
      'hoi dap',
      'danh gia',
    ],
    title: 'Quy tắc học tuần tự, làm trắc nghiệm và hoàn thành bài',
    steps:
      'Các bài học được mở lần lượt theo thứ tự. Với bài có video, bạn cần xem đạt tối thiểu 60% thời lượng để hoàn thành phần nội dung và mở bài trắc nghiệm (nếu có); với bài đọc không có video, bạn nhấn nút xác nhận đã đọc. Bài trắc nghiệm có 1 câu yêu cầu trả lời đúng hoàn toàn, từ 2 câu trở lên yêu cầu đúng tối thiểu 70%. Khi hoàn thành bài hiện tại, bài tiếp theo sẽ tự động mở. Bạn có thể theo dõi tất cả khóa đã đăng ký trong "Hồ sơ cá nhân" → "Khóa học của tôi".',
    card: {
      title: 'Khóa học của tôi',
      subtitle: 'Theo dõi tiến độ học tập',
      path: '/profile?tab=courses',
      actionLabel: 'Mở khóa học của tôi',
    },
  },
  {
    id: 'guide-certificate',
    topic: 'certificate',
    allowedRoles: ['ALL'],
    terms: [
      'chung chi',
      'tai pdf',
      'xac thuc chung chi',
      'tra cuu chung chi',
      'hoan thanh khoa',
    ],
    title: 'Nhận, tải PDF và tra cứu chứng chỉ',
    steps:
      'Chứng chỉ được cấp tự động khi bạn hoàn thành toàn bộ bài học của khóa. Để xem và tải bản PDF, bạn vào "Hồ sơ cá nhân" → mục "Chứng chỉ của tôi". Ngoài ra, bất kỳ ai cũng có thể kiểm tra tính hợp lệ của mã chứng chỉ mà không cần đăng nhập tại mục "Tra cứu chứng chỉ" trên thanh điều hướng.',
    card: {
      title: 'Tra cứu chứng chỉ',
      subtitle: 'Xác thực mã chứng chỉ công khai',
      path: '/certificates/verify',
      actionLabel: 'Mở tra cứu chứng chỉ',
    },
  },
  {
    id: 'guide-admin-courses',
    topic: 'admin_courses',
    allowedRoles: ['ADMIN'],
    terms: [
      'tao khoa hoc',
      'duyet khoa hoc',
      'xet duyet',
      'an khoa hoc',
      'hien khoa hoc',
      'xoa khoa hoc',
      'phan cong giang vien',
      'sua khoa hoc',
    ],
    title: 'Tạo, phân công, xét duyệt và ẩn/hiện khóa học',
    steps:
      '1. Truy cập trang quản trị và chọn mục "Tất cả khóa học" trên thanh điều hướng bên trái.\n2. Nhấn nút "Tạo khóa học" để khởi tạo khóa học mới.\n3. Nhập thông tin khóa học, chọn loại khóa miễn phí hoặc khóa Pro (kèm học phí nếu là khóa Pro) và phân công giảng viên phụ trách rồi lưu lại.\n4. Sau khi tạo, bạn có thể mở chi tiết khóa học và chọn tab "Trạng thái và duyệt" để phê duyệt, từ chối (kèm lý do), ẩn hoặc hiện lại khóa học.',
    card: {
      title: 'Quản lý khóa học',
      subtitle: 'Tạo, phân công và xét duyệt khóa học',
      path: '/dashboard/courses',
      actionLabel: 'Mở Tất cả khóa học',
    },
    deniedHint:
      'Chức năng tạo khóa học mới, phân công giảng viên và phê duyệt hoặc ẩn/hiện khóa học chỉ dành cho Quản trị viên.',
  },
  {
    id: 'guide-instructor-courses',
    topic: 'instructor_courses',
    allowedRoles: ['INSTRUCTOR', 'ADMIN'],
    terms: [
      'bien soan',
      'them chuong',
      'them bai',
      'them cau hoi',
      'gui duyet',
      'thu hoi',
      'theo doi hoc vien',
      'xem hoc vien',
      'tai tai lieu',
      'tai video',
    ],
    title: 'Biên soạn nội dung khóa học và theo dõi học viên',
    steps:
      '1. Truy cập khu vực quản lý và chọn mục "Khóa học được phân công".\n2. Mở khóa học cần chỉnh sửa và chuyển sang tab "Nội dung" để thêm, sửa, xóa hoặc sắp xếp lại chương, bài giảng (video, tài liệu) và câu hỏi trắc nghiệm.\n3. Khi nội dung đã đầy đủ, chuyển sang tab "Trạng thái và duyệt" và nhấn "Gửi duyệt".\n4. Để theo dõi danh sách và tiến độ học viên, bạn nhấn vào mục học viên ngay trên dòng khóa học tương ứng.',
    card: {
      title: 'Khóa học được phân công',
      subtitle: 'Biên soạn nội dung & theo dõi học viên',
      path: '/dashboard/courses',
      actionLabel: 'Mở quản lý khóa học',
    },
    deniedHint:
      'Chức năng biên soạn nội dung khóa học và theo dõi học viên chỉ dành cho Giảng viên phụ trách hoặc Quản trị viên.',
  },
  {
    id: 'guide-manage-orders',
    topic: 'manage_orders',
    allowedRoles: ['ADMIN', 'ACCOUNTANT'],
    terms: [
      'quan ly don hang',
      'xac nhan thanh toan',
      'doi soat',
      'doanh thu',
      'giao dich',
    ],
    title: 'Quản lý đơn hàng, đối soát và doanh thu',
    steps:
      '1. Truy cập khu vực quản lý và chọn mục "Đơn hàng & Thanh toán" trên thanh điều hướng bên trái.\n2. Tại đây bạn có thể xem thống kê tổng quan đơn hàng, doanh thu đã hoàn tất, lọc theo trạng thái hoặc tìm theo mã đơn, học viên và khóa học.\n3. Khi cần, bạn có thể mở chi tiết đơn hàng để đối soát hoặc xác nhận thanh toán thủ công theo đúng quyền hạn.',
    card: {
      title: 'Đơn hàng & Thanh toán',
      subtitle: 'Theo dõi đơn hàng, doanh thu và đối soát',
      path: '/dashboard/orders',
      actionLabel: 'Mở Đơn hàng & Thanh toán',
    },
    deniedHint:
      'Chức năng quản lý đơn hàng và xem doanh thu toàn hệ thống chỉ dành cho Quản trị viên hoặc Kế toán.',
  },
  {
    id: 'guide-manage-coupons',
    topic: 'manage_coupons',
    allowedRoles: ['ADMIN'],
    terms: [
      'tao ma giam gia',
      'phat hanh ma',
      'chuong trinh khuyen mai',
      'quan ly ma giam gia',
      'coupon',
    ],
    title: 'Tạo chương trình và phát hành mã giảm giá',
    steps:
      '1. Vào trang quản trị và chọn mục "Mã giảm giá" trên thanh điều hướng bên trái.\n2. Nhấn tạo chương trình mới để thiết lập hình thức giảm (theo phần trăm hoặc số tiền cố định), thời gian áp dụng, khóa Pro áp dụng và giới hạn mỗi học viên.\n3. Mở chi tiết chương trình vừa tạo để phát hành mã đơn lẻ hoặc theo lô, tạm dừng/kích hoạt lại và theo dõi lịch sử sử dụng.',
    card: {
      title: 'Quản lý mã giảm giá',
      subtitle: 'Chương trình khuyến mãi & phát hành mã',
      path: '/dashboard/coupons',
      actionLabel: 'Mở Mã giảm giá',
    },
    deniedHint:
      'Chức năng tạo và quản lý chương trình mã giảm giá chỉ dành cho Quản trị viên.',
  },
  {
    id: 'guide-manage-reports',
    topic: 'manage_reports',
    allowedRoles: ['INSTRUCTOR', 'ADMIN'],
    terms: [
      'xu ly bao cao',
      'bao cao vi pham',
      'kiem duyet',
      'cam binh luan',
      'chuyen cap',
    ],
    title: 'Kiểm duyệt và xử lý báo cáo vi phạm',
    steps:
      '1. Vào khu vực quản lý và chọn mục "Báo cáo vi phạm" trên thanh điều hướng bên trái.\n2. Giảng viên xử lý các báo cáo đang chờ xử lý trong khóa mình phụ trách (xóa bình luận và nhắc nhở, bỏ qua hoặc chuyển cấp lên Quản trị viên).\n3. Quản trị viên xử lý các báo cáo đã chuyển cấp ở tuyến cuối và áp dụng hình thức xử phạt theo quy định.',
    card: {
      title: 'Báo cáo vi phạm',
      subtitle: 'Kiểm duyệt bình luận & đánh giá',
      path: '/dashboard/reports',
      actionLabel: 'Mở Báo cáo vi phạm',
    },
    deniedHint:
      'Chức năng kiểm duyệt báo cáo vi phạm chỉ dành cho Giảng viên (trong khóa phụ trách) và Quản trị viên.',
  },
];

// Giữ tương thích ngược với hàm retrieveKnowledge cũ
const legacyDocuments = [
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
  return legacyDocuments
    .map((d) => ({
      d,
      score: d.terms.split(' ').filter((w) => words.has(w)).length,
    }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((x) => ({ id: x.d.id, text: x.d.text, source: x.d.source }));
}

export function lookupFeatureGuides(
  query: string,
  role: string,
  topic?: string,
): {
  guides: Array<{
    id: string;
    title: string;
    allowed: boolean;
    steps: string;
    card?: ChatCard;
    deniedReason?: string;
  }>;
} {
  const normQuery = normalize(query);
  const queryWords = new Set(
    normQuery.split(/[^a-z0-9]+/).filter((w) => w.length >= 2),
  );
  const normTopic = topic ? normalize(topic) : '';

  const scored = FEATURE_GUIDES.map((g) => {
    let score = 0;
    if (normTopic && normalize(g.topic) === normTopic) score += 12;
    for (const term of g.terms) {
      if (normQuery.includes(term)) {
        score += term.includes(' ') ? 5 : 2;
      } else if (term.includes(' ')) {
        const termWords = term.split(' ').filter((w) => w.length >= 2);
        if (
          termWords.length >= 2 &&
          termWords.every((w) => queryWords.has(w))
        ) {
          score += 4;
        }
      }
    }
    const allowed =
      g.allowedRoles.includes('ALL') || g.allowedRoles.includes(role);
    // Ưu tiên hướng dẫn khớp vai trò hiện tại (ví dụ: GUEST "tạo tài khoản" -> register, ADMIN -> admin_users)
    if (score > 0 && allowed) score += 3;
    return { g, score, allowed };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    guides: scored.map(({ g, allowed }) => ({
      id: g.id,
      title: g.title,
      allowed,
      steps: allowed
        ? g.steps
        : g.deniedHint ||
          'Tài khoản hiện tại không có quyền thực hiện chức năng này.',
      card:
        allowed &&
        g.card &&
        !(role === 'GUEST' && g.card.path.startsWith('/profile'))
          ? g.card
          : undefined,
      deniedReason: allowed
        ? undefined
        : g.deniedHint || 'Vai trò hiện tại không có quyền truy cập chức năng này.',
    })),
  };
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
            ? 'Không có gì! Khi cần tra cứu thông tin hoặc hướng dẫn sử dụng NextCode, bạn cứ nhắn mình nhé.'
            : 'Tạm biệt bạn! Hẹn gặp lại khi bạn cần hỗ trợ trên NextCode.',
        source: 'Hướng dẫn giao tiếp NextCode v1',
      },
    ];
  return [
    {
      id: kind === 'greeting' ? 'nextcode-greeting-v1' : 'nextcode-about-v1',
      source: 'Giới thiệu và hướng dẫn NextCode v1',
      text:
        kind === 'greeting'
          ? 'Xin chào! Mình là trợ lý NextCode. Bạn cần tìm khóa học, tra cứu dữ liệu hay xem hướng dẫn sử dụng chức năng nào?'
          : 'NextCode là nền tảng học lập trình trực tuyến với các khóa Free và Pro. Học viên có thể tìm hiểu khóa học, học tuần tự theo chương và bài, làm bài trắc nghiệm, theo dõi tiến độ và nhận chứng chỉ xác thực khi hoàn thành. Giảng viên, Quản trị viên và Kế toán có các công cụ quản lý khóa học, người dùng, đơn hàng, mã giảm giá và kiểm duyệt theo đúng phân quyền.',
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
      'Bạn đang ở chế độ khách, có thể tìm hiểu danh mục khóa học, gợi ý khóa học, chi tiết khóa, giảng viên công khai, quy tắc học tập và hướng dẫn đăng ký tài khoản.',
    STUDENT:
      'Bạn có thể tra cứu danh mục khóa học công khai, các khóa đã đăng ký (bao gồm trạng thái hiển thị), tiến độ học tập, bài học tiếp theo, đơn hàng, chứng chỉ của mình và hướng dẫn sử dụng các chức năng học tập.',
    INSTRUCTOR:
      'Bạn có thể tra cứu các khóa mình được phân công giảng dạy (mọi trạng thái kể cả nháp, chờ duyệt, đã ẩn), số liệu học viên và tiến độ trong các khóa phụ trách, báo cáo vi phạm thuộc phạm vi quản lý và hướng dẫn biên soạn khóa học.',
    ADMIN:
      'Bạn có thể tra cứu toàn diện hệ thống: khóa học (mọi trạng thái, lọc, thống kê, so sánh), người dùng, đơn hàng và doanh thu theo thời gian, chương trình mã giảm giá, báo cáo vi phạm và hướng dẫn các thao tác quản trị.',
    ACCOUNTANT:
      'Bạn có thể tra cứu tổng hợp đơn hàng, giao dịch thành công, doanh thu theo khoảng thời gian, xếp hạng khóa học theo doanh thu và thông tin khóa học công khai.',
  };
  return [
    {
      id: 'nextcode-capabilities-' + role,
      text:
        (extra[role] ?? extra.GUEST) +
        ' Mình chỉ hỗ trợ tra cứu dữ liệu và hướng dẫn thao tác, không trực tiếp thay đổi dữ liệu thay bạn.',
      source: 'Phạm vi hỗ trợ NextCode theo vai trò',
    },
  ];
}
