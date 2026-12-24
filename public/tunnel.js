const cyan='#56edff', gold='#ffdb64'
const rows=10, total=100, speed=.21
const startX=column=>162-column*14
const lane=row=>62+row*13.4
const fade=160

// Distances and times are display units. Each electron has one sampled outcome.
export function makeTrial(thick,random=Math.random){
 const left=thick?201:240, right=516-left
 const reflected=Array(rows).fill(0),passed=Array(rows).fill(0)
 const particles=Array.from({length:total},(_,i)=>{
  const row=i%rows,column=Math.floor(i/rows),x=startX(column)
  const pass=random() < (thick ? 0.035 : 0.30)
  const begin=column*247+random()*125
  const hit=begin+(left-5-x)/speed
  const exit=hit+fade
  const from=pass?right+5:left-5
  const to=pass?480-14*passed[row]++:36+14*reflected[row]++
  return {row,x,pass,begin,hit,exit,from,to,end:exit+Math.abs(to-from)/speed}
 })
 return {left,right,particles,duration:Math.max(...particles.map(p=>p.end))}
}

export function mountTunnel(el){
 const draw=el.querySelector('.draw'),status=el.querySelector('[role="status"]')
 const button=id=>el.querySelector('[data-lab="'+id+'"]')
 const send=button('many')
 let thick=false,frame=0,trial=null,paused=false,elapsed=0,started=0
 let dots,flashes,summary,returned,transmitted,progress
 function prepare(){
  cancelAnimationFrame(frame)
  trial=null;paused=false;elapsed=0
  button('thin').setAttribute('aria-pressed',!thick)
  button('thick').setAttribute('aria-pressed',thick)
  send.textContent='100개 보내기'
  const left=thick?201:240,width=516-left*2
  draw.innerHTML=`<svg class="viz" viewBox="0 0 516 265" role="img" aria-label="전자 100개가 왼쪽에서 장벽에 다가가 반사되거나 오른쪽에서 발견되는 모형">
   <defs>
    <linearGradient id="barrier"><stop stop-color="#ac82ff"/><stop offset=".16" stop-color="#8458cc"/><stop offset="1" stop-color="#57349c"/></linearGradient>
    <linearGradient id="pulse"><stop stop-color="white"/><stop offset="1" stop-color="#b8faff" stop-opacity="0"/></linearGradient>
    <linearGradient id="trail"><stop stop-color="${cyan}" stop-opacity="0"/><stop offset="1" stop-color="${cyan}" stop-opacity=".78"/></linearGradient>
    <linearGradient id="transit"><stop stop-color="${gold}" stop-opacity="0"/><stop offset="1" stop-color="${gold}" stop-opacity=".86"/></linearGradient>
   </defs>
   <g text-anchor="middle" font-size="18" font-weight="700">
    <text x="104" y="31" fill="${cyan}" data-count="back">반사 0개</text>
    <text x="258" y="31" fill="#ff9ac9">${thick?'두꺼운':'얇은'} 장벽</text>
    <text x="412" y="31" fill="${gold}" data-count="pass">통과 0개</text>
    <text x="258" y="242" fill="${gold}" data-summary>전자 100개 준비</text>
   </g>
   <rect x="${left}" y="48" width="${width}" height="157" rx="6" fill="url(#barrier)" stroke="#ceabff"/>
   ${Array.from({length:rows},(_,i)=>`<rect data-flash x="${left}" y="${lane(i)-6}" width="36" height="12" opacity="0" fill="url(#pulse)"/>`).join('')}
   <path d="M17 205 H499" stroke="#465f99" stroke-width="2"/>
   <path d="M17 205 H499" stroke="${cyan}" stroke-width="2" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100" data-progress/>
   ${Array.from({length:total},(_,i)=>`<g data-dot transform="translate(${startX(Math.floor(i/rows))} ${lane(i%rows)})">
    <path d="M-20 -1L0 -2.6V2.6L-20 1Z" fill="url(#trail)" visibility="hidden"/>
    <circle r="3.95" fill="${cyan}"/>
   </g>`).join('')}
  </svg>`
  dots=[...draw.querySelectorAll('[data-dot]')]
  flashes=draw.querySelectorAll('[data-flash]')
  summary=draw.querySelector('[data-summary]')
  returned=draw.querySelector('[data-count="back"]')
  transmitted=draw.querySelector('[data-count="pass"]')
  progress=draw.querySelector('[data-progress]')
  status.textContent=(thick?'두꺼운':'얇은')+' 장벽, 전자 100개 준비'
 }
 function paint(t){
  let back=0,pass=0
  const glow=Array(rows).fill(0)
  trial.particles.forEach((p,i)=>{
   const dot=dots[i],tail=dot.firstElementChild,point=dot.lastElementChild
   if(t<p.begin)return
   let x=p.x,y=lane(p.row)
   if(t<p.hit){
    x+=speed*(t-p.begin)
    y-=Math.min(3.4,(t-p.begin)*.04)
    tail.setAttribute('visibility','visible')
   }else if(t<p.exit){
    // Show the interaction without drawing a definite trajectory inside the barrier.
    glow[p.row]=Math.sin(Math.PI*(t-p.hit)/fade)*.86
    dot.setAttribute('visibility','hidden')
    return
   }else{
    if(p.pass)pass++;else back++
    if(!dot.hasAttribute('data-outcome')){
     dot.setAttribute('visibility','visible')
     dot.setAttribute('data-outcome',p.pass?'pass':'back')
     if(p.pass){
      point.setAttribute('fill',gold)
      tail.setAttribute('fill','url(#transit)')
     }else tail.setAttribute('transform','scale(-1 1)')
    }
    if(dot.hasAttribute('data-rest'))return
    const moving=t<p.end
    x=moving?p.from+(p.pass?1:-1)*speed*(t-p.exit):p.to
    y+=Math.min(3.4,Math.max(0,(p.end-t)*.05))
    tail.setAttribute('visibility',moving?'visible':'hidden')
    if(moving){
     const length=Math.min(1,(Math.abs(x-p.from)+5)/20)
     tail.setAttribute('transform','scale('+(p.pass?length:-length)+' 1)')
    }
    if(!moving)dot.setAttribute('data-rest','')
   }
   dot.setAttribute('transform','translate('+x.toFixed(2)+' '+y.toFixed(2)+')')
  })
  flashes.forEach((rect,i)=>rect.setAttribute('opacity',glow[i]))
  returned.textContent='반사 '+back+'개'
  transmitted.textContent='통과 '+pass+'개'
  progress.setAttribute('stroke-dashoffset',100-back-pass)
  summary.textContent=t>=trial.duration?'100개 중 '+pass+'개 통과':back+pass?'결과 확인　'+(back+pass)+' / 100':'전자가 장벽으로 이동 중'
 }
 function tick(now){
  if(!el.isConnected||!trial||paused)return
  elapsed=Math.max(0,now-started)
  paint(elapsed)
  if(elapsed<trial.duration){frame=requestAnimationFrame(tick);return}
  send.textContent='100개 다시 보내기'
  status.textContent=returned.textContent+', '+transmitted.textContent
  trial=null
 }
 function run(){
  if(!trial){
   prepare()
   trial=makeTrial(thick)
   status.textContent='전자 100개를 보내는 중'
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)elapsed=trial.duration+1
  }else if(!paused){
   paused=true;cancelAnimationFrame(frame)
   send.textContent='계속하기'
   status.textContent='일시 정지, '+returned.textContent+', '+transmitted.textContent
   return
  }
  paused=false
  send.textContent='일시 정지'
  started=performance.now()-elapsed
  tick(performance.now())
 }
 button('thin').onclick=()=>{thick=false;prepare()}
 button('thick').onclick=()=>{thick=true;prepare()}
 send.onclick=run
 prepare()
}
