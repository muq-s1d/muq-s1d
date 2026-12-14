// one strip of the page: ruled lines, a picture on one side, words on the other
import {hex,noise,fbm,rng,clamp,mix,mix3,ss} from './lib.mjs'
import {maker} from './hand.mjs';import {sheet} from './marbling.mjs'
export const W=1760,H=340
export function strip({name,words,picture,seed=picture||name},index,top=680){
const P=34,RH=H
const C=Object.fromEntries(Object.entries({teal:'#1f5a66',sea:'#2f7a78',moss:'#7d9a62',gold:'#d9ad4e',amber:'#d9873c',red:'#bd4a30',wine:'#7d2f2a',ink:'#1c1a22',paper:'#ece0c6',blue:'#3d5f8c'}).map(([k,v])=>[k,hex(v)]))
const h=maker(W,H),{pen,write,width,dab,print,printed}=h
// ---- layers that the lines obey
const disp=new Float32Array(W*H),hide=new Float32Array(W*H),dense=new Float32Array(W*H),col=new Float32Array(W*H*3),al=new Float32Array(W*H)
const each=(b,f)=>{for(let y=Math.max(0,b[1]|0);y<Math.min(H,b[3]);y++)for(let x=Math.max(0,b[0]|0);x<Math.min(W,b[2]);x++)f(x,y,y*W+x)}
const tone=(i,c,a)=>{const o=al[i];const n=a+o*(1-a);if(n<=0)return;for(let k=0;k<3;k++)col[i*3+k]=(c[k]*a+col[i*3+k]*o*(1-a))/n;al[i]=n}
// watercolour: soft uneven edge, darker rim where the water dried
const wash=(sdf,b,c,a=.9,{bleed=5,off=[0,0]}={})=>each(b.map((v,i)=>v+(i<2?-16:16)),(x,y,i)=>{const d=sdf(x-off[0],y-off[1])+fbm(x/17,y/17,3,41)*bleed;if(d>2)return;const pig=1+fbm(x/20,y/20,4,71)*.2;const rim=1-.17*Math.exp(-((d+3)**2)/7);const q=(typeof c==='function'?c(x,y):c).map(v=>clamp(v*pig*rim,0,255));tone(i,q,a*clamp((1.5-d)/3)*(1+.1*fbm(x/50,y/50,2,43)))})
const box=(cx,cy,w,hh,r,an=0)=>(x,y)=>{const c=Math.cos(an),s=Math.sin(an),X=x-cx,Y=y-cy,u=Math.abs(X*c+Y*s)-w+r,v=Math.abs(-X*s+Y*c)-hh+r;return Math.hypot(Math.max(u,0),Math.max(v,0))+Math.min(Math.max(u,v),0)-r}
const cap=(ax,ay,bx,by,r0,r1=r0)=>(x,y)=>{const dx=bx-ax,dy=by-ay,t=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy));return Math.hypot(x-ax-dx*t,y-ay-dy*t)-mix(r0,r1,t)}
const smin=(a,b,k)=>{const q=clamp(.5+.5*(b-a)/k);return mix(b,a,q)-k*q*(1-q)}
const poly=p=>(x,y)=>{let d=1e9,s=1;for(let i=0,j=p.length-1;i<p.length;j=i++){const ex=p[j][0]-p[i][0],ey=p[j][1]-p[i][1],wx=x-p[i][0],wy=y-p[i][1],t=clamp((wx*ex+wy*ey)/(ex*ex+ey*ey));d=Math.min(d,(wx-ex*t)**2+(wy-ey*t)**2);const a=y>=p[i][1],b=y<p[j][1],c=ex*wy>ey*wx;if((a&&b&&c)||(!a&&!b&&!c))s=-s}return s*Math.sqrt(d)}
const bb=(p,m=4)=>[Math.min(...p.map(q=>q[0]))-m,Math.min(...p.map(q=>q[1]))-m,Math.max(...p.map(q=>q[0]))+m,Math.max(...p.map(q=>q[1]))+m]
const J=rng(21),jit=a=>(J()-.5)*a
const line=(a,b,k=1.3)=>{const n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/45)),p=[];for(let i=0;i<=n;i++)p.push([mix(a[0],b[0],i/n)+jit(1.6),mix(a[1],b[1],i/n)+jit(1.6)]);pen(p,k,true)}
const shape=(p,k=1.3)=>p.forEach((q,i)=>line(q,p[(i+1)%p.length],k))
const ring=(cx,cy,rx,ry,k=1.3,an=0)=>{const p=[];for(let i=0;i<=26;i++){const t=i/24*Math.PI*2;p.push([cx+Math.cos(t)*rx*Math.cos(an)-Math.sin(t)*ry*Math.sin(an)+jit(1),cy+Math.cos(t)*rx*Math.sin(an)+Math.sin(t)*ry*Math.cos(an)+jit(1)])}pen(p,k,true)}
const blank=(sdf,b,s=3)=>each(b,(x,y,i)=>{hide[i]=Math.max(hide[i],clamp((-sdf(x,y))/s+.5))})
// the edge of a shape, traced by walking round it from the middle
// ---- words
const gaps=[]
const bumps=[];let art='right',live=null
const pictures={

book(){art='right';const k=0,cx=1330,cy=k*RH+196
 const curve=(u)=>-46*Math.sin(Math.PI*Math.pow(clamp(u),.62))+6*u, L=250
 const side=s=>{const a=[],b=[];for(let i=0;i<=16;i++){const u=i/16;a.push([cx+s*u*L*(1-.0*u),cy+78+curve(u)]);b.push([cx+s*u*(L-26),cy-92+curve(u)*.9])}return[...a,...b.reverse()]}
 for(const s of[-1,1]){const p=side(s);wash(poly(p.map(([x,y])=>[x,y+13])),bb(p,16),C.wine,.92);wash(poly(p),bb(p),s<0?hex('#e9c98a'):hex('#f0dcae'),.96,{bleed:2});blank(poly(p),bb(p),2)
  pen(p.slice(0,17),1.5,true);pen(p.slice(17),1.3,true);line(p[16],p[17],1.3);pen(p.slice(0,17).map(([x,y])=>[x,y+13]),1.5,true)
  for(let r=0;r<7;r++){const q=[];for(let i=2;i<=14;i++){const u=i/16,v=(r+1)/8;if(s>0&&i>3&&i<13&&r>0&&r<6)continue;q.push([cx+s*u*mix(L-26,L,v),mix(cy-92+curve(u)*.9,cy+78+curve(u),v)+jit(1)])}
   if(s<0)pen(q.slice(r===0?0:0,r===6?8:99),.95,true);else if(q.length>6)pen(q,.95,true)}}
 line([cx,cy-92],[cx,cy+90],1.5)
 const bx=cx+128,by=cy-46,an=-.5,c=Math.cos(an),s=Math.sin(an),T=(u,v)=>[bx+u*c-v*s,by+u*s+v*c]
 const E=(u,v,ru,rv)=>(x,y)=>{const X=x-bx,Y=y-by,a=X*c+Y*s-u,b=-X*s+Y*c-v;return (Math.hypot(a/ru,b/rv)-1)*Math.min(ru,rv)}
 const B=[bx-95,by-80,bx+105,by+85]
 for(const g of[-1,1])for(const [u,o,e,f] of[[34,30,62,44],[8,36,10,62],[-22,34,-52,58]]){pen([T(u,g*20),T((u+o)/2+(u>20?14:u<0?-14:0),g*38),T(e,g*f),T(e+(u>20?14:u<0?-16:-10),g*(f+9))],1.9,true)}
 wash(E(-12,0,52,30),B,C.wine,.97,{bleed:2});wash(E(38,0,22,24),B,hex('#4d2020'),.97,{bleed:2});wash(E(62,0,11,13),B,C.ink,.97,{bleed:1});wash(E(-22,-11,26,7),B,C.red,.7,{bleed:3})
 const el=(u,v,ru,rv)=>{const p=[];for(let i=0;i<=26;i++){const t=i/24*6.283;p.push(T(u+Math.cos(t)*ru,v+Math.sin(t)*rv))}pen(p,1.5,true)};el(-12,0,52,30);el(38,0,22,24);pen([T(22,0),T(-20,1),T(-62,0)],1.2,true);for(const q of[-38,-18,2])pen([T(q,-27),T(q-5,0),T(q,27)],.8,true)
 pen([T(70,-6),T(92,-22),T(104,-44)],1.2,true);pen([T(70,6),T(96,12),T(118,4)],1.2,true)
},

sound(){art='left';const k=0,y0=k*RH;const x0=110,x1=800
 const env=x=>ss(230,420,x)*(1-ss(700,830,x))
 each([x0-60,y0,x1+60,y0+RH],(x,y,i)=>{const v=(y-y0)/RH,w=Math.exp(-((v-.5)**2)/.045);disp[i]+=env(x)*w*(30*Math.sin(x/17+v*2.4)*Math.sin(x/83+1.1)+17*Math.sin(x/7.4+v*3)*Math.sin(x/51));dense[i]=Math.max(dense[i],env(x)*ss(.02,.3,w))})
 const pal=[C.teal,C.sea,C.moss,C.gold,C.amber,C.red,C.wine]
 wash((x,y)=>{const v=(y-y0-170);return Math.abs(v)-(40+72*env(x)*(.65+.35*Math.sin(x/83+1.1))+fbm(x/40,y/40,2,44)*14)+(1-ss(250,330,x))*90+ss(760,840,x)*90},[250,y0+20,850,y0+320],(x)=>{const t=clamp((x-270)/530)*(pal.length-1),i=Math.min(5,Math.floor(t));return mix3(pal[i],pal[i+1],ss(.15,.85,t-i))},.86,{bleed:12})
 const rows=['she read until the','light was gone and','the room began to','sing under the page','as if it knew her'];rows.forEach((r,i)=>{const y=y0+(3+i)*P-7,e=write(r,104+noise(i*2.1,7,3)*8,y,8.8,1);gaps.push([92,e+6,y-18,y+8])})
},

houses(){art='right';const k=0,y0=k*RH,g=y0+8*P-7
 const house=(x,w,hh,c,roof,win)=>{const p=[[x,g],[x,g-hh],[x+w,g-hh],[x+w,g]],t=[[x-9,g-hh],[x+w*.5,g-hh-w*.62],[x+w+9,g-hh]];wash(poly(p),bb(p),c,.93,{off:[3,2]});wash(poly(t),bb(t),roof,.95,{off:[3,2]});blank(poly(p),bb(p),2);blank(poly(t),bb(t),2);shape(p,1.4);shape(t,1.5)
  for(const [u,v,s] of win){const a=x+w*u,b=g-hh*v;const q=[[a,b],[a+s,b],[a+s,b+s*1.25],[a,b+s*1.25]];wash(poly(q),bb(q),C.gold,.95,{bleed:1});shape(q,1);line([a+s/2,b],[a+s/2,b+s*1.25],.8)}
  const d=[[x+w*.42,g],[x+w*.42,g-36],[x+w*.42+21,g-36],[x+w*.42+21,g]];wash(poly(d),bb(d),C.ink,.75,{bleed:1});shape(d,1)}
 const town=(x,w,hh,c,roof,kind,cols,lit)=>{const l=jit(7),r=jit(7),A=[x,g],B=[x+l,g-hh+jit(5)],D=[x+w+r,g-hh+jit(5)],Z=[x+w,g],p=[A,B,D,Z],m=(B[0]+D[0])/2+jit(5),u=Math.min(B[1],D[1])
  const t=kind===0?[[B[0]-4,B[1]],[m,u-w*.85],[D[0]+4,D[1]]]:kind===1?[[B[0]-3,B[1]],[B[0]+1,u-20],[B[0]+w*.2,u-22],[B[0]+w*.22,u-42],[B[0]+w*.4,u-44],[B[0]+w*.42,u-60],[B[0]+w*.6,u-59],[B[0]+w*.62,u-42],[B[0]+w*.8,u-41],[B[0]+w*.82,u-21],[D[0]-1,u-19],[D[0]+3,D[1]]]:[[B[0]-5,B[1]],[B[0]+w*.18,u-34],[D[0]-w*.18,u-36],[D[0]+5,D[1]]]
  wash(poly(p),bb(p),c,.95,{bleed:3});wash(poly(t),bb(t),roof,.96,{bleed:3});blank(poly(p),bb(p),2);blank(poly(t),bb(t),2);shape(p,1.2);shape(t,1.3)
  if(kind!==1){const cx=m+w*.2,cy=u-(kind?30:w*.5);const q=[[cx,cy+10],[cx,cy-20],[cx+10,cy-21],[cx+10,cy+14]];wash(poly(q),bb(q),roof,.95,{bleed:1});shape(q,1.1)}
  const ww=w/(cols*1.9),rows=Math.floor((hh-34)/34);for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const y=g-hh+16+j*34,f=(g-y)/hh,X=x+l*f+(i+.5)*w/cols-ww/2+jit(1.5),q=[[X,y],[X+ww,y+jit(2)],[X+ww,y+20],[X,y+20+jit(2)]],on=lit.includes(j*cols+i);wash(poly(q),bb(q),on?C.gold:mix3(roof,C.ink,.55),.97,{bleed:1});shape(q,.8)}
  const dx=x+w*.5-8+jit(w*.3),d=[[dx,g],[dx,g-25],[dx+16,g-26],[dx+16,g]];wash(poly(d),bb(d),mix3(roof,C.ink,.6),.95,{bleed:1});shape(d,.9)
  for(let i=0;i<5;i++){const y=g-8-i*7;line([x+w-12+jit(4),y],[x+w-2,y-5],.55)}}
 const M=(a,b,t)=>mix3(a,b,t)
 town(905,66,128,M(C.gold,C.paper,.15),C.wine,0,2,[0,3]);town(973,58,168,C.teal,C.ink,2,2,[2,5]);town(1033,74,142,C.wine,C.teal,1,3,[1,5]);town(1109,60,196,M(C.amber,C.paper,.1),C.teal,0,2,[1,4,7]);town(1171,80,160,C.moss,C.wine,1,3,[0,4,8]);town(1253,56,182,C.red,C.ink,2,2,[3,6]);town(1311,70,134,M(C.sea,C.ink,.15),C.wine,0,2,[0,3]);town(1383,62,156,M(C.gold,C.paper,.1),C.teal,2,2,[1,4])
 const cube=(cx,cy,s,a,c,f)=>{const R=(u,v,w)=>{const X=u*Math.cos(a)-v*Math.sin(a),Y=u*Math.sin(a)+v*Math.cos(a);return[cx+X*s,cy+Y*s*.42-w*s*.95]},top=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>R(u,v,1)),lf=[R(-1,1,1),R(1,1,1),R(1,1,-1),R(-1,1,-1)],rt=[R(1,1,1),R(1,-1,1),R(1,-1,-1),R(1,1,-1)]
  const sh=[R(-1,1,-1),R(1,1,-1),R(1,-1,-1),[cx+s*2.5,cy+s*.35],[cx+s*1.5,cy+s*1.15]];wash(poly(sh),bb(sh),C.ink,.22,{bleed:5})
  for(const [q,k] of[[top,0],[lf,.16],[rt,.36]]){wash(poly(q),bb(q),mix3(c,C.ink,k),.97,{bleed:1});blank(poly(q),bb(q),2);shape(q,1.3)}
  const pip=(F,u,v)=>{const z=F(u*.5,v*.5);ring(z[0],z[1],s*.1,s*.075,1.5);dab(z[0],z[1],s*.085)};for(const [u,v] of f[0])pip((u,v)=>R(u,v,1),u,v);for(const [u,v] of f[1])pip((u,v)=>R(u,1,v),u,v);for(const [u,v] of f[2])pip((u,v)=>R(1,u,v),u,v)}
 cube(1535,g-34,38,.62,hex('#efe0b8'),[[[-1,-1],[1,1],[0,0],[1,-1],[-1,1]],[[0,0]],[[-1,-1],[1,1],[0,0]]]);cube(1650,g-14,34,.95,C.red,[[[-1,-1],[1,1]],[[-1,-1],[1,1],[-1,1],[1,-1]],[[-1,-1],[0,0],[1,1]]])
},

map(){art='left';const k=0,y0=k*RH;bumps.push([285,y0+180,105,72,6.2],[355,y0+120,70,46,2.4],[500,y0+115,74,50,3.4],[520,y0+245,90,52,-3],[165,y0+92,64,40,-1.8],[215,y0+235,46,34,1.5],[430,y0+190,38,30,-1.1])
 const rel=(x,y)=>bumps.reduce((s,[a,b,c,d,e])=>s+e*Math.exp(-(((x-a)/c)**2)-(((y-b)/d)**2)),0)
 wash((x,y)=>(Math.hypot((x-360)/300,(y-y0-172)/152)-1)*130+fbm(x/60,y/60,3,46)*40,[40,y0+4,690,y0+336],(x,y)=>{const t=clamp((Math.floor((rel(x,y)+fbm(x/90,y/90,2,47)*1.2)*1.0)+4)/12.5)*6,q=[C.teal,C.sea,C.moss,C.gold,C.amber,C.red,C.wine],i=Math.min(5,Math.floor(t));return mix3(q[i],q[i+1],t-i)},.92,{bleed:10})
 each([0,y0,760,y0+RH],(x,y,i)=>{dense[i]=Math.max(dense[i],clamp((1.12-Math.hypot((x-345)/330,(y-y0-172)/166))*4))})
 const sq=(cx,cy,s,a)=>[[-s,-s],[s,-s],[s,s],[-s,s]].map(([u,v])=>[cx+u*Math.cos(a)-v*Math.sin(a),cy+u*Math.sin(a)+v*Math.cos(a)])
 const a=sq(352,y0+150,40,.14),b=sq(735,y0+118,58,.14);shape(a,2.3)
 wash(poly(b),bb(b),(x,y)=>{const u=352+(x-735)*.69,v=y0+150+(y-y0-118)*.69,t=clamp((Math.floor(rel(u,v))+4)/12.5)*6,q=[C.teal,C.sea,C.moss,C.gold,C.amber,C.red,C.wine],i=Math.min(5,Math.floor(t));return mix3(q[i],q[i+1],t-i)},.97,{bleed:1});blank(poly(b),bb(b),2);shape(b,2)
 for(let L=-1;L<9;L++){const B=bb(b);for(let y=B[1];y<B[3];y+=.5)for(let x=B[0];x<B[2];x+=.5){if(poly(b)(x,y)>-1)continue;const f=(X,Y)=>rel(352+(X-735)*.69,y0+150+(Y-y0-118)*.69),v=f(x,y)-L-.5;if(Math.abs(v)<.35){const gx=f(x+1,y)-f(x,y),gy=f(x,y+1)-f(x,y);if(Math.abs(v)/(Math.hypot(gx,gy)+1e-4)<.6)dab(x,y,.8)}}}
 for(const [p,q] of[[a[1],b[0]],[a[2],b[3]]])for(let i=0;i<13;i++)if(i%2===0)line([mix(p[0],q[0],(i+.2)/13),mix(p[1],q[1],(i+.2)/13)],[mix(p[0],q[0],(i+1)/13),mix(p[1],q[1],(i+1)/13)],1.3)
},

keys(){art='right';const k=0,y0=k*RH;const rows=['wertyuiop','asdfghjkl','cvbnm'],heat={t:.55,h:.9,e:.35,o:.2,u:.75,g:1,r:.45,i:.3,n:.15,a:.25,c:.6,m:.3,p:.85,y:.65,b:.5},q=[C.sea,C.moss,C.gold,C.amber,C.red]
 rows.forEach((r,j)=>[...r].forEach((c,i)=>{const s=33,cx=935+j*28+(j===2?76*2:0)+i*78+jit(3),cy=y0+74+j*80+jit(3)+(c==='g'?7:0),an=jit(.05),b=box(cx,cy,s,s,11,an),B=[cx-46,cy-46,cx+46,cy+46],t=clamp((heat[c]??.08)+jit(.06),0,.999)*4,z=Math.floor(t)
  wash((x,y)=>b(x,y-(c==='g'?2:8)),B,C.ink,.5,{bleed:2});wash(b,B,mix3(mix3(q[z],q[z+1],t-z),C.paper,.12),.97,{bleed:2});blank((x,y)=>Math.min(b(x,y),b(x,y-8)),[B[0],B[1],B[2],B[3]+8],2)
  const p=[],e=s-1;for(const [u,v] of[[-.7,-1],[.7,-1],[1,-.7],[1,.7],[.7,1],[-.7,1],[-1,.7],[-1,-.7],[-.7,-1]])p.push([cx+u*e+jit(1.5),cy+v*e+jit(1.5)]);for(let n=0;n<8;n++)line(p[n],p[n+1],1.35)
  print(c,cx-printed(c,20)/2+2,cy+10-('gyp'.includes(c)?5:0)+('tdfhklb'.includes(c)?5:0),20,2.2)}))
},

hand(){art='left';const k=0,y0=k*RH,o=[400,y0+232]
 const F=[[-58,8,-128,-52,21,15],[-40,-38,-66,-150,20,14],[-8,-48,-10,-176,21,14],[24,-42,46,-158,20,13],[52,-22,92,-112,17,11]]
 const hand=(x,y)=>{x-=o[0];y-=o[1];let d=box(0,10,62,62,34)(x,y);for(const f of F)d=smin(d,cap(...f)(x,y),9);return smin(d,cap(0,60,4,130,40,46)(x,y),14)}
 const B=[o[0]-190,y0,o[0]+170,y0+RH]
 each([60,y0,820,y0+RH],(x,y,i)=>{const d=hand(x,y);const e=Math.min(ss(y0,y0+26,y),ss(y0+RH,y0+RH-20,y)*1);disp[i]+=d<0?-30*(1-Math.exp(d/24))*ss(y0,y0+20,y)*(1-ss(y0+RH-40,y0+RH,y)):0;dense[i]=Math.max(dense[i],clamp(-d/4))
  const w=ss(530,570,x)*(1-ss(640,700,x))*Math.exp(-(((y-y0-150)/75)**2));disp[i]+=w*13*Math.sin((x-530)/15);dense[i]=Math.max(dense[i],clamp(w*1.3))})
 wash(hand,B,(x,y)=>mix3(C.amber,C.red,clamp((y-y0-40)/260)),.9,{bleed:7,off:[4,3]})
 // traced edge of the hand
 {const O=(x,y)=>hand(x,y);for(let y=y0+30;y<y0+RH;y+=.5)for(let x=B[0];x<B[2];x+=.5){const d=O(x,y);if(Math.abs(d)<.45)dab(x,y,.95+.5*noise(x/30,y/30,61))}}
 // the window it pushes: where it was, and where it is now
 const W1=(x,y,w,hh,a)=>[[0,0],[w,0],[w,hh],[0,hh]].map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)])
 const g0=W1(668,y0+104,150,108,-.03);g0.forEach((p,i)=>{const q=g0[(i+1)%4],n=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/11);for(let z=0;z<n;z+=2)line([mix(p[0],q[0],z/n),mix(p[1],q[1],z/n)],[mix(p[0],q[0],(z+1)/n),mix(p[1],q[1],(z+1)/n)],.9)})
 const g1=W1(712,y0+72,158,114,.07),R=(u,v)=>[712+u*Math.cos(.07)-v*Math.sin(.07),y0+72+u*Math.sin(.07)+v*Math.cos(.07)],bar=[R(0,0),R(158,0),R(158,24),R(0,24)]
 wash(poly(g1),bb(g1),C.ink,.25,{bleed:4,off:[7,8]});wash(poly(g1),bb(g1),mix3(C.sea,C.paper,.35),.97,{bleed:1});wash(poly(bar),bb(bar),C.teal,.97,{bleed:1});blank(poly(g1),bb(g1),2);shape(g1,1.5);line(R(0,24),R(158,24),1.2);for(const [i,q] of[C.red,C.gold,C.moss].entries()){const z=R(13+i*15,12);wash((x,y)=>Math.hypot(x-z[0],y-z[1])-4.5,[z[0]-5,z[1]-5,z[0]+5,z[1]+5],q,1,{bleed:0});ring(z[0],z[1],4.6,4.6,.8)}
 for(let i=0;i<4;i++)line(R(16,42+i*17),R([128,104,136,72][i],42+i*17),1)
},

// nothing drawn for it yet: a small piece of marbling of its own, grown from the name
marble(){art='right';const R=rng([...seed].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261)),cx=1330,m=sheet(),style=Math.floor(R()*3),none=C.paper
 const inks=['#17233f','#8e2a24','#d9a441','#2f5d6b','#c8553d','#5b7f78'].map(hex),at0=Math.floor(R()*6),pick=i=>i%3===2?none:inks[(at0+i+(R()<.3?1:0))%6]
 // one large eye, a pair, or a scatter of small ones
 const n=1+Math.floor(R()*4),heart=[...Array(n)].map((_,i)=>[cx+((i+.5)/n-.5)*430+(R()-.5)*70,170+(R()-.5)*(n===1?20:110),Math.round((n===1?24:n===2?15:10)*(.65+R()*.6))])
 for(let i=0;i<34;i++){const t=R()*6.28,q=Math.sqrt(R());m.drop(cx+Math.cos(t)*q*270,170+Math.sin(t)*q*88,9+R()*17,pick(i))}
 for(let k=0;k<30;k++)for(const [i,[x,y,c]] of heart.entries())if(k<c)m.drop(x+(R()-.5)*9,y+(R()-.5)*9,(k%2?12:18)+R()*6,k%2?none:inks[(at0+k/2+i)%6])
 if(style===1)for(let i=0,x=cx-260;x<cx+270;x+=17,i++)m.pull(x,(i%2?1:-1)*(18+62*Math.abs(Math.sin(i*.7+R()*.4))*Math.cos((x-cx)/330)),9)
 if(style===2){for(let y=10;y<340;y+=34)m.sweep(y,(Math.round(y/34)%2?1:-1)*70,14);for(let x=cx-390;x<cx+400;x+=15)m.pull(x,52,6);for(let x=cx-350;x<cx+400;x+=92)m.pull(x,-64,24)}
 // pressed together near the edges of the strip, so nothing is ever cut off
 live=(x,y)=>{if(x<cx-440)return null;y+=(style===2?44:0);{const v=(y-170-(style===2?44:0))/165;y+=v**5*190}
  const q=m.ink(x+fbm(x/90,y/90,3,3)*7+noise(x/9,y/9,8)*.7,y+fbm(x/90+40,y/90,3,5)*7+noise(x/9,y/9,9)*.7);if(!q||q===none)return null;const g=1+fbm(x/20,y/20,4,71)*.16;return q.map(v=>v*g)}},
// or a small country
land(){art='right';const R=rng([...seed].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261)),z=R()*900,turn=R()*2-1,cx=1330
 for(let i=0;i<7;i++)bumps.push([cx+(R()-.5)*380,170+(R()-.5)*150,48+R()*66,34+R()*34,(i%3===2?-1:1)*(1.8+R()*3.4)])
 const q=[C.teal,C.sea,C.moss,C.gold,C.amber,C.red,C.wine]
 wash((x,y)=>(Math.hypot((x-cx)/285,(y-170)/140)-1)*130+fbm(x/60+z,y/60,3,46)*45,[cx-380,4,W-4,H-4],(x,y)=>{const t=clamp((Math.floor(rise(x,y)+fbm(x/90,y/90,2,47)*1.2)+3.5+turn)/10)*5.99,i=Math.floor(t);return mix3(q[i],q[i+1],t-i)},.92,{bleed:10})
 each([cx-380,0,W,H],(x,y,i)=>{dense[i]=Math.max(dense[i],al[i]>.5?1:0)})}
}
const rise=(x,y)=>{let v=0;for(const [a,b,c,d,e] of bumps)v+=e*Math.exp(-(((x-a)/c)**2)-(((y-b)/d)**2));return v*ss(0,34,y)*(1-ss(H-34,H,y))}
;(pictures[picture]||pictures.marble)()
// words go on the other side from the picture
{const x=art==='right'?140:980,t=print(name.toLowerCase(),x,4*P-7,34,3.4);gaps.push([x-14,t+12,52,166])
 const rows=[''];for(const w of words.toLowerCase().split(' '))(rows.at(-1)+' '+w).length>31?rows.push(w):rows[rows.length-1]=(rows.at(-1)+' '+w).trim()
 rows.slice(0,4).forEach((r,i)=>{const y=(6+i)*P-7,e=print(r,x+noise(index*3+i*1.7,2,5)*4,y,15.2,1.65);gaps.push([x-14,e+10,y-26,y+8])})}
// pictures take turns, right then left; swapping the halves moves one across
const flip=(index%2?'left':'right')!==art,sw=x=>flip?(x+W/2)%W:x
const at=(a,x,y)=>{x=clamp(x-.5,0,W-1.001);y=clamp(y-.5,0,H-1.001);const i=x|0,j=y|0,u=x-i,v=y-j,o=j*W+i;return (a[o]*(1-u)+a[o+1]*u)*(1-v)+(a[Math.min(o+W,W*H-1)]*(1-u)+a[Math.min(o+W+1,W*H-1)]*u)*v}
const F=(x,y)=>{const u=sw(clamp(x,0,W-.01));return (y+at(disp,u,y))/P+.2+rise(u,y)}
return {art:flip?(art==='right'?'left':'right'):art,colour(x,y){
  const yy=y+top+index*H,X=x+noise(x/26,yy/26,51)*.8,Y=y+(noise(x/26,yy/26,52)*.8+noise(x/190,yy/240,33)*3)*Math.sin(Math.PI*clamp(y/H))**.5
  const f=F(X,Y),e=.7,g=Math.hypot(F(X+e,Y)-f,F(X,Y+e)-f)/e+1e-5,u=sw(x)
  let c=C.paper;const A=at(al,u,y);if(A>.004){const j=clamp(y|0,0,H-1)*W+clamp(u|0,0,W-1);c=mix3(c,[col[j*3],col[j*3+1],col[j*3+2]],A)}
  const p=.75+.5*noise(x/60,yy/60,81)+.25*noise(x/7,yy/7,82),ink=(d,w)=>clamp(w*clamp(p,.4,1.4)-d+.5)
  let a=ink(Math.abs(f-Math.round(f))/g,1.1)*.8
  const dn=clamp(at(dense,u,y));if(dn>0)a=Math.max(a,ink(Math.abs(f+.5-Math.round(f+.5))/g,1.0)*dn*.85)
  const wet=live&&live(u,y);if(wet){c=mix3(c,wet,.97);a=0}
  a*=1-at(hide,u,y);for(const [x0,x1,y0,y1] of gaps)if(y>y0&&y<y1)a*=1-ss(x0-8,x0+4,u)*(1-ss(x1-2,x1+14,u))
  a=Math.max(a,h.m[Math.min(H*3-1,Math.floor(y*3))*W*3+Math.min(W*3-1,Math.floor(u*3))]/255*.95)
  c=mix3(c,C.ink,a);const n=1+fbm(x/2.6,yy/2.6,2,101)*.045+fbm(x/70,yy/70,3,102)*.05
  return c.map(v=>v*n)}}
}
