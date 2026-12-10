import { describe, expect, it } from 'vitest';
import {
  ALLOWED_DOCUMENT_EXTENSIONS,
  getCodeLanguageInfo,
  getDocumentExtension,
  getDocumentViewerKind,
  parseCsvRows,
} from './document-files';

describe('document-files utilities', () => {
  it('classifies document, code, csv and attachment extensions accurately', () => {
    expect(getDocumentViewerKind(getDocumentExtension('lecture.PDF'))).toBe('pdf');
    expect(getDocumentViewerKind(getDocumentExtension('report.docx'))).toBe('docx');
    expect(getDocumentViewerKind(getDocumentExtension('README.md'))).toBe('markdown');
    expect(getDocumentViewerKind(getDocumentExtension('dataset.csv'))).toBe('csv');
    expect(getDocumentViewerKind(getDocumentExtension('notes.txt'))).toBe('text');
    expect(getDocumentViewerKind(getDocumentExtension('index.html'))).toBe('code');
    expect(getDocumentViewerKind(getDocumentExtension('styles.css'))).toBe('code');
    expect(getDocumentViewerKind(getDocumentExtension('main.cpp'))).toBe('code');
    expect(getDocumentViewerKind(getDocumentExtension('starter.zip'))).toBe('attachment');
    expect(getDocumentViewerKind(getDocumentExtension('slides.pptx'))).toBe('attachment');
    expect(getDocumentViewerKind(getDocumentExtension('grades.xlsx'))).toBe('attachment');
  });

  it('provides language labels for common programming files', () => {
    expect(getCodeLanguageInfo('.cpp')).toEqual({ hljsLang: 'cpp', label: 'C++' });
    expect(getCodeLanguageInfo('.html')).toEqual({ hljsLang: 'xml', label: 'HTML' });
    expect(getCodeLanguageInfo('.css')).toEqual({ hljsLang: 'css', label: 'CSS' });
    expect(getCodeLanguageInfo('.py')).toEqual({ hljsLang: 'python', label: 'Python' });
    expect(ALLOWED_DOCUMENT_EXTENSIONS.has('.cpp')).toBe(true);
    expect(ALLOWED_DOCUMENT_EXTENSIONS.has('.exe')).toBe(false);
  });

  it('parses RFC-4180 CSV with quoted commas and truncates over maxRows', () => {
    const csv = 'Name,Role,Note\n"Nguyen, An",Student,"Line ""1"""\nTran Binh,Instructor,OK\n';
    const parsed = parseCsvRows(csv, 10);
    expect(parsed.truncated).toBe(false);
    expect(parsed.totalRows).toBe(3);
    expect(parsed.rows).toEqual([
      ['Name', 'Role', 'Note'],
      ['Nguyen, An', 'Student', 'Line "1"'],
      ['Tran Binh', 'Instructor', 'OK'],
    ]);

    const truncated = parseCsvRows('A\n1\n2\n3\n4', 3);
    expect(truncated.truncated).toBe(true);
    expect(truncated.totalRows).toBe(5);
    expect(truncated.rows).toHaveLength(3);
  });
});
