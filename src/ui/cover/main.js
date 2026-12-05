// Cover builder editor. The UI code is moved verbatim from legacy/ps1-cover-builder.html; the renderers,
// spec values, exports and settings migrations now live in shared modules (see docs/architecture.md).
import { EX, HP } from '../../schema/cover-defaults.js';
import { SCHEMA, migrate } from '../../schema/migrate.js';
import { PLATFORMS, getPlatform, resolveSpec } from '../../platforms.js';
import { bindCover, num, dim as dimR } from '../../render/cover/state.js';
import { keyImage } from '../../render/images.js';
import { hexOk } from '../../render/colour.js';
import { createCoverExporters } from '../../render/export/sheet.js';
import { png300 } from '../../render/export/png.js';
import { coverPsd } from '../../render/export/psd.js';
import { downloads as browserDownloads } from '../downloads.js';
import { connectAI } from '../ai.js';
import { gamesPanel } from '../games.js';

// Case presets now come from the platform specs (platforms/ps1-pal, platforms/ps1-jewel).
const PRESETS={pal:PLATFORMS['ps1-pal'].spec.case,jewel:PLATFORMS['ps1-jewel'].spec.case},PRESET_PLATFORM={pal:'ps1-pal',jewel:'ps1-jewel'};
let PLATFORM='ps1-pal',GAME=null;
let S={...EX};
try{const saved=JSON.parse(localStorage.getItem('ps1cb5')||'null');if(saved)S={...EX,...saved};else{const old=JSON.parse(localStorage.getItem('ps1cb4')||'null');if(old)S=migHub({...EX,...old})}}catch(e){}
const IMG={ch:null,chK:null,tlK:null,cd:null,discArt:null,art:null,logo:null,mark:null,bg:null,tlogo:null,panel:null,pub:null,fpub:null,discPub:null,discFpub:null,discCd:null,vs:null,shots:[],badges:[],flags:[],fpubL:[]};
const $=id=>document.getElementById(id);
const keys=Object.keys(EX);

function fill(){for(const k of keys){const el=$(k);if(!el)continue;if(el.type==='checkbox')el.checked=!!S[k];else el.value=S[k]}}
function save(){try{localStorage.setItem('ps1cb5',JSON.stringify(S))}catch(e){}}



let kt=0;function rekey(){clearTimeout(kt);kt=setTimeout(()=>{try{IMG.chK=IMG.ch?keyImage(IMG.ch,S.chKey,num(S.chTol,14)):null;IMG.tlK=IMG.tlogo?keyImage(IMG.tlogo,S.tlKey,num(S.tlTol,18)):null}catch(e){console.error(e)}render()},120)}

/* PAL-style legal arc: centred on the bottom edge (angle +pi/2), laid out counter-clockwise so it reads
   left to right with glyph tops toward the hub, kept within about 200 degrees; the font shrinks to fit, never below 1.2 mm, then truncates with an ellipsis. */
/* Disc ink: black discs always take light ink, silver discs dark (white on bare silver vanishes); Auto picks from the disc colour (or the art's average tone). */
// The frame renderers live in platforms/<name>/. sync() hands them the current settings and images before each draw.
const sync=()=>bindCover({S,IMG,LIMG,SEL,spec:resolveSpec(PLATFORM,GAME&&GAME.specOverrides)});
const frames=()=>getPlatform(PLATFORM).frames;
const DRAW={front:(...a)=>{sync();return frames().front(...a)},back:(...a)=>{sync();const bkc=document.getElementById('back');if(bkc)bkc.style.touchAction=S.layout==='free'?'none':'';return frames().back(...a)},disc:(...a)=>{sync();return frames().disc(...a)}};
const dim=id=>{sync();return dimR(id)};
const exporters=createCoverExporters(DRAW),piece=(...a)=>{sync();return exporters.piece(...a)},sheet=()=>{sync();const cv=exporters.sheet();sheet.fits=exporters.sheet.fits;return cv};
function renderPreview(id){
  const cv=$(id),[w,h]=dim(id),css=cv.clientWidth;if(!css)return;
  const dpr=Math.min(devicePixelRatio||1,2),k=css*dpr/w;
  cv.width=Math.round(w*k);cv.height=Math.round(h*k);const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);DRAW[id](c,k,0,true);
}
let raf=0;function render(){cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const[bw,bh]=dim('back'),[fw,fh]=dim('front');
  $('backLbl').textContent=`Back inlay · ${bw} × ${bh} mm, spines ${num(S.sp,6.5)} mm`;$('frontLbl').textContent=`Front booklet · ${fw} × ${fh} mm (drop art here)`;
  for(const id in DRAW)try{renderPreview(id)}catch(e){console.error(e)}})}
const ro=new ResizeObserver(render);for(const id in DRAW)ro.observe($(id));

$('f').addEventListener('input',e=>{const el=e.target;if(!keys.includes(el.id))return;S[el.id]=el.type==='checkbox'?el.checked:el.value;save();if(/^(chKey|chTol|tlKey|tlTol)$/.test(el.id))rekey();else render();
  if((el.id==='sf'||el.id==='smf')&&document.fonts)document.fonts.load(`700 20px "${String(el.value).replace(/"/g,'')}"`).then(render,()=>{})});
$('preset').addEventListener('change',e=>{Object.assign(S,PRESETS[e.target.value]);PLATFORM=PRESET_PLATFORM[e.target.value];fill();save();render()});
$('markFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.mark=await loadImg(f);render()}});
$('panelFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.panel=await loadImg(f);render()}});
$('cdFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.cd=await loadImg(f);render()}});
$('discArtFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.discArt=await loadImg(f);render()}});
$('fpubFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.fpub=await loadImg(f);render()}});
$('pubFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.pub=await loadImg(f);render()}});
$('bgFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.bg=await loadImg(f);render()}});
$('tlogoFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.tlogo=await loadImg(f);rekey()}});
$('chFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.ch=await loadImg(f);rekey()}});
$('badgeFiles').addEventListener('change',async e=>{IMG.badges=await Promise.all([...e.target.files].slice(0,5).map(loadImg));render()});
$('flagFiles').addEventListener('change',async e=>{IMG.flags=await Promise.all([...e.target.files].slice(0,10).map(loadImg));render()});
$('f').addEventListener('submit',e=>e.preventDefault());
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u})}
$('artFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.art=await loadImg(f);render()}});
$('logoFile').addEventListener('change',async e=>{const f=e.target.files[0];if(f){IMG.logo=await loadImg(f);render()}});
$('shotFiles').addEventListener('change',async e=>{IMG.shots=await Promise.all([...e.target.files].slice(0,4).map(loadImg));render()});
$('clearImg').addEventListener('click',()=>{IMG.art=IMG.logo=IMG.mark=IMG.bg=IMG.tlogo=IMG.panel=IMG.pub=IMG.fpub=IMG.cd=IMG.discArt=IMG.ch=IMG.chK=IMG.tlK=null;IMG.shots=[];IMG.badges=[];IMG.flags=[];for(const id of['artFile','logoFile','markFile','shotFiles','bgFile','tlogoFile','badgeFiles','flagFiles','panelFile','pubFile','fpubFile','cdFile','discArtFile','chFile'])$(id).value='';render()});

const LIMG={};let SEL=null,drag=null;
if(!Array.isArray(S.layers))S.layers=[];
const uid=()=>'L'+Math.random().toString(36).slice(2,8);
function pbox(){const[W,H]=dim('back'),sp=num(S.sp,13),P0=sp,P1=W-sp,R=resolveSpec(PLATFORM).back.rightColumn,RC=Math.min(R.max,(P1-P0)*R.maxShare);return{P0,MX:P1-RC,H,W}}
const selL=()=>S.layers.find(l=>l.id===SEL);
function listLayers(){const el=$('layerList');el.textContent='';S.layers.slice().reverse().forEach(L=>{const bt=document.createElement('button');bt.type='button';
  bt.textContent=L.kind==='img'?'Image'+(LIMG[L.id]?'':' (re-add)'):(L.text||'Text').slice(0,22);if(L.id===SEL){bt.className='go'}bt.onclick=()=>{SEL=L.id;showProps();render()};el.appendChild(bt)})}
function showProps(){const L=selL();$('props').hidden=!L;listLayers();if(!L)return;$('pTextWrap').hidden=L.kind!=='text';$('pImgWrap').hidden=L.kind!=='img';
  if(L.kind==='text'){$('pText').value=L.text;$('pSize').value=L.size;$('pColor').value=L.color;$('pFont').value=L.font;$('pAlign').value=L.align;$('pBold').value=String(L.bold);$('pBox').checked=!!L.box}
  else{$('pKey').value=L.key||'none';$('pTol').value=L.tol||14;$('pFlip').checked=!!L.flip}}
let lk=0;function relayerKey(L){clearTimeout(lk);lk=setTimeout(()=>{const e=LIMG[L.id];if(e){try{e.keyed=L.key&&L.key!=='none'?keyImage(e.img,L.key,+L.tol||14):null}catch(err){console.error(err)}}render()},120)}
function ensureFree(){if(S.layout!=='free'){S.layout='free';$('layout').value='free'}}
$('addText').onclick=()=>{ensureFree();const{P0,MX}=pbox();const L={id:uid(),kind:'text',text:'New text',x:P0+4,y:30,w:(MX-P0)*.55,size:3,color:'#ffffff',box:false,bold:700,font:'small',align:'left'};S.layers.push(L);SEL=L.id;save();showProps();render()};
$('addImg').addEventListener('change',async e=>{ensureFree();const{P0,MX}=pbox();for(const f of[...e.target.files]){const img=await loadImg(f),id=uid(),w=(MX-P0)*.5,h=w*img.height/img.width;
  LIMG[id]={img,keyed:null};S.layers.push({id,kind:'img',x:P0+(MX-P0-w)/2,y:20,w,h,key:'none',tol:14,flip:false});SEL=id}e.target.value='';save();showProps();render()});
$('seed').onclick=()=>{ensureFree();const{P0,MX}=pbox(),lw=MX-P0-6;S.layers=S.layers.filter(l=>l.kind==='img');
  S.layers.push({id:uid(),kind:'text',text:S.title,x:P0+3,y:3,w:lw,size:10,color:'#ffffff',box:false,bold:800,font:'title',align:'center'});
  let y=44;String(S.blurb).split(/\n\s*\n/).map(t=>t.replace(/\n/g,' ').trim()).filter(Boolean).forEach(t=>{S.layers.push({id:uid(),kind:'text',text:t,x:P0+3,y,w:lw*.62,size:2.5,color:'#111111',box:true,bold:700,font:'small',align:'left'});y+=15});
  SEL=null;save();showProps();render()};
for(const id of['pText','pSize','pColor','pFont','pAlign','pBold','pBox','pKey','pTol','pFlip'])$(id).addEventListener('input',e=>{e.stopPropagation();const L=selL();if(!L)return;
  const map={pText:'text',pSize:'size',pColor:'color',pFont:'font',pAlign:'align',pBold:'bold',pBox:'box',pKey:'key',pTol:'tol',pFlip:'flip'},el=$(id),key=map[id];
  L[key]=el.type==='checkbox'?el.checked:(id==='pSize'||id==='pTol'||id==='pBold')?+el.value:el.value;if(id==='pKey'||id==='pTol')relayerKey(L);else render();if(id==='pText')listLayers();save()});
$('pUp').onclick=()=>{const i=S.layers.findIndex(l=>l.id===SEL);if(i>=0&&i<S.layers.length-1){S.layers.splice(i+1,0,S.layers.splice(i,1)[0]);save();showProps();render()}};
$('pDown').onclick=()=>{const i=S.layers.findIndex(l=>l.id===SEL);if(i>0){S.layers.splice(i-1,0,S.layers.splice(i,1)[0]);save();showProps();render()}};
const delSel=()=>{S.layers=S.layers.filter(l=>l.id!==SEL);delete LIMG[SEL];SEL=null;save();showProps();render()};$('pDel').onclick=delSel;
const bk=$('back');
function toMM(e){const r=bk.getBoundingClientRect(),[W,H]=dim('back');return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H,8/r.width*W]}
bk.addEventListener('pointerdown',e=>{if(S.layout!=='free')return;const[mx,my,t]=toMM(e),sel=selL();
  if(sel&&Math.abs(mx-(sel.x+sel.w))<t&&Math.abs(my-(sel.y+sel.h))<t)drag={mode:'size',l:sel,sx:mx,w:sel.w,h:sel.h};
  else{const hit=S.layers.slice().reverse().find(l=>mx>=l.x&&mx<=l.x+l.w&&my>=l.y&&my<=l.y+(l.h||0));SEL=hit?hit.id:null;drag=hit?{mode:'move',l:hit,sx:mx,sy:my,x:hit.x,y:hit.y}:null;showProps()}
  if(drag){try{bk.setPointerCapture(e.pointerId)}catch(err){}e.preventDefault()}render()});
bk.addEventListener('pointermove',e=>{if(!drag)return;const[mx,my]=toMM(e),l=drag.l;
  if(drag.mode==='move'){l.x=drag.x+mx-drag.sx;l.y=drag.y+my-drag.sy}else{const nw=Math.max(4,drag.w+mx-drag.sx);if(l.kind==='img'){l.h=nw*drag.h/drag.w}l.w=nw}render()});
bk.addEventListener('pointerup',()=>{if(drag){drag=null;save()}});
document.addEventListener('keydown',e=>{const L=selL();if(!L||S.layout!=='free'||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement&&document.activeElement.tagName))return;
  const st=e.shiftKey?2:.5,mv={ArrowLeft:[-st,0],ArrowRight:[st,0],ArrowUp:[0,-st],ArrowDown:[0,st]}[e.key];
  if(mv){L.x+=mv[0];L.y+=mv[1];e.preventDefault();save();render()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel()}});
showProps();
$('reset').addEventListener('click',()=>{S={...EX,layers:[]};SEL=null;fill();save();showProps();render()});
$('loadHP').addEventListener('click',()=>{S={...EX,...HP,layers:[]};SEL=null;fill();save();showProps();render()});
// Settings JSON: a schema 3 game file (see src/schema/migrate.js) with S as its cover part. Images live in IMG/LIMG and are never included.
$('expJson').addEventListener('click',async()=>{
  if(!downloads){st.textContent='Saving files is not available in this view.';return}
  try{await downloads.save({filename:`${slug()} settings.json`,data:JSON.stringify({schema:SCHEMA,platform:PLATFORM,game:{title:S.title,serial:S.serial},cover:S},null,2)});st.textContent='Settings saved.'}
  catch(err){st.textContent=err&&err.code==='declined'?'Save cancelled.':err&&err.code==='rate_limited'?'One moment, a save is already open.':'Could not save the settings. '+(err&&err.message||'')}});
function cleanLayers(v){if(!Array.isArray(v))return[];return v.filter(l=>l&&typeof l==='object'&&!Array.isArray(l)&&(l.kind==='text'||l.kind==='img')&&[l.x,l.y,l.w].every(n=>typeof n==='number'&&isFinite(n))).slice(0,60).map(l=>{
  const o={id:typeof l.id==='string'?l.id.slice(0,16):uid(),kind:l.kind,x:l.x,y:l.y,w:Math.max(1,l.w),h:typeof l.h==='number'&&isFinite(l.h)?l.h:10};
  if(l.kind==='text')Object.assign(o,{text:String(l.text??''),size:num(l.size,3),color:hexOk(l.color)?l.color:'#ffffff',box:!!l.box,bold:[400,700,800].includes(+l.bold)?+l.bold:700,font:l.font==='title'?'title':'small',align:['left','center','right'].includes(l.align)?l.align:'left'});
  else Object.assign(o,{key:['none','edges','colour'].includes(l.key)?l.key:'none',tol:num(l.tol,14),flip:!!l.flip});return o})}
$('impJson').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const doc=migrate(JSON.parse(await f.text()));if(!doc.cover)throw new Error('it has no cover settings');const o=doc.cover;PLATFORM=doc.platform||'ps1-pal';GAME=doc;
    const next={...EX};for(const k of keys){if(!(k in o))continue;const v=o[k];
      if(k==='layers')next.layers=cleanLayers(v);
      else if(typeof EX[k]==='boolean')next[k]=!!v;
      else if(typeof v==='string'||(typeof v==='number'&&isFinite(v)))next[k]=v}
    S=next;SEL=null;fill();save();showProps();rekey();st.textContent='Settings imported. Re-add your images.'}
  catch(err){st.textContent='That file could not be imported ('+(err&&err.message||'invalid JSON')+').'}});
const fr=$('front');
fr.addEventListener('dragover',e=>{e.preventDefault();fr.classList.add('drag')});
fr.addEventListener('dragleave',()=>fr.classList.remove('drag'));
fr.addEventListener('drop',async e=>{e.preventDefault();fr.classList.remove('drag');const f=[...e.dataTransfer.files].find(x=>x.type.startsWith('image/'));if(f){IMG.art=await loadImg(f);render()}});


let downloads=null,sample=null;const st=$('status');
const slug=()=>(S.title||'cover').replace(/[^\w]+/g,' ').trim().replace(/\s+/g,'-');
$('exp').addEventListener('click',async e=>{const btn=e.target.closest('button');if(!btn)return;
  if(!downloads){st.textContent='Saving files is not available in this view.';return}
  btn.disabled=true;st.textContent='Rendering at 300 dpi…';
  try{const x=btn.dataset.x,b=S.bleed?3:0;if(x==='back-psd'||x==='front-psd'){const id=x.slice(0,-4);sync();const data=coverPsd(id,{draw:DRAW[id],dim,bleed:b,spec:resolveSpec(PLATFORM,GAME&&GAME.specOverrides),S});await downloads.save({filename:`${slug()} ${id}.psd`,data});st.textContent=`Saved a layered PSD of the ${id}.`;return}
    const cv=x==='sheet'?sheet():piece(x,x==='disc'?1:b);
    const data=await png300(cv);await downloads.save({filename:`${slug()} ${x==='sheet'?'A4 sheet':x}.png`,data});st.textContent=`Saved. ${cv.width} × ${cv.height} px at 300 dpi.`+(x==='sheet'&&!sheet.fits?' These sizes run past the printable edge of A4, so print the back and front PNGs separately.':'')}
  catch(err){st.textContent=err&&err.code==='declined'?'Save cancelled.':err&&err.code==='rate_limited'?'One moment, a save is already open.':'Could not save that file. '+(err&&err.message||'')}
  finally{btn.disabled=false}});

$('ai').addEventListener('click',async()=>{const btn=$('ai');btn.disabled=true;btn.textContent='Writing…';
  try{const out=await sample.json(`You write back-of-box copy for a fan-made PAL-style PlayStation 1 reproduction case of the game "${S.title}". Current draft for context: ${S.blurb}. Reply with JSON only: {"spine": the title in capitals, max 28 characters, "tagline": one punchy line, max 70 characters, "blurb": 55 to 85 words in the style of a 1990s PAL game box, accurate to the real game if you know it and vague rather than invented if you do not, no review quotes or awards, "features": an array of exactly 3 short lines such as player count, memory card blocks, or "English fan translation"}.`,{modelTier:'quick'});
    if(out&&typeof out==='object'){if(out.spine)S.spine=String(out.spine).slice(0,40);if(out.tagline)S.tag=String(out.tagline);if(out.blurb)S.blurb=String(out.blurb);if(Array.isArray(out.features))S.feat=out.features.slice(0,4).map(String).join('\n');fill();save();render()}}
  catch(err){if(err&&err.code==='not_granted')$('aiRow').hidden=true;else st.textContent='The AI writer is busy. Try again in a moment.'}
  finally{btn.disabled=false;btn.textContent='Write back text with AI'}});

fill();render();
if(document.fonts)Promise.all(['800 20px "Barlow Condensed"','600 20px Barlow','400 20px Barlow','500 20px Barlow','700 20px "Libre Franklin"','800 20px "Libre Franklin"','400 20px "Roboto Condensed"','700 20px "Roboto Condensed"','500 20px Caveat',`700 20px "${String(S.sf).replace(/"/g,'')}"`].map(f=>document.fonts.load(f))).then(render,render);
// Downloads are ordinary browser downloads; the AI writer is optional and stays hidden without credentials.
downloads=browserDownloads;
connectAI().then(s=>{sample=s;$('aiRow').hidden=!s});
setupGames();

// Game folders (dev server only): open games/<slug>/settings.json with its images, or save the cover part back.
function setupGames(){gamesPanel({part:'cover',status:st,
  get:()=>({platform:PLATFORM,game:{title:S.title,serial:S.serial},cover:S}),
  set:async(doc,images)=>{PLATFORM=doc.platform||'ps1-pal';GAME=doc;S={...EX,layers:[],...(doc.game&&doc.game.title!==undefined?{title:doc.game.title}:{}),...(doc.game&&doc.game.serial!==undefined?{serial:doc.game.serial}:{}),...(doc.cover||{})};if(!Array.isArray(S.layers))S.layers=[];
    for(const k of Object.keys(IMG))IMG[k]=Array.isArray(IMG[k])?[]:null;Object.assign(IMG,images.cover||{});for(const k of Object.keys(LIMG))delete LIMG[k];for(const L of S.layers)if(L.kind==='img'&&images.layers[L.id]){const img=images.layers[L.id];LIMG[L.id]={img,keyed:L.key&&L.key!=='none'?keyImage(img,L.key,+L.tol||14):null}}SEL=null;fill();save();showProps();rekey()}})}
