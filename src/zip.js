const FILES=['index.html','style.css','src/main.js','src/gl.js','src/zip.js','sw.js','manifest.json','icon-192.png','icon-512.png','vercel.json','package.json','README.md'];
const crc=d=>{let c=~0;for(const b of d){c^=b;for(let i=0;i<8;i++)c=c>>>1^(0xEDB88320&-(c&1));}return~c>>>0};
export async function downloadZip(){const parts=[],dir=[];let off=0;const le=a=>new Uint8Array(a.flatMap(([v,n])=>Array.from({length:n},(_,i)=>v>>>8*i&255)));
for(const f of FILES){const r=await fetch(f);if(!r.ok)throw Error(f);const d=new Uint8Array(await r.arrayBuffer()),n=new TextEncoder().encode(f);
const m=[[20,2],[0,2],[0,2],[0,2],[33,2],[crc(d),4],[d.length,4],[d.length,4],[n.length,2],[0,2]];
const h=le([[0x04034b50,4],...m]);parts.push(h,n,d);dir.push(le([[0x02014b50,4],[20,2],...m,[0,2],[0,2],[0,2],[0,4],[off,4]]),n);off+=h.length+n.length+d.length;}
const size=dir.reduce((s,a)=>s+a.length,0),end=le([[0x06054b50,4],[0,4],[FILES.length,2],[FILES.length,2],[size,4],[off,4],[0,2]]);
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([...parts,...dir,end],{type:'application/zip'}));a.download='skybound.zip';a.click();}
