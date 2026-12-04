// Moved verbatim from legacy/ps1-manual-maker.html. Only imports and exports were added.
import { INK, SMF, ACC, MG, items } from './state.js';
import { header, flow } from './pages.js';
import { wrap } from '../text.js';
import { rr, dot } from '../images.js';

// controller diagram (generic, original drawing)
export function pad(c,cx,cy,w){const h=w*.46,A={},S=[];c.save();c.lineWidth=.3;c.strokeStyle='#4a4a4a';
  for(const[nm,sx,dy]of[['l2',-1,-.6],['l1',-1,-.48],['r2',1,-.6],['r1',1,-.48]]){c.fillStyle=nm.endsWith('2')?'#bdbdc2':'#cfcfd4';const rx=cx+sx*w*.3-w*.085,ry=cy+dy*h;rr(c,rx,ry,w*.17,h*.13,1);c.fill();c.stroke();A[nm]=[cx+sx*(w*.3+w*.085),ry+h*.065];S.push({k:nm,x:rx,y:ry,w:w*.17,h:h*.13})}
  c.fillStyle='#dcdce0';for(const sx of[-1,1]){c.beginPath();c.ellipse(cx+sx*w*.31,cy+h*.12,w*.13,h*.42,sx*.25,0,7);c.fill();c.stroke()}
  rr(c,cx-w*.42,cy-h*.38,w*.84,h*.48,h*.22);c.fill();c.stroke();
  const dx=cx-w*.27,dy=cy-h*.12,a=w*.032;c.fillStyle='#3d3d42';c.fillRect(dx-a*2.4,dy-a*.8,a*4.8,a*1.6);c.fillRect(dx-a*.8,dy-a*2.4,a*1.6,a*4.8);A.dpad=[dx-a*2.4,dy];S.push({k:'dpad',x:dx,y:dy,r:a*2.5});
  const fx=cx+w*.27,fy=cy-h*.12,o=w*.068,r=w*.033;const fb={triangle:[0,-1],circle:[1,0],cross:[0,1],square:[-1,0]};
  for(const[nm,[ox,oy]]of Object.entries(fb)){const bx=fx+ox*o,by=fy+oy*o;c.fillStyle='#3d3d42';c.beginPath();c.arc(bx,by,r,0,7);c.fill();c.strokeStyle='#f2f2f2';c.lineWidth=.35;const q=r*.48;c.beginPath();
    if(nm==='triangle'){c.moveTo(bx,by-q);c.lineTo(bx+q,by+q*.75);c.lineTo(bx-q,by+q*.75);c.closePath()}else if(nm==='circle'){c.arc(bx,by,q*.85,0,7)}else if(nm==='cross'){c.moveTo(bx-q*.75,by-q*.75);c.lineTo(bx+q*.75,by+q*.75);c.moveTo(bx+q*.75,by-q*.75);c.lineTo(bx-q*.75,by+q*.75)}else c.rect(bx-q*.75,by-q*.75,q*1.5,q*1.5);c.stroke();
    A[nm]=[bx+r,by];S.push({k:nm,x:bx,y:by,r})}
  c.fillStyle='#6a6a70';for(const[nm,sx]of[['select',-1],['start',1]]){rr(c,cx+sx*w*.07-w*.035,cy-h*.2,w*.07,h*.06,.6);c.fill();A[nm]=[cx+sx*w*.07,cy-h*.17];S.push({k:nm,x:cx+sx*w*.07,y:cy-h*.17,r:w*.035})}
  c.restore();A._s=S;A._fc=[fx,fy];A._box={l:cx-w*.44,r:cx+w*.44,t:cy-.6*h,b:cy+.54*h};return A}
export function keyOf(n){const s=n.toLowerCase().replace(/[^a-z0-9]/g,'');if(/^(dpad|directional|directionalbuttons|dbuttons|arrows)$/.test(s))return'dpad';if(s==='x')return'cross';return s}
export function segX(a,b,p,q){const o=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);return o(a,b,p)*o(a,b,q)<0&&o(p,q,a)*o(p,q,b)<0}
export function polyX(P1,P2){for(let i=0;i<P1.length-1;i++)for(let j=0;j<P2.length-1;j++)if(segX(P1[i],P1[i+1],P2[j],P2[j+1]))return true;return false}
export function hits(pts,A,own){const hit=new Set();for(let i=0;i<pts.length-1;i++){const[x0,y0]=pts[i],[x1,y1]=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/.3));
  for(let s=0;s<=n;s++){const x=x0+(x1-x0)*s/n,y=y0+(y1-y0)*s/n;for(const S of A._s){if(S.k===own||hit.has(S.k))continue;if(S.r?Math.hypot(x-S.x,y-S.y)<S.r+.3:x>S.x-.3&&x<S.x+S.w+.3&&y>S.y-.3&&y<S.y+S.h+.3)hit.add(S.k)}}}return hit.size}
export function labelCol(c,arr,side,A,colX,colW,yMin){if(!arr.length)return{rows:[],bottom:yMin};c.font=`400 2.3px ${SMF}`;for(const e of arr){e.lines=wrap(c,e.desc,colW).filter(Boolean).slice(0,2);e.h=3.1+e.lines.length*2.75}
  const gap=1.2,box=A._box,edge=side>0?colX-1:colX+colW+1,[fx,fy]=A._fc,ck=kx=>side>0?Math.min(kx,edge):Math.max(kx,edge),T=arr.reduce((s,e)=>s+e.h+gap,0),Y=[];
  for(let t=yMin;t<=yMin+Math.max(50,T+14);t+=.5)Y.push(t);
  // candidate rows: every height x every route, scored for button hits, distance from the anchor and running across the pad
  const opts=arr.map(e=>{const[ax,ay]=A[e.k],via=['triangle','circle','cross','square'].includes(e.k)&&side*(fx-ax)>0,o=[];
    for(const top of Y){const ly=top+1.3,routes=[side>0?box.r+.8:box.l-.8,ax+side*3.5,ax+side*1.5].map(kx=>[[edge,ly],[ck(kx),ly],[ax,ay]]);
      if(via)routes.push([[edge,ly],[ck(fx+side*Math.abs(ly-fy)),ly],[fx,fy],[ax,ay]]);
      for(const pts of routes){const inBox=ly>box.t&&ly<box.b?Math.max(0,Math.min(box.r,Math.max(edge,pts[1][0]))-Math.max(box.l,Math.min(edge,pts[1][0]))):0;
        o.push({top,pts,cost:hits(pts,A,e.k)*100+Math.abs(ly-ay)*.1+(pts.length-3)*.5+inBox*.08})}}return o});
  // rows stay in anchor order; pick heights and routes together (neighbouring leaders must not cross)
  let prev=opts[0].map(o=>({o,cost:o.cost,back:null}));
  for(let i=1;i<arr.length;i++){const need=arr[i-1].h+gap,cur=[];for(const o of opts[i]){let best=null;for(const p of prev){if(o.top<p.o.top+need-1e-6)continue;let cc=p.cost+o.cost;if(best&&cc>=best.cost)continue;
      for(let q=p;q;q=q.back)if(polyX(o.pts,q.o.pts)){cc+=1000;break}if(!best||cc<best.cost)best={o,cost:cc,back:p}}if(best)cur.push(best)}if(!cur.length)break;prev=cur}
  let end=prev.reduce((a,b)=>b.cost<a.cost?b:a);const pick=[];for(let q=end;q;q=q.back)pick.unshift(q.o);
  const rows=pick.map((o,i)=>({e:arr[i],y:o.top,pts:o.pts}));const last=rows[rows.length-1];return{rows,bottom:last.y+last.e.h}}
export function pControls(c,pg,W,H,k,prev,idx){const M=MG(idx,W);header(c,pg,W,M);const pw=50,cx=M.x+M.w/2,cy=52,A=pad(c,cx,cy,pw),box=A._box,a=ACC();
  const L=[],R=[],S=[],other=[];for(const it of items(pg)){const kk=keyOf(it[0]);if(!Object.prototype.hasOwnProperty.call(A,kk)||kk[0]==='_')other.push(it);else{const e={k:kk,name:it[0],desc:it[1]||''};if(kk==='start'||kk==='select')S.push(e);else(['l1','l2','dpad'].includes(kk)?L:R).push(e)}}
  const byY=s=>(p,q)=>A[p.k][1]-A[q.k][1]||s*(A[q.k][0]-A[p.k][0]);L.sort(byY(-1));R.sort(byY(1));
  const colR=box.r+2.5,colLE=box.l-2.5,lr=labelCol(c,R,1,A,colR,M.x1-colR,20.5),ll=labelCol(c,L,-1,A,M.x,colLE-M.x,20.5);
  const lead=pts=>{c.strokeStyle=a;c.lineWidth=.25;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.fillStyle=a;dot(c,...pts[pts.length-1],.55)};
  for(const[res,side,tx]of[[lr,1,colR],[ll,-1,colLE]])for(const{e,y,pts}of res.rows){lead(pts);c.textAlign=side>0?'left':'right';c.textBaseline='alphabetic';c.fillStyle=INK;c.font=`600 2.6px ${SMF}`;c.fillText(e.name,tx,y+2.2);c.font=`400 2.3px ${SMF}`;e.lines.forEach((l,j)=>c.fillText(l,tx,y+2.2+2.9+j*2.75))}
  const sb=box.b+4.6;if(S.length){S.sort((p,q)=>A[p.k][0]-A[q.k][0]);const two=S.length===2;
    S.forEach((e,i)=>{const[sx,sy]=A[e.k];c.font=`600 2.6px ${SMF}`;const nw=c.measureText(e.name+' ').width;c.font=`400 2.3px ${SMF}`;const tw=nw+c.measureText(e.desc).width;
      let x0=two?(i===0?sx+1.2-tw:sx-1.2):sx-tw/2;x0=Math.max(M.x,Math.min(M.x1-tw,x0));lead([[sx,sb-2.7],[sx,sy]]);
      c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle=INK;c.font=`600 2.6px ${SMF}`;c.fillText(e.name,x0,sb);c.font=`400 2.3px ${SMF}`;c.fillText(e.desc,x0+nw,sb)})}
  let y=Math.max(S.length?sb+1:box.b,lr.bottom,ll.bottom)+4;c.textAlign='left';c.textBaseline='alphabetic';
  for(const[name,desc]of other){c.font=`600 2.6px ${SMF}`;c.fillStyle=INK;c.fillText(name+':',M.x,y+2.1);const nw=c.measureText(name+': ').width;c.font=`400 2.6px ${SMF}`;c.fillText(desc||'',M.x+nw,y+2.1);y+=3.8}
  return flow(c,pg.body,M.x,y+(other.length?1.5:0),M.w,H-12).over}
