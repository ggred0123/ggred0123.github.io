import {readFileSync,writeFileSync} from 'node:fs'
const src=readFileSync(new URL('../garden/content.js',import.meta.url),'utf8')
const {profile:p,education,experience,news,publications,awards,skills}=JSON.parse(src.slice(src.indexOf('{'),src.lastIndexOf('}')+1))
const names=['DPP','FastOPD','DriftOPD','Adjoint Guidance Flow','CRePE','Mind the Band','GALILEO','Action Upcycling','DMD','Resfusion','CRAG-MM','Kubernetes']
const profile={name:p.name,role:p.role,advisor:p.advisor,lab:p.lab,research:p.heroText,education,experience,awards,skills,news}
const papers=publications.map(({title,authors,equalContribution,venue,summary,year},i)=>({name:names[i],title,authors,equalContribution,venue,year,summary}))
writeFileSync(new URL('./context.json',import.meta.url),JSON.stringify({profile,papers}))
