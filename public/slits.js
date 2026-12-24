// Coordinates on the detector are shared between the perspective and enlarged views.
// The curves illustrate probability waves, never a pair of electron trajectories.
const limit=3000
const gaussian=random=>Math.sqrt(-2*Math.log(random()||1))*Math.cos(random()*2*Math.PI)
export function detection(measure,random=Math.random){
 // Sample the sum of two overlapping single-slit envelopes in both modes.
 // Only indistinguishable paths contribute a cross term (rejection sampling).
 const offset=24,width=85
 let x,side
 while(true){
  side=random()<.5?-1:1
  x=side*offset+gaussian(random)*width
  if(Math.abs(x)>214)continue
  if(measure)break
  const contrast=1/Math.cosh(offset*x/(width*width))
  if(2*random()<1+contrast*Math.cos(2*Math.PI*x/62))break
 }
 return {x:(x+214)/428,y:random(),side:measure?side:null}
}
function caption(x,n,text){
 return `<g transform="translate(${x} 26)" font-size="21" font-weight="800">
  <circle cx="-51" cy="-1" r="13" fill="#284881" stroke="#70dcff"/>
  <text x="-51" y="5" font-size="16" fill="#bbf8ff" text-anchor="middle">${n}</text>
  <text x="-30" y="6" fill="#f2f7ff">${text}</text></g>`
}
function equipment(){
 // The slits and the detector are parallel planes. Their horizontal axes are foreshortened.
 return `
 <defs>
  <linearGradient id="metal" x2="0" y2="1">
   <stop stop-color="#e1edff"/><stop offset=".2" stop-color="#84a5df"/>
   <stop offset=".55" stop-color="#455f9e"/><stop offset=".88" stop-color="#253463"/><stop offset="1" stop-color="#526cbd"/>
  </linearGradient>
  <linearGradient id="plate" x1=".1" y1="0" x2=".95" y2="1">
   <stop stop-color="#b7bafa"/><stop offset=".36" stop-color="#8282d4"/><stop offset=".86" stop-color="#48479a"/><stop offset="1" stop-color="#7064c5"/>
  </linearGradient>
  <linearGradient id="beam"><stop stop-color="#65f2ff" stop-opacity=".52"/><stop offset="1" stop-color="#50baff" stop-opacity=".07"/></linearGradient>
  <radialGradient id="source"><stop stop-color="#fff"/><stop offset=".35" stop-color="#7effff"/><stop offset="1" stop-color="#2adeff" stop-opacity="0"/></radialGradient>
  <g id="wavelets" fill="none" stroke="currentColor" stroke-width="2.1">
   ${Array.from({length:7},(_,i)=>{
    const x=14+i*15,h=14+i*7
    return `<path opacity="${.95-i*.09}" d="M${x-8-i*2} -${h} Q${x+10+i*3} 0 ${x-8-i*2} ${h}"/>`
   }).join('')}
  </g>
 </defs>
 <g opacity=".42" stroke="#4666aa" fill="none">
  <path d="M12 226H586 M12 242H586 M12 258H586"/>
  ${Array.from({length:12},(_,i)=>`<path d="M${i*49-14} 258l77 -44"/>`).join('')}
 </g>
 ${caption(91,1,'전자총')}${caption(276,2,'이중슬릿')}${caption(510,3,'스크린')}
 <g stroke="#7997cc" stroke-width="1.6" fill="none">
  <path d="M80 44V94"/><path d="M268 44V57"/><path d="M498 44V56"/>
 </g>
 <g fill="#acddff"><circle cx="80" cy="94" r="3"/><circle cx="268" cy="57" r="3"/><circle cx="498" cy="56" r="3"/></g>
 <g transform="translate(0 149)">
  <ellipse cx="76" cy="84" rx="59" ry="9" fill="#060d2c"/>
  <path d="M55 31H83V73H55Z" fill="url(#metal)"/>
  <rect x="29" y="69" width="85" height="13" rx="5" fill="url(#metal)"/>
  <rect x="17" y="-27" width="62" height="54" rx="10" fill="#293875" stroke="#aabcf7" stroke-width="2"/>
  <path d="M39 -35H83L105 -23V23L83 35H39Z" fill="url(#metal)" stroke="#9dbaf7" stroke-width="1.5"/>
  <rect x="46" y="-35" width="9" height="70" rx="3" fill="#364c8a"/>
  <path d="M62 -35V35" stroke="#58eafa" stroke-width="4"/>
  <rect x="88" y="-19" width="39" height="38" rx="4" fill="url(#metal)" stroke="#abc7ff"/>
  <ellipse cx="126" cy="0" rx="9" ry="19" fill="#081634" stroke="#7a9edc" stroke-width="4"/>
  <ellipse cx="127" cy="0" rx="4" ry="12" fill="#62f6fc"/>
  <path d="M128 -5L224 -36V36L128 5Z" fill="url(#beam)"/>
  <circle cx="131" r="18" fill="url(#source)"/>
  <g fill="none" stroke="#6eeeff" stroke-width="2">
   <path d="M149 -10q6 10 0 20"/><path d="M169 -16q9 16 0 32" opacity=".78"/>
   <path d="M189 -22q12 22 0 44" opacity=".55"/>
  </g>
  <circle data-emission r="5" fill="white" opacity="0"/>
 </g>
 <g transform="matrix(1 -.28 0 1 211 84)">
  <rect x="7" y="4" width="114" height="162" rx="5" fill="#363170" stroke="#8177dc"/>
  <rect width="114" height="162" rx="5" fill="url(#plate)" stroke="#d2d3ff" stroke-width="2"/>
  ${[27,72].map((x,i)=>`<g transform="translate(${x} 23)">
   <rect data-slit width="15" height="116" rx="1.5" fill="#061131" stroke="currentColor" stroke-width="2.4"/>
   <path d="M3 3V112H13" stroke="#344988" stroke-width="4" fill="none"/>
   <path data-slot-light d="M10 7V109" stroke="currentColor" stroke-width="4" opacity=".88"/>
   <g data-sensor="${i}">
    <rect x="-7" y="120" width="29" height="14" rx="4" fill="#162443" stroke="#ffda6a" stroke-width="2"/>
    <circle cx="7.5" cy="127" r="4" fill="#ffda6a"/>
   </g>
  </g>`).join('')}
 </g>
 <g data-waves>
  <use href="#wavelets" transform="translate(328 169)"/>
  <use href="#wavelets" transform="translate(328 128)"/>
 </g>
 <g transform="matrix(1 -.28 0 1 431 86)">
  <rect x="7" y="4" width="138" height="165" rx="6" fill="#284276" stroke="#496cb1"/>
  <rect width="138" height="165" rx="5" fill="#02091d" stroke="#9bc3ff" stroke-width="3"/>
  <rect x="6" y="6" width="126" height="153" rx="2" stroke="#304d7c" fill="none"/>
  <g data-plane><g></g><g></g></g>
 </g>
 <g font-size="18" text-anchor="middle" font-weight="700">
  <text x="80" y="285" fill="#b6cdf8">한 개씩 발사</text>
  <text x="268" y="285" fill="currentColor" data-plate-name>가늘고 긴 두 틈</text>
  <text x="500" y="285" fill="#b6cdf8">도착한 점 기록</text>
 </g>
 <path d="M150 279h35l-7 -6m7 6-7 6M350 279h35l-7 -6m7 6-7 6" fill="none" stroke="#709bdc" stroke-width="2.4" stroke-linejoin="round"/>
 `
}

export function mountSlits(el){
 el.classList.add('slits')
 el.innerHTML=`
  <div class="slitTop">
   <strong>이중슬릿 실험</strong>
   <button data-act="watch3" class="filmLink"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3L17 10 5 17Z" fill="currentColor"/></svg>공·물결 영상 44초</button>
  </div>
  <div class="slitViews" role="group" aria-label="실험 보기 선택">
   <button data-lab="apparatus" aria-pressed="true">실험 장치</button>
   <button data-lab="zoom" aria-pressed="false">스크린 확대</button>
   <button data-lab="compare" aria-pressed="false">무늬 비교</button>
  </div>
  <div class="slitScene">
   <svg viewBox="0 0 600 306" role="img" aria-label="왼쪽 전자총, 가운데 세로로 두 틈이 난 판, 오른쪽 작은 점이 쌓이는 스크린">
    <defs>
     <g id="unmarked" fill="#56edff"></g>
     <g id="marked" fill="#ffdb64"></g>
    </defs>
    <g data-device>${equipment()}</g>
    <g data-detail visibility="hidden">
     <rect x="20" y="25" width="560" height="256" rx="12" fill="#02091d" stroke="#83ace4" stroke-width="2"/>
     <use data-front href="#unmarked"/>
    </g>
    <g data-pair visibility="hidden" font-size="23" font-weight="800" text-anchor="middle">
     <text x="150" y="36" fill="#56edff">경로 측정 꺼짐</text>
     <text x="450" y="36" fill="#ffdb64">경로 측정 켜짐</text>
     <rect x="10" y="55" width="280" height="190" rx="10" fill="#02091d" stroke="#3685ac" stroke-width="2"/>
     <rect x="310" y="55" width="280" height="190" rx="10" fill="#02091d" stroke="#9a8146" stroke-width="2"/>
     <use href="#unmarked" transform="matrix(.495 0 0 .73 1.5 38)"/>
     <use href="#marked" transform="matrix(.495 0 0 .73 301.5 38)"/>
     <g fill="#edf4ff" data-verdict font-size="21">
      <text x="150" y="282">여러 줄의 간섭무늬</text>
      <text x="450" y="282">간섭무늬가 사라짐</text>
     </g>
    </g>
   </svg>
   <div class="slitReadout" role="status"><span></span><strong></strong></div>
  </div>
  <div class="labActions">
   <button class="labBtn" data-lab="switch">경로 측정 켜기</button>
   <button class="labBtn" data-lab="one">1개 보내기</button>
   <button class="labBtn" data-lab="many">500개 추가</button>
   <button class="labBtn" data-lab="clear">초기화</button>
  </div>
  <small class="slitTip"></small>`
 const get=sel=>el.querySelector(sel)
 const btn=name=>get('[data-lab="'+name+'"]')
 const svg=get('svg[role=img]'),device=get('[data-device]'),detail=get('[data-detail]')
 const plane=get('[data-plane]'),pair=get('[data-pair]'),tip=get('.slitTip')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const screens=[get('#unmarked'),get('#marked')]
 const front=get('[data-front]')
 const views=['apparatus','zoom','compare']
 let measure=false,view='apparatus',count=0,active=null
 function update(){
  const comparison=view==='compare'
  get('.slitReadout span').textContent=comparison?'전자 수가 같을 때':'경로 측정 '+(measure?'켜짐':'꺼짐')
  get('.slitReadout strong').textContent=(comparison?'각각 ':'')+'점 '+count+'개'
  get('[data-verdict]').setAttribute('opacity',count>=500?1:0)
  btn('switch').textContent=measure?'경로 측정 끄기':'경로 측정 켜기'
  btn('one').disabled=btn('many').disabled=!!active||count>=limit
  btn('many').textContent=Math.min(500,limit-count||500)+'개 추가'
  tip.textContent=count===limit?'점 3,000개가 쌓였어요. 초기화하면 다시 보낼 수 있어요.':
    comparison?(count<500?'양쪽 모두 한 번에 점 하나가 찍혀요. 500개를 더 보내 보세요.':'양쪽 모두 한 번에 점 하나가 찍혀요. 어느 틈을 지났는지 기록한 오른쪽에서만 간섭무늬가 사라져요.'):
    view==='zoom'?(measure?'경로를 기록하면 두 틈에서 온 점들이 줄무늬 없이 겹쳐요.':'한 점씩 쌓일수록 파동의 성질인 간섭무늬가 뚜렷해져요.'):
    measure?'노란 감지기가 어느 틈을 지났는지 기록해요. 사람이 볼 필요는 없어요.':
    '틈에서 파동이 퍼지는 게 회절이에요. 두 파동이 겹쳐 강해지거나 약해지는 건 간섭이에요.'
 }
 function setView(name){
  view=name
  el.classList.toggle('comparing',view==='compare')
  const descriptions=['왼쪽 전자총, 가운데 세로로 두 틈이 난 판, 오른쪽 점이 쌓이는 스크린','도착한 전자의 점이 쌓인 스크린 정면','왼쪽은 경로를 측정하지 않은 실험, 오른쪽은 경로를 기록한 실험']
  const layers=[device,detail,pair]
  layers.forEach((layer,i)=>{
   const selected=view===views[i]
   layer.setAttribute('visibility',selected?'visible':'hidden')
   btn(views[i]).setAttribute('aria-pressed',selected)
   if(selected)svg.setAttribute('aria-label',descriptions[i])
  })
  update()
 }
 function add(n,shot){
  const small=['',''],large=['','']
  const accent=shot&&!reduced.matches?' class="lastHit"':''
  for(let i=0;i<n;i++){
   const hits=shot||[detection(false),detection(true)]
   for(const [j,{x,y}] of hits.entries()){
    large[j]+='<circle cx="'+(28+x*544).toFixed(2)+'" cy="'+(33+y*240).toFixed(2)+'" r="2.3"'+accent+'/>'
    small[j]+='<circle cx="'+(10+x*118).toFixed(2)+'" cy="'+(10+y*145).toFixed(2)+'" r="1.25"'+accent+'/>'
   }
  }
  screens.forEach((screen,i)=>{
   screen.insertAdjacentHTML('beforeend',large[i])
   plane.children[i].insertAdjacentHTML('beforeend',small[i])
  })
  count+=n
 }
 function showMeasurement(){
  el.classList.toggle('measured',measure)
  get('[data-plate-name]').textContent=measure?'두 틈과 감지기':'가늘고 긴 두 틈'
  front.setAttribute('href','#'+screens[Number(measure)].id)
  Array.from(plane.children).forEach((group,i)=>{
   group.style.display=i===Number(measure)?'inline':'none'
  })
  update()
 }
 function reset(n){
  active?.cancel()
  active=null
  count=0
  for(const group of [...screens,...plane.children])group.replaceChildren()
  if(n)add(n)
  update()
 }
 function fire(){
  const outcome=[detection(false),detection(true)]
  if(reduced.matches||view!=='apparatus'){add(1,outcome);update();return}
  const effects=[]
  const animate=(node,keys,duration,delay=0)=>{
   effects.push(node.animate(keys,{duration,delay,easing:'linear'}))
  }
  animate(get('[data-emission]'),[
   {transform:'translateX(127px)',opacity:0},
   {opacity:1,offset:.16},{opacity:1,offset:.9},
   {transform:'translateX(208px)',opacity:0}
  ],390)
  const flash=[{opacity:.6},{opacity:1},{opacity:.6}]
  if(measure){
   const sensor=get('[data-sensor="'+(outcome[1].side===-1?0:1)+'"] circle')
   animate(sensor,[{r:'4px',fill:'#ffda6a'},{r:'9px',fill:'#fff'},{r:'4px',fill:'#ffda6a'}],420,345)
  }else{
   for(const slot of el.querySelectorAll('[data-slot-light]'))animate(slot,flash,300,324)
   animate(get('[data-waves]'),[{opacity:.4},{opacity:1},{opacity:.45}],515,390)
  }
  active={cancel(){effects.forEach(effect=>effect.cancel())}}
  const shot=active
  update()
  Promise.all(effects.map(effect=>effect.finished)).then(()=>{
   if(active!==shot||!el.isConnected)return
   active=null;add(1,outcome);update()
  },()=>{})
 }
 el.onclick=e=>{
  const action=e.target.closest('[data-lab]')?.dataset.lab
  if(views.includes(action))setView(action)
  else if(action==='switch'){active?.cancel();active=null;measure=!measure;showMeasurement()}
  else if(action==='clear')reset(0)
  else if(!active&&count<limit){
   if(action==='one')fire()
   if(action==='many'){add(Math.min(500,limit-count));update()}
  }
 }
 showMeasurement()
 reset(500)
}
