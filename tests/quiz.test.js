import test from 'node:test'
import assert from 'node:assert/strict'
import {newQuiz,castVote,controlQuiz,quizView} from '../src/quiz.js'

test('quiz shows only aggregated votes to host and only personal answers to each student',()=>{
 const host={host:true,id:'teacher'},a={id:'a'},b={id:'b'}
 let q=newQuiz()
 assert.equal(castVote(q,host,1),false)
 for(const invalid of [-1,3,1.5,null,'1'])assert.equal(castVote(q,a,invalid),false)
 for(const choice of [0,1,1])assert.ok(castVote(q,a,choice))
 assert.ok(castVote(q,b,2))
 const result=quizView(q,host)
 assert.deepEqual(result.counts[0],[0,1,1])
 assert.equal(result.responses,undefined)
 assert.equal(result.picks,undefined)
 assert.equal(quizView(q,a).counts,undefined)
 assert.deepEqual(quizView(q,a).picks,[1,null,null,null,null])
 assert.equal(quizView(q,b).picks[0],2)
 assert.equal(controlQuiz(q,'restart'),null)
 assert.equal(controlQuiz(q,'previous'),null)
 controlQuiz(q,'reveal')
 assert.equal(castVote(q,b,1),false)
 controlQuiz(q,'next')
 assert.ok(castVote(q,a,0))
 controlQuiz(q,'previous')
 assert.equal(quizView(q,b).revealed,true)
 assert.deepEqual(quizView(q,host).counts[0],[0,1,1])
 for(let i=0;i<5;i++)controlQuiz(q,'next')
 assert.equal(controlQuiz(q,'next'),null)
 assert.equal(castVote(q,a,2),false)
 const version=q.version
 q=controlQuiz(q,'restart')
 assert.ok(q.version>version)
 assert.deepEqual(quizView(q,a).picks,[null,null,null,null,null])
 assert.deepEqual(quizView(q,host).counts[0],[0,0,0])
})
