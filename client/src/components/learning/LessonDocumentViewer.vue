<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import DOMPurify from 'dompurify';
import hljs from 'highlight.js/lib/common';
import dartLang from 'highlight.js/lib/languages/dart';
import dockerfileLang from 'highlight.js/lib/languages/dockerfile';
import powershellLang from 'highlight.js/lib/languages/powershell';
import rLang from 'highlight.js/lib/languages/r';
import 'highlight.js/styles/github.css';
import { Marked } from 'marked';
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  FileArchive,
  FileText,
  Loader2,
  Table2,
  WrapText,
} from 'lucide-vue-next';
import {
  type DocxBlock,
  type DocxParagraphBlock,
  type DocxRun,
  parseDocxArrayBuffer,
} from '@/lib/docx-parser';
import {
  getAttachmentMeta,
  getCodeLanguageInfo,
  getDocumentExtension,
  getDocumentViewerKind,
  parseCsvRows,
} from '@/lib/document-files';
import { uploadsService } from '@/services/uploads.api';

hljs.registerLanguage('dart', dartLang);
hljs.registerLanguage('dockerfile', dockerfileLang);
hljs.registerLanguage('powershell', powershellLang);
hljs.registerLanguage('r', rLang);

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function highlightCodeSnippet(code: string, lang?: string | null): string {
  const normalized = (lang ?? '').trim().toLowerCase();
  if (normalized && hljs.getLanguage(normalized)) {
    try {
      return hljs.highlight(code, {
        language: normalized,
        ignoreIllegals: true,
      }).value;
    } catch {
      return escapeHtml(code);
    }
  }
  return escapeHtml(code);
}

const markdownEngine = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    code({ text, lang }) {
      const cleanLang = (lang ?? '').trim().split(/\s+/)[0] ?? '';
      const highlighted = highlightCodeSnippet(text, cleanLang);
      const langBadge = cleanLang
        ? `<div class="md-code-header">${escapeHtml(cleanLang)}</div>`
        : '';
      return `<div class="md-code-block">${langBadge}<pre><code class="hljs">${highlighted}</code></pre></div>`;
    },
    table(token) {
      const headerHtml = token.header
        .map((cell) => {
          const alignAttr = cell.align ? ` style="text-align:${cell.align}"` : '';
          return `<th${alignAttr}>${this.parser.parseInline(cell.tokens)}</th>`;
        })
        .join('');
      const bodyHtml = token.rows
        .map(
          (row) =>
            `<tr>${row
              .map((cell) => {
                const alignAttr = cell.align
                  ? ` style="text-align:${cell.align}"`
                  : '';
                return `<td${alignAttr}>${this.parser.parseInline(cell.tokens)}</td>`;
              })
              .join('')}</tr>`,
        )
        .join('');
      return `<div class="md-table-wrap"><table><thead><tr>${headerHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`;
    },
    link({ href, title, tokens }) {
      const safeHref = href || '#';
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
      const text = this.parser.parseInline(tokens);
      const isExternal = /^https?:\/\//i.test(safeHref);
      const targetAttr = isExternal
        ? ' target="_blank" rel="noopener noreferrer"'
        : '';
      return `<a href="${escapeHtml(safeHref)}"${titleAttr}${targetAttr}>${text}</a>`;
    },
  },
});

const props = defineProps<{
  fileUrl: string;
  fileName?: string | null;
}>();

const emit = defineEmits<{
  loadedPlainText: [plainText: string];
}>();

const loading = ref(false);
const errorMessage = ref<string | null>(null);
const docxContainerRef = ref<HTMLElement | null>(null);
const docxRendered = ref(false);
const docxFallbackBlocks = ref<DocxBlock[]>([]);
const rawTextContent = ref<string>('');
const copied = ref(false);
const wrapCodeLines = ref(false);
const csvRawMode = ref(false);

let activeObjectUrls: string[] = [];
let activeRequestId = 0;
let copiedTimer: ReturnType<typeof setTimeout> | null = null;

const fileExtension = computed(() =>
  getDocumentExtension(props.fileName || props.fileUrl),
);

const viewerKind = computed(() => getDocumentViewerKind(fileExtension.value));

const displayFileName = computed(() => {
  if (props.fileName?.trim()) return props.fileName.trim();
  const cleanUrl = (props.fileUrl || '').split('?')[0] ?? '';
  return cleanUrl.split('/').pop() || 'Tài liệu bài giảng';
});

const codeLanguageInfo = computed(() =>
  getCodeLanguageInfo(fileExtension.value),
);

const attachmentMeta = computed(() => getAttachmentMeta(fileExtension.value));

const codeLineCount = computed(() => {
  if (!rawTextContent.value) return 0;
  return rawTextContent.value.split('\n').length;
});

const highlightedCodeHtml = computed(() => {
  if (viewerKind.value !== 'code' || !rawTextContent.value) return '';
  const rawHtml = highlightCodeSnippet(
    rawTextContent.value,
    codeLanguageInfo.value?.hljsLang,
  );
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: ['span'],
    ALLOWED_ATTR: ['class'],
  });
});

const renderedMarkdownHtml = computed(() => {
  if (viewerKind.value !== 'markdown' || !rawTextContent.value) return '';
  const rawHtml = markdownEngine.parse(rawTextContent.value, {
    async: false,
  });
  return DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ['target', 'rel'],
  });
});

const parsedCsv = computed(() => {
  if (viewerKind.value !== 'csv' || !rawTextContent.value) {
    return { rows: [] as string[][], truncated: false, totalRows: 0 };
  }
  return parseCsvRows(rawTextContent.value, 200);
});

const csvHeaderRow = computed(() => parsedCsv.value.rows[0] ?? []);
const csvBodyRows = computed(() => parsedCsv.value.rows.slice(1));

function cleanupObjectUrls() {
  for (const url of activeObjectUrls) {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // ignore
    }
  }
  activeObjectUrls = [];
}

function clearDocxContainer() {
  if (docxContainerRef.value) {
    docxContainerRef.value.innerHTML = '';
  }
  docxRendered.value = false;
}

async function copyRawContent() {
  if (!rawTextContent.value) return;
  try {
    await navigator.clipboard.writeText(rawTextContent.value);
    copied.value = true;
    if (copiedTimer) clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
  }
}

function paragraphStyle(p: DocxParagraphBlock): Record<string, string> {
  const style: Record<string, string> = {
    textAlign: p.align,
    marginTop: `${p.spacingBeforePx}px`,
    marginBottom: `${p.spacingAfterPx}px`,
  };
  if (p.indentLeftPx > 0) style.paddingLeft = `${p.indentLeftPx}px`;
  if (p.firstLineIndentPx > 0) style.textIndent = `${p.firstLineIndentPx}px`;
  if (p.lineHeight) style.lineHeight = String(p.lineHeight);
  if (p.backgroundColor) {
    style.backgroundColor = p.backgroundColor;
    style.padding = '2px 6px';
  }
  return style;
}

function paragraphHeadingClass(p: DocxParagraphBlock): string {
  if (p.headingLevel === 1) return 'text-2xl font-bold text-ink';
  if (p.headingLevel === 2) return 'text-xl font-bold text-ink';
  if (p.headingLevel === 3) return 'text-lg font-semibold text-ink';
  if (p.headingLevel === 4) return 'text-base font-semibold text-ink';
  return 'text-sm sm:text-base text-ink leading-relaxed';
}

function runStyle(run: DocxRun): Record<string, string> {
  const style: Record<string, string> = {};
  if (run.fontSizePt && run.fontSizePt > 0) style.fontSize = `${run.fontSizePt}pt`;
  if (run.fontFamily) style.fontFamily = `"${run.fontFamily}", sans-serif`;
  if (run.color) style.color = run.color;
  if (run.backgroundColor) style.backgroundColor = run.backgroundColor;
  const decorations: string[] = [];
  if (run.underline) decorations.push('underline');
  if (run.strike) decorations.push('line-through');
  if (decorations.length > 0) style.textDecoration = decorations.join(' ');
  return style;
}

function runClass(run: DocxRun): string {
  const classes: string[] = ['whitespace-pre-wrap'];
  if (run.bold) classes.push('font-bold');
  if (run.italic) classes.push('italic');
  if (run.vertAlign === 'superscript') classes.push('align-super text-xs');
  if (run.vertAlign === 'subscript') classes.push('align-sub text-xs');
  return classes.join(' ');
}

async function loadDocumentContent() {
  const url = props.fileUrl?.trim();
  cleanupObjectUrls();
  clearDocxContainer();
  docxFallbackBlocks.value = [];
  rawTextContent.value = '';
  errorMessage.value = null;
  copied.value = false;
  csvRawMode.value = false;

  if (!url || viewerKind.value === 'pdf' || viewerKind.value === 'attachment') {
    emit('loadedPlainText', '');
    return;
  }

  const reqId = ++activeRequestId;
  loading.value = true;

  try {
    const buffer = await uploadsService.fetchPublicDocumentBuffer(url);
    if (reqId !== activeRequestId) return;

    if (viewerKind.value === 'docx') {
      await nextTick();
      if (reqId !== activeRequestId) return;

      const container = docxContainerRef.value;
      if (container) {
        try {
          const { renderAsync: renderDocxAsync } = await import('docx-preview');
          if (reqId !== activeRequestId) return;
          container.innerHTML = '';
          await renderDocxAsync(buffer, container, undefined, {
            className: 'nextcode-docx',
            inWrapper: true,
            ignoreWidth: false,
            ignoreHeight: false,
            ignoreFonts: false,
            breakPages: true,
            useBase64URL: true,
            renderHeaders: true,
            renderFooters: true,
            renderFootnotes: true,
            renderEndnotes: true,
          });
          if (reqId !== activeRequestId) {
            container.innerHTML = '';
            return;
          }
          docxRendered.value = true;
          const plain = (container.textContent ?? '')
            .replace(/\s+/g, ' ')
            .trim();
          emit('loadedPlainText', plain);
          return;
        } catch {
          container.innerHTML = '';
          docxRendered.value = false;
        }
      }

      // Dự phòng nếu docx-preview không đọc được file Word đặc biệt
      const parsed = await parseDocxArrayBuffer(buffer);
      if (reqId !== activeRequestId) {
        for (const objUrl of parsed.objectUrls) {
          URL.revokeObjectURL(objUrl);
        }
        return;
      }
      activeObjectUrls = parsed.objectUrls;
      docxFallbackBlocks.value = parsed.blocks;
      emit('loadedPlainText', parsed.plainText);
    } else {
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(buffer).replace(/\r\n/g, '\n');
      rawTextContent.value = text;
      emit('loadedPlainText', text);
    }
  } catch {
    if (reqId !== activeRequestId) return;
    errorMessage.value =
      'Không thể hiển thị trực tiếp nội dung file tài liệu này. Bạn có thể bấm nút tải tài liệu ở bên dưới để xem trên máy.';
  } finally {
    if (reqId === activeRequestId) {
      loading.value = false;
    }
  }
}

watch(
  () => [props.fileUrl, props.fileName] as const,
  () => {
    void loadDocumentContent();
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  activeRequestId += 1;
  cleanupObjectUrls();
  clearDocxContainer();
  if (copiedTimer) clearTimeout(copiedTimer);
});
</script>

<template>
  <div data-ui class="w-full min-w-0">
    <!-- 1. Trình đọc PDF nhúng trực tiếp -->
    <div
      v-if="viewerKind === 'pdf'"
      class="overflow-hidden border border-surface-3 bg-surface"
    >
      <iframe
        :src="fileUrl"
        title="Tài liệu PDF bài giảng"
        class="h-[var(--learning-document-height)] w-full"
      />
    </div>

    <!-- 2. Thẻ thông tin tệp đính kèm tải về (.xlsx, .pptx, .zip) -->
    <div
      v-else-if="viewerKind === 'attachment'"
      class="flex items-start gap-3.5 rounded-xl border border-surface-3 bg-ground p-5"
    >
      <span
        class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-brand"
      >
        <FileArchive class="h-5 w-5" />
      </span>
      <div class="min-w-0 space-y-1">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand"
          >
            {{ attachmentMeta.badge }}
          </span>
          <span class="truncate text-sm font-bold text-ink">
            {{ displayFileName }}
          </span>
        </div>
        <p class="text-xs leading-5 text-muted">
          {{ attachmentMeta.description }}
        </p>
      </div>
    </div>

    <!-- 3. Trạng thái đang tải -->
    <div
      v-if="loading"
      class="flex items-center gap-2.5 py-6 text-sm text-muted"
    >
      <Loader2 class="h-4 w-4 animate-spin text-brand-soft" />
      <span>Đang tải và hiển thị nội dung tài liệu...</span>
    </div>

    <!-- 4. Lỗi khi đọc file -->
    <div
      v-else-if="errorMessage"
      class="flex items-center gap-2.5 bg-surface p-4 text-sm text-muted"
    >
      <AlertCircle class="h-4 w-4 shrink-0 text-brand-soft" />
      <span>{{ errorMessage }}</span>
    </div>

    <!-- 5. Hiển thị Word (.docx) giữ sát định dạng gốc qua docx-preview -->
    <div
      v-show="viewerKind === 'docx' && docxRendered && !loading && !errorMessage"
      class="docx-scroll-shell max-h-[78vh] overflow-auto rounded-xl border border-surface-3 bg-[#eef2f6] p-3 sm:p-5"
    >
      <div ref="docxContainerRef" class="docx-preview-host" />
    </div>

    <!-- 5b. Dự phòng cho file Word nếu docx-preview không xử lý được -->
    <div
      v-if="
        viewerKind === 'docx' &&
        !docxRendered &&
        !loading &&
        !errorMessage &&
        docxFallbackBlocks.length > 0
      "
      class="docx-render"
    >
      <template v-for="(block, bIndex) in docxFallbackBlocks" :key="bIndex">
        <template v-if="block.type === 'paragraph'">
          <div
            v-if="block.isEmpty"
            class="h-4 select-none"
            aria-hidden="true"
          />
          <p
            v-else
            :class="paragraphHeadingClass(block)"
            :style="paragraphStyle(block)"
          >
            <span
              v-if="block.listMarker"
              class="mr-2 inline-block select-none font-bold"
            >
              {{ block.listMarker }}
            </span>
            <template v-for="(run, rIndex) in block.runs" :key="rIndex">
              <br v-if="run.isBreak" />
              <span
                v-else-if="run.isTab"
                class="inline-block w-8"
                aria-hidden="true"
              />
              <img
                v-else-if="run.imageUrl"
                :src="run.imageUrl"
                :alt="run.imageAlt || 'Hình ảnh tài liệu'"
                class="my-2 inline-block h-auto max-w-full"
                :style="{
                  ...(run.imageWidthPx ? { width: `${run.imageWidthPx}px` } : {}),
                }"
              />
              <span
                v-else
                :class="runClass(run)"
                :style="runStyle(run)"
              >{{ run.text }}</span>
            </template>
          </p>
        </template>

        <div
          v-else-if="block.type === 'table'"
          class="my-4 overflow-x-auto"
        >
          <table class="w-full border-collapse border border-surface-3 text-sm">
            <tbody>
              <tr v-for="(row, rowIdx) in block.rows" :key="rowIdx">
                <td
                  v-for="(cell, cellIdx) in row.cells"
                  :key="cellIdx"
                  :colspan="cell.colSpan"
                  class="border border-surface-3 px-3 py-2 align-top"
                  :style="
                    cell.backgroundColor
                      ? { backgroundColor: cell.backgroundColor }
                      : undefined
                  "
                >
                  <template
                    v-for="(cp, cpIdx) in cell.paragraphs"
                    :key="cpIdx"
                  >
                    <div
                      v-if="cp.isEmpty"
                      class="h-3 select-none"
                      aria-hidden="true"
                    />
                    <p
                      v-else
                      :class="paragraphHeadingClass(cp)"
                      :style="paragraphStyle(cp)"
                    >
                      <span
                        v-if="cp.listMarker"
                        class="mr-2 inline-block select-none font-bold"
                      >
                        {{ cp.listMarker }}
                      </span>
                      <template
                        v-for="(run, rIdx) in cp.runs"
                        :key="rIdx"
                      >
                        <br v-if="run.isBreak" />
                        <span
                          v-else-if="run.isTab"
                          class="inline-block w-8"
                          aria-hidden="true"
                        />
                        <img
                          v-else-if="run.imageUrl"
                          :src="run.imageUrl"
                          :alt="run.imageAlt || 'Hình ảnh tài liệu'"
                          class="my-1.5 inline-block h-auto max-w-full"
                        />
                        <span
                          v-else
                          :class="runClass(run)"
                          :style="runStyle(run)"
                        >{{ run.text }}</span>
                      </template>
                    </p>
                  </template>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>

    <!-- 6. Hiển thị Markdown (.md) chuẩn GFM có bảng và tô màu code -->
    <div
      v-if="
        viewerKind === 'markdown' &&
        !loading &&
        !errorMessage &&
        renderedMarkdownHtml
      "
      class="md-render rounded-xl border border-surface-3 bg-surface p-5 sm:p-7"
      v-html="renderedMarkdownHtml"
    />

    <!-- 7. Hiển thị bảng dữ liệu CSV (.csv) -->
    <div
      v-if="
        viewerKind === 'csv' &&
        !loading &&
        !errorMessage &&
        rawTextContent
      "
      class="overflow-hidden rounded-xl border border-surface-3 bg-surface"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-3 bg-ground px-4 py-2.5 text-xs"
      >
        <div class="flex flex-wrap items-center gap-2">
          <Table2 class="h-4 w-4 text-brand" />
          <span class="font-bold text-ink">{{ displayFileName }}</span>
          <span
            class="rounded bg-surface-2 px-2 py-0.5 text-[11px] font-semibold text-muted"
          >
            CSV · {{ parsedCsv.totalRows }} dòng
          </span>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-surface-3 bg-surface px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-2"
            @click="csvRawMode = !csvRawMode"
          >
            {{ csvRawMode ? 'Xem dạng bảng' : 'Xem văn bản gốc' }}
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-surface-3 bg-surface px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-2"
            @click="copyRawContent"
          >
            <Check v-if="copied" class="h-3.5 w-3.5 text-teal" />
            <Copy v-else class="h-3.5 w-3.5" />
            <span>{{ copied ? 'Đã sao chép' : 'Sao chép' }}</span>
          </button>
        </div>
      </div>

      <div
        v-if="!csvRawMode && csvHeaderRow.length > 0"
        class="max-h-[70vh] overflow-auto"
      >
        <table class="w-full border-collapse text-left text-xs sm:text-sm">
          <thead class="sticky top-0 bg-surface-2 text-ink">
            <tr>
              <th
                class="w-10 border-b border-r border-surface-3 px-3 py-2 text-center font-semibold text-muted"
              >
                #
              </th>
              <th
                v-for="(col, colIdx) in csvHeaderRow"
                :key="colIdx"
                class="border-b border-r border-surface-3 px-3 py-2 font-bold last:border-r-0"
              >
                {{ col }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(row, rowIdx) in csvBodyRows"
              :key="rowIdx"
              class="odd:bg-surface even:bg-ground/60"
            >
              <td
                class="border-b border-r border-surface-3 px-3 py-2 text-center font-mono text-[11px] text-muted"
              >
                {{ rowIdx + 1 }}
              </td>
              <td
                v-for="(_, colIdx) in csvHeaderRow"
                :key="colIdx"
                class="border-b border-r border-surface-3 px-3 py-2 text-ink last:border-r-0"
              >
                {{ row[colIdx] ?? '' }}
              </td>
            </tr>
          </tbody>
        </table>
        <p
          v-if="parsedCsv.truncated"
          class="border-t border-surface-3 bg-ground px-4 py-2 text-xs text-muted"
        >
          Đang hiển thị 200 / {{ parsedCsv.totalRows }} dòng đầu tiên. Tải tệp ở
          bên dưới để xem toàn bộ dữ liệu.
        </p>
      </div>

      <pre
        v-else
        class="max-h-[70vh] overflow-auto p-4 font-mono text-xs leading-6 text-ink"
      >{{ rawTextContent }}</pre>
    </div>

    <!-- 8. Hiển thị tệp mã nguồn có tô màu cú pháp & đánh số dòng -->
    <div
      v-if="
        viewerKind === 'code' &&
        !loading &&
        !errorMessage &&
        rawTextContent
      "
      class="overflow-hidden rounded-xl border border-surface-3 bg-[#f8fafc]"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-3 bg-surface px-4 py-2.5 text-xs"
      >
        <div class="flex flex-wrap items-center gap-2 min-w-0">
          <Code2 class="h-4 w-4 shrink-0 text-brand" />
          <span class="truncate font-bold text-ink">{{ displayFileName }}</span>
          <span
            v-if="codeLanguageInfo"
            class="rounded-md bg-brand/10 px-2 py-0.5 text-[11px] font-bold text-brand"
          >
            {{ codeLanguageInfo.label }}
          </span>
          <span class="text-[11px] text-muted">
            {{ codeLineCount }} dòng
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors"
            :class="
              wrapCodeLines
                ? 'border-brand/40 bg-brand/10 text-brand'
                : 'border-surface-3 bg-surface text-ink hover:bg-surface-2'
            "
            @click="wrapCodeLines = !wrapCodeLines"
          >
            <WrapText class="h-3.5 w-3.5" />
            <span>Ngắt dòng</span>
          </button>
          <button
            type="button"
            class="inline-flex items-center gap-1.5 rounded-lg border border-surface-3 bg-surface px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-2"
            @click="copyRawContent"
          >
            <Check v-if="copied" class="h-3.5 w-3.5 text-teal" />
            <Copy v-else class="h-3.5 w-3.5" />
            <span>{{ copied ? 'Đã sao chép' : 'Sao chép' }}</span>
          </button>
        </div>
      </div>

      <div class="code-viewer-body max-h-[72vh] overflow-auto">
        <div class="flex min-w-full items-stretch">
          <div
            v-if="!wrapCodeLines"
            aria-hidden="true"
            class="code-line-numbers select-none border-r border-surface-3 bg-surface-2/60 px-3 py-4 text-right font-mono text-xs leading-6 text-muted"
          >
            <div v-for="n in codeLineCount" :key="n">{{ n }}</div>
          </div>
          <pre
            class="code-pre m-0 flex-1 px-4 py-4 font-mono text-xs leading-6 sm:text-[13px]"
            :class="wrapCodeLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'"
          ><code class="hljs !bg-transparent !p-0" v-html="highlightedCodeHtml" /></pre>
        </div>
      </div>
    </div>

    <!-- 9. Hiển thị tệp văn bản thuần (.txt) -->
    <div
      v-if="
        viewerKind === 'text' &&
        !loading &&
        !errorMessage &&
        rawTextContent
      "
      class="overflow-hidden rounded-xl border border-surface-3 bg-surface"
    >
      <div
        class="flex flex-wrap items-center justify-between gap-2 border-b border-surface-3 bg-ground px-4 py-2.5 text-xs"
      >
        <div class="flex items-center gap-2 min-w-0">
          <FileText class="h-4 w-4 shrink-0 text-brand-soft" />
          <span class="truncate font-bold text-ink">{{ displayFileName }}</span>
        </div>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-lg border border-surface-3 bg-surface px-2.5 py-1 text-xs font-semibold text-ink transition-colors hover:bg-surface-2"
          @click="copyRawContent"
        >
          <Check v-if="copied" class="h-3.5 w-3.5 text-teal" />
          <Copy v-else class="h-3.5 w-3.5" />
          <span>{{ copied ? 'Đã sao chép' : 'Sao chép' }}</span>
        </button>
      </div>
      <div
        class="max-h-[72vh] overflow-auto whitespace-pre-wrap p-5 text-sm leading-7 text-ink sm:text-base"
      >{{ rawTextContent }}</div>
    </div>
  </div>
</template>

<style scoped>
/* Khung hiển thị docx-preview gọn gàng, căn giữa trang và không phá vỡ bố cục chung */
.docx-preview-host :deep(.nextcode-docx-wrapper) {
  background: transparent;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.docx-preview-host :deep(section.nextcode-docx) {
  background: #ffffff;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.08);
  border: 1px solid #e2e8f0;
  margin-bottom: 0 !important;
  box-sizing: border-box;
  max-width: none;
}

.docx-preview-host :deep(table) {
  border-collapse: collapse;
}

.docx-preview-host :deep(img) {
  max-width: 100%;
  height: auto;
}

/* Trình bày Markdown chuẩn GFM */
.md-render {
  color: var(--color-ink, #0f172a);
  font-size: 0.95rem;
  line-height: 1.75;
  overflow-wrap: anywhere;
}

.md-render :deep(h1) {
  font-size: 1.6rem;
  font-weight: 800;
  line-height: 1.3;
  margin: 0 0 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.md-render :deep(h2) {
  font-size: 1.3rem;
  font-weight: 700;
  line-height: 1.35;
  margin: 1.5rem 0 0.75rem;
  padding-bottom: 0.35rem;
  border-bottom: 1px solid #f1f5f9;
}

.md-render :deep(h3) {
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.4;
  margin: 1.25rem 0 0.5rem;
}

.md-render :deep(h4) {
  font-size: 1rem;
  font-weight: 700;
  margin: 1rem 0 0.4rem;
}

.md-render :deep(p) {
  margin: 0.7rem 0;
}

.md-render :deep(ul),
.md-render :deep(ol) {
  margin: 0.75rem 0;
  padding-left: 1.5rem;
}

.md-render :deep(ul) {
  list-style-type: disc;
}

.md-render :deep(ol) {
  list-style-type: decimal;
}

.md-render :deep(li) {
  margin: 0.3rem 0;
}

.md-render :deep(blockquote) {
  margin: 1rem 0;
  padding: 0.65rem 1rem;
  border-left: 3px solid #2563eb;
  background: #f8fafc;
  color: #475569;
  border-radius: 0 0.5rem 0.5rem 0;
}

.md-render :deep(hr) {
  margin: 1.25rem 0;
  border: 0;
  border-top: 1px solid #e2e8f0;
}

.md-render :deep(a) {
  color: #2563eb;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.md-render :deep(code:not(.hljs)) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.85em;
  background: #f1f5f9;
  color: #0f172a;
  padding: 0.15rem 0.38rem;
  border-radius: 0.3rem;
}

.md-render :deep(.md-code-block) {
  margin: 1rem 0;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
  background: #f8fafc;
}

.md-render :deep(.md-code-header) {
  border-bottom: 1px solid #e2e8f0;
  background: #f1f5f9;
  padding: 0.3rem 0.85rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #475569;
}

.md-render :deep(.md-code-block pre) {
  margin: 0;
  padding: 0.9rem 1rem;
  overflow-x: auto;
  font-size: 0.84rem;
  line-height: 1.6;
}

.md-render :deep(.md-code-block code.hljs) {
  background: transparent;
  padding: 0;
}

.md-render :deep(.md-table-wrap) {
  margin: 1rem 0;
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  border-radius: 0.65rem;
}

.md-render :deep(.md-table-wrap table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.md-render :deep(.md-table-wrap th) {
  background: #f8fafc;
  font-weight: 700;
  text-align: left;
  padding: 0.65rem 0.85rem;
  border-bottom: 1px solid #e2e8f0;
  border-right: 1px solid #e2e8f0;
}

.md-render :deep(.md-table-wrap td) {
  padding: 0.6rem 0.85rem;
  border-bottom: 1px solid #e2e8f0;
  border-right: 1px solid #e2e8f0;
  vertical-align: top;
}

.md-render :deep(.md-table-wrap th:last-child),
.md-render :deep(.md-table-wrap td:last-child) {
  border-right: 0;
}

.md-render :deep(.md-table-wrap tr:last-child td) {
  border-bottom: 0;
}

.md-render :deep(.md-table-wrap tbody tr:nth-child(even)) {
  background: #f8fafc;
}

.md-render :deep(img) {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 0.75rem 0;
}

.code-line-numbers > div {
  min-width: 1.75rem;
}
</style>
