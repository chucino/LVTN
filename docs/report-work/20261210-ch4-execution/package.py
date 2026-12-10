from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import json,hashlib
P=Path(__file__).parent;root=P.parents[2]
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def save(name,obj):(P/name).write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf8')
server=read(P/'server-current.json');client=read(P/'client-current.json');ext=read(P/'extended/results.json')
assert (server['numPassedTests'],client['numPassedTests'])==(171,26)
assert server['numFailedTests']==client['numFailedTests']==server['numPendingTests']==client['numPendingTests']==0
flat=[]
for run in [server,client]:
 for f in run['testResults']:
  for i,t in enumerate(f['assertionResults'],1):flat.append({'source':f['name'].replace('\\','/').split('/LVTN/')[-1],'index':i,'title':t['title'],'status':t['status']})
old=read(P.parent/'20261208-chapter4-review/case-evidence-map.json');mapping=read(P/'case-mapping.json');cases=read(P/'final-cases.json');emap={x['id']:x for x in ext['results']}
old['KT10']=[{'source':'client/src/stores/auth.store.test.ts','title':'finishes boot as a guest on refresh rejection instead of waiting indefinitely'}]
evidence=[];unmatched=[]
extras={3:['M01'],11:['M13'],12:['M13'],23:['EX-video'],35:['EX-underpay'],43:['EX-price'],46:['EX-switch'],47:['EX-duplicate-race'],60:['EX-upload']}
for m,c in zip(mapping,cases):
 refs=[]
 if m['old']:
  for x in old.get(f"KT{m['old']:02}",[]):
   if 'title' not in x:continue
   found=[t for t in flat if t['title']==x['title'] and t['source']==x['source']]
   if not found:unmatched.append([m['id'],x]);continue
   refs.append(found[0]|{'result_file':'client-current.json' if x['source'].startswith('client/') else 'server-current.json'})
  if m['old']>=62:refs.append({'result_file':'browser/results.json','checkpoint':m['old']-61,'level':'HTTP/browser; isolated MongoDB; payOS stub'})
  for ex in extras.get(m['old'],[]):refs.append({'result_file':'extended/results.json','checkpoint':ex,'status':emap[ex]['status']})
 else:refs.append({'result_file':'extended/results.json','checkpoint':m['new'],'status':emap[m['new']]['status']})
 assert refs,m['id']
 evidence.append(m|{'assessment':c['values'][6][0],'evidence':refs,'note':'References identify current-run evidence. Split cases select relevant assertions from the same source group; a group is not a count of representative cases.'})
assert not unmatched,unmatched
save('case-evidence-map.json',evidence)
changed=[3,11,12,25,35,38,43,46,47,56,60]
save('case-changes.json',{'original_cases':66,'final_cases':83,'unchanged_content_old_ids':[f'KT{i:02}' for i in range(1,67) if i not in changed+[18,39,57]],'revised_old_ids':[f'KT{i:02}' for i in changed],'split_old_ids':{'KT18':['KT18','KT19'],'KT39':['KT40','KT41'],'KT57':['KT59','KT60','KT61']},'added_ids':[f'KT{i}' for i in range(71,84)],'removed':[],'merged':[],'renumbering':'See case-mapping.json. IDs shown as old unless stated otherwise.','rationale':'The three splits separate independent purposes previously sharing one result. The 13 additions cover distinct missing business flows or security boundaries; no target count was imposed.'})
race=emap['EX-duplicate-race']['observed']['attempts']
save('execution-summary.json',{'date':'2026-12-10','representative':{'total':83,'passed':81,'failed':2,'failed_ids':['KT49','KT75']},'vitest':{'server':171,'client':26,'total':197,'server_mongodb_integration_included':15,'failed':0,'skipped':0},'browser_http_previous_KT62_to_KT66':{'new_ids':['KT66','KT67','KT68','KT69','KT70'],'checkpoints_passed':5},'new_flow_checkpoints':{'total':13,'passed':12,'failed':['M05']},'extended_checkpoints':[{'id':x['id'],'status':x['status']} for x in ext['results']],'concurrency_reproduction':{'attempts':len(race),'attempts_with_callback_error':sum(any(c['status']=='rejected' for c in x['callbacks']) for x in race),'all_one_enrollment_one_transaction':all(x['enrollments']==1 and x['transactions']==1 for x in race)},'external':ext['external'],'limits':['No real bank/payOS transactions','No actual SMTP delivery','No live AI response quality','Video progress HTTP checked; full video playback not checked','No production load, physical mobile device, operational backup/restore tests'],'source_code_modified':False,'after_fix_results':None})
save('defects.json',[
 {'case':'KT75','priority':'High: security requirement','cause':'Profile changePassword updates password without revoking refresh sessions. resetPassword does revoke refresh sessions; those are separate paths.','observed':emap['M05'],'impact':'Both current and other-device refresh sessions remain usable; old access JWT stays usable within its lifetime.','proposal':'After successful password change revoke all refresh sessions and require login again on current/other devices. If immediate access-token invalidation is required, validate session/security version per request. Back up and follow change control before a separately authorized code change.','regression':['change password correct/incorrect current password','two devices refresh/access behavior','reset password','login/logout','session refresh rotation/reuse','role change'],'fixed':False},
 {'case':'KT49','priority':'Payment processing reliability','cause':'Concurrent read-then-create of real enrollment can collide on the student/course unique index. Prior mocked enrollment missed this.','observed':emap['EX-duplicate-race'],'impact':'Database preserves one enrollment and one successful transaction, but one callback can fail. No duplicate enrollment observed.','proposal':'Make enrollment grant safe to repeat under concurrency; atomically create or validate/reuse existing enrollment on unique conflict. Re-run parallel callback/underpayment/refund-coupon-state regressions after an authorized fix.','fixed':False}
])
before=read(P/'source-hashes-before.json');changes=[]
for f,h in before.items():
 actual=hashlib.sha256((root/f).read_bytes()).hexdigest()
 if actual!=h:changes.append(f)
assert not changes,changes
save('source-preservation.json',{'verified':True,'files_checked':len(before),'changes':changes})
note='''ĐỢT KIỂM THỬ VÀ CẬP NHẬT CHƯƠNG 4 — 10/12/2026

83 trường hợp đại diện: 81 Đạt, 2 Không đạt (KT49, KT75).
197 kiểm thử tự động hiện có đều đạt (171 máy chủ, trong đó có 15 MongoDB; 26 giao diện).
Năm mốc HTTP/trình duyệt của KT62–KT66 cũ (KT66–KT70 mới) chạy lại thành công.
13 nghiệp vụ bổ sung đã chạy, gồm 12 đạt và đổi mật khẩu không đạt.
Các phép kiểm tra bổ sung về xử lý thanh toán đồng thời tái hiện lỗi với dịch vụ cấp quyền học thật; xem execution-summary.json và extended/results.json.
Các con số của ba nhóm trên không cộng gộp với nhau.

Không chỉnh sửa mã nguồn ứng dụng. Chỉ thêm kịch bản kiểm chứng và tài liệu trong docs/report-work. Đối chiếu 239 tệp nguồn trước/sau không có thay đổi; xem source-preservation.json.
Không có kết quả sau khắc phục vì chưa sửa chương trình. Yêu cầu thu hồi phiên sau đổi mật khẩu được giữ nguyên.
Chỉ dùng dữ liệu tổng hợp trong MongoDB cách ly có tiền tố nextcode_report_qa_/nextcode_coupon_test_; dọn sau khi chạy. Email chỉ tiếp nhận trong bộ nhớ, thanh toán mô phỏng và AI tắt. Không gửi tiền hoặc thư thật.

Tệp chính:
- case-mapping.json: mã cũ/mới và yêu cầu/kịch bản.
- case-changes.json: giữ/chỉnh/tách/bổ sung.
- case-evidence-map.json: bằng chứng đợt hiện tại cho từng trường hợp đại diện.
- server-current.json, client-current.json: kết quả thực thi Vitest, có tên từng kiểm thử.
- browser/results.json, browser/*.png và metrics: HTTP/trình duyệt đợt hiện tại.
- extended/results.json: kết quả cuối cùng của bộ kiểm chứng nghiệp vụ, trace HTTP chỉ ghi đường dẫn/phương thức/trạng thái.
- extended/certificate.png, extended/downloads-*/: tra cứu/tải chứng chỉ; tệp PDF và ảnh dùng tài khoản/dữ liệu thử.
- defects.json: nguyên nhân, ảnh hưởng, đề xuất và kiểm thử cần chạy sau sửa.
- source.docx: bản sao báo cáo trước cập nhật, được lưu bên cạnh gói này trong thư mục làm việc.

Lịch sử hiệu chỉnh bộ kiểm chứng được giữ để đối chiếu:
Lần 1: assertion xác nhận thủ công đọc nhầm trường; sửa bộ kiểm chứng từ data sang rawPayload.
Lần 2: dữ liệu khóa học kiểm tra thanh toán thiếu bài học; bổ sung học liệu cho dữ liệu thử.
Lần 3: dữ liệu hợp lệ tái hiện lỗi trùng đăng ký khi xử lý đồng thời.
Lần 4: một lượt thử đồng thời không lỗi; đây là vấn đề phụ thuộc thời điểm, không phải bằng chứng đã sửa.
Lần cuối: tám lượt thử riêng biệt để kiểm tra đồng thời; giữ kết quả thất bại thực tế. Các lần hiệu chỉnh không được dùng làm kết quả Đạt của chương trình.

Giới hạn: không đánh giá giao dịch ngân hàng thật, email thực nhận, chất lượng AI thật, trải nghiệm phát video hoàn chỉnh, tải vận hành, thiết bị di động thật hoặc sao lưu/phục hồi triển khai.
Không đủ căn cứ lịch sử để xác định vì sao bộ cũ có đúng 66 ca như báo cáo tham khảo.
'''
(P/'README.txt').write_text(note,encoding='utf8')
zip_path=P/'Bang_chung_Chuong4_20261210.zip'
with ZipFile(zip_path,'w',ZIP_DEFLATED) as z:
 for f in sorted(P.rglob('*')):
  if not f.is_file() or f==zip_path:continue
  rel=f.relative_to(P)
  if rel.parts[0] in ['qa','final-qa'] or f.suffix=='.docx':continue
  z.write(f,str(rel))
print('Packaged:',zip_path.name,'bytes:',zip_path.stat().st_size,'cases:',len(evidence),'race errors:',sum(any(c['status']=='rejected' for c in x['callbacks']) for x in race))
