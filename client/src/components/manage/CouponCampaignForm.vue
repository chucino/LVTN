<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { manageCourseService } from '@/services/manage-courses.api';
import { getCourseErrorMessage } from '@/lib/course-format';
import type { CampaignPayload, CouponCampaign } from '@/types/coupon';
const props = defineProps<{ campaign: CouponCampaign | null; busy: boolean }>();
const emit = defineEmits<{ save: [payload: CampaignPayload]; cancel: [] }>();
const localDate = (value: string) => {
  const d = new Date(value);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
const initial = props.campaign;
const form = reactive<CampaignPayload>({
  name: initial?.name ?? '',
  description: initial?.description ?? '',
  discountType: initial?.discountType ?? 'PERCENT',
  discountValue: initial?.discountValue ?? 10,
  maxDiscountAmount: initial?.maxDiscountAmount ?? null,
  minOrderAmount: initial?.minOrderAmount ?? 0,
  applicableCourseIds: [...(initial?.applicableCourseIds ?? [])],
  allowOnSaleCourses: initial?.allowOnSaleCourses ?? true,
  startsAt: localDate(initial?.startsAt ?? new Date().toISOString()),
  endsAt: localDate(
    initial?.endsAt ?? new Date(Date.now() + 30 * 86400000).toISOString(),
  ),
  perUserLimit: initial?.perUserLimit ?? 1,
  status: initial?.status ?? 'DRAFT',
});
const courses = ref<{ id: string; title: string }[]>([]);
const courseKeyword = ref('');
const error = ref('');
async function searchCourses() {
  try {
    courses.value = (
      await manageCourseService.list({
        type: 'PRO',
        keyword: courseKeyword.value.trim() || undefined,
        limit: 50,
      })
    ).items;
  } catch (err) {
    error.value = getCourseErrorMessage(err);
  }
}
function submit() {
  error.value = '';
  if (new Date(form.endsAt) <= new Date(form.startsAt)) {
    error.value = 'Ngày kết thúc phải sau ngày bắt đầu.';
    return;
  }
  emit('save', {
    ...form,
    name: form.name.trim(),
    maxDiscountAmount: form.maxDiscountAmount
      ? Number(form.maxDiscountAmount)
      : null,
    startsAt: new Date(form.startsAt).toISOString(),
    endsAt: new Date(form.endsAt).toISOString(),
  });
}
onMounted(searchCourses);
</script>

<template>
  <form class="campaign-form space-y-5" @submit.prevent="submit">
    <p v-if="error" class="manage-alert-error" role="alert">{{ error }}</p>
    <label class="field"
      >Tên chương trình<input
        v-model="form.name"
        class="manage-input"
        required
        maxlength="120"
    /></label>
    <label class="field"
      >Mô tả<textarea
        v-model="form.description"
        class="manage-input"
        rows="2"
        maxlength="1000"
      />
    </label>
    <div class="grid gap-4 sm:grid-cols-2">
      <label class="field"
        >Hình thức giảm<select v-model="form.discountType" class="manage-input">
          <option value="PERCENT">Theo phần trăm (%)</option>
          <option value="FIXED">Theo số tiền (đ)</option>
        </select></label
      >
      <label class="field"
        >Giá trị giảm ({{ form.discountType === 'PERCENT' ? '%' : 'đ' }})<input
          v-model.number="form.discountValue"
          class="manage-input"
          type="number"
          min="1"
          :max="form.discountType === 'PERCENT' ? 100 : 1000000000"
          required
      /></label>
      <label class="field"
        >Mức giảm tối đa (đ, bỏ trống nếu không giới hạn)<input
          v-model.number="form.maxDiscountAmount"
          class="manage-input"
          type="number"
          min="1"
          max="1000000000"
      /></label>
      <label class="field"
        >Đơn tối thiểu (đ)<input
          v-model.number="form.minOrderAmount"
          class="manage-input"
          type="number"
          min="0"
          max="1000000000"
          required
      /></label>
      <label class="field"
        >Bắt đầu<input
          v-model="form.startsAt"
          class="manage-input"
          type="datetime-local"
          required
      /></label>
      <label class="field"
        >Kết thúc<input
          v-model="form.endsAt"
          class="manage-input"
          type="datetime-local"
          required
      /></label>
      <label class="field"
        >Số lượt mỗi học viên trong chương trình<input
          v-model.number="form.perUserLimit"
          class="manage-input"
          type="number"
          min="1"
          max="100"
          required
      /></label>
      <label class="field"
        >Trạng thái<select v-model="form.status" class="manage-input">
          <option value="DRAFT">Bản nháp</option>
          <option value="ACTIVE">Hoạt động</option>
          <option value="PAUSED">Tạm dừng</option>
          <option value="ENDED">Kết thúc</option>
        </select></label
      >
    </div>
    <label class="flex items-center gap-3 text-sm"
      ><input v-model="form.allowOnSaleCourses" type="checkbox" />Cho phép giảm
      thêm trên giá khóa học đang ưu đãi</label
    >
    <fieldset class="space-y-3 border-t border-surface-3 pt-4">
      <legend class="text-sm font-semibold">Khóa học áp dụng</legend>
      <p class="text-sm text-muted">
        Không chọn khóa nào nghĩa là áp dụng cho tất cả khóa Pro.
      </p>
      <div class="flex gap-2">
        <input
          v-model="courseKeyword"
          class="manage-input min-w-0 flex-1"
          aria-label="Tìm khóa học"
          placeholder="Tìm tên khóa học Pro"
        /><button
          class="manage-button-secondary"
          type="button"
          @click="searchCourses"
        >
          Tìm
        </button>
      </div>
      <div class="max-h-40 space-y-2 overflow-y-auto">
        <label
          v-for="course in courses"
          :key="course.id"
          class="flex items-start gap-3 text-sm"
          ><input
            v-model="form.applicableCourseIds"
            type="checkbox"
            :value="course.id"
            class="mt-1"
          />{{ course.title }}</label
        >
        <p v-if="!courses.length" class="text-sm text-muted">
          Không tìm thấy khóa học Pro.
        </p>
      </div>
      <p class="text-sm text-muted">
        Đã chọn {{ form.applicableCourseIds.length }} khóa.
      </p>
    </fieldset>
    <p class="text-sm text-muted">
      Chính sách được khóa sau khi phát hành mã đầu tiên. Số lượng được đặt
      riêng cho từng mã.
    </p>
    <div class="flex justify-end gap-3">
      <button
        type="button"
        class="manage-button-secondary"
        :disabled="busy"
        @click="emit('cancel')"
      >
        Hủy</button
      ><button type="submit" class="manage-button-primary" :disabled="busy">
        {{ busy ? 'Đang lưu…' : 'Lưu chương trình' }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
}
</style>
