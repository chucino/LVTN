from pathlib import Path
from zipfile import ZipFile
from copy import deepcopy, copy
from lxml import etree as E
from PIL import Image, ImageDraw, ImageFont
import re, json, hashlib, sys
from revisions import REPLACE, DELETE, AFTER, UC, THEORY, NOTES

R=Path(__file__).resolve().parent
SRC=R/'source-drive.docx'; OUT=R/'LUANVAN_updated.docx'
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
REL='http://schemas.openxmlformats.org/package/2006/relationships'
N={'w':W,'r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships','wp':'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing','a':'http://schemas.openxmlformats.org/drawingml/2006/main','pic':'http://schemas.openxmlformats.org/drawingml/2006/picture'}
def q(s):return '{'+W+'}'+s
def text(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def props_run(p):
    candidates=p.xpath('.//w:r[w:t]/w:rPr',namespaces=N)
    return deepcopy(candidates[0]) if candidates else None
def clean_clone(p,label):
    new=E.Element(q('p'))
    pp=p.find('w:pPr',N)
    if pp is not None:new.append(deepcopy(pp))
    r=E.SubElement(new,q('r'));rp=props_run(p)
    if rp is not None:r.append(rp)
    t=E.SubElement(r,q('t'));t.text=label;t.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
    return new
def replace_p(p,value):
    # Modify existing text nodes; retain all original run and paragraph formatting.
    ts=p.findall('.//w:t',N);assert ts
    ts[0].text=value
    for t in ts[1:]:t.text=''
    return p
def replace_phrase(block,old,new):
    candidates=[p for p in block.iter(q('p')) if old in text(p)]
    assert len(candidates)==1,(old,len(candidates))
    p=candidates[0];ts=p.findall('.//w:t',N)
    joined=''.join(t.text or '' for t in ts)
    # All revised cells were authored with homogeneous paragraph text formatting.
    replace_p(p,joined.replace(old,new))
def cell_set(tc,values):
    if isinstance(values,str):values=[values]
    peer=tc.find('w:p',N)
    for ch in list(tc):
        if ch.tag!=q('tcPr'):tc.remove(ch)
    for value in values:tc.append(clean_clone(peer,value))

def diagram():
    im=Image.new('RGB',(1800,1100),'white');d=ImageDraw.Draw(im)
    regular=ImageFont.truetype('C:/Windows/Fonts/times.ttf',34)
    small=ImageFont.truetype('C:/Windows/Fonts/times.ttf',30)
    bold=ImageFont.truetype('C:/Windows/Fonts/timesbd.ttf',38)
    def center(x,y,lines,font=regular):
        for i,line in enumerate(lines):
            box=d.textbbox((0,0),line,font=font);d.text((x-(box[2]-box[0])/2,y+i*43),line,font=font,fill='black')
    def actor(x,y,label):
        d.ellipse((x-20,y-65,x+20,y-25),outline='black',width=3)
        d.line((x,y-25,x,y+40),fill='black',width=3)
        d.line((x-35,y+0,x+35,y+0),fill='black',width=3)
        d.line((x,y+40,x-30,y+85),fill='black',width=3)
        d.line((x,y+40,x+30,y+85),fill='black',width=3)
        center(x,y+100,label,small)
    d.rectangle((330,40,1450,1030),outline='black',width=3)
    center(890,65,['NextCode – chức năng bổ sung'],bold)
    # Association lines are drawn before actors and use cases.
    for line in [(165,190,570,240),(165,490,570,290),(165,810,570,320),(1630,810,1220,320),(1630,190,1220,240),(165,490,425,610),(1630,810,1380,820)]:d.line(line,fill='black',width=3)
    d.ellipse((555,175,1235,355),outline='black',width=3)
    center(895,210,['UC24: Tra cứu thông tin','bằng chatbot'])
    d.ellipse((425,510,1030,710),outline='black',width=3)
    center(727,542,['UC09: Đặt mua khóa Pro','(lựa chọn hoặc nhập','mã giảm giá hợp lệ)'])
    d.ellipse((665,720,1380,920),outline='black',width=3)
    center(1022,758,['UC25: Quản lý chương trình','và mã giảm giá'])
    actor(165,190,['Khách truy cập']);actor(165,490,['Học viên']);actor(165,810,['Giảng viên'])
    actor(1630,190,['Dịch vụ','mô hình AI']);actor(1630,810,['Quản trị viên'])
    center(880,405,['UC24 kiểm tra dữ liệu theo danh tính và vai trò.'],small)
    im.save(R/'supplement.png')

diagram()
with ZipFile(SRC) as z:
    raw=z.read('word/document.xml');root=E.fromstring(raw);body=root.find('w:body',N);blocks=list(body)
    baseline=[E.tostring(e) for e in blocks]
    max_bm=max(int(e.get(q('id'))) for e in root.iter(q('bookmarkStart')))
    next_bm=max_bm+100
    next_docpr=max(int(e.get('id')) for e in root.findall('.//wp:docPr',N))+1
    modified={}; new_nodes=[];footnotes=[]
    def marked(p,prefix='h'):
        global next_bm
        name=f'nc_sync_{prefix}_{next_bm}'
        start=E.Element(q('bookmarkStart'));start.set(q('id'),str(next_bm));start.set(q('name'),name)
        end=E.Element(q('bookmarkEnd'));end.set(q('id'),str(next_bm))
        pp=p.find('w:pPr',N);p.insert(1 if pp is not None else 0,start);p.append(end)
        next_bm+=1
        return p
    def make(kind,value):
        if kind=='note':
            footnotes.append((new_nodes[-1],value));return None
        if kind in ['body','h2','h3','caption']:
            peer=blocks[312 if kind=='body' else 741 if kind=='h2' else 743 if kind=='h3' else 756]
            p=clean_clone(peer,value)
            if kind in ['h2','h3','caption']:
                # Existing UC headings start new pages; theory subsection headings flow.
                if kind=='h3' and value.startswith('1.3.'):
                    pp=p.find('w:pPr',N);pb=E.SubElement(pp,q('pageBreakBefore'));pb.set(q('val'),'1')
                marked(p,'caption' if kind=='caption' else 'h')
            return p
        if kind=='uc':
            table=deepcopy(blocks[443]);rows=table.findall('w:tr',N)
            for row in rows[1:]:table.remove(row)
            for label,values in UC[value]:
                row=deepcopy(rows[1]);cells=row.findall('w:tc',N)
                cell_set(cells[0],label);cell_set(cells[1],values);table.append(row)
            return table
        if kind=='figure':
            global next_docpr
            p=deepcopy(blocks[408])
            for b in p.findall('.//w:bookmarkStart',N)+p.findall('.//w:bookmarkEnd',N):b.getparent().remove(b)
            for b in p.findall('.//a:blip',N):b.set('{'+N['r']+'}embed','rIdSyncUsecase')
            cx=5900000;cy=int(cx*1100/1800)
            for e in p.findall('.//wp:extent',N)+p.findall('.//a:xfrm/a:ext',N):e.set('cx',str(cx));e.set('cy',str(cy))
            for e in p.findall('.//wp:docPr',N):e.set('id',str(next_docpr));e.set('name','NextCode UC24 UC25');e.set('descr','Các trường hợp sử dụng bổ sung về chatbot và mã giảm giá')
            for e in p.findall('.//pic:cNvPr',N):e.set('id',str(next_docpr));e.set('name','NextCode supplemental use cases')
            next_docpr+=1
            return p
        raise ValueError(kind)
    def sequence(seq):
        out=[]
        for kind,val in seq:
            element=make(kind,val)
            if element is not None:out.append(element);new_nodes.append(element)
        return out
    for i,value in REPLACE.items():
        if value is not None:modified[i]=replace_p(deepcopy(blocks[i]),value)
    # Fine-grained changes within existing specification tables.
    def patch(i,old,new):
        if i not in modified:modified[i]=deepcopy(blocks[i])
        replace_phrase(modified[i],old,new)
    patch(493,'4. Điều kiện để mở bài giảng tiếp theo có các điều kiện như sau: Đối với bài giảng có video và trắc nghiệm thì phải xem hết 60% thời lượng video và hoàn thành 70% trắc nghiệm thì mới có thể qua bài giảng tiếp theo; Đối với bài giảng chỉ có video hoặc chỉ có trắc nghiệm thì chỉ cần thực hiện đúng điều kiện của một trong hai là có thể qua bài giảng tiếp theo; Đối với bài giảng chỉ có tài liệu text thì có chỉ cần nhấn nút “hoàn thành” thì có thể qua bài giảng tiếp theo. Khi đạt điều kiện xem hoặc xác nhận bài đọc, hệ thống ghi nhận hoàn thành bài.', '4. Bài có video cần đạt ít nhất 60% thời lượng xem được ghi nhận; bài đọc không có video sử dụng thao tác xác nhận hoàn thành. Nếu bài không có trắc nghiệm, đạt điều kiện nội dung thì hoàn thành. Nếu có trắc nghiệm, cần đạt thêm UC12: đúng câu duy nhất hoặc đạt ít nhất 70% số câu khi có từ hai câu trở lên.')
    patch(508,'3. Học viên bị hạn chế bình luận thì không thể đánh giá khóa học được.','3. Học viên đang bị cấm bình luận không được gửi nhận xét bằng chữ; nếu vẫn đủ điều kiện thì có thể gửi điểm sao không kèm nhận xét.')
    patch(581,'Từ 10 lần hoặc vi phạm đặc biệt nghiêm trọng','Trên 10 lần hoặc vi phạm đặc biệt nghiêm trọng')
    patch(548,'5. Hệ thống lưu giao dịch, phương thức xác nhận, người xác nhận và thời điểm; sau đó hoàn tất đơn và tạo quyền học.','5. Hệ thống lưu giao dịch, phương thức và dữ liệu người xác nhận. Khi đủ điều kiện, đơn được hoàn tất và cấp quyền học; nếu lượt mã đã được trả, hệ thống giữ lý do cần đối soát và chưa tự cấp quyền.')
    patch(483,'2. Nếu có mã giảm giá, học viên nhập mã để hệ thống kiểm tra điều kiện áp dụng và tính lại số tiền.','2. Học viên chọn mã được gợi ý hoặc nhập mã; máy chủ kiểm tra hiệu lực, điều kiện khóa, người dùng và lượt còn lại để tính số tiền. Xem trước chưa giữ lượt.')
    patch(483,'4. Hệ thống tạo hoặc sử dụng lại đơn chờ phù hợp, đồng thời yêu cầu payOS cung cấp liên kết và mã QR thanh toán.','4. Hệ thống sử dụng lại đơn chờ phù hợp hoặc tạo đơn mới, lưu chính sách và giữ lượt mã khi có; sau đó yêu cầu payOS tạo liên kết và QR. Đổi mã cần xử lý đơn chờ cũ trước khi tạo yêu cầu mới.')
    patch(483,'3. Dịch vụ thanh toán không tạo được yêu cầu: thông báo lỗi; chưa cấp quyền học.','3. Không giữ được lượt hoặc không tạo xong yêu cầu thanh toán: thông báo lỗi, xử lý đóng đơn và trả lượt đang giữ theo điều kiện; chưa cấp quyền học.')
    patch(488,'5. Học viên xem lại đơn trong lịch sử, kiểm tra trạng thái hoặc yêu cầu hủy đơn đang chờ khi chưa tiếp tục thanh toán.','5. Học viên xem hai danh sách riêng Đơn hàng và Lịch sử giao dịch, tìm kiếm, lọc khoảng ngày và phân trang; có thể mở chi tiết, đồng bộ hoặc hủy đơn chờ theo điều kiện.')
    patch(488,'2. Đơn bị hủy hoặc hết thời hạn: hiển thị trạng thái tương ứng để người dùng biết cách tiếp tục.','2. Đơn hủy hoặc hết hạn: hiển thị đúng trạng thái. Tiền đến sau khi lượt mã đã được trả được ghi nhận để đối soát, chưa tự cấp quyền; đặt mua lại tạo đơn mới hoặc tiếp tục đơn chờ còn phù hợp.')
    patch(488,'Đơn thanh toán được xác nhận dẫn đến quyền học, không tạo quyền tham gia trùng khi kiểm tra lại.','Thanh toán đủ điều kiện dẫn đến quyền học; giao dịch cần đối soát được ghi rõ và việc kiểm tra lại không tạo quyền tham gia trùng.')
    patch(503,'4. Website hiển thị thông tin chứng chỉ và mã tra cứu. Học viên có thể tải chứng chỉ về máy.','4. Website hiển thị chứng chỉ, mã và liên kết tra cứu. Học viên tải PDF một trang theo chiều ngang do trình duyệt tạo từ dữ liệu chứng chỉ.')
    # Correct the incomplete alternate-flow row already present in UC21.
    t=deepcopy(modified.get(543,blocks[543]))
    for row in t.findall('w:tr',N):
        cells=row.findall('w:tc',N)
        if text(cells[0])=='Trường hợp khác':cell_set(cells[1],['1. Báo cáo đã xử lý hoặc không thuộc phạm vi: từ chối thao tác.','2. Giảng viên không được áp dụng hình phạt tài khoản hoặc xử lý báo cáo đã chuyển cấp.','3. Quản trị viên là tuyến cuối nên không chuyển cấp tiếp; không áp dụng hình phạt cho tài khoản quản trị viên.'])
    modified[543]=t
    # Add new actors and responsibilities without altering the rows retained from the source.
    t=deepcopy(blocks[402]);rows=t.findall('w:tr',N)
    for label,work,scope in [
        ('Dịch vụ mô hình AI','Hỗ trợ phân loại và lựa chọn bằng chứng trong chatbot.','Nhận ngữ cảnh được máy chủ cung cấp; không được cấp quyền trực tiếp thao tác cơ sở dữ liệu.'),
        ('Kế toán (ACCOUNTANT)','Quyền kỹ thuật cho một số API đơn hàng và tra cứu tài chính tổng hợp.','Không quản lý mã giảm giá, khóa nháp hoặc duyệt khóa; chưa có khu vực kế toán độc lập hoàn thiện.')]:
        row=deepcopy(rows[-1]);cs=row.findall('w:tc',N)
        for c,v in zip(cs,[label,work,scope]):cell_set(c,v)
        t.append(row)
    for row in t.findall('w:tr',N)[1:]:
        cs=row.findall('w:tc',N);label=text(cs[0])
        if label=='Khách truy cập':cell_set(cs[1],'Tìm khóa, tra cứu chứng chỉ, tạo tài khoản, khôi phục mật khẩu và hỏi chatbot về thông tin công khai.')
        if label=='Quản trị viên':cell_set(cs[1],'Quản lý khóa, người dùng, đơn hàng, báo cáo và chương trình, mã giảm giá; tra cứu tổng hợp qua chatbot.')
    modified[402]=t
    t=deepcopy(blocks[435]);peer=t.findall('w:tr',N)[-1]
    for vals in [('UC24','Tra cứu thông tin bằng chatbot','Tra cứu thông tin công khai và dữ liệu theo quyền bằng ngôn ngữ tự nhiên, có kiểm tra nguồn.'),('UC25','Quản lý chương trình và mã giảm giá','Quản lý chính sách, phát hành mã, trạng thái, xóa mềm và lịch sử áp dụng.')]:
        row=deepcopy(peer)
        for c,v in zip(row.findall('w:tc',N),vals):cell_set(c,v)
        t.append(row)
    modified[435]=t
    replace_phrase(modified[435],'Nhận, xem và in chứng chỉ hoàn thành','Nhận, xem và tải chứng chỉ hoàn thành')
    patch(503,'Ghi nhận việc hoàn thành khóa học và cung cấp chứng chỉ có thể xem, in hoặc tra cứu.','Ghi nhận hoàn thành khóa học và cung cấp chứng chỉ có thể xem, tải PDF hoặc tra cứu bằng mã.')
    t=deepcopy(blocks[757]);peer=t.findall('w:tr',N)[-1]
    for row in t.findall('w:tr',N):
        cs=row.findall('w:tc',N)
        if text(cs[0])=='Gọi API từ giao diện':cell_set(cs[1],'Axios, Fetch API');cell_set(cs[2],'Axios gọi API nghiệp vụ; Fetch API đọc phản hồi SSE của chatbot.')
    for vals in [('Chatbot','LangChain, LangGraph, Zod','Kết nối mô hình, tổ chức các bước tra cứu và kiểm tra cấu trúc dữ liệu.'),('Luồng phản hồi','SSE, Fetch API, AbortController','Truyền trạng thái, nội dung đã kiểm chứng và hỗ trợ dừng yêu cầu.')]:
        row=deepcopy(peer)
        for c,v in zip(row.findall('w:tc',N),vals):cell_set(c,v)
        t.append(row)
    modified[757]=t
    # Build modified body in source order.
    before={752:sequence(THEORY)}
    after={i:sequence(seq) for i,seq in AFTER.items()}
    original_elements=set(blocks)
    for e in list(body):body.remove(e)
    for i,e in enumerate(blocks):
        for node in before.get(i,[]):body.append(node)
        if i not in DELETE:body.append(modified.get(i,e))
        for node in after.get(i,[]):body.append(node)
    # Refresh navigation from actual headings and captions (source TOC contains broken placeholders).
    def anchor(p):
        own=p.findall('w:bookmarkStart',N)
        if own:return own[0].get(q('name'))
        prev=p.getprevious()
        if prev is not None and prev.tag==q('bookmarkStart'):return prev.get(q('name'))
        marked(p);return p.findall('w:bookmarkStart',N)[0].get(q('name'))
    def nav_entry(label,target,level=2):
        p=E.Element(q('p'));peer=blocks[21 if level==1 else 39 if level==2 else 59]
        pp=peer.find('w:pPr',N);p.append(deepcopy(pp))
        # Retain existing TOC font, indentation and tab alignment.
        h=E.SubElement(p,q('hyperlink'));h.set(q('anchor'),target)
        r=E.SubElement(h,q('r'));rp=props_run(peer)
        if rp is not None:r.append(rp)
        E.SubElement(r,q('t')).text=label
        r=E.SubElement(p,q('r'));E.SubElement(r,q('tab'))
        for kind,value in [('fldChar','begin'),('instrText',f' PAGEREF {target} \\h '),('fldChar','separate'),('t','1'),('fldChar','end')]:
            r=E.SubElement(p,q('r'))
            if rp is not None:
                rpp=deepcopy(rp)
                for b in rpp.findall('w:b',N)+rpp.findall('w:bCs',N):rpp.remove(b)
                r.append(rpp)
            x=E.SubElement(r,q(kind))
            if kind=='fldChar':x.set(q('fldCharType'),value)
            else:x.text=value;x.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
        return p
    all_body=list(body);start=all_body.index(blocks[286]);entries=[];caps=[]
    for e in all_body[start:]:
        if e.tag!=q('p'):continue
        s=e.find('w:pPr/w:pStyle',N);label=text(e)
        if s is not None and s.get(q('val')) in ['Heading1','Heading2','Heading3']:
            entries.append((label,anchor(e),int(s.get(q('val'))[-1])))
        elif re.match(r'^(Bảng|Hình) [1-4]\.\d+ ',label) and e.xpath('./w:pPr/w:jc/@w:val',namespaces=N)==['center']:
            caps.append((label,anchor(e)))
    # Lời cảm ơn and list headings precede body start; use their existing anchors.
    prefix=[(text(blocks[i]),anchor(blocks[i]),1 if i in [3,194] else 2) for i in [3,194,196,263]]
    toc=[nav_entry(*row) for row in prefix+entries]
    tables=[nav_entry(a,b,2) for a,b in caps if a.startswith('Bảng')]
    figures=[nav_entry(a,b,2) for a,b in caps if a.startswith('Hình')]
    def swap_range(first,last,nodes):
        current=list(body);idx=current.index(first)
        for node in current[idx:current.index(last)+1]:body.remove(node)
        for k,node in enumerate(nodes):body.insert(idx+k,node)
    swap_range(blocks[14],blocks[192],toc)
    swap_range(blocks[197],blocks[262],tables)
    swap_range(blocks[264],blocks[285],figures)
    # Append true source footnotes in the existing package.
    notes_root=E.fromstring(z.read('word/footnotes.xml'))
    nrels=E.fromstring(z.read('word/_rels/footnotes.xml.rels'))
    maxnote=max([int(e.get(q('id'))) for e in notes_root]+[0])
    for i,(p,key) in enumerate(footnotes,1):
        nid=maxnote+i;source,title,url=NOTES[key]
        r=E.SubElement(p,q('r'));rp=E.SubElement(r,q('rPr'));E.SubElement(rp,q('vertAlign')).set(q('val'),'superscript');E.SubElement(r,q('footnoteReference')).set(q('id'),str(nid))
        fn=E.SubElement(notes_root,q('footnote'));fn.set(q('id'),str(nid));np=E.SubElement(fn,q('p'))
        pp=E.SubElement(np,q('pPr'));E.SubElement(pp,q('spacing')).set(q('after'),'60')
        def note_run(parent,kind,value=None):
            nr=E.SubElement(parent,q('r'));rp=E.SubElement(nr,q('rPr'));E.SubElement(rp,q('rFonts'),{q('ascii'):'Times New Roman',q('hAnsi'):'Times New Roman'});E.SubElement(rp,q('sz')).set(q('val'),'20')
            if kind=='footnoteRef':E.SubElement(rp,q('vertAlign')).set(q('val'),'superscript')
            x=E.SubElement(nr,q(kind))
            if value is not None:x.text=value;x.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
        note_run(np,'footnoteRef');a,b=source.split(title,1);note_run(np,'t',' '+a)
        rid=f'rIdSyncNote{i}';rel=E.SubElement(nrels,'{'+REL+'}Relationship');rel.set('Id',rid);rel.set('Type',N['r']+'/hyperlink');rel.set('Target',url);rel.set('TargetMode','External')
        link=E.SubElement(np,q('hyperlink'));link.set('{'+N['r']+'}id',rid);note_run(link,'t',title);note_run(np,'t',b)
    rels=E.fromstring(z.read('word/_rels/document.xml.rels'))
    rel=E.SubElement(rels,'{'+REL+'}Relationship');rel.set('Id','rIdSyncUsecase');rel.set('Type',N['r']+'/image');rel.set('Target','media/sync-usecases.png')
    # Preserve every original block outside the authorized scope and navigation.
    exceptions=set(range(14,193))|set(range(197,263))|set(range(264,286))
    for i,e in enumerate(blocks):
        if i>=759 or (i<309 and i not in exceptions):
            assert E.tostring(e)==baseline[i],('Unrelated content changed',i)
    content=E.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
    replacements={'word/document.xml':content,'word/_rels/document.xml.rels':E.tostring(rels,xml_declaration=True,encoding='UTF-8',standalone=True),'word/footnotes.xml':E.tostring(notes_root,xml_declaration=True,encoding='UTF-8',standalone=True),'word/_rels/footnotes.xml.rels':E.tostring(nrels,xml_declaration=True,encoding='UTF-8',standalone=True)}
    with ZipFile(OUT,'w') as out:
        for info in z.infolist():out.writestr(copy(info),replacements.get(info.filename,z.read(info.filename)))
        out.writestr('word/media/sync-usecases.png',(R/'supplement.png').read_bytes())
    proof={'source_sha256':hashlib.sha256(SRC.read_bytes()).hexdigest(),'modified_source_blocks':sorted(modified),'inserted_nodes':len(new_nodes),'deleted_source_blocks':sorted(DELETE),'new_usecases':list(UC),'new_footnotes':len(footnotes),'headings':len(entries),'captions':len(caps),'chapters_3_4_and_frontmatter_content_preserved':True,'changed_parts':list(replacements),'added_parts':['word/media/sync-usecases.png']}
    (R/'change-evidence.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
    (R/'revised-full.txt').write_text('\n'.join(text(e) for e in body),encoding='utf-8')
    print(json.dumps(proof,ensure_ascii=False,indent=2))
