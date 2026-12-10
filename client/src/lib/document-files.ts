export const DOCUMENT_EXTENSION_LIST = [
  '.pdf',
  '.docx',
  '.txt',
  '.md',
  '.csv',
  '.xlsx',
  '.pptx',
  '.zip',
  '.html',
  '.htm',
  '.css',
  '.scss',
  '.sass',
  '.less',
  '.js',
  '.mjs',
  '.cjs',
  '.ts',
  '.mts',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.c',
  '.h',
  '.cpp',
  '.cc',
  '.cxx',
  '.hpp',
  '.cs',
  '.java',
  '.kt',
  '.py',
  '.go',
  '.rs',
  '.php',
  '.rb',
  '.swift',
  '.dart',
  '.r',
  '.sql',
  '.json',
  '.xml',
  '.yaml',
  '.yml',
  '.toml',
  '.ini',
  '.sh',
  '.bash',
  '.ps1',
  '.dockerfile',
] as const;

export const ALLOWED_DOCUMENT_EXTENSIONS = new Set<string>(
  DOCUMENT_EXTENSION_LIST,
);

export const DOCUMENT_FILE_ACCEPT = DOCUMENT_EXTENSION_LIST.join(',');

export type DocumentViewerKind =
  | 'pdf'
  | 'docx'
  | 'markdown'
  | 'csv'
  | 'code'
  | 'text'
  | 'attachment';

export interface CodeLanguageInfo {
  hljsLang: string;
  label: string;
}

const CODE_LANGUAGE_MAP: Record<string, CodeLanguageInfo> = {
  '.html': { hljsLang: 'xml', label: 'HTML' },
  '.htm': { hljsLang: 'xml', label: 'HTML' },
  '.css': { hljsLang: 'css', label: 'CSS' },
  '.scss': { hljsLang: 'scss', label: 'SCSS' },
  '.sass': { hljsLang: 'scss', label: 'SASS' },
  '.less': { hljsLang: 'less', label: 'LESS' },
  '.js': { hljsLang: 'javascript', label: 'JavaScript' },
  '.mjs': { hljsLang: 'javascript', label: 'JavaScript' },
  '.cjs': { hljsLang: 'javascript', label: 'JavaScript' },
  '.ts': { hljsLang: 'typescript', label: 'TypeScript' },
  '.mts': { hljsLang: 'typescript', label: 'TypeScript' },
  '.jsx': { hljsLang: 'javascript', label: 'JSX' },
  '.tsx': { hljsLang: 'typescript', label: 'TSX' },
  '.vue': { hljsLang: 'xml', label: 'Vue' },
  '.svelte': { hljsLang: 'xml', label: 'Svelte' },
  '.c': { hljsLang: 'c', label: 'C' },
  '.h': { hljsLang: 'cpp', label: 'C/C++ Header' },
  '.cpp': { hljsLang: 'cpp', label: 'C++' },
  '.cc': { hljsLang: 'cpp', label: 'C++' },
  '.cxx': { hljsLang: 'cpp', label: 'C++' },
  '.hpp': { hljsLang: 'cpp', label: 'C++ Header' },
  '.cs': { hljsLang: 'csharp', label: 'C#' },
  '.java': { hljsLang: 'java', label: 'Java' },
  '.kt': { hljsLang: 'kotlin', label: 'Kotlin' },
  '.py': { hljsLang: 'python', label: 'Python' },
  '.go': { hljsLang: 'go', label: 'Go' },
  '.rs': { hljsLang: 'rust', label: 'Rust' },
  '.php': { hljsLang: 'php', label: 'PHP' },
  '.rb': { hljsLang: 'ruby', label: 'Ruby' },
  '.swift': { hljsLang: 'swift', label: 'Swift' },
  '.dart': { hljsLang: 'dart', label: 'Dart' },
  '.r': { hljsLang: 'r', label: 'R' },
  '.sql': { hljsLang: 'sql', label: 'SQL' },
  '.json': { hljsLang: 'json', label: 'JSON' },
  '.xml': { hljsLang: 'xml', label: 'XML' },
  '.yaml': { hljsLang: 'yaml', label: 'YAML' },
  '.yml': { hljsLang: 'yaml', label: 'YAML' },
  '.toml': { hljsLang: 'ini', label: 'TOML' },
  '.ini': { hljsLang: 'ini', label: 'INI' },
  '.sh': { hljsLang: 'bash', label: 'Shell' },
  '.bash': { hljsLang: 'bash', label: 'Bash' },
  '.ps1': { hljsLang: 'powershell', label: 'PowerShell' },
  '.dockerfile': { hljsLang: 'dockerfile', label: 'Dockerfile' },
};

const ATTACHMENT_ONLY_EXTENSIONS = new Set<string>(['.xlsx', '.pptx', '.zip']);

export function getDocumentExtension(source?: string | null): string {
  const clean = (source ?? '').trim().toLowerCase().split('?')[0] ?? '';
  const dotIdx = clean.lastIndexOf('.');
  return dotIdx >= 0 ? clean.slice(dotIdx) : '';
}

export function getDocumentViewerKind(ext: string): DocumentViewerKind {
  if (ext === '.pdf') return 'pdf';
  if (ext === '.docx') return 'docx';
  if (ext === '.md') return 'markdown';
  if (ext === '.csv') return 'csv';
  if (ext === '.txt') return 'text';
  if (ATTACHMENT_ONLY_EXTENSIONS.has(ext)) return 'attachment';
  if (ext in CODE_LANGUAGE_MAP) return 'code';
  return 'text';
}

export function getCodeLanguageInfo(ext: string): CodeLanguageInfo | null {
  return CODE_LANGUAGE_MAP[ext] ?? null;
}

export function getAttachmentMeta(ext: string): {
  badge: string;
  description: string;
} {
  if (ext === '.xlsx') {
    return {
      badge: 'Bảng tính Excel (.xlsx)',
      description:
        'Tệp bảng tính đính kèm cho bài giảng. Bạn có thể tải tệp ở mục bên dưới để mở bằng Excel hoặc LibreOffice Calc.',
    };
  }
  if (ext === '.pptx') {
    return {
      badge: 'Bài trình chiếu (.pptx)',
      description:
        'Tệp slide bài giảng đính kèm. Bạn có thể tải tệp ở mục bên dưới để xem đầy đủ hiệu ứng trên máy.',
    };
  }
  return {
    badge: 'Tệp nén tài nguyên (.zip)',
    description:
      'Gói mã nguồn hoặc tài liệu thực hành đi kèm bài giảng. Bạn hãy tải tệp ở mục bên dưới và giải nén trên máy.',
  };
}

export function parseCsvRows(raw: string, maxRows = 200): {
  rows: string[][];
  truncated: boolean;
  totalRows: number;
} {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const allRows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      allRows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    allRows.push(row);
  }

  // Bỏ các dòng hoàn toàn trống ở cuối tệp
  while (
    allRows.length > 0 &&
    allRows[allRows.length - 1]!.every((c) => c.trim() === '')
  ) {
    allRows.pop();
  }

  const totalRows = allRows.length;
  if (totalRows > maxRows) {
    return {
      rows: allRows.slice(0, maxRows),
      truncated: true,
      totalRows,
    };
  }
  return {
    rows: allRows,
    truncated: false,
    totalRows,
  };
}
