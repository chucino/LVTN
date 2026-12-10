from pathlib import Path
P=Path(__file__).parent
s=(P.parent/'20261210-fix-review/review.mjs').read_text(encoding='utf8').replace('20261210-fix-review/extended','20261210-ch4-business/extended')
extra=r"""
 await check('B01-authoring-and-publication',async o=>{
  const I=await login(i.email),j=await user('otherteacher@business.test','INSTRUCTOR'),J=await login(j.email);
  const made=status(await req('/manage/courses',A,{title:'Biên soạn tích hợp',description:'Khóa học kiểm chứng nội dung',type:'PRO',level:'Người mới bắt đầu',price:600000,discountPrice:500000,instructorId:String(i._id)}),201);
  const id=made.data.id,base='/manage/courses/'+id;
  assert.equal((await C.findById(id)).status,'DRAFT');status(await req('/courses/'+id,null,undefined,'GET'),404);
  const forbidden=await req(base+'/chapters',J,{title:'Chương ngoài phạm vi'});assert.equal(forbidden.status,403);
  status(await req(base+'/chapters',I,{title:'Chương cơ bản'}),200);let c=await C.findById(id);const ch=String(c.chapters[0]._id);
  const f=new FormData();f.set('file',new Blob(['Tài liệu minh họa cho bài học.'],{type:'text/plain'}),'tai-lieu-qa.txt');
  const fr=await fetch(url+'/api/v1/uploads/files',{method:'POST',headers:{Authorization:'Bearer '+I.token},body:f});const fj=await fr.json();assert.equal(fr.status,201);const file=fj.data??fj;
  try{
   status(await req(base+'/chapters/'+ch+'/lessons',I,{title:'Bài kết hợp nội dung',content:'Nội dung bài đọc thử',videoUrl:'https://example.test/video-qa.mp4',duration:300,fileUrl:file.url,fileName:'tai-lieu-qa.txt'}),200);
   c=await C.findById(id);const l=String(c.chapters[0].lessons[0]._id),lp=base+'/chapters/'+ch+'/lessons/'+l;
   status(await req(lp+'/quiz-questions',I,{content:'Nội dung nào phù hợp với bài học?',options:['Phương án đúng','Phương án khác'],correctOption:0,explanation:'Đây là phương án đúng của dữ liệu thử.'}),200);
   status(await req(lp,I,{content:'Nội dung đã cập nhật'},'PATCH'),200);
   c=await C.findById(id);assert.equal(c.chapters[0].lessons[0].content,'Nội dung đã cập nhật');assert.equal(c.chapters[0].lessons[0].quizQuestions.length,1);assert.equal(c.chapters[0].lessons[0].fileUrl,file.url);assert.equal(c.chapters[0].lessons[0].duration,300);
   const fetched=await fetch(url+file.url);assert.equal(fetched.status,200);assert((await fetched.text()).includes('Tài liệu minh họa'));
   status(await req(base+'/submit',I,{}),200);assert.equal((await C.findById(id)).status,'PENDING');
   assert([403,409].includes((await req(lp,I,{content:'Không được lưu'},'PATCH')).status));
   status(await req(base+'/reject',A,{reason:'Cần bổ sung nội dung minh họa.'}),200);assert.equal((await C.findById(id)).status,'DRAFT');
   status(await req(base+'/submit',I,{}),200);status(await req(base+'/approve',A,{}),200);status(await req('/courses/'+id,null,undefined,'GET'),200);
   status(await req(base+'/hide',A,{}),200);status(await req('/courses/'+id,null,undefined,'GET'),404);status(await req(base+'/approve',A,{}),200);
   o.verified=['admin creates and assigns','instructor ownership enforced','chapter and lesson creation','TXT multipart upload and retrieval','video link, duration and text saved','quiz saved','submit, reject, approve, hide, restore','pending edit rejected'];o.limit='Video URL was stored; no full video upload/playback checked.';
  }finally{await app.get(UploadsService).deleteLocalFile(file.url);}
 });
 await check('B02-moderation-actions',async o=>{
  const cid=new Types.ObjectId(),lid=new Types.ObjectId();await C.create({_id:cid,title:'Kiểm duyệt nghiệp vụ',description:'Dữ liệu thử',type:'FREE',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:0,chapters:[{title:'Chương học',order:1,lessons:[{_id:lid,title:'Bài đọc',order:1,content:'Nội dung',duration:0}]}]});
  const I=await login(i.email),path=`/courses/${cid}/lessons/${lid}/comments`;status(await req(`/courses/${cid}/enroll`,T,{}),201);o.variants=[];
  for(const variant of [{name:'dismiss',count:0,action:'DISMISS'},{name:'delete-remind',count:0,action:'DELETE_AND_REMIND'},{name:'warn',count:0,action:'APPLY_PENALTY'},{name:'ban24h',count:3,action:'APPLY_PENALTY',hours:24},{name:'ban7days',count:6,action:'APPLY_PENALTY',hours:168},{name:'lock',count:10,action:'APPLY_PENALTY',locked:true}]){
   const u=await user(variant.name+'@business.test');await U.updateOne({_id:u._id},{$set:{violationCount:variant.count}});const Q=await login(u.email);status(await req(`/courses/${cid}/enroll`,Q,{}),201);
   const comment=status(await req(path,Q,{content:'Nội dung kiểm duyệt thử'}),201);status(await req(path+'/'+comment.data.id+'/report',T,{reason:'Nội dung cần được xem xét.'}),200);
   const report=await db.model('Report').findOne({targetId:comment.data.id});assert(report);
   const expectedRoute=variant.count>=3?'ESCALATED':'PENDING';assert.equal(report.status,expectedRoute);
   const actor=variant.action==='APPLY_PENALTY'?A:I;const now=Date.now();status(await req('/manage/reports/'+report._id+'/resolve',actor,{action:variant.action,note:'Kết quả kiểm chứng nghiệp vụ.'},'PATCH'),200);
   const after=await U.findById(u._id),content=await db.model('LessonComment').findById(comment.data.id),rr=await db.model('Report').findById(report._id);
   if(variant.action==='DISMISS'){assert.equal(rr.status,'DISMISSED');assert.equal(content.visibilityStatus,'VISIBLE');assert.equal(after.violationCount,0);}
   else{assert.equal(rr.status,'RESOLVED');assert.equal(content.visibilityStatus,'HIDDEN');assert.equal(after.violationCount,variant.count+1);assert(await db.model('Notification').countDocuments({recipientId:u._id})>0);}
   if(variant.hours){const hours=(new Date(after.commentBannedUntil).getTime()-now)/3600000;assert(Math.abs(hours-variant.hours)<0.02);status(await req(path,Q,{content:'Thử gửi khi bị hạn chế'}),403);}
   if(variant.locked){assert.equal(after.status,'LOCKED');status(await req('/auth/refresh',{cookie:Q.cookie}),401);status(await req('/auth/login',null,{email:u.email,password:pass}),401);}
   o.variants.push({name:variant.name,status:rr.status,violations:after.violationCount,...(variant.hours?{banHours:variant.hours}:{}),locked:after.status==='LOCKED'});
  }
 });
 await check('B03-reviews',async o=>{
  const path=`/courses/${learningCourse._id}/reviews/me`;
  status(await req(path,S,{rating:5,comment:'Khóa học rõ ràng.'},'PUT'),200);status(await req(path,S,{rating:4,comment:'Nhận xét đã cập nhật.'},'PUT'),200);
  const review=await db.model('CourseReview').findOne({courseId:learningCourse._id,studentId:s._id});assert(review);assert.equal(review.rating,4);assert.equal(await db.model('CourseReview').countDocuments({courseId:learningCourse._id,studentId:s._id}),1);assert.equal((await C.findById(learningCourse._id)).avgRating,4);
  status(await req(path,T,{rating:5,comment:'Chưa hoàn thành.'},'PUT'),403);
  await U.updateOne({_id:s._id},{$set:{commentBannedUntil:new Date(Date.now()+86400000)}});status(await req(path,S,{rating:3,comment:'Không được nhận xét chữ.'},'PUT'),403);status(await req(path,S,{rating:3},'PUT'),200);await U.updateOne({_id:s._id},{$set:{commentBannedUntil:null}});
  o.verified=['completed learner creates and edits one review','average rating updated','non-completed user rejected','text comment blocked during ban, star-only allowed'];
 });
 await check('B04-profile-avatar',async o=>{
  const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3ioAAAAASUVORK5CYII=','base64');const f=new FormData();f.set('file',new Blob([bytes],{type:'image/png'}),'avatar-qa.png');
  const r=await fetch(url+'/api/v1/uploads/images?folder=avatars',{method:'POST',headers:{Authorization:'Bearer '+S.token},body:f});const j=await r.json();assert.equal(r.status,201);const image=j.data??j;
  try{status(await req('/users/profile',S,{fullName:'Học viên kiểm chứng',avatar:image.url,occupation:'Sinh viên'},'PATCH'),200);const p=status(await req('/users/profile',S,undefined,'GET'),200);assert.equal(p.data.avatar,image.url);assert.equal(p.data.fullName,'Học viên kiểm chứng');status(await req('/users/profile',S,{email:'new@business.test'},'PATCH'),400);assert.equal((await U.findById(s._id)).email,s.email);o.verified=['uploaded PNG bound to own profile','name and occupation saved','email edit rejected and unchanged'];}finally{await app.get(UploadsService).deleteLocalFile(image.url);}
 });
"""
s=s.replace(" await check('EX-price'",extra+"\n await check('EX-price'")
(P/'business-checks.mjs').write_text(s,encoding='utf8')
print('Prepared current-run integration checks; only disposable data and test uploads.')
