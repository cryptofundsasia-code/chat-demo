const assert=require('node:assert/strict'),fs=require('fs')
const nodes={}
function node(){return {value:'',classList:{remove(){},add(){}},append(){},replaceChildren(){},addEventListener(){},showModal(){},close(){},focus(){},reportValidity(){return true}}}
global.document={querySelector:s=>nodes[s]??=node(),createElement:node,querySelectorAll:()=>[]}
function area(){return {data:{},async get(){return this.data},async set(o){Object.assign(this.data,structuredClone(o))},async remove(k){delete this.data[k]}}}
global.chrome={storage:{local:area(),session:area()},permissions:{request:async()=>true}}
const code=fs.readFileSync('SOL/app.js','utf8').trim().replace(/init\(\)$/,'')
eval(code+'\n('+checks.toString()+')()').catch(e=>{console.error(e);process.exitCode=1})
async function checks(){
 await init()
 $('#key').value='dummy-test'
 let mode='json'
 global.fetch=async(url,opt)=>{
 assert.equal(url,home+'/chat/completions')
 assert.equal(opt.headers.Authorization,'Bearer dummy-test')
 assert.equal(opt.redirect,'error')
 const body=JSON.parse(opt.body)
 assert.equal(body.model,'gpt-6.2-sol')
 if(mode==='json'){
 assert.equal(body.stream,undefined)
 return Response.json({choices:[{message:{content:'OK'}}],usage:{total_tokens:9}})
 }
 if(mode==='sse'){
 assert.equal(body.stream,true)
 return new Response('data: {"choices":[{"delta":{"content":"Xin "}}]}\r\n\r\ndata: {"choices":[{"delta":{"content":"chào"}}]}\n\ndata: [DONE]\n\n',{headers:{'Content-Type':'text/event-stream'}})
 }
 return new Response('',{status:403})
 }
 await save(true)
 assert.equal(usage.tokens,9)
 assert(!JSON.stringify(local.data).includes('dummy-test'))
 input.value='hello';submit()
 while(busy)await new Promise(r=>setTimeout(r,1))
 assert.equal(current.items[1].content,'OK')
 mode='sse';cfg.stream=true;submit(true)
 while(busy)await new Promise(r=>setTimeout(r,1))
 assert.equal(current.items.length,2)
 assert.equal(current.items[1].content,'Xin chào')
 mode='failed'
 await assert.rejects(run([],true),/403/)
 const denial=await apiError(Response.json({error:{code:"free_token_model_not_free",message:"denied dummy-test",free_models:["model-a"]}},{status:403}))
 assert.match(denial.message,/model-a/);assert.doesNotMatch(denial.message,/dummy-test/);assert.match(denial.message,/Khóa Free/)
 assert.match((await apiError(new Response("<html>",{status:403}))).message,/JSON/)
 assert.equal(usage.tries,4);assert.equal(usage.ok,3)
 $('#base').value='https://example.org/v1';$('#base').oninput()
 assert.equal($('#key').value,'')
 $('#key').value='new';await save(false);assert.equal(current,null)
 await $('#forget').onclick();assert.equal(secret,'')
 console.log('PASS')
}
