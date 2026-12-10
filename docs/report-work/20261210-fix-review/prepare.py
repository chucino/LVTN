from pathlib import Path
P=Path(__file__).parent
s=(P.parent/'20261210-ch4-execution/extended.mjs').read_text(encoding='utf8')
s=s.replace("20261210-ch4-execution/extended","20261210-fix-review/extended")
s=s.replace("const {UploadsService}=", "const {AuthService}=await import('../../../dist/modules/auth/auth.service.js');\nconst {UploadsService}=")
s=s.replace("await check('M06'",r"""await check('KT75-stale-after-new-login',async o=>{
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
 await check('M06'""")
s=s.replace("await check('M10'",r"""await check('KT75-browser',async o=>{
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
 await check('M10'""")
(P/'review.mjs').write_text(s,encoding='utf8')
print('Prepared isolated HTTP/browser verification; source files untouched.')
