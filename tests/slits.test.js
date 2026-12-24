import test from 'node:test'
import assert from 'node:assert/strict'
import {detection} from '../public/slits.js'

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
