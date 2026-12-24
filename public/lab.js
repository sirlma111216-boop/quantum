const label=(x,y,text,color='#e5efff',size=18)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+color+'" font-size="'+size+'" font-weight="700">'+text+'</text>'
const circle=(x,y,r,c,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" '+extra+'/>'
const line=(x,y,X,Y,c='#4e689c',w=2)=>'<path d="M'+x+' '+y+' L'+X+' '+Y+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const button=(id,t)=>'<button class="labBtn" data-lab="'+id+'">'+t+'</button>'
const gold='#ffdb64',blue='#56edff',rose='#ff9ac9'
const bell=()=>Math.sqrt(-2*Math.log(Math.random()||1))*Math.cos(2*Math.PI*Math.random())
const bound=(v,a,b)=>Math.max(a,Math.min(v,b))
function screen(n,measure,points){
 for(let i=points.length;i<n;i++){
  let x
  if(measure)x=258+(Math.random()>.5?54:-54)+bell()*39
  else do{x=258+bell()*97}while(Math.random()>Math.cos((x-258)*Math.PI/62)**2)
  if(x<44||x>472){i--;continue}
  points.push(circle(x,48+Math.random()*161,1.85,measure?gold:blue))
 }
 const dots=points.join('')
 return '<rect x="38" y="42" width="440" height="175" rx="10" fill="#030b2a" stroke="#6077b5"/>'+dots+
 label(258,27,measure?'경로 측정 켜짐':'경로 측정 꺼짐',measure?gold:blue)+label(258,248,n+'개의 점')
}
export function mountLab(step,el){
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
  ['장벽 통과 실험',button('thin','얇게')+button('thick','두껍게')+button('many','100개 보내기'),'두께에 따른 차이를 보여 주기 위한 예시 확률이에요.'],
  ['경로 정보와 간섭',button('switch','경로 측정 켜기')+button('many','점 500개 추가')+button('clear','초기화'),'측정을 바꾸면 새 실험을 시작해요.']
 ]
 const [title,actions,note]=bases[step]
 el.innerHTML='<div class="labTop"><i></i>'+title+'</div><div class="draw"></div><div class="labActions">'+actions+'</div><small>'+note+'</small><div class="sr" role="status"></div>'
 let count=step===1?1:step===7?500:0,shift=0,measure=false,thick=false,pass=null,points=[],pairs=[]
 const btn=id=>el.querySelector('[data-lab="'+id+'"]')
 function render(){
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
   const last=pairs.at(-1),color=last===undefined?'#5470a4':last?blue:gold
   body+=line(142,102,374,102)+label(258,82,'같은 방식',blue,16)
   for(const x of [142,374]){
    body+=label(x,32,x===142?'나의 측정':'친구의 측정')
    body+=circle(x,103,50,color+'33','stroke="'+color+'"')+circle(x,103,37,color)+label(x,111,last===undefined?'?':last?'파랑':'노랑','#0e2342',21)
   }
   summary=pairs.length?'새 쌍 '+pairs.length+'개 중 '+pairs.length+'개가 일치했어.':'어떤 색이 나올지 예상해 봐.'
   body+=label(258,201,summary)
   pairs.slice(-10).forEach((p,i)=>{for(const j of [0,1])body+=circle(72+i*41+j*13,238,6,p?blue:gold)})
  }
  if(step===6){
   const w=thick?114:36
   body+='<rect x="'+(258-w/2)+'" y="48" width="'+w+'" height="150" fill="#8559c2" stroke="#c498ff" rx="5"/>'
   body+=label(258,30,thick?'두꺼운 장벽':'얇은 장벽',rose)+line(17,199,499,199)
   for(let i=0;i<100;i++)body+=circle(i<(pass||0)?351+i%10*14:36+i%10*14,181-Math.floor(i/10)*13,4,i<(pass||0)?gold:blue)
   summary=pass===null?'전자 100개 준비':'100개 중 '+pass+'개 통과'
   body+=label(258,241,summary,gold)
   btn('thin').setAttribute('aria-pressed',!thick);btn('thick').setAttribute('aria-pressed',thick)
  }
  if(step===7){
   body=screen(count,measure,points);summary='경로 측정 '+(measure?'켜짐':'꺼짐')+' · '+count+'개'
   btn('switch').textContent='경로 측정 '+(measure?'끄기':'켜기');btn('many').disabled=count>=3000
  }
  el.querySelector('.draw').innerHTML=svg(body)
  el.querySelector('[role="status"]').textContent=summary
  if(step===4)el.querySelector('small').textContent=summary+' 물결로 설명한 비유야.'
 }
 el.onclick=e=>{
  const action=e.target.closest('[data-lab]')?.dataset.lab
  if(!action)return
  if(action==='clear'){count=0;points=[];pairs=[]}
  else if(step===1)count++
  else if(step===2){
   const n=action==='many'?100:1
   for(let i=0;i<n&&points.length<2000;i++)points.push([bound(258+bell()*62,40,475),bound(115+bell()*29,37,195)])
  }else if(step===3){
   for(let i=0;i<5;i++){const r=Math.random()**.65*86,a=Math.random()*6.283;points.push([r*Math.cos(a),r*Math.sin(a)])}
  }else if(step===5)pairs.push(Math.random()>.5)
  else if(step===6){
   if(action==='many')pass=Array.from({length:100},()=>Math.random()<(thick?.035:.3)).filter(Boolean).length
   else{thick=action==='thick';pass=null}
  }else if(step===7){
   if(action==='switch'){measure=!measure;count=500;points=[]}else count+=500
  }
  render()
 }
 el.oninput=e=>{shift=Number(e.target.value);render()}
 render()
}
