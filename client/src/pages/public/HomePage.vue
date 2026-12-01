<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ListChecks,
  PlayCircle,
  ShieldCheck,
} from 'lucide-vue-next';
import CourseSection from '@/components/course/CourseSection.vue';
import HeroCodeWindow from '@/components/illustrations/HeroCodeWindow.vue';
import LanguageBadges from '@/components/illustrations/LanguageBadges.vue';
import {
  formatCourseDuration,
  formatCoursePrice,
  getCourseErrorMessage,
} from '@/lib/course-format';
import { coursesApi } from '@/services/courses.api';
import { enrollmentsApi } from '@/services/enrollments.api';
import { useAuthStore } from '@/stores/auth.store';
import type {
  Category,
  CourseCard as CourseCardType,
  CourseType,
} from '@/types/course';
import type { MyEnrolledCourseItem } from '@/types/learning';

const authStore = useAuthStore();

interface CourseCollectionState {
  courses: CourseCardType[];
  loading: boolean;
  error: string | null;
}

const featured = reactive<CourseCollectionState>({
  courses: [],
  loading: true,
  error: null,
});
const free = reactive<CourseCollectionState>({
  courses: [],
  loading: true,
  error: null,
});
const pro = reactive<CourseCollectionState>({
  courses: [],
  loading: true,
  error: null,
});
const categories = ref<Category[]>([]);

async function loadCollection(
  state: CourseCollectionState,
  type?: CourseType,
): Promise<void> {
  state.loading = true;
  state.error = null;
  try {
    state.courses = type
      ? (await coursesApi.getCourses({ type, page: 1, limit: 3 })).items
      : await coursesApi.getFeaturedCourses(3);
  } catch (error) {
    state.error = getCourseErrorMessage(error);
  } finally {
    state.loading = false;
  }
}

// Dữ liệu tiến độ học tập thực tế của học viên (nếu đã đăng nhập) & danh sách khóa học tiêu biểu để khám phá nhanh
const myEnrolledCourses = ref<MyEnrolledCourseItem[]>([]);
const selectedEnrolledIndex = ref(0);
const selectedShowcaseIndex = ref(0);

const hasEnrolledCourses = computed(
  () =>
    authStore.isAuthenticated &&
    authStore.user?.role === 'STUDENT' &&
    myEnrolledCourses.value.length > 0,
);

const displayedEnrolledCourses = computed(() =>
  myEnrolledCourses.value.slice(0, 5),
);

const activeEnrolledCourse = computed<MyEnrolledCourseItem | null>(() => {
  const list = displayedEnrolledCourses.value;
  if (list.length === 0) return null;
  return list[selectedEnrolledIndex.value] ?? list[0] ?? null;
});

const activeEnrolledCompletedLessons = computed(() => {
  const current = activeEnrolledCourse.value;
  if (!current) return 0;
  if (current.status === 'COMPLETED' || current.progressPercent >= 100) {
    return current.totalLessons;
  }
  return Math.min(
    current.totalLessons,
    Math.round((current.progressPercent / 100) * current.totalLessons),
  );
});

const showcaseCourses = computed<CourseCardType[]>(() => {
  const map = new Map<string, CourseCardType>();
  for (const c of [...featured.courses, ...free.courses, ...pro.courses]) {
    if (!map.has(c.id)) map.set(c.id, c);
  }
  return Array.from(map.values()).slice(0, 5);
});

const activeShowcaseCourse = computed<CourseCardType | null>(() => {
  const list = showcaseCourses.value;
  if (list.length === 0) return null;
  return list[selectedShowcaseIndex.value] ?? list[0] ?? null;
});

// Fetch the public description for the selected course; keep each response keyed by ID
// so rapidly switching courses cannot display the previous course's description.
const activePreviewId = computed(() =>
  hasEnrolledCourses.value
    ? activeEnrolledCourse.value?.courseId
    : activeShowcaseCourse.value?.id,
);
const descriptions = reactive<
  Record<string, { state: 'loading' | 'ready' | 'error'; text: string }>
>({});
const activeDescriptionState = computed(() =>
  activePreviewId.value
    ? descriptions[activePreviewId.value]?.state
    : undefined,
);
const activeCourseDescription = computed(() => {
  const entry = activePreviewId.value
    ? descriptions[activePreviewId.value]
    : undefined;
  if (!entry || entry.state === 'loading') return 'Đang tải mô tả khóa học…';
  if (entry.state === 'error')
    return 'Chưa thể tải mô tả. Bạn có thể xem thêm tại trang chi tiết khóa học.';
  return entry.text || 'Khóa học chưa có mô tả.';
});
watch(
  activePreviewId,
  async (id) => {
    if (!id || descriptions[id]) return;
    descriptions[id] = { state: 'loading', text: '' };
    try {
      const detail = await coursesApi.getCourseById(id);
      descriptions[id] = { state: 'ready', text: detail.description.trim() };
    } catch {
      descriptions[id] = { state: 'error', text: '' };
    }
  },
  { immediate: true },
);

async function loadMyEnrolledProgress(): Promise<void> {
  if (!authStore.isAuthenticated || authStore.user?.role !== 'STUDENT') {
    myEnrolledCourses.value = [];
    selectedEnrolledIndex.value = 0;
    return;
  }
  try {
    const list = await enrollmentsApi.getMyCourses();
    myEnrolledCourses.value = list;
    selectedEnrolledIndex.value = 0;
  } catch {
    myEnrolledCourses.value = [];
  }
}

watch(
  () => [authStore.isAuthenticated, authStore.user?.id, authStore.user?.role],
  () => {
    void loadMyEnrolledProgress();
  },
  { immediate: true },
);

const steps = [
  {
    icon: PlayCircle,
    badge: 'Video theo chương',
    title: 'Xem bài giảng video',
    text: 'Mỗi chương chia thành các bài ngắn. Dừng, tua lại và học tiếp bất cứ lúc nào.',
    tags: ['Phát tự động', 'Lưu vị trí xem'],
  },
  {
    icon: ListChecks,
    badge: 'Kiểm tra hiểu bài',
    title: 'Làm trắc nghiệm sau bài',
    text: 'Câu hỏi kèm giải thích đáp án giúp bạn kiểm tra mình đã hiểu bài hay chưa.',
    tags: ['Mở khóa tuần tự', 'Giải thích chi tiết'],
  },
  {
    icon: BarChart3,
    badge: 'Hồ sơ học tập',
    title: 'Theo dõi tiến độ',
    text: 'Hồ sơ cá nhân lưu lại các khóa đã đăng ký, tiến độ từng chương và cấp chứng chỉ khi hoàn tất.',
    tags: ['Thống kê %', 'Chứng chỉ xác thực'],
  },
];

const faqs = [
  {
    q: 'Khóa học Free và khóa học Pro khác nhau như thế nào?',
    a: 'Khóa Free miễn phí hoàn toàn, tập trung vào kiến thức nền tảng với video YouTube nhúng hoặc video tải lên máy chủ. Khóa Pro đi sâu vào dự án thực tế, video lưu trên máy chủ NextCode kèm ghi chép, tóm tắt và câu hỏi kiểm tra từng bài.',
  },
  {
    q: 'Thời lượng bài học và tiến độ được ghi nhận ra sao?',
    a: 'Mỗi bài giảng video được trích xuất thời lượng thực tế tự động khi đăng tải. Bạn có thể tạm dừng, xem lại bất kỳ đoạn nào và tiếp tục học trên mọi thiết bị.',
  },
  {
    q: 'Làm sao để giảng viên xuất bản một khóa học lên NextCode?',
    a: 'Quản trị viên tạo khung khóa học và phân công giảng viên phụ trách. Giảng viên biên soạn chương, tải video, thiết lập câu hỏi trắc nghiệm rồi gửi duyệt trước khi khóa học hiển thị công khai.',
  },
  {
    q: 'Thông tin trên chứng chỉ hoàn thành khóa học lấy từ đâu?',
    a: 'Họ và tên in trên chứng chỉ được lấy từ trang Hồ sơ cá nhân của bạn. Bạn có thể cập nhật họ tên, ngày sinh và ảnh đại diện bất cứ lúc nào.',
  },
];

onMounted(() => {
  void loadCollection(featured);
  void loadCollection(free, 'FREE');
  void loadCollection(pro, 'PRO');
  coursesApi
    .getCategories()
    .then((list) => {
      categories.value = list;
    })
    .catch(() => {
      categories.value = [];
    });
});
</script>

<template>
  <!-- 1. HERO (Nền Trắng - bg-surface) -->
  <section
    data-ui
    class="no-radius overflow-hidden border-b border-surface-3 bg-surface"
  >
    <div
      class="mx-auto grid max-w-[var(--content-max)] items-center gap-12 px-[var(--margin)] public-hero lg:grid-cols-2"
    >
      <div class="enter-rise min-w-0">
        <h1
          class="public-hero-title font-extrabold leading-[1.15] tracking-tight text-ink"
        >
          Học lập trình bài bản cùng NextCode.
        </h1>
        <p class="mt-5 max-w-xl text-base leading-relaxed text-muted">
          Từ kiến thức nền tảng đến dự án thực tế: bài giảng video chia theo
          chương, trắc nghiệm sau mỗi bài và theo dõi tiến độ ngay trong hồ sơ
          của bạn.
        </p>
        <div class="mt-6 flex flex-wrap gap-3">
          <router-link
            :to="{ name: 'Courses' }"
            class="inline-flex items-center gap-2 bg-brand min-h-[var(--control-height)] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-hover"
          >
            Khám phá khóa học
            <ArrowRight class="h-4 w-4" />
          </router-link>
          <router-link
            :to="{ name: 'Courses', query: { type: 'FREE' } }"
            class="inline-flex items-center gap-2 border border-surface-3 bg-surface-2 min-h-[var(--control-height)] px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-3"
          >
            Học thử miễn phí
          </router-link>
        </div>
        <ul class="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          <li class="inline-flex items-center gap-2">
            <CheckCircle2 class="h-4 w-4 text-teal" /> Khóa Free không mất phí
          </li>
          <li class="inline-flex items-center gap-2">
            <CheckCircle2 class="h-4 w-4 text-teal" /> Trắc nghiệm kèm giải
            thích
          </li>
          <li class="inline-flex items-center gap-2">
            <CheckCircle2 class="h-4 w-4 text-teal" /> Học trên mọi thiết bị
          </li>
        </ul>
      </div>

      <div class="enter-rise-1 min-w-0 pb-6 sm:px-4">
        <HeroCodeWindow />
      </div>
    </div>
  </section>

  <!-- 2. CÔNG NGHỆ & LĨNH VỰC (Nền Xám nhạt - bg-ground) -->
  <section
    data-ui
    class="no-radius border-b border-surface-3 bg-ground section-space"
  >
    <div class="mx-auto max-w-[var(--content-max)] space-y-6 px-[var(--margin)]">
      <div class="border border-surface-3 bg-surface p-[var(--space-panel)] sm:p-[var(--space-panel-lg)]">
        <p class="mb-4 text-xs font-bold text-muted">
          Công nghệ trọng tâm bạn sẽ thực hành
        </p>
        <LanguageBadges />
      </div>

      <div v-if="categories.length">
        <h2 class="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Chọn lĩnh vực bạn quan tâm
        </h2>
        <p class="mt-1.5 text-sm text-muted">
          Khám phá lộ trình bài giảng được phân nhóm rõ ràng theo từng mảng
          chuyên môn.
        </p>
        <div class="mt-6 flex flex-wrap gap-3">
          <router-link
            v-for="category in categories"
            :key="category.id"
            :to="{ name: 'Courses', query: { categoryId: category.id } }"
            class="inline-flex items-center gap-2 border border-surface-3 bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:bg-tint hover:text-brand-soft"
          >
            {{ category.name }}
            <ArrowRight class="h-3.5 w-3.5 text-muted" />
          </router-link>
        </div>
      </div>
    </div>
  </section>

  <!-- 3. KHÓA HỌC NỔI BẬT (Nền Trắng - bg-surface) -->
  <CourseSection
    title="Khóa học nổi bật"
    description="Những khóa học được học viên quan tâm và đánh giá cao."
    surface="surface"
    :courses="featured.courses"
    :loading="featured.loading"
    :error="featured.error"
    @retry="loadCollection(featured)"
  />

  <!-- 4. CÁCH HỌC + BỘ TÍNH LỘ TRÌNH (Nền Xám nhạt - bg-ground) -->
  <section
    id="lo-trinh"
    data-ui
    class="no-radius scroll-mt-24 border-b border-surface-3 bg-ground section-space"
  >
    <div class="mx-auto max-w-[var(--content-max)] px-[var(--margin)]">
      <div class="max-w-2xl">
        <h2 class="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Cách học trên NextCode
        </h2>
        <p class="mt-2 text-base text-muted">
          Ba bước lặp lại ở mỗi bài, giúp bạn nắm vững kiến thức và nhớ lâu hơn.
        </p>
      </div>

      <div class="mt-5 grid gap-[var(--space-layout)] md:grid-cols-3">
        <div
          v-for="step in steps"
          :key="step.title"
          class="flex flex-col justify-between border border-surface-3 bg-surface p-[var(--space-panel)] sm:p-7"
        >
          <div>
            <div class="flex items-center justify-between gap-3">
              <span
                class="flex h-11 w-11 items-center justify-center rounded-xl bg-tint text-brand-soft"
              >
                <component :is="step.icon" class="h-5 w-5" />
              </span>
              <span
                class="border border-surface-3 bg-ground px-2.5 py-1 text-xs font-semibold text-muted"
              >
                {{ step.badge }}
              </span>
            </div>
            <h3 class="mt-5 text-lg font-bold text-ink">{{ step.title }}</h3>
            <p class="mt-2 text-sm leading-6 text-muted">{{ step.text }}</p>
          </div>

          <div
            data-ui
            class="mt-6 flex flex-wrap gap-2 border-t border-surface-3 pt-4"
          >
            <span
              v-for="tag in step.tags"
              :key="tag"
              class="border border-surface-3 bg-ground px-2.5 py-1 text-xs font-medium text-muted"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>

      <!-- TRƯỜNG HỢP 1: Học viên đã đăng nhập và có khóa học đang theo học -->
      <div
        v-if="hasEnrolledCourses && activeEnrolledCourse"
        class="mt-12 grid gap-[var(--space-layout)] border border-surface-3 bg-surface p-[var(--space-panel)] sm:p-[var(--space-panel-lg)] lg:grid-cols-12"
      >
        <div class="flex min-w-0 flex-col justify-between lg:col-span-5">
          <div>
            <span
              class="mb-2 inline-flex items-center border border-surface-3 bg-ground px-2.5 py-0.5 text-xs font-semibold text-brand-soft"
            >
              Tiến độ học tập thực tế
            </span>
            <h3 class="text-xl font-bold text-ink">Khóa học bạn đã đăng ký</h3>
            <p class="mt-1 text-sm text-muted">
              Chọn khóa học bên dưới để xem tiến độ hiện tại và tiếp tục bài
              giảng ngay.
            </p>

            <div
              class="mt-5 space-y-2"
              role="radiogroup"
              aria-label="Chọn khóa học của bạn"
            >
              <button
                v-for="(item, index) in displayedEnrolledCourses"
                :key="item.enrollmentId"
                type="button"
                role="radio"
                :aria-checked="selectedEnrolledIndex === index"
                class="w-full border px-4 py-3 text-left text-sm transition-colors"
                :class="
                  selectedEnrolledIndex === index
                    ? 'border-brand bg-brand text-white'
                    : 'border-surface-3 bg-ground text-ink hover:border-brand hover:bg-tint'
                "
                @click="selectedEnrolledIndex = index"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="truncate font-semibold">{{ item.title }}</span>
                  <span
                    class="shrink-0 text-xs font-bold tabular-nums"
                    :class="
                      selectedEnrolledIndex === index
                        ? 'text-white'
                        : item.status === 'COMPLETED'
                          ? 'text-teal'
                          : 'text-brand-soft'
                    "
                  >
                    {{ item.progressPercent }}%
                  </span>
                </div>
                <span
                  class="mt-0.5 block text-xs tabular-nums"
                  :class="
                    selectedEnrolledIndex === index
                      ? 'text-white/80'
                      : 'text-muted'
                  "
                >
                  GV: {{ item.instructorName }} · {{ item.totalLessons }} bài ·
                  {{ formatCourseDuration(item.totalDuration) }}
                </span>
              </button>
            </div>
          </div>

          <div class="mt-5 pt-2">
            <router-link
              :to="{ name: 'Profile', query: { tab: 'courses' } }"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-soft hover:underline"
            >
              <span
                >Xem tất cả khóa học trong Hồ sơ ({{
                  myEnrolledCourses.length
                }})</span
              >
              <ArrowRight class="h-3.5 w-3.5" />
            </router-link>
          </div>
        </div>

        <div
          class="flex min-w-0 flex-col justify-between bg-navy p-[var(--space-panel)] text-white [overflow-wrap:anywhere] sm:p-[var(--space-panel-lg)] lg:col-span-7"
        >
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span
                class="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 text-xs font-bold text-white/90"
              >
                <ShieldCheck
                  v-if="activeEnrolledCourse.status === 'COMPLETED'"
                  class="h-3.5 w-3.5 text-emerald-300"
                />
                <PlayCircle v-else class="h-3.5 w-3.5 text-sky-300" />
                <span>
                  {{
                    activeEnrolledCourse.status === 'COMPLETED'
                      ? 'ĐÃ HOÀN THÀNH KHÓA HỌC'
                      : 'ĐANG THEO HỌC · TIẾN ĐỘ THỰC TẾ'
                  }}
                </span>
              </span>
              <span class="text-xs font-semibold text-white/70">
                {{
                  activeEnrolledCourse.type === 'PRO'
                    ? 'Khóa học Pro'
                    : 'Khóa học Miễn phí'
                }}
              </span>
            </div>

            <h4
              class="mt-4 text-2xl font-extrabold leading-snug text-white sm:text-3xl"
            >
              {{ activeEnrolledCourse.title }}
            </h4>
            <p
              class="mt-3 text-sm leading-6 text-white/80 whitespace-pre-line"
              :aria-busy="activeDescriptionState === 'loading'"
            >
              {{ activeCourseDescription }}
            </p>
            <p class="mt-1 text-sm text-white/70">
              Giảng viên: {{ activeEnrolledCourse.instructorName }}
            </p>

            <!-- Thanh tiến độ thực tế -->
            <div class="mt-6">
              <div class="flex items-baseline justify-between">
                <span
                  class="text-xs font-semibold uppercase tracking-wider text-white/70"
                >
                  Mức độ hoàn thành
                </span>
                <span
                  class="text-3xl font-extrabold tabular-nums text-white"
                  aria-live="polite"
                >
                  {{ activeEnrolledCourse.progressPercent }}%
                </span>
              </div>
              <div
                class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/15"
              >
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="
                    activeEnrolledCourse.status === 'COMPLETED'
                      ? 'bg-emerald-400'
                      : 'bg-sky-400'
                  "
                  :style="{ width: `${activeEnrolledCourse.progressPercent}%` }"
                />
              </div>
            </div>
          </div>

          <dl
            class="mt-7 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3 sm:gap-4"
          >
            <div class="border border-white/15 bg-white/10 p-4">
              <dt class="text-xs text-white/70">Bài học đã hoàn thành</dt>
              <dd class="mt-1 text-xl font-bold tabular-nums">
                {{ activeEnrolledCompletedLessons }} /
                {{ activeEnrolledCourse.totalLessons }} bài
              </dd>
            </div>
            <div class="border border-white/15 bg-white/10 p-4">
              <dt class="text-xs text-white/70">Tổng thời lượng</dt>
              <dd class="mt-1 text-xl font-bold tabular-nums">
                {{ formatCourseDuration(activeEnrolledCourse.totalDuration) }}
              </dd>
            </div>
            <div class="border border-white/15 bg-white/10 p-4">
              <dt class="text-xs text-white/70">Chứng chỉ khóa học</dt>
              <dd class="mt-1 text-base font-bold">
                {{
                  activeEnrolledCourse.certificateCode
                    ? 'Đã cấp chứng chỉ'
                    : 'Cấp khi đạt 100%'
                }}
              </dd>
            </div>
          </dl>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <router-link
              :to="{
                name: 'CourseLearning',
                params: { courseId: activeEnrolledCourse.courseId },
                query: activeEnrolledCourse.lastLessonId
                  ? { lessonId: activeEnrolledCourse.lastLessonId }
                  : undefined,
              }"
              class="inline-flex items-center gap-2 bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
            >
              <PlayCircle class="h-4 w-4" />
              <span>
                {{
                  activeEnrolledCourse.status === 'COMPLETED'
                    ? 'Ôn lại bài giảng'
                    : 'Học tiếp ngay'
                }}
              </span>
            </router-link>

            <router-link
              v-if="activeEnrolledCourse.certificateCode"
              :to="{
                name: 'CertificateVerifyCode',
                params: { code: activeEnrolledCourse.certificateCode },
              }"
              class="inline-flex items-center gap-2 border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Award class="h-4 w-4 text-emerald-300" />
              <span>Xem chứng chỉ</span>
            </router-link>

            <router-link
              :to="{
                name: 'CourseDetail',
                params: { id: activeEnrolledCourse.courseId },
              }"
              class="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white/80 hover:text-white hover:underline"
            >
              <span>Xem trang giới thiệu khóa học</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </router-link>
          </div>
        </div>
      </div>

      <!-- TRƯỜNG HỢP 2: Khách chưa đăng nhập hoặc chưa đăng ký khóa học nào -->
      <div
        v-else-if="activeShowcaseCourse"
        class="mt-12 grid gap-[var(--space-layout)] border border-surface-3 bg-surface p-[var(--space-panel)] sm:p-[var(--space-panel-lg)] lg:grid-cols-12"
      >
        <div class="flex min-w-0 flex-col justify-between lg:col-span-5">
          <div>
            <h3 class="text-xl font-bold text-ink">Chọn khóa học để bắt đầu</h3>
            <p class="mt-1 text-sm text-muted">
              Chọn một khóa học tiêu biểu để xem cấu trúc đào tạo và truy cập
              trực tiếp vào khóa học.
            </p>

            <div
              class="mt-5 space-y-2"
              role="radiogroup"
              aria-label="Chọn khóa học tiêu biểu"
            >
              <button
                v-for="(course, index) in showcaseCourses"
                :key="course.id"
                type="button"
                role="radio"
                :aria-checked="selectedShowcaseIndex === index"
                class="w-full border px-4 py-3 text-left text-sm transition-colors"
                :class="
                  selectedShowcaseIndex === index
                    ? 'border-brand bg-brand text-white'
                    : 'border-surface-3 bg-ground text-ink hover:border-brand hover:bg-tint'
                "
                @click="selectedShowcaseIndex = index"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="truncate font-semibold">{{ course.title }}</span>
                  <span
                    class="shrink-0 text-xs font-bold"
                    :class="
                      selectedShowcaseIndex === index
                        ? 'text-white'
                        : course.type === 'FREE'
                          ? 'text-teal'
                          : 'text-[#f05123]'
                    "
                  >
                    {{
                      course.type === 'FREE'
                        ? 'Miễn phí'
                        : formatCoursePrice(
                            course.discountPrice ?? course.price,
                          )
                    }}
                  </span>
                </div>
                <span
                  class="mt-0.5 block text-xs tabular-nums"
                  :class="
                    selectedShowcaseIndex === index
                      ? 'text-white/80'
                      : 'text-muted'
                  "
                >
                  {{ course.level }} · {{ course.totalLessons }} bài ·
                  {{ formatCourseDuration(course.totalDuration) }}
                </span>
              </button>
            </div>
          </div>

          <div class="mt-5 pt-2">
            <router-link
              :to="{ name: 'Courses' }"
              class="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-soft hover:underline"
            >
              <span>Xem toàn bộ danh mục khóa học</span>
              <ArrowRight class="h-3.5 w-3.5" />
            </router-link>
          </div>
        </div>

        <div
          class="flex min-w-0 flex-col justify-between bg-navy p-[var(--space-panel)] text-white [overflow-wrap:anywhere] sm:p-[var(--space-panel-lg)] lg:col-span-7"
        >
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2">
              <span
                class="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 text-xs font-bold text-white/90"
              >
                <BookOpen class="h-3.5 w-3.5 text-sky-300" />
                <span>
                  {{
                    activeShowcaseCourse.type === 'PRO'
                      ? 'LỘ TRÌNH CHUYÊN SÂU · KHÓA HỌC PRO'
                      : 'LỘ TRÌNH NỀN TẢNG · KHÓA MIỄN PHÍ'
                  }}
                </span>
              </span>
            </div>

            <h4
              class="mt-4 text-2xl font-extrabold leading-snug text-white sm:text-3xl"
            >
              {{ activeShowcaseCourse.title }}
            </h4>
            <p
              class="mt-3 text-sm leading-6 text-white/80 whitespace-pre-line"
              :aria-busy="activeDescriptionState === 'loading'"
            >
              {{ activeCourseDescription }}
            </p>
            <p class="mt-1.5 text-sm text-white/75">
              Giảng viên phụ trách:
              <strong class="text-white">{{
                activeShowcaseCourse.instructor.fullName
              }}</strong>
            </p>
          </div>

          <dl
            class="mt-7 grid grid-cols-1 gap-3 text-sm sm:grid-cols-3 sm:gap-4"
          >
            <div class="border border-white/15 bg-white/10 p-4">
              <dt class="text-xs text-white/70">Quy mô bài giảng</dt>
              <dd class="mt-1 text-xl font-bold tabular-nums">
                {{ activeShowcaseCourse.totalLessons }} bài học
              </dd>
            </div>
            <div class="border border-white/15 bg-white/10 p-4">
              <dt class="text-xs text-white/70">Thời lượng video</dt>
              <dd class="mt-1 text-xl font-bold tabular-nums">
                {{ formatCourseDuration(activeShowcaseCourse.totalDuration) }}
              </dd>
            </div>
            <div class="border border-white/15 bg-white/10 p-4">
              <dt class="text-xs text-white/70">Chứng chỉ hoàn thành</dt>
              <dd class="mt-1 text-base font-bold text-emerald-300">
                Cấp tự động khi đạt 100%
              </dd>
            </div>
          </dl>

          <div class="mt-7 flex flex-wrap items-center gap-3">
            <router-link
              :to="{
                name: 'CourseDetail',
                params: { id: activeShowcaseCourse.id },
              }"
              class="inline-flex items-center gap-2 bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-hover"
            >
              <PlayCircle class="h-4 w-4" />
              <span>Xem &amp; Đăng ký khóa học này</span>
            </router-link>

            <router-link
              :to="{ name: 'CertificateVerify' }"
              class="inline-flex items-center gap-2 border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Award class="h-4 w-4 text-emerald-300" />
              <span>Tra cứu chứng chỉ công khai</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- 5. KHÓA HỌC MIỄN PHÍ (Nền Trắng - bg-surface) -->
  <CourseSection
    title="Khóa học miễn phí"
    description="Bắt đầu ngay không cần thanh toán, phù hợp để làm quen với lập trình."
    type="FREE"
    surface="surface"
    :courses="free.courses"
    :loading="free.loading"
    :error="free.error"
    @retry="loadCollection(free, 'FREE')"
  />

  <!-- 6. KHÓA HỌC PRO (Nền Xám nhạt - bg-ground) -->
  <CourseSection
    title="Khóa học Pro"
    description="Học sâu với dự án thực tế, video trên máy chủ riêng, ghi chép và tóm tắt từng bài."
    type="PRO"
    surface="ground"
    :courses="pro.courses"
    :loading="pro.loading"
    :error="pro.error"
    @retry="loadCollection(pro, 'PRO')"
  />

  <!-- 7. SO SÁNH FREE / PRO (Nền Trắng - bg-surface) -->
  <section
    id="bang-gia"
    data-ui
    class="no-radius scroll-mt-24 border-b border-surface-3 bg-surface section-space"
  >
    <div class="mx-auto max-w-[1100px] px-[var(--margin)]">
      <div class="text-center">
        <h2 class="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          So sánh khóa học Free và Pro
        </h2>
        <p class="mt-2 text-sm text-muted">
          Lựa chọn hình thức học phù hợp với mục tiêu nâng cao kỹ năng của bạn.
        </p>
      </div>
      <div class="mt-8 overflow-x-auto border border-surface-3 bg-surface">
        <table class="w-full min-w-[540px] text-left text-base">
          <thead>
            <tr
              data-ui
              class="border-b border-surface-3 bg-surface-2 text-sm text-muted"
            >
              <th class="px-4 py-3 font-semibold text-ink">Hạng mục</th>
              <th class="px-4 py-3 font-bold text-teal">Khóa học Free</th>
              <th class="px-4 py-3 font-bold text-brand-soft">Khóa học Pro</th>
            </tr>
          </thead>
          <tbody>
            <tr data-ui class="border-b border-surface-3">
              <td class="px-4 py-3 font-medium text-muted">Chi phí</td>
              <td class="px-4 py-3 font-semibold text-ink">0đ (Miễn phí)</td>
              <td class="px-4 py-3 font-semibold text-ink">
                Theo từng khóa học
              </td>
            </tr>
            <tr data-ui class="border-b border-surface-3 bg-ground">
              <td class="px-4 py-3 font-medium text-muted">Nguồn video</td>
              <td class="px-4 py-3 text-ink">YouTube nhúng hoặc máy chủ</td>
              <td class="px-4 py-3 text-ink">Máy chủ riêng tốc độ cao</td>
            </tr>
            <tr data-ui class="border-b border-surface-3">
              <td class="px-4 py-3 font-medium text-muted">
                Mục lục chương và bài
              </td>
              <td class="px-4 py-3 text-ink">Đầy đủ, mở khóa tuần tự</td>
              <td class="px-4 py-3 text-ink">Đầy đủ, chuyên sâu theo dự án</td>
            </tr>
            <tr data-ui class="border-b border-surface-3 bg-ground">
              <td class="px-4 py-3 font-medium text-muted">
                Trắc nghiệm & Chứng chỉ
              </td>
              <td class="px-4 py-3 text-ink">
                Theo từng bài, có cấp chứng chỉ
              </td>
              <td class="px-4 py-3 text-ink">
                Kèm giải thích chi tiết & chứng chỉ
              </td>
            </tr>
            <tr>
              <td class="px-4 py-3 font-medium text-muted">
                Ghi chép và tóm tắt
              </td>
              <td class="px-4 py-3 text-muted">Không có</td>
              <td class="px-4 py-3 font-medium text-ink">
                Có đầy đủ theo từng bài giảng
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>

  <!-- 8. HỎI ĐÁP & CTA (Nền Xám nhạt - bg-ground) -->
  <section
    id="hoi-dap"
    data-ui
    class="no-radius scroll-mt-24 bg-ground section-space"
  >
    <div class="mx-auto max-w-[900px] px-[var(--margin)]">
      <div class="text-center">
        <h2 class="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Câu hỏi thường gặp
        </h2>
        <p class="mt-2 text-sm text-muted">
          Những thông tin cần biết trước khi bắt đầu hành trình học tập trên
          NextCode.
        </p>
      </div>
      <div class="mt-8 space-y-3">
        <details
          v-for="faq in faqs"
          :key="faq.q"
          class="group border border-surface-3 bg-surface p-5 transition-colors hover:border-brand"
        >
          <summary
            class="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-ink"
          >
            {{ faq.q }}
            <span
              class="text-xl text-brand-soft transition-transform group-open:rotate-45"
              aria-hidden="true"
              >+</span
            >
          </summary>
          <p
            data-ui
            class="mt-3 border-t border-surface-3 pt-3 text-sm leading-6 text-muted"
          >
            {{ faq.a }}
          </p>
        </details>
      </div>
    </div>

    <!-- CTA -->
    <div class="mx-auto mt-16 max-w-[var(--content-max)] px-[var(--margin)]">
      <div
        class="flex flex-col items-start justify-between gap-[var(--space-layout)] border border-surface-3 bg-navy p-[var(--space-panel-lg)] text-white sm:p-12 md:flex-row md:items-center"
      >
        <div>
          <h2 class="text-2xl font-bold text-white sm:text-3xl">
            Sẵn sàng bắt đầu bài học đầu tiên?
          </h2>
          <p class="mt-2 text-base text-white/70">
            Tạo tài khoản miễn phí và học thử ngay hôm nay.
          </p>
        </div>
        <router-link
          :to="authStore.isAuthenticated ? { name: 'Courses' } : '/register'"
          class="inline-flex shrink-0 items-center gap-2 bg-white min-h-[var(--control-height)] px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-tint"
        >
          {{ authStore.isAuthenticated ? 'Chọn khóa học' : 'Đăng ký miễn phí' }}
          <ArrowRight class="h-4 w-4" />
        </router-link>
      </div>
    </div>
  </section>
</template>
