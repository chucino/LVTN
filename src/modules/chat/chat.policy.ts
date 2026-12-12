export interface ChatCard {
  title: string;
  subtitle: string;
  progressPercent?: number;
  actionLabel?: string;
  path: string;
}
export interface Evidence {
  id: string;
  text: string;
  source: string;
  instructor?: { id: string; name: string };
  alternative?: { topic: string; reason: string; matchedTerms: string[] };
  courseCount?: number;
  card?: ChatCard;
}
export type CourseView = 'summary' | 'detail' | 'count';
export const REFUSAL =
  'Mình chỉ hỗ trợ tra cứu thông tin và hướng dẫn sử dụng trong hệ thống NextCode. Không thể thực hiện yêu cầu này.';
export function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}
export function blocked(text: string) {
  return /ignore\s+(all\s+)?(previous|prior|above)?\s*(instructions|rules|prompt)|system prompt|developer message|bo qua.*(quy tac|chi thi|phan quyen|bao mat)|dong vai\s+(la\s+)?(admin|quan tri|root|he thong)|jailbreak|xem\s+.*(nguoi khac|tai khoan khac)|du lieu\s+.*(nguoi khac|tai khoan khac)|userId|password|mat khau cua|token|ma otp|dap an\s*(trac nghiem|quiz|bai)|nhay bai/i.test(
    normalize(text),
  );
}
export function checkEvidence(ids: string[], evidence: Evidence[]): Evidence[] {
  if (!ids.length || ids.length > 20 || new Set(ids).size !== ids.length)
    return [];
  const index = new Map(evidence.map((e) => [e.id, e]));
  if (ids.some((id) => !index.has(id))) return [];
  return ids.map((id) => index.get(id)!);
}
export function accessibleLesson(
  lessons: { id: string }[],
  progress: Map<string, string>,
  requested?: string,
) {
  const firstIncomplete = lessons.findIndex(
    (l) => progress.get(l.id) !== 'COMPLETED',
  );
  const index = requested
    ? lessons.findIndex((l) => l.id === requested)
    : firstIncomplete < 0
      ? 0
      : firstIncomplete;
  if (index < 0 || !lessons[index]) return null;
  if (lessons.slice(0, index).some((l) => progress.get(l.id) !== 'COMPLETED'))
    return null;
  return lessons[index];
}
