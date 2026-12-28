// Commands and quick replies run locally. The model only returns text.
(()=>{
document.body.insertAdjacentHTML('beforeend',`
<aside id="chatPanel" hidden aria-labelledby="chatTitle">
 <div class="chatTop">${logo}<div><strong id="chatTitle">Bit</strong><small></small></div>
 <button id="closeChat" aria-label="Close chat">${icon('<path d="M6 6l12 12M6 18 18 6"/>',23)}</button></div>
 <div id="messages" role="log" aria-live="polite" aria-relevant="additions"></div>
 <div class="chips"></div>
 <label class="aiChoice"><input type="checkbox" id="useAI" checked> Send typed questions to Cloudflare AI</label>
 <form class="chatForm"><input type="text" maxlength="300" autocomplete="off" aria-label="Message Bit" required>
 <button aria-label="Send">${icon('<path d="M12 20V4m-7 7 7-7 7 7" stroke-width="2.5"/>',22)}</button></form>
</aside>`)
const panel=$('#chatPanel'),ask=$('#ask'),input=$('.chatForm input'),log=$('#messages')
const useAI=$('#useAI'),status=$('.chatTop small'),submit=$('.chatForm button')
let busy=false,retryAt=0
function updateStatus(){
 status.textContent=busy?'Thinking…':!useAI.checked?'Local replies only':Date.now()<retryAt?'AI unavailable · Local replies':'AI guide · Answers may be inaccurate'
}
useAI.onchange=updateStatus
let lastPaper=null,mode='home',hideTimer=0
const prompts={
 home:['Research','Papers','Build something','Contact'],
 build:['Plant a tree','Build a lab','Windmill','Launch a rocket','Menu'],
 paper:['ICLR 2027','3D vision','Robotics','MRI','Menu']
}
function labels(){
 updateStatus()
 input.placeholder='Ask Bit or type a command…'
 const chips=$('.chips')
 chips.replaceChildren()
 for(const prompt of prompts[mode]){
  const b=document.createElement('button')
  b.textContent=prompt
  b.onclick=()=>send(b.textContent,false)
  chips.append(b)
 }
}
function message(text,user=false,links=[]){
 const box=document.createElement('div')
 box.className='response'+(user?' user':'')
 box.textContent=text
 for(const [label,target] of links){
  const button=typeof target==='function'
  const link=document.createElement(button?'button':'a')
  link.textContent=label
  if(button)link.onclick=target
  else{
   link.href=target
   if(target.startsWith('#'))link.onclick=()=>open(false)
   else if(!target.startsWith('mailto:')){link.target='_blank';link.rel='noopener noreferrer'}
  }
  box.append(link)
 }
 log.append(box)
 while(log.children.length>60)log.firstChild.remove()
 log.scrollTop=log.scrollHeight
 if(!user&&box.offsetHeight>log.clientHeight-20){
  log.scrollTop+=box.getBoundingClientRect().top-log.getBoundingClientRect().top-10
 }
}
function welcome(){
 message('Hello! I’m Bit. Ask me about Youngmin’s research, or say “launch a rocket” to change the garden.')
}
function open(on){
 clearTimeout(hideTimer)
 panel.hidden=!on
 for(const el of [ask,hit])el.setAttribute('aria-expanded',on)
 if(on){
  labels()
  if(!log.children.length)welcome()
  log.scrollTop=log.scrollHeight
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
  else $('#closeChat').focus({preventScroll:true})
 }else ask.focus({preventScroll:true})
}
ask.onclick=hit.onclick=()=>open(panel.hidden)
$('#closeChat').onclick=()=>open(false)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();open(false)}})
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!ask.contains(e.target)&&!hit.contains(e.target))open(false)})
input.oninput=()=>clearTimeout(hideTimer)
function watch(){
 open(false)
 garden.scrollIntoView({block:'end',behavior:'instant'})
}
function demo(text){
 message(text, false,[['See the garden →',watch]])
 hideTimer=setTimeout(watch,1000)
}
const names=['DPP','FastOPD','DriftOPD','Adjoint Guidance Flow','CRePE','Mind the Band','GALILEO','Action Upcycling','DMD','Resfusion','CRAG-MM','Kubernetes']
function credit(x){
 return x.authors.map(n=>n+(x.equalContribution?.includes(n)?'*':'')).join(', ')+(x.equalContribution?'\n* '+'Equal contribution':'')
}
function explain(i){
 const x=papers[i];lastPaper=i;mode='paper';labels()
 const resources=(x.links||[]).map(l=>[l.label+' ↗',l.href])
 resources.push(['Paper details →',()=>{
  open(false);document.querySelector('[data-paper="'+i+'"]').click()
 }])
 message(names[i]+' · '+x.venueShort+'\n'+credit(x)+'\n\n'+x.summary,false,resources)
}
function list(filter,heading){
 mode='paper';lastPaper=null
 const result=papers.flatMap((x,i)=>filter(x)?[[names[i]+' · '+x.venueShort,()=>explain(i)]]:[])
 message(heading,false,result)
}
async function askAI(question){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),12000)
 busy=true
 panel.setAttribute('aria-busy','true')
 updateStatus()
 submit.disabled=useAI.disabled=true
 const pending=document.createElement('div')
 pending.className='response'
 pending.textContent='Thinking…'
 log.append(pending)
 log.scrollTop=log.scrollHeight
 try{
  const response=await fetch('https://yk-garden-bit.paper-video-study.workers.dev/chat',{
   method:'POST',headers:{'Content-Type':'application/json'},
   credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal,
   body:JSON.stringify({question,paper:lastPaper})
  })
  if(!response.ok)throw new Error('Unavailable')
  const data=await response.json()
  return typeof data.answer==='string'?data.answer.trim():''
 }catch{
  retryAt=Date.now()+60000
  setTimeout(updateStatus,60100)
  return ''
 }finally{
  clearTimeout(timer)
  pending.remove()
  busy=false
  panel.removeAttribute('aria-busy')
  submit.disabled=useAI.disabled=false
  updateStatus()
 }
}
async function send(text,typed=true){
 clearTimeout(hideTimer)
 const question=text.trim()
 if(!question||busy)return
 message(question,true)
 const q=question.toLowerCase()
 const matches=re=>re.test(q)
 mode='home'
 const command=matches(/rocket|로켓|발사/)?'rocket':matches(/나무|벚꽃|\btree\b|cherry/)?'tree':matches(/풍차|windmill|\bmill\b/)?'mill':matches(/집을? ?지|집을? ?만들|연구실.*(만들|지어)|build.*lab|house|cabin|집짓/)?'lab':null
 const paperId=names.findIndex(n=>q.includes(n.toLowerCase()))
 const shortcut=Object.values(prompts).flat().concat(names).some(label=>label.toLowerCase()===q)
 const local=shortcut||matches(/^(contact|email|cv|github|menu|help|메뉴|도움|연락처|이메일|논문|연구 분야|저자|authors?|links?)$/)
 const gardenAction=command||matches(/^(play|resume|재생|다시 시작|움직여|일시정지|멈춰|pause|stop|hello|hi|hey|wave|안녕|하이|인사|손 흔들)[!?. ~가-힣]*$|sunset|dusk|night|노을|낮으로|daylight|sunrise|만들기|코딩해|뭐.*만들|build something|garden|정원|명령|command/)
 if(typed&&useAI.checked&&!local&&!gardenAction&&Date.now()>=retryAt){
  const answer=await askAI(question)
  if(answer){
   if(paperId!==-1)lastPaper=paperId
   message(answer,false,[['Research →','#research']])
   labels()
   return
  }
 }
 if(matches(/^(play|resume|재생|다시 시작|움직여|일시정지|멈춰|pause|stop)$/)){
  setPause(matches(/pause|stop|일시정지|멈춰/));demo(paused?'Paused.':'Back to work!')
 }else if(command){
  buildFromChat(command)
  mode='build'
  demo(paused?'Garden updated.':'Running world.'+actions[command]+' …')
 }else if(matches(/sunset|dusk|night|노을|밤|낮으로|daylight|sunrise/)){
  if(dusk!==matches(/sunset|dusk|night|노을|밤/))$('#sun').click()
  demo(dusk?'Sunset time!':'Good morning!')
 }else if(matches(/^(hello|hey|hi|안녕|하이|인사|손 흔들|wave)[!?. ~가-힣]*$/)&&question.length<14){
  sayHello();demo('Hello! Look for my wave.')
 }else if(matches(/만들기|코딩해|뭐.*만들|build something|garden|정원|명령|command/)){
  mode='build'
  message('What should I code? You can also say “sunset”.',false)
 }else if(matches(/contact|e-?mail|깃허브|이메일|연락|메일|github|cv\b|이력서|resume/)){
  message('You can reach Youngmin here. I can’t send messages for you.',false,[[p.email,'mailto:'+p.email],['GitHub ↗',p.github],['CV ↗','assets'+p.cv]])
 }else if(paperId!==-1)explain(paperId)
 else if(lastPaper!==null&&matches(/author|저자|누가|링크|link|공저/)){
  const x=papers[lastPaper];message(names[lastPaper]+' · '+credit(x),false,(x.links||[]).map(l=>[l.label+' ↗',l.href]))
 }else if(matches(/iclr|아이씨엘알|2027/))list(x=>x.venueShort==='ICLR 2027','Four papers accepted to ICLR 2027. Choose one for a summary.')
 else if(matches(/neurips|뉴립스/))explain(4)
 else if(matches(/의료|mri|medical/))list(x=>x.area==='Medical Imaging','Medical imaging')
 else if(matches(/3d|vision|비전|비디오|video|rope/))list(x=>['3D Vision','Video Generation'].includes(x.area),'3D vision and video generation')
 else if(matches(/robotics|로봇|vla|정책|world model|월드 모델/))list(x=>x.area==='Robotics','Robot manipulation and VLA policies')
 else if(matches(/publication|paper|논문|arxiv/)){
  mode='paper'
  message('There are '+papers.length+' papers and preprints. Pick a topic below.',false,[['All papers →',()=>{open(false);if($('[data-all]').getAttribute('aria-expanded')==='false')$('[data-all]').click();$('#research').scrollIntoView()}]])
 }else if(matches(/news|latest|recent|소식|최근|근황/)){
  message(news[0].body+' '+news[1].body,false,[['Latest news →','#news']])
 }else if(matches(/학력|인턴|경력|학교|대학|교수|지도|연구실|kaist|bispl|naver|advisor|education|experience|intern|\blab\b/)){
  message('Youngmin is an M.S. student in Prof. Jong Chul Ye’s group at KAIST AI and a research intern at NAVER AI Lab. He earned his B.S. at Korea University.',false,[['BISPL ↗',p.labUrl],['Experience →','#timeline']])
 }else if(matches(/research|연구|영민|소개|하는 일|분야|youngmin|who is/)){
  message(p.heroText,false,[['Selected papers →','#research']])
 }else if(matches(/메뉴|menu|도움|help/))welcome()
 else message('I only know this site and a few garden commands. Try “DPP”, “ICLR 2027” or “plant a tree”.',false)
 labels()
}
$('.chatForm').onsubmit=e=>{e.preventDefault();if(busy)return;const q=input.value;input.value='';send(q)}
})()
