import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';
import PublicLayout from '@/layouts/PublicLayout.vue';
import type { Role } from '@/types/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: PublicLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/pages/public/HomePage.vue'),
        meta: { title: 'NextCode - Học hôm nay, kiến tạo ngày mai' },
      },
      {
        path: 'courses',
        name: 'Courses',
        component: () => import('@/pages/public/CoursesPage.vue'),
        meta: { title: 'Khóa học lập trình - NextCode' },
      },
      {
        path: 'courses/:id',
        name: 'CourseDetail',
        component: () => import('@/pages/public/CourseDetailPage.vue'),
        meta: { title: 'Chi tiết khóa học - NextCode' },
      },
      {
        path: 'certificates/verify',
        name: 'CertificateVerify',
        component: () => import('@/pages/public/CertificateVerifyPage.vue'),
        meta: { title: 'Tra cứu chứng chỉ - NextCode' },
      },
      {
        path: 'certificates/verify/:code',
        name: 'CertificateVerifyCode',
        component: () => import('@/pages/public/CertificateVerifyPage.vue'),
        meta: { title: 'Xác thực chứng chỉ - NextCode' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: () => import('@/pages/student/ProfilePage.vue'),
        meta: { requiresAuth: true, title: 'Hồ sơ cá nhân - NextCode' },
      },
      {
        path: 'checkout/:courseId',
        name: 'CourseCheckout',
        component: () => import('@/pages/student/CourseCheckoutPage.vue'),
        meta: {
          requiresAuth: true,
          roles: ['STUDENT'] as Role[],
          title: 'Thanh toán khóa học Pro - NextCode',
        },
      },
    ],
  },
  {
    path: '/learn/:courseId',
    name: 'CourseLearning',
    component: () => import('@/pages/student/CourseLearningPage.vue'),
    meta: {
      requiresAuth: true,
      roles: ['STUDENT', 'INSTRUCTOR', 'ADMIN'] as Role[],
      title: 'Phòng học trực tuyến - NextCode',
    },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/public/LoginPage.vue'),
    meta: { guestOnly: true, title: 'Đăng nhập - NextCode' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/pages/public/RegisterPage.vue'),
    meta: { guestOnly: true, title: 'Đăng ký tài khoản - NextCode' },
  },
  {
    path: '/verify-otp',
    name: 'VerifyOtp',
    component: () => import('@/pages/public/VerifyOtpPage.vue'),
    meta: { title: 'Xác thực OTP - NextCode' },
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/pages/public/ForgotPasswordPage.vue'),
    meta: { guestOnly: true, title: 'Quên mật khẩu - NextCode' },
  },
  {
    path: '/reset-password',
    name: 'ResetPassword',
    component: () => import('@/pages/public/ResetPasswordPage.vue'),
    meta: { title: 'Đặt lại mật khẩu - NextCode' },
  },
  {
    path: '/dashboard',
    component: () => import('@/layouts/ManageLayout.vue'),
    meta: {
      requiresAuth: true,
      roles: ['INSTRUCTOR', 'ADMIN'] as Role[],
    },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/pages/dashboard/DashboardPage.vue'),
        meta: { title: 'Trang quản trị - NextCode' },
      },
      {
        path: 'courses',
        name: 'ManageCourses',
        component: () => import('@/pages/manage/ManageCoursesPage.vue'),
        meta: { title: 'Quản lý khóa học - NextCode' },
      },
      {
        path: 'courses/new',
        name: 'ManageCourseCreate',
        component: () => import('@/pages/manage/ManageCourseEditPage.vue'),
        meta: {
          title: 'Tạo khóa học nền - NextCode',
          roles: ['ADMIN'] as Role[],
        },
      },
      {
        path: 'courses/:id/edit',
        name: 'ManageCourseEdit',
        component: () => import('@/pages/manage/ManageCourseEditPage.vue'),
        meta: { title: 'Chỉnh sửa khóa học - NextCode' },
      },
      {
        path: 'courses/:id/students',
        name: 'ManageCourseStudents',
        component: () => import('@/pages/manage/ManageCourseStudentsPage.vue'),
        meta: {
          title: 'Quản lý học viên khóa học - NextCode',
          roles: ['INSTRUCTOR', 'ADMIN'] as Role[],
        },
      },
      {
        path: 'reports',
        name: 'ManageReports',
        component: () => import('@/pages/manage/ManageReportsPage.vue'),
        meta: {
          title: 'Báo cáo vi phạm bình luận - NextCode',
          roles: ['INSTRUCTOR', 'ADMIN'] as Role[],
        },
      },
      {
        path: 'users',
        name: 'ManageUsers',
        component: () => import('@/pages/manage/ManageUsersPage.vue'),
        meta: {
          title: 'Quản lý người dùng - NextCode',
          roles: ['ADMIN'] as Role[],
        },
      },
      {
        path: 'orders',
        name: 'ManageOrders',
        component: () => import('@/pages/manage/ManageOrdersPage.vue'),
        meta: {
          title: 'Quản lý đơn hàng & Thanh toán - NextCode',
          roles: ['ADMIN', 'ACCOUNTANT'] as Role[],
        },
      },
      {
        path: 'coupons',
        name: 'ManageCoupons',
        component: () => import('@/pages/manage/ManageCouponsPage.vue'),
        meta: { title: 'Quản lý mã giảm giá - NextCode', roles: ['ADMIN'] as Role[] },
      },
    ],
  },
  {
    path: '/manage',
    redirect: { name: 'Dashboard' },
  },
  {
    path: '/manage/:pathMatch(.*)*',
    redirect: (to) => {
      const rest = Array.isArray(to.params.pathMatch)
        ? to.params.pathMatch.join('/')
        : to.params.pathMatch || '';
      return { path: `/dashboard/${rest}`, query: to.query };
    },
  },
  {
    path: '/forbidden',
    name: 'Forbidden',
    component: () => import('@/pages/ForbiddenPage.vue'),
    meta: { title: 'Không có quyền truy cập - NextCode' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/',
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guard
router.beforeEach(async (to) => {
  const authStore = useAuthStore();

  // Cập nhật tiêu đề trang sớm để tab trình duyệt phản hồi ngay
  if (to.meta.title) {
    document.title = to.meta.title as string;
  }

  // Khởi chạy khôi phục phiên bằng cookie refresh token (chỉ chạy 1 lần duy nhất).
  // Với trang công khai không yêu cầu quyền hay guestOnly, cho phép hiển thị khung trang + Skeleton ngay
  // trong khi phiên đăng nhập được khôi phục song song ở nền.
  const restorePromise = authStore.ensureSessionRestored();
  const needsAuthDecision = Boolean(
    to.meta.requiresAuth || to.meta.guestOnly || to.meta.roles,
  );
  if (needsAuthDecision && !authStore.sessionReady) {
    await restorePromise;
  }

  // Kiểm tra yêu cầu đăng nhập
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'Login', query: { redirect: to.fullPath } };
  }

  // Kiểm tra trang dành riêng cho khách chưa đăng nhập (login/register)
  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'Home' };
  }

  const allowedRoles = to.meta.roles as Role[] | undefined;
  if (
    allowedRoles &&
    (!authStore.user || !allowedRoles.includes(authStore.user.role))
  ) {
    return { name: 'Forbidden' };
  }

  return true;
});

export default router;
