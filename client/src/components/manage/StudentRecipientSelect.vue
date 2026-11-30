<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  watch,
} from 'vue';
import { ChevronDown, Search, X, Check } from 'lucide-vue-next';
import { usersApi } from '@/services/users.api';
import { getCourseErrorMessage } from '@/lib/course-format';
import type { User } from '@/types/auth';

const props = withDefaults(
  defineProps<{ modelValue: string; disabled?: boolean }>(),
  { disabled: false },
);
const emit = defineEmits<{ 'update:modelValue': [id: string] }>();
const id = useId();
const inputId = `recipient-${id}`;
const listId = `${inputId}-list`;
const root = ref<HTMLElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const field = ref<HTMLElement | null>(null);
const menuAbove = ref(false);
const query = ref('');
const selected = ref<User | null>(null);
const items = ref<User[]>([]);
const open = ref(false);
const loading = ref(false);
const error = ref('');
const page = ref(0);
const total = ref(0);
const totalPages = ref(1);
const activeIndex = ref(-1);
const activeKeyword = ref('');
let requestVersion = 0;
let debounce: ReturnType<typeof setTimeout> | undefined;
const activeOption = computed(() =>
  open.value && activeIndex.value >= 0 && items.value[activeIndex.value]
    ? `${listId}-${activeIndex.value}`
    : undefined,
);

async function fetchPage(targetPage: number, keyword: string, version: number) {
  loading.value = true;
  error.value = '';
  try {
    const result = await usersApi.listManageUsers({
      keyword: keyword || undefined,
      role: 'STUDENT',
      page: targetPage,
      limit: 20,
      sort: 'name_asc',
    });
    if (version !== requestVersion) return;
    items.value =
      targetPage === 1
        ? result.items
        : [
            ...items.value,
            ...result.items.filter(
              (user) => !items.value.some((item) => item.id === user.id),
            ),
          ];
    page.value = result.page;
    total.value = result.total;
    totalPages.value = result.totalPages;
  } catch (err) {
    if (version === requestVersion) error.value = getCourseErrorMessage(err);
  } finally {
    if (version === requestVersion) loading.value = false;
  }
}

function search(keyword: string, delayed = false) {
  clearTimeout(debounce);
  const version = ++requestVersion;
  activeKeyword.value = keyword.trim();
  open.value = true;
  void nextTick(positionMenu);
  items.value = [];
  page.value = 0;
  total.value = 0;
  activeIndex.value = -1;
  loading.value = true;
  error.value = '';
  const run = () => void fetchPage(1, activeKeyword.value, version);
  if (delayed) debounce = setTimeout(run, 250);
  else run();
}

function onInput(event: Event) {
  query.value = (event.target as HTMLInputElement).value;
  selected.value = null;
  emit('update:modelValue', '');
  search(query.value, true);
}
function searchNow() {
  if (!props.disabled) search(selected.value ? '' : query.value);
}
function toggleAll() {
  if (props.disabled) return;
  if (open.value && !activeKeyword.value) open.value = false;
  else {
    search('');
    void nextTick(() => input.value?.focus());
  }
}
function choose(user: User) {
  selected.value = user;
  query.value = `${user.fullName} · ${user.email}`;
  emit('update:modelValue', user.id);
  open.value = false;
  clearTimeout(debounce);
  ++requestVersion;
  loading.value = false;
  input.value?.focus();
}
function clear() {
  selected.value = null;
  query.value = '';
  emit('update:modelValue', '');
  search('');
  input.value?.focus();
}
async function move(direction: number) {
  if (!open.value) {
    searchNow();
    return;
  }
  if (!items.value.length) return;
  activeIndex.value =
    activeIndex.value < 0
      ? direction > 0
        ? 0
        : items.value.length - 1
      : (activeIndex.value + direction + items.value.length) %
        items.value.length;
  await nextTick();
  if (activeOption.value)
    document
      .getElementById(activeOption.value)
      ?.scrollIntoView({ block: 'nearest' });
}
function enter() {
  const user = items.value[activeIndex.value];
  if (open.value && user) choose(user);
  else searchNow();
}
function loadMore() {
  if (loading.value || page.value >= totalPages.value) return;
  void fetchPage(page.value + 1, activeKeyword.value, ++requestVersion);
}
function outside(event: PointerEvent) {
  if (event.target instanceof Node && !root.value?.contains(event.target))
    open.value = false;
}
function positionMenu() {
  if (!open.value || !field.value) return;
  const bounds = field.value.getBoundingClientRect();
  const below = window.innerHeight - bounds.bottom;
  menuAbove.value = below < 300 && bounds.top > below;
}
watch(
  () => props.modelValue,
  (value) => {
    if (!value && selected.value) {
      selected.value = null;
      query.value = '';
    }
  },
);
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) open.value = false;
  },
);
onMounted(() => {
  document.addEventListener('pointerdown', outside);
  window.addEventListener('resize', positionMenu);
  window.addEventListener('scroll', positionMenu, true);
});
onBeforeUnmount(() => {
  clearTimeout(debounce);
  ++requestVersion;
  document.removeEventListener('pointerdown', outside);
  window.removeEventListener('resize', positionMenu);
  window.removeEventListener('scroll', positionMenu, true);
});
</script>

<template>
  <div ref="root" class="recipient-select space-y-2">
    <label :for="inputId" class="block text-sm font-medium"
      >Học viên nhận mã</label
    >
    <div ref="field" class="relative">
      <div
        class="flex items-center rounded-lg border border-surface-3 bg-surface focus-within:border-brand focus-within:ring-1 focus-within:ring-brand"
      >
        <input
          :id="inputId"
          ref="input"
          :value="query"
          :disabled="disabled"
          maxlength="100"
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          :aria-expanded="open"
          :aria-controls="listId"
          :aria-activedescendant="activeOption"
          :aria-describedby="`${inputId}-help`"
          autocomplete="off"
          placeholder="Tìm tên hoặc email"
          class="min-h-11 min-w-0 flex-1 rounded-lg bg-transparent px-3 text-sm text-ink outline-none"
          @input="onInput"
          @focus="!open && searchNow()"
          @keydown.down.prevent="move(1)"
          @keydown.up.prevent="move(-1)"
          @keydown.enter.prevent="enter"
          @keydown.esc.prevent="open = false"
          @keydown.tab="open = false"
        />
        <button
          v-if="query"
          type="button"
          class="flex h-11 w-10 shrink-0 items-center justify-center text-muted hover:text-ink"
          :disabled="disabled"
          aria-label="Bỏ chọn học viên"
          @mousedown.prevent
          @click="clear"
        >
          <X class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="flex h-11 w-11 shrink-0 items-center justify-center text-muted hover:text-ink"
          :disabled="disabled"
          aria-label="Tìm học viên"
          title="Tìm học viên"
          @mousedown.prevent
          @click="searchNow"
        >
          <Search class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="flex h-11 w-11 shrink-0 items-center justify-center border-l border-surface-3 text-muted hover:text-ink"
          :disabled="disabled"
          aria-label="Xem tất cả học viên"
          title="Xem tất cả học viên"
          :aria-expanded="open"
          @mousedown.prevent
          @click="toggleAll"
        >
          <ChevronDown class="h-4 w-4" :class="{ 'rotate-180': open }" />
        </button>
      </div>
      <div
        v-if="open"
        class="absolute inset-x-0 z-40 overflow-hidden rounded-lg border border-surface-3 bg-surface shadow-lg"
        :class="menuAbove ? 'bottom-full mb-1' : 'top-full mt-1'"
      >
        <p class="border-b border-surface-3 px-3 py-2 text-xs text-muted">
          {{ activeKeyword ? 'Kết quả tìm kiếm' : 'Danh sách học viên'
          }}<template v-if="!loading || items.length">
            · {{ total }} học viên</template
          >
        </p>
        <div v-if="error" class="px-3 py-3 text-sm" role="alert">
          <p>{{ error }}</p>
          <button
            type="button"
            class="mt-2 min-h-11 underline"
            @click="search(activeKeyword)"
          >
            Thử lại
          </button>
        </div>
        <ul
          :id="listId"
          role="listbox"
          aria-label="Danh sách học viên nhận mã"
          :aria-busy="loading"
          class="max-h-64 overflow-y-auto overscroll-contain"
        >
          <li v-for="(user, index) in items" :key="user.id" role="presentation">
            <button
              :id="`${listId}-${index}`"
              type="button"
              role="option"
              :aria-selected="modelValue === user.id"
              tabindex="-1"
              class="flex min-h-14 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm"
              :class="
                activeIndex === index || modelValue === user.id
                  ? 'bg-tint'
                  : 'hover:bg-surface-2'
              "
              @mousedown.prevent
              @mousemove="activeIndex = index"
              @click="choose(user)"
            >
              <span class="min-w-0"
                ><span class="block break-words font-medium">{{
                  user.fullName
                }}</span
                ><span class="block break-all text-xs text-muted">{{
                  user.email
                }}</span></span
              ><Check
                v-if="modelValue === user.id"
                class="h-4 w-4 shrink-0 text-brand-soft"
              />
            </button>
          </li>
        </ul>
        <p v-if="loading" role="status" class="px-3 py-3 text-sm text-muted">
          Đang tải học viên…
        </p>
        <p
          v-else-if="!items.length && !error"
          role="status"
          class="px-3 py-3 text-sm text-muted"
        >
          {{
            activeKeyword
              ? 'Không tìm thấy học viên phù hợp.'
              : 'Chưa có học viên.'
          }}
        </p>
        <button
          v-if="items.length && page < totalPages && !error"
          type="button"
          class="min-h-11 w-full border-t border-surface-3 px-3 py-2 text-sm font-medium"
          :disabled="loading"
          @mousedown.prevent
          @click="loadMore"
        >
          Tải thêm ({{ items.length }}/{{ total }})
        </button>
      </div>
    </div>
    <p :id="`${inputId}-help`" class="text-xs text-muted">
      {{
        modelValue
          ? 'Đã chọn học viên. Chỉ tài khoản này sử dụng được mã.'
          : 'Gõ tên/email để tìm, rồi chọn một học viên trong danh sách.'
      }}
    </p>
  </div>
</template>

<style scoped>
.recipient-select input[role='combobox'],
.recipient-select input[role='combobox']:focus {
  border: 0 !important;
  outline: none !important;
  box-shadow: none !important;
}
</style>
