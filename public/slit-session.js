export const limit=3000
export const views=['apparatus','zoom','compare']
// Each shot has a distinct departure and arrival. Speed up the playback
// after the first few electrons without changing the detector distribution.
export function shotTimeline(size){
 let start=0
 return Array.from({length:size},(_,i)=>{
  const interval=20+650*.7**i+60*.945**i
  const end=start+interval*.97
  const shot={start,end}
  start+=interval
  return shot
 })
}

export function experimentTime(s,now){
 return s.elapsed+(s.paused?0:Math.max(0,now-s.start))
}

// Only a small snapshot crosses the wire. The room owns the clock, seed,
// number of shots and view. No per-frame network traffic is needed.
export function changeExperiment(previous,action,now,lead=200){
 const empty=()=>({seed:Math.floor(Math.random()*4294967296),view:'apparatus',measure:false,
  base:0,size:0,elapsed:0,start:0,paused:false})
 const s=previous||empty()
 if(views.includes(action))return {...s,view:action}
 if(action==='switch')return {...s,measure:!s.measure}
 if(action==='clear')return {...empty(),measure:s.measure,view:s.view}
 const elapsed=experimentTime(s,now)
 const busy=s.size>0&&elapsed<shotTimeline(s.size).at(-1).end
 if(action==='pause'&&busy&&!s.paused&&s.size>1)return {...s,elapsed,paused:true}
 if(action==='resume'&&s.paused)return {...s,start:now+lead,paused:false}
 if(busy||!['one','many'].includes(action))return null
 const base=s.base+s.size
 if(base>=limit)return null
 const size=Math.min(action==='many'?500:1,limit-base)
 return {...s,base,size,start:now+lead,elapsed:0,paused:false}
}
