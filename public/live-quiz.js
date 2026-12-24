import {questions} from './content.js'

const letter=i=>String.fromCharCode(65+i)
const sum=values=>values.reduce((a,b)=>a+b,0)
const percent=(n,total)=>total?Math.round(100*n/total):0
const button=(key,label,style='soft')=>`<button class="${style}" data-act="${key}">${label}</button>`

function results(data,host){
 const score=host?0:data.picks.filter((choice,i)=>choice===questions[i][2]).length
 const title=host?'문제별 정답률':questions.length+'문제 중 '+score+'문제 정답!'
 const rows=questions.map(([question,options,answer,why],i)=>{
  let outcome
  if(host){
   const n=sum(data.counts[i]),correct=data.counts[i][answer]
   outcome=n?percent(correct,n)+'% · '+n+'명 중 '+correct+'명 정답':'응답 없음'
  }else{
   const mine=data.picks[i]
   outcome=mine===null?'미응답':mine===answer?'정답':'내 선택 '+letter(mine)
  }
  return `<details><summary><b>${i+1}번　${outcome}</b>　${question}</summary>
   <p>정답 ${letter(answer)} · ${options[answer]}<br>${why}</p></details>`
 }).join('')
 return `<section class="finish classResults"><div class="eyeline">우리 반 퀴즈 완료</div>
  <h2>${title}</h2><div class="review">${rows}</div>
  <div class="group">${host?button('quizPrevious','이전 문제')+button('quizRestart','다시 진행','gold'):button('go9','소감 나누기','gold')}</div></section>`
}

export function renderLiveQuiz(stage,data,host,online){
 const {index,revealed}=data
 stage.scrollTop=0
 if(index===questions.length){stage.innerHTML=results(data,host);return}
 const [question,options,correct,why]=questions[index]
 const heading=`<div class="pollHead"><div class="eyeline">우리 반 퀴즈　${index+1} / ${questions.length}</div>
  ${host?'<span class="pollCount"></span>':'<span>'+(revealed?'응답 마감':'선생님과 함께')+'</span>'}</div><h2>${question}</h2>`
 const explanation=revealed?`<div class="why"><b>정답 ${letter(correct)} · ${options[correct]}</b>　${why}</div>`:''
 if(host){
  const bars=options.map((text,i)=>`<div class="pollRow ${revealed&&i===correct?'correct':''}">
    <b>${letter(i)}</b><span>${text}</span><strong></strong>
    <div class="pollTrack"><i></i></div></div>`).join('')
  const prev=index?button('quizPrevious','이전 문제'):''
  const next=button('quizNext',index===questions.length-1?'결과 보기':'다음 문제','gold')
  stage.innerHTML=`<section class="quiz hostQuiz">${heading}
   <div class="pollChart" role="group" aria-label="보기별 응답 인원과 비율">${bars}</div>
   ${explanation||'<small>한 명당 한 표로 집계해요. 정답을 공개하거나 다음 문제로 넘어가면 응답이 마감돼요.</small>'}
   <div class="pollButtons">${prev}${revealed?'':button('quizReveal','정답 공개')}${next}</div></section>`
 }else{
  const choices=options.map((text,i)=>`<button data-act="vote${i}" ${revealed?'disabled':''} class="${revealed&&i===correct?'rightAnswer':''}"><b>${letter(i)}</b>${text}</button>`).join('')
  stage.innerHTML=`<section class="quiz pupilQuiz">${heading}<div class="options">${choices}</div>
   <p class="voteNotice" role="status"></p>${explanation}</section>`
 }
 refreshPoll(stage,data,online)
}

export function refreshPoll(stage,data,online){
 if(!data||data.index>=questions.length)return
 const i=data.index
 if(data.counts){
  const badge=stage.querySelector('.pollCount')
  if(!badge)return
  const counts=data.counts[i],total=sum(counts)
  badge.textContent=(data.revealed?'마감':'실시간')+' · 응답 '+total+'명　접속 '+online+'명'
  stage.querySelectorAll('.pollRow').forEach((row,j)=>{
   const pct=percent(counts[j],total)
   row.querySelector('strong').textContent=counts[j]+'명 · '+pct+'%'
   row.querySelector('i').style.width=pct+'%'
  })
 }else{
  const notice=stage.querySelector('.voteNotice')
  if(!notice)return
  const choice=data.picks[i]
  stage.querySelectorAll('.options button').forEach((b,j)=>{
   b.setAttribute('aria-pressed',j===choice)
   b.classList.toggle('wrongAnswer',data.revealed&&choice===j&&j!==questions[i][2])
  })
  notice.textContent=data.revealed?(choice===null?'이번 문제는 답을 고르지 않았어요.':choice===questions[i][2]?'정답이에요!':'내 선택은 '+letter(choice)+'예요. 해설을 확인해 보세요.'):
    choice===null?'답을 누르면 바로 제출돼요. 선생님이 다음 문제로 넘겨 주실 거예요.':
    letter(choice)+' 제출 완료 · 응답이 마감되기 전까지 바꿀 수 있어요.'
 }
}
