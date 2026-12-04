// Moved verbatim from legacy/the two prototypes. Only imports and exports were added; cover() gained defaults so the manual's 6-argument calls use it unchanged.

export function hash(s){let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h}
export function cover(c,img,x,y,w,h,z=1,ox=0,oy=0){
  const s=Math.max(w/img.width,h/img.height)*z,dw=img.width*s,dh=img.height*s;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.drawImage(img,x+(w-dw)/2+ox*(dw-w)/2,y+(h-dh)/2+oy*(dh-h)/2,dw,dh);c.restore();
}
export function contain(c,img,x,y,w,h){const s=Math.min(w/img.width,h/img.height);c.drawImage(img,x+(w-img.width*s)/2,y,img.width*s,img.height*s)}
export function containC(c,img,x,y,w,h){const s=Math.min(w/img.width,h/img.height);c.drawImage(img,x+(w-img.width*s)/2,y+(h-img.height*s)/2,img.width*s,img.height*s)}
// Background removal: "edges" floods from the border within a tolerance, "colour" keys the corner colour everywhere.
export function keyImage(img,mode,tol){
  const sc=Math.min(1,2400/Math.max(img.width,img.height)),w=Math.round(img.width*sc),h=Math.round(img.height*sc);
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');c.drawImage(img,0,0,w,h);if(mode==='none')return cv;
  const d=c.getImageData(0,0,w,h),p=d.data,n=w*h,dist=(i,j)=>Math.abs(p[i*4]-p[j*4])+Math.abs(p[i*4+1]-p[j*4+1])+Math.abs(p[i*4+2]-p[j*4+2]);
  if(mode==='colour'){const cs=[0,w-1,n-w,n-1];const ref=[0,1,2].map(ch=>cs.reduce((a,i)=>a+p[i*4+ch],0)/4);
    for(let i=0;i<n;i++){const dd=Math.abs(p[i*4]-ref[0])+Math.abs(p[i*4+1]-ref[1])+Math.abs(p[i*4+2]-ref[2]);if(dd<tol*3)p[i*4+3]=0;else if(dd<tol*4.5)p[i*4+3]=Math.min(p[i*4+3],Math.round(255*(dd-tol*3)/(tol*1.5)))}}
  else{const seen=new Uint8Array(n),st=[];const push=i=>{if(!seen[i]){seen[i]=1;st.push(i)}};
    for(let x=0;x<w;x++){push(x);push(n-w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
    while(st.length){const i=st.pop();p[i*4+3]=0;const x=i%w;
      for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&!seen[j]&&dist(i,j)<tol){seen[j]=1;st.push(j)}}
    for(let i=0;i<n;i++)if(p[i*4+3]){const x=i%w;let cnt=0;for(const j of[x>0?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&p[j*4+3]===0)cnt++;if(cnt)p[i*4+3]=Math.min(p[i*4+3],255-cnt*50)}}
  c.putImageData(d,0,0);return cv}
export function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
export function dot(c,x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
