<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
const AiChatWidget = defineAsyncComponent(
  () => import('@/components/chat/AiChatWidget.vue'),
);

const router = useRouter();

const navBarVisible = ref(false);
const navBarProgress = ref(0);

let delayTimer: ReturnType<typeof setTimeout> | null = null;
let trickleTimer: ReturnType<typeof setInterval> | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;

function clearNavTimers() {
  if (delayTimer) {
    clearTimeout(delayTimer);
    delayTimer = null;
  }
  if (trickleTimer) {
    clearInterval(trickleTimer);
    trickleTimer = null;
  }
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
}

function startNavProgress() {
  clearNavTimers();
  // Ngưỡng chống nháy 120ms: chỉ hiện thanh tiến trình khi chuyển trang mất hơn 120ms
  delayTimer = setTimeout(() => {
    navBarVisible.value = true;
    navBarProgress.value = 28;
    trickleTimer = setInterval(() => {
      if (navBarProgress.value < 86) {
        navBarProgress.value += Math.max(
          2,
          Math.round((90 - navBarProgress.value) * 0.18),
        );
      }
    }, 160);
  }, 120);
}

function finishNavProgress() {
  if (delayTimer) {
    clearTimeout(delayTimer);
    delayTimer = null;
  }
  if (trickleTimer) {
    clearInterval(trickleTimer);
    trickleTimer = null;
  }
  if (!navBarVisible.value) {
    navBarProgress.value = 0;
    return;
  }
  navBarProgress.value = 100;
  hideTimer = setTimeout(() => {
    navBarVisible.value = false;
    navBarProgress.value = 0;
  }, 220);
}

let removeBeforeGuard: (() => void) | null = null;
let removeAfterHook: (() => void) | null = null;
let removeErrorHook: (() => void) | null = null;

onMounted(() => {
  removeBeforeGuard = router.beforeEach((to, from) => {
    if (to.path !== from.path || !from.matched.length) {
      startNavProgress();
    }
    return true;
  });
  removeAfterHook = router.afterEach(() => {
    finishNavProgress();
  });
  removeErrorHook = router.onError(() => {
    finishNavProgress();
  });
});

onBeforeUnmount(() => {
  clearNavTimers();
  removeBeforeGuard?.();
  removeAfterHook?.();
  removeErrorHook?.();
});
</script>

<template>
  <!-- Thanh tiến trình chuyển trang mượt ở mép trên màn hình -->
  <div
    v-if="navBarVisible"
    class="nc-route-progress"
    role="progressbar"
    aria-label="Đang tải trang"
    :aria-valuenow="navBarProgress"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div
      class="nc-route-progress__bar"
      :style="{ width: `${navBarProgress}%` }"
    />
  </div>

  <router-view v-slot="{ Component }">
    <component :is="Component" v-if="Component" />

    <!-- Branded Loading đồng nhất với index.html khi đang khởi tạo route hoặc xác thực phiên lần đầu -->
    <div
      v-else
      class="nc-boot-shell"
      role="status"
      aria-live="polite"
      aria-label="Đang tải ứng dụng NextCode"
    >
      <div class="nc-boot-topbar" />
      <div class="nc-boot-card">
        <div class="nc-boot-logo-wrap">
          <img
            src="/logo.jpg"
            alt="NextCode"
            width="42"
            height="42"
            class="nc-boot-logo"
          />
        </div>
        <p class="nc-boot-brand">NextCode</p>
        <p class="nc-boot-sub">Đang tải không gian học tập...</p>
        <div class="nc-boot-track">
          <div class="nc-boot-track-bar" />
        </div>
      </div>
    </div>

    <AiChatWidget v-if="Component" />
  </router-view>
</template>

<style scoped>
.nc-route-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 9999;
  height: 3px;
  pointer-events: none;
  background: rgba(37, 99, 235, 0.08);
}
.nc-route-progress__bar {
  height: 100%;
  background: linear-gradient(90deg, #2563eb 0%, #0f766e 70%, #2563eb 100%);
  box-shadow: 0 0 10px rgba(37, 99, 235, 0.45);
  transition: width 180ms cubic-bezier(0.22, 1, 0.36, 1);
}
</style>
