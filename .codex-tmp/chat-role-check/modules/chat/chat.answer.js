export function formatAnswer(evidence, intent = '', role = 'STUDENT', view = 'summary') {
    const courseCount = evidence[0]?.courseCount;
    if (courseCount !== undefined) {
        const scope = {
            my_courses: 'đã đăng ký',
            my_teaching: 'được phân công giảng dạy',
            manage_courses: 'trong phạm vi quản trị',
            pending_courses: 'đang chờ duyệt',
            instructor_courses: 'đã xuất bản của giảng viên này',
            courses: 'trong danh mục công khai',
        };
        return {
            intro: `Có ${courseCount} khóa học ${scope[intent] ?? ''} phù hợp với yêu cầu của bạn.`,
            items: [],
            closing: '',
        };
    }
    if (intent === 'greeting' ||
        intent === 'about' ||
        intent === 'capabilities' ||
        intent === 'thanks' ||
        intent === 'goodbye')
        return {
            intro: evidence[0]?.text ?? '',
            items: [],
            closing: intent === 'thanks' || intent === 'goodbye'
                ? ''
                : intent === 'greeting'
                    ? 'Bạn muốn tìm hiểu khóa học hay cần mình hướng dẫn chức năng nào?'
                    : 'Bạn có thể hỏi “giới thiệu một số khóa học” để bắt đầu.',
        };
    const labels = {
        my_courses: view === 'detail'
            ? 'Đây là tiến độ của khóa bạn đã đăng ký:'
            : 'Đây là các khóa học bạn đã đăng ký:',
        instructor_courses: 'Đây là các khóa học đã xuất bản của giảng viên bạn đang tìm hiểu:',
        my_teaching: view === 'detail'
            ? 'Đây là thông tin về khóa bạn phụ trách:'
            : 'Đây là các khóa học bạn được phân công giảng dạy:',
        teaching_students: 'Đây là số liệu học viên trong phạm vi khóa học bạn phụ trách:',
        pending_courses: 'Đây là các khóa học đang chờ duyệt:',
        manage_courses: view === 'detail'
            ? 'Đây là thông tin quản trị của khóa bạn hỏi:'
            : 'Đây là các khóa học trong phạm vi quản trị:',
        system_stats: 'Đây là thống kê tổng quan hiện tại:',
        moderation_summary: 'Đây là tổng hợp báo cáo trong phạm vi bạn có quyền xem:',
        finance_summary: 'Đây là số liệu đơn hàng và doanh thu đã lưu:',
    };
    const learning = evidence.length > 0 &&
        evidence.every((e) => e.card?.progressPercent !== undefined);
    const courses = evidence.length > 0 &&
        evidence.every((e) => e.card?.path.startsWith('/courses/') ||
            e.card?.path.startsWith('/learn/'));
    return {
        intro: labels[intent] ??
            (evidence.some((e) => e.alternative)
                ? `Mình chưa tìm thấy khóa học đúng chủ đề “${evidence.find((e) => e.alternative).alternative.topic}” đáp ứng các điều kiện hiện tại. Bạn có thể cân nhắc ${evidence.length} khóa liên quan dưới đây; đây là các lựa chọn thay thế:`
                : intent === 'recommend'
                    ? role === 'GUEST'
                        ? `Bạn có thể tham khảo ${evidence.length} khóa học công khai sau:`
                        : `Mình gợi ý ${evidence.length} khóa học bạn chưa đăng ký sau đây:`
                    : intent === 'course_details'
                        ? 'Đây là thông tin công khai của khóa học bạn muốn tìm hiểu:'
                        : learning
                            ? evidence.length === 1
                                ? 'Đây là tiến độ khóa học mình tìm được cho bạn:'
                                : `Dưới đây là tiến độ của ${evidence.length} khóa học trong kết quả tra cứu:`
                            : courses
                                ? 'Mình tìm được các khóa học sau trên NextCode:'
                                : 'Mình đã tra cứu thông tin trong NextCode và tìm được kết quả sau:'),
        items: evidence.map((e) => {
            const card = e.card;
            const progress = card?.progressPercent;
            const detail = progress === undefined
                ? e.text
                : progress === 100
                    ? `Bạn đã hoàn thành khóa học (100%). Có thể ôn lại bài “${card.subtitle}”.`
                    : progress === 0
                        ? `Tiến độ hiện tại: 0%. Bài được phép học: “${card.subtitle}”.`
                        : `Bạn đã hoàn thành ${progress}% khóa học. Bài được phép học tiếp: “${card.subtitle}”.`;
            return { id: e.id, title: card?.title ?? '', detail };
        }),
        closing: view === 'summary' &&
            [
                'my_courses',
                'my_teaching',
                'teaching_students',
                'pending_courses',
                'manage_courses',
            ].includes(intent)
            ? 'Mỗi lượt hiển thị tối đa 3 khóa. Bạn có thể hỏi “xem thêm” để xem các khóa khác trong phạm vi của mình, hoặc mở liên kết để xem chi tiết.'
            : labels[intent] && intent !== 'instructor_courses'
                ? 'Bạn có thể mở liên kết tương ứng để xem chi tiết. Các thao tác thay đổi được thực hiện trực tiếp trong trang quản lý theo quyền của bạn.'
                : ['courses', 'recommend', 'instructor_courses'].includes(intent)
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
//# sourceMappingURL=chat.answer.js.map