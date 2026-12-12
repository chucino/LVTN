export type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface ChatWindowRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ChatWindowSavedState {
  width: number;
  height: number;
  anchorSide: 'left' | 'right';
  anchorVertical: 'top' | 'bottom';
  edgeOffsetX: number;
  edgeOffsetY: number;
}

export interface ViewportSize {
  width: number;
  height: number;
}

export interface LauncherAnchor {
  side: 'left' | 'right';
  top: number;
  height: number;
  margin: number;
}

export interface ResizeBounds {
  minWidth?: number;
  minHeight?: number;
  margin?: number;
}

export const CHAT_WINDOW_STORAGE_KEY = 'nextcode-ai-window-rect-v2';
export const LEGACY_CHAT_WINDOW_STORAGE_KEY = 'nextcode-ai-window-rect-v1';
export const CHAT_DESKTOP_MIN_VIEWPORT = 641;
export const DEFAULT_CHAT_WIDTH = 384;
export const DEFAULT_CHAT_HEIGHT = 576;
export const MIN_CHAT_WIDTH = 320;
export const MIN_CHAT_HEIGHT = 380;
export const VIEWPORT_MARGIN = 12;

export const RESIZE_DIRECTIONS: readonly ResizeDirection[] = [
  'n',
  's',
  'e',
  'w',
  'nw',
  'ne',
  'sw',
  'se',
] as const;

export const RESIZE_CURSOR_MAP: Record<ResizeDirection, string> = {
  n: 'ns-resize',
  s: 'ns-resize',
  e: 'ew-resize',
  w: 'ew-resize',
  nw: 'nwse-resize',
  se: 'nwse-resize',
  ne: 'nesw-resize',
  sw: 'nesw-resize',
};

function clamp(value: number, min: number, max: number): number {
  if (max < min) return min;
  return Math.min(Math.max(value, min), max);
}

function resolveBounds(bounds?: ResizeBounds) {
  return {
    minWidth: bounds?.minWidth ?? MIN_CHAT_WIDTH,
    minHeight: bounds?.minHeight ?? MIN_CHAT_HEIGHT,
    margin: bounds?.margin ?? VIEWPORT_MARGIN,
  };
}

export function getVerticalAnchor(
  anchor: LauncherAnchor,
  viewport: ViewportSize,
): 'top' | 'bottom' {
  return anchor.top > viewport.height * 0.45 ? 'bottom' : 'top';
}

export function clampRectToViewport(
  rect: ChatWindowRect,
  viewport: ViewportSize,
  bounds?: ResizeBounds,
): ChatWindowRect {
  const { minWidth, minHeight, margin } = resolveBounds(bounds);
  const maxWidth = Math.max(240, viewport.width - margin * 2);
  const maxHeight = Math.max(240, viewport.height - margin * 2);
  const effectiveMinWidth = Math.min(minWidth, maxWidth);
  const effectiveMinHeight = Math.min(minHeight, maxHeight);

  const width = Math.round(clamp(rect.width, effectiveMinWidth, maxWidth));
  const height = Math.round(clamp(rect.height, effectiveMinHeight, maxHeight));
  const maxLeft = Math.max(margin, viewport.width - margin - width);
  const maxTop = Math.max(margin, viewport.height - margin - height);
  const left = Math.round(clamp(rect.left, margin, maxLeft));
  const top = Math.round(clamp(rect.top, margin, maxTop));

  return { left, top, width, height };
}

export function computeAnchoredChatRect(
  anchor: LauncherAnchor,
  viewport: ViewportSize,
  preferredSize?: { width?: number; height?: number },
  bounds?: ResizeBounds,
): ChatWindowRect {
  const { minWidth, minHeight, margin } = resolveBounds(bounds);
  const maxWidth = Math.max(240, viewport.width - margin * 2);
  const maxHeight = Math.max(240, viewport.height - margin * 2);
  const effectiveMinWidth = Math.min(minWidth, maxWidth);
  const effectiveMinHeight = Math.min(minHeight, maxHeight);

  const width = Math.round(
    clamp(
      preferredSize?.width ?? DEFAULT_CHAT_WIDTH,
      effectiveMinWidth,
      maxWidth,
    ),
  );

  const openAbove = getVerticalAnchor(anchor, viewport) === 'bottom';
  let top: number;
  let height: number;

  if (openAbove) {
    const bottomEdge = Math.min(viewport.height - margin, anchor.top - 12);
    const availableHeight = bottomEdge - margin;
    const targetHeight = preferredSize?.height ?? DEFAULT_CHAT_HEIGHT;
    height = Math.round(
      clamp(
        targetHeight,
        effectiveMinHeight,
        Math.max(effectiveMinHeight, Math.min(maxHeight, availableHeight)),
      ),
    );
    top = bottomEdge - height;
  } else {
    top = anchor.top + anchor.height + 12;
    const availableHeight = viewport.height - margin - top;
    const targetHeight = preferredSize?.height ?? DEFAULT_CHAT_HEIGHT;
    height = Math.round(
      clamp(
        targetHeight,
        effectiveMinHeight,
        Math.max(effectiveMinHeight, Math.min(maxHeight, availableHeight)),
      ),
    );
  }

  const left =
    anchor.side === 'left'
      ? anchor.margin
      : viewport.width - anchor.margin - width;

  return clampRectToViewport({ left, top, width, height }, viewport, bounds);
}

export function computeDefaultChatRect(
  anchor: LauncherAnchor,
  viewport: ViewportSize,
  bounds?: ResizeBounds,
): ChatWindowRect {
  return computeAnchoredChatRect(anchor, viewport, undefined, bounds);
}

/**
 * Chuyển tọa độ hiện tại sang trạng thái neo theo mép gần launcher
 * để khi zoom / thay đổi kích thước trình duyệt, cửa sổ luôn giữ vị trí tương đối ổn định.
 */
export function rectToSavedState(
  rect: ChatWindowRect,
  viewport: ViewportSize,
  anchor: LauncherAnchor,
): ChatWindowSavedState {
  const anchorSide = anchor.side;
  const anchorVertical = getVerticalAnchor(anchor, viewport);
  const edgeOffsetX =
    anchorSide === 'right'
      ? Math.max(VIEWPORT_MARGIN, Math.round(viewport.width - (rect.left + rect.width)))
      : Math.max(VIEWPORT_MARGIN, Math.round(rect.left));
  const edgeOffsetY =
    anchorVertical === 'bottom'
      ? Math.max(VIEWPORT_MARGIN, Math.round(viewport.height - (rect.top + rect.height)))
      : Math.max(VIEWPORT_MARGIN, Math.round(rect.top));

  return {
    width: Math.round(rect.width),
    height: Math.round(rect.height),
    anchorSide,
    anchorVertical,
    edgeOffsetX,
    edgeOffsetY,
  };
}

/**
 * Khôi phục hình chữ nhật cửa sổ từ trạng thái đã lưu theo viewport và vị trí launcher hiện tại.
 * - Nếu launcher đổi bên hoặc đổi nửa trên/dưới: giữ nguyên kích thước đã chọn và neo lại cạnh launcher.
 * - Nếu launcher cùng vùng neo: dựng lại theo khoảng cách mép neo, tự kẹp vào viewport hiện tại.
 */
export function resolveRectFromSavedState(
  saved: ChatWindowSavedState,
  viewport: ViewportSize,
  anchor: LauncherAnchor,
  bounds?: ResizeBounds,
): ChatWindowRect {
  const currentVertical = getVerticalAnchor(anchor, viewport);
  if (
    saved.anchorSide !== anchor.side ||
    saved.anchorVertical !== currentVertical
  ) {
    return computeAnchoredChatRect(
      anchor,
      viewport,
      { width: saved.width, height: saved.height },
      bounds,
    );
  }

  const clampedSize = clampRectToViewport(
    { left: VIEWPORT_MARGIN, top: VIEWPORT_MARGIN, width: saved.width, height: saved.height },
    viewport,
    bounds,
  );

  const left =
    saved.anchorSide === 'right'
      ? viewport.width - saved.edgeOffsetX - clampedSize.width
      : saved.edgeOffsetX;

  const top =
    saved.anchorVertical === 'bottom'
      ? viewport.height - saved.edgeOffsetY - clampedSize.height
      : saved.edgeOffsetY;

  return clampRectToViewport(
    {
      left,
      top,
      width: clampedSize.width,
      height: clampedSize.height,
    },
    viewport,
    bounds,
  );
}

/**
 * Tính toán hình chữ nhật mới khi kéo 1 trong 8 hướng (4 cạnh + 4 góc).
 * Cạnh hoặc góc đối diện luôn được neo cố định tuyệt đối.
 */
export function computeResizedRect(
  startRect: ChatWindowRect,
  direction: ResizeDirection,
  deltaX: number,
  deltaY: number,
  viewport: ViewportSize,
  bounds?: ResizeBounds,
): ChatWindowRect {
  const { minWidth, minHeight, margin } = resolveBounds(bounds);
  const maxViewportWidth = Math.max(240, viewport.width - margin * 2);
  const maxViewportHeight = Math.max(240, viewport.height - margin * 2);
  const effectiveMinWidth = Math.min(minWidth, maxViewportWidth);
  const effectiveMinHeight = Math.min(minHeight, maxViewportHeight);

  const anchorRight = startRect.left + startRect.width;
  const anchorBottom = startRect.top + startRect.height;

  let left = startRect.left;
  let top = startRect.top;
  let width = startRect.width;
  let height = startRect.height;

  if (direction.includes('e')) {
    const maxAllowedWidth = Math.max(
      effectiveMinWidth,
      viewport.width - margin - startRect.left,
    );
    width = Math.round(
      clamp(startRect.width + deltaX, effectiveMinWidth, maxAllowedWidth),
    );
    left = startRect.left;
  } else if (direction.includes('w')) {
    const maxAllowedWidth = Math.max(effectiveMinWidth, anchorRight - margin);
    width = Math.round(
      clamp(startRect.width - deltaX, effectiveMinWidth, maxAllowedWidth),
    );
    left = Math.round(anchorRight - width);
  }

  if (direction.includes('s')) {
    const maxAllowedHeight = Math.max(
      effectiveMinHeight,
      viewport.height - margin - startRect.top,
    );
    height = Math.round(
      clamp(startRect.height + deltaY, effectiveMinHeight, maxAllowedHeight),
    );
    top = startRect.top;
  } else if (direction.includes('n')) {
    const maxAllowedHeight = Math.max(
      effectiveMinHeight,
      anchorBottom - margin,
    );
    height = Math.round(
      clamp(startRect.height - deltaY, effectiveMinHeight, maxAllowedHeight),
    );
    top = Math.round(anchorBottom - height);
  }

  return { left, top, width, height };
}

export function loadChatWindowState(
  storage: Pick<Storage, 'getItem' | 'removeItem'> | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
): ChatWindowSavedState | null {
  if (!storage) return null;
  try {
    // Xóa khóa cũ v1 (lưu left/top tuyệt đối dễ gây lệch khi zoom/đổi độ phân giải)
    storage.removeItem?.(LEGACY_CHAT_WINDOW_STORAGE_KEY);
    const raw = storage.getItem(CHAT_WINDOW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ChatWindowSavedState>;
    if (
      typeof parsed.width === 'number' &&
      Number.isFinite(parsed.width) &&
      parsed.width >= 200 &&
      parsed.width <= 3840 &&
      typeof parsed.height === 'number' &&
      Number.isFinite(parsed.height) &&
      parsed.height >= 200 &&
      parsed.height <= 2160 &&
      (parsed.anchorSide === 'left' || parsed.anchorSide === 'right') &&
      (parsed.anchorVertical === 'top' || parsed.anchorVertical === 'bottom') &&
      typeof parsed.edgeOffsetX === 'number' &&
      Number.isFinite(parsed.edgeOffsetX) &&
      parsed.edgeOffsetX >= 0 &&
      parsed.edgeOffsetX <= 3840 &&
      typeof parsed.edgeOffsetY === 'number' &&
      Number.isFinite(parsed.edgeOffsetY) &&
      parsed.edgeOffsetY >= 0 &&
      parsed.edgeOffsetY <= 2160
    ) {
      return {
        width: Math.round(parsed.width),
        height: Math.round(parsed.height),
        anchorSide: parsed.anchorSide,
        anchorVertical: parsed.anchorVertical,
        edgeOffsetX: Math.round(parsed.edgeOffsetX),
        edgeOffsetY: Math.round(parsed.edgeOffsetY),
      };
    }
  } catch {
    // Bỏ qua lỗi đọc hoặc JSON hỏng trong localStorage
  }
  return null;
}

export function saveChatWindowState(
  state: ChatWindowSavedState,
  storage: Pick<Storage, 'setItem'> | undefined =
    typeof localStorage !== 'undefined' ? localStorage : undefined,
): void {
  if (!storage) return;
  try {
    storage.setItem(
      CHAT_WINDOW_STORAGE_KEY,
      JSON.stringify({
        width: Math.round(state.width),
        height: Math.round(state.height),
        anchorSide: state.anchorSide,
        anchorVertical: state.anchorVertical,
        edgeOffsetX: Math.max(VIEWPORT_MARGIN, Math.round(state.edgeOffsetX)),
        edgeOffsetY: Math.max(VIEWPORT_MARGIN, Math.round(state.edgeOffsetY)),
      }),
    );
  } catch {
    // Bỏ qua lỗi quota hoặc chế độ riêng tư
  }
}
