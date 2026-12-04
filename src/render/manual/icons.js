// Moved verbatim from legacy/ps1-manual-maker.html. Only imports and exports were added.
import { ACC, ACC2, CREAM, P } from './state.js';
import { tint } from '../colour.js';
import { rr, dot } from '../images.js';

// entries: original flat icons drawn in a 24-unit box
export function iconKind(n){const s=String(n).toLowerCase();return/potato/.test(s)?'potato':/ice|cream|sundae|cone/.test(s)?'cone':/pie|cake|tart/.test(s)?'pie':/jell/.test(s)?'jelly':/gem|jewel|diamond|crystal/.test(s)?'gem':/snow/.test(s)?'snowman':/special|bomb|star/.test(s)?'star':/power|\bup\b|level/.test(s)?'up':null}
export function icon(c,kind,x,y,s){const a2=ACC2(),u=s/24;c.save();c.translate(x,y);c.scale(u,u);c.fillStyle=tint(ACC(),.14);rr(c,0,0,24,24,3.2);c.fill();
  c.fillStyle=a2;c.strokeStyle=CREAM;c.lineCap='round';c.lineJoin='round';c.lineWidth=1.1;
  const poly=pts=>{c.beginPath();pts.forEach(([px,py],i)=>i?c.lineTo(px,py):c.moveTo(px,py));c.closePath()},cr=()=>{c.fillStyle=CREAM};
  if(kind==='potato'){c.translate(12,12.5);c.rotate(-.35);c.beginPath();c.ellipse(0,0,9,6.2,0,0,7);c.fill();cr();dot(c,-4,-1.2,.85);dot(c,.8,-3,.75);dot(c,4.2,1,.85);dot(c,-.8,2.6,.7);c.beginPath();c.ellipse(0,0,6.8,4.1,0,P*1.08,P*1.42);c.stroke()}
  else if(kind==='cone'){poly([[5.8,10.5],[18.2,10.5],[12,23]]);c.fill();c.save();c.clip();c.lineWidth=.45;c.beginPath();for(let i=-14;i<26;i+=3.8){c.moveTo(i,12);c.lineTo(i+11,23);c.moveTo(i+11,12);c.lineTo(i,23)}c.stroke();c.restore();
    c.lineWidth=1.2;c.beginPath();c.arc(12,8,5.3,0,7);c.stroke();c.fill();c.lineWidth=1.1;c.beginPath();c.arc(12,8,3.5,P*1.1,P*1.45);c.stroke()}
  else if(kind==='pie'){c.beginPath();c.moveTo(4,18.5);c.arc(4,18.5,16.5,-P*.29,0);c.closePath();c.fill();c.lineWidth=1.3;c.beginPath();c.arc(4,18.5,14.2,-P*.27,-.04);c.stroke();cr();dot(c,11.5,15.6,.8);dot(c,15.2,12.6,.7);dot(c,16,16.6,.7)}
  else if(kind==='jelly'){c.strokeStyle=a2;c.lineWidth=1.2;c.beginPath();c.ellipse(12,20.4,10,1.6,0,0,7);c.stroke();c.beginPath();c.moveTo(4.5,19);c.bezierCurveTo(4.5,9,7.5,4.5,12,4.5);c.bezierCurveTo(16.5,4.5,19.5,9,19.5,19);for(let i=0;i<5;i++){const x0=19.5-i*3;c.quadraticCurveTo(x0-1.5,20.8,x0-3,19)}c.closePath();c.fill();
    c.strokeStyle=CREAM;c.beginPath();c.moveTo(7.7,15.8);c.quadraticCurveTo(7.4,9.6,10.2,7.4);c.stroke()}
  else if(kind==='gem'){poly([[3.5,10],[7.5,5],[16.5,5],[20.5,10],[12,21]]);c.fill();c.lineWidth=.7;c.beginPath();c.moveTo(3.5,10);c.lineTo(20.5,10);c.moveTo(7.5,5);c.lineTo(9.5,10);c.lineTo(12,5);c.lineTo(14.5,10);c.lineTo(16.5,5);c.moveTo(9.5,10);c.lineTo(12,21);c.lineTo(14.5,10);c.stroke();cr();poly([[5.4,10],[7.9,6.3],[9,10]]);c.fill()}
  else if(kind==='snowman'){dot(c,12,15.6,6.2);c.lineWidth=1;c.beginPath();c.arc(12,7.4,4.2,0,7);c.stroke();c.fill();cr();dot(c,10.5,6.8,.65);dot(c,13.5,6.8,.65);dot(c,12,13.8,.7);dot(c,12,17,.7);c.lineWidth=1.1;c.beginPath();c.arc(12,15.6,4.6,P*1.12,P*1.4);c.stroke()}
  else if(kind==='up'){poly([[12,3],[20.5,12],[15,12],[15,21],[9,21],[9,12],[3.5,12]]);c.fill();c.beginPath();c.moveTo(10.9,19);c.lineTo(10.9,13);c.moveTo(7,10.6);c.lineTo(11.6,5.6);c.stroke()}
  else if(kind==='star'){c.beginPath();for(let i=0;i<10;i++){const r=i%2?4.2:9.8,t=-P/2+i*P/5;c.lineTo(12+r*Math.cos(t),12.9+r*Math.sin(t))}c.closePath();c.fill();cr();dot(c,9.7,10.8,1.1)}
  c.restore()}
