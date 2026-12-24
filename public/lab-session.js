import {makeTrial} from './tunnel-model.js'
import {experimentTime} from './slit-session.js'

// Replay the same classroom sample on every screen, including a late join.
export function sampleStream(seed){
 let value=seed
 return ()=>{
  value=(value+0x6d2b79f5)>>>0
  let z=Math.imul(value^(value>>>15),1|value)
  z^=z+Math.imul(z^(z>>>7),61|z)
  return ((z^(z>>>14))>>>0)/4294967296
 }
}
const freshSeed=()=>Math.floor(Math.random()*4294967296)
export function initialLab(step){
 if(step===6)return {thick:false,seed:null}
 if(step===4)return {shift:0}
 return {count:step===1?1:0,seed:freshSeed()}
}

function tunnelChange(s,action,now,lead){
 if(action==='thin'||action==='thick')return {thick:action==='thick',seed:null}
 const elapsed=s.seed===null?0:experimentTime(s,now)
 const busy=s.seed!==null&&elapsed<s.duration
 if(action==='pause'&&busy&&!s.paused)return {...s,elapsed,paused:true}
 if(action==='resume'&&s.paused)return {...s,start:now+lead,paused:false}
 if(action!=='many'||busy)return null
 const seed=freshSeed(),thick=s.thick
 const duration=makeTrial(thick,sampleStream(seed)).duration
 return {thick,seed,duration,start:now+lead,elapsed:0,paused:false}
}

export function changeLab(step,previous,action,value,now,lead=200){
 const s=previous||initialLab(step)
 if(step===6)return tunnelChange(s,action,now,lead)
 if(step===4)return action==='shift'&&Number.isInteger(value)&&value>=0&&value<=100?{shift:value}:null
 if(![1,2,3,5].includes(step))return null
 if(action==='clear')return {count:0,seed:freshSeed()}
 if(step===1&&action==='one'&&s.count<6)return {...s,count:s.count+1}
 if(step===2&&(action==='one'||action==='many')&&s.count<2000){
  return {...s,count:Math.min(2000,s.count+(action==='many'?100:1))}
 }
 if(step===3&&action==='many'&&s.count<100)return {...s,count:s.count+5}
 if(step===5&&action==='one')return {...s,count:s.count+1}
 return null
}
