// marbled paper, worked out backwards: to find the ink at a point, undo each
// drop and each pull of the comb until the point lands inside a drop
import {ss} from './lib.mjs'
export function sheet(){
  const ops=[]
  return {
    drop:(x,y,r,c)=>ops.push([0,x,y,r*r,c]),
    pull:(x,a,l)=>ops.push([1,x,a,l]),                 // a stylus drawn up or down at x
    sweep:(y,a,l,x0=-1e9,x1=-1e9+1)=>ops.push([2,y,a,l,x0,x1]), // and sideways at y, fading in between x0 and x1
    // where each drop has ended up after everything that came after it
    settle(f){for(let j=0;j<ops.length;j++)if(ops[j][0]===0){let [,x,y]=ops[j];for(let i=j+1;i<ops.length;i++){const o=ops[i];if(o[0]===0){const dx=x-o[1],dy=y-o[2],k=Math.sqrt(1+o[3]/(dx*dx+dy*dy+1e-6));x=o[1]+dx*k;y=o[2]+dy*k}else if(o[0]===1)y+=o[2]*o[3]/(Math.abs(x-o[1])+o[3]);else{const w=ss(o[4],o[5],x);if(w>0)x+=w*o[2]*o[3]/(Math.abs(y-o[1])+o[3])}}ops[j][4]=f(x,y,Math.sqrt(ops[j][3]),ops[j][4])}},
    ink(x,y){for(let i=ops.length-1;i>=0;i--){const o=ops[i]
      if(o[0]===0){const dx=x-o[1],dy=y-o[2],d=dx*dx+dy*dy;if(d<o[3])return o[4];const k=Math.sqrt(1-o[3]/d);x=o[1]+dx*k;y=o[2]+dy*k}
      else if(o[0]===1)y-=o[2]*o[3]/(Math.abs(x-o[1])+o[3])
      else{const w=ss(o[4],o[5],x);if(w>0)x-=w*o[2]*o[3]/(Math.abs(y-o[1])+o[3])}}
      return null}}
}
