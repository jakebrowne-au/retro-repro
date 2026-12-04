// Moved verbatim from legacy/ps1-cover-builder.html and ps1-manual-maker.html. Only imports and exports were added.

export function wrap(c,text,maxW){const out=[];for(const para of String(text).split('\n')){let line='';for(const w of para.split(/\s+/)){if(!w)continue;const t=line?line+' '+w:w;if(c.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t}out.push(line)}return out}
export function fitFont(c,text,weight,fam,max,min,maxW,lines){let sz=max;for(;sz>min;sz-=.25){c.font=`${weight} ${sz}px ${fam}`;if(wrap(c,text,maxW).length<=lines)break}return sz}
/* Simple justification: word spacing stretched to fill the width; the last line of each paragraph stays ragged. Returns the next y. */
export function justify(c,text,x,y,w,step){
  for(const para of String(text).split('\n')){const ls=wrap(c,para,w);
    ls.forEach((l,i)=>{const ws=l.split(' ');const tw=ws.reduce((a,t)=>a+c.measureText(t).width,0),g=ws.length>1?(w-tw)/(ws.length-1):0;
      if(i===ls.length-1||ws.length<2)c.fillText(l,x,y);else{let xx=x;for(const t of ws){c.fillText(t,xx,y);xx+=c.measureText(t).width+g}}
      y+=step})}
  return y}
export function vtext(c,txt,x,y,font,color,rot){c.save();c.translate(x,y);c.rotate(rot);c.font=font;c.fillStyle=color;c.textBaseline='middle';c.fillText(txt,0,0);c.restore()}
export function wrapW(c,text,wf){const out=[];let line='';for(const w of String(text).split(/\s+/)){if(!w)continue;const t=line?line+' '+w:w;if(c.measureText(t).width>wf(out.length)&&line){out.push(line);line=w}else line=t}if(line)out.push(line);return out}
