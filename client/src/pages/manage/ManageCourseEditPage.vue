<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRoute, useRouter } from 'vue-router';
import { AlertCircle, ArrowLeft, BookOpen, CheckCircle2, PlayCircle } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth.store';
import { useManageCourseEditor } from '@/composables/useManageCourseEditor';
import { useManageCatalog } from '@/composables/useManageCatalog';
import CourseInfoForm from '@/components/manage/CourseInfoForm.vue';
import CourseContentEditor from '@/components/manage/CourseContentEditor.vue';
import CourseStatusPanel from '@/components/manage/CourseStatusPanel.vue';
import { MANAGE_COURSE_TABS, type ManageCoursePayload, type ManageCourseTab } from '@/types/manage-course';

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const editor = useManageCourseEditor();
const catalog = useManageCatalog();
const editorCourse = editor.course;
const editorLoading = editor.loading;
const editorError = editor.error;
const editorBusyKey = editor.busyKey;
const editorIsSaving = editor.isSaving;
const catalogCategories = catalog.categories;
const catalogInstructors = catalog.instructors;
const catalogLoading = catalog.loadingCatalog;
const catalogError = catalog.catalogError;

const dirty = ref(false);
const successMessage = ref('');
const isAdmin = computed(() => authStore.user?.role === 'ADMIN');
const isCreating = computed(() => route.name === 'ManageCourseCreate');
const courseId = computed(() => typeof route.params.id === 'string' ? route.params.id : '');
const activeTab = computed<ManageCourseTab>(() => {
  const tab = route.query.tab;
  if (tab === 'info' || tab === 'content' || tab === 'status') return tab;
  return !isCreating.value && !isAdmin.value ? 'content' : 'info';
});
const pageTitle = computed(() => {
  if (isCreating.value) return 'Tạo khóa học';
  return editor.course.value?.title ?? 'Chỉnh sửa khóa học';
});
const isInfoReadOnly = computed(
  () => !isCreating.value && Boolean(!editor.course.value?.permissions.canEditInfo),
);
const isReadOnly = computed(
  () => Boolean(editor.course.value && !editor.course.value.permissions.canEdit),
);

function confirmDiscard(): boolean {
  return window.confirm('Bạn có thay đổi chưa lưu. Rời khỏi trang này và bỏ các thay đổi đó?');
}

onBeforeRouteLeave(() => {
  if (dirty.value && !confirmDiscard()) return false;
});

onBeforeRouteUpdate((to, from) => {
  if (dirty.value && to.fullPath !== from.fullPath) {
    if (!confirmDiscard()) return false;
    dirty.value = false;
  }
});

function beforeUnload(event: BeforeUnloadEvent) {
  if (!dirty.value) return;
  event.preventDefault();
  event.returnValue = '';
}

let syncTimer: ReturnType<typeof setInterval> | undefined;
let syncChannel: BroadcastChannel | null = null;
let lastRefreshAt = 0;

function triggerSilentRefresh(force = false) {
  if (
    isCreating.value ||
    !courseId.value ||
    dirty.value ||
    editorIsSaving.value ||
    editorLoading.value
  ) {
    return;
  }
  const now = Date.now();
  if (!force && now - lastRefreshAt < 2000) return;
  lastRefreshAt = now;
  void editor.refreshSilently(courseId.value);
}

function handleVisibilityOrFocus() {
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
    return;
  }
  triggerSilentRefresh();
}

onMounted(() => {
  lastRefreshAt = Date.now();
  window.addEventListener('beforeunload', beforeUnload);
  window.addEventListener('focus', handleVisibilityOrFocus);
  document.addEventListener('visibilitychange', handleVisibilityOrFocus);
  void catalog.loadCatalog(isAdmin.value).catch(() => undefined);

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      syncChannel = new BroadcastChannel('nextcode-manage-course-sync');
      syncChannel.onmessage = () => {
        triggerSilentRefresh(true);
      };
    } catch {
      syncChannel = null;
    }
  }

  syncTimer = setInterval(() => {
    if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
      return;
    }
    // Chỉ kiểm tra định kỳ khi đang mở tab Trạng thái và chờ đối phương chuyển trạng thái (Admin chờ Giảng viên gửi duyệt DRAFT -> PENDING, hoặc Giảng viên chờ Admin duyệt PENDING -> APPROVED)
    if (activeTab.value !== 'status' || !editorCourse.value) return;
    const currentStatus = editorCourse.value.status;
    const isAdminWaitingSubmit = isAdmin.value && currentStatus === 'DRAFT';
    const isInstructorWaitingApprove = !isAdmin.value && currentStatus === 'PENDING';
    if (isAdminWaitingSubmit || isInstructorWaitingApprove) {
      triggerSilentRefresh();
    }
  }, 5000);
});

onUnmounted(() => {
  window.removeEventListener('beforeunload', beforeUnload);
  window.removeEventListener('focus', handleVisibilityOrFocus);
  document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
  if (syncTimer) clearInterval(syncTimer);
  if (syncChannel) {
    syncChannel.close();
    syncChannel = null;
  }
});

watch(
  [isCreating, courseId],
  async ([creating, id]) => {
    successMessage.value = '';
    dirty.value = false;
    if (creating || !id) {
      editor.course.value = null;
      return;
    }
    try {
      await editor.load(id);
    } catch {
      // The composable exposes the error to the page.
    }
  },
  { immediate: true },
);

function setTab(tab: ManageCourseTab) {
  if (isCreating.value && tab !== 'info') return;
  void router.replace({
    query: { ...route.query, tab },
  });
  if (tab === 'status' || !dirty.value) {
    triggerSilentRefresh();
  }
}

async function saveInfo(
  payload: ManageCoursePayload,
  thumbnailFile: File | null = null,
) {
  successMessage.value = '';
  try {
    if (isCreating.value) {
      const created = await editor.create(payload, thumbnailFile);
      dirty.value = false;
      successMessage.value = 'Đã tạo khóa học ở trạng thái Nháp.';
      await router.replace({
        name: 'ManageCourseEdit',
        params: { id: created.id },
        query: { tab: 'content' },
      });
    } else {
      const updated = await editor.update(payload, thumbnailFile);
      dirty.value = false;
      successMessage.value = 'Đã lưu thông tin khóa học.';
      editor.course.value = updated;
    }
  } catch {
    // Error message from the API is shown below.
  }
}

async function handleStatusAction(
  action: 'submit' | 'withdraw' | 'approve' | 'reject' | 'hide' | 'delete',
  reason?: string,
) {
  if (action === 'delete') {
    try {
      await editor.deleteCourse();
      await router.push({ name: 'ManageCourses' });
    } catch {
      // Error message from the API is shown below.
    }
    return;
  }
  try {
    if (action === 'reject') await editor.reject(reason ?? '');
    else await editor.transition(action);
    successMessage.value = 'Đã cập nhật trạng thái khóa học.';
  } catch {
    // Error message from the API is shown below.
  }
}
</script>

<template>
  <section data-ui class="mx-auto max-w-5xl space-y-[var(--space-stack)]">
    <div class="flex flex-wrap items-center gap-3">
      <router-link :to="{ name: 'ManageCourses' }" class="bg-surface p-2 text-muted transition-colors hover:bg-surface-2 hover:text-ink" aria-label="Quay lại danh sách khóa học">
        <ArrowLeft class="h-4 w-4" />
      </router-link>
      <div class="min-w-0 flex-1">
        <p class="text-xs font-medium text-muted">{{ isCreating ? 'Course studio / Tạo mới' : 'Course studio / Biên soạn' }}</p>
        <h1 class="mt-1 truncate font-display text-2xl font-normal text-ink sm:text-3xl">{{ pageTitle }}</h1>
      </div>
      <span v-if="editorCourse" class="hidden items-center gap-1.5 bg-surface px-3 py-1.5 text-xs tabular-nums text-muted sm:inline-flex">
        <BookOpen class="h-3.5 w-3.5 text-brand-soft" />
        {{ editorCourse.totalChapters }} chương · {{ editorCourse.totalLessons }} bài
      </span>
      <router-link
        v-if="editorCourse && editorCourse.totalLessons > 0"
        :to="{ name: 'CourseLearning', params: { courseId: editorCourse.id } }"
        class="manage-button-secondary inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold"
        title="Xem khóa học"
      >
        <PlayCircle class="h-4 w-4 text-brand-soft" />
        <span>Xem khóa học</span>
      </router-link>
    </div>

    <div v-if="editorError || catalogError" class="manage-alert-error" role="alert">
      <AlertCircle class="h-4 w-4 shrink-0" />
      <span>{{ editorError || catalogError }}</span>
      <button v-if="!isCreating && courseId" type="button" class="ml-auto underline" @click="editor.load(courseId)">Thử lại</button>
    </div>
    <div v-if="successMessage" class="manage-alert-success" role="status">
      <CheckCircle2 class="h-4 w-4 shrink-0" /> {{ successMessage }}
    </div>

    <div v-if="editorLoading" class="space-y-4 bg-surface p-[var(--space-panel)]" aria-busy="true" aria-label="Đang tải khóa học">
      <div class="h-10 bg-surface-2" />
      <div class="h-32 bg-surface-2" />
      <div class="h-24 bg-surface-2" />
    </div>

    <template v-else-if="isCreating || editorCourse">
      <div v-if="editorCourse" class="flex gap-1 overflow-x-auto bg-surface p-1" role="tablist" aria-label="Các phần quản lý khóa học">
        <button
          v-for="tab in MANAGE_COURSE_TABS"
          :key="tab.value"
          type="button"
          class="whitespace-nowrap px-4 py-2 text-sm font-medium transition-colors"
          :class="activeTab === tab.value ? 'bg-surface-2 text-ink' : 'text-muted hover:bg-ground hover:text-ink'"
          :aria-selected="activeTab === tab.value"
          role="tab"
          @click="setTab(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>

      <CourseInfoForm
        v-if="activeTab === 'info'"
        :course="editorCourse"
        :categories="catalogCategories"
        :instructors="catalogInstructors"
        :is-admin="isAdmin"
        :busy="editorIsSaving"
        :read-only="isInfoReadOnly"
        :catalog-loading="catalogLoading"
        @dirty="dirty = $event"
        @save="saveInfo"
      />

      <CourseContentEditor
        v-else-if="activeTab === 'content' && editorCourse"
        :course="editorCourse"
        :read-only="isReadOnly"
        :busy-key="editorBusyKey"
        :error="editorError"
        :actions="editor.contentActions"
      />

      <CourseStatusPanel
        v-else-if="activeTab === 'status' && editorCourse"
        :course="editorCourse"
        :busy="editorIsSaving"
        @action="handleStatusAction"
      />
    </template>
    <div v-else-if="editorError" class="bg-surface p-[var(--space-panel)] text-center text-sm text-muted">
      Không thể mở khóa học. Hãy kiểm tra quyền truy cập hoặc tải lại trang.
    </div>
  </section>
</template>
