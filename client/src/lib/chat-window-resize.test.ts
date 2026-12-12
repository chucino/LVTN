import { describe, expect, it } from 'vitest';
import {
  CHAT_WINDOW_STORAGE_KEY,
  LEGACY_CHAT_WINDOW_STORAGE_KEY,
  MIN_CHAT_HEIGHT,
  MIN_CHAT_WIDTH,
  VIEWPORT_MARGIN,
  clampRectToViewport,
  computeDefaultChatRect,
  computeResizedRect,
  loadChatWindowState,
  rectToSavedState,
  resolveRectFromSavedState,
  saveChatWindowState,
  type ChatWindowRect,
  type LauncherAnchor,
  type ViewportSize,
} from './chat-window-resize';

const VIEWPORT: ViewportSize = { width: 1440, height: 900 };
const RIGHT_BOTTOM_ANCHOR: LauncherAnchor = {
  side: 'right',
  top: 826,
  height: 50,
  margin: 24,
};
const LEFT_TOP_ANCHOR: LauncherAnchor = {
  side: 'left',
  top: 24,
  height: 50,
  margin: 24,
};
const START_RECT: ChatWindowRect = {
  left: 600,
  top: 200,
  width: 400,
  height: 500,
};

describe('chat-window-resize', () => {
  describe('computeResizedRect - 8 hướng và neo cạnh đối diện', () => {
    it('hướng đông (e): đổi chiều rộng, giữ nguyên cạnh trái và trục dọc', () => {
      const next = computeResizedRect(START_RECT, 'e', 120, 50, VIEWPORT);
      expect(next).toEqual({ left: 600, top: 200, width: 520, height: 500 });
    });

    it('hướng tây (w): đổi chiều rộng và left, giữ nguyên cạnh phải', () => {
      const next = computeResizedRect(START_RECT, 'w', -100, 40, VIEWPORT);
      expect(next.left + next.width).toBe(START_RECT.left + START_RECT.width);
      expect(next).toEqual({ left: 500, top: 200, width: 500, height: 500 });
    });

    it('hướng nam (s): đổi chiều cao, giữ nguyên cạnh trên và trục ngang', () => {
      const next = computeResizedRect(START_RECT, 's', 80, 90, VIEWPORT);
      expect(next).toEqual({ left: 600, top: 200, width: 400, height: 590 });
    });

    it('hướng bắc (n): đổi chiều cao và top, giữ nguyên cạnh dưới', () => {
      const next = computeResizedRect(START_RECT, 'n', 80, -80, VIEWPORT);
      expect(next.top + next.height).toBe(START_RECT.top + START_RECT.height);
      expect(next).toEqual({ left: 600, top: 120, width: 400, height: 580 });
    });

    it('góc tây-bắc (nw): đổi đồng thời cả 2 chiều, giữ nguyên góc đông-nam', () => {
      const next = computeResizedRect(START_RECT, 'nw', -120, -90, VIEWPORT);
      expect(next.left + next.width).toBe(START_RECT.left + START_RECT.width);
      expect(next.top + next.height).toBe(START_RECT.top + START_RECT.height);
      expect(next).toEqual({ left: 480, top: 110, width: 520, height: 590 });
    });

    it('góc đông-bắc (ne): đổi đồng thời cả 2 chiều, giữ nguyên góc tây-nam', () => {
      const next = computeResizedRect(START_RECT, 'ne', 150, -70, VIEWPORT);
      expect(next.left).toBe(START_RECT.left);
      expect(next.top + next.height).toBe(START_RECT.top + START_RECT.height);
      expect(next).toEqual({ left: 600, top: 130, width: 550, height: 570 });
    });

    it('góc tây-nam (sw): đổi đồng thời cả 2 chiều, giữ nguyên góc đông-bắc', () => {
      const next = computeResizedRect(START_RECT, 'sw', -90, 110, VIEWPORT);
      expect(next.left + next.width).toBe(START_RECT.left + START_RECT.width);
      expect(next.top).toBe(START_RECT.top);
      expect(next).toEqual({ left: 510, top: 200, width: 490, height: 610 });
    });

    it('góc đông-nam (se): đổi đồng thời cả 2 chiều, giữ nguyên góc tây-bắc', () => {
      const next = computeResizedRect(START_RECT, 'se', 140, 120, VIEWPORT);
      expect(next.left).toBe(START_RECT.left);
      expect(next.top).toBe(START_RECT.top);
      expect(next).toEqual({ left: 600, top: 200, width: 540, height: 620 });
    });
  });

  describe('giới hạn kích thước tối thiểu và biên viewport', () => {
    it('không co nhỏ hơn minWidth/minHeight và vẫn neo đúng cạnh đối diện', () => {
      const fromWest = computeResizedRect(START_RECT, 'w', 500, 0, VIEWPORT);
      expect(fromWest.width).toBe(MIN_CHAT_WIDTH);
      expect(fromWest.left + fromWest.width).toBe(
        START_RECT.left + START_RECT.width,
      );

      const fromNorth = computeResizedRect(START_RECT, 'n', 0, 500, VIEWPORT);
      expect(fromNorth.height).toBe(MIN_CHAT_HEIGHT);
      expect(fromNorth.top + fromNorth.height).toBe(
        START_RECT.top + START_RECT.height,
      );
    });

    it('không kéo tràn ra ngoài biên trên/trái/phải/dưới của viewport', () => {
      const leftOut = computeResizedRect(START_RECT, 'w', -2000, 0, VIEWPORT);
      expect(leftOut.left).toBe(VIEWPORT_MARGIN);
      expect(leftOut.left + leftOut.width).toBe(
        START_RECT.left + START_RECT.width,
      );

      const rightOut = computeResizedRect(START_RECT, 'e', 2000, 0, VIEWPORT);
      expect(rightOut.left + rightOut.width).toBe(
        VIEWPORT.width - VIEWPORT_MARGIN,
      );

      const topOut = computeResizedRect(START_RECT, 'n', 0, -2000, VIEWPORT);
      expect(topOut.top).toBe(VIEWPORT_MARGIN);
      expect(topOut.top + topOut.height).toBe(
        START_RECT.top + START_RECT.height,
      );

      const bottomOut = computeResizedRect(START_RECT, 's', 0, 2000, VIEWPORT);
      expect(bottomOut.top + bottomOut.height).toBe(
        VIEWPORT.height - VIEWPORT_MARGIN,
      );
    });
  });

  describe('đồng bộ với launcher, zoom và thay đổi độ phân giải', () => {
    it('giữ nguyên khoảng cách tới mép phải/dưới khi mở rộng màn hình hoặc zoom out', () => {
      const baseRect = computeDefaultChatRect(RIGHT_BOTTOM_ANCHOR, {
        width: 1280,
        height: 800,
      });
      const saved = rectToSavedState(
        { ...baseRect, width: 520, left: baseRect.left - 136 },
        { width: 1280, height: 800 },
        { ...RIGHT_BOTTOM_ANCHOR, top: 726 },
      );

      // Zoom out hoặc mở rộng lên 1920x1080
      const resolved = resolveRectFromSavedState(
        saved,
        { width: 1920, height: 1080 },
        { ...RIGHT_BOTTOM_ANCHOR, top: 1006 },
      );

      expect(resolved.width).toBe(520);
      expect(1920 - (resolved.left + resolved.width)).toBe(24);
      expect(1080 - (resolved.top + resolved.height)).toBe(saved.edgeOffsetY);
    });

    it('tự neo sang bên trái và giữ nguyên kích thước khi người dùng kéo launcher sang trái', () => {
      const saved = rectToSavedState(
        { left: 896, top: 238, width: 520, height: 576 },
        VIEWPORT,
        RIGHT_BOTTOM_ANCHOR,
      );
      const resolved = resolveRectFromSavedState(
        saved,
        VIEWPORT,
        LEFT_TOP_ANCHOR,
      );

      expect(resolved.width).toBe(520);
      expect(resolved.height).toBe(576);
      expect(resolved.left).toBe(24);
      expect(resolved.top).toBe(24 + 50 + 12);
    });

    it('co gọn và kéo lại vào trong khung nhìn khi trình duyệt thu nhỏ', () => {
      const large: ChatWindowRect = {
        left: 900,
        top: 500,
        width: 820,
        height: 760,
      };
      const clamped = clampRectToViewport(large, { width: 800, height: 600 });
      expect(clamped.left).toBeGreaterThanOrEqual(VIEWPORT_MARGIN);
      expect(clamped.top).toBeGreaterThanOrEqual(VIEWPORT_MARGIN);
      expect(clamped.left + clamped.width).toBeLessThanOrEqual(
        800 - VIEWPORT_MARGIN,
      );
      expect(clamped.top + clamped.height).toBeLessThanOrEqual(
        600 - VIEWPORT_MARGIN,
      );
    });
  });

  describe('lưu và khôi phục localStorage', () => {
    it('lưu v2, xóa khóa v1 cũ và khôi phục chính xác', () => {
      const store = new Map<string, string>([
        [LEGACY_CHAT_WINDOW_STORAGE_KEY, '{"left":100,"top":100,"width":350,"height":400}'],
      ]);
      const mockStorage = {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
        removeItem: (k: string) => {
          store.delete(k);
        },
      };

      const saved = {
        width: 560.4,
        height: 640.6,
        anchorSide: 'right' as const,
        anchorVertical: 'bottom' as const,
        edgeOffsetX: 24.2,
        edgeOffsetY: 86.1,
      };
      saveChatWindowState(saved, mockStorage);
      expect(store.has(CHAT_WINDOW_STORAGE_KEY)).toBe(true);

      const loaded = loadChatWindowState(mockStorage);
      expect(store.has(LEGACY_CHAT_WINDOW_STORAGE_KEY)).toBe(false);
      expect(loaded).toEqual({
        width: 560,
        height: 641,
        anchorSide: 'right',
        anchorVertical: 'bottom',
        edgeOffsetX: 24,
        edgeOffsetY: 86,
      });
    });

    it('trả về null an toàn khi dữ liệu localStorage bị hỏng hoặc ngoài ngưỡng hợp lệ', () => {
      expect(
        loadChatWindowState({
          getItem: () => '{invalid-json',
          removeItem: () => {},
        }),
      ).toBeNull();

      expect(
        loadChatWindowState({
          getItem: () =>
            JSON.stringify({
              width: 50,
              height: 400,
              anchorSide: 'right',
              anchorVertical: 'bottom',
              edgeOffsetX: 24,
              edgeOffsetY: 86,
            }),
          removeItem: () => {},
        }),
      ).toBeNull();
    });
  });
});
