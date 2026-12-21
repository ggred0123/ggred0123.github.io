const {profile:p,news,publications:papers,projects,experience,education,awards,skills}=content
const mode=document.body.className, A=mode==='folio', B=mode==='field', C=mode==='sky'
const $=s=>document.querySelector(s)
const icon=(d,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const arrow=icon('<path d="M5 19 19 5M5 5H19V19"/>',15)
const down=icon('<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>')
const mail=icon('<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/>')
const git=icon('<path d="M9 22v-4c-4 1-4-2-6-3m12 7v-4a4 4 0 0 0-1-3c3-.4 6-1.5 6-6a5 5 0 0 0-1.5-3.5C19 4 19 3 18.5 2L15 3.5a14 14 0 0 0-6 0L5.5 2Q5 4 5.5 5.5A5 5 0 0 0 4 9c0 4.5 3 5.6 6 6a4 4 0 0 0-1 3"/>',20)
const star=`<svg viewBox="-22 -22 44 44" aria-hidden="true" class="star">${Array.from({length:12},(_,i)=>`<ellipse cy="-11" rx="3.05" ry="10" transform="rotate(${30*i})" fill="currentColor"/>`).join('')}</svg>`
const logo=A?star:B?icon('<path d="M12 1 22 6.5V17L12 23 2 17V6.5ZM2 6.5 12 12l10-5.5M12 12v11M7 4l10 5.5V20M17 4 7 9.5V20"/>',32):`<svg viewBox="0 0 32 26" width="38" aria-hidden="true"><path fill="#193352" d="M14 1h4v6h10v4h3v11h-4v3H5v-3H1V11h3V7h10z"/><path fill="#fffef3" d="M6 9h20v3h2v8h-3v2H7v-2H4v-8h2z"/><path fill="#193352" d="M8 12h16v7H8z"/><path fill="#8affeb" d="M11 13h2v4h-2zm8 0h2v4h-2z"/><path fill="#ff7542" d="M13 0h6v5h-6z"/></svg>`
const ext=(href,label,cls='')=>`<a class="${cls}" href="${href}" target="_blank" rel="noopener noreferrer">${label}</a>`
const cv=(label='CV')=>B&&label==='Download CV'?'<a class="cv" download href="assets'+p.cv+'">'+label+' '+down+'</a>':ext('assets'+p.cv,label+' '+arrow,'cv')
const social=`<a href="mailto:${p.email}">${mail} ${A?p.email:'Email'}</a>${ext(p.github,git+' GitHub')}`
const sections={news:A?'Recent news':B?'Updates':'Latest news',research:A?'Publications':'Research',projects:'Projects',timeline:A?'Background':'Experience'}
const order=B?['research','news','projects','timeline']:C?['news','research','timeline']:['news','research','timeline','projects']
const header=`<header class="wrap"><a href="#home" class="logo">${logo}${A?'<em>YK</em>':B?'Youngmin Kim':'Youngmin'}</a>
<nav id="menu">${order.map(k=>`<a href="#${k}">${k==='news'?'News':sections[k]}</a>`).join('')}<a href="#contact">Contact</a></nav>
${C?'<a class="static-link" href="classic.html"><svg width="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 1.5h9l5 5v12H3zM12 2v5h5M6 10h8m-8 4h6"/></svg>Static view</a>':''}${cv(A?'Curriculum vitae':B?'Download CV':'My CV')}<button id="toggle" aria-controls="menu" aria-expanded="false" aria-label="Toggle menu">${icon('<path d="M2 7h20M2 16h20"/>',24)}</button></header>`
const role=`M.S. Student at <strong>KAIST AI</strong> · ${ext(p.labUrl,'BISPL')}`
const hero=A?`<div class="intro"><div class="kicker">3D Vision &amp; Robotics</div>
<h1>Youngmin <em>Kim</em></h1><p class="role">${role}</p>
<p class="about">I work on world models for robotics, combining 3D vision and generative modeling. My advisor is Prof. Jong Chul Ye.</p>
<div class="actions">${social}</div></div>
<div class="etch"><svg id="orbits" viewBox="0 0 540 500" aria-hidden="true"></svg><div class="portrait"><img src="assets/face.jpg" alt="Youngmin Kim"></div><span>Seoul, Korea &nbsp; · &nbsp; KAIST AI</span></div>`:
B?`<div class="intro"><div class="kicker"><i></i> KAIST AI &nbsp;/&nbsp; BISPL</div><h1>Youngmin<br>Kim<span>.</span></h1>
<p class="about">I build <strong>world models for robotics</strong> through 3D vision and generative modeling.</p>
<div class="actions"><a class="primary" href="#research">Explore research ↓</a>${social}</div></div>
<div class="scene"><canvas id="cloud" tabindex="0" aria-label="3D point portrait of Youngmin Kim. Drag or use arrow keys to rotate. Press Home to recenter."></canvas>
<div class="controls"><span id="sceneName" aria-live="polite"></span><button id="motion" aria-label="Pause rotation"></button><button id="palette" title="Show photo colors" aria-label="Show photo colors">${icon('<circle cx="12" cy="12" r="8"/><path fill="currentColor" d="M12 4a8 8 0 0 1 0 16Z"/>')}</button><button id="resetView" aria-label="Return to front view" title="Return to front view">${icon('<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>')}</button></div></div>`:
`<canvas id="land" aria-hidden="true"></canvas><div class="intro"><div class="kicker">Hello, I’m</div><h1>Youngmin Kim</h1>
<p class="about">I’m an M.S. student at ${ext(p.labUrl,'KAIST AI · BISPL')}.<br>I study how models perceive, generate, and interact with the world, spanning 3D vision, generative modeling, and intelligent agents.</p><div class="actions"><a class="primary" href="#research">My research ↓</a>${social}</div></div><button id="sun" aria-label="Switch to sunset" title="Switch to sunset">☀</button>`
const head=(id,title=sections[id],extra='')=>`<div class="head"><h2>${C?'<b aria-hidden="true">'+({news:'✦',research:'✿',projects:'◆',timeline:'✧'})[id]+'</b>':''}${title}</h2>${extra}</div>`
const updates=`${head('news')}<div class="items">${news.map((n,i)=>`<div class="item" ${i>=4?'hidden':''}><time>${n.date}</time><p>${i===0?'Four papers accepted to <strong>ICLR 2027</strong> — DPP, FastOPD, DriftOPD, and Adjoint Guidance Flow.':n.body}</p></div>`).join('')}<button class="more" aria-expanded="false">Show all news (+5)</button></div>`
const figure=x=>x.figure?`<div class="figure"><img src="assets${x.figure.src}" alt="Figure from ${x.title}"></div>`:''
const links=x=>(x.links||[]).map(l=>ext(l.href,l.label+' '+arrow)).join('')
const authors=x=>x.authors.map(n=>(n===p.name?'<strong>'+n+'</strong>':n)+(x.equalContribution?.includes(n)?'*':'')).join(', ')
const byline=x=>`<p class="byline">${x.authors.map((n,i)=>`<span>${n===p.name?'<strong>'+n+'</strong>':n}${x.equalContribution?.includes(n)?'<sup>*</sup>':''}${i<x.authors.length-1?',':''}</span>`).join(' ')}</p>`
const paperStatus=x=>/^arxiv\b/i.test(x.venueShort)?'preprint':'accepted'
const venueLabel=(x,label)=>C?`<span class="venue ${paperStatus(x)}">${label}</span>`:label
const paperGrid=featured=>`<div class="papers">${papers.map((x,i)=>!!x.featured!==featured?'':`<article class="paper" data-status="${paperStatus(x)}">
${figure(x)}<div class="copy"><div class="meta">${venueLabel(x,x.venueShort)} &nbsp; / &nbsp; ${x.area}</div><h3><button data-paper="${i}">${x.title}</button></h3>
${C?byline(x):''}${!B?`<p>${x.summary}</p>`:''}<div class="links">${links(x)}<button data-paper="${i}">Details +</button></div></div></article>`).join('')}</div>`
const allLabel=`All ${papers.length} papers ↓`
const research=`${head('research',B?'Selected research':'Selected papers',`<button data-all aria-controls="more-papers" aria-expanded="false">${allLabel}</button>`)}${C?'<p class="author-key">* Equal contribution</p>':''}
${paperGrid(true)}
<div id="more-papers" hidden><div class="head"><h3>More papers</h3><button data-collapse>Selected only ↑</button></div>${paperGrid(false)}</div>`
const timeline=`${head('timeline',A?'Background':'Education & experience')}<div class="bio">${A?'':'<img src="assets/face.jpg" alt="Youngmin Kim">'}<div><h3>${p.role}</h3><p>${ext(p.labUrl,p.lab)} · Prof. ${p.advisor}</p><p>${p.heroText} ${p.bio[0]}</p></div></div>
<div class="columns">${[education,experience].map((group,i)=>`<div><h3>${i?'Experience':'Education'}</h3>${group.map(x=>`<article><time>${x.period}</time><h4>${x.title}</h4><p>${x.org} · ${x.location}</p><p>${x.note||x.bullets.join(' ')}</p></article>`).join('')}</div>`).join('')}</div>
<details><summary>Honors & technical skills</summary><div class="columns"><div>${awards.map(a=>`<article><time>${a.date}</time><h4>${a.title}</h4><p>${a.org}</p></article>`).join('')}</div><div>${skills.map(s=>`<article><h4>${s.label}</h4><p>${s.items}</p></article>`).join('')}</div></div></details>`
const work=`${head('projects')}<div class="work">${projects.map((x,i)=>`<details class="project" ${i===0?'open':''}><summary><span class="meta">${x.area}</span>${x.title}</summary><div><p>${x.period} · ${x.org}</p><p>${x.body}</p>${x.link?ext(x.link.href,x.link.label+' '+arrow):''}</div></details>`).join('')}</div>`
const blocks={news:updates,research,projects:work,timeline}
document.body.insertAdjacentHTML('afterbegin',`<div class="cover">${header}<div class="hero wrap">${hero}</div></div><main class="wrap">${order.map(id=>`<section id="${id}">${blocks[id]}</section>`).join('')}</main>
<footer id="contact"><div class="wrap"><h2>Get in touch</h2><a href="mailto:${p.email}">${p.email} ${arrow}</a><div class="actions">${ext(p.github,git+' GitHub')}${cv('View CV')}<a href="#home">Back to top ↑</a></div></div></footer>
<dialog aria-label="Paper details"><button id="close" aria-label="Close">×</button><div id="detail"></div></dialog>`)
const toggle=$('#toggle')
function menu(on){toggle.setAttribute('aria-expanded',on);$('#menu').classList.toggle('open',on)}
toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
document.onclick=e=>{if(!toggle.contains(e.target))menu(false)}
document.onkeydown=e=>{if(e.key==='Escape')menu(false)}
$('.more').onclick=function(){
 const all=this.getAttribute('aria-expanded')!=='true'
 this.setAttribute('aria-expanded',all)
 document.querySelectorAll('.item').forEach((el,i)=>el.hidden=!all&&i>=4)
 this.textContent=all?'Show less ↑':'Show all news (+5)'
 if(!all)$('#news').scrollIntoView()
}
$('[data-all]').onclick=function(){
 const all=this.getAttribute('aria-expanded')!=='true'
 this.setAttribute('aria-expanded',all)
 $('#more-papers').hidden=!all
 this.textContent=all?'Selected only ↑':allLabel
 if(all)$('#more-papers').scrollIntoView()
}
$('[data-collapse]').onclick=()=>{
 const toggle=$('[data-all]')
 toggle.click()
 toggle.focus({preventScroll:true})
 $('#research').scrollIntoView()
}
document.querySelectorAll('[data-paper]').forEach(btn=>btn.onclick=()=>{
 const x=papers[+btn.dataset.paper]
 $('#detail').innerHTML=`<div class="meta">${venueLabel(x,x.venue)} · ${x.area}</div><h3>${x.title}</h3><p>${authors(x)}${x.equalContribution?'<br>* Equal contribution':''}</p>${figure(x)}<p>${x.summary}</p><p>${x.tags.join(' · ')}</p><div class="links">${links(x)}</div>`
 $('dialog').showModal()
 $('dialog').scrollTop=0
})
$('#close').onclick=()=>$('dialog').close()
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
