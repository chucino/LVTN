<script setup lang="ts">
import { computed } from 'vue';
import { ArrowRight, PlayCircle } from 'lucide-vue-next';
import { studentOrderAction } from '@/lib/student-orders';
import type { OrderDetail } from '@/types/order';
const props = withDefaults(
  defineProps<{ order: OrderDetail; ownedCourseIds?: string[] }>(),
  { ownedCourseIds: () => [] },
);
const action = computed(() =>
  studentOrderAction(props.order, props.ownedCourseIds),
);
const labels = {
  learn: 'Vào học ngay',
  pay: 'Thanh toán',
  check: 'Xem thanh toán',
  buy: 'Đặt mua lại',
};
const target = computed(() =>
  action.value === 'learn'
    ? { name: 'CourseLearning', params: { courseId: props.order.courseId } }
    : {
        name: 'CourseCheckout',
        params: { courseId: props.order.courseId },
        query: action.value === 'buy' ? undefined : { orderId: props.order.id },
      },
);
</script>
<template>
  <router-link
    :to="target"
    :class="
      action === 'pay' ? 'manage-button-primary' : 'manage-button-secondary'
    "
    class="manage-button-compact"
  >
    <PlayCircle v-if="action === 'learn'" class="h-3.5 w-3.5" />
    <ArrowRight v-else class="h-3.5 w-3.5" />
    {{ labels[action] }}
  </router-link>
</template>
