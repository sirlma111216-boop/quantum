const store='quantum-session-v1'
export const saved=()=>{try{return JSON.parse(sessionStorage.getItem(store))}catch{return null}}
function save(data){try{if(data)sessionStorage.setItem(store,JSON.stringify(data));else sessionStorage.removeItem(store)}catch{}}
export class Channel{
 constructor(session,update){
  this.session=session;this.update=update;this.open()
 }
 open(){
  if(this.done)return
  const {code,id,token}=this.session
  const ws=this.ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/api/room/'+code)
  const timer=setTimeout(()=>{if(this.ws===ws&&!this.ready)ws.close()},12000)
  ws.onmessage=e=>{
   if(this.ws!==ws||this.done)return
   const data=JSON.parse(e.data)
   if(data.type==='hello')return ws.send(JSON.stringify({type:'join',id,token}))
   if(data.type==='state'){
    clearTimeout(timer);this.ready=true;save(this.session)
    this.heartbeat=setInterval(()=>this.send({type:'ping'}),30000)
   }
   this.update(data)
  }
  ws.onclose=e=>{
   clearTimeout(timer)
   if(this.done||ws!==this.ws)return
   clearInterval(this.heartbeat);this.ready=false
   if(e.code>=4000&&e.code<4100){
    this.stop();this.update({type:'closed',reason:e.code});return
   }
   this.update({type:'offline'})
   this.retry=setTimeout(()=>this.open(),2100)
  }
 }
 save(state){Object.assign(this.session,state);save(this.session)}
 send(msg){if(!this.ready||this.ws.readyState!==1)return false;this.ws.send(JSON.stringify(msg));return true}
 stop(){this.done=true;clearInterval(this.heartbeat);clearTimeout(this.retry);this.ws.close();save(null)}
}
