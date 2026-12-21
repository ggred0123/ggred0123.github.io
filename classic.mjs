import { readFileSync } from 'node:fs'

const data = readFileSync('garden/content.js','utf8')
const {profile:p, news, publications, education, experience, awards, skills} =
  JSON.parse(data.slice(data.indexOf('{'), data.lastIndexOf('}') + 1))
const esc = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link = (href, label) => `<a href="${esc(href)}">${esc(label)}</a>`
const updates = items => items.map(n=>`<div class="entry"><time>${esc(n.date)}</time><span>${esc(n.body)}</span></div>`).join('\n')
function paper(x){
  const preprint = /^arxiv/i.test(x.venueShort)
  const authors = x.authors.map(name=>{
    const credit = name===p.name ? `<strong>${esc(name)}</strong>` : esc(name)
    return credit + (x.equalContribution?.includes(name)?'<sup>*</sup>':'')
  }).join(', ')
  return `<article>
    ${x.figure?`<img loading="lazy" src="assets${esc(x.figure.src)}" alt="Figure from ${esc(x.title)}">`:''}
    <div><h3>${x.links?.length?link(x.links[0].href,x.title):esc(x.title)}</h3>
    <div>${authors}</div>
    <em class="${preprint?'preprint':'accepted'}">${esc(x.venue)}</em>
    ${(x.links||[]).map(l=>link(l.href,'['+l.label+']')).join(' ')}
    <details><summary>Summary</summary><p>${esc(x.summary)}</p></details></div>
  </article>`
}
const entries = items => items.map(x=>`<div class="entry"><time>${esc(x.period||x.date)}</time>
  <div><strong>${esc(x.title)}</strong><br>${esc(x.org)}
  ${x.note?`<br>${esc(x.note)}`:''}${x.bullets?`<br>${esc(x.bullets.join(' '))}`:''}</div></div>`).join('\n')
export function classic(){
return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Youngmin Kim</title>
<meta name="description" content="${esc(p.name+' · '+p.role+'. '+p.heroText)}">
<link rel="canonical" href="https://ggred0123.github.io/">
<link rel="stylesheet" href="classic.css?v=2">
<script>
  const view = new URLSearchParams(location.search).get('view')
  if (view === 'interactive' || view === '3d') {
    location.replace('interactive.html' + location.search + location.hash)
  }
</script>
<link rel="stylesheet" href="view-switch.css">
<script src="view-switch.js"></script>
</head><body id="home">
<nav aria-label="Main"><a href="#news">News</a><a href="#research">Publications</a><a href="#timeline">Education &amp; Experience</a><a href="#honors">Honors</a><a class="switch" href="interactive.html"><svg aria-hidden="true" viewBox="0 0 24 20" width="20"><path fill="currentColor" d="M11 0h2v4h7v4h3v8h-3v3H4v-3H1V8h3V4h7z"/><path fill="#183651" d="M6 7h12v9H6z"/><path fill="#92ffdb" d="M9 9h2v4H9zm4 0h2v4h-2z"/></svg>Interactive view</a></nav>
<main>
<header>
<img src="assets${p.photo}" alt="Youngmin Kim" width="180" height="240">
<h1>${p.name}</h1>
<div class="role">${p.role}</div>
<div class="links">${link('mailto:'+p.email,p.email)} <span>/</span> ${link('assets'+p.cv,'CV')} <span>/</span> ${link(p.github,'GitHub')}</div>
<p>I’m a master’s student at the ${esc(p.affiliation)}, advised by Prof. ${p.advisor} at ${link(p.labUrl,'BISPL')}. I’m also a research intern at NAVER AI Lab.</p>
<p>${esc(p.heroText)}</p>
</header>
<section id="news"><h2>News</h2>${updates(news.slice(0,4))}
<details><summary>Earlier news</summary>${updates(news.slice(4))}</details></section>
<section id="research"><h2>Selected publications</h2>
<small>* Equal contribution</small>
${publications.filter(x=>x.featured).map(paper).join('\n')}
<details class="more"><summary><span>All ${publications.length} papers</span><span>Selected only</span></summary>
${publications.filter(x=>!x.featured).map(paper).join('\n')}</details></section>
<section id="timeline"><h2>Education</h2>${entries(education)}</section>
<section><h2>Research experience</h2>${entries(experience)}</section>
<section id="honors"><h2>Honors &amp; awards</h2>${entries(awards)}
<details><summary>Technical skills</summary>${skills.map(x=>`<div><strong>${esc(x.label)}</strong> · ${esc(x.items)}</div>`).join('')}</details></section>
</main>
<footer id="contact">${link('mailto:'+p.email,p.email)}<a href="#home">Back to top ↑</a></footer>
</body></html>`
}
