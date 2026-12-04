// Moved verbatim from legacy/ps1-cover-builder.html. Only imports and exports were added.

export function featIcon(c,kind,x,y,s){c.save();c.fillStyle='#2b2b2b';c.strokeStyle='#2b2b2b';c.lineWidth=.3;const cx=x+s/2,cy=y+s/2;
  if(kind==='players'){c.beginPath();c.arc(cx,y+s*.3,s*.16,0,7);c.fill();c.beginPath();c.ellipse(cx,y+s*.92,s*.3,s*.38,0,Math.PI,0);c.fill()}
  else if(kind==='memory'){c.strokeRect(x+s*.2,y+s*.14,s*.6,s*.72);c.beginPath();c.moveTo(x+s*.32,y+s*.4);c.lineTo(cx,y+s*.24);c.lineTo(x+s*.68,y+s*.4);c.closePath();c.stroke();for(let i=0;i<3;i++)c.fillRect(x+s*.3,y+s*(.52+i*.1),s*.4,s*.04)}
  else if(kind==='vibration'){c.beginPath();c.arc(cx,cy,s*.1,0,7);c.fill();for(const r of[.22,.36])for(const a of[0,Math.PI]){c.beginPath();c.arc(cx,cy,s*r,a-.7,a+.7);c.stroke()}}
  else if(kind==='controller'){c.beginPath();c.ellipse(x+s*.3,cy+s*.06,s*.18,s*.24,0,0,7);c.fill();c.beginPath();c.ellipse(x+s*.7,cy+s*.06,s*.18,s*.24,0,0,7);c.fill();c.fillRect(x+s*.28,y+s*.32,s*.44,s*.22)}
  c.restore()}
export const kindOf=t=>/player/i.test(t)?'players':/memory|block/i.test(t)?'memory':/vibrat|rumble/i.test(t)?'vibration':/controller|analog|pad|mouse|link/i.test(t)?'controller':'';
