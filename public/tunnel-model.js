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
export {rows,total,speed,startX,lane,fade}
