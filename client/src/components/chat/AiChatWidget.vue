<script setup lang="ts">
import { ref, watch, nextTick, onBeforeUnmount } from 'vue';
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
const auth = useAuthStore();
const open = ref(false),
  prompt = ref(''),
  busy = ref(false),
  status = ref('');
const scroll = ref<HTMLElement>(),
  input = ref<HTMLTextAreaElement>(),
  launcher = ref<HTMLButtonElement>();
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
const suggestions = [
  'Khóa học của tôi',
  'Gợi ý khóa học mới để học',
  'Chứng chỉ của tôi',
];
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
  if (busy.value || !value.trim() || !auth.accessToken) return;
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
          /^\/(courses\/[a-f0-9]{24}|learn\/[a-f0-9]{24}\?lessonId=[a-f0-9]{24}|profile\?tab=(orders|certificates))$/i.test(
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
  open.value = false;
  void nextTick(() => launcher.value?.focus());
}
watch(open, async (value) => {
  if (value) {
    await nextTick();
    input.value?.focus();
    await bottom();
  }
});
watch(
  () => auth.user?.id,
  () => reset(),
);
onBeforeUnmount(() => controller?.abort());
</script>
<template>
  <div class="ai-chat">
    <section
      v-if="open"
      id="nextcode-ai"
      class="chat-panel"
      role="dialog"
      aria-labelledby="chat-title"
      @keydown.esc="close"
    >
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
        <template v-if="!auth.isAuthenticated"
          ><p>Đăng nhập để trò chuyện với NextCode AI.</p>
          <RouterLink to="/login" @click="close"
            >Đăng nhập</RouterLink
          ></template
        >
        <template v-else>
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
            <p v-if="visibleText(message)" class="answer-text">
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
                    aria-valuemin="0"
                    aria-valuemax="100"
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
                        card.progressPercent === 100
                          ? 'Ôn lại'
                          : 'Bài tiếp theo'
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
        </template>
      </div>
      <form v-if="auth.isAuthenticated" @submit.prevent="send()">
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
          aria-label="Dừng phản hồi"
          @click="stop"
        >
          <Square :size="18" /></button
        ><button
          v-else
          type="submit"
          :disabled="!prompt.trim()"
          aria-label="Gửi tin nhắn"
        >
          <Send :size="18" />
        </button>
      </form>
    </section>
    <button
      ref="launcher"
      class="chat-launcher"
      aria-controls="nextcode-ai"
      :aria-expanded="open"
      aria-label="Mở NextCode AI"
      @click="open ? close() : (open = true)"
    >
      <MessageCircle :size="22" /><span>AI</span>
    </button>
  </div>
</template>
<style scoped>
.ai-chat {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 1000;
  font-family: inherit;
  color: #172033;
}
.chat-launcher {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  border: 0;
  border-radius: 28px;
  padding: 14px 18px;
  background: #2563eb;
  color: white;
  cursor: pointer;
  box-shadow: 0 4px 18px #0002;
  font-weight: 600;
}
.chat-panel {
  width: 410px;
  height: min(640px, calc(100dvh - 112px));
  display: flex;
  flex-direction: column;
  background: white;
  border: 1px solid #dce1e8;
  border-radius: 16px;
  margin-bottom: 12px;
  box-shadow: 0 12px 40px #0002;
  overflow: hidden;
}
.chat-panel header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 15px 18px;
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
  overflow: auto;
  padding: 18px;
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
  margin-left: 30px;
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
.chat-panel form {
  display: flex;
  align-items: flex-end;
  gap: 8px;
  border-top: 1px solid #e5e7eb;
  padding: 12px;
}
.chat-panel textarea {
  flex: 1;
  min-width: 0;
  resize: none;
  outline: none;
  border: 0;
  padding: 6px;
  font: inherit;
  font-size: 14px;
  background: white;
  color: inherit;
}
.chat-panel form button {
  display: flex;
  background: #2563eb;
  color: white;
  border: 0;
  border-radius: 8px;
  padding: 10px;
}
.chat-panel form button:disabled {
  opacity: 0.4;
  cursor: default;
}
button:focus-visible,
a:focus-visible,
textarea:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 3px;
}
@media (max-width: 480px) {
  .ai-chat {
    right: 12px;
    bottom: max(12px, env(safe-area-inset-bottom));
  }
  .chat-panel {
    width: calc(100vw - 24px);
    height: min(640px, calc(100dvh - 96px));
  }
}
</style>
