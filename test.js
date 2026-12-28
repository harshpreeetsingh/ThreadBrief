const test = require('node:test')
const assert = require('node:assert/strict')
const triage = require('./docs/triage')
const rows = require('./docs/sample')
const one=rows[0]
test('sample prioritizes requests, then CI, conversations and subscriptions',()=>{
 const result=triage(rows)
 assert.deepEqual(result.items.map(i=>i.rank),[0,1,1,2,3,3,4,4,4])
 assert.equal(result.direct,3)
 assert.equal(result.failures,1)
 assert.equal(result.items[1].hours,18)
 assert.match(result.items[0].link,/\/pull\/42$/)
})
test('newest event wins even when already read',()=>{
 const read={...one,unread:false,updated_at:new Date().toISOString()}
 assert.equal(triage([read,one]).items.length,0)
 assert.equal(triage([one,one]).items.length,1)
})
test('invalid payloads, malformed rows and empty days',()=>{
 assert.throws(()=>triage({message:'forbidden'}))
 assert.equal(triage([null,{},one]).skipped,2)
 assert.equal(triage([]).direct,0)
 assert.ok(triage(Array(100).fill(one)).note.includes('100'))
})
test('no external links or injected lines from notification fields',()=>{
 const row={...one,subject:{url:'https://evil.invalid',title:'hey\nhello'}}
 assert.equal(triage([row]).items[0].link,'https://github.com/notifications')
 assert.equal(triage([row]).items[0].title,'hey hello')
 assert.equal(triage([{...one,repository:{full_name:'a/..'}}]).items.length,0)
})
test('successful CI activity is not a failure',()=>{
 assert.equal(triage([{...rows[1],subject:{title:'Build passed'}}]).failures,0)
})
test('generated workflows run the same logic, inactive, with no credentials',()=>{
 for(const w of [require('./sample.json'),require('./threadbrief.json')]){
  assert.equal(w.active,false)
  assert.ok(w.nodes.every(n=>!n.credentials))
  const code=w.nodes.find(n=>n.name==='Build brief').parameters.jsCode
  const result=Function('$input',code)({first:()=>({json:{body:rows}})})
  assert.equal(result[0].json.summary,triage(rows).summary)
 }
 assert.equal(require('./threadbrief.json').nodes.at(-1).disabled,true)
})
