import {test} from 'node:test'
import assert from 'node:assert/strict'
import worker from './bit.mjs'
const origin='https://ggred0123.github.io'
function request(question,source=origin){
 const body=JSON.stringify({question})
 return new Request('https://example.org/chat',{method:'POST',headers:{Origin:source,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))},body})
}
const ok={limit:async()=>({success:true})}
const env={PER_VISITOR:ok,PER_SITE:ok,AI:{run:async()=>({response:'UNKNOWN'})}}
test('rejects invalid requests before inference',async()=>{
 assert.equal((await worker.fetch(request('test','https://example.org'),{})).status,403)
 assert.equal((await worker.fetch(request('a'.repeat(301)),{})).status,400)
 assert.equal((await worker.fetch(request(''),{})).status,400)
})
test('limits, outages and unknowns allow local replies',async()=>{
 const denied={limit:async()=>({success:false})}
 for(const key of ['PER_VISITOR','PER_SITE']){
  assert.equal((await worker.fetch(request('test'),{...env,[key]:denied})).status,429)
 }
 assert.equal((await worker.fetch(request('test'),{...env,AI:{run:async()=>{throw Error()}}})).status,503)
 assert.deepEqual(await (await worker.fetch(request('test'),env)).json(),{local:true})
})
