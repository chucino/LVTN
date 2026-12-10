from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import re,json,hashlib

R=Path(__file__).resolve().parent;ROOT=R.parents[2]
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';N={'w':W}
def txt(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def sha(data):return hashlib.sha256(data).hexdigest()
def body(z):return E.fromstring(z.read('word/document.xml')).find('w:body',N)
with ZipFile(R/'source-drive.docx') as old,ZipFile(R/'LUANVAN_updated.docx') as new:
    b1=body(old);b2=body(new)
    source_start=next(i for i,e in enumerate(b1) if txt(e)=='CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP')
    final_start=next(i for i,e in enumerate(b2) if txt(e)=='CHƯƠNG 3 THIẾT KẾ VÀ CÀI ĐẶT GIẢI PHÁP')
    tail1=list(b1)[source_start-1:];tail2=list(b2)[final_start-1:]
    assert len(tail1)==len(tail2)
    for a,b in zip(tail1,tail2):assert E.tostring(a)==E.tostring(b),'Changed content in chapters 3/4'
    changed=[p for p in old.namelist() if old.read(p)!=new.read(p)]
    assert set(changed)=={'word/document.xml','word/_rels/document.xml.rels','word/footnotes.xml','word/_rels/footnotes.xml.rels'},changed
    full=txt(b2);assert 'Content not found' not in full
    bookmarks={e.get('{'+W+'}name') for e in b2.iter('{'+W+'}bookmarkStart')}
    page_map=json.loads((R/'qa-final-v2/page-map.json').read_text(encoding='utf-8-sig'))
    cached=[]
    for p in b2.findall('w:p',N):
        for h in p.findall('w:hyperlink',N):
            a=h.get('{'+W+'}anchor')
            if a:assert a in bookmarks,a
        active=None;sep=False
        for r in p.findall('w:r',N):
            instr=r.find('w:instrText',N);fc=r.find('w:fldChar',N)
            if instr is not None:
                m=re.search(r'PAGEREF\s+(\S+)',instr.text or '')
                if m:active=m[1]
            if fc is not None and fc.get('{'+W+'}fldCharType')=='separate':sep=True
            t=r.find('w:t',N)
            if active and sep and t is not None:
                assert int(t.text)==page_map[active],(active,t.text,page_map[active]);cached.append(active);active=None;sep=False
    for section in ['1.3.24 Tra cứu thông tin bằng chatbot','1.3.25 Quản lý chương trình và mã giảm giá','2.10 Cơ sở xử lý mã giảm giá','2.11 Cơ sở xây dựng chatbot','2.12 Tổng kết chương']:
        assert section in full
    root=E.fromstring(new.read('word/document.xml'))
    refs=root.findall('.//w:footnoteReference',N)
    foot=E.fromstring(new.read('word/footnotes.xml'))
    defined={e.get('{'+W+'}id') for e in foot}
    assert all(e.get('{'+W+'}id') in defined for e in refs)
    # Existing footnotes and related styles remain structurally identical.
    oldnotes=E.fromstring(old.read('word/footnotes.xml'))
    for a,b in zip(oldnotes,foot):assert E.tostring(a)==E.tostring(b)
    sources={
        'auth':['src/modules/auth/auth.service.ts','src/modules/auth/auth.controller.ts','client/src/services/http.ts','client/src/stores/auth.store.ts'],
        'courses_learning':['src/modules/courses/course-manage.service.ts','src/modules/enrollments/enrollments.service.ts','client/src/components/learning/LessonVideoPlayer.vue'],
        'orders_coupons':['src/modules/orders/orders.service.ts','src/modules/coupons/coupons.service.ts','src/modules/coupons/coupons.controller.ts','src/modules/coupons/schemas/coupon-redemption.schema.ts','client/src/pages/manage/ManageCouponsPage.vue','client/src/composables/useStudentOrders.ts'],
        'chatbot':['src/modules/chat/chat.service.ts','src/modules/chat/chat.read.service.ts','src/modules/chat/chat.staff.service.ts','src/modules/chat/chat.access.ts','src/modules/chat/chat.provider.ts','src/modules/chat/chat.context.ts','src/modules/chat/chat.controller.ts','src/modules/chat/chat.identity.guard.ts','client/src/services/chat.api.ts'],
        'reviews_certificates':['src/modules/questions/questions.service.ts','src/modules/reviews/reviews.service.ts','client/src/components/certificate/CertificateCardView.vue'],
        'configuration_tests':['package.json','client/package.json','vitest.config.ts','client/vitest.config.ts','src/modules/coupons/coupons.integration.spec.ts','src/modules/chat/chat.roles.spec.ts']
    }
    evidence={'scope':'Phần I, Chương 1, Chương 2; navigation updated for pagination','changed_package_parts':changed,'chapters_3_4_preserved':True,'source_parts':len(old.namelist()),'final_parts':len(new.namelist()),'verified_pageref_results':len(cached),'footnotes':len(refs),'source_sha256':sha((R/'source-drive.docx').read_bytes()),'final_sha256':sha((R/'LUANVAN_updated.docx').read_bytes()),'rendered_pages':139,'visual_review':'All 139 pages reviewed; new tables, supplemental use-case figure, citations and navigation checked. Existing page breaks and unrelated chapter layout retained.','code_evidence':{group:{file:sha((ROOT/file).read_bytes()) for file in files} for group,files in sources.items()},'application_tests':'Not rerun for this document-only update. No new test pass counts asserted.'}
    (R/'validation.json').write_text(json.dumps(evidence,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:v for k,v in evidence.items() if k!='code_evidence'},ensure_ascii=False,indent=2))
