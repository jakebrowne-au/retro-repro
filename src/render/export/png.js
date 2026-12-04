// Moved verbatim from legacy/ps1-cover-builder.html. Only imports and exports were added.
// PNG with a pHYs chunk so it opens at 300 dpi (11811 px/m).

export const CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
export function crc(u){let c=0xFFFFFFFF;for(const x of u)c=CRC[(c^x)&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
export async function png300(cv){const blob=await new Promise(r=>cv.toBlob(r,'image/png'));const u=new Uint8Array(await blob.arrayBuffer());
  for(let i=8;i<u.length-8;){const len=new DataView(u.buffer).getUint32(i);const type=String.fromCharCode(...u.subarray(i+4,i+8));if(type==='pHYs')return u;if(type==='IDAT')break;i+=12+len}
  const ch=new Uint8Array(21),dv=new DataView(ch.buffer);dv.setUint32(0,9);ch.set([112,72,89,115],4);dv.setUint32(8,11811);dv.setUint32(12,11811);ch[16]=1;dv.setUint32(17,crc(ch.subarray(4,17)));
  const out=new Uint8Array(u.length+21);out.set(u.subarray(0,33));out.set(ch,33);out.set(u.subarray(33),54);return out}
