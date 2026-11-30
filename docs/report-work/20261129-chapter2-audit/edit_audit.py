from pathlib import Path
from zipfile import ZipFile
from lxml import etree as E
import json,re,html,hashlib
from copy import copy
R=Path(__file__).resolve().parent;SRC=R/'source-drive.docx';OUT=R/'LUANVAN_updated.docx'
B=R.parents[2]/'backup/docs/report-work/20261129-chapter2-audit/LUANVAN.docx.20261129-chapter2-audit.bak'
B.parent.mkdir(parents=True,exist_ok=True);B.write_bytes(SRC.read_bytes())
REPLACEMENTS={
'NextCode tích hợp Vuetify trong phần khởi tạo giao diện. Các trang sử dụng thành phần của thư viện để tổ chức biểu mẫu, hiển thị thông tin và tiếp nhận thao tác. Chẳng hạn, biểu mẫu đăng nhập cần trường nhập, nút gửi và vùng thông báo; trang quản lý cần bảng dữ liệu cùng hộp thoại cho các thao tác liên quan. Việc dùng thành phần chung giúp những công việc tương tự có cách sử dụng gần nhau.':
'Trong mã nguồn hiện tại, Vuetify được đăng ký tại bước khởi tạo ứng dụng và nạp phần định dạng của thư viện. Các biểu mẫu, bảng và hộp thoại của website được xây dựng bằng HTML và các thành phần Vue tự viết. Chưa có thành phần Vuetify được sử dụng trực tiếp trong các màn hình hiện tại.',
'Mã nguồn NextCode sử dụng Tailwind cùng Vuetify và CSS riêng. Vuetify cung cấp nhiều thành phần tương tác, còn Tailwind hỗ trợ điều chỉnh bố cục và hình thức của từng vùng nội dung. Việc kết hợp cần giữ cách đặt khoảng cách, màu và cỡ chữ nhất quán giữa các trang. Mức độ hiển thị tốt trên các thiết bị còn phụ thuộc thiết kế từng màn hình và việc kiểm tra thực tế.':
'Mã nguồn NextCode sử dụng Tailwind và CSS riêng để định dạng các thành phần Vue của giao diện. Tailwind hỗ trợ điều chỉnh bố cục và hình thức của từng vùng nội dung; các thành phần Vue tự viết tiếp nhận và xử lý tương tác. Việc kết hợp cần giữ cách đặt khoảng cách, màu và cỡ chữ nhất quán giữa các trang. Mức độ hiển thị tốt trên các thiết bị còn phụ thuộc thiết kế từng màn hình và việc kiểm tra thực tế.',
'Cung cấp thành phần tương tác và định dạng bố cục.':
'Tailwind CSS định dạng bố cục; Vuetify được đăng ký và nạp CSS khi khởi tạo giao diện.',
}
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';N={'w':W}
def q(s):return '{'+W+'}'+s
def text(p):return ''.join(t.text or '' for t in p.iter(q('t')))
with ZipFile(SRC) as z:
 raw=z.read('word/document.xml');matches=list(re.finditer(rb'<w:t(?=[\s>])[^>]*>(.*?)</w:t>',raw,re.S));edits=[]
 for old,new in REPLACEMENTS.items():
  hits=[m for m in matches if html.unescape(m.group(1).decode())==old];assert len(hits)==1,(old,len(hits))
  m=hits[0];edits.append((m.start(1),m.end(1),html.escape(new,quote=False).encode()))
 updated=raw
 for a,b,replacement in sorted(edits,reverse=True):updated=updated[:a]+replacement+updated[b:]
 root=E.fromstring(raw);newroot=E.fromstring(updated)
 # Only three text nodes may differ. All structure, formatting and other text
 # must be unchanged, including navigation, footnotes and other chapters.
 ts=list(root.iter(q('t')));nts=list(newroot.iter(q('t')));assert len(ts)==len(nts)
 differences=[]
 for i,(a,b) in enumerate(zip(ts,nts)):
  if a.text!=b.text:
   assert REPLACEMENTS[a.text]==b.text;differences.append(i);b.text=a.text
 assert len(differences)==3
 assert E.tostring(root)==E.tostring(newroot)
 with ZipFile(OUT,'w') as out:
  for info in z.infolist():out.writestr(copy(info),updated if info.filename=='word/document.xml' else z.read(info.filename))
 with ZipFile(OUT) as out:
  assert [n for n in z.namelist() if z.read(n)!=out.read(n)]==['word/document.xml']
sources={
'2.1':['src/main.ts','src/modules/courses/courses.controller.ts','client/src/services/http.ts'],
'2.2':['tsconfig.json','client/tsconfig.app.json','client/src/types/course.ts'],
'2.3.1':['client/package.json','client/src/main.ts','client/src/pages/public/LoginPage.vue'],
'2.3.2':['client/src/router/index.ts','client/src/pages/student/CourseLearningPage.vue'],
'2.3.3':['client/src/stores/auth.store.ts','client/src/router/index.ts'],
'2.3.4':['client/src/plugins/vuetify.ts','client/src/main.ts','client/src/style.css','client/src/pages/public/LoginPage.vue','client/src/pages/manage/ManageUsersPage.vue','client/src/components/manage/ManageActionDialog.vue'],
'2.3.5':['client/vite.config.ts','client/package.json'],
'2.3.6':['client/src/services/http.ts','client/src/stores/auth.store.ts'],
'2.4':['package.json','src/main.ts','src/app.module.ts','src/modules/courses/courses.module.ts','src/common/filters/http-exception.filter.ts','src/common/interceptors/transform.interceptor.ts','src/modules/auth/dto/register.dto.ts'],
'2.5':['src/database/database.module.ts','src/modules/courses/schemas/course.schema.ts','src/modules/enrollments/schemas/enrollment.schema.ts'],
'2.6':['src/modules/auth/auth.service.ts','src/modules/auth/auth.controller.ts','src/modules/auth/schemas/otp.schema.ts','src/common/guards/jwt-auth.guard.ts','src/common/guards/roles.guard.ts','src/app.module.ts','src/main.ts'],
'2.7':['src/modules/mail/mail.service.ts','src/modules/auth/auth.service.ts'],
'2.8':['src/modules/orders/payos.service.ts','src/modules/orders/orders.service.ts','src/modules/orders/orders.controller.ts'],
'2.9':['vitest.config.ts','src/modules/auth/auth.service.spec.ts','src/modules/orders/orders.service.spec.ts','src/main.ts','src/modules/courses/dto/course-query.dto.ts'],
'2.10':['package.json','client/package.json'],
}
vue_files=list((R.parents[2]/'client/src').rglob('*.vue'))
tags=[]
for p in vue_files:
 for t in re.findall(r'<\s*([A-Za-z][\w-]*)\b',p.read_text(encoding='utf-8')):
  if t.startswith('v-') or re.match(r'^V[A-Z]',t):tags.append((str(p),t))
assert not tags,tags
records=[]
for section,files in sources.items():
 records.append({'section':section,'result':'corrected Vuetify role' if section in ['2.3.4','2.10'] else 'retained unchanged','files':files})
checked=sorted({p for ps in sources.values() for p in ps})
assert all((R.parents[2]/p).exists() for p in checked),[p for p in checked if not (R.parents[2]/p).exists()]
result={'sections':records,'vue_files_scanned':len(vue_files),'direct_vuetify_component_tags':0,
 'replacements':[{'old':a,'new':b} for a,b in REPLACEMENTS.items()],
 'changed_text_nodes':3,'all_other_text_and_structure_preserved':True,
 'all_other_package_parts_preserved':True,'source_sha256':hashlib.sha256(SRC.read_bytes()).hexdigest(),
 'output_sha256':hashlib.sha256(OUT.read_bytes()).hexdigest(),
 'reviewed_file_hashes':{p:hashlib.sha256((R.parents[2]/p).read_bytes()).hexdigest() for p in checked}}
(R/'audit-evidence.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print('Replaced exactly 3 text nodes; all other text, formatting and package parts preserved.')
print('Vue files scanned:',len(vue_files),'Direct Vuetify component tags:',len(tags))
