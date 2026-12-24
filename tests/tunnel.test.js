import test from 'node:test'
import assert from 'node:assert/strict'
import {makeTrial} from '../public/tunnel.js'

for(const thick of [false,true]){
 test('tunneling model with '+(thick?'thick':'thin')+' barrier',()=>{
  let sample=0
  const trial=makeTrial(thick,()=>Math.floor(sample++/2)/100)
  assert.equal(trial.particles.length,100)
  assert.equal(trial.particles.filter(p=>p.pass).length,thick?4:30)
  const positions=new Set()
  for(const p of trial.particles){
   assert.ok(p.x<trial.left)
   assert.ok(p.begin<p.hit&&p.hit<p.exit&&p.exit<p.end&&p.end<=trial.duration)
   if(p.pass)assert.ok(trial.right<p.from&&p.from<p.to)
   else assert.ok(p.to<p.from&&p.from<trial.left)
   positions.add(p.row+'-'+p.to)
  }
  assert.equal(positions.size,100)
 })
}
