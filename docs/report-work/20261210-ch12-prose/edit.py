from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json, hashlib, re

P = Path(__file__).parent
N = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
     'm': 'http://schemas.openxmlformats.org/officeDocument/2006/math'}
W = '{' + N['w'] + '}'
def text(e): return ''.join(e.xpath('.//w:t/text()', namespaces=N))
def serial(e): return E.tostring(e)
def structure(e): return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(structure(x) for x in e))

with ZipFile(P/'source.docx') as z:
    infos=z.infolist(); parts={i.filename:z.read(i.filename) for i in infos}
root=E.fromstring(parts['word/document.xml']); body=root.find('w:body',N)
original=list(body); snapshots=[serial(e) for e in original]
rules=json.loads((P/'revisions.json').read_text(encoding='utf8'))
log=[]; changed=set(); removed=set(rules['remove'])

def put(p, new):
    assert not p.xpath('.//w:drawing|.//w:object|.//m:oMath|.//w:fldChar',namespaces=N)
    ts=p.xpath('.//w:t',namespaces=N); assert ts
    if len(ts)>1 and ts[0].text and ts[0].text.endswith(':') and ':' in new:
        prefix=new.split(':',1)[0]+':'
        ts[0].text=prefix
        ts[1].text=new[len(prefix):]
        ts[1].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
        for t in ts[2:]:t.text=''
        return
    links=p.xpath('.//w:hyperlink',namespaces=N)
    if links:
        assert len(links)==1
        h=links[0]; label=text(h); assert label and new.count(label)==1
        hts=h.xpath('.//w:t',namespaces=N)
        start=ts.index(hts[0]);end=ts.index(hts[-1])+1
        a,c=new.split(label);assert start>0 and end<len(ts)
        for t in ts[:start]+ts[end:]:t.text=''
        ts[0].text=a;ts[end].text=c
        return
    # Retain all paragraph/run properties, bookmarks and citation references.
    ts[0].text=new; ts[0].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
    for t in ts[1:]: t.text=''

for key,new in rules['paragraphs'].items():
    i=int(key); p=original[i]; old=text(p)
    assert p.tag==W+'p' and not p.xpath('./w:pPr/w:pStyle',namespaces=N)
    put(p,new); changed.add(i);log.append({'body_index':i,'before':old,'after':new})

for i,old,new in rules['table_replacements']:
    candidates=[p for p in original[i].xpath('.//w:p',namespaces=N) if old in text(p)]
    assert len(candidates)==1,(i,old,len(candidates))
    p=candidates[0]; prior=text(p);put(p,prior.replace(old,new))
    changed.add(i);log.append({'body_index':i,'before':prior,'after':text(p)})

for i in removed:
    p=original[i];assert 633<i<899 and p.tag==W+'p'
    assert not p.xpath('.//w:footnoteReference|.//w:bookmarkStart|.//w:drawing|.//w:hyperlink',namespaces=N)
    log.append({'body_index':i,'before':text(p),'after':None});body.remove(p)

# This citation belongs to the revised chatbot subsection; remove its code path.
foot=E.fromstring(parts['word/footnotes.xml'])
f=foot.xpath('./w:footnote[@w:id="22"]',namespaces=N)[0]
for p in f.xpath('./w:p',namespaces=N):
    old=text(p)
    if 'src/modules/chat/chat.service.ts' in old:
        put(p,old.replace('src/modules/chat/chat.service.ts','mã nguồn phân hệ chatbot của NextCode'))
parts['word/footnotes.xml']=E.tostring(foot,xml_declaration=True,encoding='UTF-8',standalone=True)

for i,e in enumerate(original):
    if i not in changed|removed: assert serial(e)==snapshots[i],i
    if i in changed:
        before=E.fromstring(snapshots[i])
        assert [structure(x) for x in before.xpath('.//w:pPr|.//w:rPr',namespaces=N)]==[structure(x) for x in e.xpath('.//w:pPr|.//w:rPr',namespaces=N)],i
        assert before.xpath('.//w:footnoteReference/@w:id',namespaces=N)==e.xpath('.//w:footnoteReference/@w:id',namespaces=N)

parts['word/document.xml']=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
out=P/'LUANVAN.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
    for info in infos:z.writestr(info,parts[info.filename])

original_root=E.fromstring(ZipFile(P/'source.docx').read('word/document.xml'))
for xpath in ['.//w:drawing','.//m:oMath','.//w:tblPr','.//w:tblGrid','.//w:trPr','.//w:tcPr','.//w:sectPr','.//w:footnoteReference']:
    assert [serial(e) for e in original_root.xpath(xpath,namespaces=N)]==[serial(e) for e in root.xpath(xpath,namespaces=N)],xpath

def words(es):return len(' '.join(text(e) for e in es).split())
stats={}
for name,a,b in [('chapter1',172,633),('chapter2',633,899)]:
    old=words([E.fromstring(s) for s in snapshots[a:b]])
    new=words([e for i,e in enumerate(original) if a<=i<b and i not in removed])
    stats[name]={'before_words':old,'after_words':new,'reduction_percent':round(100*(old-new)/old,1)}
stats.update({'changed_body_elements':len(changed),'removed_redundant_paragraphs':len(removed),
              'outside_scope_elements_identical':True,'paragraph_and_run_formatting_preserved':True,
              'figures_tables_equations_sections_preserved':True,'citations_preserved':True,
              'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest(),
              'changed_parts':[i.filename for i in infos if ZipFile(P/'source.docx').read(i.filename)!=parts[i.filename]]})
(P/'changes.json').write_text(json.dumps(log,ensure_ascii=False,indent=2),encoding='utf8')
(P/'validation.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2),encoding='utf8')
(P/'revised.txt').write_text('\n'.join(text(e) for e in body),encoding='utf8')
print(json.dumps(stats,ensure_ascii=False,indent=2))
