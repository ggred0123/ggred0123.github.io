// Draw a landscape on a low-resolution pixel grid. The horizon follows the viewport.
const land=$('#land'),g=land.getContext('2d')
let dusk=false,scene
function landscape(){
 const pixel=Math.max(2,Math.min(4.5,land.clientHeight/182,land.clientWidth/295))
 const W=land.width=Math.round(land.clientWidth/pixel),H=land.height=Math.round(land.clientHeight/pixel),small=land.clientWidth<760
 let seed=22
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=arr=>arr[Math.floor(rand()*arr.length)]
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function disk(x,y,r,c,k=1){
  for(let i=-r;i<=r;i++){let s=Math.round(Math.sqrt(r*r-i*i)*k);box(x-s,y+i,s*2+1,1,c)}
 }
 function cloud(x,y,s){
  const white=dusk?'#ffefd9':'#fffef3',shade=dusk?'#ffbdac':'#dff4ff'
  let lobes=[]
  for(let i=-5;i<=5;i++)lobes.push([x+i*s*.48,y,Math.round(s*(rand()*.55+1.36-Math.abs(i)*.24))])
  for(let layer=0;layer<2;layer++){
   for(let [l,t,r] of lobes)disk(l,t-layer*2,r,layer?white:shade,1.15)
   box(x-3.7*s,y-2-layer*2,7.4*s,4,layer?white:shade)
   g.clearRect(Math.round(x-3.7*s),Math.round(y+2-layer*2),Math.round(7.4*s+2),3*s)
  }
  for(let j=0;j<17;j++)box(x+(rand()-.5)*s*8,y+rand()*5,rand()*s,1,white)
 }
 cloud(W*.13,H*.23,small?4:6);cloud(W*.83,H*.20,small?3:4)
 cloud(W*.01,H*.55,small?6:16);cloud(W*.99,H*.49,small?5:14)
 if(W>355){cloud(W*.20,H*.63,6);cloud(W*.76,H*.57,5)}
 for(const [x,y] of [[.23,.32],[.20,.35],[.77,.39],[.79,.37],[.81,.41]]){
  if(land.clientWidth<1024)continue
  box(x*W,y*H,1,1,'#426893');box(x*W-2,y*H-1,2,1,'#426893');box(x*W+1,y*H-1,2,1,'#426893')
 }
 const pad=small?49:Math.max(30,Math.ceil(87/pixel))
 const line=H-pad-(small?30:22),peak=small?.90:.853
 const mt=dusk?['#d199a5','#9c819f','#72639a','#534f88']:['#9bd4e5','#75b6cf','#498eaf','#376e93']
 const ridge=(x,k)=>line+5+k*6-Math.abs(x/W-.5)*22-4*Math.sin(23*x/W+k*4)-2*Math.cos(x/7+k)-1.3*Math.cos(x/3)-((k===1)?24*Math.exp(-Math.pow((x/W-peak)*14,2)):0)
 for(let k=0;k<3;k++){
  for(let x=0;x<W;x++){
   let y=ridge(x,k)+rand()*2
   box(x,y,1,H,mt[k])
   if(rand()<.34)box(x,y+rand()*6,2,1,mt[k+1])
  }
  if(k===1){
   const tx=Math.round(peak*W),ty=Math.round(ridge(tx,1)),c=mt[3]
   box(tx-1,ty-14,3,17,c);box(tx-2,ty-4,5,7,c)
   box(tx-3,ty-17,7,5,c);box(tx-4,ty-16,9,1,'#faf6df');box(tx-2,ty-19,5,2,c)
   box(tx,ty-30,1,14,c);box(tx,ty-31,1,3,'#ff6040');box(tx,ty-25,1,3,'#fff')
  }
 }
 for(let j=0;j<W/2;j++){
  const x=rand()*W,w=2+rand()*5,y=line+14-rand()*13
  const c=pick([mt[1],mt[2],dusk?'#b7879d':'#90c1ce'])
  box(x,y,w,20,c);box(x+1,y-1,2,2,c)
  for(let j=0;j<4;j++)box(x+1,y+2+j*3,w-2,1,mt[0])
 }
 const lake=line+13
 box(0,lake,W,H,dusk?'#ffa280':'#63b8d7')
 for(let i=0;i<W;i++)box(rand()*W,lake+rand()*15,rand()*9,1,pick(['#fef1c6',mt[0],mt[1]]))
 const green=dusk?['#84714b','#776247','#51485b','#343550','#292840']:['#bade51','#78bc4d','#359061','#17616a','#143957']
 const hill=x=>H-pad+6*Math.sin(x/W*4.5-.85)+2*Math.cos(x/19)
 for(let x=0;x<W;x++){
  const y=hill(x)
  if(rand()<.16){
   const h=rand()*15+5
   for(let j=0;j<h;j++)box(x-j*.22,y-h+j+3,1+j*.44,2,pick([mt[3],green[3]]))
  }
 }
 for(let x=0;x<W;x++){
  let y=hill(x)+rand()*2
  box(x,y,1,H,green[0])
  for(let k=1;k<5;k++)box(x,y+k*6+3*Math.sin(x/9+k)+rand()*5,1,H,green[k])
  for(let j=0;j<15;j++){
   const dy=rand()*37
   box(x,y+dy,rand()*4,1,green[Math.min(4,Math.floor(dy/8+rand()*1.6))])
  }
 }
 for(let i=0;i<W*.18;i++){
  const x=rand()*W,y=hill(x)+4+rand()*28,c=pick(['#fcffda','#ffac35','#fffdb9','#ff8456'])
  box(x,y,1,4,green[3]);box(x-1,y,3,1,c);box(x,y-1,1,2,c)
 }

 const backdrop=document.createElement('canvas')
 backdrop.width=W;backdrop.height=H
 backdrop.getContext('2d').drawImage(land,0,0)
 plots[0]=W<235?.135:.19
 plots[2]=W<235?.863:.8
 if(state==='wave'&&!target)source=position=W<235?.666:.69
 scene={W,H,hill,box,disk,backdrop}
 paint()
}
new ResizeObserver(landscape).observe(land)
$('#sun').onclick=function(){
 dusk=!dusk;document.body.classList.toggle('dusk',dusk)
 this.textContent=dusk?'☾':'☀';this.title=dusk?'Switch to daylight':'Switch to sunset';this.setAttribute('aria-label',this.title);landscape();notifyView()
}

// Sky is cached. All moving objects share the same world coordinates and terrain.
const garden=$('.cover')
garden.insertAdjacentHTML('beforeend',`
<button id="botHit" aria-label="Chat with Bit, the coding robot" aria-controls="chatPanel" aria-expanded="false"></button>
<div id="speech" aria-hidden="true"></div>
<div class="gardenControls"><button id="pauseGarden" aria-label="Pause animation"></button></div>
<button id="ask" aria-expanded="false" aria-controls="chatPanel">${icon('<path d="M3 4h18v13H9l-5 4v-4H3z"/><path d="M8 10h.1m4 0h.1m4 0h.1" stroke-width="2.4"/>',22)} Chat with Bit</button>`)
$('.gardenControls').prepend($('#sun'))
const speech=$('#speech'),hit=$('#botHit'),pauseGarden=$('#pauseGarden')
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)')
let paused=motionQuery.matches,visible=false,request=0,previous=0,clock=0,elapsed=0
let state='wave',step=0,source=.69,position=source,direction=-1,greeting='Hello, world!'
let target,walkTime,commanded=false
let pilot=null
const plots=[.19,.49,.80]
const built=['tree',null,'lab']
const itinerary=[[0,'mill'],[1,'tree'],[2,'rocket'],[0,'lab'],[2,'mill'],[1,'rocket'],[2,'tree'],[1,'mill'],[0,'rocket'],[2,'lab'],[0,'tree'],[1,'rocket']]
const actions={lab:'build("lab")',tree:'plant("tree")',mill:'build("mill")',rocket:'launch("rocket")'}
const ink='#132e4a',white='#fffef3',shade='#93bad0',gold='#ffca43',orange='#ff6637',blue='#326795',aqua='#7fffea'
const {sin,cos,PI,round,abs,max,min}=Math
const limit=t=>min(1,max(0,t))
function segment(x,y,u,v,color,width=1){
 const n=max(1,Math.ceil(max(abs(u-x),abs(v-y))))
 for(let i=0;i<=n;i++)scene.box(x+(u-x)*i/n,y+(v-y)*i/n,width,width,color)
}
function sparkle(x,y,s,c){
 scene.box(x-s,y,2*s+1,1,c);scene.box(x,y-s,1,2*s+1,c)
}
function createObject(type,x,ground,progress=1,lift=0){
 const {disk:d,box:b}=scene
 const h={tree:35,lab:29,mill:38,rocket:32}[type]
 const cut=ground-Math.ceil(progress*h)
 g.save();g.beginPath();g.rect(x-24,cut,49,h+4);g.clip()
 const y=ground
 d(x,y,2,'#24595b',6)
 if(type==='tree'){
  // Trunk, branches and clouds of cherry blossom
  b(x-3,y-18,6,18,ink);b(x-2,y-16,4,16,'#924b3a');b(x-2,y-16,1,15,'#f5a965')
  for(const a of [-1,1]){
   segment(x-1,y-7,x+a*9,y-16,ink,3);segment(x,y-7,x+a*9+1,y-15,'#a85238')
   segment(x-1,y-5,x+a*6-1,y-2,ink,3);segment(x,y-5,x+a*6,y-1,'#ad6745')
  }
  const crowns=[[-11,18,6],[-4,19,7],[5,18,6],[12,20,5],[-7,24,6],[6,24,6],[0,27,7]]
  for(const [u,v,r] of crowns)d(x+u,y-v,r+1,'#522f59',1.1)
  for(const [u,v,r] of crowns){
   d(x+u,y-v,r,'#cd547a',1.1);d(x+u-1,y-v-1,r-1,'#ff8da4',1.15);d(x+u-2,y-v-3,r-3,'#ffc4bd',1.3)
  }
  for(let i=0;i<31;i++){
   let a=sin(i*23)*13
   b(x+a,y-22+sin(i*4)*6+abs(a)*.18,2,1,i%3?'#ffdfc4':'#eb638b')
  }
  for(let i=0;i<6;i++){
   const t=(clock*.28+i*.365)%1
   b(x-14+5*i+4*sin(t*7+i),y-18+t*18,2,1,'#ffc4d4')
  }
 }else if(type==='lab'){
  b(x-14,y-14,28,15,ink);b(x-13,y-12,26,11,'#ffe3a1');b(x+7,y-12,6,11,'#d18d57')
  b(x+7,y-23,5,9,ink);b(x+8,y-22,3,8,'#9e5561')
  b(x-8,y-26,1,8,ink);b(x-10,y-25,5,1,ink);b(x-8,y-27,1,1,clock%1<.5?orange:white)
  for(let i=0;i<10;i++){
   b(x-8-i,y-22+i,16+i*2,1,ink)
   if(i)b(x-6-i,y-22+i,12+i*2,1,i%3===0?'#cf4936':orange)
   if(i>1)b(x-5-i,y-22+i,2,1,'#ffad66')
  }
  b(x-17,y-12,34,2,ink);b(x-4,y-10,8,10,ink);b(x-3,y-9,6,8,blue);b(x+1,y-5,1,1,white)
  for(let i of [-9,8]){b(x+i-3,y-9,6,6,ink);b(x+i-2,y-8,4,4,dusk?gold:'#7ee3f4');b(x+i-2,y-8,1,2,white)}
  b(x-5,y-1,10,1,shade);b(x-3,y-19,6,6,ink);b(x-2,y-18,4,4,dusk?gold:'#9be4f5');b(x,y-18,1,4,ink)
  for(let i=0;i<3;i++){const t=(clock*.42+i/3)%1;d(x+9+t*5,y-24-t*5,1,'#ffffffb0')}
 }else if(type==='mill'){
  for(let i=0;i<23;i++){
   let w=4+Math.floor(i/4)
   b(x-w,y-22+i,w*2,1,ink);b(x-w+1,y-22+i,w*2-2,1,i%5?'#ffedbf':'#ffc082')
   b(x+w-3,y-22+i,2,1,'#d68955')
  }
  b(x-3,y-7,6,8,ink);b(x-2,y-6,4,5,blue)
  for(let i=0;i<6;i++)b(x-1-i,y-28+i,2*i+2,2,i<2?ink:orange)
  for(let j=0;j<4;j++){
   let a=clock*1.05+j*PI/2
   for(let k=1;k<=15;k++){
    const w=k<6?1:4
    for(let z=0;z<w;z++)b(x+cos(a)*k-sin(a)*z,y-21+sin(a)*k+cos(a)*z,2,2,z===0||k===15?ink:z===3?blue:white)
   }
  }
  d(x+1,y-20,3,ink);d(x+1,y-20,2,gold)
 }else if(type==='rocket'){
  b(x-12,y-2,25,3,ink);b(x-11,y-2,23,1,shade)
  if(lift>0){
   g.restore();g.save()
   for(let i=0;i<10;i++)d(x+sin(i*22)*min(lift,19),y-abs(cos(i))*4,round(4*max(0,1-lift/110)),i%2?white:'#a5d5dc')
  }
  const py=y-3-round(lift)
  if(lift>0){
   for(let i=0;i<11+sin(clock*24)*2;i++){let size=round((13-i)*.35);b(x-size,py+i,2*size+1,1,i<5?white:i<9?gold:orange)}
  }
  for(let i=0;i<27;i++){
   let w=min(6,round(i*.52))
   if(i>15&&i<25)w+=round((i-15)*.52)
   b(x-w,py-28+i,w*2+1,1,ink)
   if(w>0)b(x-w+1,py-28+i,w*2-1,1,i<9||w>6?orange:shade)
   if(i>=9&&i<=22)b(x-5,py-28+i,9,1,white)
  }
  d(x,py-14,4,ink);d(x,py-14,3,'#39b7ec');b(x-1,py-16,2,2,white)
  b(x-5,py-5,11,2,orange);b(x-4,py-2,9,3,ink)
 }
 g.restore()
 if(progress<1){
  b(x-15,cut,31,1,aqua)
  for(let j=0;j<6;j++)sparkle(x+round(sin(j*44+clock*4)*15),cut-round((j*2+clock*12)%10),j%2+1,j%2?gold:white)
 }
}

// Each pose uses independent hands, legs, eyes and antenna.
function drawBit(x,y,dir){
 const {box:b,disk:d}=scene
 const running=pilot?pilot.walking:state==='run',coding=isTyping(),wave=!pilot&&state==='wave'
 const stride=pilot?pilot.stride:elapsed*19,hop=pilot?(running?round(2*abs(sin(stride))):0):running?round(2*abs(sin(stride))+7*max(0,1-((elapsed/walkTime-.5)*5)**2)):0
 const bob=pilot?-hop:running?-hop:coding?round(sin(clock*15)*.55):round(sin(clock*4)*.6)
 d(x,y,1,'#224f53',8)
 if(running){
  for(let i=0;i<4;i++){
   const v=(elapsed*3+i/4)%1
   b(x-dir*(8+13*v),y-4*v,round(3*(1-v)),1,white)
  }
 }
 g.save();g.translate(x,y);g.scale(dir,1)
 for(let side of [-1,1]){
  const swing=running?round(side*5*cos(stride)):0
  const lift=running?round(max(0,3*side*sin(stride))):0
  const foot=side*3+swing
  segment(side*3-1,-6-hop,foot-1,-3-hop-lift,ink,3)
  b(foot-2,-3-hop-lift,6,4,ink);b(foot-1,-2-hop-lift,4,2,white)
 }
 g.translate(0,bob)
 b(-9,-11,5,8,ink);b(-8,-10,3,6,orange);b(-8,-10,3,1,gold)
 b(-6,-12,12,9,ink);b(-5,-10,10,5,white);b(-5,-6,10,2,shade);b(1,-9,3,2,gold)
 b(-4,-24,1,5,ink);b(-5,-25,3,3,ink);b(-4,-24,2,2,orange)
 b(-7,-21,14,2,ink);b(-9,-19,18,8,ink);b(-7,-11,14,2,ink)
 b(-6,-20,12,10,white);b(-8,-18,16,6,white);b(-6,-12,13,2,shade)
 b(-5,-18,13,6,ink);b(-4,-17,11,4,'#183e5e')
 b(-10,-17,4,5,ink);b(-9,-16,2,3,gold)
 for(const u of [-2,4]){
  if(wave){b(u-1,-15,1,1,aqua);b(u,-16,2,1,aqua);b(u+2,-15,1,1,aqua)}
  else b(u+(coding?1:0),coding?-15:-16,2,clock%3.4>3.24?1:3,aqua)
 }
 function hand(x1,y1,x2,y2){
  segment(x1,y1,x2,y2,ink,3)
  b(x2-1,y2-1,5,5,ink);b(x2,y2,3,3,white);b(x2,y2+2,3,1,shade)
 }
 if(wave)hand(4,-9,12+round(2*sin(14*clock)),-15+round(2*cos(clock*14)))
 else if(state==='build'){
  hand(4,-9,9,-9)
  b(12,-10,2,5,ink);b(13,-9,2,3,aqua)
 }else if(!coding)hand(4,-9,6+round(running?2*cos(stride):0),-6)
 if(coding){
  b(2,-4,17,2,ink);b(4,-4,11,1,shade)
  for(let j=0;j<10;j++){
   const left=15-round(j*.3)
   b(left,-14+j,6,1,ink);if(j>0)b(left+1,-14+j,3,1,j%3===0?aqua:blue)
  }
  hand(3,-8,9,-8+round(sin(clock*21)))
  hand(-6,-8,4,-7-round(sin(clock*21)))
 }else hand(-6,-8,running?-5-round(6*cos(stride)):-7,running?-6+round(sin(stride)*2):-6)
 g.restore()
 return y+bob-25
}
function destination(){
 const x=plots[target[0]],offset=min(.18,36/scene.W)
 return x+(x>.55||x===.49&&source<x?-offset:offset)
}
function startJob(task,manual=false){
 source=position;target=task;commanded=manual
 walkTime=max(.65,min(4,abs(destination()-position)*scene.W/64))
 direction=destination()>source?1:-1
 elapsed=0;state='run'
}
function enter(next){state=next;elapsed=0}
// Walking and typing share time. Arriving at the plot keeps the current line.
function isTyping(){return state==='code'||(!pilot&&state==='run')}
function typingTime(){return state==='run'?elapsed*min(1,2.2/walkTime):elapsed}
function advance(dt){
 clock+=dt
 if(pilot&&(state==='run'||state==='wave'||state==='idle'))return
 elapsed+=dt
 if(state==='wave'&&elapsed>2.7)startJob(itinerary[step++%itinerary.length])
 if(state==='run'){
  const u=limit(elapsed/walkTime)
  position=source+(destination()-source)*u
  if(u>=1){direction=plots[target[0]]>position?1:-1;const typed=typingTime();enter('code');elapsed=typed}
 }else if(state==='code'&&elapsed>2.9){
  built[target[0]]=null;enter('build')
 }else if(state==='build'&&elapsed>1.9){
  built[target[0]]=target[1];enter('done')
 }else if(state==='done'&&elapsed>2.25){
  if(target[1]==='rocket')built[target[0]]=null
  if(pilot){enter('idle');return}
  if(step%2===0||commanded){
   greeting=commanded?'Ta-da!':step%4===0?'Hello!':'Hello, world!'
   enter('wave')
  }else startJob(itinerary[step++%itinerary.length])
 }
}
function paint(){
 if(!scene)return
 const {W,H,backdrop,hill}=scene
 g.clearRect(0,0,W,H);g.drawImage(backdrop,0,0)
 const feet=x=>round(hill(x))+4
 for(let i=0;i<plots.length;i++){
  const x=round(plots[i]*W)
  const lift=state==='done'&&target[0]===i&&built[i]==='rocket'?max(0,elapsed-.24)**2*H*.83:0
  if(built[i])createObject(built[i],x,feet(x),1,lift)
 }
 const x=round((pilot?pilot.x/22+.5:position)*W),y=feet(x)
 if(state==='build'){
  const tx=round(plots[target[0]]*W),ty=feet(tx),pct=limit(elapsed/1.9)
  const top=ty-round(pct*30)
  segment(x+(pilot?pilot.dir:direction)*13,y-8,tx+round(12*sin(elapsed*12)),top,aqua)
  createObject(target[1],tx,ty,pct)
 }
 if(state==='done'&&target[1]!=='rocket'){
  const tx=plots[target[0]]*W
  for(let i=0;i<9;i++){
   const v=(elapsed+i*.29)%2
   if(v<1.5)sparkle(tx+round(sin(i*9)*20),feet(tx)-round(22+v*16),v<.7?2:1,i%2?white:gold)
  }
 }
 const top=drawBit(x,y,pilot?pilot.dir:direction)
 const sx=land.clientWidth/W,sy=land.clientHeight/H
 const px=round(x*sx),py=round(top*sy)
 hit.style.left=px+'px';hit.style.top=py+'px'
 hit.style.width=max(48,round(25*sx))+'px';hit.style.height=max(48,round(26*sy))+'px'
 const coding=isTyping()
 let label=state==='wave'?greeting:state==='done'&&elapsed<1.6?(target[1]==='rocket'?'Lift off!':'Done!'):''
 if(coding)label=('world.'+actions[target[1]]).slice(0,1+Math.floor(typingTime()*9))
 if(pilot&&state==='wave')label=''
 if(speech.textContent!==label)speech.textContent=label
 speech.hidden=!label
 speech.classList.toggle('typing',coding)
 if(label){
  const edge=speech.offsetWidth/2+7
  const center=max(edge,min(land.clientWidth-edge,px))
  speech.style.left=center+'px';speech.style.top=(py-10)+'px'
  speech.style.setProperty('--tip',(px-center)+'px')
 }
}
function notifyView(detail){garden.dispatchEvent(new CustomEvent("garden-update",{detail}))}
function frame(t){
 request=0
 if(paused||document.hidden||!visible)return
 if(t-previous>=1000/24){
  const dt=min(.1,(t-previous)/1000)
  if(pilot)garden.dispatchEvent(new CustomEvent('drive-step',{detail:dt}))
  advance(dt)
  previous=t;paint()
 }
 schedule()
}
function schedule(){
 if(!paused&&visible&&!document.hidden&&!request)request=requestAnimationFrame(frame)
}
function setPause(value){
 paused=value
 pauseGarden.title=paused?'Play animation':'Pause animation'
 pauseGarden.setAttribute('aria-label',pauseGarden.title)
 notifyView('pause');pauseGarden.innerHTML=paused?icon('<path fill="currentColor" d="M6 4v16l13-8Z"/>'):icon('<path stroke-width="3" d="M8 5v14M16 5v14"/>')
 schedule()
}
function buildFromChat(type){

 const preferred=type==='rocket'?1:type==='tree'?0:type==='lab'?2:1
 const slot=built[preferred]===type?(built.indexOf(null)>=0?built.indexOf(null):(preferred+1)%3):preferred
 if(pilot){
  // Keep the player's heading and choose a safe plot close to their line of sight.
  const scores=plots.map((p,i)=>{
   const dx=(p-.5)*22-pilot.x
   const bearing=Math.atan2(dx,pilot.z)
   const alignment=Math.cos(bearing-(pilot.yaw||0))
   const blocked=abs(dx)<2.6&&abs(pilot.z)<2.7
   return blocked?-100:alignment*8+(built[i]?0:1)-(built[i]===type?1:0)
  })
  if(state==='done'&&target[1]==='rocket')built[target[0]]=null
  target=[scores.indexOf(max(...scores)),type]
  direction=pilot.dir;position=pilot.x/22+.5;commanded=true
  enter('code')
  if(paused)setPause(false)
  paint();notifyView('manual-code');return
 }
 if(paused){
  built[slot]=type;target=[slot,type];greeting='Ta-da!';enter('wave')
 }else startJob([slot,type],true)
 paint();notifyView('job')
}
function sayHello(){
 greeting='Hello!';enter('wave');paint();notifyView('job')
}
pauseGarden.onclick=()=>setPause(!paused)
setPause(paused)
motionQuery.onchange=e=>setPause(e.matches)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(land)
document.addEventListener('visibilitychange',schedule)
