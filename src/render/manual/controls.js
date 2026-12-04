// Moved verbatim from legacy/ps1-manual-maker.html. Only imports and exports were added.
import { INK, SMF, ACC, MG, items, B } from './state.js';
import { header, flow } from './pages.js';
import { wrap } from '../text.js';
import { rr, dot } from '../images.js';

// Controller diagram. Themed booklets (manual.theme set, or manual.pad "ps1") get padPS1, a line drawing of the
// original PlayStation digital controller as PAL manuals showed it; the prototype's generic pad stays the default.
export function pad(c,cx,cy,w){return B&&(B.pad==='ps1'||(B.theme&&B.pad!=='legacy'))?padPS1(c,cx,cy-2.5,w*.9):padLegacy(c,cx,cy,w)}

// Smooth closed outline through points (Catmull-Rom as cubic Béziers).
function smooth(c,P){const n=P.length;c.beginPath();c.moveTo(...P[0]);for(let i=0;i<n;i++){const p0=P[(i-1+n)%n],p1=P[i],p2=P[(i+1)%n],p3=P[(i+2)%n];
  c.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1])}c.closePath()}
// The original PlayStation digital controller, drawn from its proportions: a wide body with two long grips angled out,
// stacked L1/L2 and R1/R2 on the top edge, a cross-shaped directional pad in a round well, four face buttons with
// their coloured symbols, and Select and Start between them. No logos. Returns the same anchors as padLegacy.
function padPS1(c,cx,cy,w){const A={},S=[],U=(x,y)=>[cx+x*w,cy+y*w],line='#3c3c42',body='#d8d8dc',dark='#b9b9bf';c.save();c.lineJoin='round';
  // shoulder buttons, drawn first so the body overlaps their lower edge
  for(const sx of[-1,1])for(const[nm,dy,f]of[[sx<0?'l2':'r2',-.235,'#a9a9b0'],[sx<0?'l1':'r1',-.205,'#c4c4ca']]){const x0=cx+sx*w*.29-w*.085,y0=cy+dy*w;
    c.fillStyle=f;c.strokeStyle=line;c.lineWidth=.28;rr(c,x0,y0,w*.17,w*.06,w*.02);c.fill();c.stroke();A[nm]=[cx+sx*(w*.29+w*.085),y0+w*.017];S.push({k:nm,x:x0,y:y0,w:w*.17,h:w*.034})}
  // body outline (right half, mirrored)
  const R=[[0,-.15],[.14,-.165],[.3,-.185],[.41,-.166],[.47,-.1],[.497,0],[.507,.12],[.5,.25],[.474,.35],[.43,.386],[.385,.362],[.36,.27],[.33,.165],[.27,.09],[.15,.064],[.05,.058]];
  const pts=[...R,[0,.057],...R.slice(1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>U(x,y));
  c.fillStyle=body;c.strokeStyle=line;c.lineWidth=.32;smooth(c,pts);c.fill();c.stroke();
  // soft shading down each grip
  c.save();smooth(c,pts);c.clip();for(const sx of[-1,1]){const g=c.createLinearGradient(...U(sx*.3,0),...U(sx*.5,.3));g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.12)');c.fillStyle=g;c.fillRect(cx-w*.55,cy-w*.25,w*1.1,w*.66)}c.restore();
  // directional pad: round well and a cross with pointed tips
  const [dx,dy]=U(-.29,-.065),wr=w*.1;c.fillStyle=dark;c.beginPath();c.arc(dx,dy,wr,0,7);c.fill();c.lineWidth=.22;c.stroke();
  const a=w*.026,L=w*.075;c.fillStyle='#4a4a50';c.beginPath();
  for(let q=0;q<4;q++){const ang=q*Math.PI/2,co=Math.cos(ang),si=Math.sin(ang),P2=(u,v)=>[dx+u*co-v*si,dy+u*si+v*co];const pA=P2(a,-a),pB=P2(L-a*.5,-a),pC=P2(L,0),pD=P2(L-a*.5,a);q?c.lineTo(...pA):c.moveTo(...pA);c.lineTo(...pB);c.lineTo(...pC);c.lineTo(...pD)}
  c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.18)';for(let q=0;q<4;q++){const ang=q*Math.PI/2;c.beginPath();c.moveTo(dx+Math.cos(ang)*L*.86,dy+Math.sin(ang)*L*.86);c.lineTo(dx+Math.cos(ang+.22)*L*.62,dy+Math.sin(ang+.22)*L*.62);c.lineTo(dx+Math.cos(ang-.22)*L*.62,dy+Math.sin(ang-.22)*L*.62);c.fill()}
  A.dpad=[dx-L,dy];S.push({k:'dpad',x:dx,y:dy,r:wr});
  // face buttons in their own round well, symbols in the controller's colours
  const [fx,fy]=U(.29,-.065),o=w*.062,r=w*.03;c.fillStyle=dark;c.beginPath();c.arc(fx,fy,wr,0,7);c.fill();c.strokeStyle=line;c.lineWidth=.22;c.stroke();
  const fb={triangle:[0,-1,'#1aa37a'],circle:[1,0,'#e2343c'],cross:[0,1,'#4a73c9'],square:[-1,0,'#e06aa8']};
  for(const[nm,[ox,oy,sc]]of Object.entries(fb)){const bx=fx+ox*o,by=fy+oy*o;c.fillStyle='#4a4a50';c.beginPath();c.arc(bx,by,r,0,7);c.fill();c.strokeStyle=line;c.lineWidth=.18;c.stroke();
    c.strokeStyle=sc;c.lineWidth=.36;const q=r*.5;c.beginPath();
    if(nm==='triangle'){c.moveTo(bx,by-q);c.lineTo(bx+q*.95,by+q*.7);c.lineTo(bx-q*.95,by+q*.7);c.closePath()}else if(nm==='circle'){c.arc(bx,by,q*.8,0,7)}else if(nm==='cross'){c.moveTo(bx-q*.7,by-q*.7);c.lineTo(bx+q*.7,by+q*.7);c.moveTo(bx+q*.7,by-q*.7);c.lineTo(bx-q*.7,by+q*.7)}else c.rect(bx-q*.7,by-q*.7,q*1.4,q*1.4);c.stroke();
    A[nm]=[bx+r,by];S.push({k:nm,x:bx,y:by,r})}
  // Select and Start: small angled pills with their names printed under them
  for(const[nm,sx]of[['select',-1],['start',1]]){const[sx0,sy0]=U(sx*.075,-.035);c.save();c.translate(sx0,sy0);c.rotate(sx*-.32);c.fillStyle='#55555b';rr(c,-w*.03,-w*.011,w*.06,w*.022,w*.011);c.fill();c.restore();
    c.fillStyle='#55555b';c.font=`600 ${w*.022}px ${SMF}`;c.textAlign='center';c.textBaseline='top';c.fillText(nm.toUpperCase(),sx0,sy0+w*.022);A[nm]=[sx0,sy0];S.push({k:nm,x:sx0,y:sy0,r:w*.032})}
  c.restore();A._s=S;A._fc=[fx,fy];A._box={l:cx-w*.51,r:cx+w*.51,t:cy-.25*w,b:cy+.39*w};return A}

function padLegacy(c,cx,cy,w){const h=w*.46,A={},S=[];c.save();c.lineWidth=.3;c.strokeStyle='#4a4a4a';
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
