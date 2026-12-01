export interface AnswerContent {
  intro: string;
  items: { id: string; title: string; detail: string }[];
  closing: string;
}
export interface ChatCard {
  title: string;
  subtitle: string;
  progressPercent?: number;
  actionLabel?: string;
  path: string;
  evidenceId: string;
}
export async function streamChat(
  prompt: string,
  token: string | null,
  signal: AbortSignal,
  receive: (event: string, data: any) => void,
  conversationId?: string,
) {
  const response = await fetch('/api/v1/chat/stream', {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ prompt, conversationId }),
    signal,
  });
  if (!response.ok || !response.body)
    throw new Error(
      response.status === 401
        ? 'Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.'
        : 'Không thể kết nối AI. Vui lòng thử lại.',
    );
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let completed = false;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, '\n');
      let boundary: number;
      while ((boundary = buffer.indexOf('\n\n')) >= 0) {
        const frame = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);
        const event = frame
          .split('\n')
          .find((l) => l.startsWith('event:'))
          ?.slice(6)
          .trim();
        const data = frame
          .split('\n')
          .filter((l) => l.startsWith('data:'))
          .map((l) => l.slice(5).trim())
          .join('\n');
        if (event && data) {
          receive(event, JSON.parse(data));
          if (event === 'run.completed' || event === 'run.failed')
            completed = true;
        }
      }
    }
    if (!completed && !signal.aborted)
      throw new Error('Kết nối bị ngắt. Hãy gửi lại câu hỏi.');
  } finally {
    reader.releaseLock();
  }
}
