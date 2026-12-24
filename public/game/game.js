'use strict';
const $ = s=>document.querySelector(s)
const scene=$('#scene'), hud=$('#hud'), tools=$('#tools'), menu=$('#menu')
const symbols={
 atom:'<g fill="none"><ellipse cx="12" cy="12" rx="11" ry="4.1"/><ellipse cx="12" cy="12" rx="11" ry="4.1" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4.1" transform="rotate(120 12 12)"/></g><circle cx="12" cy="12" r="1.7" fill="#ffdf62" stroke="none"/>',
 play:'<path fill="currentColor" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
 sound:'<path d="M11 4 6 8H3v8h3l5 4zM15 8a5 5 0 0 1 0 8M18 4a10 10 0 0 1 0 16"/>',
 mute:'<path d="M11 4 6 8H3v8h3l5 4zM16 9l6 6m0-6-6 6"/>',
 full:'<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
 small:'<path d="M8 4v5H3m18 0h-5V4M3 15h5v5m8 0v-5h5"/>',
 help:'<path d="M8 8a4 4 0 1 1 6 3.45q-2 1-2 3M12 18.5v.3" stroke-width="2.7"/>',
 home:'<path d="M3 10l9-7 9 7v10H3zM10 20v-7h4v7"/>',
 next:'<path d="m9 5 7 7-7 7"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>',
 target:'<circle cx="12" cy="12" r="7.5"/><path d="M2 12h6m8 0h6M12 2v6m0 8v6"/>',
 video:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M10 9v6l5-3Z" fill="currentColor"/>',
 repeat:'<path d="M4 11a8 8 0 1 1 1.6 6M4 4v7h7"/>'
}
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(n==='atom'?1.1:2.1)+'" stroke-linecap="round" stroke-linejoin="round">'+symbols[n]+'</svg>'}
const button=(act,label,cls='primary',sym='')=>'<button type="button" class="'+cls+'" data-do="'+act+'">'+(sym?icon(sym):'')+label+'</button>'
const round=(act,title,sym=act)=>'<button type="button" data-do="'+act+'" class="round" aria-label="'+title+'" title="'+title+'">'+icon(sym)+'</button>'
const file=p=>window.FILES?.[p]||p
const art=(name)=>file('art/'+name+'.webp')
const img=(name,alt='')=>'<img draggable="false" src="'+art(name)+'" alt="'+alt+'">'
const media=n=>file('audio/'+n+'.mp3')
const names=['여행 준비','현실세계','양자세계','히든게임']
const music=['s2637','s1188','s94','s118']
let level=0,mode='',nextStep,skipStep,choose,mission=null,muted=false,track='',lastVoice=[],speechIndex=0
let soundTrack=new Audio(),voice=new Audio(),effect=new Audio()
soundTrack.loop=true
function play(a){a.play().catch(()=>{})}
function bgm(id){
 if(track===id)return
 track=id;soundTrack.pause()
 if(id){soundTrack.src=media(id);soundTrack.volume=.115;play(soundTrack)}
}
function fx(id){effect.src=media(id);effect.volume=.42;play(effect)}
function narrate(...ids){
 voice.pause();voice.onended=null;lastVoice=ids;speechIndex=0
 if(!ids.length)return
 function read(){
  voice.src=media(ids[speechIndex]);voice.volume=1
  voice.onended=()=>{if(++speechIndex<ids.length)read()}
  play(voice)
 }
 read()
}
function sound(){
 muted=!muted
 for(const a of [soundTrack,voice,effect,$('video')])if(a)a.muted=muted
 drawTools()
}
function drawTools(){
 tools.innerHTML=(mode!=='home'?round('home','처음 화면'):'')+round('help','게임 방법')+
 round('sound',muted?'소리 켜기':'소리 끄기',muted?'mute':'sound')+
 (document.fullscreenEnabled?round('full',document.fullscreenElement?'전체 화면 종료':'전체 화면',document.fullscreenElement?'small':'full'):'')
}
document.addEventListener('fullscreenchange',drawTools)
function screen(type,bg,html){
 mission=null;mode=type;nextStep=choose=skipStep=null;narrate();effect.pause()
 scene.className=bg;scene.innerHTML=''
 hud.innerHTML=(type==='home'?'':level?'<div class="chapter original">'+img(['','1_28','1_65','1_70'][level],names[level])+'</div>':'<div class="chapter">'+names[level]+'</div>')+html
 drawTools()
 if(bg==='space'||bg==='home'){
  for(let i=0;i<48;i++){
   let star=document.createElement('i'),n=Math.random()*2.5+1
   star.className='spark';star.style.cssText='width:'+n+'px;height:'+n+'px;left:'+Math.random()*100+'%;top:'+Math.random()*85+'%;animation-delay:-'+Math.random()*3+'s'
   scene.appendChild(star)
  }
 }
}
function home(){
 bgm('');level=0
 screen('home','home','<div class="brand">'+icon('atom')+'<span>QUANTUM <span>EDU</span></span></div>'+
 '<section class="hero"><h1 class="logo"><span>퀀텀의</span><strong>양자 대모험</strong><i>✦</i></h1><p class="sub">두 개의 문, 이중슬릿의 비밀</p><div class="homeActions">'+
 button('start','게임 시작','primary','play')+button('stages','단계 선택','secondary','grid')+'</div></section>'+button('video','실험 영상 보기','movieLink','video'))
}
function popup(title,contents){
 menu.innerHTML=round('close','닫기')+'<h2>'+title+'</h2>'+contents
 if(!menu.open)menu.showModal()
 for(const a of [voice,effect,soundTrack,$('video')])if(a && !a.paused){a.dataset.resume='yes';a.pause()}
}
function closeMenu(){
 menu.close()
 for(const a of [voice,effect,soundTrack,$('video')])if(a?.dataset.resume){delete a.dataset.resume;play(a)}
 if(mission)mission.last=performance.now()
}
menu.addEventListener('cancel',e=>{e.preventDefault();closeMenu()})
function stages(){
 popup('단계 선택','<div class="list">'+names.map((n,i)=>button('stage'+i,'<span class="num">0'+i+'</span><div>'+n+'<small>'+['퀀텀과 만나기','볼대포와 물대포 쏘기','무늬 비교와 퀴즈','차원사냥꾼의 등장'][i]+'</small></div>'+icon('next'),'secondary')).join('')+'</div>')
}
function help(){
 popup('게임 방법','<div class="help"><p><b>1. 대포 이동</b><br>아래의 위치 조절 막대나 키보드 A, D로 대포를 움직여요.</p><p><b>2. 포신 조준</b><br>화면에서 목표를 누르거나, 각도 조절 막대 또는 방향키 ← →로 조준해요. 조준선이 초록색으로 바뀌면 준비 완료!</p><p><b>3. 발사와 관찰</b><br>발사 버튼이나 스페이스바로 한 번에 10발씩, 총 5회 쏘세요. 양쪽 문을 모두 겨냥해 보세요.</p><p><b>4. 결과 비교</b><br>스크린에 남은 무늬를 기억하고 퀀텀의 퀴즈에 도전하세요.</p></div>'+button('close','확인'))
}
function jump(l){
 level=l;bgm(music[l])
 ;[intro,reality,quantum,hidden][l]()
}
function back(){return level>=2?'space':'hill'}
function talk(lines,done){
 let i=0
 function line(){
  const [clip,caption,action]=lines[i]
  screen('talk',back(),'<div class="guide">'+img('guide','퀀텀')+'</div>'+
  '<section class="talk"><div class="speaker">퀀텀<button aria-label="다시 듣기" data-do="replay">'+icon('repeat')+'</button></div><div class="steps">'+(i+1)+' / '+lines.length+'</div><p>'+caption+'</p>'+
  button('next',(action||'다음')+icon('next'))+'</section>'+(i<lines.length-1?button('skip','대화 건너뛰기 '+icon('next'),'skip'):''))
  const plate={'0-1':'0_39','0-2':'0_39','0-3':'0_48','0-4':'0_34','2-1':'2_46','3-1 3-2':'2_53'}[clip]
  if(plate){
   $('.guide').classList.add('beside')
   hud.insertAdjacentHTML('beforeend','<div class="fact">'+img(plate)+'</div>')
   if(level===3) $('.guide').innerHTML=img('bot','차원사냥꾼')
  }
  narrate(...clip.split(' '))
  nextStep=()=>++i===lines.length?done():line()
  skipStep=done
 }
 line()
}
function card(label,title,content,actions,wide=false){
 screen('card',back(),'<div class="center"><section class="card'+(wide?' wide':'')+'">'+(label?'<div class="eyebrow">'+label+'</div>':'')+(title?'<h2>'+title+'</h2>':'')+content+(actions?'<div class="actions">'+actions+'</div>':'')+'</section></div>')
}
function movie(done){
 bgm('')
 card('이중슬릿 실험','', '<video src="'+file('experiment.mp4')+'" playsinline controls preload="auto" aria-label="입자와 파동의 이중슬릿 실험"></video>',button('next',level?'실험 계속하기':'처음 화면'),true)
 const v=$('video');v.muted=muted;play(v)
 v.onended=()=>{$('[data-do="next"]').focus()}
 nextStep=()=>{if(level)bgm(music[level]);done()}
}
function intro(){
 talk([
 ['0-1','안녕, 어서 와! 내 이름은 퀀텀이야. 나와 함께 양자 세계로 여행을 떠나 볼래?'],
 ['0-2','나는 입자처럼 한 점에서 발견되기도 하고, 파동처럼 퍼져서 간섭을 일으키기도 해.'],
 ['0-3','내 두 가지 특징을 확인할 수 있는 실험이 있어. 바로 이중슬릿 실험이야!'],
 ['0-4','슬릿은 가늘고 긴 틈이야. 두 개의 틈으로 공과 물결을 보내면 어떤 무늬가 나타날까?', '여행 출발']
 ],()=>jump(1))
}
function reality(){
 talk([['1-1','여행은 세 단계로 진행돼. 현실 세계, 양자 세계, 그리고 마지막 히든 게임이 기다리고 있어.'],['1-2 1-3','성문 두 곳이 바로 이중슬릿이야. 먼저 볼대포를 쏘고 성벽 뒤 스크린을 확인해 보자!','조준하기']],()=>battle('ball'))
}
const patterns={
 ball:['1_59','볼대포','두 개의 띠무늬'],water:['1_54','물대포','간섭무늬'],
 qb:['2_33','볼대포','간섭무늬'],qw:['1_54','물대포','간섭무늬'],
 hb:['1_59','볼대포','두 개의 띠무늬'],hw:['2_56','물대포','두 개의 띠무늬']
}
function figures(...keys){
 return '<div class="patterns">'+keys.map(k=>{const [src,gun,name]=patterns[k];return '<figure>'+img(src,gun+' '+name)+'<figcaption>'+gun+' · '+name+'</figcaption></figure>'}).join('')+'</div>'
}
function summary(m){
 const {kind,hits}=m
 const count=hits.reduce((a,b)=>a+b,0)
 if(!count){
  card('다시 도전','성공한 발사가 없어요','<p>문을 눌러 초록색 조준선을 맞춘 후 발사해 보세요.</p>',button('next','다시 조준하기'))
  nextStep=()=>battle(kind);fx('s113');return
 }
 const text={
  ball:['볼대포의 흔적','공은 각자 한 문을 통과해. 여러 번 쏘면 문 뒤에 두 줄이 생겨.','1-5','물대포 준비'],
  water:['물결이 만나면?','두 문에서 퍼진 물결이 서로 강해지거나 약해지면서 여러 줄의 간섭무늬가 생겼어.','1-8 1-9 1-10','실험 영상 보기'],
  quantum:['두 대포 모두 간섭무늬!','어느 문을 지났는지 구별할 수 없을 때, 하나씩 도착한 양자도 모이면 간섭무늬를 만들 수 있어.','2-6','퀴즈 풀기'],
  hidden:['차원사냥꾼 퇴치 성공!','이번에는 두 대포 모두 간섭무늬가 사라졌어. 차원사냥꾼이 어느 문을 지나는지 기록하고 있었거든.','3-6','이전 결과 떠올리기']
 }[kind]
 const keys={ball:['ball'],water:['ball','water'],quantum:['qb','qw'],hidden:['hb','hw']}[kind]
 card('미션 완료　·　조준 성공 '+count+' / 5',text[0],figures(...keys)+'<p>'+text[1]+'</p><div class="stagehint">실험 예시 무늬 · 이번 통과 '+count*10+'발</div>',button('retry','다시 쏘기','secondary','repeat')+button('next',text[3]+icon('next')))
 fx('s1180');narrate(...text[2].split(' '))
 $('.eyebrow').insertAdjacentHTML('beforebegin','<div class="clear">'+img('1_27','MISSION CLEAR')+'</div>')
 nextStep=({
  ball:()=>talk([['1-6 1-7','좋아! 이번엔 물대포야. 두 문에서 퍼져 나간 물결은 어떤 무늬를 만들까?','물대포 쏘기']],()=>battle('water')),
  water:()=>movie(predict),
  quantum:()=>quiz(0),
  hidden:()=>quiz(2)
 })[kind]
 $('[data-do="retry"]').onclick=()=>battle(kind)
}
function originalQuestion(src,title,options,label){
 const body=options.map(([action,key,alt])=>button(action,img(key,alt),'originalOption')).join('')
 card(label,'','<div class="originalQuiz">'+img(src,title)+'<div>'+body+'</div></div><div class="feedback" role="status">답을 선택해 봐!</div><div id="continue"></div>','')
 $('.card').classList.add('quiz')
}
function predict(){
 originalQuestion('0_31','동일한 게임을 양자의 세계에서 진행하면 어떤 결과가 나올까?', [['same','0_43','동일한 결과'],['different','0_42','다른 결과']],'결과 예측')
 narrate('1-11')
 choose=which=>talk([['1-12','네 예상은 ‘'+(which?'다른 결과':'동일한 결과')+'’구나. 이제 양자 세계로 가서 확인해 보자!','양자 세계로']],()=>jump(2))
}
function quantum(){
 talk([['2-1','양자 세계에 온 걸 환영해! 원자와 전자처럼 아주 작은 대상의 행동을 살펴볼 거야.'],
 ['2-2','이번엔 두 대포가 함께 발사돼. 여기서 공과 물은 양자의 두 가지 성질을 표현한 모형이야. 무늬를 잘 기억해 둬!','실험 시작']],()=>battle('quantum'))
}
const questions=[
 ['현실 세계에서 볼대포를 쏘면?',0,'2-7','2-8','공이 지나간 두 문 뒤에 각각 띠가 생겼어.'],
 ['현실 세계에서 물대포를 쏘면?',1,'2-10','2-11','두 문에서 퍼진 물결이 만나 간섭무늬가 생겼어.'],
 ['차원사냥꾼이 오기 전, 양자 세계의 두 대포는 어떤 무늬를 만들었지?',1,'3-7','3-7a','경로를 측정하기 전에는 두 대포 모두 간섭무늬였어.']
]
function quiz(i){
 const [q,answer,ask,success,why]=questions[i]
 const labels=i===2?['모두 띠무늬','모두 간섭무늬']:['두 개의 띠무늬','간섭무늬']
 originalQuestion(['2_25','2_28','2_27'][i],q,labels.map((s,j)=>['opt'+j,(i===2?['2_30','2_48']:['2_42','2_45'])[j],s]),'기억력 퀴즈　'+(i+1)+' / 3')
 narrate(ask)
 choose=index=>{
  const el=$('[data-do="opt'+index+'"]')
  if(index!==answer){
   el.classList.add('wrong');$('.feedback').textContent='한 번 더 생각해 봐. '+['공은 문을 지나 그대로 나아갔어.','물결은 겹치면서 강해지거나 약해졌어.','아직 경로를 측정하지 않았을 때야.'][i]
   fx('s113');narrate(i===2?'3-7b':'2-9');return
  }
  choose=null;el.classList.add('correct');fx('s132');narrate(success)
  $('.feedback').textContent='정답! '+why
  $('#continue').innerHTML=button('next','다음'+icon('next'))
  $('#continue').scrollIntoView({block:'nearest'})
  nextStep=()=>i===0?quiz(1):i===1?beforeHidden():finishStory()
 }
}
function beforeHidden(){
 talk([['2-12 2-13','현실에서는 볼대포와 물대포의 결과가 달랐어. 그런데 양자 세계에서는 둘 다 간섭무늬였지?'],
 ['2-14','양자 하나하나는 스크린의 한 점에서 발견돼. 하지만 아주 많이 쌓이면 규칙적인 무늬가 보여.'],
 ['2-15','두 경로를 구별할 수 없으면 두 가능성이 간섭할 수 있어. 이제 누군가 경로를 기록한다면 어떻게 될까?','히든 게임']],()=>jump(3))
}
function hidden(){
 talk([['3-1 3-2','침입자 발생! 차원사냥꾼이 나타났어. 녀석들이 양자가 어느 문을 통과하는지 측정하고 있어!'],
 ['3-2b 3-3','앞에서처럼 두 대포를 발사해서 차원사냥꾼을 쫓아내자. 이번엔 어떤 무늬가 나타날까?','작전 시작']],()=>battle('hidden'))
}
function finishStory(){
 talk([['3-8 3-9','같은 대포, 같은 두 문이었는데 왜 이번에는 간섭무늬가 사라졌을까?'],
 ['3-10 3-11','달라진 건 차원사냥꾼의 측정이야. 어느 길을 지났는지 구별할 수 있는 정보가 남으면 간섭이 약해져.'],
 ['3-12 3-13 3-14','여기서 관찰은 장치가 양자와 상호작용해서 경로 정보를 남기는 과정이야. 사람이 결과를 직접 볼 필요는 없어.'],
 ['3-15 3-16','차원사냥꾼을 막아 줘서 고마워! 입자처럼 한 점에서 발견되고 파동처럼 간섭하는 성질을 기억해 줘.'],
 ['3-17 3-18 3-19','이제 현실 세계로 돌아갈 시간이야. 안녕, 다음에 또 만나!','여행 마치기']],()=>ending(false))
}
function ending(measured){
 bgm(music[0])
 card('여행 종료','경로를 측정하면 어떻게 될까?',figures(...(measured?['hb','hw']:['qb','qw']))+'<p>'+(measured?'두 경로를 완전히 구별하면 간섭이 사라져. 게임에서는 두 줄로 표현했어.':'경로를 구별하지 않는 실험에서는 두 가능성이 간섭해 여러 줄의 무늬가 보여.')+'</p>'+button('toggle','경로 측정 '+(measured?'켜짐':'꺼짐')+'　⇄','secondary'),button('stages','단계 선택','secondary','grid')+button('home','처음 화면','primary','home'))
 $('.eyebrow').innerHTML='<div class="clear">'+img('2_39','여행종료!')+'</div>'
 $('[data-do="toggle"]').onclick=()=>ending(!measured)
 if(parent!==window){
  const done=document.createElement('button')
  done.className='primary'
  done.textContent='소감 나누러 가기'
  done.onclick=()=>parent.postMessage('game-finished',location.origin)
  $('.actions').prepend(done)
 }
}

