// The two renderers share the robot's position, clock, jobs and garden plots.
(()=>{
const cube=icon('<path d="M12 2 22 7.5V17L12 22 2 17V7.5ZM2 7.5 12 13l10-5.5M12 13v9"/>')
$('.gardenControls').insertAdjacentHTML('beforeend','<button type="button" id="viewMode" aria-pressed="false" aria-controls="povStage" title="See through Bit’s eyes">'+cube+'3D</button>')
garden.insertAdjacentHTML('beforeend',`
<div id="povStage" hidden>
 <canvas id="povCanvas" tabindex="0" aria-label="Bit’s first-person view. Drag or use the arrow keys to look around. Home recenters the camera. Escape returns to 2D."></canvas>
 <div id="viewInfo">BIT / POV</div>
 <div id="bitLine" hidden></div>
 <button id="centerView" title="Follow Bit’s gaze (Home)">${icon('<circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/><circle cx="12" cy="12" r="1"/>')} Recenter</button>
 <div id="dragTip">Drag to look around · Arrow keys</div>
</div><div id="viewError" role="status" hidden></div>`)
const button=$('#viewMode'),stage=$('#povStage'),canvas=$('#povCanvas'),line=$('#bitLine'),tip=$('#dragTip')
let renderer,active=false,aim=null,drag=null,frameId=0,tipTimer,dirty=true,lastFrame=0,canSee=true
const drive=document.createElement('button')
drive.id='driveMode'
drive.type='button'
$('.gardenControls').append(drive)
garden.insertAdjacentHTML('beforeend',`
<div id="stick" hidden aria-label="Move Bit" role="group"><span></span></div>
<div id="moveHint" hidden></div>`)
const stick=$('#stick'),hint=$('#moveHint'),held=new Set()
let axisX=0,axisY=0,stickId=null
function release(){
 held.clear();axisX=axisY=0;stickId=null;stick.firstElementChild.style.transform=''
}
garden.insertAdjacentHTML('beforeend',`
 <div id="codeTools" hidden>
  <div id="codeList" hidden></div>
  <button id="codeToggle" aria-controls="codeList" aria-expanded="false" title="Code menu (C)">&lt;/&gt; Code</button>
 </div>`)
const codeToggle=$('#codeToggle'),codeList=$('#codeList')
function showCode(open){
 codeList.hidden=!open
 codeToggle.setAttribute('aria-expanded',open)
}
codeToggle.onclick=()=>showCode(codeList.hidden)
for(const [i,[kind,label]] of [['tree','Cherry tree'],['lab','Lab'],['mill','Windmill'],['rocket','Rocket']].entries()){
 const b=document.createElement('button')
 b.textContent=(i+1)+'  '+label
 b.title='world.'+actions[kind]
 b.onclick=()=>{
  if(!pilot)return
  pilot.yaw=active?(aim||renderer.gaze()).yaw:0
  buildFromChat(kind);showCode(false)
 }
 codeList.append(b)
}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('#codeTools,#stick'))showCode(false)
})
function controls(){
 const manual=!!pilot
 drive.textContent=manual?'Auto':'Manual'
 drive.setAttribute('aria-pressed',manual)
 drive.title=manual?'Resume automatic tasks':'Control Bit manually'
 stick.hidden=hint.hidden=$('#codeTools').hidden=!manual
 if(!manual)showCode(false)
 document.body.classList.toggle('driving',manual)
 $('#viewInfo').textContent=manual?'BIT / MANUAL':'BIT / POV'
 hint.textContent=paused?'Paused · ▶ Resume':active?
  (matchMedia('(pointer:coarse)').matches?'Move with the stick · Drag to look around':'WASD to move · Drag to look around'):'Move with ← → or the stick'
 if(manual)tip.hidden=true
}
drive.onclick=()=>{
 release()
 if(pilot){
  if(state==='idle'){position=pilot.x/22+.5;enter('wave');greeting='Hello!'}
  pilot=null;recenter()
 }else{
  pilot={x:(position-.5)*22,z:7.15,dir:direction,stride:0,walking:false}
  if(active)aim=renderer.gaze()
  if(paused)setPause(false)
 }
 paint();controls();invalidate();schedule()
 if(active)canvas.focus({preventScroll:true})
}
function move(dt){
 pilot.yaw=active?(aim||renderer.gaze()).yaw:0
 const horizontal=axisX+Number(held.has('KeyD'))-Number(held.has('KeyA'))
 const forward=active?axisY+Number(held.has('KeyW'))-Number(held.has('KeyS')):0
 const length=Math.hypot(horizontal,forward)
 pilot.walking=length>.08
 if(!pilot.walking)return
 const yaw=active?(aim||renderer.gaze()).yaw:0
 const speed=dt*(active?4.3:5.8)/max(1,length)
 const dx=(cos(yaw)*horizontal+sin(yaw)*forward)*speed
 const dz=(sin(yaw)*horizontal-cos(yaw)*forward)*speed
 const allowed=(x,z)=>abs(x)<9.85&&z>=-4.2&&z<=9.4&&!plots.some((plot,i)=>{
  const type=(state==='build'||state==='code')&&target[0]===i?target[1]:built[i]
  const width={lab:2.4,tree:.88,mill:1.8,rocket:1.7}[type]
  return width&&abs(x-(plot-.5)*22)<width&&abs(z)<(type==='mill'?2.52:width)
 })
 if(!active)pilot.z=7.15
 if(allowed(pilot.x+dx,pilot.z))pilot.x+=dx
 if(allowed(pilot.x,pilot.z+dz))pilot.z+=dz
 if(abs(dx)>.001)pilot.dir=Math.sign(dx)
 pilot.stride+=dt*13
}
garden.addEventListener('drive-step',e=>move(e.detail))
function keyFor(e){
 return !active&&e.key==='ArrowLeft'?'KeyA':!active&&e.key==='ArrowRight'?'KeyD':e.code
}
document.addEventListener('keydown',e=>{
 if(!pilot||paused||!canSee||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,textarea')||!$('#chatPanel').hidden||$('dialog').open)return
 const key=keyFor(e)
 if(!e.repeat&&key==='KeyC'){e.preventDefault();codeToggle.click();return}
 if(!e.repeat&&/^Digit[1-4]$/.test(key)){e.preventDefault();codeList.children[Number(key.slice(-1))-1].click();return}
 if(!['KeyW','KeyA','KeyS','KeyD'].includes(key))return
 e.preventDefault();held.add(key)
})
document.addEventListener('keyup',e=>held.delete(keyFor(e)))
window.addEventListener('blur',release)
document.addEventListener('visibilitychange',release)
document.addEventListener('focusin',e=>{if(e.target.closest('#chatPanel,dialog'))release()})
function stickMove(e){
 if(stickId!==e.pointerId)return
 const r=stick.getBoundingClientRect(),range=r.width*.32
 let x=e.clientX-r.left-r.width/2,y=active?e.clientY-r.top-r.height/2:0
 const scale=max(range,Math.hypot(x,y))
 axisX=x/scale;axisY=-y/scale
 stick.firstElementChild.style.transform='translate('+axisX*range+'px,'+(-axisY*range)+'px)'
}
stick.onpointerdown=e=>{
 if(paused||stickId!==null)return
 stickId=e.pointerId;stick.setPointerCapture(stickId);stickMove(e)
}
stick.onpointermove=stickMove
stick.onlostpointercapture=release
stick.onpointercancel=release
controls()

function library(){
 if(window.GardenThree)return Promise.resolve(window.GardenThree)
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script')
  el.onload=()=>resolve(window.GardenThree)
  el.onerror=reject;el.src='assets/garden-three.js';document.head.append(el)
 })
}
function invalidate(){
 dirty=true
 if(active&&canSee&&!document.hidden&&!frameId)frameId=requestAnimationFrame(display)
}
function display(t){
 frameId=0
 if(!active||!canSee||document.hidden)return
 if(dirty||t-lastFrame>=33){
  renderer.render(aim,Math.min(.1,(t-lastFrame)/1000))
  line.hidden=speech.hidden
  if(line.textContent!==speech.textContent)line.textContent=speech.textContent
  lastFrame=t;dirty=false
 }
 if(!paused||renderer.moving)frameId=requestAnimationFrame(display)
}
function recenter(){
 aim=null;drag=null;tip.hidden=true
 renderer?.center();invalidate()
}
async function switchView(show){
 if(button.disabled||show===active)return
 const error=$('#viewError')
 error.hidden=true
 if(show&&!renderer){
  button.disabled=true;button.textContent='…'
  try{renderer=makeRenderer(await library())}
  catch(e){
   console.error(e)
   error.textContent='3D needs WebGL 2. Please enable hardware acceleration or try another browser.'
   error.hidden=false
   return
  }finally{button.disabled=false;button.innerHTML=cube+'3D'}
 }
 release();active=show;controls()
 stage.hidden=!show
 document.body.classList.toggle('pov',show)
 button.setAttribute('aria-pressed',show)
 button.innerHTML=show?'← 2D':cube+'3D'
 button.title=show?'Back to Sky Garden (Esc)':'See through Bit’s eyes'
 if(show){
  recenter()
  tip.textContent=matchMedia('(pointer:coarse)').matches?'Swipe to look around':'Drag to look around · Arrow keys'
  if(pilot)aim=renderer.gaze()
  tip.hidden=!!pilot;clearTimeout(tipTimer);tipTimer=setTimeout(()=>tip.hidden=true,4800)
  canvas.focus({preventScroll:true})
  garden.scrollIntoView({block:'start',behavior:'instant'})
 }else{
  button.focus({preventScroll:true});paint()
  garden.scrollIntoView({block:'start',behavior:'instant'})
 }
}
button.onclick=()=>switchView(!active)
if(new URLSearchParams(location.search).get('view')==='3d')switchView(true)
$('#centerView').onclick=()=>{recenter();canvas.focus({preventScroll:true})}
canvas.onpointerdown=e=>{
 if(e.pointerType==='mouse'&&!e.isPrimary)return
 canvas.setPointerCapture(e.pointerId)
 tip.hidden=true
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,...renderer.gaze()}
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const factor=2.15/Math.max(350,canvas.clientHeight)
 aim={yaw:drag.yaw+(e.clientX-drag.x)*factor,pitch:clampPitch(drag.pitch+(e.clientY-drag.y)*factor)}
 invalidate()
}
canvas.onlostpointercapture=()=>drag=null
const clampPitch=v=>Math.min(1.26,Math.max(-1.24,v))
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||!active||!$('#chatPanel').hidden||$('dialog').open||e.target.matches('input,textarea'))return
 if(e.key==='Escape')return switchView(false)
 if(e.key==='Home'){e.preventDefault();recenter();return}
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
 e.preventDefault();tip.hidden=true
 aim=aim||renderer.gaze()
 if(e.key==='ArrowLeft')aim.yaw-=.095
 if(e.key==='ArrowRight')aim.yaw+=.095
 if(e.key==='ArrowUp')aim.pitch=clampPitch(aim.pitch+.07)
 if(e.key==='ArrowDown')aim.pitch=clampPitch(aim.pitch-.07)
 invalidate()
})
new ResizeObserver(invalidate).observe(stage)
new IntersectionObserver(([e])=>{canSee=e.isIntersecting;if(!canSee)release();invalidate()}).observe(garden)
document.addEventListener('visibilitychange',invalidate)
garden.addEventListener('garden-update',e=>{if(e.detail==='pause'){release();controls()}
 if(e.detail==='job')recenter();else invalidate()})
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();switchView(false)})
canvas.addEventListener('webglcontextrestored',invalidate)

function makeRenderer(T){
 const gl=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap
 gl.localClippingEnabled=true
 const world=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.035,185)
 cam.rotation.order='YXZ'
 world.add(cam)
 const light=new T.DirectionalLight(0xfff2ce,2.28)
 light.position.set(-14,23,11);light.castShadow=true
 Object.assign(light.shadow.camera,{left:-20,right:20,top:19,bottom:-19,near:.1,far:65})
 light.shadow.camera.updateProjectionMatrix()
 light.shadow.mapSize.set(1536,1536)
 light.shadow.bias=-.00032;light.shadow.normalBias=.021
 const ambient=new T.HemisphereLight(0xe2f6ff,0xffe0b5,1.85)
 world.add(ambient,light)
 const fog=new T.FogExp2(0xc3eaff,.016)
 world.fog=fog
 const sky=new T.Mesh(new T.SphereGeometry(150,32,20),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{evening:{value:0}},
  vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;uniform float evening;
  void main(){
   vec3 dir=normalize(v);
   float a=smoothstep(-.09,.8,dir.y);
   vec3 day=mix(vec3(.86,.966,1.),vec3(.10,.55,1.),pow(a,.44));
   vec3 eve=mix(vec3(1.,.64,.28),vec3(.19,.15,.62),pow(a,.54));
   vec3 col=mix(day,eve,evening);
   float s=distance(dir,normalize(vec3(-.52,.35-evening*.18,-1.)));
   col+=vec3(1.,.79,.4)*(.25*exp(-s*7.)+1.-smoothstep(.063,.065,s));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
  }`
 }))
 world.add(sky)
 let seed=57
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const choose=items=>items[Math.floor(rand()*items.length)]
 const boxShape=new T.BoxGeometry(),dummy=new T.Object3D(),tint=new T.Color()
 const solid=new T.MeshLambertMaterial(),unlit=new T.MeshBasicMaterial()
 function group(parent=world,x=0,y=0,z=0){
  const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node
 }
 // Batch the voxel scenery by material so the draw cost stays low on mobile.
 let parts=[]
 function box(x,y,z,w,h,d,c,rz=0,ry=0,rx=0){parts.push([x,y,z,w,h,d,c,rz,ry,rx])}
 function flush(parent=world,material=solid,shadow=true){
  if(!parts.length)return
  const mesh=new T.InstancedMesh(boxShape,material,parts.length)
  parts.forEach(([x,y,z,w,h,d,c,rz,ry,rx],i)=>{
   dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz)
   dummy.updateMatrix()
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,tint.set(c))
  })
  mesh.castShadow=shadow;mesh.receiveShadow=true;parent.add(mesh)
  parts=[];return mesh
 }
 const grass=['#97cf49','#89c944','#a2d553','#74b645','#a6d85a'],leaves=['#348f5b','#268761','#267951','#61af50','#6ab850']
 const span=22
 const plotX=i=>(plots[i]-.5)*span
 // Seoul skyline, terraced mountain silhouettes, lake and drifting clouds.
 box(0,-1.8,0,180,.5,180,'#48bcdb')
 for(let n=0;n<650;n++){
  const a=rand()*PI*2,r=23+rand()*19
  box(r*sin(a),-1.533,r*cos(a),.45+rand()*3,.015,.13,choose(['#98eeea','#68d2f3','#e2fff0']))
 }
 for(let i=0;i<145;i++){
  const a=PI*2*i/145,r=45+rand()*11
  const h=2+rand()*7
  const x=sin(a)*r,z=cos(a)*r
  box(x,h/2-2,z,2.4,h,2.5,choose(['#9bbacb','#81accb','#bfd9d9','#74a2bd']))
  for(let j=0;j<h-1;j+=1.05)box(x,j-1,z,2.45,.28,2.55,'#638fb0')
 }
 for(let i=0;i<100;i++){
  const a=i*PI/50,r=64+rand()*20,h=11+sin(7*a)*5+rand()*8
  for(let j=0;j<8;j++)box(r*sin(a),-2+h*j/9,r*cos(a),21-j*2.4,h/7,17-j*1.8,choose(['#438c9a','#549ca8','#4789a1']))
 }
 const tower=group(world,-14,0,-38)
 flush(world,solid,false)
 for(let j=0;j<8;j++)box(0,j-.5,0,20-j*2.2,1.1,14-j*1.4,j<5?'#458987':'#378373')
 box(0,12,0,.72,11,.72,'#fbf0df')
 box(0,17,0,2.9,1.7,2.9,'#344d67')
 box(0,17.45,0,3,.34,3,'#9cdaef')
 box(0,18.15,0,2.25,.62,2.25,white)
 box(0,20,0,.23,4,.23,'#f8f4ec')
 box(0,22.4,0,.25,1.6,.25,orange)
 flush(tower,solid,false)
 const clouds=group()
 for(let i=0;i<28;i++){
  const a=i*2.4,r=33+rand()*39,x=r*cos(a),z=r*sin(a),h=10+rand()*20
  box(x,h,z,16,1,5,'#fffdf4',0,-a)
  for(let j=0;j<6;j++)box(x+rand()*9-4,h+rand()*1.6,z+rand()*4-2,3+rand()*6,rand()*4+1,3,'#fffef9')
 }
 flush(clouds,solid,false)
 // Garden floor, walking trail and planks leading into each construction plot.
 box(0,-.8,3,38,1.53,27,'#72ae47')
 for(let x=-19;x<19;x+=.5)for(let z=-10;z<16;z+=.5){
  const path=Math.abs(z-6.5)<.87+rand()*.32
  box(x+.25,-.07+rand()*.017,z+.25,.501,.14,.501,path?choose(['#f6d590','#eec382','#efca8b','#eac17a']):choose(grass))
 }
 flush(world,solid,false)
 for(let i=0;i<1600;i++){
  const x=rand()*36-18,z=rand()*25-9
  if(abs(z-6.5)<1.15||plots.some((_,j)=>abs(plotX(j)-x)<(z<2?2:.9)&&z>-2.5&&z<6))continue
  const h=.08+.22*rand()
  box(x,h*.5,z,.058,h,.067,choose(leaves),rand()*.6-.3)
  if(i%4===0){
   const c=choose(['#fff8d9','#fffef6','#ffae28','#ff8171','#fe96ab'])
   box(x,h+.04,z,.21,.093,.10,c);box(x,h+.04,z,.098,.10,.21,c);box(x,h+.09,z,.08,.04,.08,gold)
  }
 }
 for(let i=0;i<3;i++)for(let k=0;k<6;k++){
  box(plotX(i)+.13*sin(k*3),.033,2.3+k*.56,1.26,.075,.41,choose(['#f7deaa','#eed6a2','#e7c88e']),0,rand()*.12-.06)
 }
 flush()
 function fir(x,z,s){
  box(x,s*.7,z,.37*s,s*1.45,.37*s,'#754a3d')
  for(let j=0;j<6;j++){
   const w=(2.45-.34*j)*s
   box(x,s*(1.25+.56*j),z,w,s*.77,w,leaves[(j+2)%leaves.length])
  }
 }
 for(let i=0;i<62;i++){
  let x=rand()*36-18,z=rand()*25-10
  if(z>10||abs(x)>13||z<-6&&abs(x)>9)fir(x,z,.52+rand()*.83)
 }
 for(let i=-12;i<=12;i++){
  box(i*1.35,.54,-4.9,.17,1.07,.17,'#ab6b45')
  box(i*1.35,1.09,-4.9,.22,.12,.22,'#ffdfa3')
 }
 for(let y of [.39,.82])box(0,y,-4.9,32.4,.14,.12,'#deab72')
 flush()
 const wood='#83503e',amber='#f7ad39',ivory='#fff2ce',glass='#64cce9',rust='#c74830'
 function cherry(){
  box(0,1.26,0,.57,2.53,.58,wood)
  for(const sign of [-1,1]){
   box(sign*.48,1.66,0,.32,1.46,.33,wood,-sign*.85)
   box(sign*.40,.15,0,.5,.27,.42,'#965139')
  }
  for(let y=0;y<6;y++){
   const r=[2,3,4,4,3,2][y]
   for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
    if(Math.hypot(x,z)>r+rand()*.53||rand()<.08)continue
    const c=y<2?choose(['#db5486','#ed6096','#ff80ac']):choose(['#ff90aa','#ffb7bf','#ffc7c9','#ff88a4','#ff9eb4'])
    box(x*.48,2.11+y*.45+rand()*.16,z*.48,.54,.61,.54,c)
   }
  }
 }
 function lab(){
  box(0,.13,0,4.42,.28,3.63,'#8b776b')
  box(0,1.25,0,4,2.2,3.26,ivory)
  for(const s of [-1,1]){
   for(const t of [-1,1])box(s*1.95,1.26,t*1.63,.15,2.3,.16,wood)
   box(s*1.25,1.36,1.65,1,1.03,.13,ink)
   box(s*1.25,1.36,1.73,.84,.84,.05,glass)
   box(s*1.25,1.36,1.77,.07,.9,.06,white)
   box(s*1.25,1.36,1.77,.9,.07,.06,white)
   box(s*1.25,.83,1.8,1.16,.1,.38,wood)
   box(s*2.01,1.4,0,.08,1.1,1.54,ink)
   box(s*2.06,1.4,0,.04,.91,1.33,glass)
   for(let i=0;i<5;i++)box(s*1.25-.39+.19*i,.99,1.89,.14,.2,.15,i%2?orange:gold)
  }
  box(0,1.13,1.72,1.06,1.95,.16,wood)
  box(0,1.12,1.82,.87,1.78,.06,'#197589')
  box(0,1.5,1.88,.56,.57,.065,glass)
  box(.31,1,1.91,.10,.10,.12,gold)
  box(0,.13,1.96,1.47,.23,.55,'#d5bd93')
  for(let j=0;j<8;j++){
   const w=4.9-j*.57
   box(0,2.34+j*.21,0,w,.22,3.99,j%2?'#ff6637':'#ed5837')
   if(j<7)box(0,2.54+j*.21,0,w-.68,.23,3.4,ivory)
  }
  box(0,2.96,1.85,.79,.8,.36,wood);box(0,2.96,2.05,.61,.61,.07,glass)
  box(0,2.96,2.1,.075,.61,.05,white)
  box(1.26,3.31,-.66,.48,1.82,.51,rust);box(1.26,4.21,-.66,.62,.23,.66,wood)
  box(-1.2,3.7,0,.055,1.72,.055,ink);box(-1.2,4.38,0,.7,.055,.05,ink)
 }
 function mill(){
  for(let i=0;i<9;i++){
   const w=2.68-i*.14
   box(0,.22+i*.4,0,w,.42,w,i%3?ivory:'#f5d595')
  }
  for(let j=0;j<4;j++)box(0,3.7+j*.24,0,2.27-j*.54,.26,2.27-j*.54,orange)
  box(0,.64,1.36,.84,1.27,.12,wood)
  box(0,1.83,1.1,.44,.63,.22,glass)
  box(0,3.2,1.35,.32,.32,1.65,wood)
 }
 function rocket(){
  box(0,.12,0,2.77,.23,2.6,ink)
  box(0,.22,0,2.5,.08,2.32,shade)
 }
 function vehicle(){
  box(0,1.79,0,1.16,2.46,1.16,white)
  box(0,1.02,0,1.19,.26,1.19,orange)
  box(0,.49,0,.81,.26,.81,blue)
  for(let i=0;i<6;i++)box(0,3.1+i*.185,0,1.18-i*.19,.2,1.18-i*.19,orange)
  for(let i=0;i<4;i++)for(let s of [-1,1]){
   box(s*(.64+i*.095),1.27-i*.25,0,.34+i*.09,.29,.22,rust)
   box(0,1.27-i*.25,s*(.64+i*.095),.22,.29,.34+i*.09,rust)
  }
  box(0,2.29,.62,.78,.78,.15,ink)
  box(0,2.29,.72,.6,.59,.09,glass)
  box(-.15,2.41,.78,.16,.18,.05,white)
 }
 function makePlot(){
  const base=group(),models={},plane=new T.Plane(new T.Vector3(0,-1,0),500)
  const material=solid.clone()
  material.clippingPlanes=[plane];material.clipShadows=true
  for(const [name,builder] of Object.entries({tree:cherry,lab,mill,rocket})){
   const root=models[name]=group(base)
   builder();flush(root,material)
  }
  const sails=group(models.mill,0,3.2,2.16)
  for(const sign of [-1,1]){
   box(sign*1.07,0,0,2.14,.105,.135,wood)
   box(0,sign*1.07,0,.105,2.14,.135,wood)
   box(sign*1.37,.27*sign,0,1.46,.42,.1,white)
   box(-sign*.27,sign*1.37,0,.42,1.46,.1,white)
   box(sign*2.02,.27*sign,0,.13,.42,.14,blue)
   box(-sign*.27,sign*2.02,0,.42,.13,.14,blue)
  }
  box(0,0,.11,.54,.54,.31,gold)
  flush(sails,material)
  const ship=group(models.rocket)
  vehicle();flush(ship,material)
  const flame=group(ship,0,.27,0)
  for(let i=0;i<6;i++)box(0,-i*.25,0,.67-.1*i,.33,.67-.1*i,i<2?white:i<4?gold:orange)
  flush(flame,unlit,false)
  const petals=group(models.tree)
  for(let i=0;i<22;i++)box((rand()-.5)*4.6,rand()*1.6+.4,(rand()-.5)*3.9,.1,.05,.08,'#ff9fb3',rand())
  flush(petals,material,false)
  const scanner=group(base)
  for(let i=0;i<4;i++){
   box(0,0,i%2?2.12:-2.12,4.85,.045,.05,aqua)
   box(i%2?2.42:-2.42,0,0,.04,.045,4.29,aqua)
  }
  for(let i=0;i<48;i++)box(rand()*4.8-2.4,rand()*.38,rand()*4.2-2.1,.055,.055,.055,rand()>.6?gold:aqua)
  flush(scanner,unlit,false)
  return i=>{
   base.position.x=plotX(i)
   const busy=state==='build'&&target[0]===i
   const type=busy?target[1]:built[i]
   for(const [key,obj] of Object.entries(models))obj.visible=type===key
   const lift=type==='rocket'&&state==='done'&&target[0]===i?Math.pow(max(0,elapsed-.24),2)*17:0
   plane.constant=busy?({tree:4.85,mill:5.44,lab:4.62,rocket:4.25}[type])*limit(elapsed/1.9):500
   scanner.visible=busy;scanner.position.y=plane.constant
   petals.rotation.y=clock*.29;petals.position.y=sin(clock*1.4)*.34
   sails.rotation.z=-clock*1.05
   ship.position.y=lift;flame.visible=lift>0;flame.scale.y=1+.17*sin(clock*25)
   return lift
  }
 }
 const gardens=plots.map(makePlot)
 // A view-space rig with articulated mechanical fingers and a folding terminal.
 const arms=[-1,1].map(s=>{
  const hand=group(cam)
  box(0,-.025,.18,.18,.15,.275,shade)
  box(0,-.02,.064,.2,.163,.09,ink)
  box(0,-.02,.053,.207,.168,.045,orange)
  box(0,0,-.04,.205,.133,.135,white)
  box(0,.072,-.04,.114,.016,.076,blue)
  box(0,.082,-.04,.072,.01,.025,aqua)
  for(let k=0;k<3;k++){
   box((k-1)*.065,0,-.137,.058,.09,.091,ink)
   box((k-1)*.065,.005,-.182,.055,.084,.088,white)
  }
  box(-s*.11,0,-.09,.076,.078,.12,shade)
  flush(hand,solid,false)
  return hand
 })
 const terminal=group(cam)
 box(0,0,0,.76,.04,.31,ink)
 for(let j=0;j<3;j++)for(let k=0;k<12;k++)box(-.315+k*.057,.023,-.06+j*.063,.051,.018,.05,shade)
 box(0,.189,-.153,.76,.4,.035,ink)
 box(0,.196,-.129,.70,.325,.018,'#092138')
 for(let j=0;j<6;j++){
  box(-.25,.313-.042*j,-.116,.096,.016,.009,j%3?aqua:gold)
  const w=.12+rand()*.29
  box(-.181+w/2,.313-.042*j,-.116,w,.016,.009,j%2?'#61beff':white)
 }
 flush(terminal,unlit,false)
 const beam=new T.Mesh(boxShape,new T.MeshBasicMaterial({color:0x69ffeb,transparent:true,opacity:.8}))
 world.add(beam)
 const from=new T.Vector3(),to=new T.Vector3()
 let yaw=0,pitch=0,reset=true,evening,width,height
 const api={
  moving:false,
  center(){reset=true},
  gaze(){return {yaw,pitch}},
  render(look,dt){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!w||!h)return
   if(w!==width||h!==height){
    width=w;height=h
    gl.setPixelRatio(Math.min(1.6,devicePixelRatio,Math.sqrt(2100000/(w*h))))
    gl.setSize(w,h,false)
    cam.aspect=w/h;cam.fov=Math.max(56,Math.min(84,78-19*(cam.aspect-1)))
    cam.updateProjectionMatrix()
   }
   if(evening!==dusk){
    evening=dusk
    sky.material.uniforms.evening.value=dusk?1:0
    fog.color.set(dusk?0xffbca8:0xc3eaff)
    light.color.set(dusk?0xff9d64:0xfff2ce)
    light.intensity=dusk?2.35:2.28
    ambient.color.set(dusk?0xb2acff:0xe2f6ff)
    ambient.groundColor.set(dusk?0xf99f86:0xffe0b5)
    ambient.intensity=dusk?1.18:1.85
    light.position.set(-14,dusk?9:23,11)
   }
   const running=!pilot&&state==='run',coding=isTyping(),building=state==='build'
   const px=pilot?pilot.x:(position-.5)*span,pz=pilot?pilot.z:7.15
   const stride=pilot?.walking&&!motionQuery.matches?sin(pilot.stride):running?sin(elapsed*15):0
   cam.position.set(px,1.57+stride*.027+(running?.12*max(0,1-((elapsed/walkTime-.5)*5)**2):0),pz)
   sky.position.copy(cam.position);clouds.rotation.y=clock*.005
   let lift=0
   gardens.forEach((draw,i)=>{lift=max(lift,draw(i))})
   let focus=target?plotX(target[0]):1.8
   if(state==='wave'&&!target&&cam.aspect<1.25)focus=plotX(2)
   const goalYaw=Math.atan2(focus-px,pz)
   const goalPitch=Math.atan2(.17+min(lift,16),Math.hypot(focus-px,pz))
   if(pilot&&!look)aim=look={yaw:goalYaw,pitch:goalPitch}
   const turn=Math.atan2(sin(goalYaw-yaw),cos(goalYaw-yaw))
   const ease=reset||paused||motionQuery.matches?1:1-Math.exp(-5.8*dt)
   yaw=look?look.yaw:yaw+turn*ease
   pitch=look?look.pitch:pitch+(goalPitch-pitch)*ease
   reset=false
   cam.rotation.set(pitch,-yaw,0,'YXZ')
   const v=Math.tan(cam.fov*PI/360),extent=v*cam.aspect
   const handScale=min(1,extent/.72)*v/(coding?1.06:.85)
   const terminalSize=min(1,2*extent)*v/.74
   terminal.visible=coding;terminal.scale.setScalar(terminalSize)
   terminal.position.set(0,-v*.74+stride*.014,-.82);terminal.rotation.x=-.12
   arms.forEach((hand,i)=>{
    const side=i===0?-1:1,wave=!pilot&&i===1&&state==='wave'
    hand.scale.setScalar(handScale)
    const x=side*(coding?.17*terminalSize:.47*extent)
    const y=v*(coding?-.62:wave?-.38:building&&i===1?-.44:-.565)
    hand.position.set(x+(wave?.055*sin(clock*11):0),y+(coding?.017*sin(clock*19+i*PI)+stride*.014:stride*.025*side),-.66-(coding?.01:0))
    hand.rotation.set(wave?1.12:coding?-.42:.12,side*.32,wave?.26*cos(clock*11):side*-.14)
   })
   beam.visible=building
   if(building){
    arms[1].getWorldPosition(from)
    to.set(plotX(target[0])+1.2*sin(clock*9),elapsed*2.35,1.38)
    beam.position.lerpVectors(from,to,.5);beam.scale.set(.014,.014,from.distanceTo(to));beam.lookAt(to)
   }
   gl.render(world,cam)
  }
 }
 return api
}
})()
