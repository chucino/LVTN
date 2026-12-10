from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json,hashlib
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def shape(e):return (e.tag,tuple(sorted(e.attrib.items())),e.text,tuple(shape(c) for c in e))
def put(p,text):
 ts=p.xpath('.//w:t',namespaces=N);assert ts
 if tx(p).startswith('Điều kiện:') and text.startswith('Điều kiện:') and ts[0].text=='Điều kiện:' and len(ts)>1:
  ts[1].text=text[len('Điều kiện:'):];ts[1].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
  for t in ts[2:]:t.text=''
 else:
  ts[0].text=text;ts[0].set('{http://www.w3.org/XML/1998/namespace}space','preserve')
  for t in ts[1:]:t.text=''
def cell(c,texts):
 ps=c.findall('w:p',N)
 while len(ps)<len(texts):c.append(deepcopy(ps[-1]));ps=c.findall('w:p',N)
 while len(ps)>len(texts):c.remove(ps.pop())
 for p,t in zip(ps,texts):put(p,t)
cases=json.loads((P/'cases.json').read_text());groups=json.loads((P/'groups.json').read_text());assert len(cases)==38 and sum(g['count'] for g in groups)==38
for filename,n in [('server.json',177),('client.json',26)]:
 run=json.loads((P/filename).read_text());assert run['numPassedTests']==n and run['numFailedTests']==run['numPendingTests']==0
results={}
for folder in ['extended','additional','boundary']:
 for x in json.loads((P/folder/'results.json').read_text())['results']:results[x['id']]=x|{'file':folder+'/results.json'}
for key in ['M05','KT75-browser','EX-duplicate-race','B01-authoring-and-publication','B02-moderation-actions','B03-reviews','B04-profile-avatar','B05-quiz-70']:assert results[key]['status']=='passed',key
for key in ['KT75-refresh-in-flight','KT75-stale-after-new-login']:assert results[key]['status']=='failed'
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);original=list(b);snap=[shape(e) for e in b]
start=next(i for i,e in enumerate(b) if tx(e)=='CHƯƠNG 4 KIỂM THỬ VÀ ĐÁNH GIÁ');end=next(i for i,e in enumerate(b) if tx(e)=='PHẦN III. KẾT LUẬN')
risk,scenarios,detail,summary=[e for e in list(b)[start:end] if e.tag==W+'tbl']
sc_rows=scenarios.findall('w:tr',N);case_rows=detail.findall('w:tr',N);sum_rows=summary.findall('w:tr',N)
old_cases=[{'id':tx(row.findall('w:tc',N)[0]),'title':tx(row.findall('w:tc',N)[2])} for row in case_rows[1:]];assert len(old_cases)==83
for row in sc_rows[4:]:scenarios.remove(row)
for g in groups:
 row=deepcopy(sc_rows[4]);mapped=[c['id'] for c in cases if c['group']==int(g['id'][3:])];description=g['title']+'. Các trường hợp '+', '.join(mapped)+'.'
 for c,t in zip(row.findall('w:tc',N),[g['req'],g['id'],description,str(g['count'])]):cell(c,[t])
 scenarios.append(row)
total=deepcopy(sc_rows[-1]);cell(total.findall('w:tc',N)[-1],['38']);scenarios.append(total)
for row in case_rows[1:]:detail.remove(row)
for item in cases:
 row=deepcopy(case_rows[1]);values=[[item['id']],[item['scenario']],[item['title']],['Điều kiện: '+item['condition']]+[f'{i}. {t}' for i,t in enumerate(item['steps'],1)],[item['expected']],[item['actual']],[item['status']]]
 for c,ts in zip(row.findall('w:tc',N),values):cell(c,ts)
 detail.append(row)
for row in sum_rows[1:]:summary.remove(row)
for g in groups:
 row=deepcopy(sum_rows[1])
 for c,t in zip(row.findall('w:tc',N),[g['id'],g['title'],str(g['count']),str(g['count']),'0']):cell(c,[t])
 summary.append(row)
total=deepcopy(sum_rows[-1])
for c,t in zip(total.findall('w:tc',N),['Tổng cộng','-','38','38','0']):cell(c,[t])
summary.append(total)
for table in [scenarios,detail,summary]:
 for el in table.iter():
  for k in list(el.attrib):
   if k.endswith('}paraId') or k.endswith('}textId'):del el.attrib[k]
prose={
1499:'Kiểm thử nhằm đánh giá NextCode có đáp ứng yêu cầu chức năng và các quy trình nghiệp vụ đã trình bày ở Chương 1, Chương 3 hay không. Việc lựa chọn tập trung vào những tình huống đại diện cho hoạt động của người học và người quản lý:',
1500:'•Kiểm tra quá trình tạo tài khoản, tìm khóa, đăng ký, thanh toán, học tập và nhận chứng chỉ.',
1501:'•Kiểm tra nghiệp vụ biên soạn, xét duyệt khóa học, quản lý người dùng, đơn hàng, mã giảm giá và xử lý vi phạm.',
1502:'•Kiểm tra những ràng buộc quan trọng như điều kiện mở bài, quyền thao tác, hạn mức giảm giá và việc cấp quyền học sau thanh toán.',
1503:'•Ghi nhận kết quả, sai lệch và giới hạn kiểm thử để đánh giá đúng mức độ đáp ứng của hệ thống.',
1508:'Phạm vi được tổ chức thành 21 nhóm nghiệp vụ, bao quát 25 trường hợp sử dụng đã đặc tả ở Chương 1. Bảng chi tiết trình bày 38 trường hợp đại diện cho luồng hợp lệ, điều kiện từ chối và những ràng buộc có ảnh hưởng trực tiếp đến nghiệp vụ. Các kiểm thử kỹ thuật ở mức thành phần được lưu trong hồ sơ bằng chứng, không tách thành từng dòng riêng trong luận văn.',
1517:'Các chức năng được lựa chọn theo danh mục trường hợp sử dụng tại Bảng 1.2 và các luồng xử lý chính. Những thao tác có cùng mục đích nghiệp vụ được kiểm tra trong cùng nhóm; các tình huống có điều kiện và kết quả khác biệt vẫn được phân biệt trong bảng chi tiết:',
1518:'•Đăng ký, xác minh tài khoản, đăng nhập, duy trì phiên, đăng xuất và khôi phục mật khẩu (UC01, UC02, UC03).',
1519:'•Cập nhật thông tin được phép trong hồ sơ, ảnh đại diện và đổi mật khẩu (UC04).',
1520:'•Xem thông báo và đánh dấu đã đọc theo tài khoản (UC05).',
1521:'•Tìm kiếm, lọc, sắp xếp và xem chi tiết khóa học theo quyền truy cập (UC06).',
1522:'•Đăng ký khóa miễn phí và khởi tạo tiến độ học tập (UC08).',
1523:'•Đặt mua khóa Pro, áp dụng mã giảm giá, thanh toán, hủy đơn và tiếp nhận thanh toán đến muộn (UC09, UC10).',
1524:'•Học video theo ngưỡng 60%, xác nhận bài đọc, đạt trắc nghiệm theo điều kiện và mở bài học tiếp theo (UC11, UC12).',
1525:'•Ghi nhận hoàn thành, cấp chứng chỉ, xem danh sách, tra cứu công khai và tải chứng chỉ (UC07, UC13).',
1526:'•Gửi, cập nhật đánh giá và kiểm tra điều kiện được đánh giá (UC14).',
1527:'•Hỏi đáp, báo cáo nội dung và xử lý vi phạm theo thẩm quyền, gồm nhắc nhở, cấm bình luận hoặc khóa tài khoản (UC15, UC16, UC21).',
1528:'•Tạo khóa, phân công giảng viên, biên soạn chương, bài, học liệu và trắc nghiệm; xét duyệt và công bố khóa học (UC17, UC18, UC19).',
1529:'•Theo dõi học viên và tiến độ theo khóa được phép quản lý (UC20).',
1530:'•Tra cứu lịch sử cá nhân, quản lý đơn hàng và xác nhận thanh toán thủ công theo quyền (UC10, UC22).',
1531:'•Tạo tài khoản quản lý, khóa, mở khóa và phân quyền người dùng (UC23).',
1532:'•Tra cứu bằng chatbot trong phạm vi dữ liệu được phép, có đối chiếu nguồn (UC24).',
1533:'•Tạo chương trình, phát hành mã, kiểm tra điều kiện áp dụng, hạn mức, thùng rác và khôi phục mã giảm giá (UC25).',
1534:'•Các yêu cầu về quyền truy cập và tính toàn vẹn dữ liệu được kiểm tra ngay trong nghiệp vụ liên quan. Kiểm tra bố cục, phân trang và xử lý truyền dữ liệu được lưu bổ sung trong hồ sơ kỹ thuật.',
1540:'–Chuẩn bị tài khoản theo vai trò, khóa học và dữ liệu riêng cho từng nhóm. Cơ sở dữ liệu kiểm thử được tách khỏi dữ liệu đang sử dụng.',
1541:'–Các dịch vụ gửi email, thanh toán và AI được mô phỏng khi cần để không phát sinh thư, giao dịch hoặc chi phí ngoài dự kiến.',
1543:'–Đối chiếu yêu cầu và chọn những tình huống phản ánh trực tiếp luồng nghiệp vụ, điều kiện từ chối và rủi ro quan trọng.',
1544:'–Gắn mỗi kịch bản với mã Use Case; một kịch bản có thể gồm nhiều trường hợp cùng chức năng.',
1545:'–Chuẩn bị điều kiện, dữ liệu, thao tác và kết quả mong đợi cho từng trường hợp.',
1546:'–Kết hợp kiểm thử quy tắc bằng dữ liệu mô phỏng, kiểm tra tích hợp qua HTTP và thao tác trên trình duyệt. HTTP là cách gửi yêu cầu đến máy chủ để kiểm tra phản hồi cùng dữ liệu được lưu.',
1547:'–Đối chiếu kết quả thực nhận, kiểm tra dữ liệu và lưu nhật ký hoặc ảnh làm bằng chứng. Không xem kiểm thử quy tắc là bằng chứng đã thao tác toàn bộ giao diện.',
1548:'–Tổng hợp kết quả theo nhóm nghiệp vụ; giữ lại sai lệch và kiểm tra lại sau khi có thay đổi liên quan.',
1570:'•Bằng chứng gồm kết quả tự động, nhật ký yêu cầu, dữ liệu đối chiếu và ảnh trình duyệt, có ánh xạ đến từng trường hợp đại diện.',
1580:'–Máy chủ sử dụng Node.js và NestJS; giao diện sử dụng Vue 3 và Vite.',
1581:'–MongoDB cục bộ lưu dữ liệu kiểm thử cách ly; Vitest chạy kiểm thử tự động.',
1582:'–Kiểm tra tích hợp gửi yêu cầu HTTP đến máy chủ thử và đối chiếu dữ liệu lưu thật. Kiểm thử quy tắc có sử dụng thành phần mô phỏng.',
1583:'–Trình duyệt Chrome/Chromium tự động được dùng cho những thao tác có bằng chứng giao diện; không mặc định mọi trường hợp đều đã kiểm thử qua trình duyệt.',
1584:'–Email được tiếp nhận trong môi trường thử, payOS được mô phỏng và không gọi AI thật. Các giới hạn này được ghi rõ khi đánh giá kết quả.',
1589:'Tài nguyên gồm đặc tả Use Case, mã nguồn, tài khoản theo vai trò, dữ liệu khóa học và các bằng chứng kiểm thử. Mỗi nhóm sử dụng dữ liệu riêng; các ký hiệu dưới đây chỉ thể hiện vai trò trong kịch bản, không yêu cầu dùng chung một bản ghi giữa mọi bộ kiểm tra:',
1590:'•DK01: dữ liệu đăng ký mới và mã xác minh tài khoản trong môi trường thử.',
1591:'•HV01: học viên thực hiện đăng ký, học tập, đánh giá, hỏi đáp và mua khóa.',
1592:'•HV02: học viên khác dùng để đối chiếu quyền truy cập và dữ liệu cá nhân.',
1593:'•GV01, GV02: giảng viên phụ trách và giảng viên không phụ trách khóa thử.',
1594:'•Kế toán: tài khoản dùng để đối chiếu phạm vi quản lý tài chính và tra cứu theo quyền.',
1595:'•QT01: quản trị viên thực hiện phân công, xét duyệt, quản lý người dùng và xử lý vi phạm.',
1596:'•Khóa thử gồm khóa miễn phí, khóa Pro, bài video 300 giây, bài đọc và bài có trắc nghiệm. Các mốc 179/180 giây và 6/10–7/10 câu đúng được dùng để kiểm tra điều kiện học tập.',
1597:'•Mã giảm giá thử có dữ liệu về thời hạn, phạm vi khóa, người nhận và hạn mức. Hình ảnh, tài liệu và dữ liệu thanh toán chỉ phục vụ kiểm chứng; tệp tải lên và cơ sở dữ liệu tạm được dọn sau kiểm tra.',
1622:'Bảng 4.3 trình bày 38 trường hợp đại diện, từ KT01 đến KT38, thuộc 21 kịch bản ở Bảng 4.2. Các biến thể có cùng mục đích được gộp trong một trường hợp; những điều kiện quan trọng về quyền, học tập, thanh toán và dữ liệu vẫn được nêu rõ. Cột kết quả thực nhận chỉ ghi những nội dung có bằng chứng, đồng thời phân biệt kiểm thử quy tắc, HTTP và trình duyệt.',
1635:'Bảng 4.4 tổng hợp 38 trường hợp đại diện thuộc 21 nhóm nghiệp vụ. Các trường hợp đều đạt trong phạm vi điều kiện và bước thực hiện đã mô tả. Kết quả bao quát 25 Use Case, nhưng không đồng nghĩa mọi biến thể của hệ thống hoặc mọi dịch vụ bên ngoài đã được kiểm chứng. Các sai lệch của kiểm tra mở rộng vẫn được giữ riêng dưới đây.',
1636:'Bộ kiểm thử tự động chạy lại có 203 kết quả đạt, gồm 177 ở máy chủ và 26 ở giao diện, không có kiểm thử thất bại hoặc bỏ qua. Trong bộ máy chủ có 17 kiểm thử tích hợp MongoDB; các ca này đã nằm trong số 177. Những phép kiểm tra HTTP, dữ liệu và trình duyệt bổ sung được lưu riêng, không cộng vào số 203 hoặc coi là 38 trường hợp khác.',
1637:'Kết quả kiểm tra bổ sung xác nhận các nghiệp vụ biên soạn, xét duyệt và công bố khóa, cập nhật hồ sơ cùng ảnh đại diện, đánh giá khóa và xử lý vi phạm. Thời hạn cấm bình luận 24 giờ, 7 ngày và việc khóa tài khoản được đối chiếu với dữ liệu lưu. Kiểm tra học tập ghi nhận 179/300 giây chưa đủ ngưỡng xem, 180/300 giây đạt; bài mười câu có 6 câu đúng chưa đạt và 7 câu đúng đạt yêu cầu.',
1638:'Hai lỗi trước đây về thông báo thanh toán đồng thời và thu hồi phiên sau đổi mật khẩu đã được kiểm tra lại theo các bước đại diện ở KT12 và KT06. Thông báo lặp không tạo thêm giao dịch hoặc quyền học; dữ liệu tiến độ đã có được giữ nguyên. Đổi mật khẩu hợp lệ thu hồi mã làm mới cũ, xóa trạng thái đăng nhập ở trình duyệt và yêu cầu đăng nhập lại. Mã truy cập đã cấp còn hiệu lực đến khi hết hạn.',
1639:'Ngoài các bước đại diện của KT06, kiểm tra mở rộng vẫn ghi nhận hai sai lệch: yêu cầu làm mới bắt đầu trước đổi mật khẩu có thể tiếp tục tạo phiên sau bước thu hồi; thiết bị gửi lại mã đã thu hồi có thể khiến phiên vừa đăng nhập lại cũng bị thu hồi. Hai tình huống đã thực hiện này không đạt và chưa được khắc phục trong đợt điều chỉnh báo cáo. Chúng không bị xóa khỏi hồ sơ hoặc xem là đạt khi gộp các trường hợp.',
1640:'Email thực nhận, giao dịch ngân hàng/payOS thật và chất lượng trả lời của AI thật chưa được đánh giá. Kiểm tra biên soạn đã lưu liên kết video và tải tài liệu TXT, chưa xác minh tải lên video hoàn chỉnh hoặc phát video thực tế. Kiểm tra 7 ngày đối chiếu thời hạn được lưu, không chờ đủ 7 ngày vận hành. Khả năng chịu tải, thiết bị di động thật, sao lưu và phục hồi vận hành cần được đánh giá thêm.',
1641:'Hồ sơ tại docs/report-work/20261210-ch4-business lưu ánh xạ từ 83 trường hợp trước đến bộ đại diện hiện tại, kết quả tự động, kiểm tra HTTP bổ sung và tài liệu tham khảo cách trình bày. Các bằng chứng trước đó ở thư mục kiểm thử cùng ngày được giữ nguyên. Những kiểm tra chi tiết về mã phiên, phân trang, truyền dữ liệu, dự phòng dịch vụ và tương thích dữ liệu cũ tiếp tục có giá trị kỹ thuật, nhưng không được liệt kê thành các trường hợp nghiệp vụ riêng trong bảng.'
}
for i,t in prose.items():assert start<i<end;put(original[i],t)
# Introduce the scenario grouping without touching captions, bookmarks or headings.
p=deepcopy(original[1517]);put(p,'Bảng 4.2 gồm 21 kịch bản theo nhóm chức năng, liên kết với các Use Case ở Chương 1. Mỗi kịch bản chỉ rõ các trường hợp chi tiết và số lượng tương ứng; tổng cộng có 38 trường hợp đại diện.');b.insert(b.index(original[1616]),p)
for el in p.iter():
 for k in list(el.attrib):
  if k.endswith('}paraId') or k.endswith('}textId'):del el.attrib[k]
for i,e in enumerate(original):
 if i<start or i>=end:assert shape(e)==snap[i],i
src=E.fromstring(ZipFile(P/'source.docx').read('word/document.xml'))
for path in ['.//w:tblPr','.//w:tblGrid','.//w:drawing','.//w:sectPr']:
 assert [shape(e) for e in src.xpath(path,namespaces=N)]==[shape(e) for e in r.xpath(path,namespaces=N)],path
assert [tx(e) for e in src.xpath('.//w:p[w:pPr/w:pStyle]',namespaces=N)]==[tx(e) for e in r.xpath('.//w:p[w:pPr/w:pStyle]',namespaces=N)]
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for inf in infos:z.writestr(inf,parts[inf.filename])
audit=[]
reasons={5:'Biến thể kiểm tra bí mật mã làm mới, giữ ở kiểm thử bảo mật thành phần.',6:'Phát hiện tái sử dụng mã làm mới và xử lý phiên được lưu riêng, gồm các sai lệch còn tồn tại.',8:'Cách lưu bản băm là chi tiết triển khai bảo mật, không phải một luồng thao tác độc lập.',9:'Gom yêu cầu làm mới đồng thời là chi tiết xử lý mạng phía giao diện.',40:'Phản hồi lịch sử đến muộn là kiểm tra kỹ thuật của danh sách, được giữ trong hồi quy.',55:'Tương thích dữ liệu cũ và trường xóa mềm được giữ trong hồ sơ hồi quy dữ liệu.',62:'Chuyển dịch vụ AI dự phòng và hủy yêu cầu là kiểm tra kỹ thuật; AI thật chưa đánh giá.',63:'Giải mã luồng dữ liệu chatbot là kiểm tra giao tiếp, không tách thành nghiệp vụ riêng.',65:'Phân trang giao diện là kiểm tra thành phần dùng chung, tránh lặp với nghiệp vụ tra cứu.',69:'Bố cục nhiều độ rộng màn hình được giữ làm bằng chứng giao diện, không tính một nghiệp vụ riêng.'}
for old in old_cases:
 number=int(old['id'][2:]);mapped=[c['id'] for c in cases if number in c['old']]
 assert mapped or number in reasons,(number,old)
 audit.append(old|{'new_cases':mapped,'decision':'Gộp hoặc diễn đạt lại theo nghiệp vụ' if mapped else 'Giữ ở hồ sơ kiểm thử kỹ thuật','reason':'Giữ điều kiện và kết quả cần thiết trong luồng nghiệp vụ tương ứng; không giữ ca nhỏ lẻ riêng.' if mapped else reasons[number]})
(P/'audit-83.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2),encoding='utf8')
(P/'validation.json').write_text(json.dumps({'old':83,'representative':38,'scenarios':21,'use_cases':25,'passed_selected':38,'extended_failures_retained':2,'technical_only_old_cases':len([x for x in audit if not x['new_cases']]),'outside_chapter4_preserved':True,'table_properties_preserved':True,'source_md5':hashlib.md5((P/'source.docx').read_bytes()).hexdigest()},ensure_ascii=False,indent=2),encoding='utf8')
print('Built 38 cases in 21 scenarios; reviewed all 83 old cases. Other chapters and table layout unchanged.')
