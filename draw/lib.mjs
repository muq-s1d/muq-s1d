export const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export const mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]
const H=(x,y,s)=>{let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul(s|0,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
export const hash=H
export function noise(x,y,s=0){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);return mix(mix(H(i,j,s),H(i+1,j,s),u),mix(H(i,j+1,s),H(i+1,j+1,s),u),v)*2-1}
export function fbm(x,y,o=4,s=0){let a=1,t=0,n=0;for(let i=0;i<o;i++){t+=a*noise(x,y,s+i*17);n+=a;a*=.5;x=x*2.03+11.3;y=y*2.03+7.7}return t/n}
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// paints W x H pixels, each one averaged from AA x AA samples
export function paint(W,H,AA,fn){const raw=Buffer.alloc(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let r=0,g=0,b=0;for(let j=0;j<AA;j++)for(let i=0;i<AA;i++){const c=fn(x+(i+.5)/AA,y+(j+.5)/AA);r+=c[0];g+=c[1];b+=c[2]}const o=(y*W+x)*3,n=AA*AA;raw[o]=clamp(r/n,0,255);raw[o+1]=clamp(g/n,0,255);raw[o+2]=clamp(b/n,0,255)}return raw}
