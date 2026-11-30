import type { Evidence } from './chat.policy.js';
export interface AnswerContent {
  intro: string;
  items: { id: string; title: string; detail: string }[];
  closing: string;
}
// Format only verified facts. The model never writes progress values or navigation.
export function formatAnswer(evidence: Evidence[], intent = ''): AnswerContent {
  const learning =
    evidence.length > 0 &&
    evidence.every((e) => e.card?.progressPercent !== undefined);
  const courses =
    evidence.length > 0 &&
    evidence.every(
      (e) =>
        e.card?.path.startsWith('/courses/') ||
        e.card?.path.startsWith('/learn/'),
    );
  return {
    intro: evidence.some((e) => e.alternative)
      ? `Mình chưa tìm thấy khóa học đúng chủ đề “${evidence.find((e) => e.alternative)!.alternative!.topic}” đáp ứng các điều kiện hiện tại. Bạn có thể cân nhắc ${evidence.length} khóa liên quan dưới đây; đây là các lựa chọn thay thế:`
      : intent === 'recommend'
        ? `Mình gợi ý ${evidence.length} khóa học bạn chưa đăng ký sau đây:`
        : intent === 'course_details'
          ? 'Đây là thông tin công khai của khóa học bạn muốn tìm hiểu:'
          : learning
            ? evidence.length === 1
              ? 'Đây là tiến độ khóa học mình tìm được cho bạn:'
              : `Dưới đây là tiến độ của ${evidence.length} khóa học trong kết quả tra cứu:`
            : courses
              ? 'Mình tìm được các khóa học sau trên NextCode:'
              : 'Mình đã tra cứu thông tin trong NextCode và tìm được kết quả sau:',
    items: evidence.map((e) => {
      const card = e.card;
      const progress = card?.progressPercent;
      const detail =
        progress === undefined
          ? e.text
          : progress === 100
            ? `Bạn đã hoàn thành khóa học (100%). Có thể ôn lại bài “${card!.subtitle}”.`
            : progress === 0
              ? `Tiến độ hiện tại: 0%. Bài được phép học: “${card!.subtitle}”.`
              : `Bạn đã hoàn thành ${progress}% khóa học. Bài được phép học tiếp: “${card!.subtitle}”.`;
      return { id: e.id, title: card?.title ?? '', detail };
    }),
    closing: ['courses', 'recommend'].includes(intent)
      ? 'Bạn có thể hỏi “xem thêm” để xem các khóa khác, hoặc hỏi “khóa đầu tiên dạy những gì?” để tìm hiểu chi tiết.'
      : intent === 'course_details'
        ? 'Chọn “Xem chi tiết” để mở trang khóa học. Bạn có thể hỏi thêm về một khóa bằng tên của khóa đó.'
        : learning
          ? evidence.every((e) => e.card?.progressPercent === 100)
            ? 'Bạn có thể chọn “Ôn tập” ở khóa muốn xem lại.'
            : evidence.every((e) => e.card?.progressPercent !== 100)
              ? 'Chọn “Học tiếp” ở khóa bạn muốn tiếp tục. Mình sẽ dẫn bạn đến bài được phép học.'
              : 'Chọn “Học tiếp” để mở bài được phép học, hoặc “Ôn tập” để xem lại khóa đã hoàn thành.'
          : courses
            ? 'Chọn “Xem chi tiết” để tìm hiểu khóa học. Bạn cũng có thể nhập tên một khóa để mình tra cứu cụ thể hơn.'
            : evidence.some((e) => e.card)
              ? 'Bạn có thể mở mục tương ứng bên dưới để xem chi tiết trong hồ sơ của mình.'
              : 'Nếu cần hướng dẫn cụ thể hơn, bạn có thể hỏi tiếp về chức năng mình đang sử dụng trong NextCode.',
  };
}
