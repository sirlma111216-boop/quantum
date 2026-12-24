// Requires Node 22+ and a running local Worker, or LESSON_URL.
import test from 'node:test'
import assert from 'node:assert/strict'
const url=process.env.LESSON_URL||'http://127.0.0.1:8794'
const send=(w,p)=>w.send(JSON.stringify(p))
function wait(w,type){
 return new Promise((ok,fail)=>{
  const timer=setTimeout(()=>fail(new Error('Missing '+type)),8500)
  function handle(e){
   const v=JSON.parse(e.data)
   if(v.type!==type)return
   clearTimeout(timer);w.removeEventListener('message',handle);ok(v)
  }
  w.addEventListener('message',handle)
 })
}
async function connect(code,token){
 const w=new WebSocket(url.replace(/^http/,'ws')+'/api/room/'+code)
 await wait(w,'hello')
 const ready=wait(w,'state')
 send(w,{type:'join',id:crypto.randomUUID(),token})
 return [w,await ready]
}
test('teacher controls, late join, note delivery, moderation and end', {timeout:55000},async()=>{
 const res=await fetch(url+'/api/class',{method:'POST',headers:{'X-Lesson':'create'}})
 assert.equal(res.status,200)
 const {code,token}=await res.json()
 assert.equal(code.length,6)
 const [host,initial]=await connect(code,token)
 const clients=[host]
 try{
  assert(initial.host)
  const [student,join]=await connect(code)
  clients.push(student)
  assert.equal(join.host,false);assert.equal(join.token,undefined)
  send(student,{type:'step',step:6})
  send(student,{type:'end'})
  const ack=wait(student,'pong')
  send(student,{type:'ping'});await ack
  const [observer,current]=await connect(code)
  clients.push(observer);assert.equal(current.step,0)
  const event=wait(student,'step')
  send(host,{type:'step',step:4})
  assert.equal((await event).step,4)
  const [late,info]=await connect(code)
  clients.push(late);assert.equal(info.step,4)
  const wave=wait(student,'lab')
  send(host,{type:'lab',step:4,action:'shift',value:50})
  assert.deepEqual((await wave).lab,{shift:50})
  const transition=wait(student,'step')
  send(host,{type:'step',step:6})
  await transition
  const tunnel=wait(student,'lab')
  send(host,{type:'lab',step:6,action:'many'})
  const running=(await tunnel).lab
  assert.equal(running.thick,false)
  send(student,{type:'lab',step:6,action:'thick'})
  const pong=wait(student,'pong')
  send(student,{type:'ping'});await pong
  const [watcher,tunnelInfo]=await connect(code)
  clients.push(watcher)
  assert.deepEqual(tunnelInfo.lab,running)
  const pause=wait(watcher,'lab')
  send(host,{type:'lab',step:6,action:'pause'})
  assert.equal((await pause).lab.paused,true)
  const moving=wait(student,'step')
  send(host,{type:'step',step:7})
  await moving
  const started=wait(student,'slits')
  send(host,{type:'slits',action:'many'})
  const launch=await started
  assert.equal(launch.slits.size,500)
  send(student,{type:'slits',action:'clear'})
  const barrier=wait(student,'pong')
  send(student,{type:'ping'});await barrier
  const [newcomer,snapshot]=await connect(code)
  clients.push(newcomer)
  assert.equal(snapshot.lab,null)
  assert.deepEqual(snapshot.slits,launch.slits)
  const stopped=wait(newcomer,'slits')
  send(host,{type:'slits',action:'pause'})
  assert.equal((await stopped).slits.paused,true)
  const seen=wait(host,'notes')
  send(student,{type:'post',text:'화면 연결 확인',color:1})
  const notes=(await seen).notes
  assert.equal(notes[0].text,'화면 연결 확인')
  const removed=wait(late,'notes')
  send(host,{type:'remove',id:notes[0].id})
  assert.deepEqual((await removed).notes,[])
  const begin=wait(student,'step')
  send(host,{type:'step',step:10})
  const {rev,quiz}=await begin
  assert.equal(quiz.counts,undefined)
  const stamp={rev,version:quiz.version}
  send(student,{type:'quiz',action:'next',...stamp})
  const voted=wait(host,'vote')
  send(student,{type:'vote',choice:2,...stamp})
  assert.deepEqual((await voted).quiz.counts[0],[0,0,1])
  const changed=wait(host,'vote')
  send(student,{type:'vote',choice:1,...stamp})
  assert.deepEqual((await changed).quiz.counts[0],[0,1,0])
  const advance=wait(student,'quiz')
  send(host,{type:'quiz',action:'next',...stamp})
  const next=(await advance).quiz
  assert.equal(next.index,1)
  assert.deepEqual(next.picks,[1,null,null,null,null])
  send(student,{type:'vote',choice:2,...stamp})
  const fresh=wait(host,'vote')
  send(late,{type:'vote',choice:0,version:next.version,rev})
  assert.deepEqual((await fresh).quiz.counts[1],[1,0,0])
  const closed=new Promise(resolve=>student.onclose=e=>resolve(e.code))
  send(host,{type:'end'})
  assert.equal(await closed,4004)
 }finally{if(host.readyState===1)send(host,{type:'end'});for(const w of clients)w.close()}
})
