// reads projects.txt, draws the page, writes README.md
import fs from 'node:fs';import sharp from 'sharp'
import {paint,ss,mix3} from './lib.mjs';import {maker} from './hand.mjs';import {topColour} from './banner.mjs';import {strip,W,H} from './strip.mjs'
const root=new URL('../',import.meta.url),me='muq-s1d',TOP=680
const list=fs.readFileSync(new URL('projects.txt',root),'utf8').replace(/\r/g,'').trim().split(/\n\s*\n/).map(b=>{const [name,words,link,...rest]=b.split('\n').map(s=>s.trim());return{name,words,link,picture:rest.find(r=>r.startsWith('picture:'))?.slice(8).trim(),file:name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}})
const img=new URL('img/',root);fs.mkdirSync(img,{recursive:true});for(const f of fs.readdirSync(img))if(!f.startsWith('top'))fs.rmSync(new URL(f,img))
const raw=(b,w,h)=>sharp(b,{raw:{width:w,height:h,channels:3}}),save=(s,n)=>s.webp({quality:90}).toFile(new URL(`img/${n}.webp`,root).pathname.replace(/^\/(\w:)/,'$1'))
const stack=async(n,w,parts)=>{let y=0;const comp=[];for(const p of parts){const {data,info}=await p.resize(w).png().toBuffer({resolveWithObject:true});comp.push({input:data,top:y,left:0});y+=info.height}await save(sharp(await sharp({create:{width:w,height:y,channels:3,background:'#ece0c6'}}).composite(comp).png().toBuffer()),n)}
// the banner never changes, so it is only drawn when it is missing
if(!fs.existsSync(new URL('top-phone.webp',img))){
const T=maker(W,700),end=T.print('i build things around books, games and maps.',140,19*34-7,23,2.4)
const page=phone=>paint(W,TOP,3,(x,y)=>{let c=topColour(x,y,phone);if(y>600&&y<656){const g=ss(118,132,x)*(1-ss(end+2,end+20,x));c=mix3(c,[236,224,198],g*ss(600,608,y)*(1-ss(646,654,y))*.97)}const m=T.m[Math.floor(y*3)*W*3+Math.floor(x*3)]/255;return m?mix3(c,[28,26,34],m*.95):c})
const top=page(false),small=page(true)
await save(raw(top,W,TOP),'top')
await stack('top-phone',880,[raw(small,W,TOP).extract({left:0,top:0,width:W,height:578}),raw(small,W,TOP).extract({left:112,top:578,width:920,height:102})])}
// one strip for each project; on a phone the picture sits above the words
for(const [i,p] of list.entries()){const s=strip(p,i),b=paint(W,H,3,s.colour),a=s.art==='right'?880:0;await save(raw(b,W,H),p.file)
  await stack(p.file+'-phone',840,[raw(b,W,H).extract({left:a,top:0,width:880,height:H}),raw(b,W,H).extract({left:(a?0:880)+40,top:34,width:840,height:306})])}
// everything else on GitHub, as ordinary text
const repos=await(await fetch(`https://api.github.com/users/${me}/repos?per_page=100&sort=pushed`,{headers:process.env.GITHUB_TOKEN?{authorization:'Bearer '+process.env.GITHUB_TOKEN}:{}})).json()
const open=repos.filter(r=>!r.fork&&r.name!==me),day=d=>new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'})
const other=open.filter(r=>!list.some(p=>p.link.endsWith('/'+r.name)||r.homepage&&r.homepage.replace(/\/$/,'')===p.link.replace(/\/$/,'')))
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;'),pic=(n,alt)=>`<picture><source media="(max-width: 600px)" srcset="img/${n}-phone.webp"><img src="img/${n}.webp" alt="${esc(alt)}" width="100%" align="top"></picture>`
fs.writeFileSync(new URL('README.md',root),`<!-- made by draw/draw.mjs from projects.txt: edit that file, not this one -->
<p>${pic('top','Marbled paper: rings like hills on a map, then waves like sound, then the combed pattern of old endpapers, running out into ruled lines. I build things around books, games and maps.')}${list.map(p=>`<a href="${esc(p.link)}">${pic(p.file,p.name+': '+p.words)}</a>`).join('')}</p>

**Lately:** ${open.slice(0,3).map(r=>`[${r.name}](${r.html_url}) (${day(r.pushed_at)})`).join(', ')}

**Also here:** ${other.map(r=>`[${r.name}](${r.html_url})`).join(', ')}
`)
