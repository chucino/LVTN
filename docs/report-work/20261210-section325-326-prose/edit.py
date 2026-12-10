from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from copy import deepcopy
from lxml import etree as E
import json

P=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
def tx(p): return ''.join(p.xpath('.//w:t/text()',namespaces=N))
with ZipFile(P/'source.docx') as z:
    infos=z.infolist(); parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']); b=r.find('w:body',N)
h5=next(p for p in b if tx(p)=='3.2.5. Tính giá thanh toán và áp dụng mã giảm giá')
h6=next(p for p in b if tx(p)=='3.2.6. Chatbot và cơ chế tra cứu dữ liệu')
end=next(p for p in b if tx(p)=='3.3. Thiết kế lớp và cơ sở dữ liệu')
before=list(b); old5=before[b.index(h5)+1:b.index(h6)]; old6=before[b.index(h6)+1:b.index(end)]
sections=[(h5,old5,[
'Máy chủ xác định giá khóa học và kiểm tra điều kiện áp dụng mã giảm giá trước khi tạo yêu cầu thanh toán. Giá gốc được làm tròn đến đơn vị đồng. Giá ưu đãi chỉ được sử dụng khi có giá trị không âm và thấp hơn giá gốc đã làm tròn. Giá làm căn cứ tính giảm được làm tròn và không thấp hơn 2.000 đồng theo quy tắc hiện tại của NextCode.',
'Khi học viên nhập mã giảm giá, hệ thống kiểm tra trạng thái, thời hạn, phạm vi áp dụng, giá trị đơn hàng tối thiểu và quyền sử dụng mã. Giới hạn lượt sử dụng được kiểm tra trên cả lượt đã sử dụng và lượt đang được giữ cho các đơn hàng chờ thanh toán.',
'Hệ thống hỗ trợ giảm giá theo tỷ lệ phần trăm hoặc theo số tiền cố định. Với mã theo tỷ lệ phần trăm, số tiền giảm được tính từ giá làm căn cứ và tỷ lệ đã cấu hình, sau đó làm tròn đến đơn vị đồng. Với mã theo số tiền cố định, hệ thống sử dụng mức giảm được thiết lập trong chương trình. Số tiền giảm thực tế chịu giới hạn bởi mức giảm tối đa nếu có và phải bảo đảm số tiền thanh toán còn lại không thấp hơn 2.000 đồng. Hệ thống từ chối áp dụng mã nếu không còn số tiền giảm hợp lệ. Khi không sử dụng mã, học viên thanh toán theo giá đã được máy chủ xác định.',
'Việc xem trước giá không làm phát sinh lượt giữ mã. Khi tạo đơn hàng, hệ thống lưu các khoản tiền và chính sách giảm giá tại thời điểm áp dụng, giữ lượt mã và gửi số tiền thanh toán đến payOS để tạo liên kết thanh toán và mã QR. Module thanh toán hỗ trợ đồng bộ giao dịch, hủy liên kết và xác minh thông báo thanh toán. Quyền học chỉ được cấp khi giao dịch đáp ứng đầy đủ điều kiện xử lý.'
]),(h6,old6,[
'Chatbot hỗ trợ tra cứu thông tin và hướng dẫn sử dụng NextCode theo quyền của người dùng. Máy chủ kết nối Gemini hoặc OpenAI theo cấu hình thông qua LangChain; LangGraph tổ chức các bước xác định phạm vi yêu cầu, truy xuất dữ liệu và kiểm chứng nguồn. Công cụ tra cứu chỉ đọc thông tin nghiệp vụ, không tự đăng ký học, thanh toán hoặc thay đổi dữ liệu.',
'Đối với câu hỏi hướng dẫn sử dụng, hệ thống đối chiếu nội dung câu hỏi với các tài liệu được định nghĩa sẵn trong chương trình. Câu hỏi được chuyển về chữ thường, loại bỏ dấu tiếng Việt, tách từ và loại bỏ từ trùng lặp. Hệ thống sử dụng các từ dài hơn hai ký tự để đối chiếu với từ khóa của tài liệu, ưu tiên những tài liệu có nhiều từ khóa phù hợp và lựa chọn tối đa hai tài liệu có ít nhất hai từ khóa khớp. Cơ chế này phục vụ lựa chọn nguồn hướng dẫn, không phản ánh độ chính xác của câu trả lời hoặc mức độ tương đồng ngữ nghĩa.',
'Đối với tìm kiếm khóa học, hệ thống ưu tiên truy vấn trực tiếp theo yêu cầu và quyền truy cập. Khi không có kết quả trực tiếp nhưng nhận diện được chủ đề đã định nghĩa, hệ thống mở rộng tìm kiếm sang các khóa học liên quan. Từ khóa xuất hiện trong tên khóa học được ưu tiên hơn từ khóa chỉ xuất hiện trong mô tả hoặc kết quả học tập mong đợi. Việc lặp lại cùng một từ khóa không làm tăng mức độ ưu tiên.',
'Trong quá trình mở rộng tìm kiếm, hệ thống vẫn duy trì các điều kiện về quyền truy cập, loại khóa học và loại trừ kết quả. Hệ thống xét tối đa 150 khóa học ứng viên và lựa chọn tối đa ba khóa học phù hợp nhất. Các kết quả có cùng mức độ ưu tiên được sắp xếp theo mã khóa học để bảo đảm thứ tự ổn định.',
'Cơ chế tra cứu hiện tại sử dụng các quy tắc lựa chọn tài liệu và xếp hạng khóa học được cài đặt trong NextCode, chưa sử dụng vector nhúng hoặc cơ sở dữ liệu vector. Máy chủ kiểm chứng nguồn dữ liệu trước khi định dạng và truyền phản hồi dần qua SSE; nội dung diễn đạt của mô hình AI vẫn có thể xảy ra sai sót.'
])]
removed=set(old5+old6)
untouched=[E.tostring(p) for p in b if p not in removed]
newnodes=[]
for h,old,texts in sections:
    sample=old[0]
    for p in old: b.remove(p)
    pos=b.index(h)+1
    for i,text in enumerate(texts):
        p=deepcopy(sample)
        for child in list(p):
            if child.tag!='{'+N['w']+'}pPr': p.remove(child)
        for key in list(p.attrib): del p.attrib[key]
        run=E.SubElement(p,'{'+N['w']+'}r')
        rp=sample.find('w:r/w:rPr',N)
        if rp is not None: run.append(deepcopy(rp))
        E.SubElement(run,'{'+N['w']+'}t').text=text
        b.insert(pos+i,p);newnodes.append(p)
assert [E.tostring(p) for p in b if p not in newnodes]==untouched
for p in newnodes:
    assert not p.xpath('.//m:oMath|.//m:oMathPara',namespaces=N)
    assert 'công thức' not in tx(p) and 'Trong đó:' not in tx(p)
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
    for info in infos: z.writestr(info,parts[info.filename])
with ZipFile(P/'source.docx') as a,ZipFile(P/'LUANVAN.docx') as c:
    changed=[s for s in a.namelist() if a.read(s)!=c.read(s)]
assert changed==['word/document.xml']
proof={'changed_parts':changed,'all_outside_elements_identical':True,'removed_paragraphs':len(removed),'new_paragraphs':len(newnodes),'equations_in_revised_sections':0}
(P/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(proof))
