// the top of the page: one sheet of marbled paper. rings like hills on a map,
// then waves like sound, then the fine comb of old endpapers. towards the
// foot the inks thin out and the ruled lines of the page come up through them
import {hex,noise,fbm,rng,clamp,mix,mix3,ss} from './lib.mjs';import {sheet} from './marbling.mjs'
const W=1760,H=520,R=rng(11),paper=hex('#ece0c6'),black=hex('#1c1a22')
const ink='#17233f,#8e2a24,#d9a441,#ece0c6,#2f5d6b,#ece0c6,#17233f,#c8553d,#ece0c6,#5b7f78'.split(',').map(hex).map((c,i,a)=>[3,5,8].includes(i)?a[3]:c),pick=()=>ink[Math.floor(R()*ink.length)],m=sheet()
for(let i=0;i<420;i++){const x=R()*(W+500)-250,y=R()*(H+900)-450;m.drop(x,y,16+R()*(x>650?42:24),pick())}
for(let i=0;i<260;i++)m.drop(R()*W,R()*(H+300)-150,3+R()*9,pick())
const hills=[[230,300,17],[520,150,12],[90,90,8],[600,430,9]]
for(let k=0;k<18;k++)for(const [x,y,n] of hills)if(k<n){const c=ink[[0,3,2,3,1,3,4,3][k%8]];m.drop(x+(R()-.5)*16,y+(R()-.5)*16,(k%2?20:27)+R()*7,c)}
for(let i=0,x=720;x<1240;x+=17,i++){const e=Math.sin(Math.PI*(x-700)/560)*(.45+.55*Math.abs(Math.sin(i*.9)*Math.cos(i*.37)));m.pull(x,(i%2?1:-1)*(150*e+8),9)}
for(let y=-20;y<H+20;y+=34)m.sweep(y,(Math.round(y/34)%2?1:-1)*120,14,1180,1330)
for(let x=1262;x<W+30;x+=15)m.pull(x,95,6)
for(let x=1300;x<W+60;x+=92)m.pull(x,-150,26)
// lower down there is less and less ink: most drops there are clear water
const left=x=>1-ss(930,1230,x),foot=x=>668-82*left(x)+fbm(x/130,1.5,3,15)*34
m.settle((x,y,r,c)=>{const e=foot(x),keep=1-ss(e-200,e+20,y+r*.4-(r<15?40:0));return R()<keep?c:ink[3]})
// on a phone the sheet is cut shorter, so there the inks have to be gone sooner
export const topColour=(x,y,phone=false)=>{
  const e=phone?Math.min(foot(x),566+fbm(x/90,2.5,3,16)*22):foot(x);let c=paper,wet=0
  if(y<e){const q=m.ink(x+fbm(x/90,y/90,3,3)*7+noise(x/9,y/9,8)*.7,y+fbm(x/90+40,y/90,3,5)*7+noise(x/9,y/9,9)*.7)
    // and what is left is thinner, like ink let down with water
    if(q&&q!==ink[3]){wet=1-ss(e-190,e+6,y+fbm(x/34,y/34,3,17)*46);wet*=1-ss(e-75,e-4,y);const g=1+fbm(x/20,y/20,4,71)*(.16+.3*(1-wet));c=mix3(paper,q.map(v=>v*g),wet*.97)}}
  // the ruled lines begin faint and loose among the inks, then settle
  const loose=1-ss(330,630,y),yy=y+noise(x/26,y/26,52)*.8+noise(x/170,y/120,37)*15*loose,f=yy/34+.2,d=Math.abs(f-Math.round(f))*34
  const p=clamp(.75+.5*noise(x/60,y/60,81)+.25*noise(x/7,y/7,82),.4,1.4)
  const a=clamp(1.1*p-d+.5)*.8*ss(250,640,y+fbm(x/140,y/140,2,19)*90)**1.3*(1-ss(.05,.5,wet))
  c=mix3(c,black,a)
  const n=1+fbm(x/2.6,y/2.6,2,101)*.045+fbm(x/70,y/70,3,102)*.05
  return c.map(v=>v*n)}
