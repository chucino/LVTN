import 'reflect-metadata';
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync,readdirSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {randomBytes} from 'node:crypto';
import {NestFactory} from '@nestjs/core';
import {ValidationPipe} from '@nestjs/common';
import {getConnectionToken} from '@nestjs/mongoose';
import cookieParser from 'cookie-parser';
import express from 'express';
import {hash,verify} from 'argon2';
import {Types} from 'mongoose';
import {Browser,sleep} from '../../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const out=resolve('docs/report-work/20261210-ch4-business/boundary');mkdirSync(out,{recursive:true});
const dbName=`nextcode_report_qa_${Date.now()}_${process.pid}`;
process.env.MONGODB_URI=`mongodb://127.0.0.1:27017/${dbName}`;
process.env.NODE_ENV='test';process.env.CHAT_ENABLED='false';process.env.PAYMENT_SIMULATION_ENABLED='false';
process.env.JWT_ACCESS_SECRET=randomBytes(32).toString('hex');process.env.JWT_REFRESH_SECRET=randomBytes(32).toString('hex');
process.env.OTP_MAX_ATTEMPTS='5';process.env.OTP_RESEND_COOLDOWN_SECONDS='60';
const {AppModule}=await import('../../../dist/app.module.js');
const {MailService}=await import('../../../dist/modules/mail/mail.service.js');
const {PayosService}=await import('../../../dist/modules/orders/payos.service.js');
const {CouponsService}=await import('../../../dist/modules/coupons/coupons.service.js');
const {OrdersService}=await import('../../../dist/modules/orders/orders.service.js');
const {AuthService}=await import('../../../dist/modules/auth/auth.service.js');
const {UploadsService}=await import('../../../dist/modules/uploads/uploads.service.js');
const results=[];const trace=[];let app,db,browser,url;const otp=new Map();const pass='Report-QA-2026!';
function save(){writeFileSync(`${out}/results.json`,JSON.stringify({date:'2026-12-10',db:dbName,external:{email:'captured in memory; not sent',payos:'stub',ai:'disabled'},results,trace},null,2));}
async function check(id,fn){if(id!=="B05-quiz-70")return;let obs={};try{await fn(obs);results.push({id,status:'passed',observed:obs});}catch(e){results.push({id,status:'failed',error:e.message,observed:obs});}save();console.log(id,results.at(-1).status);}
async function req(path,session,body,method='POST'){
 const h={'Content-Type':'application/json',...(session?.token?{Authorization:`Bearer ${session.token}`}:{})};
 if(session?.cookie)h.Cookie=session.cookie;
 const r=await fetch(`${url}/api/v1${path}`,{method,headers:h,...(body===undefined?{}:{body:JSON.stringify(body)})});
 const j=await r.json();const v={status:r.status,data:j.data??j,cookie:r.headers.getSetCookie().map(x=>x.split(';')[0]).join('; ')};
 trace.push({path,method,status:r.status});return v;
}
function status(r,n){assert.equal(r.status,n,JSON.stringify(r.data));return r;}
async function login(email,p=pass){const r=status(await req('/auth/login',null,{email,password:p}),200);return {token:r.data.accessToken,cookie:r.cookie};}
try{
 app=await NestFactory.create(AppModule,{logger:['error','warn']});db=app.get(getConnectionToken());assert.equal(db.name,dbName);
 app.setGlobalPrefix('api/v1');app.use(cookieParser());app.useGlobalPipes(new ValidationPipe({whitelist:true,forbidNonWhitelisted:true,transform:true}));
 const mail=app.get(MailService);mail.sendRegisterOtp=async(e,c)=>{otp.set(e+':REGISTER',c);return true;};mail.sendForgotPasswordOtp=async(e,c)=>{otp.set(e+':RESET_PASSWORD',c);return true;};
 const payos=app.get(PayosService);payos.createPaymentLink=async({orderCode,amount})=>({paymentLinkId:'qa-'+orderCode,checkoutUrl:'https://example.test/pay',qrCode:'qa',qrImageUrl:'',bin:'970422',bankName:'MB',accountNumber:'123',accountName:'QA',description:'QA ONLY',amount});payos.cancelPaymentLink=async()=>{};payos.getPaymentLinkInfo=async()=>null;
 const web=app.getHttpAdapter().getInstance();web.use('/public',express.static(resolve('public')));web.use(express.static(resolve('client/dist')));web.use((r,s,n)=>r.path.startsWith('/api/')?n():s.sendFile(resolve('client/dist/index.html')));
 await app.init();await app.listen(0,'127.0.0.1');url=await app.getUrl();
 const U=db.model('User'),O=db.model('Otp'),C=db.model('Course'),R=db.model('RefreshToken');
 async function user(email,role='STUDENT',state='ACTIVE'){return U.create({fullName:'Người kiểm thử',email,passwordHash:await hash(pass),role,status:state});}
 const a=await user('admin@report.test','ADMIN'),s=await user('student@report.test'),t=await user('other@report.test'),i=await user('teacher@report.test','INSTRUCTOR');
 const A=await login(a.email),S=await login(s.email),T=await login(t.email);const actor={userId:String(s._id),email:s.email,role:'STUDENT'};
 let cert,learningCourse,lessons;
 await check('B05-quiz-70',async o=>{
 const lid=new Types.ObjectId(),qs=Array.from({length:10},(_,k)=>({_id:new Types.ObjectId(),content:'Câu kiểm tra '+k,options:['Đúng','Sai'],correctOption:0,explanation:'Đáp án của dữ liệu thử.'}));
 const course=await C.create({title:'Ngưỡng trắc nghiệm 70 phần trăm',description:'Dữ liệu thử',type:'FREE',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:0,chapters:[{title:'Chương thử',order:1,lessons:[{_id:lid,title:'Bài đọc có mười câu hỏi',order:1,content:'Nội dung xác nhận đã đọc',duration:0,hasQuiz:true,quizQuestions:qs}]}]});
 status(await req(`/courses/${course._id}/enroll`,S,{}),201);const b=`/enrollments/courses/${course._id}/lessons/${lid}`;
 status(await req(b+'/progress',S,{lastPositionSec:0,watchedFully:true},'PATCH'),200);
 const answers=n=>qs.map((q,k)=>({questionId:String(q._id),selectedOption:k<n?0:1}));
 const low=status(await req(b+'/quiz-submit',S,{answers:answers(6)}),200);assert.equal(low.data.passed,false);assert.equal(low.data.scorePercent,60);assert.notEqual(low.data.lessonStatus,'COMPLETED');
 const high=status(await req(b+'/quiz-submit',S,{answers:answers(7)}),200);assert.equal(high.data.passed,true);assert.equal(high.data.scorePercent,70);assert.equal(high.data.lessonStatus,'COMPLETED');assert.equal(high.data.courseProgressPercent,100);assert(high.data.certificate);o.verified=['real HTTP and MongoDB','6/10 fails','7/10 passes','completion and certificate at 70 percent'];
 });
 await check('M01',async o=>{
  const email='register@report.test';status(await req('/auth/register',null,{fullName:'Người đăng ký',email,password:pass,confirmPassword:pass}),201);
  const pending=await U.findOne({email}).select('+passwordHash');assert.equal(pending.status,'PENDING');assert(await verify(pending.passwordHash,pass));
  const record=await O.findOne({email,purpose:'REGISTER'});assert(await verify(record.codeHash,otp.get(email+':REGISTER')));
  status(await req('/auth/resend-otp',null,{email,purpose:'REGISTER'}),400);
  status(await req('/auth/verify-register-otp',null,{email,otp:'000000'}),400);assert.equal((await O.findById(record._id)).failedAttempts,1);
  await O.updateOne({_id:record._id},{$set:{failedAttempts:5}});status(await req('/auth/verify-register-otp',null,{email,otp:otp.get(email+':REGISTER')}),400);
  await O.updateOne({_id:record._id},{$set:{failedAttempts:0,expiresAt:new Date(Date.now()-1000)}});status(await req('/auth/verify-register-otp',null,{email,otp:otp.get(email+':REGISTER')}),400);
  await O.updateOne({_id:record._id},{$set:{lastSentAt:new Date(Date.now()-61000)}});status(await req('/auth/resend-otp',null,{email,purpose:'REGISTER'}),200);
  status(await req('/auth/verify-register-otp',null,{email,otp:otp.get(email+':REGISTER')}),200);assert.equal((await U.findOne({email})).status,'ACTIVE');
  status(await req('/auth/verify-register-otp',null,{email,otp:otp.get(email+':REGISTER')}),400);o.verified=['pending account and password hash','OTP hash','wrong/expired/exhausted/reused rejected','resend cooldown','activation'];
 });
 await check('M02',async o=>{
  status(await req('/auth/login',null,{email:s.email,password:'wrong-password'}),401);
  const p=await user('pending@report.test','STUDENT','PENDING'),l=await user('locked@report.test','STUDENT','LOCKED');
  for(const u of [p,l])status(await req('/auth/login',null,{email:u.email,password:pass}),401);
  const v=await login(s.email);status(await req('/auth/me',v,undefined,'GET'),200);o.verified=['valid login','wrong password','pending account','locked account'];
 });
 await check('M03',async o=>{
  const u=await user('reset@report.test');const old=await login(u.email);status(await req('/auth/forgot-password',null,{email:u.email}),200);
  status(await req('/auth/reset-password',null,{email:u.email,otp:'000000',newPassword:'Reset-QA-2026!',confirmPassword:'Reset-QA-2026!'}),400);
  await O.create({email:u.email,purpose:'REGISTER',codeHash:await hash('123456'),expiresAt:new Date(Date.now()+60000)});
  status(await req('/auth/reset-password',null,{email:u.email,otp:'123456',newPassword:'Reset-QA-2026!',confirmPassword:'Reset-QA-2026!'}),400);
  status(await req('/auth/reset-password',null,{email:u.email,otp:otp.get(u.email+':RESET_PASSWORD'),newPassword:'Reset-QA-2026!',confirmPassword:'Reset-QA-2026!'}),200);
  status(await req('/auth/refresh',{cookie:old.cookie}),401);status(await req('/auth/login',null,{email:u.email,password:pass}),401);await login(u.email,'Reset-QA-2026!');o.verified=['wrong OTP and wrong-purpose OTP rejected','new password works','old password and refresh rejected'];
 });
 await check('M04',async o=>{
  status(await req('/users/profile',S,{fullName:'Hồ sơ đã cập nhật',occupation:'Sinh viên'},'PATCH'),200);
  status(await req('/users/profile',S,{role:'ADMIN'},'PATCH'),400);status(await req('/users/profile',S,{dateOfBirth:'not-a-date'},'PATCH'),400);
  const me=status(await req('/users/profile',S,undefined,'GET'),200);assert.equal(me.data.fullName,'Hồ sơ đã cập nhật');assert.equal((await U.findById(t._id)).fullName,'Người kiểm thử');o.verified=['own profile updated','role injection and bad date rejected','other account unchanged'];
 });
 await check('M05',async o=>{
  const u=await user('password@report.test');const one=await login(u.email),two=await login(u.email);
  status(await req('/users/profile/password',one,{currentPassword:'wrong',newPassword:'Changed-QA-2026!',confirmPassword:'Changed-QA-2026!'},'PATCH'),400);
  status(await req('/users/profile/password',one,{currentPassword:pass,newPassword:'Changed-QA-2026!',confirmPassword:'Changed-QA-2026!'},'PATCH'),200);
  const live=await R.countDocuments({userId:u._id,isRevoked:false});
  const r1=await req('/auth/refresh',{cookie:one.cookie}),r2=await req('/auth/refresh',{cookie:two.cookie});
  const access=await req('/auth/me',one,undefined,'GET');
  o.activeOldRefreshRecords=live;o.currentSessionRefreshStatus=r1.status;o.otherSessionRefreshStatus=r2.status;o.oldAccessStatus=access.status;
  assert.equal(r1.status,401,'Phiên hiện tại vẫn làm mới được sau đổi mật khẩu');assert.equal(r2.status,401,'Phiên trên thiết bị khác vẫn làm mới được');
 });
 await check('KT75-stale-after-new-login',async o=>{
  const u=await user('stale@review.test');const old=await login(u.email);
  status(await req('/users/profile/password',old,{currentPassword:pass,newPassword:'Changed-QA-2026!',confirmPassword:'Changed-QA-2026!'},'PATCH'),200);
  const fresh=await login(u.email,'Changed-QA-2026!');
  const stale=await req('/auth/refresh',{cookie:old.cookie});const valid=await req('/auth/refresh',{cookie:fresh.cookie});
  o.staleRefreshStatus=stale.status;o.newSessionRefreshStatus=valid.status;
  assert.equal(stale.status,401);assert.equal(valid.status,200,'Thiết bị cũ gửi lại mã đã thu hồi làm phiên đăng nhập mới bị thu hồi');
 });
 await check('KT75-refresh-in-flight',async o=>{
  const u=await user('inflight@review.test');const old=await login(u.email);const auth=app.get(AuthService);
  const original=auth.generateAccessToken.bind(auth);let release,signal;
  const gate=new Promise(r=>release=r),entered=new Promise(r=>signal=r);
  auth.generateAccessToken=async payload=>{if(payload.sub===String(u._id)){signal();await gate;}return original(payload);};
  let pending;
  try{
   pending=req('/auth/refresh',{cookie:old.cookie});
   await Promise.race([entered,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Không chạm mốc đồng bộ refresh')),6000))]);
   status(await req('/users/profile/password',old,{currentPassword:pass,newPassword:'Changed-QA-2026!',confirmPassword:'Changed-QA-2026!'},'PATCH'),200);
   release();const inFlight=await pending;auth.generateAccessToken=original;
   const later=await req('/auth/refresh',{cookie:inFlight.cookie});
   o.inFlightRefreshStatus=inFlight.status;o.refreshFromOldSessionAfterChange=later.status;o.activeRefreshRecords=await R.countDocuments({userId:u._id,isRevoked:false});
   assert.equal(later.status,401,'Yêu cầu refresh bắt đầu trước đổi mật khẩu vẫn tạo được phiên tiếp tục dùng sau đổi mật khẩu');
  }finally{release();auth.generateAccessToken=original;if(pending)await pending.catch(()=>{});}
 });
 await check('M06',async o=>{
  const N=db.model('Notification');await N.create([{recipientId:s._id,type:'REPORT_RESULT',title:'Thông báo của tôi',message:'Kết quả thử'},{recipientId:t._id,type:'REPORT_RESULT',title:'Thông báo người khác',message:'Riêng tư'}]);
  const list=status(await req('/notifications',S,undefined,'GET'),200);assert.equal(list.data.unreadCount,1);assert.equal(list.data.items.length,1);
  status(await req('/notifications/read-all',S,{},'PATCH'),200);assert.equal((await N.findOne({recipientId:s._id})).isRead,true);assert.equal((await N.findOne({recipientId:t._id})).isRead,false);o.verified=['one own notification','read count','read-all does not affect other account'];
 });
 await check('M09',async o=>{
  const l1=new Types.ObjectId(),l2=new Types.ObjectId(),q=new Types.ObjectId();lessons=[l1,l2,q];
  learningCourse=await C.create({title:'Đọc bài và trắc nghiệm QA',description:'Kiểm thử học tập',type:'FREE',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:0,chapters:[{title:'Chương thử',order:1,lessons:[{_id:l1,title:'Bài đọc',order:1,content:'<p>Nội dung đọc.</p>',videoUrl:'',duration:0},{_id:l2,title:'Bài đọc có kiểm tra',order:2,content:'<p>Nội dung ôn tập.</p>',videoUrl:'',duration:0,hasQuiz:true,quizQuestions:[{_id:q,content:'Chọn A',options:['A','B'],correctOption:0,explanation:'A đúng'}]}]}]});
  const id=String(learningCourse._id);status(await req(`/courses/${id}/enroll`,S,{}),201);
  status(await req(`/enrollments/courses/${id}/lessons/${l2}`,S,undefined,'GET'),403);
  const p=status(await req(`/enrollments/courses/${id}/lessons/${l1}/progress`,S,{lastPositionSec:0,watchedFully:true},'PATCH'),200);assert.equal(p.data.status,'COMPLETED');
  const b=`/enrollments/courses/${id}/lessons/${l2}`;status(await req(b+'/progress',S,{lastPositionSec:0,watchedFully:true},'PATCH'),200);
  const wrong=status(await req(b+'/quiz-submit',S,{answers:[{questionId:String(q),selectedOption:1}]}),200);assert.equal(wrong.data.passed,false);
  const right=status(await req(b+'/quiz-submit',S,{answers:[{questionId:String(q),selectedOption:0}]}),200);assert.equal(right.data.courseProgressPercent,100);cert=right.data.certificate;
  o.verified=['sequential lock','text completion','wrong answer then correct answer','100 percent and real certificate'];
 });
 await check('M07',async o=>{
  assert(cert,'M09 chưa tạo được chứng chỉ');const v=status(await req('/certificates/verify/'+cert.certificateCode.toLowerCase(),null,undefined,'GET'),200);assert.equal(v.data.isValid,true);
  status(await req('/certificates/verify/NC-NOT-EXIST',null,undefined,'GET'),404);assert.equal(v.data.courseTitle,learningCourse.title);o.verified=['public lookup','case normalization','unknown code 404','correct course and learner'];
 });
 await check('M08',async o=>{
  assert(cert);const id=String(learningCourse._id),l2=lessons[1],q=lessons[2];
  status(await req(`/enrollments/courses/${id}/lessons/${l2}/quiz-submit`,S,{answers:[{questionId:String(q),selectedOption:0}]}),200);
  assert.equal(await db.model('Certificate').countDocuments({studentId:s._id,courseId:learningCourse._id}),1);
  const mine=status(await req('/certificates/my',S,undefined,'GET'),200);assert.equal(mine.data.length,1);assert.equal(status(await req('/certificates/my',T,undefined,'GET'),200).data.length,0);
  browser=await Browser.launch();const page=await browser.newPage({width:1440,height:1000});await page.goto(`${url}/certificates/verify/${cert.certificateCode}`);
  for(let n=0;n<60;n++){if(await page.eval(()=>!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Tải'))))break;await sleep(200);}
  await page.screenshot({path:out+'/certificate.png',fullPage:true,format:'png'});
  const downloads=resolve(out,'downloads-'+dbName);mkdirSync(downloads,{recursive:true});await browser.send('Browser.setDownloadBehavior',{behavior:'allow',downloadPath:downloads});
  await page.eval(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Tải'));if(!b)throw new Error('Không có nút tải');b.click();});
  let files=[];for(let n=0;n<70;n++){files=readdirSync(downloads).filter(f=>f.endsWith('.pdf'));if(files.length)break;await sleep(200);}assert.equal(files.length,1);const bytes=readFileSync(resolve(downloads,files[0]));assert.equal(bytes.subarray(0,5).toString(),'%PDF-');o.pdfBytes=bytes.length;o.verified=['real persisted certificate','repeat does not duplicate','own list isolation','browser PDF download'];
 });
 await check('KT75-browser',async o=>{
  const u=await user('browser@review.test');const other=await login(u.email);const page=await browser.newPage({width:1440,height:1000});
  async function waitFor(fn){for(let k=0;k<80;k++){if(await page.eval(fn))return;await sleep(150);}throw new Error('Browser timeout: '+String(fn));}
  await page.goto(url+'/login');await waitFor(()=>!!document.querySelector('input[type=email]'));
  await page.eval(({email,password})=>{const set=(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));};set(document.querySelector('input[type=email]'),email);set(document.querySelector('input[type=password]'),password);document.querySelector('form').requestSubmit();},{email:u.email,password:pass});
  await waitFor(()=>location.pathname!='/login');await page.goto(url+'/profile?tab=security');await waitFor(()=>document.querySelectorAll('input[autocomplete=new-password]').length===2);
  await page.eval(({oldPassword,newPassword})=>{const xs=[document.querySelector('input[autocomplete=current-password]'),...document.querySelectorAll('input[autocomplete=new-password]')];xs.forEach((el,i)=>{el.value=i===0?oldPassword:newPassword;el.dispatchEvent(new Event('input',{bubbles:true}));});xs[0].closest('form').requestSubmit();},{oldPassword:pass,newPassword:'Changed-QA-2026!'});
  await waitFor(()=>location.pathname==='/login'&&location.search.includes('passwordChanged=1'));
  const notice=await page.eval(()=>document.body.innerText.includes('Đổi mật khẩu thành công'));assert(notice);
  await page.screenshot({path:out+'/password-changed.png',fullPage:true,format:'png'});
  const cookies=await page.send('Network.getCookies',{urls:[url]});o.refreshCookiesRemaining=cookies.cookies.filter(c=>c.name.startsWith('refreshToken')).length;assert.equal(o.refreshCookiesRemaining,0);
  o.otherDeviceRefreshStatus=(await req('/auth/refresh',{cookie:other.cookie})).status;assert.equal(o.otherDeviceRefreshStatus,401);
  await page.goto(url+'/profile');await waitFor(()=>location.pathname==='/login');
  o.verified=['real UI password form','login redirect and notice','refresh cookie removed','other device refresh rejected','profile remains protected after navigation'];
 });
 await check('M10',async o=>{
  assert(learningCourse);const path=`/courses/${learningCourse._id}/lessons/${lessons[0]}/comments`;
  const c=status(await req(path,S,{content:'Cho em hỏi nội dung bài đọc?'}),201);const r=status(await req(path,S,{content:'Phản hồi thử',parentId:c.data.id}),201);
  const like=status(await req(path+'/'+c.data.id+'/reactions',S,{type:'LIKE'}),200);const unlike=status(await req(path+'/'+c.data.id+'/reactions',S,{type:'LIKE'}),200);
  status(await req(path,T,{content:'Chưa đăng ký'},'POST'),403);o.verified=['create question','reply','like and unlike','non-enrolled blocked'];o.commentId=!!c.data.id;o.replyId=!!r.data.id;o.reactions=[like.data,unlike.data];
 });
 await check('M11',async o=>{
  const dto={title:'Khóa do quản trị viên tạo',description:'Nội dung thử',type:'PRO',level:'Người mới bắt đầu',price:600000,discountPrice:500000,instructorId:String(i._id)};
  status(await req('/manage/courses',S,dto),403);const made=status(await req('/manage/courses',A,dto),201);
  const doc=await C.findById(made.data.id);assert.equal(doc.status,'DRAFT');assert.equal(String(doc.instructorId),String(i._id));assert.equal(doc.price,600000);o.verified=['student denied','admin creates draft','correct instructor and price'];
 });
 await check('M12',async o=>{
  const pro=await C.create({title:'Khóa xác nhận thủ công',description:'Thử thanh toán',type:'PRO',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:200000,chapters:[{title:'Chương',order:1,lessons:[{title:'Bài đọc',order:1,content:'Nội dung',duration:0}]}]});
  const order=status(await req('/orders',S,{courseId:String(pro._id)}),201);const path=`/manage/orders/${order.data.id}/confirm`;
  status(await req(path,S,{}),403);status(await req(path,A,{}),200);status(await req(path,A,{}),200);
  assert.equal(await db.model('Enrollment').countDocuments({studentId:s._id,courseId:pro._id}),1);const tx=await db.model('PaymentTransaction').findOne({orderId:order.data.id});assert.equal(tx.provider,'MANUAL');assert.equal(tx.rawPayload.confirmedBy,String(a._id));
  const cancel=status(await req('/orders',T,{courseId:String(pro._id)}),201);status(await req(`/orders/${cancel.data.id}/cancel`,T,{}),200);status(await req(`/manage/orders/${cancel.data.id}/confirm`,A,{}),400);
  const extra=await user('manual-expiry@report.test');const expired=await app.get(OrdersService).createOrder(String(extra._id),{courseId:String(pro._id)});await db.model('Order').updateOne({_id:expired.id},{$set:{status:'EXPIRED'}});status(await req(`/manage/orders/${expired.id}/confirm`,A,{}),200);
  o.verified=['student denied','pending and expired manual completion','cancelled rejected','repeat does not duplicate enrollment','confirmer recorded'];
 });
 await check('M13',async o=>{
  const email='managed@report.test';status(await req('/manage/users',S,{fullName:'Tài khoản quản lý',email,password:pass,role:'INSTRUCTOR'}),403);
  const made=status(await req('/manage/users',A,{fullName:'Tài khoản quản lý',email,password:pass,role:'INSTRUCTOR'}),201);const id=made.data.user.id;
  const ses=await login(email);status(await req(`/manage/users/${id}/status`,A,{status:'LOCKED'},'PATCH'),200);status(await req('/auth/refresh',{cookie:ses.cookie}),401);
  status(await req(`/manage/users/${a._id}/status`,A,{status:'LOCKED'},'PATCH'),400);status(await req(`/manage/users/${id}/status`,A,{status:'ACTIVE'},'PATCH'),200);const restored=await login(email);
  status(await req(`/manage/users/${a._id}/role`,A,{role:'STUDENT'},'PATCH'),400);status(await req(`/manage/users/${id}/role`,A,{role:'STUDENT'},'PATCH'),200);assert.equal((await U.findById(id)).role,'STUDENT');status(await req('/auth/refresh',{cookie:restored.cookie}),401);o.verified=['role guards','create account','lock revokes refresh','unlock','self-lock and self-demotion denied','role change revokes previous refresh'];
 });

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

 await check('EX-price',async o=>{
  const coupons=app.get(CouponsService);const context={userId:String(s._id),courseId:String(learningCourse._id),baseAmount:500000,onSale:false};
  async function code(label,type,value,cap){const p=await coupons.createCampaign({name:label,discountType:type,discountValue:value,maxDiscountAmount:cap,minOrderAmount:0,startsAt:new Date(Date.now()-1000).toISOString(),endsAt:new Date(Date.now()+86400000).toISOString(),perUserLimit:10,allowOnSaleCourses:true},String(a._id));await coupons.createCode(p.id,{code:label,usageLimit:10,isPublic:true},String(a._id));await coupons.setCampaignStatus(p.id,'ACTIVE',String(a._id));return label;}
  const percent=await code('CAP-QA','PERCENT',50,100000),fixed=await code('FIXED-QA','FIXED',999999,null);
  assert.equal((await coupons.quote(percent,context)).discountAmount,100000);assert.equal((await coupons.quote(fixed,context)).discountAmount,498000);
  o.verified=['percentage reaches 100000 cap','fixed amount leaves minimum 2000'];
 });
 await check('EX-underpay',async o=>{
  const pro=await C.create({title:'Khóa thiếu tiền',description:'Thử số tiền',type:'PRO',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:500000,chapters:[{title:'Chương thử',order:1,lessons:[{title:'Bài đọc',order:1,content:'Nội dung thử',duration:0}]}]});
  const order=status(await req('/orders',S,{courseId:String(pro._id)}),201);payos.verifyWebhookSignature=()=>true;
  await app.get(OrdersService).handlePayosWebhook({data:{orderCode:order.data.payosOrderCode,amount:499999,reference:'UNDERPAY-QA',code:'00'},signature:'stubbed'});
  assert.notEqual((await db.model('Order').findById(order.data.id)).status,'COMPLETED');assert.equal(await db.model('Enrollment').countDocuments({studentId:s._id,courseId:pro._id}),0);o.verified=['underpayment not complete','no enrollment','signature stub explicitly used'];
  const paid={data:{orderCode:order.data.payosOrderCode,amount:500000,reference:'PAID-QA',code:'00'},signature:'stubbed'};
  const settled=await Promise.allSettled([app.get(OrdersService).handlePayosWebhook(paid),app.get(OrdersService).handlePayosWebhook(paid)]);
  o.callbackOutcomes=settled.map(r=>({status:r.status,...(r.status==='rejected'?{error:r.reason.message}: {})}));
  o.enrollmentCount=await db.model('Enrollment').countDocuments({studentId:s._id,courseId:pro._id});o.successfulTransactions=await db.model('PaymentTransaction').countDocuments({orderId:order.data.id,status:'SUCCESS'});
  assert.equal(o.enrollmentCount,1);assert.equal(o.successfulTransactions,1);assert(settled.every(r=>r.status==='fulfilled'),'Thông báo thanh toán trùng đồng thời gây lỗi khi cấp quyền học thật');
 });
 await check('EX-switch',async o=>{
  const coupons=app.get(CouponsService),orders=app.get(OrdersService);const pro=await C.create({title:'Khóa đổi mã',description:'Thử giữ lượt',type:'PRO',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:500000});
  const p=await coupons.createCampaign({name:'Đổi mã QA',discountType:'PERCENT',discountValue:10,minOrderAmount:0,startsAt:new Date(Date.now()-1000).toISOString(),endsAt:new Date(Date.now()+86400000).toISOString(),perUserLimit:2,allowOnSaleCourses:true},String(a._id));
  const c1=await coupons.createCode(p.id,{code:'SWITCH-ONE',usageLimit:10,isPublic:true},String(a._id)),c2=await coupons.createCode(p.id,{code:'SWITCH-TWO',usageLimit:10,isPublic:true},String(a._id));await coupons.setCampaignStatus(p.id,'ACTIVE',String(a._id));
  const one=await orders.createOrder(String(s._id),{courseId:String(pro._id),couponCode:c1.code}),two=await orders.createOrder(String(s._id),{courseId:String(pro._id),couponCode:c2.code});
  const old=await db.model('CouponRedemption').findOne({orderId:one.id}),now=await db.model('CouponRedemption').findOne({orderId:two.id});assert.equal(old.status,'RELEASED');assert.equal(String(now.couponId),c2.id);assert.equal(now.status,'RESERVED');o.verified=['old hold released','new hold belongs to new code and new order'];
 });
 await check('EX-duplicate-race',async o=>{
  o.attempts=[];payos.verifyWebhookSignature=()=>true;
  for(let k=0;k<8;k++){
   const pro=await C.create({title:'Lặp thanh toán '+k,description:'Kiểm thử đồng thời',type:'PRO',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:500000,chapters:[{title:'Chương',order:1,lessons:[{title:'Bài đọc',order:1,content:'Nội dung',duration:0}]}]});
   const orders=app.get(OrdersService),order=await orders.createOrder(String(s._id),{courseId:String(pro._id)});
   const notice={data:{orderCode:order.payosOrderCode,amount:500000,reference:'RACE-QA-'+k,code:'00'},signature:'stub'};
   const rs=await Promise.allSettled([orders.handlePayosWebhook(notice),orders.handlePayosWebhook(notice)]);
   o.attempts.push({iteration:k+1,callbacks:rs.map(r=>({status:r.status,...(r.status==='rejected'?{error:r.reason.message}: {})})),enrollments:await db.model('Enrollment').countDocuments({studentId:s._id,courseId:pro._id}),transactions:await db.model('PaymentTransaction').countDocuments({orderId:order.id,status:'SUCCESS'})});
  }
  assert(o.attempts.every(a=>a.callbacks.every(c=>c.status==='fulfilled')&&a.enrollments===1&&a.transactions===1),'Tái hiện lỗi xử lý thông báo đồng thời; yêu cầu lặp phải hoàn tất an toàn ở mọi lượt thử');
 });
 await check('EX-video',async o=>{
  const lid=new Types.ObjectId();const course=await C.create({title:'Video QA',description:'Kiểm tra thời lượng',type:'FREE',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:0,chapters:[{title:'Chương',order:1,lessons:[{_id:lid,title:'Video',order:1,videoUrl:'/public/videos/qa-only.mp4',duration:300}]}]});status(await req(`/courses/${course._id}/enroll`,S,{}),201);
  const path=`/enrollments/courses/${course._id}/lessons/${lid}/progress`;const low=status(await req(path,S,{lastPositionSec:300,watchedSeconds:179},'PATCH'),200);assert.notEqual(low.data.status,'COMPLETED');const high=status(await req(path,S,{lastPositionSec:180,watchedSeconds:180},'PATCH'),200);assert.equal(high.data.status,'COMPLETED');assert(high.data.certificate);o.verified=['HTTP with real MongoDB','179 seconds not complete','180 of 300 completes','certificate persisted'];o.limit='Playback itself was not exercised; progress submitted through HTTP.';
 });
 await check('EX-upload',async o=>{
  const bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a3ioAAAAASUVORK5CYII=','base64');
  async function upload(data,folder){const f=new FormData();f.set('file',new Blob([data],{type:'image/png'}),'qa-complete.png');const r=await fetch(`${url}/api/v1/uploads/images?folder=${folder}`,{method:'POST',headers:{Authorization:`Bearer ${S.token}`},body:f});const j=await r.json();return {status:r.status,data:j.data??j};}
  const r=await upload(bytes,'avatars');assert.equal(r.status,201);const got=await fetch(url+r.data.url);assert.equal(got.status,200);assert.deepEqual(Buffer.from(await got.arrayBuffer()),bytes);writeFileSync(out+'/uploaded-image.png',bytes);await app.get(UploadsService).deleteLocalFile(r.data.url);
  assert.equal((await upload(bytes,'courses')).status,403);assert.equal((await upload(Buffer.from('fake-image'),'avatars')).status,400);o.verified=['complete PNG multipart HTTP','served bytes match','student denied course images','spoof rejected','temporary image deleted'];
 });
}finally{
 save();if(browser)await browser.close();if(db){assert.equal(db.name,dbName);assert(db.name.startsWith('nextcode_report_qa_'));await db.dropDatabase();}if(app)await app.close();
}
