import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import cookieParser from 'cookie-parser';
import express from 'express';
import { hash } from 'argon2';
import { randomBytes } from 'node:crypto';
import { mkdirSync,writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Browser,sleep } from '../../../.agents/skills/design-taste-frontend/scripts/lib/cdp.mjs';
const out=resolve('docs/report-work/20261207-chapter3-sync/screens');mkdirSync(out,{recursive:true});
const dbName=`nextcode_thesis_ch3_${Date.now()}`;
process.env.MONGODB_URI=`mongodb://127.0.0.1:27017/${dbName}`;
process.env.NODE_ENV='test';process.env.JWT_ACCESS_SECRET=randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET=randomBytes(32).toString('hex');process.env.CHAT_ENABLED='false';
const {AppModule}=await import('../../../dist/app.module.js');
const {AuthService}=await import('../../../dist/modules/auth/auth.service.js');
let app,db,browser;
try{
 app=await NestFactory.create(AppModule,{logger:['error']});db=app.get(getConnectionToken());
 if(db.name!==dbName)throw new Error('Unexpected DB');
 app.setGlobalPrefix('api/v1');app.use(cookieParser());app.useGlobalPipes(new ValidationPipe({whitelist:true,transform:true,forbidNonWhitelisted:true}));
 const users=db.model('User');const passwordHash=await hash(randomBytes(20).toString('hex'));
 const admin=await users.create({fullName:'Quản trị minh họa',email:'admin@example.test',passwordHash,role:'ADMIN',status:'ACTIVE'});
 const instructor=await users.create({fullName:'Giảng viên minh họa',email:'instructor@example.test',passwordHash,role:'INSTRUCTOR',status:'ACTIVE'});
 const student=await users.create({fullName:'Học viên minh họa',email:'student@example.test',passwordHash,role:'STUDENT',status:'ACTIVE'});
 const cat=await db.model('Category').create({name:'Lập trình web'});
 const courses=[];
 for(const [title,type,price] of [['JavaScript cơ bản','FREE',0],['Xây dựng ứng dụng với Vue 3','PRO',490000],['API với NestJS','PRO',590000]]){
  courses.push(await db.model('Course').create({title,type,price,description:'Khóa học minh họa bố cục giao diện NextCode trong báo cáo luận văn.',level:'Người mới bắt đầu',status:'APPROVED',instructorId:instructor._id,categoryId:cat._id,targetAudience:'Người bắt đầu học lập trình web',learningOutcomes:['Nắm được kiến thức nền tảng','Thực hành theo từng bài học'],requirements:'Máy tính và kết nối Internet',chapters:[{title:'Bắt đầu khóa học',order:1,lessons:[{title:'Giới thiệu và chuẩn bị',order:1,content:'Nội dung bài đọc minh họa. Chuẩn bị công cụ và làm quen với khóa học.',duration:0,quizQuestions:[]}]}],totalChapters:1,totalLessons:1}));
 }
 await db.model('Certificate').create({certificateCode:'NEXTCODE-DEMO-2026',studentId:student._id,courseId:courses[0]._id,issuedAt:new Date(),qrCode:'/certificates/verify/NEXTCODE-DEMO-2026',status:'VALID'});
 const campaign=await db.model('CouponCampaign').create({name:'Ưu đãi học tập minh họa',description:'Dữ liệu thử dùng cho ảnh luận văn',discountType:'PERCENT',discountValue:20,maxDiscountAmount:100000,minOrderAmount:100000,startsAt:new Date('2026-12-01'),endsAt:new Date('2027-01-01'),perUserLimit:1,status:'ACTIVE',createdBy:admin._id,updatedBy:admin._id});
 await db.model('CouponCode').create({campaignId:campaign._id,code:'HOCWEB20',usageLimit:50,isPublic:true,status:'ACTIVE',createdBy:admin._id,updatedBy:admin._id});
 const web=app.getHttpAdapter().getInstance();
 web.get('/_thesis/login',async(req,res)=>{
  const actor=req.query.role==='instructor'?instructor:req.query.role==='student'?student:admin;
  const token=await app.get(AuthService).generateRefreshToken(String(actor._id));
  const options={httpOnly:true,sameSite:'lax',path:'/'};
  res.cookie('refreshToken',token,options).cookie(`refreshToken_${req.socket.localPort}`,token,options).redirect(String(req.query.next||'/dashboard/coupons'));
 });
 web.use('/public',express.static(resolve('public')));web.use(express.static(resolve('client/dist')));
 web.use((req,res,next)=>req.path.startsWith('/api/')?next():res.sendFile(resolve('client/dist/index.html')));
 await app.init();await app.listen(0,'127.0.0.1');const url=await app.getUrl();
 browser=await Browser.launch({width:1440,height:1000});let page=await browser.newPage({width:1440,height:1000});
 const snap=async(name,path)=>{await page.goto(url+path,{settleMs:1800});await page.screenshot({path:resolve(out,name+'.png'),format:'png'});};
 await snap('login','/login');await snap('register','/register');await snap('catalog','/courses');await snap('course','/courses/'+courses[1]._id);
 await snap('certificate','/certificates/verify/NEXTCODE-DEMO-2026');
 await page.screenshot({path:resolve(out,'certificate.png'),format:'png',fullPage:true});
 await page.goto(url+'/courses');await page.eval(()=>document.querySelector('button[aria-label^="Mở NextCode AI"]').click());await sleep(400);
 await page.eval(()=>{const t=document.querySelector('textarea');t.value='Xin chào';t.dispatchEvent(new Event('input',{bubbles:true}));});
 await page.eval(()=>document.querySelector('button[aria-label="Gửi tin nhắn"]').click());await sleep(1500);
 await page.screenshot({path:resolve(out,'chat.png'),format:'png'});
 await snap('coupons','/_thesis/login?next=/dashboard/coupons');
 await snap('coupon-detail','/dashboard/coupons/'+campaign._id);
 await page.close();page=await browser.newPage({width:1440,height:1000});
 await snap('checkout','/_thesis/login?role=student&next=/checkout/'+courses[1]._id);
 await page.close();page=await browser.newPage({width:1440,height:1000});
 await snap('assigned','/_thesis/login?role=instructor&next=/dashboard/courses');
 await snap('editor','/dashboard/courses/'+courses[0]._id+'/edit');
 await page.eval(()=>{const tab=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Nội dung');if(tab)tab.click();});await sleep(500);
 await page.screenshot({path:resolve(out,'editor.png'),format:'png'});
 writeFileSync(resolve(out,'capture-proof.json'),JSON.stringify({dbName,source:'Current source builds; isolated illustrative data; no external AI or payment call',capturedAt:new Date().toISOString()},null,2));
 console.log('Captured illustrative application screens in isolated DB:',dbName);
}finally{
 if(browser)await browser.close();
 if(db&&db.name===dbName)await db.dropDatabase();
 if(app)await app.close();
}


