<script setup lang="ts">
import { computed } from 'vue';
import { normalizePage } from '@/lib/pagination';

const props = withDefaults(defineProps<{
  page: number;
  totalPages: number;
  busy?: boolean;
  label?: string;
}>(), { busy: false, label: 'Phân trang' });
const emit = defineEmits<{ change: [page: number] }>();
const pages = computed(() => Number.isFinite(props.totalPages)
  ? Math.max(1, Math.floor(props.totalPages)) : 1);
const current = computed(() => normalizePage(props.page, pages.value));

function move(offset: number) {
  const next = normalizePage(current.value + offset, pages.value);
  if (!props.busy && next !== current.value) emit('change', next);
}
</script>

<template>
  <nav :aria-label="label" :aria-busy="busy" class="flex items-center justify-center gap-3 text-sm">
    <button type="button" class="manage-button-secondary" :disabled="busy || current <= 1" @click="move(-1)">
      Trước
    </button>
    <span class="whitespace-nowrap tabular-nums text-ink" aria-live="polite" aria-atomic="true">
      {{ current }} / {{ pages }}
    </span>
    <button type="button" class="manage-button-secondary" :disabled="busy || current >= pages" @click="move(1)">
      Sau
    </button>
  </nav>
</template>
