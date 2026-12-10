from pathlib import Path
P=Path(__file__).parent
s=(P/'review.mjs').read_text(encoding='utf8')
s=s.replace('20261210-fix-review/extended','20261210-fix-review/enrollment-check')
s=s.replace('async function check(id,fn){let obs={};','async function check(id,fn){if(id!=="KT49-preserve-progress")return;let obs={};')
s=s.replace("await check('M01'",r"""await check('KT49-preserve-progress',async o=>{
  const {EnrollmentsService}=await import('../../../dist/modules/enrollments/enrollments.service.js');const service=app.get(EnrollmentsService);
  const first=new Types.ObjectId(),second=new Types.ObjectId();
  const course=await C.create({title:'Phục hồi tiến độ thiếu',description:'Dữ liệu thử',type:'PRO',level:'Người mới bắt đầu',status:'APPROVED',instructorId:i._id,price:500000,chapters:[{title:'Chương',order:1,lessons:[{_id:first,title:'Bài 1',order:1,duration:300,videoUrl:'/public/qa.mp4'},{_id:second,title:'Bài 2',order:2,duration:300,videoUrl:'/public/qa.mp4'}]}]});
  const enrollment=await db.model('Enrollment').create({studentId:s._id,courseId:course._id,status:'LEARNING',progressPercent:0,lastLessonId:first});
  await db.model('LessonProgress').create({enrollmentId:enrollment._id,lessonId:first,status:'UNLOCKED',lastPositionSec:120,watchedSeconds:120,watchedFully:false,quizPassed:true});
  await Promise.all(Array.from({length:8},()=>service.createEnrollmentForCompletedOrder(String(s._id),String(course._id))));
  const rows=await db.model('LessonProgress').find({enrollmentId:enrollment._id});assert.equal(rows.length,2);
  const one=rows.find(r=>String(r.lessonId)===String(first)),two=rows.find(r=>String(r.lessonId)===String(second));
  assert.equal(one.watchedSeconds,120);assert.equal(one.lastPositionSec,120);assert.equal(one.quizPassed,true);assert.equal(one.status,'UNLOCKED');assert.equal(two.status,'LOCKED');
  o.verified=['8 concurrent real enrollment grants','missing second progress created once','existing watch position and quiz result preserved','lesson lock states preserved'];o.progressRows=rows.length;
 });
 await check('M01'""")
(P/'enrollment-check.mjs').write_text(s,encoding='utf8')
