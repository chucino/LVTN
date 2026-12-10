# THIẾT KẾ CÁC LỚP NEXTCODE — ĐỐI CHIẾU NGÀY 08/12/2026
**Website đăng ký và học tập trực tuyến các khóa học lập trình**

## 1. Phạm vi và nguyên tắc cập nhật

Giữ các lớp và quan hệ nghiệp vụ cũ còn đúng; bổ sung khuyến mãi và chatbot từ mã nguồn hiện tại. Tài liệu chọn các lớp backend nghiệp vụ liên quan, không tuyên bố bao quát mọi DTO, module, controller, kiểu thư viện hoặc thành phần Vue. Phần lớn bảng mô tả dữ liệu cũ được giữ nguyên.

Mô hình hiện thể hiện **32 lớp/cấu trúc dữ liệu** và **23 lớp dịch vụ, guard, controller hoặc phiên runtime**; **20 enum export và 1 constant/union CourseLevel**. Có **19 collection nghiệp vụ/context**: 15 collection cũ, ba collection khuyến mãi và chat_contexts. Các cấu trúc snapshot, interface và đối tượng runtime không phải collection.

Quy ước: association là liên kết cấu trúc, không có nghĩa hai phía đều lưu khóa ngoại; composition chỉ dùng cho cấu trúc giá trị nhúng; dependency là sử dụng/gọi/tạo đối tượng. Các collection khuyến mãi liên kết bằng association và không cascade khi xóa mềm. ObjectId tham chiếu bài/câu hỏi nhúng là liên kết logic. `int`/`double` trong phần cũ là quy ước UML cho TypeScript number. Phần mới giữ kiểu TypeScript/nullable/optional. Nhãn trong `.mdj` kế thừa font của hình.

`ChatCourseRef`, `ChatListingContext`, `CouponSnapshot`, `ViolationHistoryItem` là tên mô hình cho cấu trúc inline, không phải class TypeScript độc lập. `ChatContext` là interface cho document MongoDB đọc bằng Connection, không có Mongoose schema riêng. `ProviderConfig`, `CouponContext`, `CouponQuote` là interface tạm thời, không lưu độc lập.

Bản vẽ: [file StarUML](So_Do_Lop_NextCode.mdj), sáu diagram cũ và bốn diagram mới `06_Khuyen_Mai_Chi_Tiet`, `07_Chatbot_Kien_Truc`, `08_Chatbot_Du_Lieu`, `09_Khuyen_Mai_Xu_Ly`. Các file SVG cùng tên nằm cùng thư mục. Các lớp cũ giữ ID và vị trí góc trên trái nếu không bị chồng khi tăng số thành viên; chỉ dịch những hình cần tránh chồng. Bản nguồn được giữ nguyên ở thư mục cha.

## 2. Tổng quan các nhóm lớp

| Nhóm | Các thành phần |
| :--- | :--- |
| Dữ liệu cũ | User, Otp, RefreshToken, Category, Course, Chapter, Lesson, QuizQuestion, Enrollment, LessonProgress, QuizAttempt, Order, PaymentTransaction, Certificate, LessonComment, CourseReview, Report, Notification và bốn cấu trúc vi phạm/tương tác nhúng |
| Khuyến mãi | CouponCampaign, CouponCode, CouponRedemption, CouponSnapshot, CouponContext, CouponQuote; CouponsService |
| Chatbot | ChatContext, ChatCourseRef, ChatListingContext, ProviderConfig; ChatController, ChatIdentityGuard, ChatService, ChatReadService, ChatStaffService, ChatContextService, ChatProvider, ProviderSession |

Thay đổi chính: loại BuiltinCouponRule đã không còn tồn tại; Order thêm campaignId, couponId, couponSnapshot, paymentReviewReason; OrdersService giữ/tiêu thụ/trả lượt và chạy bộ quét hết hạn mỗi phút. Refresh token mới dùng selector ObjectId để tra cứu rồi xác minh Argon2; vẫn tương thích cookie cũ. Chế tài cộng đồng là bốn cấp.

## 3. Sơ đồ lớp

### 3.1. Các lớp dữ liệu và cấu trúc giá trị

```mermaid
classDiagram
    direction LR
    class User {
        +ObjectId _id
        +String fullName
        +String email
        +String passwordHash
        +Date dateOfBirth
        +String occupation
        +Role role
        +String avatar
        +UserStatus status
        +List~Mixed~ interestedCategories
        +int violationCount
        +Date commentBannedUntil
        +List~ViolationHistoryItem~ violationHistory
        +Date createdAt
        +Date updatedAt
        +boolean isActive
    }
    class ViolationHistoryItem {
        +ObjectId reportId
        +ObjectId commentId
        +ObjectId courseId
        +String reason
        +String actionTaken
        +String penaltySummary
        +ObjectId resolvedBy
        +Date resolvedAt
    }
    class Otp {
        +ObjectId _id
        +String email
        +String codeHash
        +OtpPurpose purpose
        +Date expiresAt
        +int failedAttempts
        +Date lastSentAt
        +boolean isUsed
        +Date createdAt
        +Date updatedAt
    }
    class RefreshToken {
        +ObjectId _id
        +ObjectId userId
        +String tokenHash
        +Date expiresAt
        +boolean isRevoked
        +Date createdAt
        +Date updatedAt
    }
    class Category {
        +ObjectId _id
        +String name
        +Date createdAt
        +Date updatedAt
    }
    class Course {
        +ObjectId _id
        +String title
        +String description
        +CourseType type
        +CourseLevel level
        +String targetAudience
        +List~String~ learningOutcomes
        +String requirements
        +double price
        +double discountPrice
        +CourseStatus status
        +ObjectId instructorId
        +ObjectId categoryId
        +double avgRating
        +int totalChapters
        +int totalLessons
        +int totalDuration
        +String thumbnail
        +String rejectReason
        +List~Chapter~ chapters
        +Date createdAt
        +Date updatedAt
    }
    class Chapter {
        +ObjectId _id
        +String title
        +int order
        +List~Lesson~ lessons
    }
    class Lesson {
        +ObjectId _id
        +String title
        +int order
        +String videoUrl
        +int duration
        +String content
        +String fileUrl
        +String fileName
        +String note
        +String summary
        +List~QuizQuestion~ quizQuestions
        +boolean hasQuiz
    }
    class QuizQuestion {
        +ObjectId _id
        +String content
        +List~String~ options
        +int correctOption
        +String explanation
    }
    class Enrollment {
        +ObjectId _id
        +ObjectId studentId
        +ObjectId courseId
        +Date enrolledAt
        +double progressPercent
        +EnrollmentStatus status
        +Date completedAt
        +ObjectId lastLessonId
        +Date createdAt
        +Date updatedAt
    }
    class LessonProgress {
        +ObjectId _id
        +ObjectId enrollmentId
        +ObjectId lessonId
        +LessonStatus status
        +int lastPositionSec
        +int watchedSeconds
        +boolean watchedFully
        +boolean quizPassed
        +Date createdAt
        +Date updatedAt
    }
    class QuizAttempt {
        +ObjectId _id
        +ObjectId studentId
        +ObjectId questionId
        +int selectedOption
        +boolean isCorrect
        +Date attemptedAt
    }
    class Order {
        +ObjectId _id
        +String orderCode
        +number payosOrderCode
        +ObjectId studentId
        +ObjectId courseId
        +number originalPrice
        +number discountPrice
        +string couponCode
        +number discountAmount
        +number finalAmount
        +OrderStatus status
        +PaymentMethod paymentMethod
        +string paymentLinkId
        +string checkoutUrl
        +string qrCode
        +string qrImageUrl
        +string bankBin
        +string bankName
        +string accountNumber
        +string accountName
        +string transferDescription
        +string transactionReference
        +Date expiresAt
        +Date paidAt
        +Date cancelledAt
        +string cancelReason
        +Date createdAt
        +Date updatedAt
        +ObjectId campaignId
        +ObjectId couponId
        +Object couponSnapshot
        +string paymentReviewReason
    }
    class PaymentTransaction {
        +ObjectId _id
        +ObjectId orderId
        +String orderCode
        +number payosOrderCode
        +ObjectId studentId
        +ObjectId courseId
        +double amount
        +String reference
        +String provider
        +String status
        +String counterAccountBankId
        +String counterAccountName
        +String counterAccountNumber
        +String transactionDateTime
        +Object rawPayload
        +Date createdAt
        +Date updatedAt
    }
    class Certificate {
        +ObjectId _id
        +String certificateCode
        +ObjectId studentId
        +ObjectId courseId
        +Date issuedAt
        +String qrCode
        +String fileUrl
        +CertificateStatus status
        +Date createdAt
        +Date updatedAt
    }
    class LessonComment {
        +ObjectId _id
        +ObjectId courseId
        +ObjectId lessonId
        +ObjectId parentId
        +CommentReplyToUser replyToUser
        +ObjectId authorId
        +String content
        +CommentVisibilityStatus visibilityStatus
        +String moderationNote
        +boolean violationRecorded
        +List~CommentReaction~ reactions
        +List~CommentReport~ reports
        +Date createdAt
        +Date updatedAt
    }
    class CommentReplyToUser {
        +ObjectId userId
        +String fullName
    }
    class CommentReaction {
        +ObjectId userId
        +CommentReactionType type
    }
    class CommentReport {
        +ObjectId userId
        +String reason
        +Date createdAt
    }
    class CourseReview {
        +ObjectId _id
        +ObjectId courseId
        +ObjectId studentId
        +int rating
        +String comment
        +boolean hasComment
        +CommentVisibilityStatus visibilityStatus
        +String moderationNote
        +boolean violationRecorded
        +List~CommentReport~ reports
        +Date createdAt
        +Date updatedAt
    }
    class Report {
        +ObjectId _id
        +ObjectId reporterId
        +ReportTargetType targetType
        +ObjectId targetId
        +ObjectId targetAuthorId
        +ObjectId courseId
        +ObjectId lessonId
        +String reason
        +ReportStatus status
        +boolean escalatedToAdmin
        +ObjectId resolvedBy
        +Date resolvedAt
        +ReportActionType actionTaken
        +String moderationNote
        +Date createdAt
        +Date updatedAt
    }
    class Notification {
        +ObjectId _id
        +ObjectId recipientId
        +NotificationType type
        +String title
        +String message
        +ObjectId courseId
        +ObjectId lessonId
        +boolean isRead
        +Date createdAt
        +Date updatedAt
    }
    class CouponCampaign {
        +ObjectId _id
        +String name
        +String description
        +DiscountType discountType
        +number discountValue
        +number maxDiscountAmount
        +number minOrderAmount
        +List~ObjectId~ applicableCourseIds
        +boolean allowOnSaleCourses
        +Date startsAt
        +Date endsAt
        +number perUserLimit
        +CampaignStatus status
        +Date deletedAt
        +ObjectId deletedBy
        +boolean policyLocked
        +ObjectId createdBy
        +ObjectId updatedBy
        +Date createdAt
        +Date updatedAt
    }
    class CouponCode {
        +ObjectId _id
        +ObjectId campaignId
        +String code
        +number usageLimit
        +ObjectId assignedUserId
        +boolean isPublic
        +Date startsAt
        +Date endsAt
        +CouponCodeStatus status
        +Date deletedAt
        +ObjectId deletedBy
        +ObjectId createdBy
        +ObjectId updatedBy
        +Date createdAt
        +Date updatedAt
    }
    class CouponRedemption {
        +ObjectId _id
        +ObjectId campaignId
        +ObjectId couponId
        +ObjectId userId
        +ObjectId orderId
        +number discountAmount
        +RedemptionStatus status
        +boolean active
        +number couponSlot
        +number userSlot
        +Date reservedAt
        +Date reservationExpiresAt
        +Date usedAt
        +Date releasedAt
        +string releaseReason
        +Date createdAt
        +Date updatedAt
    }
    class CouponSnapshot {
        +String campaignName
        +String code
        +DiscountType discountType
        +number discountValue
        +number maxDiscountAmount
        +number minOrderAmount
    }
    class CouponContext {
        +String courseId
        +String userId
        +number baseAmount
        +boolean onSale
        +String excludeOrderId
    }
    class CouponQuote {
        +ObjectId campaignId
        +ObjectId couponId
        +String code
        +number discountAmount
        +CouponCampaign campaign
        +CouponCode coupon
        +CouponSnapshot snapshot
    }
    class ChatContext {
        +String _id
        +String kind
        +String query
        +List~ChatCourseRef~ refs
        +List~String~ seenIds
        +ChatListingContext listing
        +Date expiresAt
    }
    class ChatCourseRef {
        +String id
        +String title
        +string instructorName
    }
    class ChatListingContext {
        +String kind
        +String query
        +List~String~ seenIds
        +String courseType
        +string[] courseIds
        +string instructorName
    }
    class ProviderConfig {
        +ProviderName provider
        +String model
        +String apiKey
    }
    User "1" *-- "0..*" ViolationHistoryItem : embeds
    User "1" -- "0..*" RefreshToken : owns
    User "1" -- "0..*" Course : instructs
    User "1" -- "0..*" Enrollment : enrolls
    User "1" -- "0..*" QuizAttempt : submits
    User "1" -- "0..*" Order : places
    User "1" -- "0..*" Certificate : receives
    User "1" -- "0..*" LessonComment : authors
    User "1" -- "0..*" CourseReview : rates
    User "1" -- "0..*" Report : reporterId
    User "1" -- "0..*" Report : targetAuthorId
    User "0..1" -- "0..*" Report : resolvedBy
    User "1" -- "0..*" Notification : recipientId
    User "1" -- "0..*" PaymentTransaction : studentId
    User "1" -- "0..*" CommentReplyToUser : userId
    User "1" -- "0..*" CommentReaction : userId
    User "1" -- "0..*" CommentReport : userId
    User "1" -- "0..*" CouponRedemption : userId
    User "0..1" -- "0..*" CouponCode : assignedUserId
    User "1" -- "0..*" CouponCampaign : createdBy
    User "1" -- "0..*" CouponCampaign : updatedBy
    User "0..1" -- "0..*" CouponCampaign : deletedBy
    User "1" -- "0..*" CouponCode : createdBy
    User "1" -- "0..*" CouponCode : updatedBy
    User "0..1" -- "0..*" CouponCode : deletedBy
    Category "0..1" -- "0..*" Course : classifies
    Course "1" *-- "0..*" Chapter : embeds
    Course "1" -- "0..*" Enrollment : has
    Course "1" -- "0..*" Order : ordered in
    Course "1" -- "0..*" Certificate : grants
    Course "1" -- "0..*" LessonComment : contains
    Course "1" -- "0..*" CourseReview : reviewed in
    Course "0..1" -- "0..*" Notification : courseId
    Course "1" -- "0..*" PaymentTransaction : courseId
    Course "0..*" -- "0..*" CouponCampaign : applicableCourseIds  empty = all
    Course "0..1" -- "0..*" ChatCourseRef : id (logical snapshot reference)
    Chapter "1" *-- "0..*" Lesson : embeds
    Lesson "1" *-- "0..*" QuizQuestion : embeds
    Lesson "1" -- "0..*" LessonComment
    Lesson "0..1" -- "0..*" Notification : lessonId
    Lesson "0..1" -- "0..*" Report : lessonId
    Enrollment "1" -- "0..*" LessonProgress
    Enrollment "0..*" -- "0..1" Lesson : lastLessonId
    LessonProgress "*" -- "1" Lesson : references
    QuizAttempt "*" -- "1" QuizQuestion : answers
    Order "1" -- "0..*" PaymentTransaction : paid via
    Order "1" -- "0..1" CouponRedemption : orderId unique
    Order "1" *-- "0..1" CouponSnapshot : couponSnapshot (copied value)
    LessonComment "0..1" -- "0..*" LessonComment
    LessonComment "1" *-- "0..1" CommentReplyToUser : embeds
    LessonComment "1" *-- "0..*" CommentReaction : embeds
    LessonComment "1" *-- "0..*" CommentReport : embeds
    CourseReview "1" *-- "0..*" CommentReport : embeds
    Report "*" -- "1" Course : belongs to
    Report "0..*" -- "0..1" LessonComment : targetId QUESTION or ANSWER
    Report "0..*" -- "0..1" CourseReview : targetId REVIEW
    CouponCampaign "1" -- "0..*" CouponCode : campaignId
    CouponCampaign "1" -- "0..*" CouponRedemption : campaignId
    CouponCampaign "0..1" -- "0..*" Order : campaignId
    CouponCode "1" -- "0..*" CouponRedemption : couponId
    CouponCode "0..1" -- "0..*" Order : couponId
    CouponQuote "1" *-- "1" CouponSnapshot : snapshot
    CouponQuote "0..*" -- "1" CouponCampaign : campaign (transient result)
    CouponQuote "0..*" -- "1" CouponCode : coupon (transient result)
    ChatContext "1" *-- "0..*" ChatCourseRef : refs
    ChatContext "1" *-- "0..1" ChatListingContext : listing
```

### 3.2. Các lớp dịch vụ, guard, controller và phiên runtime

```mermaid
classDiagram
    direction LR
    class AuthService {
        -Logger logger
        -UsersService usersService
        -MailService mailService
        -JwtService jwtService
        -ConfigService configService
        -Model otpModel
        -Model refreshTokenModel
        -generateOtp()
        -hashValue()
        -verifyHash()
        +generateAccessToken()
        +generateRefreshToken()
        -findRefreshToken()
        +register()
        +verifyRegisterOtp()
        +resendOtp()
        +login()
        +refresh()
        +logout()
        +forgotPassword()
        +resetPassword()
        +getMe()
        +assignRole()
    }
    class UsersService {
        -Logger logger
        -Model userModel
        -UploadsService uploadsService
        -Model refreshTokenModel
        +onApplicationBootstrap()
        +serializeUser()
        +create()
        +findByEmail()
        +findById()
        +findActiveInstructors()
        +isActiveInstructor()
        +markActive()
        +updateRole()
        +updateStatus()
        +updatePassword()
        +update()
        +getProfile()
        +updateProfile()
        +changePassword()
        +listManageUsers()
        +createManageUser()
        +updateManageUserRole()
        +updateManageUserStatus()
    }
    class MailService {
        -Logger logger
        -Transporter transporter
        -ConfigService configService
        +sendRegisterOtp()
        +sendForgotPasswordOtp()
    }
    class CoursesService {
        -Model courseModel
        -Model categoryModel
        +getCategories()
        +getCourses()
        +getFeaturedCourses()
        +getCourseById()
        +recalculateTotals()
    }
    class CourseManageService {
        -Model courseModel
        -Model categoryModel
        -UsersService usersService
        -UploadsService uploadsService
        +listCourses()
        +getActiveInstructors()
        +createCourse()
        +getCourse()
        +updateCourse()
        +deleteCourse()
        +submitCourse()
        +withdrawCourse()
        +approveCourse()
        +rejectCourse()
        +hideCourse()
        +addChapter()
        +updateChapter()
        +deleteChapter()
        +reorderChapters()
        +addLesson()
        +updateLesson()
        +deleteLesson()
        +reorderLessons()
        +addQuizQuestion()
        +updateQuizQuestion()
        +deleteQuizQuestion()
        -transitionCourse()
        -actionLabel()
        -findCourseForActor()
        -findEditableCourse()
        -assertCanDelete()
        -assertCategoryExists()
        -saveAndReturn()
        -findChapter()
        -findLesson()
        -assertExactReorder()
        -assertValidQuestion()
    }
    class UploadsService {
        -Logger logger
        -unknown publicRoot
        +finalizeUploadedImage()
        +finalizeUploadedVideo()
        +finalizeUploadedDocument()
        +deleteLocalFile()
        +discardTempFile()
        -readAndDetectImageMime()
        -readAndDetectVideoMime()
        -readHeaderBytes()
        -safeUnlink()
    }
    class EnrollmentsService {
        -Model enrollmentModel
        -Model lessonProgressModel
        -Model quizAttemptModel
        -Model courseModel
        -Model userModel
        -CertificatesService certificatesService
        +enrollCourse()
        +createEnrollmentForCompletedOrder()
        +getEnrollmentStatus()
        +getMyCourses()
        +getCourseLearning()
        +getLessonForLearning()
        +updateLessonProgress()
        +submitLessonQuiz()
        -initializeEnrollment()
        -completeLessonAndAdvance()
        -findApprovedCourseOrThrow()
        -findCourseForPreviewOrThrow()
        -findEnrollmentAndCourseOrThrow()
        -ensureLessonProgressMap()
        +getCourseStudentsForManager()
    }
    class CertificatesService {
        -Model certificateModel
        -Model courseModel
        -Model userModel
        +findByStudentAndCourse()
        +issueForEnrollment()
        +getMyCertificates()
        +verifyByCode()
        -serializeCertificate()
    }
    class OrdersService {
        -Timer expiryTimer
        -boolean expiryRunning
        -Logger logger
        -Model orderModel
        -Model transactionModel
        -Model courseModel
        -Model userModel
        -Model enrollmentModel
        -ConfigService configService
        -PayosService payosService
        -EnrollmentsService enrollmentsService
        -CouponsService couponsService
        +onModuleInit()
        +onModuleDestroy()
        +expirePendingOrders()
        -closePendingOrder()
        +isSimulationEnabled()
        -getOrderExpireMinutes()
        -getPrimaryClientOrigin()
        -computePriceAndCoupon()
        +previewCheckout()
        +createOrder()
        +getOrderByIdForUser()
        +syncOrderPayment()
        +handlePayosWebhook()
        +simulateOrderPayment()
        +confirmOrderManually()
        +cancelOrder()
        +getMyOrders()
        +getMyHistory()
        +getManageOrders()
        -syncOrderWithPayosInternal()
        -completeOrderWithTransaction()
        -recordTransactionIfNotExists()
        -findOrderOrThrow()
        -assertCanAccessOrder()
        -serializeOrder()
    }
    class PayosService {
        -Logger logger
        -ConfigService configService
        -getCredentials()
        +isConfigured()
        +createPaymentRequestSignature()
        +verifyWebhookSignature()
        +createPaymentLink()
        +getPaymentLinkInfo()
        +cancelPaymentLink()
    }
    class QuestionsService {
        -Model commentModel
        -Model reportModel
        -Model notificationModel
        -Model courseModel
        -Model enrollmentModel
        -Model lessonProgressModel
        -Model userModel
        -Model reviewModel
        -Model refreshTokenModel
        -verifyLessonDiscussionAccess()
        -buildReactionSummary()
        -mapCommentToDto()
        +listLessonComments()
        +createLessonComment()
        +toggleCommentReaction()
        +reportComment()
        +deleteComment()
        +listManageReports()
        +resolveReport()
        +listMyNotifications()
        +markAllNotificationsRead()
    }
    class ReviewsService {
        -Model reviewModel
        -Model courseModel
        -Model enrollmentModel
        -Model userModel
        -Model reportModel
        +listCourseReviews()
        +getMyCourseReviewState()
        +upsertMyCourseReview()
        +reportCourseReview()
        +recalculateCourseRating()
        -computeSummaryFromVisibleReviews()
    }
    class JwtAuthGuard {
        -Reflector reflector
        -JwtService jwtService
        -ConfigService configService
        +canActivate()
        -extractTokenFromHeader()
    }
    class RolesGuard {
        -Reflector reflector
        +canActivate()
    }
    class CouponsService {
        -Model campaigns
        -Model codes
        -Model redemptions
        -Model courses
        -Model users
        +onModuleInit()
        -campaign()
        -validatePolicy()
        +createCampaign()
        +updateCampaign()
        +setCampaignStatus()
        +listCampaigns()
        +deleteCampaign()
        +restoreCampaign()
        +deleteCode()
        +restoreCode()
        +detail()
        -serializeCampaign()
        -lockPolicy()
        -validateCodeDates()
        +createCode()
        +generateCodes()
        +setCodeStatus()
        +listCodes()
        +history()
        -assertEligible()
        -activeFilter()
        +quote()
        +available()
        +reserve()
        +release()
        +expiredReservations()
        +consume()
    }
    class ChatController {
        -Logger logger
        -Set active
        -ChatService chat
        +stream()
    }
    class ChatIdentityGuard {
        -JwtService jwt
        -ConfigService config
        +canActivate()
    }
    class ChatService {
        -ChatProvider providers
        -ChatReadService reader
        -ChatContextService contexts
        +run()
    }
    class ChatReadService {
        -Connection db
        -ChatStaffService staff
        +actor()
        +hasEnrollment()
        +read()
    }
    class ChatStaffService {
        -Connection db
        +read()
    }
    class ChatContextService {
        -Connection db
        +onModuleInit()
        +load()
        +save()
    }
    class ChatProvider {
        -ConfigService config
        -configuration()
        -create()
        +session()
    }
    class ProviderSession {
        -boolean secondary
        -Function primary
        -Function fallback
        -AbortSignal signal
        -Function onFallback
        -number timeoutMs
        -attempt()
        +invoke()
    }
    AuthService -- UsersService : uses
    AuthService -- MailService : uses
    UsersService -- UploadsService : deletes old avatar
    CourseManageService -- UsersService : verifies instructor
    CourseManageService -- UploadsService : cleans up media files
    EnrollmentsService -- CertificatesService : issues certificate
    OrdersService -- PayosService : creates & syncs VietQR
    OrdersService -- EnrollmentsService : unlocks PRO course
    OrdersService -- CouponsService : couponsService
    ChatController -- ChatService : chat
    ChatController ..> ChatIdentityGuard : UseGuards
    ChatService -- ChatProvider : providers
    ChatService -- ChatReadService : reader
    ChatService -- ChatContextService : contexts
    ChatService ..> ProviderSession : per-run invocation
    ChatReadService -- ChatStaffService : staff
    ChatProvider ..> ProviderSession : session() creates
```

Mermaid rút gọn chữ ký phương thức thành tên và dùng alias đơn giản cho callback/Model/Record/Timer để hiển thị. Bảng chi tiết bên dưới giữ kiểu khai báo đầy đủ. Tham chiếu từ service đến model dữ liệu được thể hiện trong StarUML và bảng quan hệ, không ngụ ý service giữ một bản ghi cố định.

## 4. Chi tiết các lớp chính (11 lớp – Chi tiết thuộc tính, ràng buộc & chỉ mục)

### 4.1. User (Người dùng)
* **Nguồn mã**: [user.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/users/schemas/user.schema.ts>) (`collection: 'users'`, `timestamps: true`)
* **Ý nghĩa**: Đại diện cho mọi tài khoản trong hệ thống (Học viên, Giảng viên, Kế toán, Quản trị viên). Hệ thống sử dụng mô hình phân quyền dựa trên vai trò (RBAC) với thuộc tính `role`, đồng thời tích hợp bộ đếm vi phạm cộng đồng và lịch sử xử phạt để phục vụ kiểm duyệt hỏi đáp/đánh giá.

#### Bảng thuộc tính đầy đủ (16 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh BSON ObjectId duy nhất của tài khoản |
| `id` | `String` | Virtual getter chuẩn của Mongoose | Chuỗi hex 24 ký tự biểu diễn `_id` |
| `fullName` | `String` | `required: true`, `trim: true` | Họ và tên đầy đủ của người dùng |
| `email` | `String` | `required: true`, `unique: true`, `lowercase: true`, `trim: true`, `index: true` | Địa chỉ email đăng nhập duy nhất trong toàn hệ thống |
| `passwordHash` | `String` | `required: true`, `select: false`, tự động `delete` trong `toJSON.transform` | Mật khẩu đã băm bằng thuật toán Argon2 (không bao giờ trả về JSON) |
| `dateOfBirth` | `Date \| null` | `type: Date`, `default: null`, optional (`?`) | Ngày tháng năm sinh của người dùng |
| `occupation` | `String \| null` | `trim: true`, `default: null`, optional (`?`) | Nghề nghiệp hoặc chuyên môn hiện tại |
| `role` | `Role` | `type: String`, `enum: Object.values(Role)`, `default: Role.STUDENT` | Vai trò phân quyền RBAC: `STUDENT`, `INSTRUCTOR`, `ACCOUNTANT`, `ADMIN` |
| `avatar` | `String \| null` | `type: String`, `default: null`, optional (`?`) | Đường dẫn ảnh đại diện (`/public/images/avatars/...`) |
| `status` | `UserStatus` | `type: String`, `enum: Object.values(UserStatus)`, `default: UserStatus.PENDING`, `index: true` | Trạng thái tài khoản: `PENDING` (chờ xác thực OTP), `ACTIVE` (hoạt động), `LOCKED` (đã khóa) |
| `interestedCategories` | `List<ObjectId \| String>` | `type: [{ type: Mixed }]`, `default: []` | Danh sách lĩnh vực quan tâm (chấp nhận cả `ObjectId` lẫn chuỗi nhãn lĩnh vực) |
| `violationCount` | `int` | `type: Number`, `default: 0`, `min: 0` | Tổng số lần vi phạm tiêu chuẩn cộng đồng đã được xác nhận (dùng tính bậc phạt 1–5) |
| `commentBannedUntil` | `Date \| null` | `type: Date`, `default: null`, optional (`?`) | Thời điểm hết hạn cấm bình luận/đánh giá có chữ (`null` nếu không bị cấm) |
| `violationHistory` | `List<ViolationHistoryItem>` | `type: [ViolationHistoryItem]`, `default: []` | Mảng nhúng lưu lịch sử các lần tài khoản bị xử lý vi phạm |
| `isActive` | `boolean` *(Virtual)* | `UserSchema.virtual('isActive').get(...)` (`{derived, readOnly}`) | Thuộc tính ảo dẫn xuất trả về `true` khi `this.status === UserStatus.ACTIVE` |
| `createdAt`, `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo tài khoản và thời điểm cập nhật gần nhất |

*Chỉ mục (Indexes)*: Single-field unique index trên `email`; single-field index trên `status`.

#### Phương thức, hành vi chính (thực hiện qua `AuthService` và `UsersService`)
* `register()` / `verifyRegisterOtp()` – Đăng ký tài khoản ở trạng thái `PENDING`, gửi mã OTP qua email và kích hoạt sang `ACTIVE` sau khi xác thực OTP hợp lệ.
* `login()` / `refresh()` / `logout()` – Xác thực mật khẩu bằng Argon2, cấp JWT Access Token ngắn hạn (mặc định 15 phút, cấu hình bằng `JWT_ACCESS_TTL`) và lưu `RefreshToken` dài hạn (7 ngày) trong HttpOnly Cookie.
* `forgotPassword()` / `resetPassword()` – Khôi phục mật khẩu qua OTP email và thu hồi toàn bộ `RefreshToken` cũ.
* `getProfile()` / `updateProfile()` / `changePassword()` – Xem, cập nhật hồ sơ cá nhân (tự động xóa file ảnh đại diện cũ nếu thay ảnh mới) và đổi mật khẩu.
* `listManageUsers()` / `createManageUser()` / `updateManageUserRole()` / `updateManageUserStatus()` – Admin quản lý danh sách tài khoản, tạo tài khoản kích hoạt ngay, đổi vai trò hoặc khóa/mở khóa tài khoản (chặn Admin tự hạ quyền hoặc tự khóa chính mình).

#### Quan hệ với các lớp khác
* Một `User` sở hữu nhiều phiên `RefreshToken` ($1 - 0..N$) và nhúng danh sách `ViolationHistoryItem` ($1 - 0..N$).
* Một giảng viên (`role = INSTRUCTOR`) phụ trách nhiều `Course` ($1 - 0..N$).
* Một học viên (`role = STUDENT`) có nhiều `Enrollment`, `Order`, `PaymentTransaction`, `Certificate`, `CourseReview`, `QuizAttempt` ($1 - 0..N$).
* Một `User` là tác giả của nhiều `LessonComment` ($1 - 0..N$), có thể gửi hoặc xử lý nhiều `Report` ($1 - 0..N$) và nhận nhiều `Notification` ($1 - 0..N$).

---

### 4.2. Course (Khóa học)
* **Nguồn mã**: [course.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/schemas/course.schema.ts>) (`collection: 'courses'`, `timestamps: true`)
* **Ý nghĩa**: Lớp trung tâm của hệ thống, mô tả một khóa học lập trình trực tuyến. Có hai loại là khóa miễn phí (`FREE`) và khóa trả phí chuyên sâu (`PRO`). Trong quy trình vận hành thực tế, Admin khởi tạo khóa học nền ở trạng thái `DRAFT` và gán cho một Giảng viên (`instructorId`); Giảng viên biên soạn chương, bài giảng, câu hỏi trắc nghiệm và gửi duyệt (`PENDING`); Admin kiểm duyệt để xuất bản (`APPROVED`), từ chối (`DRAFT` kèm `rejectReason`) hoặc ẩn khóa học (`HIDDEN`).

#### Bảng thuộc tính đầy đủ (22 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh khóa học |
| `title` | `String` | `required: true`, `trim: true` | Tên khóa học |
| `description` | `String` | `required: true`, `trim: true` | Mô tả tổng quan khóa học |
| `type` | `CourseType` | `type: String`, `enum: Object.values(CourseType)`, `required: true` | Loại khóa học: `FREE` (miễn phí) hoặc `PRO` (trả phí) |
| `level` | `CourseLevel` | `type: String`, `enum: COURSE_LEVELS`, `required: true` | Trình độ: `'Người mới bắt đầu'`, `'Có cơ bản'`, `'Chuyên nghiệp'` |
| `targetAudience` | `String` | `type: String`, `default: ''`, `trim: true` | Mô tả mục “Khóa học phù hợp với ai?” (tùy chọn, có thể để trống) |
| `learningOutcomes` | `List<String>` | `type: [String]`, `default: []` | Danh sách mục “Bạn học được gì trong khóa học?” (tùy chọn, có thể rỗng) |
| `requirements` | `String` | `type: String`, `default: ''`, `trim: true` | Yêu cầu đầu vào khi tham gia khóa học (tùy chọn, có thể để trống) |
| `price` | `double` | `required: true`, `min: 0`, `default: 0` | Giá gốc tính bằng VND (`0` với khóa `FREE`, `> 0` với khóa `PRO`) |
| `discountPrice` | `double \| null` | `type: Number`, `min: 0`, `default: null` | Giá ưu đãi của khóa `PRO` (`> 0` và `< price`; bằng `null` nếu không giảm hoặc khóa `FREE`) |
| `status` | `CourseStatus` | `type: String`, `enum: Object.values(CourseStatus)`, `default: CourseStatus.DRAFT`, `index: true` | Trạng thái vòng đời: `DRAFT`, `PENDING`, `APPROVED`, `HIDDEN` |
| `instructorId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Giảng viên phụ trách khóa học (tham chiếu `User._id`) |
| `categoryId` | `ObjectId \| null` | `type: ObjectId`, `ref: 'Category'`, `default: null`, `index: true` | Danh mục lĩnh vực của khóa học (tham chiếu `Category._id`, có thể `null`) |
| `avgRating` | `double` | `required: true`, `min: 0`, `max: 5`, `default: 0` | Điểm đánh giá sao trung bình (`0..5`, tự động tính lại từ các `CourseReview` hợp lệ) |
| `totalChapters` | `int` | `required: true`, `min: 0`, `default: 0` | Tổng số chương hiện có trong khóa học |
| `totalLessons` | `int` | `required: true`, `min: 0`, `default: 0` | Tổng số bài giảng của toàn bộ chương trong khóa học |
| `totalDuration` | `int` | `required: true`, `min: 0`, `default: 0` | Tổng thời lượng video của toàn khóa học tính bằng giây |
| `thumbnail` | `String \| null` | `type: String`, `default: null` | Đường dẫn tệp ảnh bìa khóa học (`/public/images/courses/...`) |
| `rejectReason` | `String \| null` | `type: String`, `default: null` | Lý do Admin từ chối duyệt khóa học (độ dài `10..500` ký tự khi từ chối) |
| `chapters` | `List<Chapter>` | `type: [ChapterSchema]`, `default: []` | Danh sách các chương học được nhúng trực tiếp (Subdocument) trong `Course` |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo khóa học |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật khóa học gần nhất |

*Chỉ mục (Indexes)*:
* Single-field index trên `status`, `instructorId`, `categoryId`.
* Compound index `{ status: 1, createdAt: -1 }` và `{ status: 1, avgRating: -1, createdAt: -1 }`.

#### Phương thức, hành vi chính (thực hiện qua `CoursesService` và `CourseManageService`)
* `createCourse()` / `updateCourse()` / `deleteCourse()` – Admin tạo khóa học nền, gán giảng viên, cập nhật thông tin/giá bán và xóa khóa học ở trạng thái `DRAFT` hoặc `HIDDEN` (tự động dọn dẹp file ảnh bìa, video và tài liệu đính kèm trên ổ đĩa).
* Hàm tiện ích `getCourseReadiness()` (`manage-course-readiness.ts`) – Kiểm tra tính sẵn sàng của khóa học trước khi gửi duyệt hoặc duyệt.
* `submitCourse()` / `withdrawCourse()` – Giảng viên hoặc Admin gửi khóa học từ `DRAFT` sang `PENDING` hoặc thu hồi từ `PENDING` về `DRAFT`.
* `approveCourse()` / `rejectCourse()` / `hideCourse()` – Admin duyệt xuất bản (`APPROVED`), từ chối kèm lý do (`DRAFT`) hoặc ẩn khóa học (`HIDDEN`).
* Hàm tiện ích `recalculateCourseTotals()` (`course-totals.ts`) – Tự động tính lại `totalChapters`, `totalLessons`, `totalDuration` mỗi khi thêm/sửa/xóa chương hoặc bài giảng.

#### Quan hệ với các lớp khác
* `Course` $N - 1$ `User` (giảng viên phụ trách) và $N - 0..1$ `Category` (danh mục lĩnh vực).
* `Course` chứa (Composition / Subdocument nhúng) danh sách `Chapter` ($1 - 0..N$); mỗi `Chapter` nhúng `Lesson` ($1 - 0..N$); mỗi `Lesson` nhúng `QuizQuestion` ($1 - 0..N$).
* `Course` $1 - 0..N$ `Enrollment`, `Order`, `PaymentTransaction`, `Certificate`, `CourseReview`, `LessonComment`, `Report`, `Notification`.

---

### 4.3. Chapter (Chương học – Subdocument nhúng trong Course)
* **Nguồn mã**: [course.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/schemas/course.schema.ts>) (`@Schema({ _id: true })`)
* **Ý nghĩa**: Gom nhóm các bài giảng theo từng chủ đề trên lộ trình học tập tuần tự của một khóa học. Được nhúng trực tiếp trong mảng `Course.chapters`.

#### Bảng thuộc tính đầy đủ (4 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Tự động sinh bởi `@Schema({ _id: true })` | Mã định danh riêng của chương học |
| `title` | `String` | `required: true`, `trim: true` | Tên chương học |
| `order` | `int` | `required: true`, `min: 1` | Thứ tự chương trong khóa học (`1..50`, quyết định lộ trình tuần tự) |
| `lessons` | `List<Lesson>` | `type: [LessonSchema]`, `default: []` | Danh sách các bài giảng được nhúng trực tiếp trong chương |

#### Phương thức, hành vi chính (thực hiện qua `CourseManageService`)
* `addChapter()` / `updateChapter()` / `deleteChapter()` – Thêm chương mới vào cuối khóa, đổi tên chương hoặc xóa chương (xóa toàn bộ bài giảng con, tệp video/tài liệu đính kèm và đánh lại `order`).
* `reorderChapters()` – Sắp xếp lại thứ tự toàn bộ chương trong khóa học.

#### Quan hệ với các lớp khác
* `Chapter` $N - 1$ `Course` (Composition – nhúng trực tiếp trong `Course`).
* `Chapter` $1 - 0..N$ `Lesson` (Composition – danh sách nhúng trong `Chapter`).

---

### 4.4. Lesson (Bài giảng – Subdocument nhúng trong Chapter)
* **Nguồn mã**: [course.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/schemas/course.schema.ts>) (`@Schema({ _id: true })`)
* **Ý nghĩa**: Đơn vị học tập nhỏ nhất trong chương trình. Một bài giảng có thể bao gồm video bài giảng, nội dung bài đọc văn bản trực tiếp (`content`), tệp tài liệu đính kèm (`.docx`, `.pdf`, `.md`, `.txt` hiển thị nguyên bản định dạng trên trang học), phần ghi chép & tóm tắt chuyên sâu (dành riêng cho khóa `PRO`) và bộ câu hỏi trắc nghiệm sau bài học.

#### Bảng thuộc tính đầy đủ (12 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Tự động sinh bởi `@Schema({ _id: true })` | Mã định danh riêng của bài giảng |
| `title` | `String` | `required: true`, `trim: true` | Tên bài giảng (ví dụ: `"Bài 1: Giới thiệu..."`) |
| `order` | `int` | `required: true`, `min: 1` | Thứ tự bài giảng trong chương (`1..50`) |
| `videoUrl` | `String` | `type: String`, `default: ''`, `trim: true` | Đường dẫn file video trên hệ thống (`/public/videos/...`) hoặc mã nhúng `<iframe>` YouTube đã chuẩn hóa (khóa `PRO` chỉ cho phép video tải lên hệ thống) |
| `duration` | `int` | `required: true`, `min: 0`, `default: 0` | Thời lượng video tính bằng giây (`0` nếu bài không có video; `>= 1` nếu có `videoUrl`) |
| `content` | `String \| null` | `type: String`, `default: null`, optional (`?`) | Nội dung bài đọc văn bản do giảng viên biên soạn trực tiếp |
| `fileUrl` | `String \| null` | `type: String`, `default: null`, optional (`?`) | Đường dẫn tệp tài liệu đính kèm (`/public/files/...`, hỗ trợ `.pdf`, `.docx`, `.txt`, `.md`) |
| `fileName` | `String \| null` | `type: String`, `default: null`, optional (`?`) | Tên gốc của tệp tài liệu đính kèm để hiển thị và tải xuống |
| `note` | `String \| null` | `type: String`, `default: null` | Nội dung ghi chép chi tiết của bài học (chỉ áp dụng cho khóa `PRO`) |
| `summary` | `String \| null` | `type: String`, `default: null` | Tóm tắt kiến thức trọng tâm của bài học (chỉ áp dụng cho khóa `PRO`) |
| `quizQuestions` | `List<QuizQuestion>` | `type: [QuizQuestionSchema]`, `default: []` | Danh sách câu hỏi trắc nghiệm nhúng trong bài giảng (tối đa `10` câu mỗi bài) |
| `hasQuiz` | `boolean` | `default: false` | Cờ tự động đồng bộ (`quizQuestions.length > 0`) cho biết bài giảng có trắc nghiệm hay không |

#### Phương thức, hành vi chính (thực hiện qua `CourseManageService` và `EnrollmentsService`)
* `addLesson()` / `updateLesson()` / `deleteLesson()` / `reorderLessons()` – Quản lý nội dung bài giảng, kiểm tra ràng buộc loại video theo `CourseType`, tự động xóa file video/tài liệu cũ khi thay thế hoặc xóa bài.
* Hàm tiện ích `flattenOrderedLessons()` – Trải phẳng toàn bộ bài giảng theo đúng thứ tự `(chapter.order, lesson.order)` để xác định bài trước (`previousLessonId`) và bài kế tiếp (`nextLessonId`) trong cơ chế mở khóa tuần tự.

#### Quan hệ với các lớp khác
* `Lesson` $N - 1$ `Chapter` (Composition – nhúng trực tiếp trong `Chapter`).
* `Lesson` $1 - 0..N$ `QuizQuestion` (Composition – nhúng trực tiếp danh sách câu hỏi trắc nghiệm).
* `Lesson` $1 - 0..N$ `LessonProgress` (theo dõi tiến độ của từng học viên qua `lessonId`).
* `Lesson` $1 - 0..N$ `LessonComment` (thảo luận hỏi đáp dưới từng bài giảng qua `lessonId`).

---

### 4.5. QuizQuestion (Câu hỏi trắc nghiệm – Subdocument nhúng trong Lesson)
* **Nguồn mã**: [course.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/schemas/course.schema.ts>) (`@Schema({ _id: true })`)
* **Ý nghĩa**: Câu hỏi kiểm tra kiến thức cuối bài giảng. Đối với bài giảng có video và có câu hỏi trắc nghiệm, học viên phải xem tối thiểu 60% thời lượng video mới được mở khóa phần làm bài trắc nghiệm.

#### Bảng thuộc tính đầy đủ (5 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Tự động sinh bởi `@Schema({ _id: true })` | Mã định danh câu hỏi trắc nghiệm |
| `content` | `String` | `required: true`, `trim: true` | Nội dung câu hỏi trắc nghiệm |
| `options` | `List<String>` | `type: [String]`, `required: true` | Danh sách từ `2` đến `6` phương án lựa chọn không trùng nhau |
| `correctOption` | `int` | `required: true`, `min: 0` | Chỉ số phương án đúng (0-based index: `0 <= correctOption < options.length`) |
| `explanation` | `String` | `required: true`, `trim: true` | Lời giải thích chi tiết vì sao đáp án đó đúng (chỉ hiển thị khi học viên chọn đúng) |

#### Phương thức, hành vi chính (thực hiện qua `CourseManageService` và `EnrollmentsService`)
* `addQuizQuestion()` / `updateQuizQuestion()` / `deleteQuizQuestion()` – Thêm, sửa, xóa câu hỏi trắc nghiệm trong bài giảng và tự động đồng bộ cờ `lesson.hasQuiz`.
* `submitLessonQuiz()` – Chấm điểm toàn bộ câu hỏi của bài giảng: nếu bài có `1` câu thì yêu cầu đúng **100%**, nếu bài có từ `2` câu trở lên thì yêu cầu đạt tối thiểu **70%** số câu đúng để qua bài.

#### Quan hệ với các lớp khác
* `QuizQuestion` $N - 1$ `Lesson` (Composition – nhúng trực tiếp trong `Lesson`).
* `QuizQuestion` $1 - 0..N$ `QuizAttempt` (lưu lịch sử từng lượt trả lời của học viên qua `questionId`).

---

### 4.6. Enrollment (Đăng ký học)
* **Nguồn mã**: [enrollment.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/enrollments/schemas/enrollment.schema.ts>) (`collection: 'enrollments'`, `timestamps: true`)
* **Ý nghĩa**: Thể hiện quyền học tập và tiến độ tổng thể của một học viên đối với một khóa học. Với khóa `FREE`, bản ghi được tạo ngay khi học viên bấm "Đăng ký học". Với khóa `PRO`, bản ghi chỉ được tạo tự động sau khi `Order` được thanh toán hoàn tất (`COMPLETED`).

#### Bảng thuộc tính đầy đủ (10 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh lượt đăng ký học |
| `studentId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Học viên đăng ký khóa học (tham chiếu `User._id`) |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học được đăng ký (tham chiếu `Course._id`) |
| `enrolledAt` | `Date` | `type: Date`, `required: true`, `default: () => new Date()` | Thời điểm bắt đầu đăng ký khóa học |
| `progressPercent` | `double` | `required: true`, `min: 0`, `max: 100`, `default: 0` | Phần trăm hoàn thành khóa học (`0..100`) |
| `status` | `EnrollmentStatus` | `type: String`, `enum: Object.values(EnrollmentStatus)`, `default: EnrollmentStatus.LEARNING`, `index: true` | Trạng thái học tập: `LEARNING` (đang học) hoặc `COMPLETED` (đã hoàn thành 100%) |
| `completedAt` | `Date \| null` | `type: Date`, `default: null` | Thời điểm hoàn thành 100% các bài giảng trong khóa |
| `lastLessonId` | `ObjectId \| null` | `type: ObjectId`, `default: null` | Mã bài giảng (`Lesson._id`) học viên đang học gần nhất để mở lại đúng bài |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo bản ghi |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật tiến độ gần nhất |

*Chỉ mục (Indexes)*:
* Single-field index trên `studentId`, `courseId`, `status`.
* Unique compound index `{ studentId: 1, courseId: 1 }` đảm bảo mỗi học viên chỉ đăng ký một khóa học duy nhất một lần.

#### Phương thức, hành vi chính (thực hiện qua `EnrollmentsService`)
* `enrollCourse()` – Đăng ký trực tiếp đối với khóa `FREE` (chặn khóa `PRO`) và khởi tạo tiến độ ban đầu.
* `createEnrollmentForCompletedOrder()` – Được `OrdersService` gọi tự động ngay khi đơn hàng khóa `PRO` chuyển sang `COMPLETED`.
* `initializeEnrollment()` – Tạo bản ghi `Enrollment` cùng toàn bộ bản ghi `LessonProgress` cho các bài giảng của khóa (chỉ bài đầu tiên `UNLOCKED`, tất cả bài sau `LOCKED`).
* `completeLessonAndAdvance()` – Đánh dấu bài hiện tại `COMPLETED`, mở khóa bài kế tiếp (`UNLOCKED`), tính lại `progressPercent`; khi đạt 100% số bài thì chuyển `status` sang `COMPLETED` và gọi `CertificatesService.issueForEnrollment()` để cấp chứng chỉ tự động.
* `getCourseStudentsForManager()` – Phục vụ Giảng viên và Admin theo dõi danh sách học viên, tiến độ trung bình và mã chứng chỉ của từng học viên trong khóa.

#### Quan hệ với các lớp khác
* `Enrollment` $N - 1$ `User` (học viên) và $N - 1$ `Course` (lớp trung gian của quan hệ nhiều – nhiều giữa học viên và khóa học).
* `Enrollment` $1 - 0..N$ `LessonProgress` (Association qua `enrollmentId`).
* `Enrollment` $0..N - 0..1$ `Lesson` (Association logic qua `lastLessonId`).

---

### 4.7. LessonProgress (Tiến độ bài học)
* **Nguồn mã**: [lesson-progress.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/enrollments/schemas/lesson-progress.schema.ts>) (`collection: 'lesson_progresses'`, `timestamps: true`)
* **Ý nghĩa**: Lưu trạng thái học tập chi tiết của một học viên trên từng bài giảng cụ thể, hiện thực hóa cơ chế học tuần tự (không học nhảy bài), lưu vị trí phát video và kiểm tra điều kiện xem tối thiểu 60% thời lượng video.

#### Bảng thuộc tính đầy đủ (10 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh bản ghi tiến độ bài học |
| `enrollmentId` | `ObjectId` | `type: ObjectId`, `ref: 'Enrollment'`, `required: true`, `index: true` | Lượt đăng ký học liên quan (tham chiếu `Enrollment._id`) |
| `lessonId` | `ObjectId` | `type: ObjectId`, `required: true`, `index: true` | Mã bài giảng tương ứng (tham chiếu logic `Lesson._id` trong `Course`) |
| `status` | `LessonStatus` | `type: String`, `enum: Object.values(LessonStatus)`, `default: LessonStatus.LOCKED`, `index: true` | Trạng thái mở khóa tuần tự: `LOCKED`, `UNLOCKED`, `COMPLETED` |
| `lastPositionSec` | `int` | `required: true`, `min: 0`, `default: 0` | Vị trí giây video đang xem gần nhất để phát tiếp khi học viên quay lại |
| `watchedSeconds` | `int` | `required: true`, `min: 0`, `default: 0` | Số giây video lớn nhất học viên đã theo dõi (dùng đối chiếu ngưỡng 60% thời lượng bài) |
| `watchedFully` | `boolean` | `required: true`, `default: false` | `true` khi `watchedSeconds >= Math.ceil(duration * 0.6)` (hoặc khi hoàn thành bài đọc không có video) |
| `quizPassed` | `boolean` | `required: true`, `default: false` | `true` khi đã vượt qua bài trắc nghiệm (hoặc tự động `true` nếu bài không có trắc nghiệm và đã `watchedFully`) |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo bản ghi tiến độ |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật tiến độ gần nhất |

*Chỉ mục (Indexes)*:
* Single-field index trên `enrollmentId`, `lessonId`, `status`.
* Unique compound index `{ enrollmentId: 1, lessonId: 1 }`.

#### Phương thức, hành vi chính (thực hiện qua `EnrollmentsService`)
* `ensureLessonProgressMap()` – Đồng bộ tự động bảng tiến độ ngay cả khi khóa học được giảng viên bổ sung thêm bài giảng mới sau khi học viên đã đăng ký.
* `updateLessonProgress()` – Cập nhật `lastPositionSec`, `watchedSeconds`; tự động bật `watchedFully = true` khi đạt $\ge 60\%$ thời lượng video; nếu bài không có quiz thì tự động hoàn thành bài và mở khóa bài tiếp theo.

#### Quan hệ với các lớp khác
* `LessonProgress` $N - 1$ `Enrollment` (Association qua `enrollmentId`).
* `LessonProgress` $N - 1$ `Lesson` (Association logic qua `lessonId`).

---

### 4.8. Order (Đơn hàng mua khóa học PRO)
* **Nguồn mã**: [order.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/orders/schemas/order.schema.ts>) (`collection: 'orders'`, `timestamps: true`)
* **Ý nghĩa**: Quản lý đơn hàng mua khóa học `PRO` tích hợp cổng thanh toán VietQR tự động **payOS API v2**. Lưu bản sao (snapshot) thông tin giá, mã giảm giá và toàn bộ thông tin liên kết thanh toán VietQR tại thời điểm đặt mua.

#### Bảng thuộc tính đầy đủ (32 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh đơn hàng |
| `orderCode` | `String` | `type: String`, `required: true`, `unique: true`, `uppercase: true`, `trim: true`, `index: true` | Mã đơn hàng nội bộ duy nhất (`DH` + 6 ký tự chữ/số in hoa, ví dụ `DH9K2M4P`) |
| `payosOrderCode` | `number` | `type: Number`, `required: true`, `unique: true`, `index: true` | Mã đơn hàng số nguyên duy nhất (12 chữ số) dùng để giao tiếp với API cổng payOS |
| `studentId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Học viên đặt mua khóa học (tham chiếu `User._id`) |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học `PRO` được đặt mua (tham chiếu `Course._id`) |
| `originalPrice` | `double` | `type: Number`, `required: true`, `min: 0` | Bản sao giá gốc của khóa học tại thời điểm tạo đơn (VND) |
| `discountPrice` | `double \| null` | `type: Number`, `default: null`, `min: 0` | Bản sao giá ưu đãi của khóa học tại thời điểm tạo đơn (`null` nếu không có) |
| `couponCode` | `String \| null` | `type: String`, `default: null`, `uppercase: true`, `trim: true` | Mã giảm giá đã áp dụng (mã phát hành từ DB, `TEST2K` kiểm thử hoặc `null`) |
| `campaignId` | `ObjectId \| null` | `ref: CouponCampaign`, `default: null` | Chương trình áp dụng; null nếu không dùng mã DB |
| `couponId` | `ObjectId \| null` | `ref: CouponCode`, `default: null` | Mã con áp dụng; null nếu không dùng mã DB |
| `couponSnapshot` | `Record<String, unknown> \| null` | Mongoose Mixed, `default: null` | Bản sao chính sách tại lúc tạo đơn; cấu trúc CouponSnapshot |
| `paymentReviewReason` | `String \| null` | `default: null` | Lý do cần đối soát, ví dụ nhận tiền sau khi lượt mã đã trả |
| `discountAmount` | `double` | `type: Number`, `required: true`, `min: 0`, `default: 0` | Số tiền được giảm thêm từ mã giảm giá (VND) |
| `finalAmount` | `double` | `type: Number`, `required: true`, `min: 0` | Tổng số tiền thực tế phải thanh toán (tối thiểu `2.000đ` theo chuẩn payOS) |
| `status` | `OrderStatus` | `type: String`, `enum: Object.values(OrderStatus)`, `default: OrderStatus.PENDING`, `index: true` | Trạng thái đơn hàng: `PENDING`, `COMPLETED`, `CANCELLED`, `EXPIRED` |
| `paymentMethod` | `PaymentMethod` | `type: String`, `enum: Object.values(PaymentMethod)`, `default: PaymentMethod.PAYOS_VIETQR` | Phương thức thanh toán: `PAYOS_VIETQR`, `SIMULATION`, `MANUAL` |
| `paymentLinkId` | `String \| null` | `type: String`, `default: null` | Mã định danh link thanh toán do cổng payOS cấp |
| `checkoutUrl` | `String \| null` | `type: String`, `default: null` | URL trang thanh toán trực tuyến trên hệ thống payOS |
| `qrCode` | `String \| null` | `type: String`, `default: null` | Chuỗi dữ liệu EMVCo VietQR gốc trả về từ payOS |
| `qrImageUrl` | `String \| null` | `type: String`, `default: null` | Đường dẫn ảnh mã VietQR (`https://img.vietqr.io/image/...`) hiển thị trên giao diện |
| `bankBin` | `String \| null` | `type: String`, `default: null` | Mã BIN ngân hàng thụ hưởng (ví dụ `970422`) |
| `bankName` | `String \| null` | `type: String`, `default: null` | Tên ngân hàng thụ hưởng (ví dụ `MB Bank (Ngân hàng Quân đội)`) |
| `accountNumber` | `String \| null` | `type: String`, `default: null` | Số tài khoản ngân hàng nhận thanh toán |
| `accountName` | `String \| null` | `type: String`, `default: null` | Tên chủ tài khoản nhận thanh toán |
| `transferDescription` | `String \| null` | `type: String`, `default: null` | Nội dung chuyển khoản định danh đơn (`NEXTCODE <orderCode>`) |
| `transactionReference` | `String \| null` | `type: String`, `default: null` | Mã tham chiếu giao dịch thanh toán khi đơn hoàn tất |
| `expiresAt` | `Date` | `type: Date`, `required: true`, `index: true` | Thời điểm hết hạn chờ thanh toán (mặc định 15 phút kể từ lúc tạo đơn) |
| `paidAt` | `Date \| null` | `type: Date`, `default: null` | Thời điểm đơn hàng được xác nhận thanh toán thành công |
| `cancelledAt` | `Date \| null` | `type: Date`, `default: null` | Thời điểm đơn hàng bị hủy hoặc chuyển sang quá hạn |
| `cancelReason` | `String \| null` | `type: String`, `default: null` | Lý do hủy hoặc quá hạn thanh toán |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm khởi tạo đơn hàng |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật đơn hàng gần nhất |

*Chỉ mục (Indexes)*:
* Unique index trên `orderCode` và `payosOrderCode`.
* Single-field index trên `studentId`, `courseId`, `status`, `expiresAt`.
* Compound indexes: `{ studentId: 1, createdAt: -1 }`, `{ studentId: 1, courseId: 1, status: 1 }`, `{ status: 1, expiresAt: 1 }`.

#### Phương thức, hành vi chính (thực hiện qua `OrdersService` và `PayosService`)
* `previewCheckout()` – Tính toán giá tiền và kiểm tra điều kiện áp dụng mã giảm giá hoàn toàn ở phía Server.
* `createOrder()` – Tái sử dụng đơn `PENDING` còn hạn nếu cùng số tiền/mã giảm giá, hoặc hủy đơn chờ cũ để khởi tạo đơn mới và gọi `PayosService.createPaymentLink()` lấy mã VietQR.
* `syncOrderPayment()` / `handlePayosWebhook()` – Đồng bộ chủ động từ API payOS hoặc nhận Webhook biến động số dư có xác thực chữ ký HMAC-SHA256 để hoàn tất đơn hàng tự động.
* `simulateOrderPayment()` / `confirmOrderManually()` – Hỗ trợ giả lập thanh toán khi demo (chỉ bật ngoài môi trường Production) và xác nhận thủ công dành cho Admin/Kế toán.
* `cancelOrder()` – Hủy đơn hàng đang chờ và hủy link thanh toán tương ứng trên payOS.

#### Quan hệ với các lớp khác
* `Order` $N - 1$ `User` (học viên mua) và $N - 1$ `Course` (khóa học `PRO`).
* `Order` $1 - 0..N$ `PaymentTransaction` (lịch sử giao dịch gắn với đơn).

---


Bổ sung quan hệ: mỗi Order có 0..1 CouponCampaign, 0..1 CouponCode và 0..1 CouponRedemption; Redemption.orderId unique. Order chứa bản sao CouponSnapshot tùy chọn. Khi có paymentReviewReason do lượt mã đã trả, luồng hoàn tất dừng trước khi cấp quyền học; không mô tả như đã có API bỏ qua đối soát/hoàn tiền tự động.

### 4.9. PaymentTransaction (Giao dịch thanh toán)
* **Nguồn mã**: [payment-transaction.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/orders/schemas/payment-transaction.schema.ts>) (`collection: 'payment_transactions'`, `timestamps: true`)
* **Ý nghĩa**: Ghi nhận từng giao dịch thanh toán thực tế (từ Webhook/API payOS, giả lập demo hoặc xác nhận thủ công), đồng thời lưu dữ liệu thô (`rawPayload`) và thông tin tài khoản đối ứng để phục vụ đối soát doanh thu và chống xử lý trùng giao dịch.

#### Bảng thuộc tính đầy đủ (17 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh bản ghi giao dịch |
| `orderId` | `ObjectId` | `type: ObjectId`, `ref: 'Order'`, `required: true`, `index: true` | Đơn hàng liên quan (tham chiếu `Order._id`) |
| `orderCode` | `String` | `type: String`, `required: true`, `index: true` | Mã đơn hàng nội bộ (`DHxxxxxx`) |
| `payosOrderCode` | `number` | `type: Number`, `required: true`, `index: true` | Mã đơn hàng số nguyên trên cổng payOS |
| `studentId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Học viên thực hiện thanh toán (tham chiếu `User._id`) |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học được thanh toán (tham chiếu `Course._id`) |
| `amount` | `double` | `type: Number`, `required: true`, `min: 0` | Số tiền giao dịch thực nhận (VND) |
| `reference` | `String` | `type: String`, `required: true`, `unique: true`, `trim: true`, `index: true` | Mã tham chiếu giao dịch duy nhất dùng để chống xử lý trùng lặp |
| `provider` | `String` | `type: String`, `enum: ['PAYOS', 'SIMULATION', 'MANUAL']`, `required: true` | Nguồn xác nhận giao dịch: `'PAYOS'`, `'SIMULATION'`, `'MANUAL'` |
| `status` | `String` | `type: String`, `enum: ['SUCCESS', 'IGNORED', 'FAILED']`, `default: 'SUCCESS'` | Trạng thái xử lý giao dịch: `'SUCCESS'`, `'IGNORED'`, `'FAILED'` |
| `counterAccountBankId` | `String \| null` | `type: String`, `default: null` | Mã ngân hàng đối ứng của tài khoản người chuyển tiền |
| `counterAccountName` | `String \| null` | `type: String`, `default: null` | Tên chủ tài khoản đối ứng người chuyển tiền |
| `counterAccountNumber` | `String \| null` | `type: String`, `default: null` | Số tài khoản đối ứng người chuyển tiền |
| `transactionDateTime` | `String \| null` | `type: String`, `default: null` | Thời gian phát sinh giao dịch từ ngân hàng/payOS |
| `rawPayload` | `Record<String, unknown>` | `type: MongooseSchema.Types.Mixed`, `default: {}` | Dữ liệu Mixed lưu toàn bộ payload gốc từ Webhook/API payOS hoặc metadata xác nhận thủ công |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo bản ghi giao dịch |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật bản ghi gần nhất |

*Chỉ mục (Indexes)*:
* Unique index trên `reference`.
* Single-field index trên `orderId`, `orderCode`, `payosOrderCode`, `studentId`, `courseId`.
* Compound index `{ studentId: 1, createdAt: -1 }`.

#### Phương thức, hành vi chính (thực hiện qua `OrdersService`)
* `recordTransactionIfNotExists()` – Kiểm tra `reference` và lưu giao dịch với trạng thái tương ứng (`'FAILED'` nếu số tiền chuyển khoản thấp hơn `order.finalAmount`, `'SUCCESS'` khi khớp đủ số tiền).

#### Quan hệ với các lớp khác
* `PaymentTransaction` $N - 1$ `Order`, $N - 1$ `User` (học viên) và $N - 1$ `Course`.

---

### 4.10. Certificate (Chứng chỉ hoàn thành khóa học)
* **Nguồn mã**: [certificate.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/certificates/schemas/certificate.schema.ts>) (`collection: 'certificates'`, `timestamps: true`)
* **Ý nghĩa**: Chứng chỉ điện tử được cấp tự động ngay khi học viên hoàn thành 100% bài giảng và bài trắc nghiệm của một khóa học (`FREE` hoặc `PRO`). Mỗi chứng chỉ có mã số định danh duy nhất và đường dẫn mã QR để tra cứu, xác thực công khai.

#### Bảng thuộc tính đầy đủ (10 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh chứng chỉ |
| `certificateCode` | `String` | `required: true`, `unique: true`, `trim: true`, `uppercase: true`, `index: true` | Mã số chứng chỉ duy nhất (định dạng `NC-YYYY-XXXXXXXX`) |
| `studentId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Học viên được cấp chứng chỉ (tham chiếu `User._id`) |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học đã hoàn thành (tham chiếu `Course._id`) |
| `issuedAt` | `Date` | `type: Date`, `required: true`, `default: () => new Date()` | Thời điểm cấp chứng chỉ |
| `qrCode` | `String` | `required: true`, `trim: true` | Đường dẫn xác thực công khai gắn với mã QR (`/certificates/verify/<certificateCode>`) |
| `fileUrl` | `String \| null` | `type: String`, `default: null` | Đường dẫn tệp chứng chỉ tĩnh (mặc định `null`, giao diện kết xuất trực tiếp) |
| `status` | `CertificateStatus` | `type: String`, `enum: Object.values(CertificateStatus)`, `default: CertificateStatus.VALID`, `index: true` | Trạng thái hiệu lực của chứng chỉ: `VALID` hoặc `REVOKED` |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo bản ghi |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật bản ghi gần nhất |

*Chỉ mục (Indexes)*:
* Unique index trên `certificateCode`.
* Single-field index trên `studentId`, `courseId`, `status`.
* Unique compound index `{ studentId: 1, courseId: 1 }`.

#### Phương thức, hành vi chính (thực hiện qua `CertificatesService`)
* `issueForEnrollment()` – Kiểm tra chứng chỉ hiện có hoặc sinh mã `NC-YYYY-XXXXXXXX` mới (chống trùng lặp) và cấp chứng chỉ khi `Enrollment` hoàn thành.
* `getMyCertificates()` – Lấy danh sách chứng chỉ của học viên kèm tên khóa học và tên giảng viên.
* `verifyByCode()` – API tra cứu công khai (`@Public()`) kiểm tra tính hợp lệ của chứng chỉ theo mã số.

#### Quan hệ với các lớp khác
* `Certificate` $N - 1$ `User` (học viên) và $N - 1$ `Course` (mỗi cặp học viên – khóa học có tối đa 1 chứng chỉ).

---

### 4.11. LessonComment (Bình luận hỏi đáp bài giảng)
* **Nguồn mã**: [lesson-comment.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/schemas/lesson-comment.schema.ts>) (`collection: 'lesson_comments'`, `timestamps: true`)
* **Ý nghĩa**: Lớp thực thể đại diện cho toàn bộ hoạt động hỏi đáp, thảo luận dưới từng bài giảng. Thay vì tách riêng hai bảng `Question` và `Answer`, hệ thống sử dụng cấu trúc tự tham chiếu thông qua `parentId`: bản ghi có `parentId = null` là câu hỏi/bình luận gốc, bản ghi có `parentId != null` là câu trả lời phản hồi trong luồng thảo luận đó.

#### Bảng thuộc tính đầy đủ (14 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh bình luận hỏi đáp |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học chứa bài giảng (tham chiếu `Course._id`) |
| `lessonId` | `ObjectId` | `type: ObjectId`, `required: true`, `index: true` | Bài giảng có bình luận (tham chiếu logic `Lesson._id`) |
| `parentId` | `ObjectId \| null` | `type: ObjectId`, `ref: 'LessonComment'`, `default: null`, `index: true` | Tự tham chiếu `LessonComment._id`: `null` với câu hỏi gốc, khác `null` với câu trả lời |
| `replyToUser` | `CommentReplyToUser \| null` | `type: CommentReplyToUserSchema`, `default: null` | Subdocument lưu thông tin người được phản hồi trực tiếp (`userId`, `fullName`) |
| `authorId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Tác giả đăng bình luận (tham chiếu `User._id`) |
| `content` | `String` | `type: String`, `required: true`, `trim: true`, `maxlength: 2000` | Nội dung câu hỏi hoặc câu trả lời (tối đa `2000` ký tự) |
| `visibilityStatus` | `CommentVisibilityStatus` | `type: String`, `enum: Object.values(CommentVisibilityStatus)`, `default: CommentVisibilityStatus.VISIBLE`, `index: true` | Trạng thái hiển thị: `VISIBLE` (công khai) hoặc `HIDDEN` (đã ẩn do vi phạm) |
| `moderationNote` | `String \| null` | `type: String`, `default: null` | Ghi chú của Giảng viên hoặc Admin khi ẩn bình luận vi phạm |
| `violationRecorded` | `boolean` | `type: Boolean`, `default: false` | Đánh dấu đã cộng `+1` lần vi phạm vào `User.violationCount` cho bình luận này hay chưa |
| `reactions` | `List<CommentReaction>` | `type: [CommentReactionSchema]`, `default: []` | Danh sách lượt thả cảm xúc (`LIKE`, `LOVE`, `CARE`, `HAHA`, `WOW`, `SAD`, `ANGRY`) nhúng trong bình luận |
| `reports` | `List<CommentReport>` | `type: [CommentReportSchema]`, `default: []` | Danh sách lượt báo cáo nhanh nhúng trong bình luận |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm đăng bình luận |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật bình luận gần nhất |

*Chỉ mục (Indexes)*:
* Single-field index trên `courseId`, `lessonId`, `parentId`, `authorId`, `visibilityStatus`.
* Compound index `{ courseId: 1, lessonId: 1, parentId: 1, createdAt: -1 }`.

#### Phương thức, hành vi chính (thực hiện qua `QuestionsService`)
* `verifyLessonDiscussionAccess()` – Kiểm tra quyền truy cập thảo luận: học viên phải có `Enrollment` và bài học đó đã mở khóa (`status !== LOCKED`); Giảng viên phụ trách khóa học hoặc Admin có quyền điều phối (`isCourseModerator = true`).
* `listLessonComments()` / `createLessonComment()` / `deleteComment()` – Hiển thị cây thảo luận 2 cấp, đăng câu hỏi/phản hồi (kiểm tra hạn cấm `commentBannedUntil`) và xóa bình luận.
* `toggleCommentReaction()` – Thả, đổi hoặc gỡ cảm xúc trên bình luận.
* `reportComment()` – Ghi nhận báo cáo vi phạm và đẩy vào hàng đợi `Report`.

#### Quan hệ với các lớp khác
* `LessonComment` $N - 1$ `Course`, $N - 1$ `Lesson` và $N - 1$ `User` (tác giả).
* `LessonComment` $0..1 - 0..N$ `LessonComment` (tự tham chiếu cha – con qua `parentId`).
* `LessonComment` nhúng (Composition) `CommentReplyToUser` ($0..1$), `CommentReaction` ($0..N$) và `CommentReport` ($0..N$).

---

## 5. Chi tiết các lớp phụ và cấu trúc bổ trợ (các lớp cũ và phần bổ sung)

### 5.1. Otp (Mã xác thực dùng một lần)
* **Nguồn mã**: [otp.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/auth/schemas/otp.schema.ts>) (`collection: 'otps'`, `timestamps: true`)
* **Ý nghĩa**: Lưu mã OTP 6 chữ số (đã băm bằng Argon2) gửi qua email khi đăng ký tài khoản hoặc đặt lại mật khẩu, có giới hạn thời gian sống (5 phút), giới hạn số lần nhập sai (tối đa 5 lần) và thời gian chờ gửi lại (cooldown 60 giây).

#### Bảng thuộc tính đầy đủ (10 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh bản ghi OTP |
| `email` | `String` | `required: true`, `lowercase: true`, `trim: true`, `index: true` | Địa chỉ email nhận mã xác thực |
| `codeHash` | `String` | `required: true` | Mã OTP 6 chữ số đã được băm bằng Argon2 |
| `purpose` | `OtpPurpose` | `required: true`, `type: String`, `enum: Object.values(OtpPurpose)` | Mục đích sử dụng mã OTP: `REGISTER` hoặc `RESET_PASSWORD` |
| `expiresAt` | `Date` | `required: true` | Thời điểm hết hạn mã OTP (mặc định 5 phút kể từ khi sinh) |
| `failedAttempts` | `int` | `default: 0` | Số lần nhập sai liên tiếp (đạt ngưỡng 5 lần sẽ khóa mã) |
| `lastSentAt` | `Date` | `default: Date.now` | Thời điểm gửi gần nhất để kiểm tra cooldown 60 giây khi yêu cầu gửi lại |
| `isUsed` | `boolean` | `default: false` | Đánh dấu mã OTP đã được sử dụng thành công hay chưa |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo bản ghi |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật bản ghi |

*Chỉ mục (Indexes)*: Single-field index trên `email`; compound index `{ email: 1, purpose: 1 }`.  
*Quan hệ*: Đối chiếu người dùng bằng `email` trong `AuthService`; không lưu khóa ngoại `userId`.

---

### 5.2. RefreshToken (Phiên làm mới xác thực)
* **Nguồn mã**: [refresh-token.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/auth/schemas/refresh-token.schema.ts>) (`collection: 'refreshtokens'`, `timestamps: true`)
* **Ý nghĩa**: Lưu trữ bản băm của Refresh Token cấp cho người dùng khi đăng nhập, phục vụ cơ chế xoay vòng token (Token Rotation) và phát hiện hành vi đánh cắp/tái sử dụng token đã thu hồi.

#### Bảng thuộc tính đầy đủ (7 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh bản ghi phiên |
| `userId` | `ObjectId` | `type: Types.ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Người dùng sở hữu phiên đăng nhập (tham chiếu `User._id`) |
| `tokenHash` | `String` | `required: true`, `index: true` | Chuỗi Refresh Token ngẫu nhiên 80 ký tự hex đã được băm bằng Argon2 |
| `expiresAt` | `Date` | `required: true` | Thời điểm hết hạn phiên (mặc định 7 ngày) |
| `isRevoked` | `boolean` | `default: false` | Trạng thái thu hồi (`true` khi đã xoay vòng, đăng xuất, đổi mật khẩu, đổi quyền hoặc khóa tài khoản) |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cấp phiên |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật trạng thái thu hồi |

*Chỉ mục (Indexes)*: Single-field index trên `userId` và `tokenHash`.  
*Quan hệ*: `RefreshToken` $N - 1$ `User`.

---

### 5.3. Category (Danh mục lĩnh vực khóa học)
* **Nguồn mã**: [category.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/schemas/category.schema.ts>) (`collection: 'categories'`, `timestamps: true`)
* **Ý nghĩa**: Phân loại các khóa học theo lĩnh vực chuyên môn (ví dụ: Lập trình Web, Khoa học dữ liệu, Ngôn ngữ lập trình...), dùng để lọc khóa học trên trang danh sách và chọn sở thích của học viên.

#### Bảng thuộc tính đầy đủ (4 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh danh mục lĩnh vực |
| `name` | `String` | `required: true`, `unique: true`, `trim: true` | Tên danh mục lĩnh vực duy nhất |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo danh mục |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật danh mục |

*Chỉ mục (Indexes)*: Unique index trên `name`.  
*Quan hệ*: `Category` $0..1 - 0..N$ `Course`.

---

### 5.4. QuizAttempt (Lịch sử lượt trả lời trắc nghiệm)
* **Nguồn mã**: [quiz-attempt.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/enrollments/schemas/quiz-attempt.schema.ts>) (`collection: 'quiz_attempts'`, `timestamps: false`)
* **Ý nghĩa**: Lưu vết từng câu trả lời của học viên trong mỗi lần nộp bài trắc nghiệm để phục vụ thống kê và đối chiếu lịch sử học tập.

#### Bảng thuộc tính đầy đủ (6 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh lượt trả lời |
| `studentId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Học viên làm bài trắc nghiệm (tham chiếu `User._id`) |
| `questionId` | `ObjectId` | `type: ObjectId`, `required: true`, `index: true` | Câu hỏi trắc nghiệm được trả lời (tham chiếu logic `QuizQuestion._id`) |
| `selectedOption` | `int` | `required: true`, `min: 0` | Chỉ số phương án mà học viên đã chọn (`0-based`) |
| `isCorrect` | `boolean` | `required: true` | Kết quả chấm (`true` nếu `selectedOption === correctOption`) |
| `attemptedAt` | `Date` | `type: Date`, `required: true`, `default: () => new Date()` | Thời điểm học viên nộp câu trả lời |

*Chỉ mục (Indexes)*: Single-field index trên `studentId`, `questionId`; compound index `{ studentId: 1, questionId: 1, attemptedAt: -1 }`.  
*Quan hệ*: `QuizAttempt` $N - 1$ `User`; `QuizAttempt` $N - 1$ `QuizQuestion`.

---

### 5.5. CourseReview (Đánh giá khóa học)
* **Nguồn mã**: [course-review.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/reviews/schemas/course-review.schema.ts>) (`collection: 'course_reviews'`, `timestamps: true`)
* **Ý nghĩa**: Lưu đánh giá từ 1 đến 5 sao kèm nhận xét của học viên đã hoàn thành 100% khóa học. Hệ thống ưu tiên hiển thị các đánh giá có nhận xét chữ lên đầu và tự động tính lại `Course.avgRating` từ các đánh giá có `visibilityStatus = VISIBLE`.

#### Bảng thuộc tính đầy đủ (12 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh đánh giá khóa học |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học được đánh giá (tham chiếu `Course._id`) |
| `studentId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Học viên gửi đánh giá (tham chiếu `User._id`) |
| `rating` | `int` | `required: true`, `min: 1`, `max: 5` | Số sao chấm từ `1` đến `5` |
| `comment` | `String` | `type: String`, `default: ''`, `trim: true`, `maxlength: 2000` | Nội dung nhận xét bằng văn bản (tùy chọn, tối đa `2000` ký tự) |
| `hasComment` | `boolean` | `type: Boolean`, `default: false`, `index: true` | Cờ đánh dấu đánh giá có nội dung chữ (`comment.length > 0`) để ưu tiên sắp xếp |
| `visibilityStatus` | `CommentVisibilityStatus` | `type: String`, `enum: Object.values(CommentVisibilityStatus)`, `default: CommentVisibilityStatus.VISIBLE`, `index: true` | Trạng thái hiển thị: `VISIBLE` (công khai) hoặc `HIDDEN` (đã ẩn khi xử lý vi phạm) |
| `moderationNote` | `String \| null` | `type: String`, `default: null` | Ghi chú kiểm duyệt khi đánh giá bị ẩn |
| `violationRecorded` | `boolean` | `type: Boolean`, `default: false` | Đánh dấu đã cộng `+1` vi phạm cho tác giả đánh giá này hay chưa |
| `reports` | `List<CommentReport>` | `type: [CommentReportSchema]`, `default: []` | Danh sách lượt báo cáo vi phạm nhúng trong đánh giá |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo đánh giá |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm chỉnh sửa đánh giá gần nhất |

*Chỉ mục (Indexes)*:
* Unique compound index `{ courseId: 1, studentId: 1 }` (mỗi học viên có tối đa 1 đánh giá cho mỗi khóa học).
* Compound index `{ courseId: 1, visibilityStatus: 1, hasComment: -1, createdAt: -1 }`.  
*Quan hệ*: `CourseReview` $N - 1$ `Course`; `CourseReview` $N - 1$ `User`; nhúng `CommentReport` ($0..N$) và liên kết với `Report` khi bị báo cáo.

---

### 5.6. Report (Báo cáo vi phạm và kiểm duyệt 2 tuyến)
* **Nguồn mã**: [report.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/schemas/report.schema.ts>) (`collection: 'reports'`, `timestamps: true`)
* **Ý nghĩa**: Quản lý hàng đợi kiểm duyệt nội dung cộng đồng theo mô hình **2 tuyến**:
  * **Tuyến 1 (Giảng viên phụ trách khóa học)**: Xử lý các báo cáo ở trạng thái `PENDING` đối với học viên trong khóa học của mình (có thể Bỏ qua `DISMISS`, Xóa & nhắc nhở `DELETE_AND_REMIND`, hoặc Chuyển cấp lên Admin `ESCALATE`).
  * **Tuyến 2 (Admin hệ thống)**: Xử lý các báo cáo ở trạng thái `ESCALATED` (do Giảng viên chuyển lên hoặc báo cáo nhắm vào chính Giảng viên/Admin), có thêm quyền Áp dụng hình phạt lũy tiến `APPLY_PENALTY`.

#### Bảng thuộc tính đầy đủ (16 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh báo cáo vi phạm |
| `reporterId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Người dùng gửi báo cáo (tham chiếu `User._id`) |
| `targetType` | `ReportTargetType` | `type: String`, `enum: Object.values(ReportTargetType)`, `required: true`, `index: true` | Loại đối tượng bị báo cáo: `QUESTION`, `ANSWER` hoặc `REVIEW` |
| `targetId` | `ObjectId` | `type: ObjectId`, `required: true`, `index: true` | Mã định danh đa hình của `LessonComment._id` hoặc `CourseReview._id` bị báo cáo |
| `targetAuthorId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Tác giả của nội dung bị báo cáo (tham chiếu `User._id`) |
| `courseId` | `ObjectId` | `type: ObjectId`, `ref: 'Course'`, `required: true`, `index: true` | Khóa học xảy ra báo cáo (tham chiếu `Course._id`) |
| `lessonId` | `ObjectId \| null` | `type: ObjectId`, `default: null`, `index: true` | Bài giảng liên quan (`null` nếu là báo cáo `REVIEW`) |
| `reason` | `String` | `type: String`, `required: true`, `trim: true`, `maxlength: 500` | Lý do báo cáo vi phạm (tối đa `500` ký tự) |
| `status` | `ReportStatus` | `type: String`, `enum: Object.values(ReportStatus)`, `default: ReportStatus.PENDING`, `index: true` | Trạng thái xử lý: `PENDING`, `ESCALATED`, `RESOLVED`, `DISMISSED` |
| `escalatedToAdmin` | `boolean` | `type: Boolean`, `default: false`, `index: true` | Cờ đánh dấu báo cáo thuộc thẩm quyền hàng đợi của Admin |
| `resolvedBy` | `ObjectId \| null` | `type: ObjectId`, `ref: 'User'`, `default: null` | Giảng viên hoặc Admin đã xử lý báo cáo (tham chiếu `User._id`) |
| `resolvedAt` | `Date \| null` | `type: Date`, `default: null` | Thời điểm hoàn tất xử lý báo cáo |
| `actionTaken` | `ReportActionType \| null` | `type: String`, `enum: Object.values(ReportActionType)`, `default: null` | Quyết định xử lý: `DISMISS`, `DELETE_AND_REMIND`, `ESCALATE`, `APPLY_PENALTY` |
| `moderationNote` | `String \| null` | `type: String`, `default: null` | Ghi chú phản hồi của người kiểm duyệt |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo báo cáo |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật báo cáo gần nhất |

*Chỉ mục (Indexes)*:
* Single-field index trên `reporterId`, `targetType`, `targetId`, `targetAuthorId`, `courseId`, `lessonId`, `status`, `escalatedToAdmin`.
* Compound indexes: `{ courseId: 1, status: 1, createdAt: -1 }`, `{ status: 1, escalatedToAdmin: 1, createdAt: -1 }`.  
*Quan hệ*: `Report` $N - 1$ `User` (người báo cáo, tác giả bị báo cáo, người xử lý); `Report` $N - 1$ `Course`; tham chiếu đa hình tới `LessonComment` hoặc `CourseReview` qua `(targetType, targetId)`.

---

### 5.7. Notification (Thông báo người dùng)
* **Nguồn mã**: [notification.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/schemas/notification.schema.ts>) (`collection: 'notifications'`, `timestamps: true`)
* **Ý nghĩa**: Lưu thông báo gửi tới người dùng (hiển thị tại biểu tượng chuông trên thanh điều hướng), bao gồm thông báo nhắc nhở/cảnh cáo khi bình luận hoặc đánh giá vi phạm tiêu chuẩn cộng đồng và thông báo phản hồi kết quả xử lý cho người đã gửi báo cáo.

#### Bảng thuộc tính đầy đủ (10 thuộc tính)
| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Khóa chính tự động của MongoDB | Mã định danh thông báo |
| `recipientId` | `ObjectId` | `type: ObjectId`, `ref: 'User'`, `required: true`, `index: true` | Người nhận thông báo (tham chiếu `User._id`) |
| `type` | `NotificationType` | `type: String`, `enum: Object.values(NotificationType)`, `required: true` | Loại thông báo: `MODERATION_REMINDER`, `MODERATION_WARNING`, `MODERATION_RESTORED`, `REPORT_RESULT` |
| `title` | `String` | `type: String`, `required: true`, `trim: true` | Tiêu đề thông báo |
| `message` | `String` | `type: String`, `required: true`, `trim: true` | Nội dung chi tiết của thông báo |
| `courseId` | `ObjectId \| null` | `type: ObjectId`, `ref: 'Course'`, `default: null` | Khóa học liên quan để điều hướng nhanh (tham chiếu `Course._id`) |
| `lessonId` | `ObjectId \| null` | `type: ObjectId`, `default: null` | Bài giảng liên quan để điều hướng nhanh |
| `isRead` | `boolean` | `type: Boolean`, `default: false`, `index: true` | Trạng thái đã đọc (`false` = chưa đọc, `true` = đã đọc) |
| `createdAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm tạo thông báo |
| `updatedAt` | `Date` | Tự động sinh bởi `@Schema({ timestamps: true })` | Thời điểm cập nhật trạng thái đọc |

*Chỉ mục (Indexes)*: Single-field index trên `recipientId`, `isRead`; compound index `{ recipientId: 1, isRead: 1, createdAt: -1 }`.  
*Quan hệ*: `Notification` $N - 1$ `User`; $N - 0..1$ `Course`; $N - 0..1$ `Lesson`.

---

### 5.8. Các lớp con nhúng (Embedded Subdocuments) & Cấu trúc quy tắc dịch vụ (4 cấu trúc cũ – Bảng thuộc tính)

#### 5.8.1. `ViolationHistoryItem` (Cấu trúc nhúng trong `User.violationHistory`)
* **Nguồn mã**: [user.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/users/schemas/user.schema.ts>) (`_id: false`)
* **Ý nghĩa**: Lưu vết chi tiết từng lần tài khoản bị Giảng viên hoặc Admin xác nhận vi phạm tiêu chuẩn cộng đồng.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `reportId` | `ObjectId` | `type: MongooseSchema.Types.ObjectId` | Mã báo cáo vi phạm (`Report._id`) dẫn tới quyết định xử lý |
| `commentId` | `ObjectId` | `type: MongooseSchema.Types.ObjectId` | Mã bình luận (`LessonComment._id`) hoặc đánh giá (`CourseReview._id`) vi phạm |
| `courseId` | `ObjectId` | `type: MongooseSchema.Types.ObjectId` | Mã khóa học (`Course._id`) nơi phát sinh nội dung vi phạm |
| `reason` | `String` | `type: String` | Lý do vi phạm được ghi nhận từ báo cáo |
| `actionTaken` | `String` | `type: String` | Mã hành động xử lý đã áp dụng (`DELETE_AND_REMIND` hoặc `APPLY_PENALTY`) |
| `penaltySummary` | `String` | `type: String` | Mô tả hình thức kỷ luật (ví dụ: `"Nhắc nhở vi phạm"`, `"Cấm bình luận 24 giờ"`, `"Đình chỉ tài khoản..."`) |
| `resolvedBy` | `ObjectId` | `type: MongooseSchema.Types.ObjectId` | Mã người kiểm duyệt (`User._id` của Giảng viên hoặc Admin) đã xử lý |
| `resolvedAt` | `Date` | `type: Date` | Thời điểm hoàn tất xử lý vi phạm |

*Quan hệ*: Nhúng trực tiếp (Composition) trong `User.violationHistory` ($1 - 0..N$).

---

#### 5.8.2. `CommentReplyToUser` (Subdocument nhúng trong `LessonComment.replyToUser`)
* **Nguồn mã**: [lesson-comment.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/schemas/lesson-comment.schema.ts>) (`@Schema({ _id: false })`)
* **Ý nghĩa**: Lưu thông tin định danh người dùng được nhắc tên (`@fullName`) khi phản hồi nối tiếp trong một luồng câu trả lời dưới bài giảng.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | `type: MongooseSchema.Types.ObjectId`, `ref: 'User'`, `required: true` | Mã người dùng được phản hồi (tham chiếu `User._id`) |
| `fullName` | `String` | `type: String`, `required: true`, `trim: true` | Họ và tên hiển thị của người dùng được phản hồi |

*Quan hệ*: Nhúng trực tiếp (Composition) trong `LessonComment.replyToUser` ($1 - 0..1$); tham chiếu `User` ($N - 1$).

---

#### 5.8.3. `CommentReaction` (Subdocument nhúng trong `LessonComment.reactions`)
* **Nguồn mã**: [lesson-comment.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/schemas/lesson-comment.schema.ts>) (`@Schema({ _id: false })`)
* **Ý nghĩa**: Lưu một lượt bày tỏ cảm xúc của người dùng trên bình luận hỏi đáp bài giảng (mỗi người dùng có tối đa 1 cảm xúc trên mỗi bình luận, có thể đổi loại hoặc bấm lại để gỡ).

| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | `type: MongooseSchema.Types.ObjectId`, `ref: 'User'`, `required: true` | Mã người dùng thả cảm xúc (tham chiếu `User._id`) |
| `type` | `CommentReactionType` | `type: String`, `enum: Object.values(CommentReactionType)`, `required: true` | Loại cảm xúc: `LIKE`, `LOVE`, `CARE`, `HAHA`, `WOW`, `SAD`, `ANGRY` |

*Quan hệ*: Nhúng trực tiếp (Composition) trong `LessonComment.reactions` ($1 - 0..N$); tham chiếu `User` ($N - 1$).

---

#### 5.8.4. `CommentReport` (Subdocument nhúng trong `LessonComment.reports` và `CourseReview.reports`)
* **Nguồn mã**: [lesson-comment.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/schemas/lesson-comment.schema.ts>) (`@Schema({ _id: false })`)
* **Ý nghĩa**: Lưu thông tin báo cáo nhanh gắn trực tiếp trên từng bình luận hoặc đánh giá để đếm nhanh `reportsCount` và kiểm tra cờ `isReportedByMe` cho người dùng đang xem.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc & Mặc định trong Schema | Mô tả chi tiết |
| :--- | :--- | :--- | :--- |
| `userId` | `ObjectId` | `type: MongooseSchema.Types.ObjectId`, `ref: 'User'`, `required: true` | Mã người dùng đã gửi báo cáo (tham chiếu `User._id`) |
| `reason` | `String` | `type: String`, `required: true`, `trim: true` | Nội dung lý do báo cáo vi phạm |
| `createdAt` | `Date` | `type: Date`, `required: true`, `default: () => new Date()` | Thời điểm người dùng gửi báo cáo |

*Quan hệ*: Nhúng trực tiếp (Composition) trong `LessonComment.reports` ($1 - 0..N$) và `CourseReview.reports` ($1 - 0..N$); tham chiếu `User` ($N - 1$).

---

## 5.9. Các lớp khuyến mãi và chatbot bổ sung

### CouponCampaign
* **Nguồn mã**: [coupon-campaign.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-campaign.schema.ts>)
* **Ý nghĩa**: Chương trình khuyến mãi: giữ chính sách giảm giá, phạm vi khóa học, thời hạn và giới hạn mỗi học viên. Chính sách bị khóa khi phát hành mã; không có giới hạn tổng lượt ở cấp chương trình.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Mongoose tự sinh | Định danh; ObjectId tự sinh cho collection Mongoose, String tổng hợp đối với ChatContext. |
| `name` | `String` | { required: true, trim: true } | Tên chương trình khuyến mãi. |
| `description` | `String` | { default: '' } | Nội dung mô tả chương trình. |
| `discountType` | `DiscountType` | { required: true, type: String, enum: Object.values(DiscountType) } | PERCENT hoặc FIXED. |
| `discountValue` | `number` | { required: true, min: 1 } | Tỷ lệ phần trăm hoặc số tiền VND giảm. |
| `maxDiscountAmount` | `number \| null` | { type: Number, default: null, min: 1 } | Trần tiền giảm; null nghĩa là không đặt trần này. |
| `minOrderAmount` | `number` | { default: 0, min: 0 } | Giá trị đơn cơ sở tối thiểu. |
| `applicableCourseIds` | `List<ObjectId>` | { type: [MongooseSchema.Types.ObjectId], ref: 'Course', default: [] } | Các Course áp dụng; mảng rỗng nghĩa là không giới hạn theo khóa. |
| `allowOnSaleCourses` | `boolean` | { default: true } | Cho áp dụng cùng giá ưu đãi của khóa hay không. |
| `startsAt` | `Date` | { required: true } | Thời điểm bắt đầu hiệu lực. Mã con để null thì dùng thời gian chương trình. |
| `endsAt` | `Date` | { required: true } | Thời điểm hết hiệu lực. Mã con để null thì dùng thời gian chương trình. |
| `perUserLimit` | `number` | { default: 1, min: 1 } | Giới hạn một học viên trên toàn bộ mã con trong chương trình. |
| `status` | `CampaignStatus` | { type: String, enum: Object.values(CampaignStatus), default: CampaignStatus.DRAFT, } | Trạng thái theo enum của thực thể. |
| `deletedAt` | `Date \| null` | { type: Date, default: null } | Thời điểm xóa mềm; null là chưa xóa. |
| `deletedBy` | `ObjectId \| null` | { type: MongooseSchema.Types.ObjectId, ref: 'User', default: null } | User thực hiện xóa mềm; tùy chọn. |
| `policyLocked` | `boolean` | { default: false } | Khóa chỉnh chính sách khi đã bắt đầu phát hành mã. |
| `createdBy` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'User', required: true } | User tạo bản ghi. |
| `updatedBy` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'User', required: true } | User cập nhật bản ghi. |
| `createdAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Timestamp tạo tự động. |
| `updatedAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Timestamp cập nhật tự động. |

Chỉ mục khai báo trong file nguồn:
* `CouponCampaignSchema.index({ status: 1, startsAt: 1, endsAt: 1 });`

---

### CouponCode
* **Nguồn mã**: [coupon-code.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-code.schema.ts>)
* **Ý nghĩa**: Mã con thuộc một chương trình. Mỗi mã có giới hạn lượt riêng; có thể công khai, riêng tư hoặc gán cho một học viên. Xóa mềm không xóa lịch sử hay đặt lại lượt.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Mongoose tự sinh | Định danh; ObjectId tự sinh cho collection Mongoose, String tổng hợp đối với ChatContext. |
| `campaignId` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'CouponCampaign', required: true, index: true, } | Tham chiếu CouponCampaign. |
| `code` | `String` | { required: true, unique: true, uppercase: true, trim: true } | Chuỗi mã duy nhất, chuẩn hóa viết hoa. |
| `usageLimit` | `number` | { required: true, min: 1 } | Số lượt tối đa cho riêng mã con. |
| `assignedUserId` | `ObjectId \| null` | { type: MongooseSchema.Types.ObjectId, ref: 'User', default: null } | Người nhận duy nhất nếu là mã gán; null nếu không gán. |
| `isPublic` | `boolean` | { default: false } | Cho xuất hiện trong danh sách mã công khai đủ điều kiện. |
| `startsAt` | `Date \| null` | { type: Date, default: null } | Thời điểm bắt đầu hiệu lực. Mã con để null thì dùng thời gian chương trình. |
| `endsAt` | `Date \| null` | { type: Date, default: null } | Thời điểm hết hiệu lực. Mã con để null thì dùng thời gian chương trình. |
| `status` | `CouponCodeStatus` | { type: String, enum: Object.values(CouponCodeStatus), default: CouponCodeStatus.ACTIVE, } | Trạng thái theo enum của thực thể. |
| `deletedAt` | `Date \| null` | { type: Date, default: null } | Thời điểm xóa mềm; null là chưa xóa. |
| `deletedBy` | `ObjectId \| null` | { type: MongooseSchema.Types.ObjectId, ref: 'User', default: null } | User thực hiện xóa mềm; tùy chọn. |
| `createdBy` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'User', required: true } | User tạo bản ghi. |
| `updatedBy` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'User', required: true } | User cập nhật bản ghi. |
| `createdAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Timestamp tạo tự động. |
| `updatedAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Timestamp cập nhật tự động. |

---

### CouponRedemption
* **Nguồn mã**: [coupon-redemption.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-redemption.schema.ts>)
* **Ý nghĩa**: Một lần giữ/sử dụng mã gắn với một đơn. Một document chiếm đồng thời một vị trí của mã và một vị trí của học viên trong chương trình. Chuyển RELEASED trả vị trí nhưng giữ lịch sử.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `_id` | `ObjectId` | Mongoose tự sinh | Định danh; ObjectId tự sinh cho collection Mongoose, String tổng hợp đối với ChatContext. |
| `campaignId` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'CouponCampaign', required: true, } | Tham chiếu CouponCampaign. |
| `couponId` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'CouponCode', required: true, } | Tham chiếu CouponCode. |
| `userId` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'User', required: true } | Học viên sử dụng mã; CouponContext dùng string, CouponRedemption dùng ObjectId tham chiếu User. |
| `orderId` | `ObjectId` | { type: MongooseSchema.Types.ObjectId, ref: 'Order', required: true, unique: true, } | Đơn giữ/sử dụng mã; unique để mỗi đơn có tối đa một redemption. |
| `discountAmount` | `number` | { required: true, min: 0 } | Số tiền giảm được xác nhận tại bước tính/giữ lượt. |
| `status` | `RedemptionStatus` | { type: String, enum: Object.values(RedemptionStatus), default: RedemptionStatus.RESERVED, } | Trạng thái theo enum của thực thể. |
| `active` | `boolean` | { default: true } | true cho vị trí còn bị chiếm (RESERVED/USED); false khi đã RELEASED. |
| `couponSlot` | `number` | { required: true, min: 0 } | Vị trí sử dụng của mã, dùng trong unique partial index. |
| `userSlot` | `number` | { required: true, min: 0 } | Vị trí sử dụng của học viên trong chương trình, dùng trong unique partial index. |
| `reservedAt` | `Date` | { required: true } | Thời điểm giữ lượt. |
| `reservationExpiresAt` | `Date` | { required: true } | Hạn của lượt giữ. |
| `usedAt` | `Date \| null` | { type: Date, default: null } | Thời điểm tiêu thụ lượt khi thanh toán hợp lệ. |
| `releasedAt` | `Date \| null` | { type: Date, default: null } | Thời điểm trả lượt. |
| `releaseReason` | `string \| null` | { type: String, default: null } | Lý do trả lượt. |
| `createdAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Timestamp tạo tự động. |
| `updatedAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Timestamp cập nhật tự động. |

Chỉ mục khai báo trong file nguồn:
* `CouponRedemptionSchema.index( { couponId: 1, couponSlot: 1 }, { unique: true, partialFilterExpression: { active: true } }, );`
* `CouponRedemptionSchema.index( { campaignId: 1, userId: 1, userSlot: 1 }, { unique: true, partialFilterExpression: { active: true } }, );`
* `CouponRedemptionSchema.index({ campaignId: 1, createdAt: -1 });`

Hai unique partial index chỉ xét `active = true`: `(couponId, couponSlot)` và `(campaignId, userId, userSlot)`. Lượt USED vẫn chiếm vị trí; RELEASED trả vị trí. `orderId` là unique. Đây là association giữa collection, không phải composition/cascade.

---

### CouponSnapshot
* **Nguồn mã**: [coupons.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/coupons.service.ts>)
* **Ý nghĩa**: Cấu trúc giá trị sao chép từ CouponQuote.snapshot sang Order.couponSnapshot. Không có collection hay _id riêng; Order lưu qua Mongoose Mixed. Hai nơi chứa các bản sao giá trị, không dùng chung một thực thể có định danh.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `campaignName` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Bản sao tên chương trình tại thời điểm báo giá/đặt đơn. |
| `code` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Chuỗi mã duy nhất, chuẩn hóa viết hoa. |
| `discountType` | `DiscountType` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | PERCENT hoặc FIXED. |
| `discountValue` | `number` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Tỷ lệ phần trăm hoặc số tiền VND giảm. |
| `maxDiscountAmount` | `number \| null` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Trần tiền giảm; null nghĩa là không đặt trần này. |
| `minOrderAmount` | `number` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Giá trị đơn cơ sở tối thiểu. |

---

### CouponContext
* **Nguồn mã**: [coupons.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/coupons.service.ts>)
* **Ý nghĩa**: Interface đầu vào tính giá/kiểm tra mã: khóa học, học viên, giá cơ sở và đơn đang chờ có thể loại khỏi phép đếm. Không phải collection.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `courseId` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Khóa học đang được tính giá. |
| `userId` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Học viên sử dụng mã; CouponContext dùng string, CouponRedemption dùng ObjectId tham chiếu User. |
| `baseAmount` | `number` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Giá cơ sở sau ưu đãi khóa, trước mã giảm giá. |
| `onSale` | `boolean` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Khóa đang có giá ưu đãi. |
| `excludeOrderId` | `String [0..1]` | Optional, có thể không khai báo | Đơn chờ đang tái sử dụng, loại khỏi phép đếm lượt của chính nó. |

---

### CouponQuote
* **Nguồn mã**: [coupons.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/coupons.service.ts>)
* **Ý nghĩa**: Interface kết quả kiểm tra mã, gồm số tiền giảm, chương trình/mã đã đọc và bản sao chính sách. Các thuộc tính campaign/coupon là đối tượng kết quả tạm thời, không phải bản ghi mới.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `campaignId` | `ObjectId` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Tham chiếu CouponCampaign. |
| `couponId` | `ObjectId` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Tham chiếu CouponCode. |
| `code` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Chuỗi mã duy nhất, chuẩn hóa viết hoa. |
| `discountAmount` | `number` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Số tiền giảm được xác nhận tại bước tính/giữ lượt. |
| `campaign` | `CouponCampaign` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Đối tượng chương trình đã đọc trong kết quả tạm thời. |
| `coupon` | `CouponCode` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Đối tượng mã đã đọc trong kết quả tạm thời. |
| `snapshot` | `CouponSnapshot` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Bản sao chính sách dùng để ghi Order. |

---

### ChatContext
* **Nguồn mã**: [chat.context.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.context.ts>)
* **Ý nghĩa**: Interface mô tả document collection chat_contexts. Lưu tham chiếu khóa và ngữ cảnh phân trang 24 giờ; không lưu toàn bộ prompt/câu trả lời. _id là chuỗi ghép owner:conversationId; owner là userId:role hoặc định danh khách HMAC, không có trường userId FK.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `_id` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Định danh; ObjectId tự sinh cho collection Mongoose, String tổng hợp đối với ChatContext. |
| `kind` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Loại yêu cầu tra cứu. |
| `query` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Cụm truy vấn dùng lại cho yêu cầu tiếp nối. |
| `refs` | `List<ChatCourseRef>` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Danh sách khóa đã trả cho người dùng. |
| `seenIds` | `List<String>` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | ID các khóa đã hiển thị; giữ tối đa 1.000 trong context. |
| `listing` | `ChatListingContext [0..1]` | Optional, có thể không khai báo | Ngữ cảnh danh mục tùy chọn cho xem thêm. |
| `expiresAt` | `Date` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Hạn context; TTL tự dọn document sau hạn. |

Chỉ mục TTL: `{expiresAt: 1}`, `expireAfterSeconds: 0`. `save()` đặt hạn `Date.now() + 86400000`; không lưu full transcript. Chủ sở hữu nằm trong chuỗi `_id`, không thêm thuộc tính/khóa ngoại `userId` giả.

---

### ChatCourseRef
* **Nguồn mã**: [chat.context.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.context.ts>)
* **Ý nghĩa**: Tên sơ đồ đặt cho phần tử inline của ChatContext.refs. id/title/instructorName là tham chiếu logic và bản sao nhãn; không có class TypeScript hoặc collection riêng. Khóa học có thể đã bị xóa, nên đích logic là 0..1.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `id` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | ID Course dạng string; tham chiếu logic, không có ref MongoDB. |
| `title` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Bản sao tên khóa học. |
| `instructorName` | `string [0..1]` | Optional, có thể không khai báo | Bản sao tên giảng viên, tùy chọn. |

---

### ChatListingContext
* **Nguồn mã**: [chat.context.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.context.ts>)
* **Ý nghĩa**: Tên sơ đồ đặt cho ChatContext.listing tùy chọn. Giữ query, loại khóa và các ID đã hiển thị cho yêu cầu xem thêm. Không phải quyền truy cập hoặc bằng chứng dữ liệu còn hợp lệ.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `kind` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Loại yêu cầu tra cứu. |
| `query` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Cụm truy vấn dùng lại cho yêu cầu tiếp nối. |
| `seenIds` | `List<String>` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | ID các khóa đã hiển thị; giữ tối đa 1.000 trong context. |
| `courseType` | `'ANY' \| 'FREE' \| 'PRO' [0..1]` | Optional, có thể không khai báo | ANY, FREE hoặc PRO, tùy chọn. |
| `courseIds` | `string[] [0..1]` | Optional, có thể không khai báo | Các ID khóa tham chiếu trong lượt trước, tùy chọn. |
| `instructorName` | `string [0..1]` | Optional, có thể không khai báo | Bản sao tên giảng viên, tùy chọn. |

---

### ProviderConfig
* **Nguồn mã**: [chat.provider.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.provider.ts>)
* **Ý nghĩa**: Interface cấu hình model AI đọc từ biến môi trường. apiKey chỉ biểu diễn tên thuộc tính kiểu string; tài liệu/sơ đồ không chứa giá trị khóa và cấu hình này không lưu vào MongoDB.

| Thuộc tính | Kiểu dữ liệu | Ràng buộc / khai báo | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `provider` | `ProviderName` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Loại nhà cung cấp gemini/openai (type alias chuỗi). |
| `model` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | ID model cấu hình. |
| `apiKey` | `String` | Theo khai báo TypeScript; không tự tạo ràng buộc DB | Khóa API cấu hình; không đưa giá trị thật vào sơ đồ/tài liệu. |


## 6. Các kiểu liệt kê (20 Enum & 1 Constant/Union)

| Tên Enum / Constant | Giá trị đầy đủ | Nguồn khai báo & Ý nghĩa |
| :--- | :--- | :--- |
| `Role` | `STUDENT`, `INSTRUCTOR`, `ACCOUNTANT`, `ADMIN` | `roles.enum.ts` – Vai trò phân quyền RBAC trên toàn hệ thống |
| `UserStatus` | `PENDING`, `ACTIVE`, `LOCKED` | `user-status.enum.ts` – Trạng thái tài khoản: chờ kích hoạt OTP, hoạt động, bị khóa |
| `OtpPurpose` | `REGISTER`, `RESET_PASSWORD` | `otp.schema.ts` – Mục đích sinh mã xác thực OTP |
| `CourseType` | `FREE`, `PRO` | `course.enum.ts` – Loại khóa học miễn phí hoặc trả phí |
| `CourseStatus` | `DRAFT`, `PENDING`, `APPROVED`, `HIDDEN` | `course.enum.ts` – Vòng đời khóa học: nháp, chờ duyệt, đã duyệt xuất bản, đang ẩn |
| `CourseLevel` | `'Người mới bắt đầu'`, `'Có cơ bản'`, `'Chuyên nghiệp'` | `course-level.constant.ts` – Hằng số `COURSE_LEVELS` và kiểu union trình độ khóa học |
| `EnrollmentStatus` | `LEARNING`, `COMPLETED` | `learning.enum.ts` – Trạng thái đăng ký học: đang học hoặc đã hoàn thành |
| `LessonStatus` | `LOCKED`, `UNLOCKED`, `COMPLETED` | `learning.enum.ts` – Trạng thái mở khóa tuần tự của từng bài giảng đối với học viên |
| `CertificateStatus` | `VALID`, `REVOKED` | `learning.enum.ts` – Chứng chỉ còn hiệu lực hoặc đã thu hồi |
| `OrderStatus` | `PENDING`, `COMPLETED`, `CANCELLED`, `EXPIRED` | `order.enum.ts` – Đơn hàng chờ thanh toán, hoàn tất, đã hủy hoặc hết hạn chờ |
| `PaymentMethod` | `PAYOS_VIETQR`, `SIMULATION`, `MANUAL` | `order.enum.ts` – Thanh toán tự động qua VietQR payOS, giả lập demo hoặc xác nhận thủ công |
| `CommentReactionType` | `LIKE`, `LOVE`, `CARE`, `HAHA`, `WOW`, `SAD`, `ANGRY` | `lesson-comment.schema.ts` – 7 biểu tượng cảm xúc trên bình luận bài giảng |
| `CommentVisibilityStatus` | `VISIBLE`, `HIDDEN` | `lesson-comment.schema.ts` – Trạng thái hiển thị công khai hoặc bị ẩn do vi phạm |
| `ReportTargetType` | `QUESTION`, `ANSWER`, `REVIEW` | `report.schema.ts` – Loại đối tượng bị báo cáo vi phạm |
| `ReportStatus` | `PENDING`, `ESCALATED`, `RESOLVED`, `DISMISSED` | `report.schema.ts` – Trạng thái báo cáo: chờ Tuyến 1, chuyển cấp Tuyến 2, đã xử lý, đã bỏ qua |
| `ReportActionType` | `DISMISS`, `DELETE_AND_REMIND`, `ESCALATE`, `APPLY_PENALTY` | `report.schema.ts` – Hành động xử lý báo cáo của Giảng viên hoặc Admin |
| `NotificationType` | `MODERATION_REMINDER`, `MODERATION_WARNING`, `MODERATION_RESTORED`, `REPORT_RESULT` | `notification.schema.ts` – Phân loại thông báo kiểm duyệt và kết quả báo cáo |
| `CampaignStatus` | `DRAFT`, `ACTIVE`, `PAUSED`, `ENDED` | [coupon-campaign.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-campaign.schema.ts>) |
| `DiscountType` | `PERCENT`, `FIXED` | [coupon-campaign.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-campaign.schema.ts>) |
| `CouponCodeStatus` | `ACTIVE`, `DISABLED` | [coupon-code.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-code.schema.ts>) |
| `RedemptionStatus` | `RESERVED`, `USED`, `RELEASED` | [coupon-redemption.schema.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/schemas/coupon-redemption.schema.ts>) |

---

## 7. Tổng hợp quan hệ giữa các lớp

| Lớp nguồn | Quan hệ | Lớp đích | Bội số nguồn — đích | Thuộc tính / mục đích |
| :--- | :--- | :--- | :--- | :--- |
| `User` | Composition | `ViolationHistoryItem` | 1 — 0..* | embeds |
| `User` | Association | `RefreshToken` | 1 — 0..* | owns |
| `User` | Association | `Course` | 1 — 0..* | instructs |
| `User` | Association | `Enrollment` | 1 — 0..* | enrolls |
| `User` | Association | `QuizAttempt` | 1 — 0..* | submits |
| `User` | Association | `Order` | 1 — 0..* | places |
| `User` | Association | `Certificate` | 1 — 0..* | receives |
| `User` | Association | `LessonComment` | 1 — 0..* | authors |
| `User` | Association | `CourseReview` | 1 — 0..* | rates |
| `User` | Association | `Report` | 1 — 0..* | reporterId |
| `User` | Association | `Report` | 1 — 0..* | targetAuthorId |
| `User` | Association | `Report` | 0..1 — 0..* | resolvedBy |
| `User` | Association | `Notification` | 1 — 0..* | recipientId |
| `User` | Association | `PaymentTransaction` | 1 — 0..* | studentId |
| `User` | Association | `CommentReplyToUser` | 1 — 0..* | userId |
| `User` | Association | `CommentReaction` | 1 — 0..* | userId |
| `User` | Association | `CommentReport` | 1 — 0..* | userId |
| `User` | Association | `CouponRedemption` | 1 — 0..* | userId |
| `User` | Association | `CouponCode` | 0..1 — 0..* | assignedUserId |
| `User` | Association | `CouponCampaign` | 1 — 0..* | createdBy |
| `User` | Association | `CouponCampaign` | 1 — 0..* | updatedBy |
| `User` | Association | `CouponCampaign` | 0..1 — 0..* | deletedBy |
| `User` | Association | `CouponCode` | 1 — 0..* | createdBy |
| `User` | Association | `CouponCode` | 1 — 0..* | updatedBy |
| `User` | Association | `CouponCode` | 0..1 — 0..* | deletedBy |
| `Category` | Association | `Course` | 0..1 — 0..* | classifies |
| `Course` | Composition | `Chapter` | 1 — 0..* | embeds |
| `Course` | Association | `Enrollment` | 1 — 0..* | has |
| `Course` | Association | `Order` | 1 — 0..* | ordered in |
| `Course` | Association | `Certificate` | 1 — 0..* | grants |
| `Course` | Association | `LessonComment` | 1 — 0..* | contains |
| `Course` | Association | `CourseReview` | 1 — 0..* | reviewed in |
| `Course` | Association | `Notification` | 0..1 — 0..* | courseId |
| `Course` | Association | `PaymentTransaction` | 1 — 0..* | courseId |
| `Course` | Association | `CouponCampaign` | 0..* — 0..* | applicableCourseIds; empty = all |
| `Course` | Association | `ChatCourseRef` | 0..1 — 0..* | id (logical snapshot reference) |
| `Chapter` | Composition | `Lesson` | 1 — 0..* | embeds |
| `Lesson` | Composition | `QuizQuestion` | 1 — 0..* | embeds |
| `Lesson` | Association | `LessonComment` | 1 — 0..* |  |
| `Lesson` | Association | `Notification` | 0..1 — 0..* | lessonId |
| `Lesson` | Association | `Report` | 0..1 — 0..* | lessonId |
| `Enrollment` | Association | `LessonProgress` | 1 — 0..* |  |
| `Enrollment` | Association | `Lesson` | 0..* — 0..1 | lastLessonId |
| `LessonProgress` | Association | `Lesson` | * — 1 | references |
| `QuizAttempt` | Association | `QuizQuestion` | * — 1 | answers |
| `Order` | Association | `PaymentTransaction` | 1 — 0..* | paid via |
| `Order` | Association | `CouponRedemption` | 1 — 0..1 | orderId unique |
| `Order` | Composition | `CouponSnapshot` | 1 — 0..1 | couponSnapshot (copied value) |
| `LessonComment` | Association | `LessonComment` | 0..1 — 0..* |  |
| `LessonComment` | Composition | `CommentReplyToUser` | 1 — 0..1 | embeds |
| `LessonComment` | Composition | `CommentReaction` | 1 — 0..* | embeds |
| `LessonComment` | Composition | `CommentReport` | 1 — 0..* | embeds |
| `CourseReview` | Composition | `CommentReport` | 1 — 0..* | embeds |
| `Report` | Association | `Course` | * — 1 | belongs to |
| `Report` | Association | `LessonComment` | 0..* — 0..1 | targetId QUESTION or ANSWER |
| `Report` | Association | `CourseReview` | 0..* — 0..1 | targetId REVIEW |
| `AuthService` | Association | `UsersService` | không gán — không gán | uses |
| `AuthService` | Association | `MailService` | không gán — không gán | uses |
| `AuthService` | Dependency | `Otp` | — | verifies email OTP |
| `AuthService` | Dependency | `RefreshToken` | — | rotates sessions |
| `UsersService` | Association | `UploadsService` | không gán — không gán | deletes old avatar |
| `CourseManageService` | Association | `UsersService` | không gán — không gán | verifies instructor |
| `CourseManageService` | Association | `UploadsService` | không gán — không gán | cleans up media files |
| `EnrollmentsService` | Association | `CertificatesService` | không gán — không gán | issues certificate |
| `EnrollmentsService` | Dependency | `Enrollment` | — | creates and completes |
| `CertificatesService` | Dependency | `Certificate` | — | issues |
| `OrdersService` | Association | `PayosService` | không gán — không gán | creates & syncs VietQR |
| `OrdersService` | Association | `EnrollmentsService` | không gán — không gán | unlocks PRO course |
| `OrdersService` | Dependency | `Order` | — | completes payment |
| `OrdersService` | Association | `CouponsService` | không gán — không gán | couponsService |
| `OrdersService` | Dependency | `CouponQuote` | — | pricing and snapshot |
| `QuestionsService` | Dependency | `CourseReview` | — | reads and moderates model |
| `QuestionsService` | Dependency | `Report` | — | resolves |
| `QuestionsService` | Dependency | `Notification` | — | creates |
| `QuestionsService` | Dependency | `RefreshToken` | — | revokes sessions on penalty |
| `CouponCampaign` | Association | `CouponCode` | 1 — 0..* | campaignId |
| `CouponCampaign` | Association | `CouponRedemption` | 1 — 0..* | campaignId |
| `CouponCampaign` | Association | `Order` | 0..1 — 0..* | campaignId |
| `CouponCode` | Association | `CouponRedemption` | 1 — 0..* | couponId |
| `CouponCode` | Association | `Order` | 0..1 — 0..* | couponId |
| `CouponQuote` | Composition | `CouponSnapshot` | 1 — 1 | snapshot |
| `CouponQuote` | Association | `CouponCampaign` | 0..* — 1 | campaign (transient result) |
| `CouponQuote` | Association | `CouponCode` | 0..* — 1 | coupon (transient result) |
| `ChatContext` | Composition | `ChatCourseRef` | 1 — 0..* | refs |
| `ChatContext` | Composition | `ChatListingContext` | 1 — 0..1 | listing |
| `CouponsService` | Dependency | `CouponCampaign` | — | campaigns (Model) |
| `CouponsService` | Dependency | `CouponCode` | — | codes (Model) |
| `CouponsService` | Dependency | `CouponRedemption` | — | redemptions (Model) |
| `CouponsService` | Dependency | `Course` | — | courses (Model) |
| `CouponsService` | Dependency | `User` | — | users (Model) |
| `CouponsService` | Dependency | `CouponContext` | — | quote/reserve input |
| `CouponsService` | Dependency | `CouponQuote` | — | quote/reserve output |
| `ChatController` | Association | `ChatService` | không gán — không gán | chat |
| `ChatController` | Dependency | `ChatIdentityGuard` | — | UseGuards |
| `ChatService` | Association | `ChatProvider` | không gán — không gán | providers |
| `ChatService` | Association | `ChatReadService` | không gán — không gán | reader |
| `ChatService` | Association | `ChatContextService` | không gán — không gán | contexts |
| `ChatService` | Dependency | `ProviderSession` | — | per-run invocation |
| `ChatReadService` | Association | `ChatStaffService` | không gán — không gán | staff |
| `ChatReadService` | Dependency | `User` | — | read |
| `ChatReadService` | Dependency | `Course` | — | read |
| `ChatReadService` | Dependency | `Enrollment` | — | read |
| `ChatReadService` | Dependency | `LessonProgress` | — | read |
| `ChatReadService` | Dependency | `Order` | — | read |
| `ChatReadService` | Dependency | `Certificate` | — | read |
| `ChatStaffService` | Dependency | `User` | — | read |
| `ChatStaffService` | Dependency | `Course` | — | read |
| `ChatStaffService` | Dependency | `Enrollment` | — | read |
| `ChatStaffService` | Dependency | `Order` | — | read |
| `ChatStaffService` | Dependency | `Report` | — | read |
| `ChatContextService` | Dependency | `ChatContext` | — | load/save/TTL |
| `ChatProvider` | Dependency | `ProviderSession` | — | session() creates |
| `ChatProvider` | Dependency | `ProviderConfig` | — | configuration/create |

`Report.targetId` là đích đa hình: QUESTION/ANSWER trỏ LessonComment, REVIEW trỏ CourseReview; không đồng thời bắt buộc cả hai. Các ObjectId không tự bảo đảm đích tồn tại trong MongoDB. `ChatCourseRef.id` và các ID trong listing là tham chiếu logic/snapshot; chatbot phải đọc lại dữ liệu mỗi lượt. Không vẽ khóa ngoại User → ChatContext vì owner nằm trong khóa tổng hợp và có thể là khách.

## 8. Lớp dịch vụ, bảo vệ, controller và phiên runtime

### 8.1. AuthService
* **Nguồn mã**: [auth.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/auth/auth.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `logger` | `Logger` | private readonly | `new Logger(AuthService.name)` |
| `usersService` | `UsersService` | private readonly | `constructor / khai báo nguồn` |
| `mailService` | `MailService` | private readonly | `constructor / khai báo nguồn` |
| `jwtService` | `JwtService` | private readonly | `constructor / khai báo nguồn` |
| `configService` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |
| `otpModel` | `Model<OtpDocument>` | private readonly | `constructor / khai báo nguồn` |
| `refreshTokenModel` | `Model<RefreshTokenDocument>` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `generateOtp()` | `string` | private |
| `hashValue(val: string)` | `Promise<string>` | private async |
| `verifyHash(hash: string, plain: string)` | `Promise<boolean>` | private async |
| `generateAccessToken(payload: { sub: string; email: string; role: string; })` | `Promise<string>` | public async |
| `generateRefreshToken(userId: string)` | `Promise<string>` | public async |
| `findRefreshToken(rawToken: string)` | `Promise<RefreshTokenDocument \| null>` | private async |
| `register(registerDto: RegisterDto)` | TypeScript suy luận từ thân hàm | public async |
| `verifyRegisterOtp(verifyOtpDto: VerifyOtpDto)` | TypeScript suy luận từ thân hàm | public async |
| `resendOtp(resendOtpDto: ResendOtpDto)` | TypeScript suy luận từ thân hàm | public async |
| `login(loginDto: LoginDto)` | TypeScript suy luận từ thân hàm | public async |
| `refresh(rawRefreshToken: string)` | TypeScript suy luận từ thân hàm | public async |
| `logout(rawRefreshToken?: string)` | TypeScript suy luận từ thân hàm | public async |
| `forgotPassword(forgotPasswordDto: ForgotPasswordDto)` | TypeScript suy luận từ thân hàm | public async |
| `resetPassword(resetPasswordDto: ResetPasswordDto)` | TypeScript suy luận từ thân hàm | public async |
| `getMe(userId: string)` | TypeScript suy luận từ thân hàm | public async |
| `assignRole(currentAdminId: string, targetUserId: string, newRole: Role)` | TypeScript suy luận từ thân hàm | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.2. UsersService
* **Nguồn mã**: [users.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/users/users.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `logger` | `Logger` | private readonly | `new Logger(UsersService.name)` |
| `userModel` | `Model<UserDocument>` | private readonly | `constructor / khai báo nguồn` |
| `uploadsService` | `UploadsService [0..1]` | private readonly | `constructor / khai báo nguồn` |
| `refreshTokenModel` | `Model<RefreshTokenDocument> [0..1]` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `onApplicationBootstrap()` | TypeScript suy luận từ thân hàm | public async |
| `serializeUser(user: UserDocument \| Record<string, any>)` | `SerializedUser` | public |
| `create(data: { fullName: string; email: string; passwordHash: string; dateOfBirth?: Date \| string \| null; occupation?: string \| null; avatar?: string \| null; role?: Role; status?: string; interestedCategories?: (Types.ObjectId \| string)[]; })` | `Promise<UserDocument>` | public async |
| `findByEmail(email: string, includePassword: unknown)` | `Promise<UserDocument \| null>` | public async |
| `findById(id: string, includePassword: unknown)` | `Promise<UserDocument \| null>` | public async |
| `findActiveInstructors()` | `Promise< Array<{ id: string; fullName: string; email: string }> >` | public async |
| `isActiveInstructor(id: string)` | `Promise<boolean>` | public async |
| `markActive(email: string)` | `Promise<UserDocument \| null>` | public async |
| `updateRole(id: string, role: Role)` | `Promise<UserDocument \| null>` | public async |
| `updateStatus(id: string, status: UserStatus)` | `Promise<UserDocument \| null>` | public async |
| `updatePassword(id: string, passwordHash: string)` | `Promise<UserDocument \| null>` | public async |
| `update(id: string, updateData: Partial<User>)` | `Promise<UserDocument \| null>` | public async |
| `getProfile(userId: string)` | `Promise<SerializedUser>` | public async |
| `updateProfile(userId: string, dto: UpdateProfileDto)` | `Promise<{ message: string; user: SerializedUser }>` | public async |
| `changePassword(userId: string, dto: ChangePasswordDto)` | `Promise<{ message: string }>` | public async |
| `listManageUsers(query: ManageUserQueryDto)` | TypeScript suy luận từ thân hàm | public async |
| `createManageUser(dto: CreateManageUserDto)` | `Promise<{ message: string; user: SerializedUser }>` | public async |
| `updateManageUserRole(currentAdminId: string, targetUserId: string, role: Role)` | `Promise<{ message: string; user: SerializedUser }>` | public async |
| `updateManageUserStatus(currentAdminId: string, targetUserId: string, status: UserStatus.ACTIVE \| UserStatus.LOCKED)` | `Promise<{ message: string; user: SerializedUser }>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.3. MailService
* **Nguồn mã**: [mail.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/mail/mail.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `logger` | `Logger` | private readonly | `new Logger(MailService.name)` |
| `transporter` | `Transporter` | private | `constructor / khai báo nguồn` |
| `configService` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `sendRegisterOtp(email: string, otp: string)` | `Promise<boolean>` | public async |
| `sendForgotPasswordOtp(email: string, otp: string)` | `Promise<boolean>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.4. CoursesService
* **Nguồn mã**: [courses.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/courses.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `categoryModel` | `Model<Category>` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `getCategories()` | `Promise<CategoryResponseDto[]>` | public async |
| `getCourses(query: CourseQueryDto)` | `Promise<CourseListResponseDto>` | public async |
| `getFeaturedCourses(query: FeaturedQueryDto)` | `Promise<CourseCardResponseDto[]>` | public async |
| `getCourseById(id: string)` | `Promise<CourseDetailResponseDto>` | public async |
| `recalculateTotals(courseId: string \| Types.ObjectId)` | `Promise<Pick<Course, 'totalChapters' \| 'totalLessons' \| 'totalDuration'>>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.5. CourseManageService
* **Nguồn mã**: [course-manage.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/courses/course-manage.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `categoryModel` | `Model<Category>` | private readonly | `constructor / khai báo nguồn` |
| `usersService` | `UsersService` | private readonly | `constructor / khai báo nguồn` |
| `uploadsService` | `UploadsService [0..1]` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `listCourses(query: ManageCourseQueryDto, actor: ManageCourseActor)` | `Promise<ManageCourseListDto>` | public async |
| `getActiveInstructors(actor: ManageCourseActor)` | `Promise<ManageInstructorOptionDto[]>` | public async |
| `createCourse(input: CreateManageCourseDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `getCourse(id: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `updateCourse(id: string, input: UpdateManageCourseDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `deleteCourse(id: string, actor: ManageCourseActor)` | `Promise<{ message: string }>` | public async |
| `submitCourse(id: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `withdrawCourse(id: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `approveCourse(id: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `rejectCourse(id: string, input: RejectManageCourseDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `hideCourse(id: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `addChapter(courseId: string, input: CreateChapterDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `updateChapter(courseId: string, chapterId: string, input: UpdateChapterDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `deleteChapter(courseId: string, chapterId: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `reorderChapters(courseId: string, input: ReorderChaptersDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `addLesson(courseId: string, chapterId: string, input: CreateLessonDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `updateLesson(courseId: string, chapterId: string, lessonId: string, input: UpdateLessonDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `deleteLesson(courseId: string, chapterId: string, lessonId: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `reorderLessons(courseId: string, chapterId: string, input: ReorderLessonsDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `addQuizQuestion(courseId: string, chapterId: string, lessonId: string, input: CreateQuizQuestionDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `updateQuizQuestion(courseId: string, chapterId: string, lessonId: string, questionId: string, input: UpdateQuizQuestionDto, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `deleteQuizQuestion(courseId: string, chapterId: string, lessonId: string, questionId: string, actor: ManageCourseActor)` | `Promise<ManageCourseDetailDto>` | public async |
| `transitionCourse(id: string, actor: ManageCourseActor, action: 'submit' \| 'withdraw' \| 'approve' \| 'reject' \| 'hide', rejectReason?: string)` | `Promise<ManageCourseDetailDto>` | private async |
| `actionLabel(action: string)` | `string` | private |
| `findCourseForActor(id: string, actor: ManageCourseActor)` | TypeScript suy luận từ thân hàm | private async |
| `findEditableCourse(id: string, actor: ManageCourseActor)` | TypeScript suy luận từ thân hàm | private async |
| `assertCanDelete(course: Course, actor: ManageCourseActor)` | `void` | private |
| `assertCategoryExists(categoryId: string)` | `Promise<void>` | private async |
| `saveAndReturn(course: HydratedDocument<Course>, actor: ManageCourseActor, recalculate: unknown)` | `Promise<ManageCourseDetailDto>` | private async |
| `findChapter(course: HydratedDocument<Course>, chapterId: string)` | `Chapter` | private |
| `findLesson(course: HydratedDocument<Course>, chapterId: string, lessonId: string)` | `Lesson` | private |
| `assertExactReorder(currentIds: string[], requestedIds: string[], label: string)` | `void` | private |
| `assertValidQuestion(question: { content: string; options: string[]; correctOption: number; explanation: string; })` | `void` | private |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.6. UploadsService
* **Nguồn mã**: [uploads.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/uploads/uploads.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `logger` | `Logger` | private readonly | `new Logger(UploadsService.name)` |
| `publicRoot` | `unknown` | private readonly | `resolve(process.cwd(), 'public')` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `finalizeUploadedImage(file: Express.Multer.File \| undefined, folder: ImageUploadFolder)` | `Promise<UploadResponseDto>` | public async |
| `finalizeUploadedVideo(file: Express.Multer.File \| undefined)` | `Promise<UploadResponseDto>` | public async |
| `finalizeUploadedDocument(file: Express.Multer.File \| undefined)` | `Promise<UploadDocumentResponseDto>` | public async |
| `deleteLocalFile(publicUrl: string \| null \| undefined)` | `Promise<void>` | public async |
| `discardTempFile(filePath: string)` | `Promise<void>` | public async |
| `readAndDetectImageMime(filePath: string)` | `Promise<'image/jpeg' \| 'image/png' \| 'image/webp' \| null>` | private async |
| `readAndDetectVideoMime(filePath: string)` | `Promise<'video/mp4' \| 'video/webm' \| null>` | private async |
| `readHeaderBytes(filePath: string, length: number)` | `Promise<Uint8Array \| null>` | private async |
| `safeUnlink(filePath: string)` | `Promise<void>` | private async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.7. EnrollmentsService
* **Nguồn mã**: [enrollments.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/enrollments/enrollments.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `enrollmentModel` | `Model<EnrollmentDocument>` | private readonly | `constructor / khai báo nguồn` |
| `lessonProgressModel` | `Model<LessonProgressDocument>` | private readonly | `constructor / khai báo nguồn` |
| `quizAttemptModel` | `Model<QuizAttemptDocument>` | private readonly | `constructor / khai báo nguồn` |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `userModel` | `Model<User>` | private readonly | `constructor / khai báo nguồn` |
| `certificatesService` | `CertificatesService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `enrollCourse(studentId: string, courseId: string)` | `Promise<CourseLearningOverviewDto>` | public async |
| `createEnrollmentForCompletedOrder(studentId: string, courseId: string)` | `Promise<CourseLearningOverviewDto>` | public async |
| `getEnrollmentStatus(userId: string, courseId: string)` | `Promise<EnrollmentStatusResponseDto>` | public async |
| `getMyCourses(studentId: string, query: MyCoursesQueryDto)` | `Promise<MyEnrolledCourseItemDto[]>` | public async |
| `getCourseLearning(studentId: string, courseId: string, role: Role \| string)` | `Promise<CourseLearningOverviewDto>` | public async |
| `getLessonForLearning(studentId: string, courseId: string, lessonId: string, role: Role \| string)` | `Promise<LessonLearningDetailDto>` | public async |
| `updateLessonProgress(studentId: string, courseId: string, lessonId: string, dto: UpdateLessonProgressDto, role: Role \| string)` | `Promise<LessonProgressUpdateResponseDto>` | public async |
| `submitLessonQuiz(studentId: string, courseId: string, lessonId: string, dto: SubmitQuizDto, role: Role \| string)` | `Promise<SubmitQuizResponseDto>` | public async |
| `initializeEnrollment(studentObjectId: Types.ObjectId, courseObjectId: Types.ObjectId, course: Course)` | `Promise<EnrollmentDocument>` | private async |
| `completeLessonAndAdvance(studentId: string, courseId: string, enrollment: EnrollmentDocument, orderedLessons: OrderedLessonEntry[], progressMap: Map<string, LessonProgressDocument>, lessonIndex: number)` | `Promise<{ unlockedNextLessonId: string \| null; certificate: CertificateResponseDto \| null; }>` | private async |
| `findApprovedCourseOrThrow(courseId: string)` | `Promise<Course & { _id: Types.ObjectId }>` | private async |
| `findCourseForPreviewOrThrow(actorUserId: string, courseId: string, role: Role \| string)` | `Promise<{ course: Course & { _id: Types.ObjectId }; canManageCourse: boolean; }>` | private async |
| `findEnrollmentAndCourseOrThrow(studentId: string, courseId: string)` | `Promise<{ course: Course & { _id: Types.ObjectId }; enrollment: EnrollmentDocument; }>` | private async |
| `ensureLessonProgressMap(enrollment: EnrollmentDocument, orderedLessons: OrderedLessonEntry[])` | `Promise<Map<string, LessonProgressDocument>>` | private async |
| `getCourseStudentsForManager(courseId: string, actor: { userId: string; role: Role \| string }, query: ManageCourseStudentsQueryDto)` | `Promise<ManageCourseStudentsResponseDto>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.8. CertificatesService
* **Nguồn mã**: [certificates.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/certificates/certificates.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `certificateModel` | `Model<CertificateDocument>` | private readonly | `constructor / khai báo nguồn` |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `userModel` | `Model<User>` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `findByStudentAndCourse(studentId: string \| Types.ObjectId, courseId: string \| Types.ObjectId)` | `Promise<CertificateDocument \| null>` | public async |
| `issueForEnrollment(studentId: string \| Types.ObjectId, courseId: string \| Types.ObjectId)` | `Promise<CertificateResponseDto>` | public async |
| `getMyCertificates(studentId: string)` | `Promise<CertificateResponseDto[]>` | public async |
| `verifyByCode(rawCode: string)` | `Promise<CertificateVerifyResponseDto>` | public async |
| `serializeCertificate(cert: CertificateDocument)` | `Promise<CertificateResponseDto>` | private async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.9. OrdersService
* **Nguồn mã**: [orders.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/orders/orders.service.ts>)
Điều phối giá/đơn/thanh toán và CouponsService. Giữ lượt khi tạo đơn, trả lượt khi đóng đơn, xử lý đơn quá hạn mỗi phút và phục hồi reservation. Nhận tiền sau khi lượt đã trả chỉ ghi lý do đối soát, không tự cấp quyền học.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `expiryTimer` | `ReturnType<typeof setInterval> [0..1]` | private | `constructor / khai báo nguồn` |
| `expiryRunning` | `boolean` | private | `false` |
| `logger` | `Logger` | private readonly | `new Logger(OrdersService.name)` |
| `orderModel` | `Model<OrderDocument>` | private readonly | `constructor / khai báo nguồn` |
| `transactionModel` | `Model<PaymentTransactionDocument>` | private readonly | `constructor / khai báo nguồn` |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `userModel` | `Model<User>` | private readonly | `constructor / khai báo nguồn` |
| `enrollmentModel` | `Model<EnrollmentDocument>` | private readonly | `constructor / khai báo nguồn` |
| `configService` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |
| `payosService` | `PayosService` | private readonly | `constructor / khai báo nguồn` |
| `enrollmentsService` | `EnrollmentsService` | private readonly | `constructor / khai báo nguồn` |
| `couponsService` | `CouponsService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `onModuleInit()` | TypeScript suy luận từ thân hàm | public |
| `onModuleDestroy()` | TypeScript suy luận từ thân hàm | public |
| `expirePendingOrders()` | TypeScript suy luận từ thân hàm | public async |
| `closePendingOrder(order: OrderDocument, status: OrderStatus.CANCELLED \| OrderStatus.EXPIRED, reason: string)` | TypeScript suy luận từ thân hàm | private async |
| `isSimulationEnabled()` | `boolean` | public |
| `getOrderExpireMinutes()` | `number` | private |
| `getPrimaryClientOrigin()` | `string` | private |
| `computePriceAndCoupon(course: Course, rawCouponCode: string \| null \| undefined, studentId: string, excludeOrderId?: string)` | TypeScript suy luận từ thân hàm | private async |
| `previewCheckout(studentId: string, dto: ValidateCouponDto)` | `Promise<CouponPreviewResponseDto>` | public async |
| `createOrder(studentId: string, dto: CreateOrderDto)` | `Promise<OrderDetailResponseDto>` | public async |
| `getOrderByIdForUser(orderId: string, user: CurrentUserData)` | `Promise<OrderDetailResponseDto>` | public async |
| `syncOrderPayment(orderId: string, user: CurrentUserData)` | `Promise<OrderDetailResponseDto>` | public async |
| `handlePayosWebhook(payload: PayosWebhookPayloadDto)` | `Promise<{ success: boolean; message: string }>` | public async |
| `simulateOrderPayment(orderId: string, user: CurrentUserData)` | `Promise<OrderDetailResponseDto>` | public async |
| `confirmOrderManually(orderId: string, adminUser: CurrentUserData)` | `Promise<OrderDetailResponseDto>` | public async |
| `cancelOrder(orderId: string, user: CurrentUserData, dto: CancelOrderDto)` | `Promise<OrderDetailResponseDto>` | public async |
| `getMyOrders(studentId: string, query: MyOrdersQueryDto)` | `Promise<MyOrdersResponseDto>` | public async |
| `getMyHistory(studentId: string, query: MyOrderHistoryQueryDto)` | `Promise<MyOrderHistoryResponseDto>` | public async |
| `getManageOrders(query: ManageOrdersQueryDto)` | `Promise<ManageOrdersResponseDto>` | public async |
| `syncOrderWithPayosInternal(order: OrderDocument)` | `Promise<void>` | private async |
| `completeOrderWithTransaction(params: { order: OrderDocument; amount: number; reference: string; paymentMethod: PaymentMethod; provider: 'PAYOS' \| 'SIMULATION' \| 'MANUAL'; data: Record<string, unknown>; })` | `Promise<void>` | private async |
| `recordTransactionIfNotExists(params: { order: OrderDocument; amount: number; reference: string; provider: 'PAYOS' \| 'SIMULATION' \| 'MANUAL'; status: 'SUCCESS' \| 'IGNORED' \| 'FAILED'; data: Record<string, unknown>; })` | `Promise<void>` | private async |
| `findOrderOrThrow(orderId: string)` | `Promise<OrderDocument>` | private async |
| `assertCanAccessOrder(order: OrderDocument, user: CurrentUserData)` | `void` | private |
| `serializeOrder(order: OrderDocument)` | `Promise<OrderDetailResponseDto>` | private async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.10. PayosService
* **Nguồn mã**: [payos.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/orders/payos.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `logger` | `Logger` | private readonly | `new Logger(PayosService.name)` |
| `configService` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `getCredentials()` | `{ clientId: string; apiKey: string; checksumKey: string; }` | private |
| `isConfigured()` | `boolean` | public |
| `createPaymentRequestSignature(params: { amount: number; cancelUrl: string; description: string; orderCode: number; returnUrl: string; })` | `string` | public |
| `verifyWebhookSignature(data: Record<string, unknown>, signature: string)` | `boolean` | public |
| `createPaymentLink(params: CreatePayosPaymentParams)` | `Promise<PayosPaymentLinkResult>` | public async |
| `getPaymentLinkInfo(payosOrderCode: number)` | `Promise<PayosPaymentLinkInfo \| null>` | public async |
| `cancelPaymentLink(payosOrderCode: number, cancellationReason: unknown)` | `Promise<void>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.11. QuestionsService
* **Nguồn mã**: [questions.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/questions/questions.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `commentModel` | `Model<LessonCommentDocument>` | private readonly | `constructor / khai báo nguồn` |
| `reportModel` | `Model<ReportDocument>` | private readonly | `constructor / khai báo nguồn` |
| `notificationModel` | `Model<NotificationDocument>` | private readonly | `constructor / khai báo nguồn` |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `enrollmentModel` | `Model<EnrollmentDocument>` | private readonly | `constructor / khai báo nguồn` |
| `lessonProgressModel` | `Model<LessonProgressDocument>` | private readonly | `constructor / khai báo nguồn` |
| `userModel` | `Model<UserDocument>` | private readonly | `constructor / khai báo nguồn` |
| `reviewModel` | `Model<CourseReviewDocument> [0..1]` | private readonly | `constructor / khai báo nguồn` |
| `refreshTokenModel` | `Model<RefreshTokenDocument> [0..1]` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `verifyLessonDiscussionAccess(user: CurrentUserData, courseId: string, lessonId: string)` | `Promise<{ course: Course; isCourseModerator: boolean }>` | private async |
| `buildReactionSummary(reactions: Array<{ userId: Types.ObjectId; type: CommentReactionType }>)` | `CommentReactionSummaryItemDto[]` | private |
| `mapCommentToDto(comment: LessonCommentDocument, authorMap: Map<string, CommentAuthorDto>, currentUserId: string, isCourseModerator: boolean, replies: LessonCommentItemDto[], courseInstructorId?: string)` | `LessonCommentItemDto` | private |
| `listLessonComments(user: CurrentUserData, courseId: string, lessonId: string)` | `Promise<LessonCommentsResponseDto>` | public async |
| `createLessonComment(user: CurrentUserData, courseId: string, lessonId: string, dto: CreateLessonCommentDto)` | `Promise<LessonCommentItemDto>` | public async |
| `toggleCommentReaction(user: CurrentUserData, courseId: string, lessonId: string, commentId: string, dto: ToggleCommentReactionDto)` | `Promise<LessonCommentItemDto>` | public async |
| `reportComment(user: CurrentUserData, courseId: string, lessonId: string, commentId: string, dto: ReportLessonCommentDto)` | `Promise<{ message: string; isReportedByMe: boolean; reportsCount: number }>` | public async |
| `deleteComment(user: CurrentUserData, courseId: string, lessonId: string, commentId: string)` | `Promise<{ deletedId: string; deletedCount: number }>` | public async |
| `listManageReports(user: CurrentUserData, query: ManageReportsQueryDto)` | `Promise<ManageReportsResponseDto>` | public async |
| `resolveReport(user: CurrentUserData, reportId: string, dto: ResolveReportDto)` | `Promise<{ message: string; status: ReportStatus }>` | public async |
| `listMyNotifications(user: CurrentUserData)` | `Promise<{ unreadCount: number; items: NotificationItemDto[] }>` | public async |
| `markAllNotificationsRead(user: CurrentUserData)` | `Promise<{ updatedCount: number }>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.12. ReviewsService
* **Nguồn mã**: [reviews.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/reviews/reviews.service.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `reviewModel` | `Model<CourseReviewDocument>` | private readonly | `constructor / khai báo nguồn` |
| `courseModel` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `enrollmentModel` | `Model<EnrollmentDocument>` | private readonly | `constructor / khai báo nguồn` |
| `userModel` | `Model<UserDocument>` | private readonly | `constructor / khai báo nguồn` |
| `reportModel` | `Model<ReportDocument>` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `listCourseReviews(courseId: string, query: ListCourseReviewsQueryDto)` | `Promise<CourseReviewsListResponseDto>` | public async |
| `getMyCourseReviewState(user: CurrentUserData, courseId: string)` | `Promise<MyCourseReviewStateDto>` | public async |
| `upsertMyCourseReview(user: CurrentUserData, courseId: string, dto: UpsertCourseReviewDto)` | `Promise<{ message: string; myReview: NonNullable<MyCourseReviewStateDto['myReview']>; summary: CourseReviewSummaryDto; }>` | public async |
| `reportCourseReview(user: CurrentUserData, courseId: string, reviewId: string, dto: ReportCourseReviewDto)` | `Promise<{ message: string; isReportedByMe: boolean }>` | public async |
| `recalculateCourseRating(courseObjectId: Types.ObjectId)` | `Promise<CourseReviewSummaryDto>` | public async |
| `computeSummaryFromVisibleReviews(reviews: Array<Pick<CourseReview, 'rating'>>)` | `CourseReviewSummaryDto` | private |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.13. JwtAuthGuard
* **Nguồn mã**: [jwt-auth.guard.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/common/guards/jwt-auth.guard.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `reflector` | `Reflector` | private readonly | `constructor / khai báo nguồn` |
| `jwtService` | `JwtService` | private readonly | `constructor / khai báo nguồn` |
| `configService` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `canActivate(context: ExecutionContext)` | `Promise<boolean>` | public async |
| `extractTokenFromHeader(request: Request)` | `string \| undefined` | private |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.14. RolesGuard
* **Nguồn mã**: [roles.guard.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/common/guards/roles.guard.ts>)
Giữ trách nhiệm nghiệp vụ của lớp trong thiết kế cũ; các thành viên dưới đây được đồng bộ từ khai báo hiện tại.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `reflector` | `Reflector` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `canActivate(context: ExecutionContext)` | `boolean` | public |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.15. CouponsService
* **Nguồn mã**: [coupons.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/coupons/coupons.service.ts>)
Quản lý chương trình/mã/lịch sử; kiểm tra điều kiện, tính giảm giá, giữ lượt, tiêu thụ lượt và trả lượt. API quản trị chỉ ADMIN; workflow đơn hàng gọi service trực tiếp.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `campaigns` | `Model<CouponCampaign>` | private readonly | `constructor / khai báo nguồn` |
| `codes` | `Model<CouponCode>` | private readonly | `constructor / khai báo nguồn` |
| `redemptions` | `Model<CouponRedemption>` | private readonly | `constructor / khai báo nguồn` |
| `courses` | `Model<Course>` | private readonly | `constructor / khai báo nguồn` |
| `users` | `Model<User>` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `onModuleInit()` | TypeScript suy luận từ thân hàm | public async |
| `campaign(id: string)` | TypeScript suy luận từ thân hàm | private async |
| `validatePolicy(data: CreateCampaignDto)` | TypeScript suy luận từ thân hàm | private async |
| `createCampaign(dto: CreateCampaignDto, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `updateCampaign(id: string, dto: UpdateCampaignDto, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `setCampaignStatus(id: string, status: CampaignStatus, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `listCampaigns(query: CouponPageQueryDto)` | TypeScript suy luận từ thân hàm | public async |
| `deleteCampaign(id: string, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `restoreCampaign(id: string, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `deleteCode(id: string, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `restoreCode(id: string, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `detail(id: string)` | TypeScript suy luận từ thân hàm | public async |
| `serializeCampaign(item: CampaignData)` | TypeScript suy luận từ thân hàm | private |
| `lockPolicy(id: string)` | TypeScript suy luận từ thân hàm | private async |
| `validateCodeDates(campaign: CouponCampaign, dto: CreateCouponCodeDto)` | TypeScript suy luận từ thân hàm | private |
| `createCode(id: string, dto: CreateCouponCodeDto, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `generateCodes(id: string, dto: GenerateCouponCodesDto, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `setCodeStatus(id: string, status: CouponCodeStatus, adminId: string)` | TypeScript suy luận từ thân hàm | public async |
| `listCodes(id: string, query: CouponPageQueryDto)` | TypeScript suy luận từ thân hàm | public async |
| `history(id: string, query: CouponPageQueryDto)` | TypeScript suy luận từ thân hàm | public async |
| `assertEligible(campaign: CampaignData, coupon: CodeData, ctx: CouponContext)` | TypeScript suy luận từ thân hàm | private |
| `activeFilter(ctx: CouponContext)` | TypeScript suy luận từ thân hàm | private |
| `quote(rawCode: string, ctx: CouponContext)` | `Promise<CouponQuote>` | public async |
| `available(ctx: CouponContext)` | TypeScript suy luận từ thân hàm | public async |
| `reserve(rawCode: string, ctx: CouponContext, orderId: string, expiresAt: Date)` | TypeScript suy luận từ thân hàm | public async |
| `release(orderId: string, reason: string)` | TypeScript suy luận từ thân hàm | public async |
| `expiredReservations()` | TypeScript suy luận từ thân hàm | public async |
| `consume(orderId: string)` | `Promise<boolean>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.16. ChatController
* **Nguồn mã**: [chat.controller.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.controller.ts>)
Điểm vào POST /api/v1/chat/stream. Trả SSE, giới hạn lượt đồng thời, heartbeat, timeout và hủy khi client ngắt kết nối; dùng ChatIdentityGuard để xác định khách/tài khoản.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `logger` | `Logger` | private readonly | `new Logger(ChatController.name)` |
| `active` | `Set<string>` | private readonly | `new Set<string>()` |
| `chat` | `ChatService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `stream(userId: string \| undefined, req: ChatRequest, body: ChatPromptDto, res: Response)` | TypeScript suy luận từ thân hàm | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.17. ChatIdentityGuard
* **Nguồn mã**: [chat.identity.guard.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.identity.guard.ts>)
Xác thực Bearer nếu được gửi; Bearer sai trả 401. Không có Bearer thì cấp/kiểm tra cookie khách HMAC riêng cho chatbot. Không kế thừa JwtAuthGuard và không cấp quyền nghiệp vụ cho khách.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `jwt` | `JwtService` | private readonly | `constructor / khai báo nguồn` |
| `config` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `canActivate(context: ExecutionContext)` | TypeScript suy luận từ thân hàm | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.18. ChatService
* **Nguồn mã**: [chat.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.service.ts>)
Điều phối LangGraph scope → retrieve → verify; cung cấp tool tra cứu chỉ đọc, đọc lại evidence trước khi trả, chọn ID đã xác minh và định dạng câu trả lời từ backend.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `providers` | `ChatProvider` | private readonly | `constructor / khai báo nguồn` |
| `reader` | `ChatReadService` | private readonly | `constructor / khai báo nguồn` |
| `contexts` | `ChatContextService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `run(userId: string \| undefined, prompt: string, emit: Emit, signal: AbortSignal, conversationId?: string, owner?: string)` | TypeScript suy luận từ thân hàm | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.19. ChatReadService
* **Nguồn mã**: [chat.read.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.read.service.ts>)
Đọc dữ liệu công khai hoặc dữ liệu cá nhân đã kiểm tra tài khoản ACTIVE, enrollment và mở bài; chuyển tra cứu quản trị sang ChatStaffService. Dùng MongoDB Connection trực tiếp, không tiêm Model từng schema.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `db` | `Connection` | private readonly | `constructor / khai báo nguồn` |
| `staff` | `ChatStaffService [0..1]` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `actor(userId: string \| undefined)` | TypeScript suy luận từ thân hàm | public async |
| `hasEnrollment(userId: string)` | TypeScript suy luận từ thân hàm | public async |
| `read(userId: string \| undefined, kind: string, query: string, lessonId?: string, options: { excludeIds?: string[]; courseIds?: string[]; courseType?: 'ANY' \| 'FREE' \| 'PRO'; instructorName?: string; })` | `Promise<Evidence[]>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.20. ChatStaffService
* **Nguồn mã**: [chat.staff.service.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.staff.service.ts>)
Đọc số liệu quản trị theo vai trò; giảng viên chỉ thấy phạm vi khóa phụ trách. ADMIN và ACCOUNTANT được hỏi finance_summary; các thống kê khác áp dụng danh sách quyền trong chat.access.ts.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `db` | `Connection` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `read(actor: ChatActor, kind: string, query: string, courseIds: string[], excludeIds: string[])` | `Promise<Evidence[]>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.21. ChatContextService
* **Nguồn mã**: [chat.context.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.context.ts>)
Đọc/ghi ngữ cảnh theo khóa tổng hợp; tạo TTL index expiresAt với expireAfterSeconds: 0. Thời hạn được tính khi save, không phải liên kết bắt buộc với tài khoản User.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `db` | `Connection` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `onModuleInit()` | TypeScript suy luận từ thân hàm | public async |
| `load(userId: string, conversationId?: string)` | `Promise<ChatContext \| undefined>` | public async |
| `save(userId: string, conversationId: string \| undefined, context: Omit<ChatContext, '_id' \| 'expiresAt'>)` | TypeScript suy luận từ thân hàm | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.22. ChatProvider
* **Nguồn mã**: [chat.provider.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.provider.ts>)
Đọc cấu hình chính/phụ và tạo ProviderSession cho mỗi lượt. Gemini qua endpoint tương thích OpenAI hoặc OpenAI; chỉ chuyển dự phòng với nhóm lỗi cấu hình/mạng/timeout đã cho phép.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `config` | `ConfigService` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `configuration(slot: 'PRIMARY' \| 'FALLBACK')` | `ProviderConfig \| undefined` | private |
| `create(c: ProviderConfig)` | `ChatOpenAI` | private |
| `session(signal: AbortSignal, onFallback: () => void)` | `ProviderSession` | public |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

### 8.23. ProviderSession
* **Nguồn mã**: [chat.provider.ts](<C:/Users/congchuc/OneDrive - zzz/LVTN/src/modules/chat/chat.provider.ts>)
Đối tượng runtime riêng cho mỗi lượt chat. Giữ factory model chính/phụ, AbortSignal và timeout; chỉ chuyển dự phòng tối đa một lần. Không có collection và không chia sẻ trạng thái người dùng giữa các lượt.

#### Thuộc tính khai báo và tham số constructor trở thành thuộc tính
| Thuộc tính | Kiểu | Phạm vi | Khai báo / mặc định |
| :--- | :--- | :--- | :--- |
| `secondary` | `boolean` | private | `false` |
| `primary` | `() => ChatOpenAI` | private readonly | `constructor / khai báo nguồn` |
| `fallback` | `(() => ChatOpenAI) \| undefined` | private readonly | `constructor / khai báo nguồn` |
| `signal` | `AbortSignal` | private readonly | `constructor / khai báo nguồn` |
| `onFallback` | `() => void` | private readonly | `constructor / khai báo nguồn` |
| `timeoutMs` | `number` | private readonly | `constructor / khai báo nguồn` |

#### Phương thức khai báo
| Phương thức và tham số | Trả về khai báo | Phạm vi |
| :--- | :--- | :--- |
| `attempt(factory: () => ChatOpenAI, call: (model: ChatOpenAI, signal: AbortSignal) => Promise<T>)` | `Promise<T>` | private async |
| `invoke(call: (model: ChatOpenAI, signal: AbortSignal) => Promise<T>)` | `Promise<T>` | public async |

Constructor được dùng để thể hiện thuộc tính tiêm phụ thuộc; biến cục bộ trong thân hàm không được trình bày như thuộc tính lớp.

## 9. Các ràng buộc nghiệp vụ và thiết kế quan trọng trong mã nguồn

1. **Kiểm soát quyền truy cập nội dung học tập**:
   * Học viên (`STUDENT`) bắt buộc phải có bản ghi `Enrollment` hợp lệ mới được xem nội dung bài giảng và tham gia hỏi đáp. Với khóa `PRO`, `Enrollment` chỉ được tạo khi `Order` hoàn tất thanh toán (`status = COMPLETED`).
   * Giảng viên phụ trách khóa học và Admin được hỗ trợ **Chế độ Xem thử (`isPreviewMode = true`)**: mở khóa toàn bộ chương/bài giảng để rà soát nội dung và làm thử trắc nghiệm mà không ghi đè dữ liệu vào `Enrollment` hay `LessonProgress`.
2. **Cơ chế học tuần tự và điều kiện hoàn thành bài giảng**:
   * Khi khởi tạo `Enrollment`, chỉ bài giảng đầu tiên có `LessonProgress.status = UNLOCKED`, tất cả bài sau đều `LOCKED`.
   * Đối với bài giảng có video (`duration > 0`), học viên phải tích lũy `watchedSeconds >= Math.ceil(duration * 0.6)` (xem tối thiểu **60% thời lượng video**) thì hệ thống mới ghi nhận `watchedFully = true` và mở khóa phần câu hỏi trắc nghiệm (nếu có).
   * Đối với bài giảng có câu hỏi trắc nghiệm (`hasQuiz = true`), học viên phải nộp đầy đủ tất cả câu hỏi của bài trong một lần chấm: nếu bài có `1` câu hỏi thì phải trả lời đúng **100%** (`1/1`); nếu bài có từ `2` câu hỏi trở lên thì phải đạt tối thiểu **70%** số câu đúng. Chỉ những câu trả lời đúng mới được trả về trường `explanation`.
3. **Phân tách trách nhiệm giữa Admin và Giảng viên trên `Course`**:
   * Chỉ `ADMIN` có quyền tạo mới khóa học nền (`createCourse`), chỉnh sửa thông tin nền/giá bán (`updateCourse`), duyệt (`approveCourse`), từ chối (`rejectCourse`), ẩn (`hideCourse`) hoặc xóa khóa học (`deleteCourse`).
   * `INSTRUCTOR` được phân công phụ trách khóa học có quyền biên soạn cấu trúc chương (`Chapter`), bài giảng (`Lesson`), câu hỏi trắc nghiệm (`QuizQuestion`) và gửi duyệt (`submitCourse`) hoặc thu hồi yêu cầu duyệt (`withdrawCourse`). Nếu giảng viên chỉnh sửa nội dung của một khóa học đang ở trạng thái `APPROVED`, khóa học sẽ tự động chuyển về `DRAFT` để đảm bảo kiểm duyệt lại trước khi xuất bản.
4. **Ràng buộc an toàn thanh toán VietQR payOS**:
   * Mọi phép tính giá ưu đãi và mã giảm giá đều thực hiện ở phía Server (`OrdersService.computePriceAndCoupon`), đảm bảo số tiền thanh toán tối thiểu `2.000đ`.
   * Webhook từ payOS (`POST /api/v1/payments/payos/webhook`) được kiểm tra chữ ký `HMAC-SHA256` bằng thuật toán so sánh hằng thời gian (`timingSafeEqual`). Mỗi giao dịch ngân hàng có mã `reference` duy nhất (`unique`) trong `PaymentTransaction` để chống cộng trùng hoặc xử lý lặp.
5. **Ràng buộc đánh giá khóa học và kiểm duyệt cộng đồng 2 tuyến**:
   * Chỉ học viên đã hoàn thành 100% khóa học (`Enrollment.status === COMPLETED` hoặc `progressPercent >= 100`) mới được gửi đánh giá `CourseReview`.
   * Khi một bình luận (`LessonComment`) hoặc đánh giá (`CourseReview`) bị báo cáo vi phạm: nếu tác giả nội dung là học viên thì báo cáo vào hàng đợi Tuyến 1 (`PENDING`) của Giảng viên phụ trách khóa học; nếu tác giả nội dung là chính Giảng viên hoặc Admin (hoặc khi Giảng viên bấm chuyển cấp) thì báo cáo được đẩy lên hàng đợi Tuyến 2 (`ESCALATED`) của Admin.
   * Thang xử phạt tự động gồm 4 cấp (`computePenalty` khi Admin chọn `APPLY_PENALTY`): từ 1–3 lần vi phạm: nhắc nhở; từ 4–6 lần: hạn chế bình luận 24 giờ; từ 7–10 lần: hạn chế bình luận 7 ngày & cảnh cáo chính thức; trên 10 lần ($\ge 11$) hoặc vi phạm đặc biệt nghiêm trọng (`severeViolation = true`): khóa tài khoản theo quyết định của quản trị viên (`User.status = LOCKED`).

---

## 10. Giới hạn triển khai cần ghi đúng trong luận văn

* Các số lượng `int`, `double` trong tài liệu là quy ước UML; phần lớn được khai báo TypeScript `number` và Mongoose `Number`. Không có kiểu BSON `Long` riêng cho `payosOrderCode` trong schema.
* `PaymentTransaction.provider` và `PaymentTransaction.status`, cùng type alias `ProviderName`, là các tập giá trị chuỗi inline, không phải enum có tên được export. Vì vậy bảng 20 enum + 1 constant/union không phải toàn bộ tập giá trị hữu hạn trong dự án.
* `CertificateStatus.REVOKED` có trong enum nhưng không đồng nghĩa đã có API thu hồi chứng chỉ. `Certificate.fileUrl` được tạo với `null`, `qrCode` lưu đường dẫn xác thực, không phải dữ liệu ảnh QR/PDF đã sinh ở backend.
* OrdersService có interval 60.000 ms trong onModuleInit để quét đơn chờ quá hạn và xử lý reservation; onModuleDestroy dọn timer. Đây là timer trong process, không phải distributed scheduler hoặc cron framework.
* `CourseManageService.deleteCourse()` hiện xóa document khóa học và dọn tệp; không kiểm tra đầy đủ đăng ký/đơn hàng hoặc cascade xóa các collection liên quan. Không mô tả chức năng này như cơ chế toàn vẹn tham chiếu đã hoàn chỉnh.
* `watchedSeconds` được backend chuẩn hóa và so sánh ngưỡng 60%, nhưng số giây do client gửi lên. Đây là điều kiện tiến độ hiện tại, không phải bằng chứng độc lập chống gian lận xem video.


## 11. Quy tắc khuyến mãi và chatbot cần thể hiện đúng

* Chương trình cha giữ chính sách và perUserLimit; mỗi mã con có usageLimit riêng. Không thêm thuộc tính tổng quota chương trình chưa có trong mã. Policy bị khóa khi phát hành mã. Chỉ ADMIN quản trị chương trình/mã.
* Preview không giữ lượt. Tạo đơn giữ lượt trước khi gọi payOS; tái sử dụng đơn cùng giá/mã không giữ thêm. Lỗi QR/hủy/hết hạn trả lượt. Lượt USED vẫn chiếm slot; RELEASED không chiếm slot nhưng giữ lịch sử. unique partial indexes chống tranh chấp trên MongoDB standalone, không giả định đang dùng multi-document transaction.
* Order, CouponCode, CouponCampaign và CouponRedemption là các collection độc lập. Xóa mềm không xóa dây chuyền và không đặt lại lượt. Snapshot giá/chính sách bảo toàn đơn cũ. TEST2K là nhánh thử nghiệm riêng ngoài production, không phải bằng chứng BuiltinCouponRule thương mại còn tồn tại.
* Nhận tiền sau khi reservation đã trả tạo giao dịch và paymentReviewReason nhưng không tự chuyển COMPLETED/cấp Enrollment. Không khẳng định có hoàn tiền hoặc xử lý đối soát tự động hoàn chỉnh.
* Chatbot cho khách tra cứu công khai; tài khoản được đọc dữ liệu cá nhân/phạm vi quản trị theo backend. Giảng viên bị giới hạn khóa phụ trách; tài chính dành ADMIN/ACCOUNTANT. Không có tool đăng ký học, thanh toán, sửa tiến độ hoặc cấp chứng chỉ.
* LangGraph scope → retrieve → verify chỉ là graph runtime, không phải các collection mới. Model chọn evidence ID; server kiểm tra và đọc lại bằng chứng rồi phát nội dung. Các hàm assertChatAccess, checkEvidence, formatAnswer là hàm module, không gán thành phương thức trên User/Course.
* Chat_contexts lưu refs/listing và TTL 24 giờ, không phải lịch sử hội thoại đầy đủ. Không có class ChatMessage hay vector database trong triển khai này. Truy xuất hướng dẫn hiện theo lexical retrieval, không có embedding/index vector.
* ProviderSession được tạo mỗi lượt; ChatProvider phụ thuộc việc tạo phiên, không sở hữu một phiên dùng chung lâu dài. Các Model Mongoose, Connection, JwtService, ConfigService, ChatOpenAI, AbortSignal và các DTO chỉ được nêu dưới dạng kiểu/tham số, không thêm giả vào nhóm collection nghiệp vụ.
* Cấu hình provider, timeout và guard không cho phép suy ra chatbot chống mọi prompt injection tuyệt đối. SSE timeout 60 giây; giới hạn đồng thời hiện theo process. API key chỉ là thuộc tính kiểu string trong ProviderConfig; không có giá trị khóa thật trong tài liệu hay sơ đồ.

## 12. Phạm vi kiểm tra và bảo toàn thiết kế cũ

Các bảng thuộc tính/nghiệp vụ dữ liệu cũ được giữ, trừ Order được thêm bốn thuộc tính và các mô tả đã thay đổi. Các association/composition cũ còn đúng được giữ nguyên logic và bội số; các đường trùng/cùng quan hệ được hợp nhất, không xóa ba vai trò độc lập User–Report. Bỏ hai lớp thử Class1/Class2 không thuộc mã nguồn và BuiltinCouponRule đã bị thay thế.

Thành viên service được trích bằng TypeScript AST; chỉ liệt kê thuộc tính khai báo/constructor properties và method của lớp, không coi biến local, hàm tự do hoặc hàm do Mongoose sinh là method class. Return type không ghi tường minh được đánh dấu TypeScript suy luận. Các diagram chính có thể cần tinh chỉnh nhãn khi mở trong phiên bản StarUML đang dùng; không tuyên bố đã kiểm thử giao diện StarUML hoặc gọi AI/payOS thật. Đây là thay đổi tài liệu/sơ đồ, không sửa mã nghiệp vụ và không truy cập dữ liệu MongoDB.
