// Manual maker editor. The UI code is moved verbatim from legacy/ps1-manual-maker.html; the page renderers,
// PDF imposition and settings migrations now live in shared modules (see docs/architecture.md).
import { EXAMPLE, TYPES } from '../../schema/manual-defaults.js';
import { SCHEMA, migrate, manualSettings } from '../../schema/migrate.js';
import { getPlatform, resolveSpec } from '../../platforms.js';
import { bindManual, uid, num, dims as dimsR, col, items, flag } from '../../render/manual/state.js';
import { drawPage as drawPageR, paged } from '../../render/manual/pages.js';
import { buildManualPdf } from '../../render/export/manual-pdf.js';
import { downloads as browserDownloads } from '../downloads.js';
import { connectAI } from '../ai.js';
import { gamesPanel } from '../games.js';

const $=id=>document.getElementById(id);
let B;try{B=JSON.parse(localStorage.getItem('ps1man')||'null')}catch(e){}
if(!B||!Array.isArray(B.pages))B=JSON.parse(JSON.stringify(EXAMPLE));
B.pages.forEach(p=>{p.id=p.id||uid()});
let CUR=0;const PIMG={};
let PLATFORM='ps1-pal',GAME=null;
// sync() hands the shared page renderers the current booklet, pictures and platform before each draw.
const sync=()=>{const p=getPlatform(PLATFORM);bindManual({B,PIMG,spec:resolveSpec(PLATFORM,GAME&&GAME.specOverrides),coverPage:p.manual.coverPage})};
const drawPage=(...a)=>{sync();return drawPageR(...a)};
const dims=()=>{sync();return dimsR()};
function save(){try{localStorage.setItem('ps1man',JSON.stringify(B))}catch(e){}}















function renderMain(){const cv=$('page'),[W,H]=dims(),css=cv.clientWidth||400,dpr=Math.min(devicePixelRatio||1,2),k=css*dpr/W;cv.width=Math.round(W*k);cv.height=Math.round(H*k);
  const over=drawPage(cv.getContext('2d'),B.pages[CUR],CUR,k,true);$('pgLbl').textContent=`Page ${CUR+1} of ${B.pages.length}`;
  const n=B.pages.length;$('warn').textContent=over?'This page has more text than fits. Shorten it or split it across two pages.':n%4?`The booklet has ${n} pages. Printing needs a multiple of 4, so ${4-n%4} notes page${4-n%4>1?'s':''} will be added before the back cover.`:''}
function renderBook(){const bk=$('book');bk.textContent='';const[W,H]=dims(),n=B.pages.length,groups=[[0]];for(let i=1;i<n;i+=2)groups.push(i+1<n?[i,i+1]:[i]);
  for(const g of groups){const d=document.createElement('div');d.className='spread';for(const i of g){const cv=document.createElement('canvas'),k=144/W;cv.width=Math.round(W*k);cv.height=Math.round(H*k);
    drawPage(cv.getContext('2d'),B.pages[i],i,k,false);cv.title=`Page ${i+1}: ${B.pages[i].title||''}`;if(i===CUR)cv.className='on';cv.onclick=()=>{CUR=i;fillPage();renderAll()};d.appendChild(cv)}bk.appendChild(d)}}
let raf=0,bt=0;function renderAll(){cancelAnimationFrame(raf);raf=requestAnimationFrame(renderMain);clearTimeout(bt);bt=setTimeout(renderBook,250)}
new ResizeObserver(()=>renderAll()).observe($('page'));

const BK=['title','accent','accent2','serial','pw','ph','trim','notes'];
function fillBook(){for(const k of BK){const el=$(k);if(el.type==='checkbox')el.checked=!!B[k];else el.value=B[k]??''}}
function fillPage(){const pg=B.pages[CUR];$('pType').value=pg.type;$('pTitle').value=pg.title||'';$('pBody').value=pg.body||'';$('pItems').value=pg.items||'';$('pImgPos').value=pg.imgPos||'bottom';$('pCaption').value=pg.caption||'';
  $('pDrop').checked=flag(pg,'dropcap');$('pBul').checked=flag(pg,'bullets');$('pBand').checked=pg.band!==false;
  const t=pg.type;$('bodyL').hidden=['cover','notes','entries','contents'].includes(t);$('itemsL').hidden=!(t==='controls'||t==='entries');$('itemImgL').hidden=t!=='entries';$('picL').hidden=t!=='text';$('bandL').hidden=t!=='cover';
  $('pImg').value='';$('pImgs').value='';$('pItemImgs').value=''}
$('f').addEventListener('submit',e=>e.preventDefault());
$('f').addEventListener('input',e=>{const el=e.target,id=el.id;
  if(BK.includes(id)){B[id]=el.type==='checkbox'?el.checked:el.value}
  else{const pg=B.pages[CUR],m={pType:'type',pTitle:'title',pBody:'body',pItems:'items',pImgPos:'imgPos',pCaption:'caption'},cb={pDrop:'dropcap',pBul:'bullets',pBand:'band'};
    if(cb[id])pg[cb[id]]=el.checked;else if(m[id]){pg[m[id]]=el.value;if(id==='pType')fillPage()}else return}
  save();renderAll()});
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>res(im);im.onerror=rej;im.src=u})}
const one=(id,key)=>$(id).addEventListener('change',async e=>{const f=e.target.files[0];if(f){PIMG[key()]=await loadImg(f);renderAll()}});
one('coverFile',()=>'cover');one('logoFile',()=>'logo');one('markFile',()=>'mark');one('pImg',()=>B.pages[CUR].id);
$('pImgs').addEventListener('change',async e=>{const pg=B.pages[CUR],fs=[...e.target.files].slice(0,3);if(!fs.length)return;const ims=await Promise.all(fs.map(loadImg));
  [pg.id,pg.id+':s1',pg.id+':s2'].forEach((key,i)=>{if(ims[i])PIMG[key]=ims[i];else delete PIMG[key]});renderAll()});
$('pItemImgs').addEventListener('change',async e=>{const pg=B.pages[CUR];const ims=await Promise.all([...e.target.files].map(loadImg));ims.forEach((im,i)=>PIMG[pg.id+':'+i]=im);renderAll()});
$('prev').onclick=()=>{if(CUR>0){CUR--;fillPage();renderAll()}};$('next').onclick=()=>{if(CUR<B.pages.length-1){CUR++;fillPage();renderAll()}};
$('addPg').onclick=()=>{B.pages.splice(CUR+1,0,{id:uid(),type:'text',title:'New page',body:''});CUR++;save();fillPage();renderAll()};
$('delPg').onclick=()=>{if(B.pages.length<2)return;B.pages.splice(CUR,1);CUR=Math.min(CUR,B.pages.length-1);save();fillPage();renderAll()};
$('upPg').onclick=()=>{if(CUR>0){B.pages.splice(CUR-1,0,B.pages.splice(CUR,1)[0]);CUR--;save();renderAll()}};
$('downPg').onclick=()=>{if(CUR<B.pages.length-1){B.pages.splice(CUR+1,0,B.pages.splice(CUR,1)[0]);CUR++;save();renderAll()}};
$('reset').onclick=()=>{B=JSON.parse(JSON.stringify(EXAMPLE));B.pages.forEach(p=>p.id=uid());CUR=0;save();fillBook();fillPage();renderAll()};

let downloads=null,sample=null;const st=$('status');
const slug=()=>(B.title||'manual').replace(/[^\w]+/g,' ').trim().replace(/\s+/g,'-');
async function exportPdf(mode,btn){if(!downloads){st.textContent='Saving files is not available in this view.';return}
  btn.disabled=true;st.textContent='Rendering pages at 300 dpi…';await new Promise(r=>setTimeout(r,30));
  try{sync();const out=await buildManualPdf(mode,{B,status:t=>{st.textContent=t}});if(out.error){st.textContent=out.error;return}
    await downloads.save({filename:`${slug()} manual ${mode==='print'?'print':'reading'}.pdf`,data:out.data});st.textContent=`Saved a ${out.N}-page ${mode==='print'?'print-ready booklet':'reading copy'}.`}
  catch(err){st.textContent=err&&err.code==='declined'?'Save cancelled.':'Could not save the PDF. '+(err&&err.message||'')}finally{btn.disabled=false}}
$('expPrint').onclick=e=>exportPdf('print',e.currentTarget);$('expRead').onclick=e=>exportPdf('read',e.currentTarget);

// settings as JSON: a schema 3 game file (src/schema/migrate.js) with the booklet as its manual part
function cleanSettings(o){if(!o||typeof o!=='object'||!Array.isArray(o.pages)||!o.pages.length||o.pages.length>200)throw new Error('That file has no pages list.');
  const s=(v,n=20000)=>typeof v==='string'?v.slice(0,n):typeof v==='number'?String(v):'',seen=new Set();
  const pages=o.pages.map(p=>{if(!p||typeof p!=='object')throw new Error('A page in that file is not valid.');let id=typeof p.id==='string'&&/^[\w-]{1,40}$/.test(p.id)&&!seen.has(p.id)?p.id:uid();seen.add(id);
    const q={id,type:TYPES.includes(p.type)?p.type:'text',title:s(p.title,200),body:s(p.body),items:s(p.items),imgPos:p.imgPos==='top'?'top':'bottom',caption:s(p.caption,500)};
    if(typeof p.dropcap==='boolean')q.dropcap=p.dropcap;if(typeof p.bullets==='boolean')q.bullets=p.bullets;if(p.numerals===true)q.numerals=true;if(p.band===false)q.band=false;for(const k of['capture','tickets','ticketsTitle','sticker','stickerNote','scene','board','cycle','props'])if(typeof p[k]==='string'&&p[k])q[k]=s(p[k],200);return q});
  return{title:s(o.title,200),serial:s(o.serial,60),accent:col(o.accent,'#c8202e'),accent2:col(o.accent2,'#4a2c20'),pw:String(num(o.pw,123)),ph:String(num(o.ph,125)),trim:!!o.trim,notes:s(o.notes,60000),pages,...(['picnic','quest','ark','blueprint','raid','storybook','thunder','system','parodius'].includes(o.theme)?{theme:o.theme}:{})}}
$('expJson').onclick=async e=>{if(!downloads){st.textContent='Saving files works when this page is opened in claude.ai or the Claude app.';return}const btn=e.currentTarget;btn.disabled=true;
  try{const o={title:B.title,serial:B.serial,accent:B.accent,accent2:B.accent2,pw:B.pw,ph:B.ph,trim:!!B.trim,notes:B.notes,pages:B.pages,...(B.theme?{theme:B.theme}:{})};
    await downloads.save({filename:`${slug()} manual settings.json`,data:new TextEncoder().encode(JSON.stringify({schema:SCHEMA,platform:PLATFORM,game:{title:B.title,serial:B.serial},manual:o},null,1)).buffer});st.textContent='Saved the settings file. Pictures are not included; add them again after importing.'}
  catch(err){st.textContent=err&&err.code==='declined'?'Save cancelled.':'Could not save the settings file.'}finally{btn.disabled=false}};
$('impJson').onclick=()=>$('impFile').click();
$('impFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>2e6)throw new Error('That file is too large to be a settings file.');const doc=migrate(JSON.parse(await f.text()));if(!doc.manual)throw new Error('It has no manual settings.');const nb=cleanSettings(manualSettings(doc));PLATFORM=doc.platform||'ps1-pal';GAME=doc;B=nb;CUR=0;save();fillBook();fillPage();renderAll();st.textContent=`Imported ${B.pages.length} pages from ${f.name}.`}
  catch(err){st.textContent='Could not import that file. '+(err instanceof SyntaxError?'It is not valid JSON.':err&&err.message||'')}});

const SHAPE='Each page is {"type": "text" | "controls" | "entries", "title": short heading, "body": paragraphs separated by a blank line (text and controls pages, at most 120 words), "items": array of [name, description] pairs (controls: button name such as Square, Triangle, Circle, Cross, L1, L2, R1, R2, D-pad, Start, Select, with its action; entries: at most 5, each description at most 28 words)}.';
function toPage(o){return{id:uid(),type:['text','controls','entries'].includes(o.type)?o.type:'text',title:String(o.title||''),body:String(o.body||''),items:Array.isArray(o.items)?o.items.map(a=>Array.isArray(a)?a.map(String).join(' | '):String(a)).join('\n'):''}}
$('aiDraft').onclick=async e=>{const btn=e.currentTarget;if(!String(B.notes).trim()){st.textContent='Paste some reference notes first.';return}btn.disabled=true;btn.textContent='Drafting…';
  try{const out=await sample.json(`You are writing a fan-made PAL-style instruction manual for the PlayStation game "${B.title}". Use only facts found in the reference notes below, and write fresh, friendly 1990s manual copy in your own words rather than copying sentences. Do not invent menu names, characters or numbers that the notes do not support. Return JSON {"pages": [...]}. ${SHAPE} Include, in this order: Story, Getting started, Controls, then two to five more pages such as weapons, items, scoring and tips. Do not include a cover, health warning, contents, credits, notes page or back cover.\n\nReference notes:\n${String(B.notes).slice(0,14000)}`,{modelTier:'default'});
    const pages=out&&Array.isArray(out.pages)?out.pages.map(toPage):[];if(!pages.length)throw new Error('empty');
    const keep=B.pages.filter(p=>['cover','warning','contents'].includes(p.type)||p.title==='Before you play'),tail=B.pages.filter(p=>['notes','credits','back'].includes(p.type));
    B.pages=[...keep,...pages,...tail];CUR=Math.min(CUR,B.pages.length-1);save();fillPage();renderAll();st.textContent=`Drafted ${pages.length} pages. Read each one and correct anything the notes got wrong.`}
  catch(err){st.textContent=err&&err.code==='not_granted'?'AI drafting is turned off for this page.':'The AI could not draft the manual just now. Try again in a moment.'}
  finally{btn.disabled=false;btn.textContent='Draft the whole manual'}};
$('aiOne').onclick=async e=>{const btn=e.currentTarget,pg=B.pages[CUR];btn.disabled=true;btn.textContent='Rewriting…';
  try{const out=await sample.json(`Rewrite one page of a fan-made PAL-style instruction manual for the PlayStation game "${B.title}". Current page as JSON: ${JSON.stringify({type:pg.type,title:pg.title,body:pg.body,items:items(pg)})}. Request: ${$('pAsk').value||'tighten the copy and make it read like a 1990s manual'}. Stay accurate to the current page and these reference notes, in your own words: ${String(B.notes).slice(0,6000)}. Return JSON for the single page. ${SHAPE}`,{modelTier:'default'});
    if(out&&typeof out==='object'){const np=toPage({...out,type:out.type||pg.type});if(!['text','controls','entries'].includes(pg.type)){np.type=pg.type;np.items=pg.items||''}np.id=pg.id;for(const k of['imgPos','caption','dropcap','bullets','band'])if(k in pg)np[k]=pg[k];B.pages[CUR]=np;save();fillPage();renderAll()}}
  catch(err){st.textContent='The AI could not rewrite that page just now.'}finally{btn.disabled=false;btn.textContent='Rewrite with AI'}};

fillBook();fillPage();renderAll();
if(document.fonts)Promise.all(['800 20px "Libre Franklin"','400 20px Archivo','600 20px Archivo','400 20px "Lilita One"','400 20px "Roboto Condensed"'].map(f=>document.fonts.load(f))).then(renderAll,renderAll);
// Downloads are ordinary browser downloads; the AI drafting is optional and stays hidden without credentials.
downloads=browserDownloads;
connectAI().then(s=>{sample=s;$('aiAll').hidden=!s;$('aiPage').hidden=!s});
setupGames();

// Game folders (dev server only): open games/<slug>/settings.json with its pictures, or save the manual part back.
function setupGames(){gamesPanel({part:'manual',status:st,
  get:()=>({platform:PLATFORM,game:{title:B.title,serial:B.serial},manual:B}),
  set:async(doc,images)=>{PLATFORM=doc.platform||'ps1-pal';GAME=doc;B=cleanSettings(manualSettings(doc));for(const k of Object.keys(PIMG))delete PIMG[k];Object.assign(PIMG,images.manual||{});CUR=0;save();fillBook();fillPage();renderAll()}})}
