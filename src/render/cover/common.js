// Moved verbatim from legacy/ps1-cover-builder.html. Only imports and exports were added.
import { S, IMG, P, B } from './state.js';
import { hash, cover, containC } from '../images.js';

export function markRot(c,img,cx,yb,maxLen,maxTh,rot){const s=Math.min(maxLen/img.width,maxTh/img.height),L=img.width*s,T=img.height*s;c.save();if(rot<0){c.translate(cx,yb)}else{c.translate(cx,yb-L)}c.rotate(rot);c.drawImage(img,0,-T/2,L,T);c.restore();return L}
export function placeholder(c,x,y,w,h){
  const hu=hash(S.title)%360;const g=c.createLinearGradient(x,y,x+w,y+h);
  g.addColorStop(0,`hsl(${hu} 55% 32%)`);g.addColorStop(1,`hsl(${(hu+50)%360} 60% 12%)`);
  c.fillStyle=g;c.fillRect(x,y,w,h);
  let s=hash(S.title+'x')%2147483646+1;const rnd=()=>(s=s*16807%2147483647)/2147483647;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(let i=0;i<9;i++){c.fillStyle=`hsla(${(hu+rnd()*80)%360} 70% ${40+rnd()*30}% / .22)`;c.beginPath();c.arc(x+rnd()*w,y+rnd()*h,8+rnd()*w*.35,0,7);c.fill()}
  c.restore();
}
export function art(c,x,y,w,h){IMG.art?cover(c,IMG.art,x,y,w,h,+S.zoom,+S.ax,+S.ay):placeholder(c,x,y,w,h)}
export function dashed(c,x,y,w,h,label,dk){c.save();c.strokeStyle=dk?'rgba(74,44,32,.6)':'rgba(255,255,255,.35)';c.lineWidth=.3;c.setLineDash([1.2,1]);c.strokeRect(x,y,w,h);c.fillStyle=dk?'rgba(74,44,32,.8)':'rgba(255,255,255,.5)';c.font=`500 2.4px ${B}`;c.textAlign='center';c.textBaseline='middle';c.fillText(label,x+w/2,y+h/2);c.restore()}
export function logoBox(c,x,y,w,h,prev){const p=w*.08,wm=!!IMG.mark&&(P.logoMark!==false||!IMG.logo);
  if(IMG.logo)containC(c,IMG.logo,x+p,y+p,w-2*p,(h-2*p)*(wm?.68:1));
  if(wm)containC(c,IMG.mark,x+p,y+h*.74,w-2*p,h*.18);
  if(!IMG.logo&&!IMG.mark&&prev)dashed(c,x+.6,y+.6,w-1.2,h-1.2,'logo')}
