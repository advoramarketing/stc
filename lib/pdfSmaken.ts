// @ts-nocheck
/* Leest de zomersmaken uit een PDF. Overgenomen uit de eerste versie van de site (De luifel), waar hij getest is
   met tabellen (datum en smaken naast elkaar), lijstjes onder elke datum en een kalender of weekrooster.
   Draait alleen in de browser van het beheerscherm. pdf.js wordt pas geladen als iemand een PDF kiest. */
import type { Dagsmaken } from "./settings";

export type Gelezen = { jaar?: number; dagen: Dagsmaken; twijfel: Record<string, string>; fout?: "geen-tekst" | "geen-datums" };
type Stuk = { s: string; x: number; y: number; w: number; h: number };

/* Krijgt per pagina de tekststukken met hun plaats, en zoekt bij elke datum van 1 juli tot en met 31 augustus de drie smaken. */
export const leesSmaken: (paginas: Stuk[][], nu: Date) => Gelezen =
(paginas,nu)=>{
 const WD='maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag|ma|di|wo|do|vr|za|zo',WN={ma:0,di:1,wo:2,do:3,vr:4,za:5,zo:6};
 const alleenWd=new RegExp(`^(${WD})[.,:]?$`,'i'),kopje=/^(datum|dag|dagen|smaak\s*\d*|smaken.*|roomijs\s*\d*|sorbets?|ijs\s*\d*|week\s*\d*.*|pagina.*|\d+\s*(\/|van)\s*\d+|\d{4}|(juli|augustus)(\s*(en|\/|-|–|&)\s*augustus)?(\s*\d{4})?)$/i;
 const D1=new RegExp(`^(?:(${WD})[.,:]?\\s+)?(\\d{1,2})(?:e|ste|de)?\\s*(juli|jul|augustus|aug)\\b\\.?\\s*(20\\d\\d)?`,'i'),D2=new RegExp(`^(?:(${WD})[.,:]?\\s+)?(\\d{1,2})\\s?[\\/.-]\\s?0?([78])(?:\\s?[\\/.-]\\s?(20\\d\\d|\\d\\d))?(?![\\d])\\.?`,'i'),D3=/^(20\d\d)-0([78])-(\d\d)/,D4=new RegExp(`^(?:(${WD})[.,:]?\\s+)?(\\d{1,2})(?![\\d.,]|\\s*(?:ste|e)\\b)`,'i');
 const knip=s=>s.replace(/^[\s:;,|–—•·-]+|[\s:;,|–—•·-]+$/g,'');
 /* 1. Tekststukken op dezelfde regel die dicht bij elkaar staan horen samen: een cel. */
 const P=paginas.map(items=>{const it=items.filter(i=>i.s.trim()).sort((a,b)=>a.y-b.y||a.x-b.x),R=[];
  for(const i of it){const r=R.find(r=>Math.abs(r.y-i.y)<Math.min(r.h,i.h)*.45);if(r)r.i.push(i);else R.push({y:i.y,h:i.h,i:[i]})}
  const C=[];for(const r of R.sort((a,b)=>a.y-b.y)){let c=null;for(const i of r.i.sort((a,b)=>a.x-b.x)){const g=c?i.x-c.x2:0;if(c&&g<i.h*.85){c.s+=(g>i.h*.12&&!/\s$/.test(c.s)&&!/^\s/.test(i.s)?' ':'')+i.s;c.x2=i.x+i.w}else C.push(c={s:i.s,x:i.x,x2:i.x+i.w,y:r.y,h:i.h})}}
  C.forEach(c=>c.s=c.s.replace(/\s+/g,' ').trim());return C});
 /* 2. Datums zoeken. Staan er geen maanden bij de dagen, dan telt het laatste maandkopje. */
 function datums(los){let mnd=0;return P.map(C=>{const uit=[];for(const c of C){let m,d;
   if(los){const k=c.s.match(/\b(juli|augustus)\b/i);if(k&&!/\d{1,2}\s*(juli|augustus)/i.test(c.s)){mnd=/juli/i.test(k[1])?7:8;uit.push(c);continue}if(mnd&&(m=c.s.match(D4))&&+m[2]>=1&&+m[2]<=31)d={w:m[1],d:+m[2],m:mnd}}
   else if(m=c.s.match(D1))d={w:m[1],d:+m[2],m:/^j/i.test(m[3])?7:8,j:+m[4]||0};else if(m=c.s.match(D2))d={w:m[1],d:+m[2],m:+m[3],j:m[4]?+m[4]+(m[4].length<3?2000:0):0};else if(m=c.s.match(D3))d={d:+m[3],m:+m[2],j:+m[1]};
   if(!d||d.d<1||d.d>31){uit.push(c);continue}
   const rest=knip(c.s.slice(m[0].length));if(D1.test(rest)||D2.test(rest)||/^(tot|t\/m|tem|en met)\b/i.test(rest)){continue}
   const b=(c.x2-c.x)*(1-rest.length/Math.max(1,c.s.length)),dc={...c,x2:c.x+b,dt:d};uit.push(dc);if(rest)uit.push({...c,s:rest,x:c.x+b+c.h*.3})}return uit})}
 let Q=datums(false);if(Q.flat().filter(c=>c.dt).length<3)Q=datums(true);
 const alle=Q.flat().filter(c=>c.dt);if(!alle.length)return{fout:P.flat().length?'geen-datums':'geen-tekst',dagen:{},twijfel:{}};
 /* 3. Het jaar: uit de PDF, anders de zomer die bij de weekdagen past, anders de eerstvolgende zomer. */
 const telt=j=>alle.reduce((n,c)=>n+(c.dt.w&&(new Date(j,c.dt.m-1,c.dt.d).getDay()+6)%7===WN[c.dt.w.slice(0,2).toLowerCase()]?1:0),0);
 const volgend=nu.getFullYear()+(nu.getMonth()>7?1:0),los=P.flat().map(c=>c.s.match(/\b(20[2-9]\d)\b/)).filter(Boolean).map(m=>+m[1]),vast=alle.map(c=>c.dt.j).filter(Boolean)[0]||los[0];
 const jaar=vast||[volgend,volgend+1,volgend-1].sort((a,b)=>telt(b)-telt(a))[0];
 const key=d=>`${jaar}-0${d.m}-${String(d.d).padStart(2,'0')}`,zin=/\s*(?:[,;|•·\/]|\s[-–—+]\s|\s&\s)\s*/;
 const dagen={},twijfel={};
 function zet(d,ruw){let f=ruw.map(knip).filter(s=>s&&!alleenWd.test(s));const k=key(d.dt);
  if(f.length<3)f=f.flatMap(s=>s.split(zin)).map(knip).filter(Boolean);
  if(f.length<3)f=f.flatMap(s=>s.split(/\s+en\s+/)).map(knip).filter(Boolean);
  const so=f.findIndex(s=>/\bsorbet\b/i.test(s));f=f.map(s=>knip(s.replace(/\(?\s*\b(sorbet|roomijs)\b\s*:?\s*\)?/ig,' ').replace(/\s+/g,' '))).map((s,i)=>i===so?'\u0001'+s:s).filter(s=>s&&s!=='\u0001');
  if(so>=0)f.sort((a,b)=>(a[0]==='\u0001')-(b[0]==='\u0001'));f=f.map(s=>s.replace('\u0001','')).map(s=>s[0].toUpperCase()+s.slice(1));
  if(dagen[k]&&dagen[k].some(Boolean)){if(f.length)twijfel[k]='Deze dag staat twee keer in de PDF.';if(dagen[k].filter(Boolean).length>=Math.min(3,f.length))return}
  if(f.length!==3)twijfel[k]=f.length<3?`Er ${f.length===1?'is':'zijn'} maar ${f.length} van de 3 smaken gevonden.`:'Er staan meer dan drie smaken bij deze dag.';
  dagen[k]=[f[0]||'',f[1]||'',f[2]||'']}
 /* 4. Per pagina: staan de smaken naast de datum of eronder? */
 for(const C of Q){const D=C.filter(c=>c.dt),T=C.filter(c=>!c.dt&&!kopje.test(c.s)&&!alleenWd.test(c.s));if(!D.length)continue;
  const rechts=d=>{const v=D.filter(e=>e!==d&&Math.abs(e.y-d.y)<d.h*.6&&e.x>d.x).sort((a,b)=>a.x-b.x)[0];return v?v.x-1:1e9};
  const naast=D.filter(d=>T.some(t=>Math.abs(t.y-d.y)<d.h*.6&&t.x>=d.x2-1&&t.x<rechts(d))).length>=D.length*.5;
  if(naast)for(const d of D){const kol=D.filter(e=>Math.abs(e.x-d.x)<d.h*6).sort((a,b)=>a.y-b.y),i=kol.indexOf(d),op=kol[i-1],ne=kol[i+1],st=Math.min(op?d.y-op.y:1e9,ne?ne.y-d.y:1e9),st2=st>1e8?d.h*3:st,X=rechts(d);
   const a=d.y-(op?Math.min(d.y-op.y,st2*1.6):st2)/2,z=d.y+(ne?Math.min(ne.y-d.y,st2*1.6):st2)/2,K=[];
   for(const t of T.filter(t=>t.y>a&&t.y<=z&&t.x>=d.x2-1&&t.x<X).sort((p,q)=>p.x-q.x)){const k=K.find(k=>t.x<k.x2&&t.x2>k.x);if(k){k.t.push(t);k.x=Math.min(k.x,t.x);k.x2=Math.max(k.x2,t.x2)}else K.push({x:t.x,x2:t.x2,t:[t]})}
   const F=K.sort((p,q)=>p.x-q.x).map(k=>k.t.sort((p,q)=>p.y-q.y).map(t=>t.s));zet(d,F.length===1&&F[0].length>=3?F[0]:F.map(x=>x.join(' ').replace(/- /g,'-')))}
  else{const M=new Map(D.map(d=>[d,[]]));for(const t of T){let best,c0=1e9;for(const d of D){if(d.y>=t.y-d.h*.3)continue;if(D.some(e=>e!==d&&e.y>d.y+1&&e.y<t.y-e.h*.3&&Math.abs(e.x-d.x)<d.h*2.5))continue;
     const c=Math.min(Math.abs(t.x-d.x),Math.abs(t.x+t.x2-d.x-d.x2)/2,Math.abs(t.x2-d.x2));if(c<c0){c0=c;best=d}}if(best)M.get(best).push(t)}
   for(const[d,l]of M){const s=[];for(const t of l.sort((a,b)=>a.y-b.y||a.x-b.x)){if(s.length&&l.length>3&&(/^[a-zà-ÿ(]/.test(t.s)||/(-|\bmet|\ben)$/.test(s[s.length-1])))s[s.length-1]=(s[s.length-1]+' '+t.s).replace(/- /,'-');else s.push(t.s)}zet(d,s)}}}
 return{jaar,dagen,twijfel}}
;

const PDF = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/";
const script = (u: string, h: string) =>
  new Promise<void>((ok, nok) => {
    const s = document.createElement("script");
    s.src = u;
    s.integrity = h;
    s.crossOrigin = "anonymous";
    s.onload = () => ok();
    s.onerror = () => nok(Error("net"));
    document.head.append(s);
  });
let klaar: Promise<void> | null = null;
const lib = () =>
  (klaar ||= script(PDF + "pdf.min.js", "sha512-q+4liFwdPC/bNdhUpZx6aXDx/h77yEQtn4I1slHydcbZK34nLaR3cAeYSJshoxIOq3mjEf7xJE8YWIUHMn+oCQ==")
    .then(() => script(PDF + "pdf.worker.min.js", "sha512-BbrZ76UNZq5BhH7LL7pn9A4TKQpQeNCHOo65/akfelcIBbcVvYWOFQKPXIrykE3qZxYjmDX573oa4Ywsc7rpTw=="))
    .catch((e) => {
      klaar = null;
      throw e;
    }));

/* Opent de PDF en geeft de gevonden smaken per datum terug. */
export async function leesPdf(buf: Uint8Array, nu: Date): Promise<Gelezen> {
  await lib();
  const pdfjsLib = (window as any).pdfjsLib;
  const doc = await pdfjsLib.getDocument({ data: buf, isEvalSupported: false }).promise;
  const P: Stuk[][] = [];
  for (let n = 1; n <= Math.min(doc.numPages, 80); n++) {
    const p = await doc.getPage(n),
      v = p.getViewport({ scale: 1 }),
      t = await p.getTextContent();
    P.push(
      t.items
        .filter((i: any) => i.str)
        .map((i: any) => {
          const m = pdfjsLib.Util.transform(v.transform, i.transform),
            h = Math.hypot(m[2], m[3]) || i.height || 10;
          return { s: i.str, x: m[4], y: m[5], w: i.width, h };
        })
    );
  }
  doc.destroy();
  return leesSmaken(P, nu);
}
