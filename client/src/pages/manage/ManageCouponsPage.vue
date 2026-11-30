<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ArrowLeft, Plus, RefreshCw, Search } from 'lucide-vue-next';
import CouponCampaignForm from '@/components/manage/CouponCampaignForm.vue';
import StudentRecipientSelect from '@/components/manage/StudentRecipientSelect.vue';
import ManageActionDialog from '@/components/manage/ManageActionDialog.vue';
import { couponsApi } from '@/services/coupons.api';
import { formatCoursePrice, getCourseErrorMessage } from '@/lib/course-format';
import type {
  CampaignPayload,
  CampaignStatus,
  CouponCampaign,
  CouponCode,
  CouponCodePayload,
  CouponPage,
  CouponRedemption,
} from '@/types/coupon';

const route = useRoute();
const router = useRouter();
const emptyPage = <T,>(): CouponPage<T> => ({
  items: [],
  total: 0,
  page: 1,
  totalPages: 1,
});
const campaigns = ref(emptyPage<CouponCampaign>());
const codes = ref(emptyPage<CouponCode>());
const history = ref(emptyPage<CouponRedemption>());
const selected = ref<CouponCampaign | null>(null);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
const success = ref('');
const keyword = ref('');
const tab = ref<'codes' | 'history'>('codes');
const editing = ref(false);
const editTarget = ref<CouponCampaign | null>(null);
const codeMode = ref<'single' | 'batch' | null>(null);
const audience = ref<'public' | 'private' | 'assigned'>('public');
const codeValue = ref('');
const usageLimit = ref(1);
const codeStartsAt = ref('');
const codeEndsAt = ref('');
const assignedUserId = ref('');
const campaignView = ref<'active' | 'deleted'>('active');
const codeView = ref<'active' | 'deleted'>('active');
const filterOptions = [
  { value: 'active', label: 'Tất cả' },
  { value: 'deleted', label: 'Đã xóa' },
] as const;
const campaignCounts = ref({ active: 0, deleted: 0 });
const codeCounts = ref({ active: 0, deleted: 0 });
type DeleteTarget =
  | { kind: 'campaign'; item: CouponCampaign }
  | { kind: 'code'; item: CouponCode };
const deleteTarget = ref<DeleteTarget | null>(null);
const deleteTitle = computed(() =>
  deleteTarget.value
    ? `Xóa ${deleteTarget.value.kind === 'campaign' ? `chương trình “${deleteTarget.value.item.name}”` : `mã “${deleteTarget.value.item.code}”`}?`
    : 'Xóa mã giảm giá',
);
const deleteDescription = computed(() =>
  deleteTarget.value?.kind === 'campaign'
    ? 'Chương trình và các mã thuộc chương trình sẽ không áp dụng được vào đơn mới. Lịch sử và các đơn đã giữ lượt được giữ nguyên. Bạn có thể khôi phục trong mục Đã xóa.'
    : 'Mã sẽ không áp dụng được vào đơn mới. Lịch sử và các đơn đã giữ lượt được giữ nguyên. Bạn có thể khôi phục trong mục Đã xóa của danh sách mã con.',
);
const prefix = ref('NEXTCODE');
const quantity = ref(10);
const generatedCodes = ref<string[]>([]);
const labels: Record<CampaignStatus, string> = {
  DRAFT: 'Bản nháp',
  ACTIVE: 'Hoạt động',
  PAUSED: 'Tạm dừng',
  ENDED: 'Kết thúc',
};
const redemptionLabels = {
  RESERVED: 'Đang giữ',
  USED: 'Đã sử dụng',
  RELEASED: 'Đã trả lượt',
};
const campaignId = computed(() =>
  typeof route.query.campaign === 'string' ? route.query.campaign : '',
);
const date = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString('vi-VN', {
        dateStyle: 'short',
        timeStyle: 'short',
      })
    : '—';
const discount = (item: CouponCampaign) =>
  item.discountType === 'PERCENT'
    ? `${item.discountValue}%`
    : formatCoursePrice(item.discountValue);
let loadVersion = 0;

async function load() {
  const version = ++loadVersion;
  loading.value = true;
  error.value = '';
  try {
    if (campaignId.value) {
      const [detail, codePage, historyPage, otherCodePage] = await Promise.all([
        couponsApi.detail(campaignId.value),
        couponsApi.codes(campaignId.value, codes.value.page, codeView.value),
        couponsApi.history(campaignId.value, history.value.page),
        couponsApi.codes(
          campaignId.value,
          1,
          codeView.value === 'active' ? 'deleted' : 'active',
        ),
      ]);
      if (version !== loadVersion) return;
      selected.value = detail;
      codes.value = codePage;
      history.value = historyPage;
      codeCounts.value =
        codeView.value === 'active'
          ? { active: codePage.total, deleted: otherCodePage.total }
          : { active: otherCodePage.total, deleted: codePage.total };
    } else {
      const [result, otherPage] = await Promise.all([
        couponsApi.list(
          campaigns.value.page,
          keyword.value.trim(),
          campaignView.value,
        ),
        couponsApi.list(
          1,
          keyword.value.trim(),
          campaignView.value === 'active' ? 'deleted' : 'active',
        ),
      ]);
      if (version !== loadVersion) return;
      campaigns.value = result;
      campaignCounts.value =
        campaignView.value === 'active'
          ? { active: result.total, deleted: otherPage.total }
          : { active: otherPage.total, deleted: result.total };
      selected.value = null;
    }
  } catch (err) {
    if (version === loadVersion) error.value = getCourseErrorMessage(err);
  } finally {
    if (version === loadVersion) loading.value = false;
  }
}

async function run(action: () => Promise<void>, message: string) {
  if (busy.value) return;
  busy.value = true;
  error.value = '';
  success.value = '';
  try {
    await action();
    success.value = message;
  } catch (err) {
    error.value = getCourseErrorMessage(err);
  } finally {
    busy.value = false;
  }
}

async function saveCampaign(payload: CampaignPayload) {
  await run(async () => {
    const item = editTarget.value
      ? await couponsApi.update(editTarget.value.id, payload)
      : await couponsApi.create(payload);
    editing.value = false;
    if (campaignId.value === item.id) await load();
    else
      await router.push({
        name: 'ManageCoupons',
        query: { campaign: item.id },
      });
  }, 'Đã lưu chương trình khuyến mãi.');
}

function edit(campaign: CouponCampaign | null) {
  editTarget.value = campaign;
  editing.value = true;
  success.value = '';
  error.value = '';
}
async function setStatus(status: CampaignStatus) {
  if (!selected.value) return;
  const id = selected.value.id;
  await run(async () => {
    await couponsApi.status(id, status);
    await load();
  }, 'Đã cập nhật trạng thái chương trình. Các đơn đã giữ lượt tiếp tục theo chính sách đã lưu.');
}
function openCode(mode: 'single' | 'batch') {
  codeMode.value = mode;
  codeValue.value = '';
  usageLimit.value = 1;
  assignedUserId.value = '';
  audience.value = 'public';
  codeStartsAt.value = '';
  codeEndsAt.value = '';
  generatedCodes.value = [];
}
async function saveCode() {
  if (!selected.value) return;
  const id = selected.value.id;
  if (audience.value === 'assigned' && !assignedUserId.value) {
    error.value = 'Hãy chọn học viên nhận mã.';
    return;
  }
  const payload: CouponCodePayload = {
    code: codeValue.value.trim().toUpperCase(),
    usageLimit: usageLimit.value,
    isPublic: audience.value === 'public',
    ...(audience.value === 'assigned'
      ? { assignedUserId: assignedUserId.value }
      : {}),
    ...(codeStartsAt.value
      ? { startsAt: new Date(codeStartsAt.value).toISOString() }
      : {}),
    ...(codeEndsAt.value
      ? { endsAt: new Date(codeEndsAt.value).toISOString() }
      : {}),
  };
  await run(async () => {
    await couponsApi.createCode(id, payload);
    codeMode.value = null;
    codes.value.page = 1;
    await load();
  }, 'Đã tạo mã giảm giá.');
}
async function generate() {
  if (!selected.value) return;
  const id = selected.value.id;
  await run(async () => {
    const result = await couponsApi.generate(id, {
      prefix: prefix.value.trim(),
      quantity: quantity.value,
      usageLimit: usageLimit.value,
    });
    generatedCodes.value = result.map((c) => c.code);
    codeMode.value = null;
    codes.value.page = 1;
    await load();
  }, 'Đã sinh mã riêng. Bạn có thể tải danh sách để phân phối.');
}
async function toggleCode(code: CouponCode) {
  await run(async () => {
    await couponsApi.codeStatus(
      code.id,
      code.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE',
    );
    await load();
  }, 'Đã cập nhật trạng thái mã.');
}
async function confirmDelete() {
  const target = deleteTarget.value;
  if (!target) return;
  deleteTarget.value = null;
  await run(async () => {
    if (target.kind === 'campaign') {
      await couponsApi.deleteCampaign(target.item.id);
      campaigns.value.page = 1;
      if (campaignId.value) await router.push({ name: 'ManageCoupons' });
      else await load();
    } else {
      await couponsApi.deleteCode(target.item.id);
      if (codes.value.items.length === 1 && codes.value.page > 1)
        codes.value.page--;
      await load();
    }
  }, 'Đã xóa khỏi danh sách đang dùng. Dữ liệu được giữ lại và có thể khôi phục trong mục Đã xóa.');
}
async function restoreCampaign(item: CouponCampaign) {
  await run(async () => {
    await couponsApi.restoreCampaign(item.id);
    if (
      !campaignId.value &&
      campaigns.value.items.length === 1 &&
      campaigns.value.page > 1
    )
      campaigns.value.page--;
    await load();
  }, 'Đã khôi phục chương trình ở trạng thái Tạm dừng. Kiểm tra thời hạn rồi kích hoạt khi cần.');
}
async function restoreCode(item: CouponCode) {
  await run(async () => {
    await couponsApi.restoreCode(item.id);
    if (codes.value.items.length === 1 && codes.value.page > 1)
      codes.value.page--;
    await load();
  }, 'Đã khôi phục mã ở trạng thái Đã tắt. Hãy bật mã khi muốn cho phép sử dụng lại.');
}
function downloadCodes() {
  const url = URL.createObjectURL(
    new Blob(['\uFEFFcode\r\n' + generatedCodes.value.join('\r\n')], {
      type: 'text/csv;charset=utf-8;',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = 'nextcode-coupon-codes.csv';
  link.click();
  URL.revokeObjectURL(url);
}
async function turnPage(kind: 'campaigns' | 'codes' | 'history', next: number) {
  ({ campaigns, codes, history })[kind].value.page = next;
  await load();
}
function selectCampaignView(view: 'active' | 'deleted') {
  if (view === campaignView.value || loading.value || busy.value) return;
  campaignView.value = view;
  campaigns.value.page = 1;
  void load();
}
function selectCodeView(view: 'active' | 'deleted') {
  if (view === codeView.value || loading.value || busy.value) return;
  codeView.value = view;
  codes.value.page = 1;
  void load();
}
watch(
  campaignId,
  () => {
    selected.value = null;
    editing.value = false;
    codeMode.value = null;
    success.value = '';
    generatedCodes.value = [];
    codes.value = emptyPage();
    codeView.value = 'active';
    history.value = emptyPage();
    void load();
  },
  { immediate: true },
);
</script>

<template>
  <div data-ui class="coupon-page space-y-5">
    <header class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0">
        <button
          v-if="campaignId || editing"
          type="button"
          class="mb-3 flex min-h-11 items-center gap-2 text-sm text-muted hover:text-ink"
          @click="
            editing ? (editing = false) : router.push({ name: 'ManageCoupons' })
          "
        >
          <ArrowLeft class="h-4 w-4" />{{
            editing ? 'Quay lại' : 'Tất cả chương trình'
          }}
        </button>
        <h1 class="text-2xl font-bold text-ink">
          {{
            editing
              ? editTarget
                ? 'Chỉnh sửa chương trình'
                : 'Tạo chương trình khuyến mãi'
              : (selected?.name ?? 'Mã giảm giá')
          }}
        </h1>
        <p class="mt-2 text-sm text-muted">
          {{
            editing
              ? 'Thiết lập chính sách chung trước khi phát hành mã.'
              : 'Mỗi mã có số lượt riêng. Giới hạn mỗi học viên được tính trên toàn chương trình.'
          }}
        </p>
      </div>
      <div v-if="!editing" class="flex gap-2">
        <button
          class="manage-button-secondary"
          type="button"
          :disabled="loading || busy"
          @click="load"
        >
          <RefreshCw class="h-4 w-4" />Làm mới
        </button>
        <button
          v-if="!campaignId"
          class="manage-button-primary"
          type="button"
          @click="edit(null)"
        >
          <Plus class="h-4 w-4" />Tạo chương trình
        </button>
      </div>
    </header>
    <p v-if="error" class="manage-alert-error" role="alert">
      {{ error
      }}<button v-if="!busy" type="button" class="ml-3 underline" @click="load">
        Tải lại dữ liệu
      </button>
    </p>
    <p v-if="success" class="manage-alert-success" role="status">
      {{ success }}
    </p>

    <section v-if="editing" class="bg-surface p-5 sm:p-6">
      <CouponCampaignForm
        :key="editTarget?.id ?? 'new'"
        :campaign="editTarget"
        :busy="busy"
        @save="saveCampaign"
        @cancel="editing = false"
      />
    </section>
    <p
      v-else-if="loading && !selected && !campaigns.items.length"
      class="bg-surface p-6 text-sm text-muted"
      role="status"
    >
      Đang tải chương trình khuyến mãi…
    </p>

    <template v-else-if="!campaignId">
      <div
        class="flex flex-col justify-between gap-4 bg-surface p-4 lg:flex-row lg:items-center"
      >
        <div
          role="group"
          aria-label="Lọc chương trình khuyến mãi"
          class="flex flex-wrap gap-2"
        >
          <button
            v-for="option in filterOptions"
            :key="option.value"
            type="button"
            class="coupon-filter-button"
            :class="
              campaignView === option.value
                ? 'bg-brand text-white'
                : 'bg-ground text-ink hover:bg-surface-2'
            "
            :aria-pressed="campaignView === option.value"
            :data-campaign-view="option.value"
            :disabled="loading || busy"
            @click="selectCampaignView(option.value)"
          >
            {{ option.label }} ({{ campaignCounts[option.value] }})
          </button>
        </div>
        <form
          class="flex w-full gap-2 lg:w-96"
          @submit.prevent="
            campaigns.page = 1;
            load();
          "
        >
          <input
            v-model="keyword"
            class="manage-input min-w-0 flex-1 text-sm"
            aria-label="Tên chương trình"
            placeholder="Tìm tên chương trình"
          />
          <button
            type="submit"
            class="manage-button-secondary shrink-0"
            :disabled="loading"
          >
            <Search class="h-4 w-4" />Tìm kiếm
          </button>
        </form>
      </div>
      <div class="overflow-x-auto bg-surface">
        <table class="w-full min-w-[700px] text-left text-sm">
          <thead class="text-xs text-muted">
            <tr>
              <th>Chương trình</th>
              <th>Ưu đãi</th>
              <th>Hiệu lực</th>
              <th>Trạng thái</th>
              <th><span class="sr-only">Chi tiết</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in campaigns.items" :key="item.id">
              <td>
                <button
                  class="text-left font-semibold text-ink hover:underline"
                  type="button"
                  @click="
                    router.push({
                      name: 'ManageCoupons',
                      query: { campaign: item.id },
                    })
                  "
                >
                  {{ item.name }}
                </button>
                <p class="mt-1 text-xs text-muted">
                  {{ item.perUserLimit }} lượt / học viên
                </p>
              </td>
              <td class="tabular-nums">
                {{ discount(item) }}
                <p class="mt-1 text-xs text-muted">
                  Đơn từ {{ formatCoursePrice(item.minOrderAmount) }}
                </p>
              </td>
              <td class="text-xs text-muted">
                {{ date(item.startsAt) }}<br />{{ date(item.endsAt) }}
              </td>
              <td>
                <span
                  class="whitespace-nowrap"
                  :class="item.status === 'ACTIVE' ? 'text-teal' : 'text-muted'"
                  >{{ item.deletedAt ? 'Đã xóa' : labels[item.status] }}</span
                >
              </td>
              <td class="text-right">
                <button
                  class="manage-button-secondary"
                  type="button"
                  @click="
                    router.push({
                      name: 'ManageCoupons',
                      query: { campaign: item.id },
                    })
                  "
                >
                  Quản lý mã
                </button>
                <button
                  v-if="item.deletedAt"
                  type="button"
                  class="manage-button-secondary ml-2"
                  :disabled="busy"
                  @click="restoreCampaign(item)"
                >
                  Khôi phục
                </button>
                <button
                  v-else
                  type="button"
                  class="manage-button-secondary ml-2"
                  :disabled="busy"
                  :aria-label="`Xóa chương trình ${item.name}`"
                  @click="deleteTarget = { kind: 'campaign', item }"
                >
                  Xóa
                </button>
              </td>
            </tr>
            <tr v-if="!campaigns.items.length">
              <td colspan="5" class="py-8 text-center text-muted">
                {{
                  campaignView === 'deleted'
                    ? 'Không có chương trình đã xóa.'
                    : keyword
                      ? 'Không tìm thấy chương trình phù hợp.'
                      : 'Chưa có chương trình. Chọn “Tạo chương trình” để phát hành mã đầu tiên.'
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex items-center justify-end gap-3 text-sm">
        <button
          class="manage-button-secondary"
          :disabled="loading || campaigns.page <= 1"
          @click="turnPage('campaigns', campaigns.page - 1)"
        >
          Trước</button
        ><span>{{ campaigns.page }} / {{ campaigns.totalPages }}</span
        ><button
          class="manage-button-secondary"
          :disabled="loading || campaigns.page >= campaigns.totalPages"
          @click="turnPage('campaigns', campaigns.page + 1)"
        >
          Sau
        </button>
      </div>
    </template>

    <template v-else-if="selected">
      <p v-if="selected.deletedAt" class="manage-alert-error" role="status">
        Chương trình đã xóa ngày {{ date(selected.deletedAt) }}. Lịch sử và các
        đơn đã giữ lượt vẫn được giữ. Khôi phục chương trình trước khi phát hành
        hoặc cho dùng mã mới.
      </p>
      <section class="space-y-4 bg-surface p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p
            class="font-semibold"
            :class="selected.status === 'ACTIVE' ? 'text-teal' : 'text-muted'"
          >
            {{ selected.deletedAt ? 'Đã xóa' : labels[selected.status] }}
          </p>
          <div class="flex flex-wrap gap-2">
            <button
              v-if="!selected.policyLocked && !selected.deletedAt"
              class="manage-button-secondary"
              :disabled="busy"
              @click="edit(selected)"
            >
              Sửa chính sách</button
            ><button
              v-if="selected.status !== 'ACTIVE' && !selected.deletedAt"
              class="manage-button-secondary"
              :disabled="busy"
              @click="setStatus('ACTIVE')"
            >
              Kích hoạt</button
            ><button
              v-if="selected.status === 'ACTIVE' && !selected.deletedAt"
              class="manage-button-secondary"
              :disabled="busy"
              @click="setStatus('PAUSED')"
            >
              Tạm dừng</button
            ><button
              v-if="selected.status !== 'ENDED' && !selected.deletedAt"
              class="manage-button-secondary"
              :disabled="busy"
              @click="setStatus('ENDED')"
            >
              Kết thúc
            </button>
            <button
              v-if="selected.deletedAt"
              type="button"
              class="manage-button-secondary"
              :disabled="busy"
              @click="restoreCampaign(selected)"
            >
              Khôi phục chương trình
            </button>
            <button
              v-else
              type="button"
              class="manage-button-secondary"
              :disabled="busy"
              @click="deleteTarget = { kind: 'campaign', item: selected }"
            >
              Xóa chương trình
            </button>
          </div>
        </div>
        <p v-if="selected.description" class="text-sm text-muted">
          {{ selected.description }}
        </p>
        <dl class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <div>
            <dt class="text-sm text-muted">Mức giảm</dt>
            <dd class="mt-1 text-xl font-semibold tabular-nums">
              {{ discount(selected) }}
            </dd>
            <dd class="mt-1 text-xs text-muted">
              {{
                selected.maxDiscountAmount
                  ? `Tối đa ${formatCoursePrice(selected.maxDiscountAmount)}`
                  : 'Không giới hạn mức giảm'
              }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Điều kiện</dt>
            <dd class="mt-1 text-sm">
              Đơn từ {{ formatCoursePrice(selected.minOrderAmount) }}
            </dd>
            <dd class="mt-1 text-xs text-muted">
              {{ selected.perUserLimit }} lượt / học viên ·
              {{
                selected.applicableCourseIds.length
                  ? `${selected.applicableCourseIds.length} khóa được chọn`
                  : 'Tất cả khóa Pro'
              }}
            </dd>
            <dd class="mt-1 text-xs text-muted">
              {{
                selected.allowOnSaleCourses
                  ? 'Áp dụng thêm trên giá ưu đãi'
                  : 'Không áp dụng trên giá ưu đãi'
              }}
            </dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Thời gian hiệu lực</dt>
            <dd class="mt-1 text-sm">{{ date(selected.startsAt) }}</dd>
            <dd class="mt-1 text-sm">đến {{ date(selected.endsAt) }}</dd>
          </div>
          <div>
            <dt class="text-sm text-muted">Đã giảm cho đơn sử dụng mã</dt>
            <dd class="mt-1 text-xl font-semibold tabular-nums text-brand-soft">
              {{ formatCoursePrice(selected.stats?.totalDiscount ?? 0) }}
            </dd>
            <dd class="mt-1 text-xs text-muted">
              {{ selected.stats?.used ?? 0 }} lượt đã dùng ·
              {{ selected.stats?.reserved ?? 0 }} lượt đang giữ
            </dd>
            <dd class="mt-1 text-xs text-muted">
              Doanh thu đã thanh toán:
              {{ formatCoursePrice(selected.stats?.totalRevenue ?? 0) }}
            </dd>
          </div>
        </dl>
        <p
          v-if="selected.policyLocked"
          class="border-t border-surface-3 pt-3 text-sm text-muted"
        >
          Chính sách đã khóa vì chương trình đã phát hành mã. Tạo chương trình
          mới nếu cần thay đổi mức giảm hoặc thời hạn.
        </p>
      </section>

      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b border-surface-3 pb-3"
      >
        <div class="flex gap-4">
          <button
            class="min-h-11 text-sm"
            :class="
              tab === 'codes'
                ? 'font-bold text-ink underline underline-offset-8'
                : 'text-muted'
            "
            @click="tab = 'codes'"
          >
            Các mã</button
          ><button
            class="min-h-11 text-sm"
            :class="
              tab === 'history'
                ? 'font-bold text-ink underline underline-offset-8'
                : 'text-muted'
            "
            @click="tab = 'history'"
          >
            Lịch sử sử dụng
          </button>
        </div>
      </div>
      <div
        v-if="tab === 'codes'"
        class="flex flex-wrap items-center justify-between gap-3 bg-surface p-4"
      >
        <div role="group" aria-label="Lọc mã con" class="flex flex-wrap gap-2">
          <button
            v-for="option in filterOptions"
            :key="option.value"
            type="button"
            class="coupon-filter-button"
            :class="
              codeView === option.value
                ? 'bg-brand text-white'
                : 'bg-ground text-ink hover:bg-surface-2'
            "
            :aria-pressed="codeView === option.value"
            :data-code-view="option.value"
            :disabled="loading || busy"
            @click="selectCodeView(option.value)"
          >
            {{ option.label }} ({{ codeCounts[option.value] }})
          </button>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            class="manage-button-secondary"
            :disabled="
              busy ||
              !!selected.deletedAt ||
              selected.status === 'ENDED' ||
              new Date(selected.endsAt) <= new Date()
            "
            @click="openCode('batch')"
          >
            Sinh nhiều mã</button
          ><button
            class="manage-button-primary"
            :disabled="
              busy ||
              !!selected.deletedAt ||
              selected.status === 'ENDED' ||
              new Date(selected.endsAt) <= new Date()
            "
            @click="openCode('single')"
          >
            <Plus class="h-4 w-4" />Tạo mã
          </button>
        </div>
      </div>

      <form
        v-if="codeMode && !selected.deletedAt"
        class="space-y-4 bg-surface p-5"
        @submit.prevent="codeMode === 'single' ? saveCode() : generate()"
      >
        <h2 class="font-semibold">
          {{
            codeMode === 'single'
              ? 'Phát hành mã giảm giá'
              : 'Sinh hàng loạt mã riêng'
          }}
        </h2>
        <div class="grid gap-4 sm:grid-cols-2">
          <label v-if="codeMode === 'single'" class="field"
            >Mã giảm giá<input
              v-model="codeValue"
              class="manage-input uppercase"
              required
              minlength="3"
              maxlength="32"
              pattern="[A-Za-z0-9][A-Za-z0-9_-]{2,31}"
          /></label>
          <label v-else class="field"
            >Tiền tố mã<input
              v-model="prefix"
              class="manage-input uppercase"
              required
              minlength="2"
              maxlength="16"
              pattern="[A-Za-z0-9][A-Za-z0-9_-]{1,15}"
          /></label>
          <label class="field"
            >Số lượt tối đa của mỗi mã<input
              v-model.number="usageLimit"
              class="manage-input"
              type="number"
              min="1"
              max="1000000"
              required
          /></label>
          <label v-if="codeMode === 'batch'" class="field"
            >Số mã cần sinh<input
              v-model.number="quantity"
              class="manage-input"
              type="number"
              min="1"
              max="100"
              required
          /></label>
          <template v-if="codeMode === 'single'">
            <label class="field"
              >Cách phân phối<select v-model="audience" class="manage-input">
                <option value="public">
                  Hiển thị công khai tại thanh toán
                </option>
                <option value="private">
                  Mã riêng, chỉ người có mã nhập vào
                </option>
                <option value="assigned">Gán riêng cho một học viên</option>
              </select></label
            >
            <label class="field"
              >Bắt đầu riêng (bỏ trống để theo chương trình)<input
                v-model="codeStartsAt"
                class="manage-input"
                type="datetime-local"
            /></label>
            <label class="field"
              >Kết thúc riêng (bỏ trống để theo chương trình)<input
                v-model="codeEndsAt"
                class="manage-input"
                type="datetime-local"
            /></label>
          </template>
        </div>
        <StudentRecipientSelect
          v-if="codeMode === 'single' && audience === 'assigned'"
          v-model="assignedUserId"
          :disabled="busy"
        />
        <p class="text-sm text-muted">
          {{
            codeMode === 'batch'
              ? 'Mã sinh tự động không hiển thị công khai. Mỗi mã có hậu tố ngẫu nhiên.'
              : 'Thời hạn riêng phải nằm trong thời hạn chương trình.'
          }}
        </p>
        <div class="flex justify-end gap-3">
          <button
            type="button"
            class="manage-button-secondary"
            :disabled="busy"
            @click="codeMode = null"
          >
            Hủy</button
          ><button type="submit" class="manage-button-primary" :disabled="busy">
            {{ busy ? 'Đang phát hành…' : 'Phát hành mã' }}
          </button>
        </div>
      </form>
      <div
        v-if="generatedCodes.length"
        class="flex flex-wrap items-center justify-between gap-3 bg-surface p-4"
      >
        <p class="text-sm">Vừa sinh {{ generatedCodes.length }} mã riêng.</p>
        <button class="manage-button-secondary" @click="downloadCodes">
          Tải danh sách CSV
        </button>
      </div>

      <div v-if="tab === 'codes'" class="overflow-x-auto bg-surface">
        <table class="w-full min-w-[800px] text-left text-sm">
          <thead class="text-xs text-muted">
            <tr>
              <th>Mã / Phân phối</th>
              <th class="text-right">Đã dùng / Tổng lượt</th>
              <th class="text-right">Đang giữ</th>
              <th class="text-right">Còn khả dụng</th>
              <th>Hiệu lực</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="code in codes.items" :key="code.id">
              <td>
                <p class="font-semibold tabular-nums">{{ code.code }}</p>
                <p class="mt-1 text-xs text-muted">
                  {{
                    code.assignedUserId
                      ? 'Gán riêng cho học viên'
                      : code.isPublic
                        ? 'Công khai'
                        : 'Mã riêng'
                  }}
                </p>
              </td>
              <td class="text-right tabular-nums">
                {{ code.used }} / {{ code.usageLimit
                }}<progress
                  class="mt-2 h-1 w-full accent-[var(--color-brand)]"
                  :value="code.used + code.reserved"
                  :max="code.usageLimit"
                  :aria-label="`Đã dùng và giữ ${code.used + code.reserved} trên ${code.usageLimit} lượt`"
                />
              </td>
              <td class="text-right tabular-nums text-muted">
                {{ code.reserved }}
              </td>
              <td class="text-right font-semibold tabular-nums">
                {{ code.remaining }}
              </td>
              <td class="text-xs text-muted">
                {{ date(code.startsAt ?? selected.startsAt) }}<br />{{
                  date(code.endsAt ?? selected.endsAt)
                }}
              </td>
              <td>
                <p class="mb-2 text-xs text-muted">
                  {{
                    code.deletedAt
                      ? 'Đã xóa'
                      : code.status === 'ACTIVE'
                        ? 'Đang bật'
                        : 'Đã tắt'
                  }}
                </p>
                <button
                  v-if="!code.deletedAt"
                  class="manage-button-secondary"
                  :disabled="busy || !!selected.deletedAt"
                  @click="toggleCode(code)"
                >
                  {{ code.status === 'ACTIVE' ? 'Tắt mã' : 'Bật mã' }}
                </button>
                <button
                  v-if="code.deletedAt"
                  type="button"
                  class="manage-button-secondary"
                  :disabled="busy || !!selected.deletedAt"
                  :title="
                    selected.deletedAt
                      ? 'Khôi phục chương trình cha trước'
                      : 'Khôi phục mã ở trạng thái đã tắt'
                  "
                  @click="restoreCode(code)"
                >
                  Khôi phục mã
                </button>
                <button
                  v-else
                  type="button"
                  class="manage-button-secondary mt-2"
                  :disabled="busy"
                  :aria-label="`Xóa mã ${code.code}`"
                  @click="deleteTarget = { kind: 'code', item: code }"
                >
                  Xóa mã
                </button>
              </td>
            </tr>
            <tr v-if="!codes.items.length">
              <td colspan="6" class="py-8 text-center text-muted">
                {{
                  codeView === 'deleted'
                    ? 'Không có mã đã xóa.'
                    : 'Chưa có mã. Tạo một mã dùng chung hoặc sinh nhiều mã riêng.'
                }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="overflow-x-auto bg-surface">
        <table class="w-full min-w-[750px] text-left text-sm">
          <thead class="text-xs text-muted">
            <tr>
              <th>Học viên</th>
              <th>Mã / Đơn hàng</th>
              <th class="text-right">Số tiền giảm</th>
              <th>Trạng thái</th>
              <th>Thời điểm</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in history.items" :key="item.id">
              <td>
                {{ item.userId?.fullName ?? '—' }}
                <p class="mt-1 text-xs text-muted">
                  {{ item.userId?.email ?? '—' }}
                </p>
              </td>
              <td class="tabular-nums">
                {{ item.couponId?.code ?? '—' }}
                <p class="mt-1 text-xs text-muted">
                  {{ item.orderId?.orderCode ?? '—' }}
                </p>
              </td>
              <td class="text-right tabular-nums">
                {{ formatCoursePrice(item.discountAmount) }}
              </td>
              <td>
                <span
                  :class="item.status === 'USED' ? 'text-teal' : 'text-muted'"
                  >{{ redemptionLabels[item.status] }}</span
                >
                <p
                  v-if="item.releaseReason"
                  class="mt-1 max-w-64 text-xs text-muted"
                >
                  {{ item.releaseReason }}
                </p>
                <p
                  v-if="item.orderId?.paymentReviewReason"
                  class="mt-1 max-w-64 text-xs text-brand-soft"
                >
                  {{ item.orderId.paymentReviewReason }}
                </p>
              </td>
              <td class="text-xs text-muted">
                Giữ: {{ date(item.reservedAt) }}
                <p v-if="item.usedAt">Dùng: {{ date(item.usedAt) }}</p>
                <p v-if="item.releasedAt">Trả: {{ date(item.releasedAt) }}</p>
              </td>
            </tr>
            <tr v-if="!history.items.length">
              <td colspan="5" class="py-8 text-center text-muted">
                Chưa có lượt sử dụng mã trong chương trình này.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="flex items-center justify-end gap-3 text-sm">
        <button
          class="manage-button-secondary"
          :disabled="
            loading || (tab === 'codes' ? codes.page : history.page) <= 1
          "
          @click="
            turnPage(tab, (tab === 'codes' ? codes.page : history.page) - 1)
          "
        >
          Trước</button
        ><span
          >{{ tab === 'codes' ? codes.page : history.page }} /
          {{ tab === 'codes' ? codes.totalPages : history.totalPages }}</span
        ><button
          class="manage-button-secondary"
          :disabled="
            loading ||
            (tab === 'codes'
              ? codes.page >= codes.totalPages
              : history.page >= history.totalPages)
          "
          @click="
            turnPage(tab, (tab === 'codes' ? codes.page : history.page) + 1)
          "
        >
          Sau
        </button>
      </div>
    </template>
    <ManageActionDialog
      :open="!!deleteTarget"
      :title="deleteTitle"
      :description="deleteDescription"
      confirm-label="Xóa và giữ lịch sử"
      :busy="busy"
      @confirm="confirmDelete"
      @cancel="deleteTarget = null"
    />
  </div>
</template>

<style scoped>
.coupon-filter-button {
  min-height: 40px;
  border-radius: 999px;
  padding: 8px 16px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  transition:
    background-color 150ms,
    color 150ms;
}
@media (max-width: 640px) {
  .coupon-filter-button {
    min-height: 44px;
  }
}
/* One full-width table: available canvas = identity + measures + dates + actions. */
.coupon-page th {
  padding: 14px 16px;
  font-weight: 500;
}
.coupon-page td {
  padding: 16px;
  vertical-align: top;
  border-top: 1px solid var(--color-surface-3);
}
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 14px;
}
.coupon-page button:disabled {
  cursor: not-allowed;
}
</style>
