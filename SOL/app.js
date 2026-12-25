'use strict'
const $=s=>document.querySelector(s), local=chrome.storage.local, sessionStore=chrome.storage.session
const home='https://api-a6api.asia/v1', defaultModel='gpt-6.2-sol'
const fields=['base','model','key','prompt','stream']
const dialog=$('dialog'), input=$('footer textarea'), article=$('article')
let cfg, secret='', chats=[], current, controller, busy=false, usage={}
function el(parent,tag,value,cls=''){
 const item=document.createElement(tag)
 item.textContent=value; item.className=cls; parent.append(item); return item
}
function button(parent,title,action){
 const b=el(parent,'button',title); b.onclick=action;return b
}
function day(){return new Date(Date.now()+8*3600000).toISOString().slice(0,10)}
function count(){
 if(usage.date!==day()) usage={date:day(),ok:0,tries:0,tokens:0,unknown:0}
 return usage
}
function stats(){
 const u=count(), root=$('#stats')
 root.replaceChildren()
 $('#provider').textContent=cfg.base===home?'A6API · Thống kê trên máy hôm nay':'Máy chủ tùy chỉnh · '+cfg.base
 if(cfg.base!==home){$('#note').textContent='Chỉ dùng máy chủ bạn tin cậy và khóa dành riêng cho máy chủ đó.';return}
 for(const [title,n,max] of [['Thành công',u.ok,'100'],['Token',u.tokens,'10 triệu'],['Lần thử',u.tries,'300']]){
 const box=el(root,'div',title);el(box,'b',n.toLocaleString('vi-VN'));el(box,'span','/ '+max)
 }
 $('#note').textContent='Mốc gói Free tham khảo · Đặt lại lúc 23 giờ Việt Nam. Chỉ tính lượt từ tiện ích. Token theo usage của API, có thể thiếu.'+(u.unknown?' Thiếu dữ liệu của '+u.unknown+' lượt.':'')
}
function header(){
 $('#modelName').textContent=cfg.model
 $('#status').textContent=secret?'⚙ API · Đã nhập khóa':'⚙ Nhập khóa API'
}
function checkinLink(parent){
 const a=el(parent,'a','Mở A6API để điểm danh ↗')
 a.href='https://a6api.ai/'
 a.target='_blank'
 a.rel='noopener noreferrer'
 a.style='display:block;margin:12px 0;font-weight:600;color:#2546b8'
}
function settings(){
 if(busy)return
 for(const f of fields) $('#'+f)[f==='stream'?'checked':'value']=f==='key'?secret:cfg[f]
 $('output').textContent=''
 $('aside').classList.remove('show')
 stats();dialog.showModal()
}
$('#config').onclick=$('#status').onclick=settings
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>$('#key').value=''
$('#base').oninput=()=>{$('#key').value='';$('#provider').textContent='Đang sửa địa chỉ · Nhập khóa tương ứng';$('#stats').replaceChildren();$('#note').textContent=''}
$('#forget').onclick=async()=>{
 secret=$('#key').value='';await sessionStore.remove('credential');header();$('output').textContent='Đã xóa khóa.'
}
async function save(test){
 if(busy||!$('form').reportValidity())return
 const out=$('output')
 try{
 const url=new URL($('#base').value.trim())
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)throw Error('Cần URL HTTPS không kèm thông tin đăng nhập, tham số hoặc dấu #.')
 const base=url.href.replace(/\/+$/,'').replace(/\/chat\/completions$/,'')
 const model=$('#model').value.trim(), key=$('#key').value.trim().replace(/^Bearer\s+/i,'')
 if(!model||!key||/[^!-~]/.test(key))throw Error('Hãy nhập mã mô hình và khóa API hợp lệ.')
 if(url.origin!==new URL(home).origin&&!await chrome.permissions.request({origins:[url.origin+'/*']}))throw Error('Chưa cấp quyền kết nối máy chủ.')
 const next={base,model,prompt:$('#prompt').value.trim(),stream:$('#stream').checked}
 await local.set({cfg:next});await sessionStore.set({credential:{base,key}})
 if(cfg.base!==base)current=null
 cfg=next;secret=key;render();stats()
 if(!test){dialog.close();return}
 out.textContent='Đang thử kết nối…'
 await run([{role:'user',content:'Reply OK'}],true)
 out.textContent='Kết nối thành công. Đã nhận văn bản từ API.'
 }catch(e){out.textContent=e.message;if(e.checkin)checkinLink(out);out.scrollIntoView?.({block:'nearest'})}
}
$('form').onsubmit=e=>{e.preventDefault();save(false)}
$('#test').onclick=()=>save(true)
function persist(){
 return local.set({chats}).catch(()=>alert('Không lưu được lịch sử. Hãy tải hội thoại rồi xóa bớt dữ liệu.'))
}
function select(c){if(busy)return;current=c;$('aside').classList.remove('show');render();input.focus()}
$('#fresh').onclick=()=>select(null)
$('#menu').onclick=()=>$('aside').classList.add('show')
$('main').addEventListener('click',e=>{if(e.target!==$('#menu'))$('aside').classList.remove('show')})
function bottom(){$('section').scrollTop=$('section').scrollHeight}
function render(){
 header()
 const nav=$('nav');nav.replaceChildren()
 for(const c of chats.filter(c=>c.base===cfg.base)){
 const row=el(nav,'div','','row'+(current===c?' selected':''))
 button(row,c.items[0].content.slice(0,65),()=>select(c))
 button(row,'×',()=>{if(!busy&&confirm('Xóa hội thoại này?')){chats=chats.filter(x=>x!==c);persist();select(c===current?null:current)}}).title='Xóa hội thoại'
 }
 article.replaceChildren()
 $('#download').hidden=!current
 $('#retry').hidden=!current
 if(!current){
 const intro=el(article,'div','','intro')
 el(intro,'i','✳');el(intro,'h1','Bạn muốn bắt đầu từ đâu?')
 for(const [title,starter] of [['Tóm tắt văn bản','Tóm tắt nội dung sau thành 5 ý chính.\n'],['Viết mã','Viết mã và giải thích cách chạy cho yêu cầu sau.\n'],['Lập kế hoạch','Lập kế hoạch theo từng bước cho mục tiêu sau.\n']]){
 button(intro,title,()=>{input.value=starter;input.focus()})
 }
 }else for(const m of current.items){
 if(m.role==='assistant'){
 const row=el(article,'div','','row');el(row,'strong','✳ SOL')
 button(row,'Sao chép',async e=>{const b=e.target;try{await navigator.clipboard.writeText(m.content);b.textContent='Đã chép'}catch{b.textContent='Hãy chọn và sao chép thủ công'}})
 }
 el(article,'div',m.content,'msg '+m.role)
 }
 bottom()
}
$('#download').onclick=()=>{
 if(!current)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([current.items.map(m=>(m.role==='user'?'Bạn':'SOL')+'\n'+m.content).join('\n\n')],{type:'text/plain'}))
 a.download='SOL.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
async function decode(response,append){
 const type=response.headers.get('content-type')||''
 let tokens,finished=false
 function parse(x){
 if(x.error)throw Error('Máy chủ báo lỗi trong phản hồi.')
 const c=x.choices?.[0], content=c?.delta?.content??c?.message?.content
 if(typeof content==='string')append(content)
 if(c?.finish_reason)finished=true
 if(Number.isSafeInteger(x.usage?.total_tokens))tokens=x.usage.total_tokens
 }
 if(!type.includes('text/event-stream'))parse(await response.json())
 else{
 let buffer=''
 function line(raw){
 if(!raw.startsWith('data:'))return
 const data=raw.slice(5).trim()
 if(data==='[DONE]')finished=true
 else if(data)parse(JSON.parse(data))
 }
 for await(const part of response.body.pipeThrough(new TextDecoderStream())){
 const lines=(buffer+part).split('\n');buffer=lines.pop();lines.forEach(line)
 }
 line(buffer)
 if(!finished)throw Error('Luồng trả lời bị gián đoạn.')
 }
 return tokens
}
async function apiError(response){
 const status=response.status
 const body=await response.json().catch(()=>null)
 const err=body?.error??body
 const clean=value=>String(value??'').replaceAll(secret||'\u0000','[ẩn]').replace(/Bearer\s+\S+|sk-[\w.-]+/gi,'[ẩn]').slice(0,360)
 const code=clean(err?.code||body?.code||err?.type)
 const message=clean(typeof err==='string'?err:err?.message||body?.message)
 if(status===403 && cfg.base===home && /free_token_checkin_required/i.test(code+' '+message)){
   const hint='HTTP 403 · free_token_checkin_required\nBạn cần điểm danh hôm nay. Đăng nhập A6API bằng tài khoản cấp khóa, mở “免费Token” (Token miễn phí) và chọn “打卡” (Điểm danh). Sau khi thành công, quay lại SOL và gửi lại một lần. Ngày mới bắt đầu lúc 23:00 giờ Việt Nam (00:00 Bắc Kinh).'
   return Object.assign(new Error(hint),{status,checkin:true})
 }
 const free=/free_token_model_not_free/i.test(code+' '+message)
 const tip={400:'Kiểm tra mô hình, độ dài hội thoại hoặc tắt SSE.',401:'Nhập lại khóa, không kèm Bearer.',403:'Máy chủ từ chối truy cập. Kiểm tra quyền của khóa và tài khoản trước khi gửi lại.',404:'Kiểm tra địa chỉ và mô hình.',429:'Kiểm tra hạn mức và chờ trước khi gửi lại.'}
 const lines=['HTTP '+status+(code?' · '+code:''),free?'Khóa Free không dùng được mô hình này. Trong Cấu hình API, chọn mã đang miễn phí theo danh sách của nhà cung cấp.':tip[status]||'Máy chủ từ chối yêu cầu.']
 if(message && message!==code)lines.push(message)
 const models=err?.free_models??body?.free_models??err?.available_models??body?.available_models??err?.details?.free_models??body?.data?.free_models
 if(Array.isArray(models)){
 const names=models.map(m=>typeof m==='string'?m:m?.id||m?.name).filter(Boolean).slice(0,12)
 if(names.length)lines.push('Máy chủ liệt kê · '+clean(names.join(', ')))
 }
 if(status===403&&!body)lines.push('Phản hồi không có chi tiết JSON. Chưa xác định được nguyên nhân.')
 return Object.assign(new Error(lines.join('\n')),{status})
}
async function run(messages,test=false){
 busy=true;controller=new AbortController()
 const timeout=setTimeout(()=>controller.abort('timeout'),180000)
 const send=$('#send');send.textContent='Dừng ■'
 document.querySelectorAll('button,form input,form textarea').forEach(b=>b.disabled=b!==send)
 dialog.oncancel=e=>e.preventDefault()
 const target=test?null:el(article,'div','Đang trả lời…','msg')
 bottom()
 let answer=''
 const tracked=cfg.base===home
 try{
 if(tracked){count().tries++;await local.set({usage})}
 const response=await fetch(cfg.base+'/chat/completions',{
 method:'POST',redirect:'error',credentials:'omit',signal:controller.signal,
 headers:{Authorization:'Bearer '+secret,'Content-Type':'application/json'},
 body:JSON.stringify({model:cfg.model,messages,...(cfg.stream?{stream:true}:{})})
 })
 if(!response.ok)throw await apiError(response)
 const tokens=await decode(response,part=>{answer+=part;if(target){target.textContent=answer;bottom()}})
 if(!answer.trim())throw Error('Không có văn bản trả về. Hãy kiểm tra mô hình hoặc tắt SSE.')
 if(tracked){const u=count();u.ok++;if(tokens==null)u.unknown++;else u.tokens+=tokens;await local.set({usage})}
 if(!test){
 if(current.items.at(-1).role==='assistant')current.items.pop()
 current.items.push({role:'assistant',content:answer});await persist();render()
 }
 }catch(e){
 const msg=controller.signal.aborted?(controller.signal.reason==='timeout'?'Hết thời gian chờ.':'Đã dừng.') :
 e instanceof TypeError?'Lỗi kết nối. Kiểm tra mạng, quyền truy cập và địa chỉ API.':e instanceof SyntaxError?'Phản hồi sai định dạng. Kiểm tra API.':e.message
 if(test)throw e.checkin?e:Error(msg)
 target.textContent=(answer?answer+'\n':'')+msg
 if(e.checkin){
   $('#retry').hidden=true
   checkinLink(article)
   button(article,'Đã điểm danh · Gửi lại',()=>{if(!busy)submit(true)})
 }else if([400,401,403,404].includes(e.status)){
   $('#retry').hidden=true
   button(article,'Mở cấu hình API',settings)
 }
 bottom()
 }finally{
 clearTimeout(timeout);busy=false;controller=null;send.textContent='Gửi ↑'
 document.querySelectorAll('button,form input,form textarea').forEach(b=>b.disabled=false)
 dialog.oncancel=null;stats()
 }
}
function submit(retry=false){
 if(busy){controller.abort();return}
 if(!secret){settings();return}
 const content=input.value.trim()
 if(!retry){
 if(!content)return
 if(!current){current={base:cfg.base,items:[]};chats.unshift(current)}
 current.items.push({role:'user',content});input.value='';persist()
 }
 render()
 const messages=current.items.slice()
 if(messages.at(-1).role==='assistant')messages.pop()
 if(cfg.prompt)messages.unshift({role:'system',content:cfg.prompt})
 run(messages)
}
$('#retry').onclick=()=>submit(true)
$('#send').onclick=()=>submit()
input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!busy)submit()}}
async function init(){
 const data=await local.get(['cfg','chats','usage'])
 cfg=data.cfg||{base:home,model:defaultModel,prompt:'',stream:false}
 chats=data.chats||[];usage=data.usage||{}
 const {credential}=await sessionStore.get('credential')
 if(credential?.base===cfg.base)secret=credential.key
 render()
 if(!secret)settings()
}
init()
