import { describe, it, expect, vi, afterEach } from 'vitest';
import { streamChat } from '../../../client/src/services/chat.api.js';
afterEach(() => vi.unstubAllGlobals());
describe('SSE consumer', () => {
  it('parses byte-fragmented UTF8 and multiple events', async () => {
    const bytes = new TextEncoder().encode(
      'event: answer.delta\ndata: {"text":"Tiếp tục học"}\n\nevent: run.completed\ndata: {}\n\n',
    );
    const body = new ReadableStream({
      start(c) {
        for (const byte of bytes) c.enqueue(new Uint8Array([byte]));
        c.close();
      },
    });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body)));
    const receive = vi.fn();
    await streamChat(
      'test',
      'test-token',
      new AbortController().signal,
      receive,
    );
    expect(receive).toHaveBeenCalledWith('answer.delta', {
      text: 'Tiếp tục học',
    });
    expect(receive).toHaveBeenCalledWith('run.completed', {});
  });
  it('does not mark a disconnected stream as success', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValue(
          new Response('event: answer.delta\ndata: {"text":"part"}\n\n'),
        ),
    );
    await expect(
      streamChat('test', 'token', new AbortController().signal, vi.fn()),
    ).rejects.toThrow('Kết nối bị ngắt');
  });
});
