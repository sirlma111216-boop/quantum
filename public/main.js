import qr from './qr.js'
import {stages,lessons,questions,media,sources} from './content.js'
import {mountLab} from './lab.js'
import {renderLiveQuiz,refreshPoll} from './live-quiz.js'
import {Channel,saved} from './live.js'
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal')
const glyphs={
 atom:'<ellipse rx="11" ry="4.3" cx="12" cy="12"/><ellipse rx="11" ry="4.3" cx="12" cy="12" transform="rotate(60 12 12)"/><ellipse rx="11" ry="4.3" cx="12" cy="12" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.9" fill="#ffdf63" stroke="none"/>',
 teacher:'<path d="M3 11V4h18v13h-8M8 20v-2l5-7"/><circle cx="5" cy="14" r="2.3"/><path d="M2 21v-1a3 3 0 0 1 6 0v1"/>',
 play:'<path d="M6 4l14 8-14 8z" fill="currentColor"/>',
 next:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
 prev:'<path d="M19 12H5m6 6-6-6 6-6"/>',
 film:'<rect x="2" y="4" width="20" height="16" rx="4"/><path d="M10 9v6l5-3Z" fill="currentColor"/>',
 home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 book:'<path d="M2 5c4-2 7-2 10 0 3-2 6-2 10 0v15c-4-2-7-2-10 0-3-2-6-2-10 0zM12 5v15"/>',
 share:'<path d="M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h2m4 0v3m-6 0v3h6"/>',
 full:'<path d="M8 3H3v5m13-5h5v5M8 21H3v-5m13 5h5v-5"/>',
 pause:'<path d="M8 4v16m8-16v16" stroke-width="4"/>'
}
const ic=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+glyphs[k]+'</svg>'
const btn=(a,l,c='soft')=>'<button class="'+c+'" data-act="'+a+'">'+l+'</button>'
const icon=(a,l,k=a)=>'<button class="icon" title="'+l+'" aria-label="'+l+'" data-act="'+a+'">'+ic(k)+'</button>'
const clean=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const brand='<div class="brand">'+ic('atom')+'<span>QUANTUM <b>EDU</b></span></div>'
const fullscreen=document.fullscreenEnabled?icon('full','전체 화면 전환'):''
const mascot='<img class="mascot" src="/game/art/guide.webp" alt="퀀텀">'
let role='',step=0,live=null,classStep=0,following=true,rev=-1,notes=[],online=0,teacher=false,solo=[],ready=false
let color=0,nickname='',draft='',paused=false,timer,connecting=false,gameOpen=false
let number=0,answers=[],poll=null,independent=false
function liveQuiz(){
 return step===10&&classStep===10&&poll&&(role==='teacher'||following)
}
function pollCommand(action,choice){
 if(!liveQuiz())return
 transmit({type:choice===undefined?'quiz':'vote',action,choice,rev,version:poll.version})
}
function gameInvite(){
 const back=$('#playFrame [data-act="return"]'),invite=$('#playFrame [data-act="go10"]')
 if(poll&&back){back.dataset.act='go10';back.textContent='퀴즈 참여';say('우리 반 퀴즈가 시작됐어요. 아래에서 참여할 수 있어요.')}
 if(!poll&&invite){invite.dataset.act='return';invite.textContent='수업으로 돌아가기'}
}
let experiment=null,currentLab=null
function syncLab(){
 if(step===classStep&&experiment&&(role==='teacher'||following))currentLab?.sync(experiment)
}
function say(t){
 $('#toast').textContent=t;$('#toast').classList.add('show')
 clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),3400)
}
function close(){modal.close();modal.innerHTML=''}
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
function pop(body,cls=''){
 modal.className=cls;modal.innerHTML=icon('close','닫기')+body
 if(!modal.open)modal.showModal()
}
function reset(){
 poll=null;independent=false;experiment=null;currentLab=null
 notes=[];solo=[];color=0;nickname='';draft='';paused=false;answers=[];number=0
 step=0;classStep=0;rev=-1;following=true;ready=false;gameOpen=false;online=0;teacher=false
}
function home(){
 close();live?.stop();live=null;role='';connecting=false;reset()
 document.body.className='home'
 const code=new URLSearchParams(location.search).get('code')?.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)||''
 app.innerHTML='<header>'+brand+'<div class="group">'+btn('movies',ic('film')+'<span>탐구 영상</span>')+icon('resources','수업 안내와 자료','book')+fullscreen+'</div></header>'+
 '<main class="hero"><div class="intro"><div class="kicker">중학교 과학　✦　이중슬릿 탐구</div><h1>퀀텀의<strong>양자 교실</strong></h1>'+
 '<form id="join"><label for="code">학생으로 참여하기</label><div class="codeRow"><input id="code" aria-label="학습 코드" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="6" placeholder="학습 코드 6자리" value="'+code+'"><button class="gold" type="submit">입장 '+ic('next')+'</button></div></form>'+
 '<div class="door">'+btn('host',ic('teacher')+'교사 수업 열기')+btn('solo',ic('play')+'혼자 둘러보기')+'</div><p id="joinHint" role="status">로그인 없이 참여할 수 있어요.</p></div></main>'
 $('#join').onsubmit=e=>{e.preventDefault();join()}
 $('#code').oninput=e=>{e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,'')}
}
function busy(on,hint){
 connecting=on
 if(!$('#join'))return
 for(const el of document.querySelectorAll('#join button,.door button'))el.disabled=on
 $('#joinHint').textContent=hint
}
async function host(){
 if(connecting)return
 busy(true,'새 수업을 열고 있어요…')
 try{
  const res=await fetch('/api/class',{method:'POST',headers:{'X-Lesson':'create'},signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error()
  connect({...await res.json(),id:crypto.randomUUID()})
 }catch{busy(false,'수업을 열지 못했어요. 연결을 확인하고 다시 눌러 주세요.')}
}
function join(){
 if(connecting)return
 const code=$('#code').value.trim()
 if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){busy(false,'선생님이 알려 준 영문과 숫자 6자리를 확인해 주세요.');$('#code').focus();return}
 connect({code,id:crypto.randomUUID()})
}
function connect(s){
 busy(true,'수업에 연결 중…')
 live=new Channel(s,receive)
}
function receive(v){
 if(v.type==='state'){
  const first=!role
  role=v.host?'teacher':'student';ready=true;connecting=false
  const session=live.session
  if(first){independent=session.independent??false;following=session.follow??true;step=session.at??v.step;rev=session.rev??-1}
  notes=v.notes;classStep=v.step;experiment=v.step===7?v.slits:v.lab
  poll=v.quiz
  if(v.step===10&&!independent&&!gameOpen&&rev!==v.rev)following=true
  if(rev!==v.rev&&(role==='teacher'||following)){step=v.step;if(step===8||step===9)following=false}
  rev=v.rev
  if(first||!$('#stage')||Number($('#stage').dataset.step)!==step)render()
  else{updateHeader();paintNotes();syncLab();if(step===10)quiz();if(gameOpen)gameInvite()}
 }else if(v.type==='presence'){
  online=v.count;teacher=v.teacher;updateHeader()
  if(liveQuiz())refreshPoll($('#stage'),poll,online)
 }else if(v.type==='step'){
  if(v.rev<=rev)return
  classStep=v.step;rev=v.rev;experiment=null;poll=v.quiz
  if(gameOpen&&role==='student')gameInvite()
  if(v.step===10&&!independent&&!gameOpen)following=true
  if(role==='student'&&following){
   if(v.step===8||v.step===9)following=false
   close();go(v.step,false)
   if(!following)say('이제 각자 원하는 단계로 이동할 수 있어요.')
  }else if(role==='teacher'&&(step!==v.step||step===10))go(v.step,false)
  else updateHeader()
 }else if(v.type==='quiz'||v.type==='vote'){
  if(v.rev!==rev||classStep!==10||v.quiz.version<(poll?.version??0))return
  poll=v.quiz
  if(liveQuiz()){
   if(v.type==='vote')refreshPoll($('#stage'),poll,online)
   else quiz()
  }else if(role==='student'&&following&&v.type==='quiz'&&!gameOpen)go(10,false)
 }else if(v.type==='slits'||v.type==='lab'){
  if(v.rev!==rev||v.type!==(classStep===7?'slits':'lab'))return
  experiment=v.type==='slits'?v.slits:v.lab
  if(role==='student'&&following&&step!==classStep&&['one','many','shift'].includes(v.action))go(classStep,false)
  else syncLab()
 }else if(v.type==='notes'){
  notes=v.notes;paintNotes();if(modal.open&&modal.classList.contains('wall'))allNotes()
 }else if(v.type==='posted'){posted()}
 else if(v.type==='warn'){say(v.text);if($('#post'))$('#post').disabled=false}
 else if(v.type==='closed'){
  const old=role
  home()
  const text=v.reason===4008?'이 수업의 접속 인원이 가득 찼어요.':old?'수업이 종료되었습니다.':'학습 코드를 확인해 주세요. 종료된 수업일 수도 있어요.'
  busy(false,text);say(text)
 }else if(v.type==='offline'){
  ready=false
  if(!role){live.stop();live=null;busy(false,'수업에 연결하지 못했어요. 다시 시도해 주세요.');return}
  updateHeader();say('수업에 다시 연결 중이에요.')
 }
}
function transmit(msg){
 if(!live?.send(msg)){say('연결 중입니다. 잠시 후 다시 눌러 주세요.');return false}
 return true
}
function updateHeader(){
 if(!$('#status'))return
 const name=role==='teacher'?'교사':role==='student'?'학생':'혼자 보기'
 $('#status').innerHTML=live?'<span class="tag">'+name+'</span>'+btn('code',ic('share')+' '+live.session.code,'code')+
 '<span class="people">'+(ready?(online+'명 접속'+(!teacher&&role==='student'?' · 교사 대기':'')):'재연결 중')+'</span>':'<span class="tag">'+name+'</span>'
 if(role==='student'){
  $('#status').innerHTML+=btn('follow',following?'선생님과 함께':'선생님 따라가기',following?'attached':'link')
 }
 if(live)live.save({rev,at:step,follow:following,independent})
 const cnt=$('#count');if(cnt)cnt.textContent=online+'명 접속 중'
 if($('#post'))$('#post').disabled=!!live&&!ready
}
function go(n,publish=true){
 if(n<0||n>10)return
 if(publish&&role==='teacher'){
  if(!transmit({type:'step',step:n})||n===10)return
 }
 if(role==='student'&&publish&&n>=8){
  following=n===10&&classStep===10&&!!poll
  if(following)independent=false
 }
 step=n;gameOpen=false;close();render()
}
function render(){
 currentLab=null
 clearTimeout(timer);$('#toast').classList.remove('show')
 document.body.className='lesson'
 app.innerHTML='<div class="shell"><header><div class="group">'+icon('leave','첫 화면','home')+'<div id="status"></div></div><div class="group">'+btn('movies',ic('film')+'<span>탐구 영상</span>')+icon('resources','수업 안내와 자료','book')+fullscreen+(role==='teacher'?btn('end','수업 종료','exit'):'')+'</div></header>'+
 '<nav aria-label="수업 단계">'+stages.map((s,i)=>'<button data-act="go'+i+'" '+(i===step?'aria-current="step"':'')+'><small>'+String(i+1).padStart(2,'0')+'</small>'+s+'</button>').join('')+'</nav>'+
 '<main id="stage" data-step="'+step+'"></main>'+
 '<footer>'+(step?btn('back',ic('prev')+'이전'):'<div></div>')+'<span>'+ (step+1)+' / '+stages.length+'　'+stages[step]+'</span>'+
 (step===10?btn('leave','마치기','gold'):btn('forward',(step===0?'탐구 시작':step===7?'게임으로':step===8?'소감으로':step===9?'퀴즈로':'다음')+ic('next'),'gold'))+'</footer></div>'
 updateHeader()
 const nav=$('nav'),tab=$('[aria-current="step"]')
 nav.scrollLeft=tab.offsetLeft-nav.offsetLeft-nav.clientWidth/2+tab.clientWidth/2
 if(step<=7)concept()
 else if(step===8)game()
 else if(step===9)board()
 else quiz()
}
function invite(){
 const code=live.session.code,url=location.origin+'/?code='+code
 return '<div class="invite"><div class="qr">'+qr(url)+'</div><div><small>자신의 기기에서 QR 코드를 스캔하거나<br>첫 화면에 학습 코드를 입력하세요.</small><strong>'+code+'</strong><p id="count">'+online+'명 접속 중</p>'+btn('copy','참여 링크 복사')+'</div></div>'
}
function concept(){
 const [title,a,b,q]=lessons[step]
 const lobby=!step&&role==='teacher'
 $('#stage').innerHTML='<section class="concept"><article><div class="eyeline">'+(step?'탐구 '+step+'　/　'+stages[step]:'오늘의 탐구')+'</div><h2>'+title+'</h2><p>'+a+'</p><p>'+b+'</p>'+
 '<div class="ask">'+mascot+'<div>'+q+'</div></div></article>'+
 (lobby?invite():'<aside class="lab '+(!step?'poster':'')+'"></aside>')+'</section>'
 if(!lobby){
  const at=step
  currentLab=mountLab(at,$('.lab'),{
   send:role==='teacher'?(action,value)=>transmit({type:at===7?'slits':'lab',step:at,action,value}):null,
   now:()=>live.now()
  })
  syncLab()
 }
}
function game(){
 $('#stage').innerHTML='<section class="gameCard"><div><div class="eyeline">두 개의 문, 이중슬릿의 비밀</div><h2>퀀텀의<br><em>양자 대모험</em></h2><p>두 대포로 성문을 겨냥하고, 경로를 측정할 때와 측정하지 않을 때의 무늬를 비교해 봐.</p>'+btn('play',ic('play')+'웹게임 시작','gold')+btn('go9','VR로 체험했어요 · 소감 쓰기','soft')+'</div></section>'
}
function openGame(){
 gameOpen=true
 $('.shell').inert=true
 $('#toast').classList.remove('show')
 const frame=document.createElement('div')
 frame.id='playFrame'
 frame.innerHTML='<iframe title="퀀텀의 양자 대모험" src="/game/" allowfullscreen></iframe><div>'+btn('return','수업으로 돌아가기')+btn('go9','소감 쓰기 '+ic('next'),'gold')+'</div>'
 app.append(frame)
 if(poll&&role==='student')gameInvite()
 frame.querySelector('iframe').focus()
}
window.addEventListener('message',e=>{
 if(gameOpen&&e.origin===location.origin&&e.source===$('#playFrame iframe')?.contentWindow&&e.data==='game-finished')go(9)
})
function movies(which=-1){
 const v=media[which]
 pop('<h3>탐구 영상</h3>'+(v?'<iframe class="video" title="'+v[4]+'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+v[0]+'?rel=0&playsinline=1&start='+v[1]+(v[2]?'&end='+v[2]:'')+'"></iframe><p>'+v[3]+' · '+v[4]+'</p><a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+v[0]+'&t='+v[1]+'s">YouTube에서 보기 ↗</a>':which===3?'<video class="video" src="/game/experiment.mp4" controls playsinline></video>':'<p>각자 재생할 수 있어요. 외부 영상은 선택한 뒤에만 YouTube에 연결됩니다.</p>')+
 '<div class="videos">'+[...media,[null,0,0,'게임 속 실험','공과 물결이 두 문을 지나면?','교실용 영상 · 44초']].map((m,i)=>btn('watch'+i,ic('film')+'<span><small>'+m[3]+'</small>'+m[4]+'<small>'+m[5]+'</small></span>',i===which?'selected':'soft')).join('')+'</div>','media')
}
function resources(){
 pop('<h3>한 차시 수업 안내</h3><p>두 틈을 지나는 공과 전자의 차이를 비교하고, 경로를 측정하면 간섭무늬가 어떻게 달라지는지 설명해 봅시다.</p>'+
 '<div class="schedule"><b>5분　예상하기</b><p>학생은 학습 코드로 입장합니다. 두 문 뒤에 어떤 흔적이 생길지 예상합니다.</p><b>15분　작은 세계 탐구</b><p>교사가 단계를 바꾸거나 실험을 진행하면 학생 화면도 따라갑니다. 영상은 각자 재생합니다.</p><b>15분　VR 또는 웹게임</b><p>게임부터는 각자 진행합니다. 상단의 단계로 자유롭게 이동하고, 학생은 ‘선생님 따라가기’로 다시 합류할 수 있습니다.</p><b>10분　소감과 퀴즈</b><p>소감을 나눈 뒤 교사가 퀴즈를 열면 같은 문제를 풉니다. 교사는 보기별 응답 그래프를 보고 정답을 공개하거나 다음 문제로 넘어갈 수 있습니다.</p></div>'+
 '<p>수업은 8시간 뒤 자동으로 끝납니다. 교사가 종료하면 게시판과 퀴즈 응답도 함께 지워집니다. 개인 정보는 쓰지 마세요.</p><h4>더 알아보기</h4>'+sources.map(([n,u])=>'<a target="_blank" rel="noopener" href="'+u+'">'+n+' ↗</a>').join(''))
}

const colors=['노랑','하늘','분홍','초록','보라']
const all=()=>live?notes:solo
function board(){
 $('#stage').innerHTML='<div class="board"><div class="stream left" aria-hidden="true"></div><section class="memo"><div class="eyeline">우리의 발견</div><h2>어떤 순간이 가장 신기했어?</h2>'+
 '<p>예상과 달랐던 점이나 궁금한 점을 자유롭게 남겨 봐.</p><form id="noteForm"><input id="alias" maxlength="10" placeholder="별명 (선택)" aria-label="별명" autocomplete="off" value="'+clean(nickname)+'">'+
 '<div class="paper c'+color+'"><textarea maxlength="180" id="thought" aria-label="소감" required placeholder="나는 두 문을 지난 전자가…">'+clean(draft)+'</textarea><span id="length">'+draft.length+' / 180</span></div>'+
 '<div class="row">'+colors.map((c,i)=>'<button type="button" aria-label="'+c+'" aria-pressed="'+(color===i)+'" class="swatch c'+i+'" data-act="color'+i+'"></button>').join('')+'<button id="post" class="gold">붙이기</button></div>'+
 '<small>'+(live?'이 수업에 참여한 모두가 볼 수 있어요. 실명과 연락처는 쓰지 마세요.':'혼자 보기에서는 이 화면에서만 보여요. 나가면 지워집니다.')+'</small></form>'+
 '<div class="group">'+btn('all','모아 보기 <span id="num"></span>')+btn('pause',paused?ic('play')+'움직이기':ic('pause')+'멈추기')+'</div></section><div class="stream right" aria-hidden="true"></div></div>'
 $('#thought').oninput=e=>{draft=e.target.value;$('#length').textContent=draft.length+' / 180'}
 $('#alias').oninput=e=>nickname=e.target.value
 $('#noteForm').onsubmit=e=>{
  e.preventDefault()
  const text=draft.trim()
  if(!text){say('소감을 먼저 적어 주세요.');return}
  const data={type:'post',text,color,name:nickname.trim()||'익명'}
  if(live){if(transmit(data))$('#post').disabled=true}
  else{solo.push({...data,id:crypto.randomUUID()});paintNotes();posted()}
 }
 paintNotes()
}
function posted(){
 draft='';if($('#thought')){$('#thought').value='';$('#length').textContent='0 / 180';$('#post').disabled=false}
 say('소감을 붙였어요!')
}
const note=(n,remove=false)=>'<div class="sticky c'+n.color+'"><p>'+clean(n.text)+'</p><strong>— '+clean(n.name)+'</strong>'+(remove?btn('del'+n.id,'지우기','del'):'')+'</div>'
function paintNotes(){
 if(!$('.board'))return
 const data=[...all()].reverse()
 $('#num').textContent=data.length
 $('.board').classList.toggle('paused',paused)
 document.querySelectorAll('.stream').forEach((el,i)=>{
  let items=data.filter((_,j)=>j%2===i)
  if(!items.length){
   el.innerHTML='<div class="hintPaper c'+(i?1:0)+'">'+(i?'친구의 소감을 기다리고 있어요.':'첫 소감을 붙여 보세요.')+'</div>';return
  }
  const old=el.firstElementChild?.getAnimations()[0]?.currentTime||0
  const height=el.clientHeight
  let group='<div style="min-height:'+height+'px">'+items.map(n=>note(n)).join('')+'</div>'
  el.innerHTML='<div class="flow" style="--speed:'+Math.max(42,items.length*12)+'s">'+group+group+'</div>'
  const anim=el.firstElementChild.getAnimations()[0]
  if(anim)anim.currentTime=old
 })
}
function allNotes(){
 pop('<h3>모두의 소감 · '+all().length+'</h3><div class="wallGrid">'+([...all()].reverse().map(n=>note(n,role!=='student')).join('')||'<p>아직 붙인 소감이 없어요.</p>')+'</div>','wall')
}
function quiz(){
 if(liveQuiz())return renderLiveQuiz($('#stage'),poll,role==='teacher',online)
 const item=questions[number]
 if(!item){
  const score=answers.filter((v,i)=>v===questions[i][2]).length
  $('#stage').innerHTML='<section class="finish">'+mascot+'<div class="eyeline">탐구 완료</div><h2>5문제 중 '+score+'문제 정답!</h2><p>오늘의 발견을 한 문장으로 친구에게 이야기해 봐.</p><div class="review">'+questions.map(([q,a,k,why,to],i)=>'<details><summary>'+(answers[i]===k?'✓':'다시 보기')+'　'+q+'</summary><p>'+a[k]+'<br>'+why+'</p>'+btn('go'+to,'관련 개념으로')+'</details>').join('')+'</div><div class="group">'+btn('again','다시 풀기')+btn('go9','소감 나누기','gold')+'</div></section>';return
 }
 const [q,list,correct,why]=item,answered=answers[number]!==undefined
 $('#stage').innerHTML='<section class="quiz"><div class="eyeline">마무리 퀴즈　'+(number+1)+' / 5</div><h2>'+q+'</h2><div class="options">'+list.map((s,i)=>
 '<button data-act="answer'+i+'" '+(answered?'disabled':'')+' class="'+(answered&&i===correct?'rightAnswer':answered&&answers[number]===i?'wrongAnswer':'')+'"><b>'+String.fromCharCode(65+i)+'</b>'+s+'</button>').join('')+'</div>'+
 (answered?'<div class="why" role="status"><b>'+(answers[number]===correct?'정답이야!':'정답은 '+String.fromCharCode(65+correct)+'야.')+'</b> '+why+'</div>'+btn('question',(number===4?'결과 보기':'다음 문제')+ic('next'),'gold'):'')+'</section>'
 if(answered)$('#stage').scrollTop=$('#stage').scrollHeight
}
function leave(){
 if(!live){home();return}
 pop('<h3>수업에서 나갈까요?</h3><p>'+(role==='teacher'?'첫 화면으로 나가면 이 탭의 교사 권한이 사라집니다. 수업을 마쳤다면 모두 종료를 선택하세요.':'같은 학습 코드로 다시 참여할 수 있어요.')+'</p><div class="group">'+btn('close','취소')+btn('home','나가기')+(role==='teacher'?btn('end','모두 종료','gold'):'')+'</div>')
}
function act(a){
 if(!a)return
 if(/^go\d+$/.test(a))return go(Number(a.slice(2)))
 if(a.startsWith('watch'))return movies(Number(a.slice(5)))
 if(a.startsWith('color')){
  color=Number(a.at(-1));$('.paper').className='paper c'+color
  document.querySelectorAll('.swatch').forEach((sw,i)=>sw.setAttribute('aria-pressed',color===i));return
 }
 if(a.startsWith('del')){
  const id=a.slice(3)
  if(live)transmit({type:'remove',id})
  else{solo=solo.filter(n=>n.id!==id);paintNotes();allNotes()}
  return
 }
 if(/^vote[0-2]$/.test(a))return pollCommand(null,Number(a.at(-1)))
 if(a.startsWith('answer')&&answers[number]===undefined){
  answers[number]=Number(a.at(-1));return quiz()
 }
 const events={
  host,close,home,leave,resources,play:openGame,all:allNotes,
  quizNext:()=>pollCommand('next'),quizPrevious:()=>pollCommand('previous'),quizReveal:()=>pollCommand('reveal'),
  quizRestart:()=>pop('<h3>퀴즈를 다시 진행할까요?</h3><p>이번 퀴즈의 모든 응답을 지우고 첫 문제로 돌아갑니다.</p><div class="group">'+btn('close','취소')+btn('quizConfirm','다시 진행','gold')+'</div>'),
  quizConfirm:()=>{close();pollCommand('restart')},
  solo:()=>{reset();role='solo';render()},
  movies:()=>movies(),back:()=>go(step-1),forward:()=>go(step+1),return:()=>go(8,false),
  end:()=>pop('<h3>모두의 수업을 끝낼까요?</h3><p>이 코드로 접속한 모두가 퇴장하고 소감과 퀴즈 응답도 삭제됩니다.</p><div class="group">'+btn('close','취소')+btn('confirm','수업 종료','gold')+'</div>'),
  confirm:()=>transmit({type:'end'}),
  pause:()=>{paused=!paused;$('.board').classList.toggle('paused',paused);$('[data-act="pause"]').innerHTML=paused?ic('play')+'움직이기':ic('pause')+'멈추기'},
  code:()=>pop('<h3>학습 코드</h3>'+invite(),'codeBox'),
  copy:async()=>{const url=location.origin+'/?code='+live.session.code;try{await navigator.clipboard.writeText(url);if(modal.open)$('dialog [data-act="copy"]').textContent='복사 완료';else say('참여 링크를 복사했어요.')}catch{prompt('이 주소를 복사하세요.',url)}},
  follow:()=>{following=!following;independent=!following;if(following){if(classStep===8||classStep===9)following=false;go(classStep,false)}else{currentLab?.detach();updateHeader();if(step===10)quiz()}say(following?'선생님과 함께 진행해요.':'이제 각자 이동할 수 있어요.')},
  full:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),
  again:()=>{answers=[];number=0;quiz()},
  question:()=>{number++;$('#stage').scrollTop=0;quiz()}
 }
 events[a]?.()
}
document.addEventListener('click',e=>act(e.target.closest('[data-act]')?.dataset.act))
document.addEventListener('keydown',e=>{
 if(!role||gameOpen||modal.open||['INPUT','TEXTAREA','VIDEO'].includes(e.target.tagName)||e.repeat)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  if(liveQuiz()){
   if(role==='teacher')pollCommand(e.key==='ArrowLeft'?'previous':'next')
   return
  }
  go(step+(e.key==='ArrowLeft'?-1:1))
 }
})
const session=saved()
home()
if(session&&(!location.search||new URLSearchParams(location.search).get('code')===session.code))connect(session)


