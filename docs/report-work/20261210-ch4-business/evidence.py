from pathlib import Path
import json
P=Path(__file__).parent
def read(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def save(name,v):(P/name).write_text(json.dumps(v,ensure_ascii=False,indent=2),encoding='utf8')
cases=read(P/'cases.json');old={x['id']:x for x in read(P.parent/'20261210-ch4-execution/case-evidence-map.json')}
flat=[]
for filename in ['server.json','client.json']:
 run=read(P/filename)
 for f in run['testResults']:
  for t in f['assertionResults']:flat.append({'source':f['name'].replace('\\','/').split('/LVTN/')[-1],'title':t['title'],'status':t['status'],'file':filename})
runtime={}
for folder in ['extended','additional','boundary']:
 for x in read(P/folder/'results.json')['results']:runtime[x['id']]=x|{'file':folder+'/results.json'}
maps=[]
for c in cases:
 refs=[]
 for oid in c['old']:
  for ref in old[f'KT{oid:02}']['evidence']:
   if 'source' in ref and 'title' in ref:
    matches=[x for x in flat if x['source']==ref['source'] and x['title']==ref['title']]
    assert len(matches)==1,(c['id'],ref)
    if matches[0] not in refs:refs.append(matches[0])
   if ref.get('checkpoint') in runtime:
    x=runtime[ref['checkpoint']];r={'checkpoint':x['id'],'file':x['file'],'status':x['status']}
    if r not in refs:refs.append(r)
   elif ref.get('level','').startswith('HTTP/browser'):
    r={'file':'../20261210-ch4-execution/browser/results.json','checkpoint':ref['checkpoint'],'status':'passed','note':'Earlier HTTP/browser evidence; retained with its original run.'}
    if r not in refs:refs.append(r)
 for key in c['evidence']:
  if key.startswith('browser:'):
   r={'file':'../20261210-ch4-execution/browser/results.json','checkpoint':key.split(':')[1],'status':'passed','note':'Earlier browser run; not relabeled as a new run.'}
  else:
   x=runtime[key];assert x['status']=='passed',(c['id'],key)
   r={'file':x['file'],'checkpoint':key,'status':x['status']}
  if r not in refs:refs.append(r)
 assert refs,c['id']
 maps.append({'id':c['id'],'scenario':c['scenario'],'use_cases':c['req'],'title':c['title'],'old_ids':[f'KT{x:02}' for x in c['old']],'assessment':c['status'],'evidence':refs})
save('case-evidence-map.json',maps)
save('execution-summary.json',{'representative':38,'scenarios':21,'mapped_use_cases':25,'selected_passed':38,'automatic':{'server_passed':177,'client_passed':26,'total':203,'failed':0,'skipped':0},'new_business_checks':[{k:x[k] for k in ['id','status','file','observed']} for key,x in runtime.items() if key.startswith('B')],'extended_failures_retained':[{k:runtime[key][k] for k in ['id','status','file','error','observed']} for key in ['KT75-refresh-in-flight','KT75-stale-after-new-login']],'first_combined_run_limit':'B01 and B02 initially reached the login rate limit after earlier checks. They were rerun in a separate disposable application instance with normal rate limits unchanged; both passed. Original 429 results remain archived.','external_limits':['Real SMTP delivery','Real banking/payOS transactions','Live AI quality','Complete video upload and playback','Load and physical mobile device tests','Operational backup and restore'],'application_sources_modified':False,'reference':'B2303801_LVTN.pdf, chapter 3, physical pages 142–164: 18 scenarios and 40 cases; organization/style only, no business content copied.'})
lines=['RÀ SOÁT PHẦN KIỂM THỬ NEXTCODE — 10/12/2026','',
'Báo cáo được tổ chức lại thành 21 nhóm nghiệp vụ, 38 trường hợp đại diện, liên kết đủ 25 Use Case. Số lượng được xác định theo các mục tiêu riêng biệt trong dự án, không lấy 40 của tài liệu tham khảo làm chỉ tiêu.',
'73 trường hợp cũ được gộp hoặc diễn đạt lại trong các nghiệp vụ tương ứng; 10 trường hợp thuần kỹ thuật giữ ở hồ sơ hồi quy. Không xóa kiểm thử tự động hoặc sửa chương trình.',
'Từng trường hợp cũ và quyết định: xem audit-83.json. Mã mới, bước, kết quả và điều kiện: cases.json. Bằng chứng theo mã mới: case-evidence-map.json.',
'203 kiểm thử tự động đạt được thống kê riêng với 38 trường hợp đại diện. Kiểm thử quy tắc có mô phỏng không được xem là toàn bộ luồng đã chạy qua trình duyệt.',
'Hai sai lệch mở rộng về phiên vẫn có kết quả không đạt, được giữ trong execution-summary.json và mục 4.5; không tính là đạt hoặc loại bỏ bằng chứng khi rút gọn.',
'Hồ sơ không bổ sung khả năng sửa email: chức năng hồ sơ hiện chỉ cho sửa những trường đã được hỗ trợ. Cấm 24 giờ/7 ngày được xác minh qua thời hạn lưu và phản hồi, không chờ đủ 7 ngày. Bài một câu phải đúng; bài nhiều câu cần >=70%.',
'Các kiểm tra B01/B02 lần đầu gặp giới hạn đăng nhập do chạy chung quá nhiều tình huống. Lần chạy riêng vẫn giữ nguyên giới hạn của ứng dụng và đã đạt; xem additional/results.json. Không sửa nguồn để bỏ qua hạn chế.',
'Tài liệu tham khảo chỉ được dùng để tham khảo tổ chức và văn phong. Bản sao báo cáo trước sửa nằm tại source.docx trong thư mục làm việc, không đưa vào ZIP bằng chứng.',
'', 'ĐỐI CHIẾU 83 TRƯỜNG HỢP CŨ:']
for a in read(P/'audit-83.json'):lines.append(a['id']+' — '+a['title']+' → '+(', '.join(a['new_cases']) or 'Hồ sơ kỹ thuật')+'. '+a['reason'])
(P/'RA_SOAT.txt').write_text('\n'.join(lines),encoding='utf8')
print('Evidence mapped for all 38 cases; every one of the former 83 has a recorded decision.')
