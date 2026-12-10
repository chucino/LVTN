from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import hashlib, json, re

work = Path(__file__).parent
root = work.parents[2]
ns = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
blocks = json.loads((work/'source-blocks.json').read_text(encoding='utf-8'))
for b in blocks:
    if b['i'] in [552, 557, 640, 641, 642, 643, 644, 645]:
        print('MISSING_READ', json.dumps(b, ensure_ascii=False))

with ZipFile(work/'source.docx') as z:
    xml = E.fromstring(z.read('word/document.xml'))
    body = xml.find('w:body', ns)
    notes = {}
    for name in ['word/footnotes.xml', 'word/endnotes.xml']:
        if name in z.namelist():
            n = E.fromstring(z.read(name))
            notes[name] = n.xpath('//w:t/text()', namespaces=ns)
    rel = E.fromstring(z.read('word/_rels/document.xml.rels'))
    links = [{'id': e.get('Id'), 'url': e.get('Target')} for e in rel if e.get('TargetMode') == 'External']
    print('NOTES', json.dumps(notes, ensure_ascii=False))
    print('EXTERNAL_LINKS', json.dumps(links, ensure_ascii=False))
    foot = E.fromstring(z.read('word/footnotes.xml'))
    footrels = E.fromstring(z.read('word/_rels/footnotes.xml.rels'))
    foot_relmap = {e.get('Id'):e.get('Target') for e in footrels}
    footnotes = []
    for note in foot.findall('w:footnote',ns):
        ident = note.get('{'+ns['w']+'}id')
        refs = xml.xpath('//w:footnoteReference[@w:id="'+ident+'"]',namespaces=ns)
        note_text = ''.join(note.xpath('.//w:t/text()',namespaces=ns)).strip()
        if not note_text: continue
        urls = [foot_relmap.get(h.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')) for h in note.findall('.//w:hyperlink',ns)]
        contexts = []
        for ref in refs:
            p = ref
            while p is not None and E.QName(p).localname != 'p': p = p.getparent()
            if p is not None: contexts.append(''.join(p.xpath('.//w:t/text()',namespaces=ns)))
        footnotes.append({'id':ident,'text':note_text,'urls':urls,'contexts':contexts})
    (work/'footnotes.json').write_text(json.dumps(footnotes,ensure_ascii=False,indent=2),encoding='utf-8')
    print('FOOTNOTE_SOURCES',json.dumps([{k:v for k,v in n.items() if k!='contexts'} for n in footnotes],ensure_ascii=False))
    table = body[1317]
    if E.QName(table).localname != 'tbl':
        table = next(x for x in body[1316:] if E.QName(x).localname == 'tbl')
    current_text = table.xpath('.//w:t/text()', namespaces=ns)

prior = work.parent/'20261208-chapter4-review/LUANVAN_ra_soat_kiem_thu.docx'
with ZipFile(prior) as z:
    prior_xml = E.fromstring(z.read('word/document.xml'))
    tables = prior_xml.xpath('//w:body/w:tbl', namespaces=ns)
    matching = [t for t in tables if 'KT65' in t.xpath('.//w:t/text()',namespaces=ns)]
    # The detailed table has the largest text among tables containing a case ID.
    old_table = max(matching, key=lambda t: len(''.join(t.xpath('.//w:t/text()',namespaces=ns))))
    same = current_text == old_table.xpath('.//w:t/text()',namespaces=ns)

hashes = json.loads((work.parent/'20261208-chapter4-review/source-hashes.json').read_text(encoding='utf-8'))
changed = [p for p,h in hashes.items() if not (root/p).is_file() or hashlib.sha256((root/p).read_bytes()).hexdigest() != h]
result = {'detailed_case_table_same_as_previous_review': same,
          'source_hashes_checked': len(hashes), 'changed_source_files': changed,
          'notes': notes, 'external_links': links}
(work/'evidence-audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print('EVIDENCE', json.dumps({k:v for k,v in result.items() if k not in ['notes','external_links']}, ensure_ascii=False))
