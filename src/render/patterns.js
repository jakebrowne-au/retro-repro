// Moved verbatim from legacy/the two prototypes. Only imports and exports were added; the gingham colour is now a parameter instead of a global.
import { hexOk, mixWhite, tint } from './colour.js';

/* Cover gingham: 1.8 mm cells anchored to the trim corner. (col odd,row odd) both = main, one = 45% tint, none = white. */
export function gingham(c,x,y,w,h,col){const cs=1.8,main=hexOk(col)?col:'#c8202e',pale=mixWhite(main,.45);
  c.fillStyle='#fff';c.fillRect(x,y,w,h);
  const i0=Math.floor(x/cs),i1=Math.ceil((x+w)/cs),j0=Math.floor(y/cs),j1=Math.ceil((y+h)/cs),odd=n=>((n%2)+2)%2===1;
  c.fillStyle=pale;for(let i=i0;i<i1;i++)if(odd(i))c.fillRect(i*cs,y,cs,h);for(let j=j0;j<j1;j++)if(odd(j))c.fillRect(x,j*cs,w,cs);
  c.fillStyle=main;for(let i=i0;i<i1;i++)if(odd(i))for(let j=j0;j<j1;j++)if(odd(j))c.fillRect(i*cs,j*cs,cs,cs)}
// Manual gingham: cells on a grid anchored at the trim corner; both odd = main, one odd = tint, neither = white
export function ginghamCells(c,a,x0,y0,x1,y1,s=1.8){const t=tint(a,.45);c.save();c.beginPath();c.rect(x0,y0,x1-x0,y1-y0);c.clip();
  for(let r=Math.floor(y0/s);r<Math.ceil(y1/s);r++)for(let i=Math.floor(x0/s);i<Math.ceil(x1/s);i++){const oi=i&1,or=r&1;c.fillStyle=oi&&or?a:oi^or?t:'#ffffff';c.fillRect(i*s,r*s,s+.03,s+.03)}c.restore()}
