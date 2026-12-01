<script setup lang="ts">
import { orderStatusLabels } from '@/lib/student-orders';
import type { OrderStatus } from '@/types/order';
defineProps<{ status: OrderStatus }>();
</script>
<template>
  <span
    class="inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold"
    :class="
      status === 'COMPLETED'
        ? 'bg-teal-tint text-teal'
        : status === 'PENDING'
          ? 'bg-amber-500/10 text-amber-700'
          : 'bg-surface-2 text-muted'
    "
  >
    {{ orderStatusLabels[status] }}
  </span>
</template>
