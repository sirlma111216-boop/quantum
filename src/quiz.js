import {questions} from '../public/content.js'

export function newQuiz(version=1){
 return {version,index:0,closed:questions.map(()=>false),responses:questions.map(()=>({}))}
}

// Never send a list of student identifiers or another student's choices.
export function quizView(q,actor){
 if(!q)return null
 const {index,version,closed,responses}=q
 const view={index,version,revealed:!!closed[index]}
 if(actor.host){
  view.counts=responses.map((votes,i)=>{
   const bins=questions[i][1].map(()=>0)
   for(const choice of Object.values(votes))bins[choice]++
   return bins
  })
 }else view.picks=responses.map(votes=>votes[actor.id]??null)
 return view
}

export function controlQuiz(q,action){
 const i=q.index,n=questions.length
 if(action==='restart'&&i===n)return newQuiz(q.version+1)
 if(action==='previous'&&i>0)q.index--
 else if(action==='next'&&i<n){q.closed[i]=true;q.index++}
 else if(action==='reveal'&&i<n&&!q.closed[i])q.closed[i]=true
 else return null
 q.version++
 return q
}

export function castVote(q,actor,choice){
 const i=q.index
 if(actor.host||!questions[i]||q.closed[i]||!Number.isInteger(choice)||choice<0||choice>=questions[i][1].length)return false
 q.responses[i][actor.id]=choice
 return true
}
