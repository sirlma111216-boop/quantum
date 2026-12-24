import test from 'node:test'
import assert from 'node:assert/strict'
import {detection,shotTimeline} from '../public/slits.js'

test('the first few arrivals are slow, then each electron arrives in order',()=>{
 const shots=shotTimeline(500)
 assert.equal(shots.length,500)
 assert.equal(shots[0].start,0)
 assert.ok(shots[0].end>500)
 for(let i=1;i<shots.length;i++){
  assert.ok(shots[i].start>=shots[i-1].end)
  assert.ok(shots[i].end>shots[i].start)
  assert.ok(shots[i].end-shots[i-1].end>=19)
 }
 assert.ok(shots[499].end>10000&&shots[499].end<15000)
 assert.equal(shotTimeline(1).length,1)
})

test('path recording removes the fringe pattern but retains individual hits',()=>{
 let seed=1395
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const size=12000
 for(const measured of [false,true]){
  let fringe=0,sideSum=0
  for(let i=0;i<size;i++){
   const {x,y,side}=detection(measured,random)
   assert.ok(x>=0&&x<=1&&y>=0&&y<1)
   if(measured){
    assert.ok(side===1||side===-1)
    sideSum+=side
   }else assert.equal(side,null)
   // Project the hits onto the spatial frequency of the double-slit fringes.
   fringe+=Math.cos(2*Math.PI*(428*x-214)/62)
  }
  assert.ok(Math.abs(sideSum/size)<.05)
  if(measured)assert.ok(Math.abs(fringe/size)<.04)
  else assert.ok(fringe/size>.4)
 }
})
