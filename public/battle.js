'use strict';
const sprites={}
for(const name of ['castle','ball','water','gate','tower','bot','2_53','space','ready','count3','count2','count1','go']){
 const a=new Image();a.src=art(name);sprites[name]=a
}
const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
const ids={ball:'1_35',water:'1_57',quantum:'2_43',hidden:'1_70'}
function battle(kind){
 const dual=level>1
 screen('battle','', '<div class="readout"><span id="rounds"></span><div class="ammo"></div></div>'+
 '<div class="pill" role="status"></div>'+
 '<div class="controls"><label>대포 위치<input id="move" type="range" min="-100" max="100" value="-30"></label>'+
 '<label>포신 각도<input id="rot" type="range" min="-100" max="100" value="0"></label>'+
 button('fire','발사','launch','target')+'</div>')
 $('.chapter').innerHTML=img(ids[kind],{ball:'현실세계 볼대포 쏘기',water:'현실세계 물대포 쏘기',quantum:'양자세계 볼·물대포 쏘기',hidden:'히든게임'}[kind])
 $('.chapter').classList.add('original')
 scene.innerHTML='<canvas id="field" aria-label="두 문을 눌러 대포를 조준하세요"></canvas>'
 const field=$('#field'),ctx=field.getContext('2d')
 const m=mission={kind,dual,ctx,field,hits:[0,0],shots:0,last:performance.now(),shot:null,rot:$('#rot'),move:$('#move'),key:new Set(),time:0,opening:true}
 m.move.value=-49
 m.rot.oninput=m.move.oninput=()=>{m.opening=false;if(!m.shot)status(m)}
 function aim(e){
  if(m.shot||mission!==m||menu.open)return
  m.opening=false
  const {x,unit,sep}=geometry(m)
  let target=(e.clientX-x)/unit
  if(dual)target=Math.abs(target)<.24?0:target-Math.sign(target)*sep
  else if(Math.abs(target)<.14)target=Math.sign(target||1)*sep
  m.rot.value=Math.round(100*(target-locationX(m))/.48)
  status(m)
 }
 field.onpointerdown=e=>{field.setPointerCapture(e.pointerId);aim(e)}
 field.onpointermove=e=>{if(field.hasPointerCapture(e.pointerId))aim(e)}
 m.statusText=''
 status(m);if(kind==='hidden')fx('s95');else fx('s1170')
 requestAnimationFrame(t=>frame(m,t))
}
const locationX=m=>Number(m.move.value)*.00245
function geometry(m){
 const w=innerWidth,h=innerHeight,x=w/2,small=w<=h
 const bottom=m.bottom,unit=Math.min(bottom,w*1.14),sep=m.dual?.143:.051*Math.max(1,w/(2*unit))
 const targetY=bottom*(m.kind==='hidden'?(small?.624:.52):(small?.53:.45))
 const offset=locationX(m)+.0048*Number(m.rot.value)
 const error=m.dual?Math.abs(offset):Math.abs(Math.abs(offset)-sep)
 const hit=error<(m.dual?.056:.026)
 const cannonY=bottom-unit*.11
 return {w,h,x,unit,sep,offset,hit,targetY,cannonY,small}
}
function status(m,text,cls){
 if(!m.bottom)m.bottom=$('.controls').getBoundingClientRect().top-5
 const {hit}=geometry(m)
 const pill=$('.pill')
 const msg=text||(hit?'조준 완료! 발사하세요':m.dual?'두 대포를 문에 맞추세요':'두 문 중 하나를 누르세요')
 if(msg!==m.statusText){
  m.statusText=msg;pill.textContent=msg;pill.className='pill '+(cls||(hit?'ok':''))
  $('#rounds').textContent='남은 발사　'+(5-m.shots)+' / 5'
  $('.ammo').innerHTML=Array.from({length:5},(_,i)=>'<i class="'+(i>=5-m.shots?'used':'')+'"></i>').join('')
 }
}
function fire(){
 const m=mission
 if(!m||m.shot||m.shots>=5||menu.open)return
 const g=geometry(m)
 m.opening=false;m.shots++;m.shot={start:m.time,hit:g.hit,side:g.offset>0?1:0}
 m.rot.disabled=m.move.disabled=$('.launch').disabled=true
 status(m,'10발 발사 중　·　'+m.shots+' / 5','')
 fx(m.kind==='water'?'s1172':'s1178')
}
function endVolley(m){
 const {hit,side}=m.shot
 m.shot=null
 if(hit)m.hits[side]++
 if(m.shots===5){summary(m);return}
 if(!hit&&m.shots===1&&level===1)narrate('1-4')
 if(hit&&m.kind==='hidden'&&m.shots===2)narrate('3-4','3-5')
 fx(hit?'s132':'s113')
 m.rot.disabled=m.move.disabled=$('.launch').disabled=false
 m.move.value=[-49,55,-62,61,-52][m.shots];m.rot.value=0
 status(m,hit?'통과 성공! 다시 조준하세요':'성벽에 맞았어요. 다시 조준하세요',hit?'ok':'miss')
}
function dot(c,x,y,r,color,glow=0){
 c.save();c.fillStyle=c.shadowColor=color;c.shadowBlur=glow;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()
}
function draw(c,n,x,y,w,h){
 const a=sprites[n]
 if(a?.naturalWidth)c.drawImage(a,x-w/2,y-h/2,w,h)
}
function frame(m,now){
 if(mission!==m)return
 const dt=Math.max(0,Math.min(70,now-m.last));m.last=now
 if(!menu.open && !document.hidden){
 m.time+=dt
 const c=m.ctx
 if(m.w!==innerWidth||m.h!==innerHeight){
  const d=Math.min(2,devicePixelRatio||1)
  m.w=innerWidth;m.h=innerHeight
  m.field.width=m.w*d;m.field.height=m.h*d;c.setTransform(d,0,0,d,0,0)
  m.bottom=$('.controls').getBoundingClientRect().top-5
 }
 if(!m.shot&&m.key.size){
  m.opening=false
  const speed=Math.max(1,dt*.075)
  m.rot.value=+m.rot.value+speed*(m.key.has('ArrowRight')-m.key.has('ArrowLeft'))
  m.move.value=+m.move.value+speed*(m.key.has('KeyD')-m.key.has('KeyA'))
  status(m)
 }
 paint(m)
 if(m.opening){
  const index=Math.floor(m.time/850)
  if(index<5){
   const {x,unit,targetY}=geometry(m)
   const size=Math.min(unit*.25,x*.68)
   draw(c,['ready','count3','count2','count1','go'][index],x,targetY,index%4?size*.56:size*1.75,index%4?size*.56:size*.38)
  }else m.opening=false
 }
 if(m.shot&&m.time-m.shot.start>1580)endVolley(m)
 }
 if(mission===m)requestAnimationFrame(t=>frame(m,t))
}
function paint(m){
 const {w,h,x,unit:u,sep,offset,hit,targetY:y,cannonY:cy,small}=geometry(m)
 const c=m.ctx,t=m.time*.001,dual=m.dual
 const age=m.shot?(m.time-m.shot.start)/1000:-1
 const aimColor=hit?'#64ffae':'#fff195'
 c.clearRect(0,0,w,h)
 if(dual){
  const width=Math.max(w,h*1.76)
  draw(c,'space',x,h*.4,width,width/1.76)
  c.fillStyle='#0e094585';c.fillRect(0,0,w,h)
  const horizon=y+.12*u
  const gradient=c.createLinearGradient(0,horizon,0,h)
  gradient.addColorStop(0,'#3e2e84');gradient.addColorStop(1,'#080936');c.fillStyle=gradient
  c.fillRect(0,horizon,w,h-horizon);c.strokeStyle='#51caff77';c.lineWidth=1
  c.beginPath()
  for(let i=-18;i<=18;i++){c.moveTo(x+i*u*.036,horizon);c.lineTo(x+i*u*.26,h)}
  for(let i=0;i<13;i++){const a=horizon+(h-horizon)*(i/12)**2;c.moveTo(0,a);c.lineTo(w,a)}
  c.stroke()
  draw(c,'gate',x,y-.025*u,.56*u,.245*u)
  if(m.kind==='hidden'){
   for(let i=-1;i<=1;i++){
    const bx=x+i*.337*u,by=y+u*(-.115+.018*Math.sin(t*2+i)+(i===0?-.094:0))
    const wins=m.hits[0]+m.hits[1]+(age>.98&&m.shot?.hit?1:0)
    if(wins>=(i+1)*2+1)continue
    draw(c,'bot',bx,by,u*.125,u*.125)
    if(i===0)draw(c,'2_53',bx,by-u*.077,u*.15,u*.065)
    c.strokeStyle='#ff5e7099';c.beginPath();c.moveTo(bx,by);c.lineTo(x+Math.sign(i)*u*sep,y);c.stroke()
   }
  }
 }else{
  const scale=Math.max(u,w/2),top=y-scale*.603
  const grad=c.createLinearGradient(0,0,0,h)
  grad.addColorStop(0,'#2486eb');grad.addColorStop(.55,'#9ef1ff');grad.addColorStop(1,'#8bac5b')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  draw(c,'castle',x,top+.5*scale,scale*2,scale)
  const ground=top+scale
  if(ground<h){
   const g=c.createLinearGradient(0,ground-1,0,h);g.addColorStop(0,'#859959');g.addColorStop(1,'#39614a');c.fillStyle=g;c.fillRect(0,ground-1,w,h-ground+2)
   c.save();c.globalAlpha=.72
   for(let i=0;i<42;i++){
    const px=w*((i*.618)%1),py=ground+(h-ground)*((i*.414)%1),r=u*(.01+.006*(i%5))
    c.fillStyle=['#9ebb52','#669b56','#889f42','#6d9e51'][i%4];c.beginPath();c.moveTo(px-r,py);c.lineTo(px,py-r*.4);c.lineTo(px+r*2,py+r*.1);c.fill()
   }
   c.restore()
  }
 }
 const shade=c.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#0b1c5a77');shade.addColorStop(.28,'#12144c00');shade.addColorStop(.66,'#110e3d00');shade.addColorStop(1,'#0e0e486e')
 c.fillStyle=shade;c.fillRect(0,0,w,h)
 for(const side of [-1,1]){
  const tx=x+side*sep*u
  c.lineWidth=2;c.strokeStyle=hit&&(dual||side*offset>0)?'#61ffaf':'#ffe47c'
  c.shadowColor=c.strokeStyle;c.shadowBlur=8
  c.beginPath();c.roundRect(tx-u*(dual?.072:.023),y-u*(dual?.067:.12),u*(dual?.144:.046),u*(dual?.136:.24),u*.02)
  c.stroke();c.shadowBlur=0
  dot(c,tx,y,Math.max(3,u*.006),'#fff',6)
 }
 for(const side of dual?[-1,1]:[0]){
  const sx=x+u*(locationX(m)+side*.103),tx=x+u*(offset+side*sep)
  const theta=Math.atan2(tx-sx,cy-y),frame=clamp(Math.round(8+theta*8.7),0,16)
  const size=u*(dual?.209:.27)
  const barrelX=sx+size*(frame-8)*.043,barrelY=cy-size*.31
  c.save()
  c.lineWidth=Math.max(2,u*.004);c.strokeStyle=aimColor;c.shadowColor='#0c1644';c.shadowBlur=4
  c.setLineDash([6,8]);c.lineDashOffset=-t*22;c.beginPath();c.moveTo(sx,cy);c.lineTo(tx,y);c.stroke()
  c.setLineDash([]);const radius=clamp(.023*u,10,24)
  c.beginPath();c.arc(tx,y,radius,0,Math.PI*2)
  c.moveTo(tx-radius*1.45,y);c.lineTo(tx+radius*1.45,y);c.moveTo(tx,y-radius*1.45);c.lineTo(tx,y+radius*1.45);c.stroke()
  c.restore()
  const shadowY=cy+size*.315
  c.fillStyle='#0c113966';c.beginPath();c.ellipse(sx,shadowY,.35*size,.074*size,0,0,Math.PI*2);c.fill()
  const recoil=age>=0&&age<.83?Math.sin(age*38)**2*u*.009:0
  const sprite=sprites[dual?'tower':m.kind]
  if(sprite.naturalWidth)c.drawImage(sprite,(frame%5)*350,Math.floor(frame/5)*260,350,260,sx-size/2,cy-size*.37+recoil,size,size*260/350)
  if(age>=0){
   const color=(side===1||m.kind==='water')?'#4cecff':'#ff86d5'
   for(let i=0;i<10;i++){
    if(dual&&i%2!==(side+1)/2)continue
    const p=(age-i*.078)/.58
    if(p<0||p>1.36)continue
    if(p<=1){
     const px=barrelX+(tx-barrelX)*p+Math.sin(i*59)*u*.007*p
     const py=barrelY+(y-barrelY)*p-Math.sin(p*Math.PI)*u*.078
     dot(c,px,py,Math.max(3,(.016-.008*p)*u),color,10)
     dot(c,px-1,py-1,Math.max(1,u*.004),'white')
    }else{
     const rad=(p-1)*.17*u
     c.globalAlpha=clamp(1-(p-1)*3,0,1)
     for(let j=0;j<7;j++)dot(c,tx+Math.cos(j*8+i)*rad,y+Math.sin(j*8+i)*rad,2.3,hit?color:'#ff9c55',5)
     c.globalAlpha=1
    }
   }
  }
 }
}
function execute(a){
 if(!a)return
 if(a==='close'){closeMenu();return}
 if(a==='help'){help();return}
 if(a==='stages'){stages();return}
 if(a==='home'&&mode==='battle'&&!menu.open){
  popup('처음으로 돌아갈까요?','<div class="actions">'+button('close','계속하기','secondary')+button('exit','처음 화면')+'</div>');return
 }
 if(menu.open)closeMenu()
 if(a.startsWith('stage')){jump(+a.slice(-1));return}
 if(a.startsWith('opt')){choose?.(+a.slice(-1));return}
 const commands={start:()=>jump(0),next:()=>nextStep?.(),skip:()=>skipStep?.(),sound,fire,home,exit:home,video:()=>movie(home),
  full:()=>{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})},
  replay:()=>narrate(...lastVoice),same:()=>choose?.(false),different:()=>choose?.(true)}
 commands[a]?.()
}
document.addEventListener('click',e=>execute(e.target.closest('button')?.dataset.do))
window.addEventListener('keydown',e=>{
 if(menu.open||e.altKey||e.metaKey||e.ctrlKey)return
 if(mission&&['KeyA','KeyD','ArrowLeft','ArrowRight','Space'].includes(e.code)){
  e.preventDefault()
  if(e.code==='Space'){if(!e.repeat)fire()}
  else mission.key.add(e.code)
 }else if(e.code==='Enter'&&mode==='talk'&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();nextStep?.()}
})
window.addEventListener('keyup',e=>mission?.key.delete(e.code))
window.addEventListener('blur',()=>mission?.key.clear())
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!menu.open&&mode!=='home')popup('잠시 멈춤',button('close','계속하기','primary','play'))
})
home()

