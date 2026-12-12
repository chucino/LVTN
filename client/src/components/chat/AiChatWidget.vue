<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DOMPurify from 'dompurify';
import { Marked } from 'marked';
import {
  MessageCircle,
  X,
  Send,
  Square,
  Plus,
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  Check,
  ShieldCheck,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth.store';
import {
  streamChat,
  type AnswerContent,
  type ChatCard,
} from '@/services/chat.api';
import {
  CHAT_DESKTOP_MIN_VIEWPORT,
  RESIZE_CURSOR_MAP,
  RESIZE_DIRECTIONS,
  computeAnchoredChatRect,
  computeDefaultChatRect,
  computeResizedRect,
  loadChatWindowState,
  rectToSavedState,
  resolveRectFromSavedState,
  saveChatWindowState,
  type ChatWindowRect,
  type ChatWindowSavedState,
  type LauncherAnchor,
  type ResizeDirection,
} from '@/lib/chat-window-resize';

const STORAGE_KEY = 'nextcode-ai-launcher-pos-v1';
const chatMarkdown = new Marked({ gfm: true, breaks: true });
function renderAssistantMarkdown(raw: string): string {
  const html = chatMarkdown.parse(raw, { async: false });
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'em',
      'ul',
      'ol',
      'li',
      'code',
      'pre',
      'table',
      'thead',
      'tbody',
      'tr',
      'th',
      'td',
      'blockquote',
      'hr',
      'h3',
      'h4',
    ],
    ALLOWED_ATTR: [],
  });
}
const AUTH_ROUTE_NAMES = new Set([
  'Login',
  'Register',
  'VerifyOtp',
  'ForgotPassword',
  'ResetPassword',
]);
const AUTH_PATH_REGEX =
  /^\/(login|register|verify-otp|forgot-password|reset-password)(\/|$)/i;

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const routerReady = ref(false);
const open = ref(false);
const prompt = ref('');
const busy = ref(false);
const status = ref('');
const scroll = ref<HTMLElement>();
const input = ref<HTMLTextAreaElement>();
const launcher = ref<HTMLButtonElement>();

function readViewportWidth(): number {
  if (typeof document !== 'undefined' && document.documentElement.clientWidth > 0) {
    return document.documentElement.clientWidth;
  }
  return typeof window !== 'undefined' ? window.innerWidth : 1280;
}

function readViewportHeight(): number {
  if (typeof document !== 'undefined' && document.documentElement.clientHeight > 0) {
    return document.documentElement.clientHeight;
  }
  return typeof window !== 'undefined' ? window.innerHeight : 800;
}

// Trạng thái vị trí kéo thả & tự động hít 2 bên (trái / phải)
const side = ref<'left' | 'right'>('right');
const yRatio = ref(1); // 0 = sát mép trên, 1 = sát mép dưới (mặc định góc dưới bên phải)
const viewportW = ref(readViewportWidth());
const viewportH = ref(readViewportHeight());
const launcherW = ref(50);
const launcherH = ref(50);

const dragging = ref(false);
const snapping = ref(false);
const dragLeft = ref(0);
const dragTop = ref(0);
let snapTimer: number | null = null;
let activePointerId: number | null = null;
let dragStartX = 0;
let dragStartY = 0;
let dragOffsetX = 0;
let dragOffsetY = 0;
let hasMovedDuringDrag = false;
let suppressNextClick = false;

const isHiddenRoute = computed(() => {
  if (!routerReady.value) return true;
  if (!route.matched || route.matched.length === 0) return true;
  if (route.meta?.guestOnly) return true;
  if (typeof route.name === 'string' && AUTH_ROUTE_NAMES.has(route.name)) {
    return true;
  }
  return AUTH_PATH_REGEX.test(route.path);
});

const edgeMargin = computed(() => (viewportW.value <= 480 ? 12 : 24));
const minTop = computed(() => 16);
const maxTop = computed(() =>
  Math.max(minTop.value, viewportH.value - launcherH.value - edgeMargin.value),
);

const snappedTop = computed(() =>
  Math.round(minTop.value + yRatio.value * (maxTop.value - minTop.value)),
);

const snappedLeft = computed(() =>
  side.value === 'left'
    ? edgeMargin.value
    : Math.max(
        edgeMargin.value,
        viewportW.value - launcherW.value - edgeMargin.value,
      ),
);

const launcherStyle = computed(() => {
  const top = dragging.value ? dragTop.value : snappedTop.value;
  if (dragging.value) {
    return {
      left: `${dragLeft.value}px`,
      right: 'auto',
      top: `${top}px`,
    };
  }
  if (side.value === 'left') {
    return {
      left: `${edgeMargin.value}px`,
      right: 'auto',
      top: `${top}px`,
    };
  }
  return {
    left: 'auto',
    right: `${edgeMargin.value}px`,
    top: `${top}px`,
  };
});

const isDesktopMode = computed(
  () => viewportW.value >= CHAT_DESKTOP_MIN_VIEWPORT,
);
const savedWindowState = ref<ChatWindowSavedState | null>(null);
const draggingWindowRect = ref<ChatWindowRect | null>(null);
const resizing = ref(false);
let resizePointerId: number | null = null;
let resizeHandleEl: HTMLElement | null = null;
let resizeDirection: ResizeDirection | null = null;
let resizeStartX = 0;
let resizeStartY = 0;
let resizeStartRect: ChatWindowRect | null = null;
let resizeMoved = false;
let prevHtmlCursor = '';
let prevBodyUserSelect = '';

const launcherAnchor = computed<LauncherAnchor>(() => ({
  side: side.value,
  top: dragging.value ? dragTop.value : snappedTop.value,
  height: launcherH.value,
  margin: edgeMargin.value,
}));

const activeDesktopRect = computed<ChatWindowRect>(() => {
  if (resizing.value && draggingWindowRect.value) {
    return draggingWindowRect.value;
  }
  const viewport = { width: viewportW.value, height: viewportH.value };
  if (savedWindowState.value) {
    return resolveRectFromSavedState(
      savedWindowState.value,
      viewport,
      launcherAnchor.value,
    );
  }
  return computeDefaultChatRect(launcherAnchor.value, viewport);
});

const panelStyle = computed(() => {
  if (isDesktopMode.value) {
    const rect = activeDesktopRect.value;
    return {
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      right: 'auto',
      bottom: 'auto',
      width: `${rect.width}px`,
      height: `${rect.height}px`,
      maxWidth: 'none',
      maxHeight: 'none',
    };
  }

  const margin = 12;
  const currentTop = dragging.value ? dragTop.value : snappedTop.value;
  const openAbove = currentTop > viewportH.value * 0.45;
  const horizontalStyle = {
    left: `${margin}px`,
    right: `${margin}px`,
    width: 'auto',
  };

  if (openAbove) {
    const bottomOffset = Math.max(margin, viewportH.value - currentTop + 12);
    const availableHeight = Math.max(260, currentTop - 24);
    return {
      ...horizontalStyle,
      bottom: `${bottomOffset}px`,
      top: 'auto',
      height: `${Math.min(640, availableHeight)}px`,
      maxHeight: `${Math.min(640, availableHeight)}px`,
    };
  }

  const topOffset = Math.min(
    viewportH.value - 280,
    currentTop + launcherH.value + 12,
  );
  const availableHeight = Math.max(260, viewportH.value - topOffset - 12);
  return {
    ...horizontalStyle,
    top: `${topOffset}px`,
    bottom: 'auto',
    height: `${Math.min(640, availableHeight)}px`,
    maxHeight: `${Math.min(640, availableHeight)}px`,
  };
});

function stopResize() {
  if (typeof window !== 'undefined') {
    window.removeEventListener('pointermove', onResizePointerMove);
    window.removeEventListener('pointerup', onResizePointerEnd);
    window.removeEventListener('pointercancel', onResizePointerEnd);
  }
  if (resizeHandleEl && resizePointerId !== null) {
    try {
      if (resizeHandleEl.hasPointerCapture(resizePointerId)) {
        resizeHandleEl.releasePointerCapture(resizePointerId);
      }
    } catch {
      // ignore
    }
  }
  if (resizing.value && typeof document !== 'undefined') {
    document.documentElement.style.cursor = prevHtmlCursor;
    document.body.style.userSelect = prevBodyUserSelect;
  }
  resizing.value = false;
  draggingWindowRect.value = null;
  resizeHandleEl = null;
  resizePointerId = null;
  resizeDirection = null;
  resizeStartRect = null;
  resizeMoved = false;
}

function onResizePointerDown(direction: ResizeDirection, event: PointerEvent) {
  if (!isDesktopMode.value) return;
  if (event.target !== event.currentTarget) return;
  if (event.button !== 0 && event.pointerType === 'mouse') return;

  event.preventDefault();
  event.stopPropagation();

  viewportW.value = readViewportWidth();
  viewportH.value = readViewportHeight();

  const currentRect = { ...activeDesktopRect.value };
  resizeStartRect = currentRect;
  draggingWindowRect.value = currentRect;
  resizeDirection = direction;
  resizePointerId = event.pointerId;
  resizeHandleEl = event.currentTarget as HTMLElement | null;
  resizeStartX = event.clientX;
  resizeStartY = event.clientY;
  resizeMoved = false;

  try {
    resizeHandleEl?.setPointerCapture(event.pointerId);
  } catch {
    // ignore pointer capture error
  }

  if (!resizing.value && typeof document !== 'undefined') {
    prevHtmlCursor = document.documentElement.style.cursor;
    prevBodyUserSelect = document.body.style.userSelect;
  }
  resizing.value = true;
  if (typeof document !== 'undefined') {
    document.documentElement.style.cursor = RESIZE_CURSOR_MAP[direction];
    document.body.style.userSelect = 'none';
  }

  window.addEventListener('pointermove', onResizePointerMove);
  window.addEventListener('pointerup', onResizePointerEnd);
  window.addEventListener('pointercancel', onResizePointerEnd);
}

function onResizePointerMove(event: PointerEvent) {
  if (
    resizePointerId === null ||
    event.pointerId !== resizePointerId ||
    !resizeDirection ||
    !resizeStartRect
  ) {
    return;
  }

  event.preventDefault();
  const deltaX = event.clientX - resizeStartX;
  const deltaY = event.clientY - resizeStartY;
  if (deltaX !== 0 || deltaY !== 0) {
    resizeMoved = true;
  }

  draggingWindowRect.value = computeResizedRect(
    resizeStartRect,
    resizeDirection,
    deltaX,
    deltaY,
    { width: viewportW.value, height: viewportH.value },
  );
}

function onResizePointerEnd(event: PointerEvent) {
  if (resizePointerId === null || event.pointerId !== resizePointerId) return;
  if (resizeMoved && draggingWindowRect.value) {
    const nextSaved = rectToSavedState(
      draggingWindowRect.value,
      { width: viewportW.value, height: viewportH.value },
      launcherAnchor.value,
    );
    savedWindowState.value = nextSaved;
    saveChatWindowState(nextSaved);
  }
  stopResize();
}

function measureLauncher() {
  if (!launcher.value) return;
  const rect = launcher.value.getBoundingClientRect();
  if (rect.width > 0) launcherW.value = Math.round(rect.width);
  if (rect.height > 0) launcherH.value = Math.round(rect.height);
}

function handleWindowResize() {
  viewportW.value = readViewportWidth();
  viewportH.value = readViewportHeight();
  measureLauncher();
}

function loadSavedPosition() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as {
      side?: 'left' | 'right';
      yRatio?: number;
    };
    if (parsed.side === 'left' || parsed.side === 'right') {
      side.value = parsed.side;
    }
    if (typeof parsed.yRatio === 'number' && Number.isFinite(parsed.yRatio)) {
      yRatio.value = Math.min(1, Math.max(0, parsed.yRatio));
    }
  } catch {
    // Bỏ qua lỗi đọc localStorage
  }
}

function savePosition() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        side: side.value,
        yRatio: Number(yRatio.value.toFixed(4)),
      }),
    );
  } catch {
    // Bỏ qua lỗi ghi localStorage
  }
}

function clampLeft(x: number): number {
  const margin = 8;
  return Math.min(
    Math.max(margin, Math.round(x)),
    Math.max(margin, viewportW.value - launcherW.value - margin),
  );
}

function clampTop(y: number): number {
  return Math.min(Math.max(minTop.value, Math.round(y)), maxTop.value);
}

function onLauncherPointerDown(event: PointerEvent) {
  if (event.button !== 0 && event.pointerType === 'mouse') return;
  measureLauncher();
  viewportW.value = readViewportWidth();
  viewportH.value = readViewportHeight();
  const rect = launcher.value?.getBoundingClientRect();
  const currentLeft = rect && rect.width > 0 ? Math.round(rect.left) : snappedLeft.value;
  const currentTop = rect && rect.height > 0 ? Math.round(rect.top) : snappedTop.value;
  activePointerId = event.pointerId;
  dragStartX = event.clientX;
  dragStartY = event.clientY;
  dragOffsetX = event.clientX - currentLeft;
  dragOffsetY = event.clientY - currentTop;
  dragLeft.value = currentLeft;
  dragTop.value = currentTop;
  hasMovedDuringDrag = false;
}

function onLauncherPointerMove(event: PointerEvent) {
  if (activePointerId === null || event.pointerId !== activePointerId) return;
  const dx = event.clientX - dragStartX;
  const dy = event.clientY - dragStartY;

  if (!hasMovedDuringDrag) {
    if (Math.hypot(dx, dy) < 6) return;
    hasMovedDuringDrag = true;
    dragging.value = true;
    try {
      launcher.value?.setPointerCapture(event.pointerId);
    } catch {
      // ignore pointer capture error
    }
  }

  event.preventDefault();
  dragLeft.value = clampLeft(event.clientX - dragOffsetX);
  dragTop.value = clampTop(event.clientY - dragOffsetY);
}

function finishPointerDrag(event: PointerEvent) {
  if (activePointerId === null || event.pointerId !== activePointerId) return;

  if (hasMovedDuringDrag) {
    suppressNextClick = true;
    const centerX = dragLeft.value + launcherW.value / 2;
    side.value = centerX < viewportW.value / 2 ? 'left' : 'right';
    const range = Math.max(1, maxTop.value - minTop.value);
    yRatio.value = Math.min(
      1,
      Math.max(0, (dragTop.value - minTop.value) / range),
    );
    savePosition();
    if (savedWindowState.value && isDesktopMode.value) {
      const nextAnchor: LauncherAnchor = {
        side: side.value,
        top: snappedTop.value,
        height: launcherH.value,
        margin: edgeMargin.value,
      };
      const viewport = { width: viewportW.value, height: viewportH.value };
      const reanchoredRect = computeAnchoredChatRect(nextAnchor, viewport, {
        width: savedWindowState.value.width,
        height: savedWindowState.value.height,
      });
      const nextSaved = rectToSavedState(reanchoredRect, viewport, nextAnchor);
      savedWindowState.value = nextSaved;
      saveChatWindowState(nextSaved);
    }
    snapping.value = true;
    if (snapTimer !== null) window.clearTimeout(snapTimer);
    snapTimer = window.setTimeout(() => {
      snapping.value = false;
      snapTimer = null;
    }, 360);
  }

  try {
    if (launcher.value?.hasPointerCapture(event.pointerId)) {
      launcher.value.releasePointerCapture(event.pointerId);
    }
  } catch {
    // ignore
  }

  dragging.value = false;
  hasMovedDuringDrag = false;
  activePointerId = null;
}

function onLauncherClick() {
  if (suppressNextClick) {
    suppressNextClick = false;
    return;
  }
  if (open.value) {
    close();
  } else {
    open.value = true;
  }
}

interface Message {
  role: 'user' | 'assistant';
  text: string;
  content?: AnswerContent;
  segments?: { text: string; evidenceId?: string }[];
  cards: ChatCard[];
  sources: { id: string; label: string }[];
  error?: string;
}

const messages = ref<Message[]>([]);
let controller: AbortController | undefined;
let conversationId = crypto.randomUUID();
const suggestions = computed(() => {
  switch (auth.user?.role) {
    case 'INSTRUCTOR':
      return [
        'Tôi dạy những khóa học nào?',
        'Có bao nhiêu học viên trong các khóa tôi phụ trách?',
        'Giới thiệu về NextCode',
      ];
    case 'ADMIN':
      return [
        'Những khóa học nào đang chờ duyệt?',
        'Thống kê tổng quan hệ thống',
        'Giới thiệu một số khóa học',
      ];
    case 'ACCOUNTANT':
      return ['Tổng hợp đơn hàng và doanh thu', 'Giới thiệu về NextCode'];
    case 'STUDENT':
      return [
        'Khóa học của tôi',
        'Gợi ý khóa học mới để học',
        'Chứng chỉ của tôi',
      ];
    default:
      return [
        'Giới thiệu về NextCode',
        'Gợi ý khóa học miễn phí',
        'Giới thiệu một số khóa học',
      ];
  }
});
const following = ref(true);

function trackScroll() {
  const el = scroll.value;
  if (el)
    following.value = el.scrollHeight - el.scrollTop - el.clientHeight < 64;
}

function visibleText(message: Message) {
  if (!message.segments) return message.text;
  return message.segments
    .filter(
      (part) =>
        !part.evidenceId ||
        !message.cards.some((card) => card.evidenceId === part.evidenceId),
    )
    .map((part) => part.text)
    .join('');
}

function sourceLabels(message: Message) {
  return [...new Set(message.sources.map((source) => source.label))];
}

async function bottom() {
  await nextTick();
  if (scroll.value && following.value)
    scroll.value.scrollTop = scroll.value.scrollHeight;
}

async function send(value = prompt.value) {
  if (busy.value || !value.trim()) return;
  const question = value.trim();
  prompt.value = '';
  following.value = true;
  messages.value.push({ role: 'user', text: question, cards: [], sources: [] });
  const index =
    messages.value.push({
      role: 'assistant',
      text: '',
      cards: [],
      sources: [],
    }) - 1;
  busy.value = true;
  controller = new AbortController();
  const current = controller;
  await bottom();
  try {
    await streamChat(
      question,
      auth.accessToken,
      current.signal,
      (event, data) => {
        if (current.signal.aborted) return;
        const message = messages.value[index];
        if (!message) return;
        if (event === 'step.started' || event === 'step.completed')
          status.value = data.label;
        if (event === 'answer.content') message.content = data;
        if (event === 'answer.delta') {
          message.segments ??= [];
          message.segments.push({
            text: data.text,
            evidenceId: data.evidenceId,
          });
          message.text += data.text;
        }
        if (
          event === 'card' &&
          /^\/(login|register|forgot-password|courses(?:\/[a-f0-9]{24})?|learn\/[a-f0-9]{24}(?:\?lessonId=[a-f0-9]{24})?|certificates\/verify(?:\/[a-z0-9-]+)?|profile(?:\?tab=(?:courses|orders|certificates|security))?|dashboard(?:\/(?:users|coupons|orders|reports|courses(?:\/(?:new|[a-f0-9]{24}\/(?:edit|students)))?))?)$/i.test(
            data.path,
          )
        )
          message.cards.push(data);
        if (event === 'sources') message.sources = data.items;
        if (event === 'run.failed') message.error = data.message;
        void bottom();
      },
      conversationId,
    );
  } catch (error) {
    if (!current.signal.aborted && messages.value[index])
      messages.value[index]!.error =
        error instanceof Error ? error.message : 'Không thể kết nối.';
  } finally {
    if (controller === current) {
      busy.value = false;
      status.value = '';
      await nextTick();
      input.value?.focus();
    }
  }
}

function stop() {
  controller?.abort();
  busy.value = false;
  status.value = '';
  const last = messages.value.at(-1);
  if (last?.role === 'assistant' && !last.text && !last.content)
    last.text = 'Đã dừng phản hồi.';
}

function reset() {
  stop();
  conversationId = crypto.randomUUID();
  messages.value = [];
  prompt.value = '';
}

function close() {
  stopResize();
  open.value = false;
  void nextTick(() => launcher.value?.focus());
}

watch(open, async (value) => {
  if (value) {
    viewportW.value = readViewportWidth();
    viewportH.value = readViewportHeight();
    measureLauncher();
    await nextTick();
    input.value?.focus();
    await bottom();
  } else {
    stopResize();
  }
});

watch(isDesktopMode, (desktop) => {
  if (!desktop) {
    stopResize();
  }
});

watch(isHiddenRoute, (hidden) => {
  if (hidden && open.value) {
    stopResize();
    open.value = false;
  }
  if (!hidden) {
    void nextTick(() => measureLauncher());
  }
});

watch(
  () => `${auth.user?.id ?? 'guest'}:${auth.user?.role ?? 'GUEST'}`,
  () => reset(),
);

onMounted(async () => {
  loadSavedPosition();
  handleWindowResize();
  savedWindowState.value = loadChatWindowState();
  window.addEventListener('resize', handleWindowResize, { passive: true });
  window.visualViewport?.addEventListener('resize', handleWindowResize, {
    passive: true,
  });
  await router.isReady();
  await nextTick();
  routerReady.value = true;
  await nextTick();
  measureLauncher();
});

onBeforeUnmount(() => {
  stopResize();
  controller?.abort();
  window.removeEventListener('resize', handleWindowResize);
  window.visualViewport?.removeEventListener('resize', handleWindowResize);
  if (snapTimer !== null) window.clearTimeout(snapTimer);
});
</script>
<template>
  <div v-if="!isHiddenRoute" class="ai-chat">
    <section
      v-if="open"
      id="nextcode-ai"
      class="chat-panel"
      :class="{ 'is-resizing': resizing, 'is-mobile': !isDesktopMode }"
      :style="panelStyle"
      role="dialog"
      aria-labelledby="chat-title"
      @keydown.esc="close"
    >
      <template v-if="isDesktopMode">
        <div
          v-for="dir in RESIZE_DIRECTIONS"
          :key="dir"
          :class="['resize-handle', `resize-handle--${dir}`]"
          :data-resize-dir="dir"
          aria-hidden="true"
          @pointerdown="onResizePointerDown(dir, $event)"
        />
      </template>
      <div class="chat-panel-inner">
        <header>
        <strong id="chat-title">NextCode AI</strong
        ><button
          aria-label="Cuộc trò chuyện mới"
          title="Cuộc trò chuyện mới"
          @click="reset"
        >
          <Plus :size="19" /></button
        ><button aria-label="Đóng chat" @click="close"><X :size="20" /></button>
      </header>
      <div
        ref="scroll"
        class="chat-messages"
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        @scroll="trackScroll"
      >
        <div v-if="!messages.length" class="chat-empty">
          <p>Bạn muốn tìm gì?</p>
          <button
            v-for="sample in suggestions"
            :key="sample"
            @click="send(sample)"
          >
            {{ sample }}<ArrowUpRight :size="16" />
          </button>
        </div>
        <article
          v-for="(message, i) in messages"
          :key="i"
          :class="['chat-message', message.role]"
        >
          <div v-if="message.role === 'assistant'" class="answer-label">
            <span class="answer-mark"><MessageCircle :size="12" /></span>
            NextCode AI
          </div>
          <div
            v-if="visibleText(message) && message.role === 'assistant'"
            class="answer-markdown"
            v-html="renderAssistantMarkdown(visibleText(message))"
          />
          <p v-else-if="visibleText(message)" class="answer-text">
            {{ visibleText(message) }}
          </p>
          <div v-if="message.content" class="answer-prose">
            <p>{{ message.content.intro }}</p>
            <ul>
              <li v-for="item in message.content.items" :key="item.id">
                <strong v-if="item.title">{{ item.title }}</strong>
                <p>{{ item.detail }}</p>
                <RouterLink
                  v-for="card in message.cards.filter(
                    (card) => card.evidenceId === item.id,
                  )"
                  :key="card.evidenceId"
                  :to="card.path"
                  class="prose-action"
                  @click="close"
                  >{{ card.actionLabel || 'Xem chi tiết'
                  }}<ArrowUpRight :size="14"
                /></RouterLink>
              </li>
            </ul>
            <p class="answer-closing">{{ message.content.closing }}</p>
          </div>
          <div
            v-if="message.cards.length && !message.content"
            class="result-list"
          >
            <div class="result-heading">
              <span>{{
                message.cards.every((card) => card.path.startsWith('/learn/'))
                  ? 'Khóa học của bạn'
                  : 'Kết quả tra cứu'
              }}</span
              ><span>{{ message.cards.length }}</span>
            </div>
            <RouterLink
              v-for="card in message.cards"
              :key="card.evidenceId"
              :to="card.path"
              class="chat-card"
              @click="close"
            >
              <div class="card-title-row">
                <BookOpen :size="16" aria-hidden="true" /><strong>{{
                  card.title
                }}</strong
                ><Check
                  v-if="card.progressPercent === 100"
                  class="completed-icon"
                  :size="16"
                  aria-label="Đã hoàn thành"
                />
              </div>
              <div
                v-if="card.progressPercent !== undefined"
                class="card-progress"
              >
                <div class="progress-caption">
                  <span>{{
                    card.progressPercent === 100
                      ? 'Đã hoàn thành'
                      : 'Tiến độ học'
                  }}</span
                  ><span>{{ card.progressPercent }}%</span>
                </div>
                <div
                  class="progress-track"
                  role="progressbar"
                  :aria-valuenow="card.progressPercent"
                  :aria-valuemin="0"
                  :aria-valuemax="100"
                  :aria-label="'Tiến độ ' + card.title"
                >
                  <span :style="{ width: card.progressPercent + '%' }" />
                </div>
              </div>
              <div class="card-bottom">
                <span class="card-lesson"
                  ><span
                    v-if="card.progressPercent !== undefined"
                    class="lesson-label"
                    >{{
                      card.progressPercent === 100 ? 'Ôn lại' : 'Bài tiếp theo'
                    }}</span
                  >{{ card.subtitle }}</span
                ><span class="card-action"
                  >{{ card.actionLabel || 'Xem chi tiết'
                  }}<ArrowRight :size="14"
                /></span>
              </div>
            </RouterLink>
          </div>
          <details v-if="message.sources.length" class="answer-sources">
            <summary>
              <ShieldCheck :size="13" />Đã đối chiếu
              {{ sourceLabels(message).length }} nguồn
            </summary>
            <div v-for="label in sourceLabels(message)" :key="label">
              {{ label }}
            </div>
          </details>
          <p v-if="message.error" class="chat-error" role="alert">
            {{ message.error }}
          </p>
        </article>
        <p v-if="busy" class="chat-status" role="status">
          {{ status || 'Đang kết nối…' }}
        </p>
      </div>
      <form class="chat-composer" @submit.prevent="send()">
        <div class="chat-input-wrap">
          <textarea
            ref="input"
            v-model="prompt"
            rows="2"
            maxlength="1500"
            aria-label="Tin nhắn cho NextCode AI"
            placeholder="Hỏi NextCode AI…"
            @keydown.enter.exact="
              (event) => {
                if (!event.isComposing) {
                  event.preventDefault();
                  send();
                }
              }
            "
          /><button
            v-if="busy"
            type="button"
            class="chat-send-btn"
            aria-label="Dừng phản hồi"
            @click="stop"
          >
            <Square :size="17" /></button
          ><button
            v-else
            type="submit"
            class="chat-send-btn"
            :disabled="!prompt.trim()"
            aria-label="Gửi tin nhắn"
          >
            <Send :size="17" />
          </button>
        </div>
      </form>
      </div>
    </section>
    <button
      ref="launcher"
      type="button"
      class="chat-launcher"
      :class="{
        'is-dragging': dragging,
        'is-snapping': snapping,
        'is-open': open,
        'is-left': side === 'left',
      }"
      :style="launcherStyle"
      aria-controls="nextcode-ai"
      :aria-expanded="open"
      aria-label="Mở NextCode AI (có thể kéo thả sang hai bên)"
      title="Nhấn để mở NextCode AI · Giữ và kéo để di chuyển sang hai bên"
      @pointerdown="onLauncherPointerDown"
      @pointermove="onLauncherPointerMove"
      @pointerup="finishPointerDrag"
      @pointercancel="finishPointerDrag"
      @click="onLauncherClick"
    >
      <span class="launcher-pulse" aria-hidden="true" />
      <MessageCircle class="launcher-icon" :size="22" />
    </button>
  </div>
</template>
<style scoped>
.ai-chat {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  z-index: 1000;
  font-family: inherit;
  color: #172033;
}
.chat-launcher {
  position: absolute;
  z-index: 10;
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  border: 0;
  border-radius: 999px;
  padding: 0;
  background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
  color: white;
  cursor: grab;
  user-select: none;
  touch-action: none;
  box-shadow:
    0 8px 22px rgba(37, 99, 235, 0.34),
    0 2px 6px rgba(15, 23, 42, 0.12);
  font-weight: 700;
  letter-spacing: 0.01em;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
  animation: launcherFloat 3.6s ease-in-out infinite;
}
.chat-launcher.is-snapping {
  transition:
    left 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    right 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    top 0.24s cubic-bezier(0.22, 1, 0.36, 1),
    transform 0.2s ease,
    box-shadow 0.2s ease;
}
.chat-launcher:hover:not(.is-dragging) {
  transform: translateY(-2px) scale(1.03);
  box-shadow:
    0 12px 26px rgba(37, 99, 235, 0.42),
    0 4px 10px rgba(15, 23, 42, 0.15);
}
.chat-launcher.is-dragging {
  cursor: grabbing;
  transition: none;
  animation: none;
  transform: scale(1.08);
  box-shadow:
    0 16px 34px rgba(37, 99, 235, 0.48),
    0 6px 14px rgba(15, 23, 42, 0.2);
}
.chat-launcher.is-open {
  animation: none;
}
.launcher-pulse {
  position: absolute;
  inset: -3px;
  border-radius: 999px;
  border: 2px solid rgba(59, 130, 246, 0.55);
  pointer-events: none;
  animation: launcherHalo 2.6s cubic-bezier(0.16, 1, 0.3, 1) infinite;
}
.chat-launcher.is-dragging .launcher-pulse,
.chat-launcher.is-open .launcher-pulse {
  animation: none;
  opacity: 0;
}
.launcher-icon {
  position: relative;
  z-index: 1;
  transition: transform 0.25s ease;
}
.chat-launcher:hover .launcher-icon {
  transform: rotate(-8deg) scale(1.06);
}
@keyframes launcherFloat {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}
@keyframes launcherHalo {
  0% {
    transform: scale(0.96);
    opacity: 0.75;
  }
  75% {
    transform: scale(1.18);
    opacity: 0;
  }
  100% {
    transform: scale(1.18);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .chat-launcher,
  .launcher-pulse {
    animation: none !important;
  }
}
.chat-panel {
  position: fixed;
  z-index: 20;
  pointer-events: auto;
  width: var(--chat-panel-width);
  height: var(--chat-panel-height);
  border-radius: 16px;
  overflow: visible;
  box-sizing: border-box;
}
.chat-panel-inner {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: white;
  border: 1px solid #dce1e8;
  border-radius: 16px;
  box-shadow: 0 12px 40px rgba(15, 23, 42, 0.14);
  overflow: hidden;
  box-sizing: border-box;
}
.chat-panel.is-resizing {
  user-select: none;
  transition: none;
}
.resize-handle {
  position: absolute;
  background: transparent;
  touch-action: none;
  user-select: none;
  z-index: 20;
}
.resize-handle--n {
  top: -4px;
  left: 12px;
  right: 12px;
  height: 8px;
  cursor: ns-resize;
}
.resize-handle--s {
  bottom: -4px;
  left: 12px;
  right: 12px;
  height: 8px;
  cursor: ns-resize;
}
.resize-handle--e {
  top: 12px;
  bottom: 12px;
  right: -4px;
  width: 8px;
  cursor: ew-resize;
}
.resize-handle--w {
  top: 12px;
  bottom: 12px;
  left: -4px;
  width: 8px;
  cursor: ew-resize;
}
.resize-handle--nw {
  top: -5px;
  left: -5px;
  width: 14px;
  height: 14px;
  cursor: nwse-resize;
  z-index: 25;
}
.resize-handle--ne {
  top: -5px;
  right: -5px;
  width: 14px;
  height: 14px;
  cursor: nesw-resize;
  z-index: 25;
}
.resize-handle--sw {
  bottom: -5px;
  left: -5px;
  width: 14px;
  height: 14px;
  cursor: nesw-resize;
  z-index: 25;
}
.resize-handle--se {
  bottom: -5px;
  right: -5px;
  width: 14px;
  height: 14px;
  cursor: nwse-resize;
  z-index: 25;
}
.chat-panel header {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  border-bottom: 1px solid #e5e7eb;
}
.chat-panel header strong {
  flex: 1;
  font-size: 16px;
}
.chat-panel button {
  cursor: pointer;
}
.chat-panel header button {
  background: none;
  border: 0;
  padding: 6px;
  color: #64748b;
}
.chat-messages {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;
  overscroll-behavior: contain;
}
.chat-empty p {
  font-weight: 600;
  margin: 8px 0 20px;
}
.chat-empty button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  text-align: left;
  padding: 12px;
  margin-bottom: 8px;
  background: white;
  border: 1px solid #dce1e8;
  border-radius: 8px;
  font-size: 13px;
}
.chat-message {
  margin-bottom: 22px;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.chat-message p {
  white-space: pre-wrap;
  margin: 0;
}
.chat-message.user {
  margin-left: auto;
  max-width: min(88%, 560px);
  width: fit-content;
  background: #eff6ff;
  border-radius: 12px;
  padding: 10px 12px;
}
.answer-prose {
  font-size: 14px;
  line-height: 1.7;
  color: #273449;
}
.answer-prose > p {
  margin: 0;
}
.answer-prose ul {
  list-style: disc;
  padding-left: 20px;
  margin: 14px 0 16px;
}
.answer-prose li {
  padding-left: 3px;
  margin: 0 0 14px;
}
.answer-prose li:last-child {
  margin-bottom: 0;
}
.answer-prose li::marker {
  color: #94a3b8;
  font-size: 11px;
}
.answer-prose strong {
  display: block;
  font-weight: 650;
  color: #172033;
  line-height: 1.5;
  margin-bottom: 3px;
}
.answer-prose li p {
  color: #475569;
  font-size: 13px;
  line-height: 1.65;
  white-space: pre-line;
}
.prose-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: #2563eb;
  text-decoration: none;
  font-size: 12px;
  font-weight: 600;
  margin-top: 5px;
}
.prose-action:hover {
  text-decoration: underline;
}
.answer-prose .answer-closing {
  color: #475569;
  font-size: 13px;
  line-height: 1.7;
}
.answer-label {
  display: flex;
  align-items: center;
  gap: 7px;
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 10px;
}
.answer-mark {
  display: inline-flex;
  color: #2563eb;
}
.answer-text {
  line-height: 1.65;
  white-space: pre-line;
}
.answer-markdown {
  line-height: 1.68;
  font-size: 13.5px;
  color: #0f172a;
  overflow-wrap: anywhere;
}
.answer-markdown :deep(p) {
  margin: 0 0 8px;
}
.answer-markdown :deep(p:last-child) {
  margin-bottom: 0;
}
.answer-markdown :deep(ul),
.answer-markdown :deep(ol) {
  margin: 6px 0 8px;
  padding-left: 18px;
}
.answer-markdown :deep(ul) {
  list-style-type: disc;
}
.answer-markdown :deep(ol) {
  list-style-type: decimal;
}
.answer-markdown :deep(li) {
  margin: 3px 0;
}
.answer-markdown :deep(strong) {
  font-weight: 700;
  color: #0f172a;
}
.answer-markdown :deep(code) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 4px;
}
.answer-markdown :deep(pre) {
  margin: 8px 0;
  padding: 10px 12px;
  background: #0f172a;
  color: #e2e8f0;
  border-radius: 8px;
  overflow-x: auto;
  max-width: 100%;
  box-sizing: border-box;
}
.answer-markdown :deep(pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
  font-size: 12px;
  white-space: pre;
}
.answer-markdown :deep(table) {
  width: 100%;
  max-width: 100%;
  border-collapse: collapse;
  margin: 8px 0;
  font-size: 12px;
  display: block;
  overflow-x: auto;
}
.answer-markdown :deep(th),
.answer-markdown :deep(td) {
  border: 1px solid #e2e8f0;
  padding: 5px 8px;
  text-align: left;
  white-space: nowrap;
}
.answer-markdown :deep(th) {
  background: #f8fafc;
  font-weight: 700;
}
.answer-markdown + .result-list {
  margin-top: 12px;
}
.result-list {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
}
.result-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  background: #f8fafc;
  font-size: 12px;
  font-weight: 600;
  color: #475569;
  border-bottom: 1px solid #e2e8f0;
}
.result-heading > span:last-child {
  font-variant-numeric: tabular-nums;
  color: #64748b;
}
.chat-card {
  display: block;
  padding: 14px;
  text-decoration: none;
  color: inherit;
  transition: background 0.15s;
}
.chat-card + .chat-card {
  border-top: 1px solid #e8edf3;
}
.chat-card:hover {
  background: #f8fbff;
}
.card-title-row {
  display: flex;
  align-items: flex-start;
  gap: 9px;
}
.card-title-row > svg {
  flex-shrink: 0;
  margin-top: 3px;
  color: #94a3b8;
}
.card-title-row strong {
  font-size: 14px;
  line-height: 1.45;
  font-weight: 600;
  flex: 1;
  min-width: 0;
}
.card-title-row .completed-icon {
  color: #15803d;
}
.card-progress {
  margin: 10px 0 11px 25px;
}
.progress-caption {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  color: #64748b;
  line-height: 1.4;
  margin-bottom: 5px;
}
.progress-caption > span:last-child {
  font-variant-numeric: tabular-nums;
  color: #475569;
}
.progress-track {
  height: 4px;
  background: #edf1f6;
  border-radius: 4px;
  overflow: hidden;
}
.progress-track > span {
  display: block;
  height: 100%;
  background: #2563eb;
  border-radius: 4px;
}
.card-bottom {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  align-items: flex-end;
  margin: 7px 0 0 25px;
}
.card-lesson {
  font-size: 12px;
  line-height: 1.5;
  color: #475569;
  min-width: 0;
  overflow-wrap: anywhere;
}
.lesson-label {
  display: block;
  font-size: 10px;
  color: #94a3b8;
  margin-bottom: 1px;
}
.card-action {
  display: flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
  color: #2563eb;
  font-size: 11px;
  font-weight: 600;
  flex-shrink: 0;
  padding-bottom: 1px;
}
.answer-sources {
  font-size: 11px;
  color: #64748b;
  margin-top: 10px;
}
.answer-sources summary {
  display: flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  width: fit-content;
  list-style: none;
}
.answer-sources summary::-webkit-details-marker {
  display: none;
}
.answer-sources[open] summary {
  margin-bottom: 6px;
}
.answer-sources > div {
  padding-left: 18px;
  line-height: 1.8;
}
.chat-status {
  font-size: 12px;
  color: #64748b;
}
.chat-error {
  color: #b91c1c;
}
.chat-composer {
  flex-shrink: 0;
  border-top: 1px solid #e5e7eb;
  padding: 10px 12px;
  background: #ffffff;
}
.chat-input-wrap {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 6px 6px 6px 12px;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease;
}
.chat-input-wrap:focus-within {
  background: #ffffff;
  border-color: #93c5fd;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
}
.chat-panel textarea {
  flex: 1;
  min-width: 0;
  width: 100%;
  resize: none;
  outline: none;
  box-shadow: none;
  border: 0;
  padding: 4px 0;
  font: inherit;
  font-size: 14px;
  line-height: 1.45;
  background: transparent;
  color: inherit;
}
.chat-panel textarea:focus,
.chat-panel textarea:focus-visible {
  outline: none;
  box-shadow: none;
}
.chat-send-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  background: #2563eb;
  color: white;
  border: 0;
  border-radius: 9px;
  padding: 0;
  transition:
    background-color 0.15s ease,
    opacity 0.15s ease;
}
.chat-send-btn:hover:not(:disabled) {
  background: #1d4ed8;
}
.chat-send-btn:disabled {
  opacity: 0.4;
  cursor: default;
}
button:focus-visible,
a:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
@media (max-width: 640px) {
  .chat-panel {
    width: calc(100% - 24px);
    height: min(640px, calc(100dvh - 96px));
  }
}
</style>
