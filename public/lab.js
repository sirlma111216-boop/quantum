import {sampleStream,initialLab,changeLab} from './lab-session.js'
import {mountTunnel} from './tunnel.js'
import {mountSlits} from './slits.js'
const label=(x,y,text,color='#e5efff',size=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'" font-weight="700">'+text+'</text>'
const circle=(x,y,r,c,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+extra+'/>'
const line=(x,y,X,Y,c='#4e689c',w=2)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const button=(id,t)=>'<button class="labBtn" data-lab="'+id+'">'+t+'</button>'
const gold='#ffdb64',blue='#56edff',rose='#ff9ac9'
const bell=random=>Math.sqrt(-2*Math.log(random()||1))*Math.cos(2*Math.PI*random())
const bound=(v,a,b)=>Math.max(a,Math.min(v,b))
export function mountLab(step,el,session={}){
 if(step===7)return mountSlits(el,session)
 const svg=(body)=>'<svg class="viz" viewBox="0 0 516 265" role="img" aria-label="조작 결과 그림">'+body+'</svg>'
 if(step===0){
  el.innerHTML='<img class="illustration" src="light.png" alt="전등에서 오는 빛을 살펴보는 퀀텀">'
  return
 }
 const bases=[
  null,
  ['광자 보내기',button('one','한 개 더')+button('clear','초기화'),'별 한 개는 같은 색의 광자 한 개를 뜻해요.'],
  ['어디에 도착할까?',button('one','전자 1개')+button('many','100개 더')+button('clear','초기화'),'같은 조건에서 반복한 도착 위치 모형이에요.'],
  ['공과 전자의 도착점',button('many','각각 5번 보내기')+button('clear','초기화'),'공은 공기와 바람의 영향을 무시한 모형이에요.'],
  ['물결 합치기','<label class="slider">두 번째 물결 이동<input type="range" min="0" max="100" value="0" aria-label="두 번째 물결 이동"></label>','물결은 양자의 간섭을 이해하기 위한 비유예요.'],
  ['얽힌 입자 한 쌍',button('one','새 쌍 측정하기')+button('clear','초기화'),'같은 색이 나온 기록만으로 얽힘을 증명할 수는 없어요.'],
  ['장벽 통과 실험',button('thin','얇게')+button('thick','두껍게')+button('many','100개 보내기'),'입자의 움직임과 통과 확률은 이해를 돕기 위한 모형이에요.']
 ]
 const [title,actions,note]=bases[step]
 el.innerHTML='<div class="labTop"><i></i>'+title+'</div><div class="draw"></div><div class="labActions">'+actions+'</div><small>'+note+'</small><div class="sr" role="status"></div>'
 const lab=step===6?mountTunnel(el,session):mountSimple(step,el,svg,session)
 const controls=el.querySelector('.labActions')
 const hint=document.createElement('small')
 hint.textContent='직접 실험하려면 화면 위의 ‘선생님과 함께’를 눌러 주세요.'
 hint.hidden=true
 el.append(hint)
 return {
  sync(state){
   lab.sync(state)
   if(session.send)return
   const first=hint.hidden
   el.classList.add('watching')
   hint.hidden=false
   controls.inert=true
   if(first||step===6){
    const diagram=el.querySelector('.draw')
    const bounds=diagram.getBoundingClientRect(),stage=el.closest('#stage').getBoundingClientRect()
    if(bounds.bottom>stage.bottom||bounds.top<stage.top)diagram.scrollIntoView({block:'center'})
   }
  },
  detach(){
   el.classList.remove('watching')
   controls.inert=false
   hint.hidden=true
   lab.detach?.()
  }
 }
}

function mountSimple(step,el,svg,session){
 let state=initialLab(step)
 const slider=el.querySelector('input')

 const btn=id=>el.querySelector('[data-lab="'+id+'"]')
 function render(){
  const {count,shift,seed}=state
  const random=sampleStream(seed),points=[]
  if(step===2){
   for(let i=0;i<count;i++)points.push([bound(258+bell(random)*62,40,475),bound(115+bell(random)*29,37,195)])
  }else if(step===3){
   for(let i=0;i<count;i++){
    const r=random()**.65*86,a=random()*6.283
    points.push([r*Math.cos(a),r*Math.sin(a)])
   }
  }else if(step===4)slider.value=shift
  let body='',summary=''
  if(step===1){
   for(let i=0;i<6;i++){
    const x=68+i*76
    body+=circle(x,106,29,i<count?'#ffb33133':'#0e2149','stroke="'+(i<count?gold:'#48638e')+'" stroke-dasharray="4 3"')
    if(i<count)body+=label(x,120,'✦',gold,42)
   }
   summary='광자 '+count+'개 · 전체 에너지 '+count+'묶음'
   body+=label(258,201,summary,blue,23)
   btn('one').disabled=count>=6
  }
  if(step===2){
   body+='<rect x="30" y="26" width="456" height="180" fill="#06102d" stroke="#5875a9" rx="12"/>'
   for(const [x,y] of points)body+=circle(x,y,3,blue)
   if(!points.length)body+=label(258,123,'아래 버튼으로 전자를 보내 봐!',blue)
   summary='도착한 전자 '+points.length+'개'
   body+=label(258,243,summary,gold)
   btn('many').disabled=points.length>=2000;btn('one').disabled=points.length>=2000
  }
  if(step===3){
   for(let i=0;i<2;i++){
    const x=137+242*i,c=i?blue:gold
    body+=label(x,32,i?'전자':'축구공',c)
    for(const r of [87,56,24])body+=circle(x,140,r,'#20336c','stroke="#6783ba"')
    for(const [a,b] of points)body+=circle(x+(i?a:0),140+(i?b:0),i?4:9,c)
   }
   summary='각각 '+points.length+'번 시도'
   body+=label(258,257,summary)
   btn('many').disabled=points.length>=100
  }
  if(step===4){
   const off=shift*Math.PI/50
   for(let n=0;n<3;n++){
    const y=[44,119,209][n],c=[blue,rose,gold][n]
    body+=label(49,y+6,['물결 1','물결 2','합'][n],c,16)+line(90,y,490,y)
    let path=''
    for(let x=0;x<=400;x++){
     const a=Math.sin(x*Math.PI/80),b=Math.sin(x*Math.PI/80+off)
     path+=(x?'L':'M')+(90+x)+' '+(y-21*[a,b,a+b][n])
    }
    body+='<path d="'+path+'" stroke="'+c+'" fill="none" stroke-width="4" stroke-linecap="round"/>'
   }
   summary=shift===50?'두 물결이 서로 지워졌어!':shift===0||shift===100?'봉우리가 만나 더 높아졌어!':'막대를 가운데로 옮겨 봐.'
  }
  if(step===5){
   const pairs=[]
   for(let i=Math.max(0,count-10);i<count;i++)pairs.push(sampleStream(seed+i)()>.5)
   const last=pairs.at(-1),color=last===undefined?'#5470a4':last?blue:gold
   body+=line(142,102,374,102)+label(258,82,'같은 방식',blue,16)
   for(const x of [142,374]){
    body+=label(x,32,x===142?'나의 측정':'친구의 측정')
    body+=circle(x,103,50,color+'33','stroke="'+color+'"')+circle(x,103,37,color)+label(x,111,last===undefined?'?':last?'파랑':'노랑','#0e2342',21)
   }
   summary=count?'새 쌍 '+count+'개 중 '+count+'개가 일치했어.':'어떤 색이 나올지 예상해 봐.'
   body+=label(258,201,summary)
   pairs.forEach((p,i)=>{for(const j of [0,1])body+=circle(72+i*41+j*13,238,6,p?blue:gold)})
  }
  el.querySelector('.draw').innerHTML=svg(body)
  el.querySelector('[role="status"]').textContent=summary
  if(step===4)el.querySelector('small').textContent=summary+' 물결로 설명한 비유야.'
 }
 el.onclick=e=>{
  const action=e.target.closest('[data-lab]')?.dataset.lab
  if(!action)return
  if(session.send)return session.send(action)
  state=changeLab(step,state,action)||state
  render()
 }
 // Preview each movement locally, send the latest value at most every
 // 80 ms while dragging, and send the final position on release.
 let timer=null,lastSent=null,pending=false
 function publish(){
  clearTimeout(timer)
  timer=null
  if(el.isConnected&&lastSent!==state.shift&&session.send('shift',state.shift)){
   lastSent=state.shift
   pending=true
  }
 }
 if(slider){
  slider.oninput=()=>{
   state={shift:Number(slider.value)}
   render()
   if(session.send&&timer===null)timer=setTimeout(publish,80)
  }
  if(session.send)slider.onchange=publish
 }
 render()
 return {
  sync(next){
   // Avoid snapping a teacher's slider back on delayed echoes.
   if(slider&&session.send){
    if(next.shift===lastSent)pending=false
    if(timer!==null||pending)return
    lastSent=next.shift
   }
   state=next
   render()
  }
 }
}
