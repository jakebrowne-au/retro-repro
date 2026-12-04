// Moved verbatim from legacy/ps1-cover-builder.html. Only imports and exports were added; the digit font is now a parameter.

// EAN-13 with guard bars and human-readable digits, drawn in millimetres.
export function ean13(c,raw,x,y,w,h,fam){let d=String(raw).replace(/\D/g,'');if(d.length<12)return false;d=d.slice(0,12);let s=0;for(let i=0;i<12;i++)s+=(+d[i])*(i%2?3:1);d+=(10-s%10)%10;
  const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],R=L.map(p=>p.replace(/./g,ch=>ch==='0'?'1':'0')),G=R.map(p=>[...p].reverse().join(''));
  const par=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'][+d[0]];
  let bits='101';for(let i=1;i<7;i++)bits+=(par[i-1]==='L'?L:G)[+d[i]];bits+='01010';for(let i=7;i<13;i++)bits+=R[+d[i]];bits+='101';
  const mw=w/104,x0=x+9*mw,dh=h*.2,bh=h-dh;c.fillStyle='#000';
  for(let i=0;i<95;i++)if(bits[i]==='1'){const gd=i<3||(i>=45&&i<50)||i>=92;c.fillRect(x0+i*mw,y,mw*1.02,gd?bh+dh*.55:bh)}
  // Human-readable digits: 0.8 × digit band, cap tops sit below the short bars, each digit fits its 7-module group between the guards.
  let fs=dh*.8;c.font=`400 ${fs}px ${fam}`;while(c.measureText('0').width>mw*6&&fs>.5)c.font=`400 ${fs-=.05}px ${fam}`;
  const base=Math.min(y+h-dh*.06,y+bh+dh*.12+fs*.74);c.textAlign='center';c.textBaseline='alphabetic';c.fillText(d[0],x+4.5*mw,base);
  for(let j=0;j<6;j++){c.fillText(d[1+j],x0+(3+7*j+3.5)*mw,base);c.fillText(d[7+j],x0+(50+7*j+3.5)*mw,base)}return true}
