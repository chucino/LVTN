from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from copy import deepcopy
from lxml import etree as E
import json,hashlib
import re

W=Path(__file__).parent
N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main','m':'http://schemas.openxmlformats.org/officeDocument/2006/math'}
def q(tag):
 prefix,local=tag.split(':');return '{'+N[prefix]+'}'+local
def el(tag,**attrs):return E.Element(q(tag),{q(k):str(v) for k,v in attrs.items()})
def tx(p):return ''.join(p.xpath('.//w:t/text()',namespaces=N))
with ZipFile(W/'source.docx') as z:
 infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N)
old='3.2.4 Tích hợp email, thanh toán và chatbot'
h4=next(p for p in b if p.tag==q('w:p') and tx(p)==old)
toc4=next(p for p in b if p.tag==q('w:p') and tx(p)==old+'1')
body_sample=b[b.index(h4)+1]
assert tx(body_sample).startswith('Dịch vụ email dùng')
assert tx(b[b.index(h4)+2]).startswith('ChatService sử dụng')
original_children=[E.tostring(p) for p in b]
original_h4_index=b.index(h4);original_toc4_index=b.index(toc4)
heading_sample=deepcopy(h4)
def replace_text(p,new):
 ts=p.xpath('.//w:t',namespaces=N);assert len(ts)==1,len(ts);ts[0].text=new
replace_text(h4,'3.2.4 Tích hợp email')
toc4.find('w:hyperlink',N).find('.//w:t',N).text='3.2.4 Tích hợp email'

counter=0
def para(text='',kind='body',keep=False):
 global counter
 counter+=1
 p=E.Element(q('w:p'))
 pp=deepcopy((heading_sample if kind=='heading' else body_sample).find('w:pPr',N))
 p.append(pp)
 if kind=='heading' or keep:
  if pp.find('w:keepNext',N) is None:pp.insert(0,el('w:keepNext'))
 if kind=='equation':
  jc=pp.find('w:jc',N)
  if jc is None:jc=el('w:jc');pp.append(jc)
  jc.set(q('w:val'),'center')
  sp=pp.find('w:spacing',N);sp.set(q('w:before'),'80');sp.set(q('w:after'),'120')
 if text:
  run=el('w:r');rp=deepcopy((heading_sample if kind=='heading' else body_sample).find('w:r/w:rPr',N));run.append(rp)
  t=E.SubElement(run,q('w:t'));t.text=text;p.append(run)
 return p

def heading(text,name,bmid):
 p=para(text,'heading');p.insert(1,el('w:bookmarkStart',**{'w:id':bmid,'w:name':name}));p.append(el('w:bookmarkEnd',**{'w:id':bmid}));return p
def mr(s,plain=False):
 x=el('m:r');mp=el('m:rPr')
 if plain:mp.append(el('m:sty',**{'m:val':'p'}))
 x.append(mp)
 wp=el('w:rPr');wp.append(el('w:rFonts',**{'w:ascii':'Cambria Math','w:hAnsi':'Cambria Math'}));wp.append(el('w:sz',**{'w:val':26}));x.append(wp)
 t=E.SubElement(x,q('m:t'));t.text=s;return x
def sub(base,index):
 x=el('m:sSub');ee=E.SubElement(x,q('m:e'));ee.append(mr(base));ss=E.SubElement(x,q('m:sub'));ss.append(mr(index));return x
def frac(a,den):
 f=el('m:f');nu=E.SubElement(f,q('m:num'));nu.extend(a);de=E.SubElement(f,q('m:den'));de.append(mr(den));return f
def eq(items):
 p=para(kind='equation',keep=True);mp=el('m:oMathPara');pr=el('m:oMathParaPr');pr.append(el('m:jc',**{'m:val':'center'}));mp.append(pr);om=E.SubElement(mp,q('m:oMath'));om.extend(items);p.append(mp);return p
def knowledge_sum():
 x=el('m:nary');pr=E.SubElement(x,q('m:naryPr'));pr.append(el('m:chr',**{'m:val':'∑'}));pr.append(el('m:limLoc',**{'m:val':'subSup'}));pr.append(el('m:supHide',**{'m:val':1}));pr.append(el('m:grow',**{'m:val':0}))
 lo=E.SubElement(x,q('m:sub'));lo.extend([mr('t ∈ '),sub('L','d')]);E.SubElement(x,q('m:sup'));ee=E.SubElement(x,q('m:e'));ee.append(mr('1[t ∈ Q]'));return x

new=[]
def add(t,keep=False):new.append(para(t,keep=keep))
add('Dịch vụ email sử dụng Nodemailer kết nối SMTP để gửi mã xác minh khi đăng ký tài khoản và đặt lại mật khẩu. Việc gửi thư được thực hiện tại máy chủ; mã người dùng nhập được chuyển về chức năng xác thực để kiểm tra trước khi hoàn tất yêu cầu.')
new.append(heading('3.2.5 Tính giá thanh toán và áp dụng mã giảm giá','nc_s32_payment',563))
add('Máy chủ xác định giá và kiểm tra mã giảm giá trước khi tạo yêu cầu thanh toán. Giá gốc được làm tròn đến đồng; giá ưu đãi chỉ được chọn khi có giá trị không âm và thấp hơn giá gốc đã làm tròn, sau đó cũng được làm tròn đến đồng. Giá làm căn cứ tính giảm, ký hiệu B, không thấp hơn 2.000 đồng theo quy tắc hiện tại của dự án.')
add('Trước khi tính giảm, hệ thống kiểm tra trạng thái, thời hạn, khóa học được áp dụng, giá trị đơn tối thiểu và quyền sử dụng mã. Lượt đã dùng và lượt đang giữ đều được xét khi kiểm tra hạn mức. Với mã giảm theo phần trăm, mức giảm ban đầu được tính như sau:',True)
new.append(eq([sub('D','0'),mr(' = '),mr('round',True),mr('('),frac([mr('B × r')],'100'),mr(')')]))
add('Trong đó, B là giá làm căn cứ tính giảm, r là tỷ lệ giảm phần trăm và D₀ là số tiền giảm ban đầu. Hàm round làm tròn đến số nguyên gần nhất. Với mã giảm theo số tiền cố định, D₀ lấy bằng mức tiền giảm được cấu hình.')
add('Khi chương trình có trần giảm M, số tiền giảm được áp dụng và số tiền thanh toán được xác định như sau:',True)
new.append(eq([mr('D = '),mr('max',True),mr('(0, '),mr('min',True),mr('('),sub('D','0'),mr(', M, B − 2.000))')]))
new.append(eq([mr('F = B − D')]))
add('Trong đó, M là mức giảm tối đa của chương trình, D là số tiền giảm được áp dụng và F là số tiền phải thanh toán, tính bằng đồng. Nếu không cấu hình trần giảm, bỏ M khỏi phép lấy giá trị nhỏ nhất. Giới hạn B − 2.000 bảo đảm số tiền còn lại không thấp hơn 2.000 đồng. Đây là quy tắc trong mã nguồn NextCode, không được hiểu là giới hạn chung của mọi giao dịch payOS.')
add('Nếu mức giảm sau giới hạn bằng 0, hệ thống từ chối áp dụng mã. Khi không dùng mã, số tiền thanh toán bằng B. Các biểu thức trên mô tả mã giảm giá thông thường; cơ chế điều chỉnh giá dành riêng cho môi trường kiểm thử được xử lý tách biệt.')
add('Xem trước giá chưa giữ lượt mã. Khi tạo đơn, hệ thống lưu các khoản tiền và bản chụp chính sách, giữ lượt mã rồi gửi số tiền thanh toán đến payOS để tạo liên kết và mã QR. Module thanh toán hỗ trợ đồng bộ, hủy liên kết và kiểm tra tính xác thực của thông báo giao dịch. Quyền học chỉ được cấp khi giao dịch đáp ứng điều kiện xử lý; luồng mua khóa học và xử lý lượt mã được trình bày tại mục 3.4.5 và 3.4.8.')

new.append(heading('3.2.6 Chatbot và cơ chế tra cứu dữ liệu','nc_s32_chat',564))
add('Chatbot hỗ trợ tra cứu thông tin và hướng dẫn sử dụng NextCode theo quyền của người dùng. Máy chủ kết nối Gemini hoặc OpenAI theo cấu hình qua LangChain; LangGraph tổ chức các bước xác định phạm vi, truy xuất dữ liệu và kiểm chứng nguồn. Công cụ tra cứu chỉ đọc thông tin nghiệp vụ, không tự đăng ký học, thanh toán hoặc thay đổi dữ liệu.')
add('Đối với hướng dẫn sử dụng, hệ thống đối chiếu câu hỏi với các tài liệu được định nghĩa sẵn trong chương trình. Câu hỏi được chuyển về chữ thường, bỏ dấu tiếng Việt, tách thành các từ và chỉ giữ từ dài hơn hai ký tự; các từ lặp được gộp lại. Điểm của mỗi tài liệu được biểu diễn như sau:',True)
new.append(eq([sub('K','d'),mr(' = '),knowledge_sum()]))
add('Trong đó, Q là tập từ của câu hỏi sau khi xử lý; L_d là danh sách từ khóa của tài liệu d; K_d là điểm khớp của tài liệu. Ký hiệu 1[t ∈ Q] có giá trị 1 khi từ khóa t xuất hiện trong Q và bằng 0 trong trường hợp còn lại. Mỗi từ khóa khớp đóng góp một điểm; việc lặp lại một từ trong câu hỏi không làm tăng điểm.')
add('Hệ thống giữ tài liệu có ít nhất hai từ khóa khớp, sắp xếp theo điểm giảm dần và lấy tối đa hai tài liệu. Điểm này dùng để chọn nguồn hướng dẫn, không thể hiện xác suất câu trả lời đúng hoặc mức tương đồng ngữ nghĩa.')
add('Đối với tìm khóa học, hệ thống ưu tiên truy vấn trực tiếp theo yêu cầu và các điều kiện truy cập. Chỉ khi không có kết quả trực tiếp và nhận diện được chủ đề trong nhóm quan hệ định nghĩa sẵn, nhánh tìm kiếm hoặc gợi ý mới mở rộng sang các khóa liên quan. Trong nhánh này, điểm xếp hạng được tính như sau:',True)
new.append(eq([mr('S = 3'),sub('N','t'),mr(' + '),sub('N','b')]))
add('Trong đó, Nₜ là số từ khóa của nhóm chủ đề khớp tên khóa học; Nᵦ là số từ khóa không khớp tên nhưng khớp mô tả hoặc kết quả học tập mong đợi. Một từ khóa chỉ được tính một lần: được cộng 3 điểm nếu khớp tên, hoặc 1 điểm nếu chỉ khớp phần nội dung mô tả. S là điểm dùng để sắp xếp các khóa ứng viên trong nhánh gợi ý liên quan.')
add('Các điều kiện về quyền truy cập, loại khóa và loại trừ kết quả vẫn được giữ khi mở rộng chủ đề. Hệ thống xét tối đa 150 khóa ứng viên, giữ các khóa có điểm lớn hơn 0 và lấy tối đa ba kết quả có điểm cao nhất; khi bằng điểm, mã khóa được dùng để sắp xếp ổn định. Trọng số 3 và 1 ưu tiên từ khóa trong tên khóa học. Đây là cấu hình hiện tại, chưa có đánh giá thực nghiệm để khẳng định là lựa chọn tối ưu.')
add('Hai công thức trên biểu diễn các quy tắc lựa chọn dữ liệu đang cài đặt trong NextCode, không phải công thức chấm điểm chung cho mọi phản hồi của mô hình AI. Phiên bản hiện tại chưa dùng vector nhúng hoặc cơ sở dữ liệu vector. Máy chủ đối chiếu nguồn trước khi định dạng và truyền phản hồi dần qua SSE; phần diễn đạt của mô hình vẫn có thể sai. Luồng tra cứu và kiểm chứng được trình bày tại mục 3.4.9.')

# Use editable inline math for indexed symbols in the explanatory prose, too.
indexed={'L_d':('L','d'),'K_d':('K','d'),'Nₜ':('N','t'),'Nᵦ':('N','b')}
for p in new:
 if not any(s in tx(p) for s in indexed):continue
 oldrun=p.find('w:r',N);rp=deepcopy(oldrun.find('w:rPr',N));s=tx(p);p.remove(oldrun)
 for segment in re.split(r'(L_d|K_d|Nₜ|Nᵦ)',s):
  if segment in indexed:
   om=el('m:oMath');om.append(sub(*indexed[segment]));p.append(om)
  elif segment:
   run=el('w:r');run.append(deepcopy(rp));t=E.SubElement(run,q('w:t'));t.set('{http://www.w3.org/XML/1998/namespace}space','preserve');t.text=segment;p.append(run)

start=b.index(h4)+1
for p in list(b)[start:start+2]:b.remove(p)
for i,p in enumerate(new):b.insert(start+i,p)

def toc_entry(text,anchor):
 p=deepcopy(toc4)
 for a in list(p.attrib):del p.attrib[a]
 link=p.find('w:hyperlink',N);link.set(q('w:anchor'),anchor)
 link.find('.//w:t',N).text=text
 for t in p.xpath('.//w:instrText',namespaces=N):t.text='PAGEREF '+anchor+' \\h'
 return p
t5=toc_entry('3.2.5 Tính giá thanh toán và áp dụng mã giảm giá','nc_s32_payment')
t6=toc_entry('3.2.6 Chatbot và cơ chế tra cứu dữ liệu','nc_s32_chat')
pos=b.index(toc4)+1;b.insert(pos,t5);b.insert(pos+1,t6)

# Prove every existing body element outside the authorized section and its TOC entry is identical.
excluded={original_h4_index,original_h4_index+1,original_h4_index+2,original_toc4_index}
unchanged=[data for i,data in enumerate(original_children) if i not in excluded]
added={id(x) for x in new+[t5,t6,h4,toc4]}
remaining=[E.tostring(x) for x in b if id(x) not in added]
assert remaining==unchanged,'Out-of-scope body changes'
assert len(r.xpath('//m:oMathPara',namespaces=N))==5
assert len(r.xpath('//m:oMath',namespaces=N))==9
assert len(r.xpath('//w:tbl',namespaces=N))==63
assert not r.xpath('//w:bookmarkStart[@w:name="nc_s32_payment"]/preceding::w:bookmarkStart[@w:name="nc_s32_payment"]',namespaces=N)
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
out=W/'LUANVAN_cap_nhat_muc_3_2.docx'
with ZipFile(out,'w',ZIP_DEFLATED) as z:
 for info in infos:z.writestr(info,parts[info.filename])
with ZipFile(W/'source.docx') as za,ZipFile(out) as zb:
 changed=[i for i in za.namelist() if za.read(i)!=zb.read(i)]
assert changed==['word/document.xml'],changed
proof={'source_sha256':hashlib.sha256((W/'source.docx').read_bytes()).hexdigest(),'output_sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'changed_parts':changed,'all_other_body_elements_identical':True,'tables_preserved':63,'native_display_equations':5,'native_inline_symbols':4,'new_headings':['3.2.5 Tính giá thanh toán và áp dụng mã giảm giá','3.2.6 Chatbot và cơ chế tra cứu dữ liệu'],'new_bookmarks':['nc_s32_payment','nc_s32_chat']}
(W/'validation.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2),encoding='utf-8')
(W/'inserted-content.txt').write_text('\n\n'.join(''.join(p.xpath('.//w:t/text()|.//m:t/text()',namespaces=N)) for p in [h4]+new),encoding='utf-8')
print(json.dumps(proof,ensure_ascii=False))

# A small independent document tests the exact native equation authoring path in Word.
from docx import Document
test=Document()
for p in new:
 if p.xpath('.//m:oMath',namespaces=N):test._element.body.insert(len(test._element.body)-1,deepcopy(p))
test.save(W/'equation-check.docx')
