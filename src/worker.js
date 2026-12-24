import { DurableObject } from 'cloudflare:workers'
import {changeExperiment} from '../public/slit-session.js'
import {changeLab} from '../public/lab-session.js'
import {newQuiz,quizView,controlQuiz,castVote} from './quiz.js'
const ttl=8*3600*1000
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),i=>alphabet[i%32]).join('')
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}})
export default {
 async fetch(req,env){
  const url=new URL(req.url),origin=req.headers.get('Origin')
  if(origin&&origin!==url.origin)return reply({},403)
  if(url.pathname==='/api/class'&&req.method==='POST'&&req.headers.get('X-Lesson')==='create'){
   for(let i=0;i<4;i++){
    const code=key(),room=env.CLASSES.getByName(code)
    const token=await room.create()
    if(token)return reply({code,token})
   }
   return reply({},503)
  }
  const match=url.pathname.match(/^\/api\/room\/([A-HJ-NP-Z2-9]{6})$/)
  if(!match||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return reply({},404)
  return env.CLASSES.getByName(match[1]).fetch(req)
 }
}
const send=(ws,value)=>{try{ws.send(JSON.stringify(value))}catch{}}
export class Lesson extends DurableObject {
 constructor(ctx,env){
  super(ctx,env)
  this.db=ctx.storage
  ctx.blockConcurrencyWhile(async()=>{this.state=await this.db.get('class')})
 }
 async create(){
  if(this.state)return null
  this.state={token:crypto.randomUUID(),step:0,rev:0,until:Date.now()+ttl,notes:[]}
  await this.db.put('class',this.state)
  await this.db.setAlarm(this.state.until)
  return this.state.token
 }
 fetch(){
  const pair=new WebSocketPair(),server=pair[1]
  this.ctx.acceptWebSocket(server)
  if(!this.state||this.state.until<=Date.now())server.close(4004,'expired')
  else if(this.ctx.getWebSockets().length>120)server.close(4008,'full')
  else send(server,{type:'hello'})
  return new Response(null,{status:101,webSocket:pair[0]})
 }
 members(){return this.ctx.getWebSockets().filter(w=>w.readyState===1&&w.deserializeAttachment()?.id)}
 broadcast(value){for(const w of this.members())send(w,value)}
 quizUpdate(type,voter){
  const {quiz,rev}=this.state
  for(const w of this.members()){
   const member=w.deserializeAttachment()
   if(voter&&!member.host&&member.id!==voter)continue
   send(w,{type,step:10,rev,quiz:quizView(quiz,member)})
  }
 }
 presence(){
  const list=this.members().map(w=>w.deserializeAttachment())
  this.broadcast({type:'presence',count:new Set(list.filter(x=>!x.host).map(x=>x.id)).size,teacher:list.some(x=>x.host)})
 }
 async webSocketMessage(ws,raw){
  if(!this.state||Date.now()>=this.state.until)return ws.close(4004,'expired')
  if(typeof raw!=='string'||raw.length>1600)return ws.close(4001,'invalid')
  let v
  try{v=JSON.parse(raw)}catch{return}
  if(!v||typeof v!=='object')return
  const s=this.state,actor=ws.deserializeAttachment()
  if(!actor){
   if(v.type!=='join'||!/^[-a-f0-9]{36}$/.test(v.id))return ws.close(4001,'invalid')
   const host=v.token===s.token
   if(v.token&&!host)return ws.close(4003,'invalid teacher')
   ws.serializeAttachment({id:v.id,host})
   send(ws,{type:'state',host,step:s.step,rev:s.rev,notes:s.notes,until:s.until,slits:s.slits,lab:s.lab,now:Date.now(),
    quiz:s.step===10?quizView(s.quiz,{id:v.id,host}):null})
   this.presence()
   return
  }
  if(v.type==='ping')return send(ws,{type:'pong',now:Date.now()})
  if(v.type==='quiz'||v.type==='vote'){
   if(s.step!==10||!s.quiz||v.rev!==s.rev||v.version!==s.quiz.version)return
   if(v.type==='vote'){
    if(!castVote(s.quiz,actor,v.choice))return
   }else{
    if(!actor.host)return
    const next=controlQuiz(s.quiz,v.action)
    if(!next)return
    s.quiz=next
   }
   await this.db.put('class',s)
   this.quizUpdate(v.type,v.type==='vote'?actor.id:null)
   return
  }
  if(v.type==='lab'&&actor.host&&s.step===v.step&&s.step>=1&&s.step<=6){
   const next=changeLab(s.step,s.lab,v.action,v.value,Date.now())
   if(!next)return
   s.lab=next
   await this.db.put('class',s)
   this.broadcast({type:'lab',rev:s.rev,lab:next,action:v.action})
   return
  }
  if(v.type==='slits'&&actor.host&&s.step===7){
   const next=changeExperiment(s.slits,v.action,Date.now())
   if(!next)return
   s.slits=next
   await this.db.put('class',s)
   this.broadcast({type:'slits',rev:s.rev,slits:next,action:v.action})
   return
  }
  if(v.type==='step'&&actor.host&&Number.isInteger(v.step)&&v.step>=0&&v.step<=10){
   s.slits=null;s.lab=null
   if(v.step===10)s.quiz??=newQuiz()
   s.step=v.step;s.rev++;await this.db.put('class',s)
   if(s.step===10)return this.quizUpdate('step')
   this.broadcast({type:'step',step:s.step,rev:s.rev});return
  }
  if(v.type==='end'&&actor.host)return this.alarm()
  if(v.type==='remove'&&actor.host){
   s.notes=s.notes.filter(note=>note.id!==v.id)
  }else if(v.type==='post'){
   const text=String(v.text||'').trim().slice(0,180)
   if(!text)return
   if(Date.now()-(actor.last||0)<3500)return send(ws,{type:'warn',text:'잠시 후에 다시 붙여 주세요.'})
   ws.serializeAttachment({...actor,last:Date.now()})
   const name=String(v.name||'').trim().slice(0,10)||'익명'
   const note={id:crypto.randomUUID(),name,text,color:Math.abs(parseInt(v.color)||0)%5}
   s.notes=[...s.notes.slice(-99),note]
   send(ws,{type:'posted'})
  }else return
  await this.db.put('class',s)
  this.broadcast({type:'notes',notes:s.notes})
 }
 webSocketClose(){this.presence()}
 webSocketError(ws){try{ws.close(1011,'error')}catch{}this.presence()}
 async alarm(){
  this.state=null
  for(const w of this.ctx.getWebSockets()){try{w.close(4004,'ended')}catch{}}
  await this.db.deleteAll()
 }
}
