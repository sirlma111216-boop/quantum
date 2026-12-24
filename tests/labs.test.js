import test from 'node:test'
import assert from 'node:assert/strict'
import {changeLab,initialLab,sampleStream} from '../public/lab-session.js'
import {makeTrial} from '../public/tunnel-model.js'
import {experimentTime} from '../public/slit-session.js'

test('shared lab limits, actions and reset',()=>{
 for(const [step,action,increment,cap] of [[1,'one',1,6],[2,'many',100,2000],[3,'many',5,100],[5,'one',1,10]]){
  const first=initialLab(step)
  let s=first
  while(s.count<cap){
   const next=changeLab(step,s,action)
   assert.equal(next.seed,first.seed)
   assert.equal(next.count,s.count+increment)
   s=next
  }
  if(step!==5)assert.equal(changeLab(step,s,action),null)
  assert.equal(changeLab(step,s,'clear').count,0)
  assert.equal(changeLab(step,s,'shift',50),null)
 }
 assert.equal(changeLab(2,{count:1999,seed:42},'many').count,2000)
 for(const value of [-1,101,1.5,null,'30'])assert.equal(changeLab(4,null,'shift',value),null)
 for(const value of [0,50,100])assert.deepEqual(changeLab(4,null,'shift',value),{shift:value})
})

test('tunnel run reproduces all particles and time after pause and resume',()=>{
 for(const thick of [false,true]){
  const wall=changeLab(6,null,thick?'thick':'thin')
  const fire=(s,a,now)=>changeLab(6,s,a,null,now)
  const first=fire(wall,'many',200)
  assert.equal(experimentTime(first,300),0)
  assert.equal(fire(first,'many',900),null)
  const stopped=fire(first,'pause',1400)
  assert.equal(experimentTime(stopped,5000),1000)
  const resumed=fire(stopped,'resume',5500)
  assert.equal(experimentTime(resumed,6000),1300)
  const result=s=>makeTrial(s.thick,sampleStream(s.seed))
  assert.deepEqual(result(first),result(resumed))
  assert.equal(first.duration,result(first).duration)
  assert.equal(fire(resumed,'thin',6200).seed,null)
  assert.ok(fire(resumed,'many',30000))
 }
})

