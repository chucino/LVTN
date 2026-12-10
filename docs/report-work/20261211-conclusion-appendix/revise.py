from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from lxml import etree as E
from copy import deepcopy
import json
P=Path(__file__).parent;N={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'};W='{'+N['w']+'}'
def tx(e):return ''.join(e.xpath('.//w:t/text()',namespaces=N))
def put(p,t):
 ts=p.xpath('.//w:t',namespaces=N);assert ts
 if len(ts)>1 and 0<len(ts[0].text or '')<65 and t.startswith(ts[0].text) and ts[0].getparent().find('w:rPr/w:b',N) is not None:
  ts[1].text=t[len(ts[0].text):]
  for x in ts[2:]:x.text=''
 elif len(ts)>1 and (ts[0].text or '').endswith(':') and len(ts[0].text)<65 and ':' in t:
  lead,tail=t.split(':',1);ts[0].text=lead+':';ts[1].text=tail
  for x in ts[2:]:x.text=''
 else:
  ts[0].text=t
  for x in ts[1:]:x.text=''
 for x in ts:x.set('{http://www.w3.org/XML/1998/namespace}space','preserve')
def clone(p,t):
 p=deepcopy(p)
 for x in p.xpath('.//w:bookmarkStart|.//w:bookmarkEnd',namespaces=N):x.getparent().remove(x)
 for e in p.iter():
  for k in list(e.attrib):
   if k.endswith('}paraId') or k.endswith('}textId'):del e.attrib[k]
 assert not p.xpath('.//w:sectPr|.//w:fldChar|.//w:drawing',namespaces=N)
 put(p,t);return p
with ZipFile(P/'source.docx') as z:infos=z.infolist();parts={i.filename:z.read(i.filename) for i in infos}
r=E.fromstring(parts['word/document.xml']);b=r.find('w:body',N);old=list(b)
edits={
1672:'Việc phân tích đã làm rõ trách nhiệm của học viên, giảng viên, quản trị viên và kế toán cùng các điều kiện chuyển tiếp giữa những công việc liên quan. Đặc tả yêu cầu, sơ đồ trường hợp sử dụng, sơ đồ lớp và các luồng xử lý tạo cơ sở để cài đặt thống nhất quy tắc công bố khóa học, quyền tham gia, hoàn thành bài và xử lý thanh toán.',
1685:'Chatbot có thể hiểu chưa đúng câu hỏi. Câu trả lời do máy chủ định dạng từ nguồn đã kiểm chứng; ngữ cảnh được lưu có thời hạn. Chất lượng hỗ trợ với dịch vụ AI thật chưa được đánh giá đầy đủ qua sử dụng thực tế.',
1691:'Nâng cao khả năng bảo mật: Bảo vệ học liệu bằng kiểm soát truy cập tệp và liên kết video có thời hạn; cải thiện xác minh quá trình học. Hoàn thiện thu hồi phiên khi đổi mật khẩu, xử lý yêu cầu làm mới đồng thời và mã cũ gửi lại.',
1734:'Mở website, tra cứu khóa học và xem thông tin chi tiết. Nếu chưa có tài khoản, chọn đăng ký, cung cấp thông tin theo biểu mẫu và nhập mã xác minh gửi đến email. Khi xác minh thành công, tài khoản được kích hoạt và hệ thống cấp phiên để người dùng tiếp tục sử dụng.',
1737:'Mở khóa trong mục “Khóa học của tôi” và học theo thứ tự bài được mở. Với bài có video, cần đạt tối thiểu 60% thời lượng rồi làm trắc nghiệm nếu có. Bài không có video nhưng có trắc nghiệm được làm kiểm tra ngay; chỉ bài không có cả video lẫn trắc nghiệm mới dùng nút “Hoàn thành bài học”. Bài một câu cần trả lời đúng; bài nhiều câu cần đúng ít nhất 70%. Kiểm tra tiến độ sau khi hoàn thành và sử dụng phần hỏi đáp trong phạm vi được phép.',
1748:'2.3. Đối với quản trị viên và kế toán',
1749:'Quản trị viên đăng nhập, tạo khóa nền và phân công giảng viên. Kiểm tra nội dung khóa chờ duyệt để phê duyệt hoặc từ chối kèm lý do; sử dụng thao tác ẩn, hiện khóa theo trạng thái được phép.',
1750:'Quản trị viên quản lý tài khoản và xử lý báo cáo vi phạm thuộc tuyến quản trị. Trước khi áp dụng biện pháp xử lý, kiểm tra nội dung, lịch sử liên quan và phạm vi ảnh hưởng của quyết định.',
1751:'Quản trị viên mở quản lý mã giảm giá, tạo chương trình, thiết lập chính sách rồi phát hành mã. Kiểm tra thời gian, khóa áp dụng, hạn mức và đối tượng nhận trước khi kích hoạt. Chương trình hoặc mã được khôi phục từ thùng rác cần được xem xét và bật lại khi phù hợp.',
1752:'Quản trị viên và kế toán theo dõi đơn hàng, giao dịch, đồng bộ và xác nhận thanh toán thủ công theo quyền, điều kiện của đơn. Với đơn cần đối soát, kiểm tra khoản tiền và lịch sử lượt mã; không suy ra quyền học chỉ từ ảnh chuyển khoản hoặc trạng thái trên trình duyệt.',
}
for i,t in edits.items():put(old[i],t)
new_limit='Thu hồi phiên còn hai sai lệch ở mục 4.5: làm mới đồng thời với đổi mật khẩu có thể duy trì phiên cũ; gửi lại mã cũ có thể thu hồi phiên vừa đăng nhập lại. Mã truy cập đã cấp còn hiệu lực đến khi hết hạn.'
old[1683].addnext(clone(old[1683],new_limit))
password='Trong hồ sơ, có thể cập nhật thông tin được phép hoặc đổi mật khẩu bằng mật khẩu hiện tại. Nếu quên mật khẩu, chọn khôi phục ở trang đăng nhập và đặt lại bằng mã xác minh gửi qua email. Sau khi đổi hoặc đặt lại thành công, đăng nhập bằng mật khẩu mới. Cách xử lý phiên cũ được nêu tại mục 3.4.11.'
old[1738].addnext(clone(old[1738],password))
# Synchronize the existing appendix heading in navigation without changing style.
nav_edits=0
for p in r.xpath('//w:p[w:hyperlink]',namespaces=N):
 h=p.find('w:hyperlink',N);ts=h.xpath('.//w:t',namespaces=N)
 if ts and ts[0].text=='2.3. Đối với quản trị viên':ts[0].text=edits[1748];nav_edits+=1
assert nav_edits==1,nav_edits
parts['word/document.xml']=E.tostring(r,xml_declaration=True,encoding='UTF-8',standalone=True)
with ZipFile(P/'LUANVAN.docx','w',ZIP_DEFLATED) as z:
 for i in infos:z.writestr(i,parts[i.filename])
(P/'edits.json').write_text(json.dumps({'edited_paragraphs':edits,'added_limitation':new_limit,'added_password_guide':password,'bibliography':'unchanged','code':'unchanged'},ensure_ascii=False,indent=2),encoding='utf8')
print('Edited',len(edits),'paragraphs; added 2 paragraphs; updated 1 existing navigation title.')
