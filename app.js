/* Osia Atelier - app.js (loaded by index.html). Talks to Api.gs through window.OSIA_API. */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=p=>1-Math.pow(1-p,3);
const SIZES={'16:9':[1280,720],'9:16':[720,1280],'1:1':[720,720]};
const FILTERS=[['','Original'],['grayscale(1)','Mono'],['sepia(.8)','Sepia'],['saturate(1.35) contrast(1.08)','Vivid'],['sepia(.22) saturate(1.2) hue-rotate(-8deg)','Warm'],['hue-rotate(10deg) saturate(1.1) brightness(1.03)','Cool'],['contrast(1.15) saturate(.85) sepia(.15)','Cinema'],['contrast(1.25) saturate(.7) brightness(.92)','Drama'],['sepia(.35) saturate(1.5) brightness(1.06) hue-rotate(-12deg)','Golden'],['grayscale(1) contrast(1.35) brightness(.95)','Noir'],['saturate(.6) brightness(1.08) contrast(.92)','Faded']];
const THEMES=[['atelier','Atelier','#233a66'],['noir','Noir','#cdb27a'],['orchid','Orchid','#5b2a6e'],['neon','Midnight Neon','#22d3ee'],['rose','Rose Gold','#b76e79']];
const BGS=[['Ocean',['#2f5d8a','#16264a'],'#ffffff'],['Sunset',['#f6b38a','#c4637f','#3b2a6b'],'#ffffff'],['Midnight',['#0b0d12','#2a3350'],'#f1e7c8'],['Forest',['#2f9c76','#0c3a2c'],'#ffffff'],['Gold',['#e7d29c','#7a5a22'],'#1d1608'],['Clean',['#ffffff','#dfe5f0'],'#1b2231'],['Obsidian Gold',['#050507','#171309','#0b0b10'],'#f6eed8'],['Champagne',['#f4e9d3','#d8bf8f'],'#2a1d08'],['Royal Plum',['#3a1646','#0b0414'],'#f7e9ff']];
const FONTS=[['Manrope','Clean'],['Newsreader','Serif'],['Montserrat','Bold'],['Bebas Neue','Poster'],['Pacifico','Script'],['Cormorant Garamond','Elegant'],['Playfair Display','Display'],['Cinzel','Cinema']];
const FW={'Manrope':700,'Newsreader':600,'Montserrat':700,'Bebas Neue':400,'Pacifico':400,'Cormorant Garamond':600,'Playfair Display':600,'Cinzel':600};
const STYLES=[['plain','Outline'],['box','Box'],['glow','Glow'],['shadow','Shadow']];
const ANIMS=[['fade','Fade in'],['slide','Slide up'],['pop','Pop'],['type','Typewriter'],['none','None']];
const POSS=[['bot','Bottom'],['mid','Middle'],['top','Top']];
const TSIZES=[['s','Small'],['m','Medium'],['l','Large'],['xl','Huge']];
const TCOLS=[['white','White'],['gold','Gold'],['dark','Dark'],['red','Red'],['cyan','Cyan']];
const KBS=[['','Use global setting'],['zoom','Slow zoom in'],['zoomout','Slow zoom out'],['panl','Pan left'],['panr','Pan right'],['still','Still']];
const COL_MAX=6;
const gridR=(c,r)=>{const o=[];for(let j=0;j<r;j++)for(let i=0;i<c;i++)o.push([i/c,j/r,1/c,1/r]);return o};
const COLL={
  2:[['Side by side',gridR(2,1)],['Stacked',gridR(1,2)]],
  3:[['1 big, 2 small',[[0,0,.6,1],[.6,0,.4,.5],[.6,.5,.4,.5]]],['Big on top',[[0,0,1,.58],[0,.58,.5,.42],[.5,.58,.5,.42]]],['3 columns',gridR(3,1)],['3 rows',gridR(1,3)]],
  4:[['2 x 2 grid',gridR(2,2)],['1 big on top, 3 small',[[0,0,1,.62],[0,.62,1/3,.38],[1/3,.62,1/3,.38],[2/3,.62,1/3,.38]]],['1 big on left, 3 small',[[0,0,.62,1],[.62,0,.38,1/3],[.62,1/3,.38,1/3],[.62,2/3,.38,1/3]]],['4 columns',gridR(4,1)]],
  5:[['3 on top, 2 below (same size)',[[0,0,1/3,.5],[1/3,0,1/3,.5],[2/3,0,1/3,.5],[1/6,.5,1/3,.5],[.5,.5,1/3,.5]]],['1 big, 4 small',[[0,0,.5,1],[.5,0,.25,.5],[.75,0,.25,.5],[.5,.5,.25,.5],[.75,.5,.25,.5]]],['2 on top, 3 below',[[0,0,.5,.5],[.5,0,.5,.5],[0,.5,1/3,.5],[1/3,.5,1/3,.5],[2/3,.5,1/3,.5]]],['3 on top, 2 below',[[0,0,1/3,.5],[1/3,0,1/3,.5],[2/3,0,1/3,.5],[0,.5,.5,.5],[.5,.5,.5,.5]]]],
  6:[['3 x 2 grid',gridR(3,2)],['2 x 3 grid',gridR(2,3)],['1 big, 5 small',[[0,0,2/3,2/3],[2/3,0,1/3,1/3],[2/3,1/3,1/3,1/3],[0,2/3,1/3,1/3],[1/3,2/3,1/3,1/3],[2/3,2/3,1/3,1/3]]]]
};
const COLBG=[['Dark','#0b0d12'],['White','#ffffff'],['Soft grey','#e6e9f0'],['Gold','#e7d29c'],['Blurred photo','blur']];
const CANIMS=[[0,'All at once'],[1,'Pop in one by one'],[2,'Slide up one by one']];
const pickLayout=n=>-1; 
const CSTRETCH=1.35; 
function cellBox(it,w,h,stretch){ 
  const[ew,eh]=dimOf(it.el);if(!ew)return null;
  const rot=it.rot||0,sw=rot%180?eh:ew,sh=rot%180?ew:eh,pa=sw/sh,ca=w/h,ta=stretch?pa*clamp(ca/pa,1/CSTRETCH,CSTRETCH):pa;
  let bw=w,bh=h;if(ca>ta)bw=h*ta;else bh=w/ta;
  return[bw,bh,Math.abs(Math.log(ta/pa))];
}
function colLayoutIdx(o,w,h){
  const its=o.items,set=COLL[clamp(its.length,2,6)];
  if(o.layout>=0)return Math.min(o.layout,set.length-1);
  const m=Math.min(w,h),gp=o.gap/100*m,aw=w-2*gp,ah=h-2*gp;let best=0,bs=-1;
  set.forEach((st,li)=>{
    let sc=0;
    st[1].forEach((r,i)=>{const it=its[i];if(!it)return;const b=cellBox(it,r[2]*aw,r[3]*ah,o.fit!=='keep');if(b)sc+=b[0]*b[1]/(1+3*b[2])});
    if(sc>bs+1e-6){bs=sc;best=li}
  });
  return best;
}
const TSZ={s:.04,m:.065,l:.1,xl:.14};
const TCOL={white:['#ffffff','#000000'],gold:['#f3d98b','#000000'],dark:['#111111','#ffffff'],red:['#ff5a5f','#ffffff'],cyan:['#7ee8fa','#000000']};
const SETTING_IDS=['ratio','quality','pvq','fit','barc','preset','br','co','sa','bl','vig','cine','trans','motion','wmPos','wmSz','wmOp','wmBeat','wmSrc','wmAmt','wmAnim','wmFx','wmFxCol','wmShadow','vvol','mvol','mfadein','mfade','mduck','aeLen','pulse','bsync','bsRate','bsFx','bsAmt','sreframe','lvl','grade','gstr','glow','grain','leak','fxq'];
const LABELS=[['br','vb'],['co','vc'],['sa','vs'],['bl','vbl'],['vvol','vv'],['mvol','vm'],['gstr','vgs'],['glow','vgl'],['grain','vgn'],['leak','vlk'],['wmSz','vwsz'],['wmOp','vwop'],['wmAmt','vwam'],['bsAmt','vbsa']];
const vis=$('#cv'),vx=vis.getContext('2d',{alpha:false});


const pvc=document.createElement('canvas'),pvx=pvc.getContext('2d',{alpha:false});
const PV_SCALE=.6;
let cv=vis,cx=vx,HI=false,PLAY=false,lastDraw=0,pgLast=-1;
let sel=null,logo=null,gT=null,curClip=null,duckCur=1,recording=false;
let PH=0,PAUSED=false,seekReq=null,gtTok=0,LI=null,LO=null,LOOP=false,MK=[],JOIN=null,EDITBAR=false,DG=null; 
let exTk=null,EXHID=false,AN=null,recPeak=0,meterT=null,SAFEAUD=false,RETRYSAFE=false;
let clips=[],texts=[],musics=[],mid=0,MSEL=0,uid=0,tid=0,busy=false,abort=false,outBlob=null,AC,dest,mon,bus;
let CT=null;const PICK=new Set();
let hist=[],redo=[],hLock=false,hT,dragId=null,lastTick=0,sT,TOKEN='',gMode='',DEFAULTS=null;
const PR={ready:false,loaded:false,dirty:false,saving:false,again:false,err:'',hold:false,t:null,rt:null,pms:[],mb:false,pre:null};
const UP={q:[],run:0,act:new Set(),tot:0,dn:0,failed:[]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));


const S={br:100,co:100,sa:100,bl:0,preset:'',fit:'auto',barc:'black',trans:'none',motion:'auto',vig:false,cine:false,wmPos:'br',wmSz:14,wmOp:90,wmBeat:'off',wmSrc:'live',wmAmt:100,wmAnim:'fade',wmFx:'off',wmFxCol:'gold',wmShadow:true,mvol:70,vvol:100,mduck:false,mfadein:false,mfade:false,pulse:false,bsync:false,bsRate:'auto',bsFx:'punch',bsAmt:100,sreframe:true,lvl:true,grade:'',gstr:60,glow:0,grain:0,leak:0,fxq:'rich'};
const AUTO_TOL=.10; 
const fitFor=(sw,sh,cw,ch)=>S.fit!=='auto'?S.fit:(Math.abs(sw/sh-cw/ch)/(cw/ch)<AUTO_TOL?'cover':'blur');
const BAR_C=new WeakMap(),BAR_S=document.createElement('canvas');BAR_S.width=BAR_S.height=1;
function barFill(el){ 
  if(S.barc==='white')return'#fff';
  if(S.barc==='auto'){
    try{const v=el.tagName==='VIDEO';if(!v&&BAR_C.has(el))return BAR_C.get(el);
      const g=BAR_S.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.clearRect(0,0,1,1);g.drawImage(el,0,0,1,1);
      const d=g.getImageData(0,0,1,1).data,col=`rgb(${d[0]*.55|0},${d[1]*.55|0},${d[2]*.55|0})`;if(!v)BAR_C.set(el,col);return col}catch(e){}
  }
  return'#000';
}
const S_IDS=new Set(['br','co','sa','bl','preset','fit','barc','trans','motion','vig','cine','wmPos','wmSz','wmOp','wmBeat','wmSrc','wmAmt','wmAnim','wmFx','wmFxCol','wmShadow','mvol','vvol','mduck','mfadein','mfade','pulse','bsync','bsRate','bsFx','bsAmt','sreframe','lvl','grade','gstr','glow','grain','leak','fxq']);
function readS(){
  S.br=+$('#br').value;S.co=+$('#co').value;S.sa=+$('#sa').value;S.bl=+$('#bl').value;S.preset=$('#preset').value;
  S.fit=$('#fit').value;S.barc=$('#barc').value;$('#barc').disabled=S.fit!=='contain';S.trans=$('#trans').value;S.motion=$('#motion').value;S.vig=$('#vig').checked;S.cine=$('#cine').checked;S.wmPos=$('#wmPos').value;S.wmSz=+$('#wmSz').value;S.wmOp=+$('#wmOp').value;S.wmBeat=$('#wmBeat').value;S.wmSrc=$('#wmSrc').value;S.wmAmt=+$('#wmAmt').value;S.wmAnim=$('#wmAnim').value;S.wmFx=$('#wmFx').value;S.wmFxCol=$('#wmFxCol').value;S.wmShadow=$('#wmShadow').checked;
  S.mvol=+$('#mvol').value;S.vvol=+$('#vvol').value;S.mduck=$('#mduck').checked;S.mfadein=$('#mfadein').checked;S.mfade=$('#mfade').checked;S.pulse=$('#pulse').checked;S.bsync=$('#bsync').checked;S.bsRate=$('#bsRate').value;S.bsFx=$('#bsFx').value;S.bsAmt=+$('#bsAmt').value;S.sreframe=$('#sreframe').checked;S.lvl=$('#lvl').checked;S.grade=$('#grade').value;S.gstr=+$('#gstr').value;S.glow=+$('#glow').value;S.grain=+$('#grain').value;S.leak=+$('#leak').value;S.fxq=$('#fxq').value;
}
['input','change'].forEach(v=>document.addEventListener(v,e=>{if(e.target&&S_IDS.has(e.target.id))readS()},true));
readS();
const dimOf=el=>[el.videoWidth||el.naturalWidth||el.width||0,el.videoHeight||el.naturalHeight||el.height||0];
function setPg(f){const v=Math.round(f*500)/5;if(v!==pgLast){pgLast=v;const e=$('#pg');if(e)e.style.width=v+'%';tlFollow(f)}}


const say=(t,c='')=>{const m=$('#msg');m.textContent=t;m.className='msg '+c};
const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const total=()=>clips.reduce((a,c)=>a+c.dur,0);
/* ===== Seekable export fixer: makes MediaRecorder output behave like a normal downloaded video =====
   fragmented MP4  -> regular MP4 (moov up front, full sample tables, correct duration)
   WebM            -> WebM with Duration + Cues (keyframe index)
   No re-encoding: the original video/audio bytes are reused, so quality is untouched. */
const SKFX=(()=>{
const u8=a=>a instanceof Uint8Array?a:new Uint8Array(a);
const cat=ps=>{let n=0;for(const p of ps)n+=p.length;const o=new Uint8Array(n);let k=0;for(const p of ps){o.set(p,k);k+=p.length}return o};
const be=(v,n)=>{const o=new Uint8Array(n);for(let i=n-1;i>=0;i--){o[i]=v%256;v=Math.floor(v/256)}return o};
const rd=(b,p,n)=>{let v=0;for(let i=0;i<n;i++)v=v*256+b[p+i];return v};
const s32=v=>v>=0x80000000?v-0x100000000:v;
const u32s=arr=>{const o=new Uint8Array(arr.length*4),dv=new DataView(o.buffer);for(let i=0;i<arr.length;i++)dv.setUint32(i*4,arr[i]>>>0);return o};
const rl=arr=>{const r=[];for(const v of arr){const l=r[r.length-1];if(l&&l[0]===v)l[1]++;else r.push([v,1])}return r};
function mkReader(blob){
  const W=4194304;let ws=0,wb=null;
  return async(pos,len)=>{
    if(pos<0||pos>=blob.size)return new Uint8Array(0);
    if(len>W)return u8(await blob.slice(pos,pos+len).arrayBuffer());
    if(!wb||pos<ws||(pos+len>ws+wb.length&&ws+wb.length<blob.size)){ws=pos;wb=u8(await blob.slice(pos,Math.min(blob.size,pos+W)).arrayBuffer())}
    return wb.subarray(pos-ws,pos-ws+len);
  };
}

/* ---------- MP4 ---------- */
const tag=(b,p)=>String.fromCharCode(b[p],b[p+1],b[p+2],b[p+3]);
const tb=t=>new Uint8Array([t.charCodeAt(0),t.charCodeAt(1),t.charCodeAt(2),t.charCodeAt(3)]);
function kids(b,s,e){const r=[];let p=s;while(p+8<=e){let sz=rd(b,p,4),h=8;const t=tag(b,p+4);if(sz===1){sz=rd(b,p+8,8);h=16}else if(sz===0)sz=e-p;if(sz<h||p+sz>e)break;r.push({t,s:p,e:p+sz,h});p+=sz}return r}
const box=(t,...ps)=>{const body=cat(ps);return cat([be(body.length+8,4),tb(t),body])};
const fbox=(t,ver,fl,...ps)=>box(t,new Uint8Array([ver,(fl>>16)&255,(fl>>8)&255,fl&255]),...ps);
const sub=(b,n,t)=>kids(b,n.s+n.h,n.e).find(x=>x.t===t)||null;

async function fixMp4(blob){
  const R=mkReader(blob),N=blob.size;
  let pos=0;const top=[];
  while(pos+8<=N){
    const h=await R(pos,16);let sz=rd(h,0,4),hl=8;const t=tag(h,4);
    if(sz===1){sz=rd(h,8,8);hl=16}else if(sz===0)sz=N-pos;
    if(sz<hl||pos+sz>N)break;
    top.push({t,s:pos,e:pos+sz,h:hl});pos+=sz;
  }
  const moov=top.find(x=>x.t==='moov'),moofs=top.filter(x=>x.t==='moof');
  if(!moov||!moofs.length)return null;                       // already a normal MP4
  const mb=u8(await blob.slice(moov.s,moov.e).arrayBuffer());
  const mv=kids(mb,moov.h,mb.length);
  const mvhd=mv.find(x=>x.t==='mvhd');if(!mvhd)return null;
  const mts=rd(mb,mvhd.s+mvhd.h+(mb[mvhd.s+mvhd.h]?20:12),4)||1000;
  const trex={},traks=[];
  for(const c of mv){
    if(c.t==='mvex'){for(const x of kids(mb,c.s+c.h,c.e))if(x.t==='trex'){const p=x.s+x.h;trex[rd(mb,p+4,4)]={dur:rd(mb,p+12,4),size:rd(mb,p+16,4),flags:rd(mb,p+20,4)}}}
    else if(c.t==='trak'){
      const tkhd=sub(mb,c,'tkhd'),mdia=sub(mb,c,'mdia');if(!tkhd||!mdia)continue;
      const mdhd=sub(mb,mdia,'mdhd'),hdlr=sub(mb,mdia,'hdlr'),minf=sub(mb,mdia,'minf'),stbl=minf&&sub(mb,minf,'stbl'),stsd=stbl&&sub(mb,stbl,'stsd');
      if(!mdhd||!stsd)continue;
      const tp=tkhd.s+tkhd.h,mp=mdhd.s+mdhd.h;
      traks.push({node:c,mdia,minf,stbl,tkhd,mdhd,id:rd(mb,tp+(mb[tp]?20:12),4),ts:rd(mb,mp+(mb[mp]?20:12),4)||1000,
        type:hdlr?tag(mb,hdlr.s+hdlr.h+8):'',stsd:mb.slice(stsd.s,stsd.e),S:{d:[],s:[],k:[],c:[]},chunks:[],fr:[],start:null});
    }
  }
  const tm={};traks.forEach(t=>tm[t.id]=t);
  const all=[];
  for(const mf of moofs){
    const fb=u8(await blob.slice(mf.s,mf.e).arrayBuffer());
    let lastEnd=mf.e+8;
    for(const tf of kids(fb,mf.h,fb.length)){
      if(tf.t!=='traf')continue;
      const tk=kids(fb,tf.s+tf.h,tf.e),th=tk.find(x=>x.t==='tfhd');if(!th)continue;
      let p=th.s+th.h;const fl=rd(fb,p+1,3),id=rd(fb,p+4,4),trk=tm[id];if(!trk)continue;
      const x=trex[id]||{dur:0,size:0,flags:0};let dD=x.dur,dS=x.size,dF=x.flags,base=mf.s,q=p+8;
      if(fl&1){base=rd(fb,q,8);q+=8}
      if(fl&2)q+=4;
      if(fl&8){dD=rd(fb,q,4);q+=4}
      if(fl&16){dS=rd(fb,q,4);q+=4}
      if(fl&32){dF=rd(fb,q,4);q+=4}
      const td=tk.find(y=>y.t==='tfdt');let fdts=null;
      if(td){p=td.s+td.h;fdts=fb[p]===1?rd(fb,p+4,8):rd(fb,p+4,4);if(trk.start===null)trk.start=fdts}
      const fr0=trk.S.d.length;
      for(const tr of tk){
        if(tr.t!=='trun')continue;
        p=tr.s+tr.h;const ver=fb[p],tf2=rd(fb,p+1,3),n=rd(fb,p+4,4);q=p+8;let abs=lastEnd;
        if(tf2&1){abs=base+s32(rd(fb,q,4));q+=4}
        let ff=null;if(tf2&4){ff=rd(fb,q,4);q+=4}
        const first=trk.S.d.length;let bytes=0;
        for(let i=0;i<n;i++){
          let d=dD,s=dS,f=dF,c=0;
          if(tf2&0x100){d=rd(fb,q,4);q+=4}
          if(tf2&0x200){s=rd(fb,q,4);q+=4}
          if(tf2&0x400){f=rd(fb,q,4);q+=4}else if(i===0&&ff!==null)f=ff;
          if(tf2&0x800){c=rd(fb,q,4);if(ver===1)c=s32(c);q+=4}
          trk.S.d.push(d);trk.S.s.push(s);trk.S.k.push(!(f&0x10000));trk.S.c.push(c);bytes+=s;
        }
        const ch={n,abs,bytes,trk,first};trk.chunks.push(ch);all.push(ch);lastEnd=abs+bytes;
      }
      trk.fr.push({dts:fdts,first:fr0,n:trk.S.d.length-fr0});
    }
  }
  const use=traks.filter(t=>t.S.d.length);
  if(!use.length)return null;
  for(const t of use){                       // repair sample durations from fragment start times (tfdt)
    const D=t.S.d,F=t.fr;
    for(let j=0;j<F.length;j++){
      const f=F[j];if(!f.n)continue;
      let act=0;for(let i=f.first;i<f.first+f.n;i++)act+=D[i];
      const nx=F[j+1];
      if(nx&&nx.dts!==null&&f.dts!==null){
        const exp=nx.dts-f.dts;
        if(exp>0&&act===0){const b=Math.floor(exp/f.n);for(let i=f.first;i<f.first+f.n;i++)D[i]=b;D[f.first+f.n-1]+=exp-b*f.n}
      }else if(act===0){const prev=D.slice(0,f.first).filter(v=>v>0);const m=prev.length?prev[prev.length-1]:1;for(let i=f.first;i<f.first+f.n;i++)D[i]=m}
    }
  }
  // new layout: ftyp + moov + mdat(chunks in original order)
  all.sort((a,b)=>a.abs-b.abs);
  let tot=0;for(const ch of all){ch.no=tot;tot+=ch.bytes}
  const ftyp=box('ftyp',tb('isom'),be(512,4),tb('isom'),tb('iso2'),tb('avc1'),tb('mp41'));
  // timing
  const mins=Math.min(...use.map(t=>(t.start||0)/t.ts));
  for(const t of use){
    const dur=t.S.d.reduce((a,b)=>a+b,0);
    t.mdur=Math.round(dur/t.ts*mts);t.delay=Math.max(0,(t.start||0)/t.ts-mins);t.tdur=t.mdur+Math.round(t.delay*mts);t.dur=dur;
  }
  const mdur=Math.max(...use.map(t=>t.tdur));
  const patch=(node,kind,val)=>{const c=mb.slice(node.s,node.e),p=node.h,v=c[p],o=kind==='t'?(v?28:20):(v?24:16);if(v)c.set(be(val,8),p+o);else c.set(be(Math.min(val,0xFFFFFFFF),4),p+o);return c};
  const stblOf=(t,base)=>{
    const S=t.S,n=S.d.length,parts=[t.stsd];
    const a=rl(S.d);parts.push(fbox('stts',0,0,be(a.length,4),u32s(a.flatMap(([v,c])=>[c,v]))));
    if(t.type==='vide'&&S.k.some(k=>!k)){const ks=[];S.k.forEach((k,i)=>{if(k)ks.push(i+1)});parts.push(fbox('stss',0,0,be(ks.length,4),u32s(ks)))}
    if(S.c.some(v=>v!==0)){const neg=S.c.some(v=>v<0),b=rl(S.c);parts.push(fbox('ctts',neg?1:0,0,be(b.length,4),u32s(b.flatMap(([v,c])=>[c,v<0?v+0x100000000:v]))))}
    const sc=[];let prev=-1;t.chunks.forEach((ch,i)=>{if(ch.n!==prev){sc.push(i+1,ch.n,1);prev=ch.n}});
    parts.push(fbox('stsc',0,0,be(sc.length/3,4),u32s(sc)));
    parts.push(fbox('stsz',0,0,be(0,4),be(n,4),u32s(S.s)));
    parts.push(fbox('stco',0,0,be(t.chunks.length,4),u32s(t.chunks.map(ch=>base+ch.no))));
    return box('stbl',...parts);
  };
  const build=base=>{
    const out=[];
    for(const c of mv){
      if(c.t==='mvex')continue;
      if(c.t==='mvhd'){out.push(patch(c,'m',mdur));continue}
      if(c.t==='trak'){
        const t=use.find(x=>x.node===c);if(!t)continue;
        const tp=[];
        for(const k of kids(mb,c.s+c.h,c.e)){
          if(k.t==='edts')continue;
          if(k.t==='tkhd'){tp.push(patch(k,'t',t.tdur));
            if(t.delay>0.001)tp.push(box('edts',fbox('elst',0,0,be(2,4),be(Math.round(t.delay*mts),4),be(0xFFFFFFFF,4),be(0x00010000,4),be(t.mdur,4),be(0,4),be(0x00010000,4))));continue}
          if(k.t==='mdia'){
            const mp=[];
            for(const m of kids(mb,k.s+k.h,k.e)){
              if(m.t==='mdhd'){mp.push(patch(m,'m',t.dur));continue}
              if(m.t==='minf'){
                const fp=[];
                for(const f of kids(mb,m.s+m.h,m.e))fp.push(f.t==='stbl'?stblOf(t,base):mb.slice(f.s,f.e));
                mp.push(box('minf',...fp));continue}
              mp.push(mb.slice(m.s,m.e));
            }
            tp.push(box('mdia',...mp));continue}
          tp.push(mb.slice(k.s,k.e));
        }
        out.push(box('trak',...tp));continue}
      out.push(mb.slice(c.s,c.e));
    }
    return box('moov',...out);
  };
  const m0=build(0),start=ftyp.length+m0.length+8;
  if(start+tot>0xFFFFFFF0)return null;
  const moovB=build(start);
  const parts=[ftyp,moovB,cat([be(tot+8,4),tb('mdat')])];
  for(const ch of all)parts.push(blob.slice(ch.abs,ch.abs+ch.bytes));
  return new Blob(parts,{type:'video/mp4'});
}

/* ---------- WebM ---------- */
const L1=new Set([0x1F43B675,0x1C53BB6B,0x1254C367,0x1549A966,0x1654AE6B,0x114D9B74,0x1043A770,0x1941A469]);
async function eh(R,p){
  const b=await R(p,16);if(b.length<2)return null;
  let il=1,m=0x80;while(il<=4&&!(b[0]&m)){il++;m>>=1}if(il>4||b.length<il+1)return null;
  const id=rd(b,0,il);let sl=1;m=0x80;while(sl<=8&&!(b[il]&m)){sl++;m>>=1}if(sl>8||b.length<il+sl)return null;
  let v=b[il]&(m-1),unk=v===m-1;
  for(let i=1;i<sl;i++){v=v*256+b[il+i];if(b[il+i]!==255)unk=false}
  return{id,hl:il+sl,size:unk?-1:v};
}
function walk(b,s,e,cb){
  let p=s;
  while(p<e){
    let il=1,m=0x80;while(il<=4&&!(b[p]&m)){il++;m>>=1}if(il>4)break;
    const id=rd(b,p,il);let sl=1;m=0x80;while(sl<=8&&!(b[p+il]&m)){sl++;m>>=1}if(sl>8)break;
    let v=b[p+il]&(m-1);for(let i=1;i<sl;i++)v=v*256+b[p+il+i];
    const ps=p+il+sl,pe=ps+v;if(pe>e)break;cb(id,p,ps,pe);p=pe;
  }
}
const vsize=n=>{let l=1;while(l<8&&n>=Math.pow(2,7*l)-1)l++;return l===8?cat([new Uint8Array([1]),be(n,7)]):be(n+Math.pow(2,7*l),l)};
const el=(idb,pl)=>cat([idb,vsize(pl.length),pl]);
const vint=(b,p)=>{let l=1,m=0x80;while(l<=8&&!(b[p]&m)){l++;m>>=1}let v=b[p]&(m-1);for(let i=1;i<l;i++)v=v*256+b[p+i];return{l,v}};

async function fixWebm(blob){
  const R=mkReader(blob),N=blob.size;
  const e0=await eh(R,0);if(!e0||e0.id!==0x1A45DFA3||e0.size<0)return null;
  const ebmlEnd=e0.hl+e0.size,sg=await eh(R,ebmlEnd);if(!sg||sg.id!==0x18538067)return null;
  const sp=ebmlEnd+sg.hl,sEnd=sg.size<0?N:Math.min(N,sp+sg.size);
  let info=null,tracks=null,vtrack=0,firstTrack=0;
  const cl=[],st={};
  let p=sp;
  while(p<sEnd){
    const h=await eh(R,p);if(!h)break;
    const ps=p+h.hl;
    if(h.id===0x1F43B675){
      const known=h.size>=0,limit=known?Math.min(sEnd,ps+h.size):sEnd,c={s:p,ps,hl:h.hl,known,tc:0,ks:[],end:ps};
      let q=ps;
      while(q<limit){
        const k=await eh(R,q);if(!k||k.size<0)break;
        if(!known&&L1.has(k.id))break;
        const kp=q+k.hl,ke=kp+k.size;if(ke>limit)break;
        if(k.id===0xE7)c.tc=rd(await R(kp,k.size),0,k.size);
        else if(k.id===0xA3||k.id===0xA0){
          let tr,rel,key,dur=0;
          if(k.id===0xA3){const b=await R(kp,8),v=vint(b,0);tr=v.v;rel=rd(b,v.l,2);if(rel>=32768)rel-=65536;key=!!(b[v.l+2]&0x80)}
          else{
            const b=u8(await blob.slice(kp,ke).arrayBuffer());key=true;
            walk(b,0,b.length,(id,s,ps2,pe)=>{
              if(id===0xA1){const v=vint(b,ps2);tr=v.v;rel=rd(b,ps2+v.l,2);if(rel>=32768)rel-=65536}
              else if(id===0xFB)key=false;
              else if(id===0x9B)dur=rd(b,ps2,pe-ps2);
            });
          }
          if(tr!==undefined){
            const t=c.tc+rel,s=st[tr]||(st[tr]={first:t,last:t,n:0,endT:0});
            if(t<s.first)s.first=t;if(t>s.last)s.last=t;s.n++;if(dur&&t+dur>s.endT)s.endT=t+dur;
            if(tr===vtrack&&key)c.ks.push({t,rp:q-ps});
            else if(!vtrack&&tr===firstTrack&&key)c.ks.push({t,rp:q-ps});
          }
        }
        q=ke;c.end=q;
      }
      if(known)c.end=limit;
      cl.push(c);p=known?Math.min(sEnd,ps+h.size):c.end;
      if(!known&&c.end<=ps)break;
      continue;
    }
    if(h.size<0)break;
    const pe=ps+h.size;if(pe>sEnd)break;
    if(h.id===0x1549A966)info={s:p,ps,e:pe};
    else if(h.id===0x1654AE6B){
      tracks={s:p,ps,e:pe};
      const b=u8(await blob.slice(ps,pe).arrayBuffer());
      walk(b,0,b.length,(id,s,ps2,pe2)=>{if(id!==0xAE)return;let num=0,type=0;
        walk(b,ps2,pe2,(i2,s3,p3,e3)=>{if(i2===0xD7)num=rd(b,p3,e3-p3);else if(i2===0x83)type=rd(b,p3,e3-p3)});
        if(!firstTrack)firstTrack=num;if(type===1&&!vtrack)vtrack=num});
    }
    p=pe;
  }
  if(!info||!tracks||!cl.length)return null;
  // duration in timecode ticks
  let D=0;
  for(const k in st){const s=st[k],step=s.n>1?(s.last-s.first)/(s.n-1):0;D=Math.max(D,s.last+step,s.endT)}
  if(!(D>0))return null;
  const ib=u8(await blob.slice(info.ps,info.e).arrayBuffer()),ip=[];
  walk(ib,0,ib.length,(id,s,ps2,pe)=>{if(id!==0x4489)ip.push(ib.subarray(s,pe))});
  const f64=new Uint8Array(8);new DataView(f64.buffer).setFloat64(0,D);
  ip.push(cat([new Uint8Array([0x44,0x89,0x88]),f64]));
  const infoEl=el(new Uint8Array([0x15,0x49,0xA9,0x66]),cat(ip));
  const trackLen=tracks.e-tracks.s;
  let nc=0;for(const c of cl)nc+=c.ks.length;
  const useFallback=nc===0;if(useFallback)nc=cl.length;
  const cuesPl=nc*29,cuesHdr=cat([new Uint8Array([0x1C,0x53,0xBB,0x6B]),vsize(cuesPl)]),cuesLen=cuesHdr.length+cuesPl;
  // clusters: new headers + positions
  let off=infoEl.length+trackLen+cuesLen;
  for(const c of cl){
    const pl=c.end-c.ps;
    c.nh=c.known?null:cat([new Uint8Array([0x1F,0x43,0xB6,0x75]),vsize(pl)]);
    c.pos=off;off+=(c.known?(c.ps-c.s):c.nh.length)+pl;
  }
  const cuePt=(t,tr,pos,rp)=>{
    const tp=cat([new Uint8Array([0xF7,0x81,tr&255]),new Uint8Array([0xF1,0x88]),be(pos,8),new Uint8Array([0xF0,0x84]),be(rp,4)]);
    return cat([new Uint8Array([0xBB,0x9B,0xB3,0x84]),be(Math.max(0,Math.round(t)),4),new Uint8Array([0xB7,0x93]),tp]);
  };
  const cuT=vtrack||firstTrack,cp=[];
  for(const c of cl){
    if(useFallback)cp.push(cuePt(c.tc,cuT,c.pos,0));
    else for(const k of c.ks)cp.push(cuePt(k.t,cuT,c.pos,k.rp));
  }
  const cues=cat([cuesHdr,...cp]);
  const segPl=off;
  const parts=[blob.slice(0,ebmlEnd),cat([new Uint8Array([0x18,0x53,0x80,0x67,1]),be(segPl,7)]),infoEl,blob.slice(tracks.s,tracks.e),cues];
  for(const c of cl){
    if(c.known)parts.push(blob.slice(c.s,c.end));
    else{parts.push(c.nh);parts.push(blob.slice(c.ps,c.end))}
  }
  return new Blob(parts,{type:'video/webm'});
}

async function makeSeekable(blob){
  try{
    const t=(blob.type||'').toLowerCase();let o=null;
    if(t.includes('mp4'))o=await fixMp4(blob);else if(t.includes('webm'))o=await fixWebm(blob);
    if(o&&o.size>=blob.size*.9)return o;
  }catch(e){try{console.warn('makeSeekable',e)}catch(_){}}
  return blob;
}
return{makeSeekable,fixMp4,fixWebm};
})();
const ext=()=>outBlob&&outBlob.type.includes('mp4')?'mp4':'webm';
const FSTACK={'Manrope':'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif','Newsreader':'Georgia,"Times New Roman",serif','Montserrat':'"Trebuchet MS","Segoe UI",Arial,sans-serif','Bebas Neue':'Impact,"Arial Narrow Bold",Haettenschweiler,sans-serif','Pacifico':'"Brush Script MT","Segoe Script","Snell Roundhand",cursive','Cormorant Garamond':'"Cormorant Garamond",Cormorant,Georgia,"Times New Roman",serif','Playfair Display':'"Playfair Display",Georgia,"Times New Roman",serif','Cinzel':'Cinzel,"Trajan Pro",Georgia,"Times New Roman",serif'};
const fontStr=(f,s)=>`${FW[f]||700} ${Math.round(s)}px ${FSTACK[f]||FSTACK.Manrope}`;
const opts=(list,v)=>list.map(([a,b])=>`<option value="${esc(a)}"${String(a)===String(v)?' selected':''}>${b}</option>`).join('');
const label=c=>c.type==='title'?(c.title.text||'Title card'):c.type==='collage'?`Collage (${c.col.items.length} photos)`:c.name;
const mk=o=>({id:++uid,rot:0,flip:false,enh:{b:100,c:100,s:100},kb:'',...o});
function clearCv(){cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height)}
function present(){if(cv!==vis){vx.imageSmoothingEnabled=true;vx.drawImage(cv,0,0,vis.width,vis.height)}}
function placeholder(){clearCv();cx.fillStyle='#7d8798';cx.textAlign='center';cx.textBaseline='alphabetic';cx.font=`500 ${Math.round(cv.height*.07)}px system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif`;cx.fillText('Add a video or image to begin',cv.width/2,cv.height/2);present()}
function setSize(){
  const[w,h]=SIZES[$('#ratio').value],k=$('#quality').value==='1080p'?1.5:1,fast=!HI&&$('#pvq').value!=='sharp';
  if(fast){vis.width=w;vis.height=h;pvc.width=Math.round(w*PV_SCALE);pvc.height=Math.round(h*PV_SCALE);cv=pvc;cx=pvx}
  else{vis.width=Math.round(w*k);vis.height=Math.round(h*k);cv=vis;cx=vx}
  clearCv();present();
}
const seekTo=(el,t)=>new Promise(r=>{if(Math.abs(el.currentTime-t)<.02)return r();let d=false;const f=()=>{if(d)return;d=true;el.removeEventListener('seeked',f);r()};el.addEventListener('seeked',f);setTimeout(f,1800);el.currentTime=t});
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrapText(g,t,maxW){const out=[];String(t).split('\n').forEach(par=>{let line='';par.split(' ').forEach(w=>{const x=line?line+' '+w:w;if(g.measureText(x).width>maxW&&line){out.push(line);line=w}else line=x});out.push(line)});return out}


const snap=()=>({sel,clips:clips.map(c=>({...c,enh:{...c.enh},title:c.title?{...c.title}:undefined,col:c.col?cloneCol(c.col):undefined})),texts:texts.map(t=>({...t})),musics:musics.map(m=>({...m}))});
function pushHist(){hist.push(snap());if(hist.length>60)hist.shift();redo=[];updHist();queueProject()}
function coalesce(){if(!hLock){pushHist();hLock=true}clearTimeout(hT);hT=setTimeout(()=>{hLock=false},900);queueProject()}
function restore(s){clips=s.clips;texts=s.texts;if(s.musics)musics=s.musics;sel=clips.some(c=>c.id===s.sel)?s.sel:(clips[0]?clips[0].id:null);renderAll()}
function undo(){if(busy||!hist.length)return;redo.push(snap());restore(hist.pop())}
function redoIt(){if(busy||!redo.length)return;hist.push(snap());restore(redo.pop())}
function updHist(){$('#bUndo').disabled=busy||!hist.length;$('#bRedo').disabled=busy||!redo.length}
$('#bUndo').onclick=undo;$('#bRedo').onclick=redoIt;


function grab(el){
  const W=64,H=36,t=document.createElement('canvas');t.width=W;t.height=H;
  const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(el,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data,L=new Uint8Array(W*H);let s=0,s2=0,sat=0;
  for(let i=0,j=0;i<d.length;i+=4,j++){const r=d[i],gg=d[i+1],b=d[i+2],y=.2126*r+.7152*gg+.0722*b;L[j]=y;s+=y;s2+=y*y;const mx=Math.max(r,gg,b);sat+=mx?(mx-Math.min(r,gg,b))/mx:0}
  const n=W*H,m=s/n/255;
  return{L,m,sd:Math.sqrt(Math.max(0,s2/n/65025-m*m)),sat:sat/n};
}
const enhFrom=g=>({b:clamp(Math.round(100*Math.pow(.46/Math.max(.08,g.m),.6)),75,145),c:clamp(Math.round(100*Math.pow(.22/Math.max(.05,g.sd),.5)),88,135),s:clamp(Math.round(100+(.38-g.sat)*90),90,130)});
async function autoEnhance(c){
  if(c.type!=='vid'&&c.type!=='img')return;
  if(c.type==='vid')await seekTo(c.el,c.start+(c.end-c.start)/2);
  c.enh=enhFrom(grab(c.el));
}
async function bestWindow(c,win){
  const D=c.srcDur,N=clamp(Math.round(D/1.5),6,24),step=D/N,sc=[];let prev=null;
  for(let i=0;i<N;i++){
    await seekTo(c.el,(i+.5)*step);
    const g=grab(c.el);let mo=0;
    if(prev){let s=0;for(let j=0;j<g.L.length;j++)s+=Math.abs(g.L[j]-prev.L[j]);mo=s/g.L.length/255}
    prev=g;sc.push(mo*3+g.sd*1.2-((g.m<.12||g.m>.92)?.6:0));
  }
  const k=clamp(Math.round(win/step),1,N);let best=-1e9,bi=0;
  for(let i=0;i+k<=N;i++){let s=0;for(let j=i;j<i+k;j++)s+=sc[j];if(s>best){best=s;bi=i}}
  const st=clamp(bi*step,0,Math.max(0,D-win));
  return[st,st+win];
}


function filterStr(c){
  
  const e=(c&&c.enh)||{b:100,c:100,s:100},bl=S.bl*cv.width/1280,b=S.br*e.b/100,k=S.co*e.c/100,sa=S.sa*e.s/100;
  const f=[S.preset,bl?`blur(${bl}px)`:'',b===100?'':`brightness(${b}%)`,k===100?'':`contrast(${k}%)`,sa===100?'':`saturate(${sa}%)`].join(' ').trim();
  return f||'none';
}
function txFx(t,d,first=false){
  const m=S.trans,o={dx:0,sc:1,wipe:1,ov:'0,0,0',a:0,fa:1,prev:false,pdx:0,lk:0};
  if(m==='none'||!(d>0)||t==null)return o;
  const T=Math.min(m==='leak'?.9:.6,d/3),pin=first?1:clamp(t/T,0,1),pout=clamp((d-t)/T,0,1); 
  if(m==='fade'||m==='white'){o.ov=m==='white'?'255,255,255':'0,0,0';o.a=1-Math.min(pin,pout)}
  else{
    const e=ease(pin);o.prev=!first; 
    if(m==='swipe'||m==='slide'){o.dx=(1-e)*cv.width;o.pdx=-e*cv.width*.3}
    if(m==='cross'||m==='leak')o.fa=e;if(m==='leak'&&!first)o.lk=Math.sin(Math.PI*pin);
    if(m==='zoom'){o.sc=1.3-.3*e;o.fa=e}
    if(m==='wipe')o.wipe=e;
  }
  return o;
}
const kbOf=c=>{const v=c.kb||S.motion;return v==='auto'?['zoom','panl','zoomout','panr'][c.id%4]:v};
const bgc=document.createElement('canvas');
/* ===== Title cards: elegant renderer (Elegant gold / Cinematic / Minimal / Classic) ===== */
const tcHex=h=>{h=String(h).replace('#','');if(h.length===3)h=h.replace(/./g,m=>m+m);const n=parseInt(h,16)||0;return[n>>16&255,n>>8&255,n&255]};
const tcRgba=(h,a)=>{const[r,g,b]=tcHex(h);return`rgba(${r},${g},${b},${+clamp(a,0,1).toFixed(3)})`};
const tcLum=h=>{const[r,g,b]=tcHex(h);return(.299*r+.587*g+.114*b)/255};
const tcMix=(a,b,t)=>{const x=tcHex(a),y=tcHex(b);return'#'+x.map((v,i)=>('0'+Math.round(v+(y[i]-v)*t).toString(16)).slice(-2)).join('')};
const tcOut4=p=>1-Math.pow(1-p,4),tcIO=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,tcSm=p=>p*p*(3-2*p);
const tcBack=p=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
const tcRnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const TACC=['#cfe2ff','#ffd9bd','#d9b872','#a6e6c9','#6b4a12','#8a6a2a','#d9b872','#8a6a22','#e9b8ff'];
const TSTYLES=[[0,'Elegant gold'],[1,'Cinematic'],[2,'Minimal'],[3,'Classic']];
const TANIM=[['rise','Letters rise'],['fade','Soft fade'],['zoom','Zoom reveal'],['track','Spread in']];
const TFONT=['Cormorant Garamond','Cinzel','Playfair Display','Newsreader'];
const TDEFAN=['rise','track','fade','fade'];
const tcSt=T=>{const s=T.st==null?0:+T.st;return s>=0&&s<=3?s:0};
let TFIT=new Map(),TCACHE=new Map();
const tcReset=()=>{TFIT=new Map();TCACHE=new Map()};
try{document.fonts.addEventListener('loadingdone',tcReset)}catch(e){}
function tcMeasure(g,s){const k=g.font+'|'+s;let v=TCACHE.get(k);if(v===undefined){v=g.measureText(s).width;if(TCACHE.size>1500)TCACHE=new Map();TCACHE.set(k,v)}return v}
const tcW=(g,s,fs,tr)=>tcMeasure(g,s)+Math.max(0,s.length-1)*tr*fs;
function tcWrap(g,t,maxW,fs,tr){
  const out=[];
  String(t).split('\n').forEach(par=>{
    let line='';
    par.split(/\s+/).filter(Boolean).forEach(w=>{const x=line?line+' '+w:w;if(line&&tcW(g,x,fs,tr)>maxW){out.push(line);line=w}else line=x});
    out.push(line);
  });
  return out.length?out:[''];
}
/* Auto-fit: shrinks the font until the text fits the width in at most maxL lines, then balances the lines. */
function tcFit(g,txt,fam,fontFn,maxW,fs,minFs,maxL,tr){
  const key=[txt,fam,Math.round(maxW),Math.round(fs),Math.round(minFs),maxL,tr].join('|'),hit=TFIT.get(key);if(hit)return hit;
  let out;
  for(;;){
    g.font=fontFn(fs);
    const lines=tcWrap(g,txt,maxW,fs,tr);
    if((lines.length<=maxL&&lines.every(l=>tcW(g,l,fs,tr)<=maxW))||fs<=minFs+.01){out={fs:fs,lines:lines};break}
    fs=Math.max(minFs,fs*.94);
  }
  if(out.lines.length>1){
    let lo=maxW*.4,hi=maxW;const n=out.lines.length;
    for(let i=0;i<9;i++){const m=(lo+hi)/2,l=tcWrap(g,txt,m,out.fs,tr);if(l.length<=n&&l.every(x=>tcW(g,x,out.fs,tr)<=m+.5))hi=m;else lo=m}
    out={fs:out.fs,lines:tcWrap(g,txt,hi,out.fs,tr)};
  }
  if(TFIT.size>300)TFIT=new Map();
  TFIT.set(key,out);return out;
}
/* One line of letter-spaced text, revealed letter by letter. o: t, t0, stg, ld, mode, fill, shine, al */
function tcLine(g,s,cx,cy,fs,tr,font,o){
  const n=s.length;if(!n)return 0;
  g.font=font;g.textAlign='left';g.textBaseline='middle';
  const gE=tcOut4(clamp((o.t-o.t0)/1.6,0,1)),sp=(tr+(o.mode==='track'?.34:.06)*(1-gE))*fs;
  const W=tcMeasure(g,s)+(n-1)*sp,left=cx-W/2;
  const pass=(fill,only)=>{
    g.fillStyle=fill;
    for(let i=0;i<n;i++){
      const ch=s[i];if(ch===' ')continue;
      const q=clamp((o.t-o.t0-i*o.stg)/o.ld,0,1);if(q<=0||(only&&q<1))continue;
      const e=tcOut4(q),x=left+(i?tcMeasure(g,s.slice(0,i)):0)+i*sp;
      o.al(only?1:e);
      if(o.mode==='zoom'&&!only){const cw=tcMeasure(g,ch),sc=1+(1-e)*.6;g.save();g.translate(x+cw/2,cy);g.scale(sc,sc);g.fillText(ch,-cw/2,0);g.restore()}
      else g.fillText(ch,x,cy+(o.mode==='rise'&&!only?(1-e)*fs*.4:0));
    }
  };
  pass(o.fill,false);
  if(o.shine!=null){
    const sx=left+W*o.shine,gw=Math.max(fs*1.2,W*.18),sg=g.createLinearGradient(sx-gw,0,sx+gw,0);
    sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.92)');sg.addColorStop(1,'rgba(255,255,255,0)');
    pass(sg,true);
  }
  return W;
}
function tcDivider(g,cx,y,len,p,acc,fs,al){
  if(p<=0)return;
  const half=len/2*tcIO(p),gp=fs*.1,d=fs*.075;
  al(1);
  if(half>gp){
    const lg=g.createLinearGradient(cx-half,0,cx+half,0);
    lg.addColorStop(0,tcRgba(acc,0));lg.addColorStop(.38,tcRgba(acc,.95));lg.addColorStop(.62,tcRgba(acc,.95));lg.addColorStop(1,tcRgba(acc,0));
    g.strokeStyle=lg;g.lineWidth=Math.max(1,fs*.013);g.beginPath();g.moveTo(cx-half,y);g.lineTo(cx-gp,y);g.moveTo(cx+gp,y);g.lineTo(cx+half,y);g.stroke();
  }
  const s=d*tcBack(clamp(p*1.4-.2,0,1));
  g.save();g.translate(cx,y);g.rotate(Math.PI/4);g.fillStyle=acc;g.fillRect(-s/2,-s/2,s,s);g.restore();
}
function tcRule(g,cx,y,len,p,acc,fs,al){
  if(p<=0)return;
  const half=len/2*tcIO(p);al(.9);
  g.strokeStyle=acc;g.lineWidth=Math.max(1,fs*.012);g.beginPath();g.moveTo(cx-half,y);g.lineTo(cx+half,y);g.stroke();
}
function tcDust(g,w,h,t,acc,n,vis){
  const u=h/720;g.save();g.fillStyle=acc;
  for(let i=0;i<n;i++){
    const r1=tcRnd(i*5+1),r2=tcRnd(i*5+2),r3=tcRnd(i*5+3),r4=tcRnd(i*5+4);
    const x=r1*w+Math.sin(t*.45+r4*6.283)*w*.014,y=(((r2*h-(.02+.05*r3)*h*t)%h)+h)%h;
    const s=(.7+2.4*r3*r3)*u,tw=.5+.5*Math.sin(t*(.8+r4*1.8)+r1*40);
    const a=vis*tw*(.2+.8*r3)*Math.sin(Math.PI*y/h);
    g.globalAlpha=clamp(a*.16,0,1);g.beginPath();g.arc(x,y,s*4,0,6.2832);g.fill();
    g.globalAlpha=clamp(a,0,1);g.beginPath();g.arc(x,y,s,0,6.2832);g.fill();
  }
  g.restore();
}
function paintTitleClassic(g,w,h,c,prog){
  const[,cols,tc]=BGS[c.title.bg]||BGS[0],gr=g.createLinearGradient(0,0,w*(.7+.5*prog),h*(1.3-.4*prog));
  cols.forEach((col,i)=>gr.addColorStop(i/(cols.length-1),col));
  g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.save();g.textAlign='center';g.textBaseline='middle';g.fillStyle=tc;
  const fs=h*.115,sf=h*.045;g.font=fontStr('Newsreader',fs);
  const lines=wrapText(g,c.title.text||'',w*.8),lh=fs*1.15,sub=(c.title.sub||'').trim();
  const bh=lines.length*lh+(sub?sf*2.2:0),y0=h/2-bh/2+(.5-prog)*h*.02;
  lines.forEach((l,i)=>g.fillText(l,w/2,y0+lh*(i+.5)));
  if(sub){g.globalAlpha=.8;g.font=fontStr('Manrope',sf);g.fillText(sub,w/2,y0+lines.length*lh+sf*1.1)}
  g.restore();
}
function paintTitle(g,w,h,c,prog,still){
  const T=c.title,st=tcSt(T);
  if(st===3){paintTitleClassic(g,w,h,c,prog);return}
  const bgi=BGS[T.bg]?+T.bg:0,cols=BGS[bgi][1],tc=BGS[bgi][2],acc=TACC[bgi]||tc,dark=tcLum(tc)>.55;
  const dur=Math.max(.5,+c.dur||3),k=clamp(dur/3.6,.4,1),rt=still?9:prog*dur;
  const t=still?30:rt/k,outA=still?1:tcSm(clamp((dur-rt)/(.6*k+.1),0,1)),pg=still?.4:clamp(prog,0,1);
  const al=a=>{g.globalAlpha=clamp(a,0,1)*outA};
  g.save();
  /* background: slow moving gradient, breathing glow, floating dust */
  const gr=g.createLinearGradient(0,0,w*(.7+.5*pg),h*(1.3-.4*pg));
  cols.forEach((col,i)=>gr.addColorStop(i/(cols.length-1),col));
  g.globalAlpha=1;g.fillStyle=gr;g.fillRect(0,0,w,h);
  const lt=still?1:tcOut4(clamp(t/1.4,0,1)),gx=w*.5+Math.sin(t*.35)*w*.04,gy=h*.46+Math.cos(t*.28)*h*.03,rg=g.createRadialGradient(gx,gy,0,gx,gy,Math.max(w,h)*.62);
  rg.addColorStop(0,tcRgba(acc,(dark?.22:.3)*lt*(.85+.15*Math.sin(t*1.3))));rg.addColorStop(.55,tcRgba(acc,.05*lt));rg.addColorStop(1,tcRgba(acc,0));
  g.fillStyle=rg;g.fillRect(0,0,w,h);
  if(st<2)tcDust(g,w,h,t,acc,st===0?38:20,lt*(dark?.9:.6));
  /* text setup (auto-fit) */
  const tf=T.f&&FSTACK[T.f]?T.f:TFONT[st],tfont=s=>fontStr(tf,s);
  const trT=[.05,.16,.02][st],raw=String(T.text||'').trim(),txt=st===1?raw.toUpperCase():raw,hasT=!!txt;
  const sub=String(T.sub||'').trim(),hasS=!!sub,upS=st!==2,stxt=upS?sub.toUpperCase():sub,trS=upS?.3:.05;
  const bf=Math.min(h*[.15,.1,.14][st],w*[.125,.082,.115][st])*(tf==='Cormorant Garamond'?1.1:tf==='Bebas Neue'?1.25:1)*clamp((+T.sz||100),40,160)/100;
  const maxW=w*.78,minM=Math.min(w,h);
  const tfit=hasT?tcFit(g,txt,tf,tfont,maxW,bf,minM*.04,3,trT):{fs:bf,lines:[]};
  const fs=tfit.fs,lh=fs*(st===1?1.22:1.1),tH=tfit.lines.length*lh;
  const sfont=s=>`500 ${Math.round(s)}px ${FSTACK.Manrope}`;
  const sfit=hasS?tcFit(g,stxt,'sub',sfont,w*.72,clamp(fs*.27,h*.024,h*.042)*clamp((+T.ssz||100),40,200)/100,minM*.022,2,trS):{fs:fs*.27,lines:[]};
  const sf=sfit.fs,slh=sf*1.7,sH=sfit.lines.length*slh;
  const mr=T.mono&&hasT?Math.min(fs*.5,h*.08):0,mg=mr?fs*.45:0,dv=hasT&&hasS,dvH=dv?fs*.2:0,g1=dv?fs*.3:0,g2=dv?fs*.3:0;
  const total=(mr?mr*2+mg:0)+tH+g1+dvH+g2+sH;
  let y=h/2-total/2-h*.008;
  /* timeline */
  const nCh=Math.max(1,txt.replace(/\s/g,'').length),an=T.an&&TANIM.some(a=>a[0]===T.an)?T.an:TDEFAN[st];
  const stg=clamp(.9/nCh,.022,.075)*(an==='fade'?.4:1),ld=an==='fade'?1.1:.9,T0=st===0?.7:.5;
  const tEnd=T0+nCh*stg+ld,dvT=Math.max(T0+.3,tEnd-.75),sT=dvT+.4,shT=tEnd+.15;
  const ph=(t-shT)%4.4,shine=!still&&dark&&t>=shT&&ph<1.5?ph/1.5*1.5-.25:null;
  /* elegant frame that draws itself */
  if(st===0){
    const m=Math.min(w,h)*.04,fp=tcIO(clamp((t-.1)/1.6,0,1)),fp2=tcIO(clamp((t-.3)/1.6,0,1)),x0=m,y0=m,x1=w-m,y1=h-m;
    const frame=(a,b,c2,d,P,p)=>{g.setLineDash([P*p,P*2]);[[1,0],[0,1]].forEach(([r])=>{const X=r?c2:a;g.beginPath();g.moveTo(w/2,b);g.lineTo(X,b);g.lineTo(X,d);g.lineTo(w/2,d);g.stroke()})};
    g.lineWidth=Math.max(1,h*.002);g.strokeStyle=acc;al(.8);frame(x0,y0,x1,y1,(x1-x0)+(y1-y0),fp);
    const m2=m*.5;g.lineWidth=Math.max(1,h*.001);al(.4);frame(x0+m2,y0+m2,x1-m2,y1-m2,(x1-x0-m)+(y1-y0-m),fp2);
    g.setLineDash([]);
    const ca=clamp((fp-.85)/.15,0,1),ds=m*.28;
    if(ca>0){al(ca*.9);g.fillStyle=acc;[[x0,y0],[x1,y0],[x0,y1],[x1,y1]].forEach(([px,py])=>{g.save();g.translate(px,py);g.rotate(Math.PI/4);g.fillRect(-ds/2,-ds/2,ds,ds);g.restore()})}
  }
  /* content (slow push-in) */
  g.save();g.translate(w/2,h/2);g.scale(1+.03*pg,1+.03*pg);g.translate(-w/2,-h/2);
  if(mr){
    const cyM=y+mr,mp=tcIO(clamp((t-.2)/1.1,0,1)),lp=tcOut4(clamp((t-.9)/.7,0,1));
    g.strokeStyle=acc;g.lineWidth=Math.max(1,fs*.014);al(.95);
    g.beginPath();g.arc(w/2,cyM,mr,-Math.PI/2,-Math.PI/2+Math.PI*2*mp);g.stroke();
    g.lineWidth=Math.max(1,fs*.008);al(.5);
    g.beginPath();g.arc(w/2,cyM,mr*.85,-Math.PI/2,-Math.PI/2-Math.PI*2*mp,true);g.stroke();
    if(lp>0){g.font=tfont(mr*1.05);g.textAlign='center';g.textBaseline='middle';g.fillStyle=acc;al(lp);g.fillText(raw.charAt(0).toUpperCase(),w/2,cyM+mr*.04+(1-lp)*mr*.25)}
    y+=mr*2+mg;
  }
  if(hasT){
    if(st===1&&dark){ /* anamorphic light streak behind the title */
      const pk=tcOut4(clamp((t-T0-.2)/.9,0,1)),a=pk*(.5*(1-clamp((t-T0-1.1)/1.6,0,1))+.16),half=w*.42*pk,yS=y+tH/2,u=h/720;
      if(half>1){
        const sg=g.createLinearGradient(w/2-half,0,w/2+half,0);
        sg.addColorStop(0,tcRgba(acc,0));sg.addColorStop(.4,tcRgba(acc,.8));sg.addColorStop(.5,'rgba(255,255,255,.95)');sg.addColorStop(.6,tcRgba(acc,.8));sg.addColorStop(1,tcRgba(acc,0));
        g.save();g.globalCompositeOperation='lighter';g.globalAlpha=clamp(a,0,1)*outA;g.fillStyle=sg;g.fillRect(w/2-half,yS-1.3*u,half*2,2.6*u);g.restore();
      }
    }
    let idx=0;
    tfit.lines.forEach((l,j)=>{
      const cyL=y+lh*(j+.5),fg=g.createLinearGradient(0,cyL-fs*.5,0,cyL+fs*.5);
      fg.addColorStop(0,st===0?tcMix(tc,'#ffffff',dark?.3:0):tc);fg.addColorStop(1,st===0?acc:st===1?tcMix(tc,acc,.35):tc);
      tcLine(g,l,w/2,cyL,fs,trT,tfont(fs),{t:t,t0:T0+idx*stg,stg:stg,ld:ld,mode:an,fill:fg,shine:shine,al:al});
      idx+=l.length+1;
    });
    y+=tH;
  }
  if(dv){
    y+=g1;
    if(st===0)tcDivider(g,w/2,y+dvH/2,Math.min(w*.3,fs*3.4),clamp((t-dvT)/.9,0,1),acc,fs,al);
    else tcRule(g,w/2,y+dvH/2,Math.min(w*(st===1?.12:.08),fs*(st===1?2:1.2)),clamp((t-dvT)/.9,0,1),acc,fs,al);
    y+=dvH+g2;
  }
  if(hasS){
    const sfill=st===2?tcRgba(tc,.78):tcMix(tc,acc,st===0?.55:.3);
    let idx=0;
    sfit.lines.forEach((l,j)=>{
      tcLine(g,l,w/2,y+slh*(j+.5),sf,trS,sfont(sf),{t:t,t0:sT+idx*.018,stg:.022,ld:.9,mode:st===2?'fade':'rise',fill:sfill,shine:null,al:al});
      idx+=l.length+1;
    });
  }
  g.restore();
  /* cinematic letterbox bars slide in */
  if(st===1){const bh=h*.075*tcIO(clamp(t/1.2,0,1));g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,w,bh);g.fillRect(0,h-bh,w,bh)}
  g.restore();
}
function titleThumb(c){const t=document.createElement('canvas');t.width=96;t.height=54;paintTitle(t.getContext('2d'),96,54,c,0,true);c.thumb=t.toDataURL('image/jpeg',.7)}

const cbg=document.createElement('canvas');
const cloneCol=o=>({...o,items:o.items.map(x=>({...x}))});
function cellDraw(g,it,x,y,w,h,mode,z){
  const el=it.el,[ew,eh]=dimOf(el);if(!ew)return;
  const rot=it.rot||0,sw=rot%180?eh:ew,sh=rot%180?ew:eh,k=(mode==='contain'?Math.min:Math.max)(w/sw,h/sh)*z;
  g.save();g.translate(x+w/2,y+h/2);if(it.flip)g.scale(-1,1);g.rotate(rot*Math.PI/180);g.drawImage(el,-ew*k/2,-eh*k/2,ew*k,eh*k);g.restore();
}
function cellDrawBox(g,it,x,y,w,h,b){ 
  const el=it.el,[ew,eh]=dimOf(el);if(!ew||!b)return;
  const rot=it.rot||0,q=rot%180!==0,kx=(q?b[1]:b[0])/ew,ky=(q?b[0]:b[1])/eh;
  g.save();g.translate(x+w/2,y+h/2);if(it.flip)g.scale(-1,1);g.rotate(rot*Math.PI/180);g.drawImage(el,-ew*kx/2,-eh*ky/2,ew*kx,eh*ky);g.restore();
}
function paintCollage(g,w,h,c,prog,t,fl){
  const o=c.col,its=o.items,n=its.length;if(!n)return;
  const set=COLL[clamp(n,2,6)],L=set[colLayoutIdx(o,w,h)][1],m=Math.min(w,h);
  const gp=o.gap/100*m,rad=o.round/100*m,bg=(COLBG[o.bg]||COLBG[0])[1];
  if(bg==='blur'){
    g.fillStyle='#000';g.fillRect(0,0,w,h);
    const e0=its[0].el,[ew,eh]=dimOf(e0);
    if(ew){
      const bw=Math.max(16,w>>4),bh=Math.max(16,h>>4),b=bgc.getContext('2d'),k=Math.max(bw/ew,bh/eh);
      bgc.width=bw;bgc.height=bh;b.drawImage(e0,(bw-ew*k)/2,(bh-eh*k)/2,ew*k,eh*k);
      g.imageSmoothingQuality='high';g.drawImage(bgc,0,0,w,h);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,w,h);
    }
  }else{g.fillStyle=bg;g.fillRect(0,0,w,h)}
  const ax=gp,ay=gp,aw=w-2*gp,ah=h-2*gp,eps=1e-6,z=1,step=Math.min(.25,c.dur*.5/n);
  for(let i=0;i<n;i++){
    const r=L[i];if(!r)break;
    const x0=ax+r[0]*aw+(r[0]>eps?gp/2:0),y0=ay+r[1]*ah+(r[1]>eps?gp/2:0);
    const x1=ax+(r[0]+r[2])*aw-(r[0]+r[2]<1-eps?gp/2:0),y1=ay+(r[1]+r[3])*ah-(r[1]+r[3]<1-eps?gp/2:0);
    const cw=x1-x0,chh=y1-y0;
    let q=1;if(t!=null&&o.anim)q=clamp((t-i*step)/.45,0,1);
    if(q<=0)continue;
    const p=ease(q);
    g.save();
    if(q<1){
      g.globalAlpha=p;
      if(o.anim===1){const s=.8+.2*p,mx=x0+cw/2,my=y0+chh/2;g.translate(mx,my);g.scale(s,s);g.translate(-mx,-my)}
      else g.translate(0,(1-p)*h*.12);
    }
    g.save();rr(g,x0,y0,cw,chh,Math.max(0,Math.min(rad,cw/2,chh/2)));g.clip();
    const bx=cellBox(its[i],cw,chh,o.fit!=='keep');
    if(bx&&(bx[0]<cw-.5||bx[1]<chh-.5)){ 
      const it=its[i],[ew,eh]=dimOf(it.el);
      if(ew){
        const bw=Math.max(8,Math.round(cw/24)),bh=Math.max(8,Math.round(chh/24)),b=cbg.getContext('2d'),rot=it.rot||0,sw=rot%180?eh:ew,sh=rot%180?ew:eh,k=Math.max(bw/sw,bh/sh);
        cbg.width=bw;cbg.height=bh;b.save();b.translate(bw/2,bh/2);if(it.flip)b.scale(-1,1);b.rotate(rot*Math.PI/180);b.drawImage(it.el,-ew*k/2,-eh*k/2,ew*k,eh*k);b.restore();
        g.imageSmoothingQuality='high';g.drawImage(cbg,x0,y0,cw,chh);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x0,y0,cw,chh);
      }
    }
    g.restore(); 
    g.filter=fl||'none';
    cellDrawBox(g,its[i],x0,y0,cw,chh,bx);
    g.restore();
  }
}
function collageThumb(c){const t=document.createElement('canvas');t.width=192;t.height=108;paintCollage(t.getContext('2d'),192,108,c,0,null,'none');c.thumb=t.toDataURL('image/jpeg',.72)}
function itemThumb(it){
  if(it.th)return it.th;
  const t=document.createElement('canvas');t.width=96;t.height=54;const g=t.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,96,54);
  cellDraw(g,it,0,0,96,54,'cover',1);it.th=t.toDataURL('image/jpeg',.7);return it.th;
}
const imgClipFrom=it=>mk({type:'img',name:it.name,el:it.el,dur:3,thumb:itemThumb(it),rot:it.rot||0,flip:!!it.flip});
function collageInsp(c){
  const o=c.col,n=o.items.length,set=COLL[clamp(n,2,6)],room=COL_MAX-n,npk=clips.filter(x=>x.type==='img'&&PICK.has(x.id)).length;
  return `<div class="grid" style="margin-top:4px">
    <label class="f">Layout<select data-p="clay"><option value="-1" ${o.layout<0?'selected':''}>Auto (fits every photo, no crop)</option>${set.map((x,i)=>`<option value="${i}" ${o.layout>=0&&i===Math.min(o.layout,set.length-1)?'selected':''}>${x[0]}</option>`).join('')}</select></label>
    <label class="f">Seconds<input type="number" data-p="cdur" min="1" max="60" step="0.5" value="${+c.dur.toFixed(2)}"></label>
    <label class="f">Background<select data-p="cbg">${COLBG.map((b,i)=>`<option value="${i}" ${i===o.bg?'selected':''}>${b[0]}</option>`).join('')}</select></label>
    <label class="f">Photos appear<select data-p="canim">${CANIMS.map(([v,nm])=>`<option value="${v}" ${v===o.anim?'selected':''}>${nm}</option>`).join('')}</select></label>
    <label class="f">Spacing <b>${o.gap}</b><input type="range" data-p="cgap" min="0" max="8" step="0.5" value="${o.gap}"></label>
    <label class="f">Rounded corners <b>${o.round}</b><input type="range" data-p="cround" min="0" max="10" step="0.5" value="${o.round}"></label>
    <label class="f full">Photo fit<select data-p="cfit"><option value="stretch" ${o.fit!=='keep'?'selected':''}>Auto stretch (fills every frame, no crop)</option><option value="keep" ${o.fit==='keep'?'selected':''}>Keep original proportions (blurred sides)</option></select></label>
  </div>
  <h3>Photos in this collage (the first photo gets the biggest spot)</h3>
  <div class="cph">${o.items.map((it,i)=>`<div class="cpi"><div class="th2" style="background-image:url(${itemThumb(it)})"></div><div class="cb"><button data-q="cmvl" data-i="${i}" ${i?'':'disabled'} aria-label="Move earlier"><svg class="ic" aria-hidden="true"><use href="#i-left"/></svg></button><button data-q="cdel" data-i="${i}" aria-label="Separate this photo" title="Separate this photo (back to its own place)"><svg class="ic" aria-hidden="true"><use href="#i-x"/></svg></button><button data-q="cmvr" data-i="${i}" ${i<n-1?'':'disabled'} aria-label="Move later"><svg class="ic" aria-hidden="true"><use href="#i-right"/></svg></button></div></div>`).join('')}</div>
  <div class="row" style="margin-top:8px"><button class="sm" data-q="cadd" ${room>0&&npk?'':'disabled'}>Add ticked images${npk?` (${npk})`:''}</button><button class="sm" data-q="csplit">Split back to original places</button></div>`;
}
function colAnchor(x,skip){ 
  const j=clips.indexOf(x);
  for(let k=j-1;k>=0;k--){if(!skip.has(clips[k]))return clips[k].id}
  return null;
}
function putBack(its,at){ 
  const ins=new Set(),out=[];
  its.forEach(it=>{
    const p=imgClipFrom(it);let idx=-1;
    if(it.an===null)idx=0;
    else if(it.an!==undefined){const j=clips.findIndex(x=>x.id===it.an);if(j>=0)idx=j+1}
    if(idx<0)idx=Math.min(at,clips.length);
    while(idx<clips.length&&ins.has(clips[idx].id))idx++;
    clips.splice(idx,0,p);ins.add(p.id);out.push(p);
  });
  return out;
}
function collageAct(c,q,k){
  const it=c.col.items,i=clips.indexOf(c);
  if(q==='csplit'){
    pushHist();clips.splice(i,1);const arr=putBack(it,i);sel=arr[0].id;render();redraw();say('Collage split back into separate photos, each in its original place.','ok');return;
  }
  if(q==='cmvl'||q==='cmvr'){
    const j=q==='cmvl'?k-1:k+1;if(j<0||j>=it.length)return;
    pushHist();[it[k],it[j]]=[it[j],it[k]];collageThumb(c);render();redraw();return;
  }
  if(q==='cdel'){
    pushHist();const[x]=it.splice(k,1);
    if(it.length<2){clips.splice(i,1);const arr=putBack([...it,x],i);sel=arr[arr.length-1].id}
    else{c.col.layout=pickLayout(it.length);collageThumb(c);putBack([x],i+1)}
    render();redraw();return;
  }
  if(q==='cadd'){
    const room=COL_MAX-it.length,pk=clips.filter(x=>x.type==='img'&&PICK.has(x.id)).slice(0,room);
    if(!pk.length)return say(room<1?`A collage holds up to ${COL_MAX} photos.`:'Tick some images in the list first.','err');
    pushHist();const skip=new Set([...pk,c]);pk.forEach(x=>it.push({el:x.el,name:x.name,rot:x.rot||0,flip:!!x.flip,an:colAnchor(x,skip)}));
    pk.forEach(x=>PICK.delete(x.id));clips=clips.filter(x=>!pk.includes(x));
    c.col.layout=pickLayout(it.length);collageThumb(c);sel=c.id;render();redraw();
  }
}
function paintBase(c,prog){
  const cw=cv.width,ch=cv.height;
  if(c.type==='title'){paintTitle(cx,cw,ch,c,prog,CT===null&&!(prog>0));return}
  if(c.type==='collage'){paintCollage(cx,cw,ch,c,prog,c===clips[0]?null:CT,filterStr(c));return}
  const el=c.el,[w,h]=dimOf(el);if(!w)return;
  const rot=c.rot,flip=c.flip,sw=rot%180?h:w,sh=rot%180?w:h,f=filterStr(c);
  let mode=fitFor(sw,sh,cw,ch);
  if(mode==='contain'&&S.barc==='blur')mode='blur'; 
  let z=1,ox=0,oy=0;
  if(c.type==='img'){
    const kb=kbOf(c);
    const pp=clamp(prog,0,1),p=pp*pp*(3-2*pp);if(kb!=='still'){oy=Math.sin(pp*Math.PI)*ch*.005;ox=Math.sin(pp*Math.PI*2)*cw*.003} 
    if(kb==='zoom')z=1.03+.09*p;else if(kb==='zoomout')z=1.12-.09*p;
    else if(kb==='panl'){z=1.12;ox=cw*.05*(1-2*p)}else if(kb==='panr'){z=1.12;ox=-cw*.05*(1-2*p)}
  }
  if(mode!=='cover'){z=1+(z-1)*.25;ox*=.25;oy*=.25} 
  const k=(mode==='cover'?Math.max:Math.min)(cw/sw,ch/sh)*z;
  if(mode==='contain'){cx.fillStyle=barFill(el);cx.fillRect(0,0,cw,ch)} 
  if(mode==='blur'){
    const bw=Math.max(16,cw>>4),bh=Math.max(16,ch>>4),kb2=Math.max(bw/sw,bh/sh),b=bgc.getContext('2d');
    bgc.width=bw;bgc.height=bh;b.save();b.translate(bw/2,bh/2);if(flip)b.scale(-1,1);b.rotate(rot*Math.PI/180);b.drawImage(el,-w*kb2/2,-h*kb2/2,w*kb2,h*kb2);b.restore();
    cx.imageSmoothingQuality='high';cx.filter=f;cx.drawImage(bgc,0,0,cw,ch);cx.filter='none';
    cx.fillStyle='rgba(0,0,0,.28)';cx.fillRect(0,0,cw,ch);
  }
  let rx=0,ry=0;
  if(mode==='cover'&&S.sreframe&&!rot){ 
    const fo=getFocus(c);
    if(fo){const dw=w*k,dh=h*k,fx0=flip?1-fo[0]:fo[0],lx=Math.max(0,(dw-cw)/2-Math.abs(ox)),ly=Math.max(0,(dh-ch)/2-Math.abs(oy));
      rx=clamp(dw*(.5-fx0),-lx,lx);ry=clamp(dh*(.5-fo[1]),-ly,ly)}
  }
  cx.save();cx.translate(cw/2+ox+rx,ch/2+oy+ry);if(flip)cx.scale(-1,1);cx.rotate(rot*Math.PI/180);cx.filter=f;cx.drawImage(el,-w*k/2,-h*k/2,w*k,h*k);cx.restore();
}

const FXC={ 
  red:['#ff9bb0','#ff3358','#a50e2c','255,70,100'],
  pink:['#ffd6e6','#ff6fa8','#cf2670','255,125,175'],
  rose:['#fdeae1','#e9a99d','#b5707b','236,176,164'],
  white:['#ffffff','#fff0f5','#e8c4d2','255,242,248'],
  gold:['#fff3c4','#e8c569','#a67718','244,208,112'],
  lilac:['#f3e6ff','#b98cf5','#6a3bb0','190,150,250'],
  ice:['#ffffff','#bfe6ff','#5aa6d6','150,210,255']
};
const FX_COLORS=[['red','Red'],['pink','Pink'],['rose','Rose gold'],['white','White'],['gold','Gold'],['lilac','Lilac'],['ice','Ice blue']];
const FX_AMOUNT=[['few','A few (elegant)'],['med','Medium'],['lots','Lots']];
const FX_SPEED=[['slow','Slow'],['med','Medium'],['fast','Fast']];
const FX_SIZE=[['s','Small'],['m','Medium'],['l','Large']];
const FX_SWAY=[['off','No sway'],['soft','Soft sway'],['wide','Wide sway']];
const FX_LOOK=[['solid','Glossy'],['line','Outline']];
const FX_DIR=[['down','Go down'],['up','Go up'],['right','Go right'],['left','Go left'],['dr','Go down-right'],['dl','Go down-left'],['ur','Go up-right'],['ul','Go up-left']];
const FX_DV={down:[0,1],up:[0,-1],right:[1,0],left:[-1,0],dr:[.7071,.7071],dl:[-.7071,.7071],ur:[.7071,-.7071],ul:[-.7071,-.7071]};
function fxDir(L,def,cw,ch){const v=FX_DV[L.dir]||FX_DV[def],dx=v[0],dy=v[1],px=dy>=0?dy:-dy,py=dy>=0?-dx:dx;return{dx:dx,dy:dy,px:px,py:py,Ld:Math.abs(dx)*cw+Math.abs(dy)*ch,Lp:Math.abs(px)*cw+Math.abs(py)*ch}}
const FXS={}; 
const FXR=[28,56,96]; 
function heartSprite(col,look,lvl,R){
  const key=col+'|'+look+'|'+lvl+'|'+R;if(FXS[key])return FXS[key];
  const W=Math.round(R*3.5),m=W/2,my=m-R*.1,cc=FXC[col]||FXC.red,c=document.createElement('canvas');c.width=c.height=W;
  const g=c.getContext('2d');
  const path=()=>{g.beginPath();g.moveTo(m,my+R*.95);g.bezierCurveTo(m-R*1.15,my+R*.25,m-R*1.15,my-R*1.15,m,my-R*.38);g.bezierCurveTo(m+R*1.15,my-R*1.15,m+R*1.15,my+R*.25,m,my+R*.95);g.closePath()};
  const bl=[0,R*.06,R*.2][lvl];if(bl)g.filter=`blur(${bl}px)`;
  const grad=g.createLinearGradient(m-R,my-R,m+R*.9,my+R);grad.addColorStop(0,cc[0]);grad.addColorStop(.42,cc[1]);grad.addColorStop(1,cc[2]);
  if(look==='line'){
    path();g.fillStyle=`rgba(${cc[3]},.10)`;g.fill();
    g.save();g.shadowColor=`rgba(${cc[3]},.9)`;g.shadowBlur=R*.45;path();g.lineJoin='round';g.lineWidth=R*.1;g.strokeStyle=grad;g.stroke();g.restore();
    path();g.lineWidth=R*.035;g.strokeStyle='rgba(255,255,255,.7)';g.stroke();
  }else{
    g.save();g.shadowColor=`rgba(${cc[3]},.85)`;g.shadowBlur=R*.5;path();g.fillStyle=grad;g.fill();g.restore();
    g.save();path();g.clip();
    const hl=g.createRadialGradient(m-R*.5,my-R*.5,0,m-R*.5,my-R*.5,R*.62);hl.addColorStop(0,'rgba(255,255,255,.8)');hl.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=hl;g.fillRect(0,0,W,W);
    const sh=g.createRadialGradient(m+R*.45,my+R*.6,R*.1,m+R*.45,my+R*.6,R*.95);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(60,0,16,.28)');
    g.fillStyle=sh;g.fillRect(0,0,W,W);
    g.restore();
    path();g.lineWidth=R*.035;g.strokeStyle='rgba(255,255,255,.28)';g.stroke();
  }
  FXS[key]=c;return c;
}

const FX_KINDS={hearts:'Falling hearts',float:'Floating',shimmer:'Shimmer'};
const fxKind=L=>FX_KINDS[L.fx]?L.fx:'hearts';
const fxName=L=>FX_KINDS[fxKind(L)];
const FX_SHAPE=[['mix','Mixed (dreamy)'],['hearts','Hearts'],['bubbles','Bubbles'],['stars','Stars'],['petals','Petals']];
const FX_SHIM=[['all','Sparkles + light sweep'],['sparkle','Twinkling sparkles'],['glitter','Fine glitter'],['sheen','Soft light sweep']];
function shapeSprite(shape,col,look,lvl,R){ 
  if(shape==='hearts')return heartSprite(col,look,lvl,R);
  const key='f|'+shape+'|'+col+'|'+look+'|'+lvl+'|'+R;if(FXS[key])return FXS[key];
  const W=Math.round(R*3.5),m=W/2,cc=FXC[col]||FXC.pink,c=document.createElement('canvas');c.width=c.height=W;
  const g=c.getContext('2d'),TAU=6.2832;
  const bl=[0,R*.06,R*.2][lvl];if(bl)g.filter=`blur(${bl}px)`;
  const grad=g.createLinearGradient(m-R,m-R,m+R*.9,m+R);grad.addColorStop(0,cc[0]);grad.addColorStop(.42,cc[1]);grad.addColorStop(1,cc[2]);
  if(shape==='bubbles'){
    const circ=r=>{g.beginPath();g.arc(m,m,r,0,TAU)};
    if(look!=='line'){
      const body=g.createRadialGradient(m-R*.3,m-R*.35,R*.05,m,m,R);
      body.addColorStop(0,'rgba(255,255,255,.34)');body.addColorStop(.65,`rgba(${cc[3]},.12)`);body.addColorStop(1,`rgba(${cc[3]},.55)`);
      g.save();g.shadowColor=`rgba(${cc[3]},.8)`;g.shadowBlur=R*.45;circ(R);g.fillStyle=body;g.fill();g.restore();
    }
    g.save();g.shadowColor=`rgba(${cc[3]},.9)`;g.shadowBlur=R*.3;circ(R);g.lineWidth=R*(look==='line'?.1:.06);g.strokeStyle=look==='line'?grad:'rgba(255,255,255,.6)';g.stroke();g.restore();
    const hl=g.createRadialGradient(m-R*.42,m-R*.46,0,m-R*.42,m-R*.46,R*.42);hl.addColorStop(0,'rgba(255,255,255,.95)');hl.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=hl;g.beginPath();g.arc(m-R*.42,m-R*.46,R*.42,0,TAU);g.fill();
    g.beginPath();g.arc(m,m,R*.8,.2,1.3);g.lineWidth=R*.09;g.lineCap='round';g.strokeStyle=`rgba(${cc[3]},.6)`;g.stroke();
  }else{
    const path=shape==='stars'
      ?()=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?R*.52:R*1.12;g.lineTo(m+Math.cos(a)*r,m+Math.sin(a)*r)}g.closePath()}
      :()=>{g.beginPath();g.moveTo(m,m-R*1.15);g.bezierCurveTo(m+R*1.05,m-R*.45,m+R*.8,m+R*.95,m,m+R*1.05);g.bezierCurveTo(m-R*.8,m+R*.95,m-R*1.05,m-R*.45,m,m-R*1.15);g.closePath()};
    g.lineJoin='round';
    if(look==='line'){
      path();g.fillStyle=`rgba(${cc[3]},.10)`;g.fill();
      g.save();g.shadowColor=`rgba(${cc[3]},.9)`;g.shadowBlur=R*.45;path();g.lineWidth=R*.1;g.strokeStyle=grad;g.stroke();g.restore();
      path();g.lineWidth=R*.035;g.strokeStyle='rgba(255,255,255,.7)';g.stroke();
    }else{
      g.save();g.shadowColor=`rgba(${cc[3]},.85)`;g.shadowBlur=R*.5;path();g.fillStyle=grad;g.fill();
      if(shape==='stars'){g.lineWidth=R*.2;g.strokeStyle=grad;g.stroke()} 
      g.restore();
      g.save();path();g.clip();
      const hl=g.createRadialGradient(m-R*.45,m-R*.5,0,m-R*.45,m-R*.5,R*.7);hl.addColorStop(0,'rgba(255,255,255,.8)');hl.addColorStop(1,'rgba(255,255,255,0)');
      g.fillStyle=hl;g.fillRect(0,0,W,W);
      const sh=g.createRadialGradient(m+R*.4,m+R*.6,R*.1,m+R*.4,m+R*.6,R*1.1);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(60,0,16,.26)');
      g.fillStyle=sh;g.fillRect(0,0,W,W);
      g.restore();
      path();g.lineWidth=R*.03;g.strokeStyle='rgba(255,255,255,.3)';g.stroke();
      if(shape==='petals'){g.beginPath();g.moveTo(m,m-R*.8);g.quadraticCurveTo(m+R*.08,m,m,m+R*.8);g.lineWidth=R*.04;g.strokeStyle='rgba(255,255,255,.35)';g.stroke()}
    }
  }
  FXS[key]=c;return c;
}
function sparkSprite(col,kind){ 
  const key='k|'+col+'|'+kind;if(FXS[key])return FXS[key];
  const Z=96,m=Z/2,cc=FXC[col]||FXC.gold,c=document.createElement('canvas');c.width=c.height=Z;const g=c.getContext('2d');
  const h=g.createRadialGradient(m,m,0,m,m,m);h.addColorStop(0,'rgba(255,255,255,.95)');h.addColorStop(.12,`rgba(${cc[3]},.55)`);h.addColorStop(.5,`rgba(${cc[3]},.12)`);h.addColorStop(1,`rgba(${cc[3]},0)`);
  g.fillStyle=h;g.fillRect(0,0,Z,Z);
  if(kind===0){
    const L=m*.95,w=m*.09;
    g.beginPath();g.moveTo(m,m-L);g.quadraticCurveTo(m+w,m-w,m+L,m);g.quadraticCurveTo(m+w,m+w,m,m+L);g.quadraticCurveTo(m-w,m+w,m-L,m);g.quadraticCurveTo(m-w,m-w,m,m-L);g.closePath();
    const gr=g.createLinearGradient(m-L,m-L,m+L,m+L);gr.addColorStop(0,'#fff');gr.addColorStop(.5,cc[0]);gr.addColorStop(1,'#fff');
    g.fillStyle=gr;g.fill();
    g.save();g.translate(m,m);g.rotate(Math.PI/4);g.scale(.42,.42);g.translate(-m,-m);g.globalAlpha=.7;g.fill();g.restore();
  }
  g.fillStyle='#fff';g.beginPath();g.arc(m,m,m*(kind?.14:.1),0,6.2832);g.fill();
  FXS[key]=c;return c;
}
function fxClock(L,T,still){ 
  const st=L.start||0,end=L.end>0?L.end:(T||1e9);
  if(gT===null)return{tm:still,fa:1}; 
  if(gT<st||gT>end)return null;
  return{tm:gT-st,fa:ease(clamp((gT-st)/.9,0,1))*ease(clamp((end-gT)/.9,0,1))};
}
function drawFloat(L,T,light){ 
  const cw=cv.width,ch=cv.height,spd=({slow:.09,med:.15,fast:.24}[L.speed]||.09),clk=fxClock(L,T,1.5+1.1/spd);
  if(!clk||clk.fa<=0)return;
  const age=clk.tm,fa=clk.fa,n=Math.round(({few:12,med:22,lots:38}[L.amount]||22)*(light?.6:1));
  const base=ch*({s:.026,m:.04,l:.06}[L.size]||.04),swA=cw*({off:0,soft:.02,wide:.045}[L.sway]??.02);
  const look=L.look==='line'?'line':'solid',col=FXC[L.color]?L.color:'pink',want=L.shape||'mix',kinds=['hearts','bubbles','stars','petals'];
  const rnd=(i,k)=>{const x=Math.sin((i+1)*127.1+k*311.7+(L.id||1)*74.7)*43758.5453;return x-Math.floor(x)};
  const D=fxDir(L,'up',cw,ch),Ld=D.Ld,Lp=D.Lp,vk=ch/Ld;
  for(let i=0;i<n;i++){
    const z=rnd(i,0);let sc,lvl,al,sp;
    if(z<.28){sc=.55;lvl=1;al=.65;sp=.8}else if(z>.88){sc=1.8;lvl=2;al=.8;sp=1.25}else{sc=.85+rnd(i,11)*.5;lvl=0;al=.95;sp=1}
    const sh=want==='mix'?kinds[Math.floor(rnd(i,12)*4)%4]:want;
    const rad=base*sc*(.88+rnd(i,2)*.28),v=spd*sp*(.8+rnd(i,1)*.45)*vk,mg=rad*2.4/Ld+.02,cyc=(1+2*mg)/v;
    const u=age-rnd(i,3)*Math.min(cyc,2.4);if(u<0)continue;
    const k=Math.floor(u/cyc),uu=u-k*cyc,prog=uu/cyc;
    const edge=ease(clamp(prog/.12,0,1))*ease(clamp((1-prog)/.25,0,1)); 
    if(edge<=.01)continue;
    const lat=.05+rnd(i+k*37.7,4)*.9,sw=Math.sin(u*(.6+rnd(i,6)*.8)+rnd(i,7)*6.283)*swA*(.6+rnd(i,5)*.8),bob=Math.sin(u*(1.4+rnd(i,10))+rnd(i,13)*6.283)*rad*.4,s=uu*v-mg;
    const x=cw/2+D.dx*((s-.5)*Ld+bob)+D.px*((lat-.5)*Lp+sw),y=ch/2+D.dy*((s-.5)*Ld+bob)+D.py*((lat-.5)*Lp+sw);
    const w=u*(1.5+rnd(i,14))+rnd(i,15)*6.283;
    let rot=Math.sin(u*(.5+rnd(i,8)*.7)+rnd(i,9)*6.283)*.4,sx=1+.06*Math.sin(w),sy=1+.06*Math.sin(w+1.9);
    if(sh==='stars')rot=u*(.3+rnd(i,8)*.5);
    else if(sh==='petals'){rot=Math.sin(u*(.7+rnd(i,8))+rnd(i,9)*6.283)*.9+u*.18;sx=.5+.5*Math.abs(Math.cos(w*.8))} 
    else if(sh==='bubbles'){sx=1+.07*Math.sin(w*1.3);sy=1-.07*Math.sin(w*1.3)} 
    const dw=rad*3.5,tier=FXR.find(q=>q>=rad)||FXR[FXR.length-1];
    cx.save();cx.globalAlpha=fa*al*edge;cx.translate(x,y);cx.rotate(rot);cx.scale(sx,sy);
    cx.drawImage(shapeSprite(sh,col,look,lvl,tier),-dw/2,-dw/2,dw,dw);cx.restore();
  }
}
function drawShimmer(L,T,light){ 
  const cw=cv.width,ch=cv.height,clk=fxClock(L,T,2.35);if(!clk||clk.fa<=0)return;
  const tm=clk.tm,fa=clk.fa,sty=L.style||'all',col=FXC[L.color]?L.color:'gold',cc=FXC[col],spd=({slow:.65,med:1,fast:1.7}[L.speed]||1);
  const SD=fxDir(L,'right',cw,ch);
  const sparks=sty==='sparkle'||sty==='all',glit=sty==='glitter',sheen=sty==='sheen'||sty==='all';
  const rnd=(i,k)=>{const x=Math.sin((i+1)*127.1+k*311.7+(L.id||1)*74.7)*43758.5453;return x-Math.floor(x)};
  cx.save();cx.globalCompositeOperation='lighter';
  if(sheen){
    const P=4.6/spd,ph=gT===null?.22:(tm%P)/P,sw=ph/.5;
    if(sw<1){
      const D=Math.hypot(cw,ch),bw=cw*.2,x0=-D*.55+sw*D*1.1,a=Math.sin(Math.PI*sw)*(sty==='sheen'?.3:.22)*fa;
      cx.save();cx.translate(cw/2,ch/2);cx.rotate(Math.atan2(SD.dy,SD.dx)-.4);
      let g=cx.createLinearGradient(x0-bw,0,x0+bw,0);g.addColorStop(0,`rgba(${cc[3]},0)`);g.addColorStop(.5,`rgba(${cc[3]},${a.toFixed(3)})`);g.addColorStop(1,`rgba(${cc[3]},0)`);
      cx.fillStyle=g;cx.fillRect(x0-bw,-D,bw*2,D*2);
      g=cx.createLinearGradient(x0-bw*.25,0,x0+bw*.25,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${(a*.9).toFixed(3)})`);g.addColorStop(1,'rgba(255,255,255,0)');
      cx.fillStyle=g;cx.fillRect(x0-bw*.25,-D,bw*.5,D*2);
      cx.restore();
    }
  }
  if(sparks||glit){
    const n=Math.round(({few:14,med:26,lots:48}[L.amount]||26)*(glit?2.4:1)*(light?.6:1));
    const base=ch*({s:.016,m:.026,l:.04}[L.size]||.026)*(glit?.5:1),bp=beatPulse(gT),spr=sparkSprite(col,glit?1:0);
    for(let i=0;i<n;i++){
      const per=(1.5+rnd(i,1)*2.3)/spd*(glit?.55:1),ph=tm/per+rnd(i,2)*9,k=Math.floor(ph),f=ph-k;
      const tw=Math.pow(Math.sin(Math.PI*f),3);if(tw<.03)continue; 
      const dr=(f-.5)*base*6,px=(.03+rnd(i+k*13.7,3)*.94)*cw+SD.dx*dr,py=(.03+rnd(i+k*29.3,4)*.94)*ch+SD.dy*dr;
      const sz=base*(.55+rnd(i,5)*1.1)*(.4+.6*tw)*(1+.45*bp)*2;
      cx.save();cx.globalAlpha=fa*tw;cx.translate(px,py);cx.rotate(glit?0:(rnd(i+k,6)-.5)*.7+f*.8);cx.drawImage(spr,-sz,-sz,sz*2,sz*2);cx.restore();
    }
  }
  cx.restore();
}
function drawFx(){
  const cw=cv.width,ch=cv.height,T=total(),light=S.fxq==='light';
  texts.forEach(L=>{
    if(L.fx==='float'){drawFloat(L,T,light);return}
    if(L.fx==='shimmer'){drawShimmer(L,T,light);return}
    if(L.fx!=='hearts')return;
    const st=L.start||0,end=L.end>0?L.end:(T||1e9),spd=({slow:.12,med:.19,fast:.3}[L.speed]||.085);
    let age,fa=1;
    if(gT===null){age=1.5+1.1/spd} 
    else{if(gT<st||gT>end)return;age=gT-st;fa=ease(clamp(age/.9,0,1))*ease(clamp((end-gT)/.9,0,1))}
    if(fa<=0)return;
    const n=Math.round(({few:14,med:28,lots:50}[L.amount]||14)*(light?.6:1));
    const base=ch*({s:.024,m:.036,l:.054}[L.size]||.036);
    const swA=cw*({off:0,soft:.014,wide:.034}[L.sway]??.014),look=L.look==='line'?'line':'solid',col=FXC[L.color]?L.color:'red';
    const D=fxDir(L,'down',cw,ch),Ld=D.Ld,Lp=D.Lp,vk=ch/Ld;
    const rnd=(i,k)=>{const x=Math.sin((i+1)*127.1+k*311.7+(L.id||1)*74.7)*43758.5453;return x-Math.floor(x)};
    for(let i=0;i<n;i++){
      const z=rnd(i,0);let sc,lvl,al,sp;
      if(z<.28){sc=.55;lvl=1;al=.65;sp=.8}else if(z>.88){sc=1.8;lvl=2;al=.8;sp=1.25}else{sc=.85+rnd(i,11)*.5;lvl=0;al=.95;sp=1}
      const rad=base*sc*(.88+rnd(i,2)*.28),v=spd*sp*(.8+rnd(i,1)*.45)*vk,mg=rad*2.4/Ld+.02,cyc=(1+2*mg)/v;
      const u=age-rnd(i,3)*Math.min(cyc,2.4);if(u<0)continue;
      const k=Math.floor(u/cyc),uu=u-k*cyc;
      const lat=.04+rnd(i+k*37.7,4)*.92,sw=Math.sin(u*(.7+rnd(i,6)*.9)+rnd(i,7)*6.283)*swA*(.6+rnd(i,5)*.8),s=uu*v-mg;
      const x=cw/2+D.dx*(s-.5)*Ld+D.px*((lat-.5)*Lp+sw),y=ch/2+D.dy*(s-.5)*Ld+D.py*((lat-.5)*Lp+sw),rot=Math.sin(u*(.5+rnd(i,8)*.7)+rnd(i,9)*6.283)*.38;
      const dw=rad*3.5,tier=FXR.find(q=>q>=rad)||FXR[FXR.length-1];
      cx.save();cx.globalAlpha=fa*al;cx.translate(x,y);cx.rotate(rot);
      cx.drawImage(heartSprite(col,look,lvl,tier),-dw/2,-dw/2,dw,dw);cx.restore();
    }
  });
}
function drawTexts(){
  const cw=cv.width,ch=cv.height,T=total();
  texts.forEach(L=>{
    const raw=(L.text||'').trim();if(!raw)return;
    const st=L.start||0,end=L.end>0?L.end:(T||1e9);
    if(gT!==null&&(gT<st||gT>end))return;
    const age=gT===null?9:gT-st,q=clamp(age/.6,0,1),p=ease(q),out=gT===null?1:clamp((end-gT)/.3,0,1);
    const fs=Math.round(ch*TSZ[L.size||'m']),[fill,stroke]=TCOL[L.color]||TCOL.white;
    cx.save();cx.font=fontStr(L.font||'Manrope',fs);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';
    const lines=wrapText(cx,raw,cw*.86),lh=fs*1.18,bh=lines.length*lh;
    const y0=L.pos==='top'?ch*.08+bh/2:L.pos==='mid'?ch/2:ch*.92-bh/2;
    let a=1,dy=0,sc=1;
    if(L.anim==='fade')a=p*out;
    else if(L.anim==='slide'){a=p*out;dy=(1-p)*fs*1.2}
    else if(L.anim==='pop'){const c1=1.70158,c3=c1+1;a=Math.min(1,q*2)*out;sc=.7+.3*(1+c3*Math.pow(q-1,3)+c1*Math.pow(q-1,2))}
    else if(L.anim==='type')a=out;
    cx.globalAlpha=a;cx.translate(cw/2,y0+dy);cx.scale(sc,sc);cx.translate(-cw/2,-y0);
    let rem=Infinity;
    if(L.anim==='type'){const n=lines.reduce((s,l)=>s+l.length,0);rem=Math.ceil(n*clamp(age/Math.max(.8,n*.05),0,1))}
    if(L.style==='box'){
      const mw=Math.max(...lines.map(l=>cx.measureText(l).width)),pad=fs*.4;
      rr(cx,cw/2-mw/2-pad,y0-bh/2-pad*.6,mw+pad*2,bh+pad*1.2,fs*.3);
      cx.fillStyle=L.color==='dark'?'rgba(255,255,255,.85)':'rgba(0,0,0,.6)';cx.fill();
    }
    lines.forEach((l,i)=>{
      const s=l.slice(0,Math.max(0,rem));rem-=l.length;if(!s)return;
      const y=y0-bh/2+lh*(i+.5);
      if(L.style==='glow'){cx.shadowColor=fill;cx.shadowBlur=fs*.6;cx.fillStyle=fill;cx.fillText(s,cw/2,y);cx.fillText(s,cw/2,y)}
      else if(L.style==='shadow'){cx.shadowColor='rgba(0,0,0,.75)';cx.shadowBlur=fs*.2;cx.shadowOffsetY=fs*.06;cx.fillStyle=fill;cx.fillText(s,cw/2,y)}
      else if(L.style==='box'){cx.fillStyle=L.color==='dark'?'#111':fill;cx.fillText(s,cw/2,y)}
      else{cx.lineWidth=fs/6;cx.strokeStyle=stroke;cx.strokeText(s,cw/2,y);cx.fillStyle=fill;cx.fillText(s,cw/2,y)}
    });
    cx.restore();
  });
}
const PREV=document.createElement('canvas');let PREVOK=false;
function snapPrev(){
  if(PREV.width!==cv.width||PREV.height!==cv.height){PREV.width=cv.width;PREV.height=cv.height}
  PREV.getContext('2d').drawImage(cv,0,0);PREVOK=true;
}
/* Music effects around the logo: floating notes, sound rings, equalizer bars, sparkles. Everything is a pure function of time, so the preview and the exported video match. */
const LFXC={gold:[255,226,160],white:[255,255,255],cyan:[126,232,250],rose:[255,160,190],violet:[196,166,255]};
const fxRand=(i,k)=>{const s=Math.sin(i*127.1+k*311.7)*43758.5453;return s-Math.floor(s)};
function fxRR(c,x,y,w,h,r){r=Math.max(0,Math.min(r,w/2,h/2));c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function fxStar(c,r){c.beginPath();for(let i=0;i<8;i++){const rr=i%2?r*.2:r,an=i*Math.PI/4-Math.PI/2;c[i?'lineTo':'moveTo'](Math.cos(an)*rr,Math.sin(an)*rr)}c.closePath();c.fill()}
function fxNote(c,kind,s){
  c.beginPath();
  if(kind===0){
    c.ellipse(-s*.22,s*.45,s*.3,s*.21,-.4,0,Math.PI*2);c.fill();
    c.fillRect(s*.04,-s*.65,s*.08,s*1.08);
    c.beginPath();c.moveTo(s*.12,-s*.65);c.bezierCurveTo(s*.15,-s*.3,s*.62,-s*.25,s*.48,s*.18);c.bezierCurveTo(s*.5,-s*.1,s*.22,-s*.2,s*.12,-s*.32);c.closePath();c.fill();
  }else{
    c.ellipse(-s*.5,s*.5,s*.3,s*.21,-.4,0,Math.PI*2);c.fill();
    c.beginPath();c.ellipse(s*.3,s*.36,s*.3,s*.21,-.4,0,Math.PI*2);c.fill();
    c.fillRect(-s*.28,-s*.5,s*.08,s*1.0);c.fillRect(s*.52,-s*.66,s*.08,s*1.0);
    c.beginPath();c.moveTo(-s*.28,-s*.5);c.lineTo(s*.6,-s*.68);c.lineTo(s*.6,-s*.4);c.lineTo(-s*.28,-s*.22);c.closePath();c.fill();
  }
}
function drawLogoFx(cw,ch,x,y,w2,h2,vt,hz,a,u,hit,flow,t,amt){
  const mode=S.wmFx;if(!mode||mode==='off'||a<=.01)return;
  const rgb=(LFXC[S.wmFxCol]||LFXC.gold).join(','),
    nt=mode==='notes'||mode==='duo'||mode==='show',rg=mode==='rings'||mode==='duo'||mode==='show',
    eq=mode==='bars'||mode==='show',sp=mode==='sparkle'||mode==='show',
    ccx=x+w2/2,ccy=y+h2/2,dirY=vt==='t'?1:-1,dirX=hz==='l'?1:hz==='r'?-1:0;
  cx.save();cx.lineCap='round';
  if(rg){
    for(let k=0;k<3;k++){
      const p=((t/2.6)+k/3)%1,pad=(5+p*48)*u*(1+.12*hit*amt*(k===0?1:.4)),al=Math.pow(1-p,1.6)*.6*(1+.5*hit*amt)*a;
      if(al<.01)continue;
      cx.strokeStyle=`rgba(${rgb},${clamp(al,0,1)})`;cx.lineWidth=Math.max(1,(2.6-p*1.6)*u*1.3);
      cx.shadowColor=`rgba(${rgb},.7)`;cx.shadowBlur=8*u;
      fxRR(cx,x-pad,y-pad,w2+pad*2,h2+pad*2,Math.min(w2,h2)*.2+pad*.8);cx.stroke();
    }
  }
  if(eq){
    const n=11,maxH=clamp(h2*.5,14*u,42*u),tot=Math.max(w2*.9,60*u),gap=tot/n,bw=gap*.52;
    let by=vt==='b'?y-6*u:y+h2+6*u+maxH;by=clamp(by,maxH+2,ch-2);
    cx.shadowColor=`rgba(${rgb},.7)`;cx.shadowBlur=6*u;
    for(let i=0;i<n;i++){
      const r=fxRand(i,7),osc=.5+.5*Math.sin(t*(3+r*5)+r*20),v=clamp(.1+.9*osc*(.3+.7*flow)+.45*hit*amt*(.4+.6*fxRand(i,8)),0,1),bh=Math.max(2*u,maxH*v);
      cx.fillStyle=`rgba(${rgb},${.85*a})`;
      fxRR(cx,ccx-tot/2+i*gap+(gap-bw)/2,by-bh,bw,bh,bw/2);cx.fill();
    }
  }
  if(sp){
    cx.shadowColor=`rgba(${rgb},.9)`;cx.shadowBlur=10*u;
    for(let i=0;i<10;i++){
      const r1=fxRand(i,11),r2=fxRand(i,12),r3=fxRand(i,13),an=r1*Math.PI*2,rad=1.05+.35*r2,
        px=ccx+Math.cos(an)*(w2/2+10*u)*rad,py=ccy+Math.sin(an)*(h2/2+10*u)*rad,
        tw=Math.pow(Math.max(0,Math.sin(t*(1.1+r3*1.7)+r2*30)),5),
        al=clamp((tw*.9+.5*hit*amt*r3)*a,0,1),sz=(3+7*r2)*u*(.55+.9*tw)*(1+.35*hit*amt);
      if(al<.02)continue;
      cx.save();cx.translate(px,py);cx.rotate(r1*1.5+t*.3);cx.fillStyle=`rgba(${rgb},${al})`;fxStar(cx,sz);cx.restore();
    }
  }
  if(nt){
    const base=clamp(h2*.3,10*u,28*u);
    cx.shadowColor=`rgba(${rgb},.85)`;cx.shadowBlur=9*u;
    for(let i=0;i<7;i++){
      const per=3.4+fxRand(i,2)*1.8,p=((t/per)+fxRand(i,3))%1,
        al=tcSm(clamp(p/.15,0,1))*tcSm(clamp((1-p)/.4,0,1)),rise=(h2*.7+34*u)*(.7+.6*fxRand(i,5));
      if(al<.01)continue;
      const sx=x+w2*(.1+.8*fxRand(i,4)),sy=y+h2*(dirY<0?.2:.8),
        px=sx+Math.sin(p*5.5+i*1.9)*9*u+dirX*p*w2*.3*fxRand(i,9),py=sy+dirY*p*rise,
        s=base*(.8+.5*fxRand(i,6))*(1+.35*hit*amt);
      cx.save();cx.translate(px,py);cx.rotate(Math.sin(p*4+i)*.35);
      cx.globalAlpha=clamp(al*a*(.82+.18*hit),0,1);cx.fillStyle=`rgb(${rgb})`;
      fxNote(cx,i%2,s);cx.restore();
    }
  }
  cx.restore();
}
/* Logo: any size / position, see-through, soft shadow, gentle entrance, optional beat sync (pulse / glow) and music effects. */
function drawLogo(cw,ch){
  const ld=dimOf(logo.el);if(!ld[0]||!ld[1])return;
  let w2=cw*clamp(S.wmSz,4,60)/100,h2=w2*ld[1]/ld[0];
  if(h2>ch*.32){const k=ch*.32/h2;w2*=k;h2*=k}
  const mx=cw*.03,my=Math.min(cw,ch)*.03+(S.cine?ch*.11:0),p=S.wmPos||'br',hz=p.charAt(1),vt=p.charAt(0);
  const x=hz==='l'?mx:hz==='r'?cw-w2-mx:(cw-w2)/2,y=vt==='t'?my:vt==='b'?ch-h2-my:(ch-h2)/2;
  const T=total(),live=gT!==null&&T>0;
  let a=1,dy=0;
  if(live&&S.wmAnim!=='none'){const inn=tcSm(clamp((gT-.3)/1,0,1)),out=tcSm(clamp((T-gT)/.7,0,1));a=Math.min(inn,out);if(S.wmAnim==='float')dy=(1-inn)*ch*.025}
  const md=S.wmBeat,pu=md==='pulse'||md==='both',gl=md==='glow'||md==='both',fl=md==='flow',u=Math.min(cw,ch)/720,amt=clamp(S.wmAmt,10,250)/100;
  const fxm=!!S.wmFx&&S.wmFx!=='off';
  let hit=0,flow=0;if(live&&(md!=='off'||fxm)){const b=logoBeat(gT);hit=b.hit;flow=b.flow}
  if(fxm)drawLogoFx(cw,ch,x,y+dy,w2,h2,vt,hz,a,u,live?hit:.45,live?flow:.5,live?gT:1.6,amt);
  cx.save();cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';
  cx.globalAlpha=clamp(S.wmOp/100+.12*amt*Math.max((pu||gl)?hit:0,fl?flow*.6:0),0,1)*a;
  if(gl||fl){cx.shadowColor='rgba(255,236,190,.95)';cx.shadowBlur=(4+(gl?34*hit:22*flow)*amt)*u}
  else if(S.wmShadow){cx.shadowColor='rgba(0,0,0,.5)';cx.shadowBlur=10*u;cx.shadowOffsetY=3*u}
  const sc=1+(pu?.12*hit*amt:0)+(fl?.05*flow*amt:0);
  cx.translate(x+w2/2,y+h2/2+dy);cx.scale(sc,sc);
  cx.drawImage(logo.el,-w2/2,-h2/2,w2,h2);
  cx.restore();
}
function drawFrame(c,prog=0,t=null){
  const cw=cv.width,ch=cv.height,fx=txFx(t,c.dur,c===clips[0]);
  clearCv();CT=t;
  if(fx.prev&&PREVOK)cx.drawImage(PREV,fx.pdx,0,cw,ch);
  cx.save();
  if(fx.wipe<1){cx.beginPath();cx.rect(0,0,cw*fx.wipe,ch);cx.clip()}
  const pz=1+.035*beatPulse(t==null?null:gT),bh=cutHit(c,t),ba=clamp(S.bsAmt,10,250)/100,bz=(S.bsFx==='punch'||S.bsFx==='both')?1+.07*bh*ba:1;cx.translate(cw/2+fx.dx,ch/2);cx.scale(fx.sc*pz*bz,fx.sc*pz*bz);cx.translate(-cw/2,-ch/2);
  if(fx.fa<1)cx.globalAlpha=fx.fa;
  paintBase(c,prog);
  cx.restore();
  if(t!=null&&S.trans!=='none'&&S.trans!=='fade'&&S.trans!=='white'&&c.dur-t<.25)snapPrev(); 
  applyFx(t,fx);
  if(fx.a>0){cx.fillStyle=`rgba(${fx.ov},${fx.a})`;cx.fillRect(0,0,cw,ch)}
  if(bh>0&&(S.bsFx==='flash'||S.bsFx==='both')){cx.fillStyle=`rgba(255,255,255,${Math.min(.8,.32*bh*ba).toFixed(3)})`;cx.fillRect(0,0,cw,ch)}
  if(S.vig){const g=cx.createRadialGradient(cw/2,ch/2,Math.min(cw,ch)*.3,cw/2,ch/2,Math.hypot(cw,ch)*.55);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');cx.fillStyle=g;cx.fillRect(0,0,cw,ch)}
  if(S.cine){const bh=ch*.11;cx.fillStyle='#000';cx.fillRect(0,0,cw,bh);cx.fillRect(0,ch-bh,cw,bh)}
  if(logo)drawLogo(cw,ch);
  drawFx();drawTexts();
  present();
}
function redraw(){if(busy)return;readS();const c=clips.find(x=>x.id===sel)||clips[0];c?drawFrame(c,0,null):placeholder()}
async function showFrame(){const c=clips.find(x=>x.id===sel)||clips[0];if(c&&c.type==='vid'){await seekTo(c.el,c.start);if(!busy)await ensureFocus([c])}redraw()}


function setTheme(t,quiet){
  document.documentElement.dataset.theme=t;
  document.querySelectorAll('.tw').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===t));
  drawWaves();if(!quiet)queueSave();
}
$('#themes').innerHTML=THEMES.map(([id,n,c])=>`<button class="tw" data-t="${id}" style="background:${c}" title="${n}" aria-label="${n} theme" aria-pressed="false"></button>`).join('');
function saveLook(){ 
  if(!TOKEN)return;
  const fx=!document.documentElement.classList.contains('nofx');
  gs('saveLook',TOKEN,document.documentElement.dataset.theme,fx,document.documentElement.dataset.hfx||'notes').then(()=>document.dispatchEvent(new CustomEvent('look-saved'))).catch(e=>{if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err')}});
}
$('#themes').onclick=e=>{const b=e.target.closest('.tw');if(b){setTheme(b.dataset.t);saveLook()}};
{const hs=$('#hfxSel'),rt=document.documentElement;if(!rt.dataset.hfx)rt.dataset.hfx='notes';hs.value=rt.dataset.hfx;hs.onchange=()=>{rt.dataset.hfx=hs.value;saveLook()}}
{const t0=document.documentElement.dataset.theme;setTheme(THEMES.some(t=>t[0]===t0)?t0:'noir',true)} 

$('#chips').innerHTML=FILTERS.map(([f,n],i)=>`<button class="chip" data-f="${f}" aria-pressed="${i===0}"><span class="sw" style="filter:${f||'none'}"></span>${n}</button>`).join('');
$('#chips').onclick=e=>{
  const b=e.target.closest('.chip');if(!b)return;
  $('#preset').value=b.dataset.f;[...$('#chips').children].forEach(c=>c.setAttribute('aria-pressed',c===b));redraw();queueSave();
};
function collectSettings(){const o={};SETTING_IDS.forEach(id=>{const e=$('#'+id);o[id]=e.type==='checkbox'?e.checked:e.value});o.theme=document.documentElement.dataset.theme;return o}
function applySettings(o){
  SETTING_IDS.forEach(id=>{
    if(!(id in o))return;const e=$('#'+id);
    if(e.type==='checkbox')e.checked=!!o[id];
    else if(e.tagName==='SELECT'){if([...e.options].some(x=>x.value===String(o[id])))e.value=o[id]}
    else e.value=o[id];
  });
  LABELS.forEach(([a,b])=>{$('#'+b).textContent=$('#'+a).value});
  [...$('#chips').children].forEach(c=>c.setAttribute('aria-pressed',c.dataset.f===$('#preset').value));
  setSize();redraw();
}
function queueSave(){
  queueProject();
  if(!TOKEN||$('#gate').hidden===false)return;
  clearTimeout(sT);
  sT=setTimeout(async()=>{try{await gs('saveSettings',TOKEN,JSON.stringify(collectSettings()));$('#setmsg').textContent='Your settings are saved to your account.'}catch(e){}},1500);
}
const onSet=e=>{if(SETTING_IDS.includes(e.target.id))queueSave()};
document.addEventListener('change',onSet);document.addEventListener('input',onSet);
async function loadServerSettings(){try{const s=await gs('loadSettings',TOKEN);if(s)applySettings(JSON.parse(s))}catch(e){}loadBrandList()}
$('#bReset').onclick=()=>{if(DEFAULTS){applySettings(DEFAULTS);$('#setmsg').textContent='Look and sound reset to defaults.';queueSave()}};


const mDur=m=>{const d=m&&m.el&&m.el.duration;return isFinite(d)&&d>0?d:0};
function mEnd(m,T){
  if(m.e===0)return T;
  if(m.e>0)return Math.min(m.e,T);
  const d=mDur(m);return d?Math.min(T,m.s+Math.max(.1,d-(m.i||0))):T;
}
const mPos=(m,t)=>{const d=mDur(m);return d?((((m.i||0)+(t-m.s))%d)+d)%d:Math.max(0,(m.i||0)+t-m.s)};
const anyBpm=()=>musics.some(m=>m.a.bpm>0);
const mkTrack=o=>({id:o.id||++mid,name:o.name||'Music',el:o.el,a:o.a||{peaks:null,bpm:null,off:0,len:0},s:Math.max(0,+o.s||0),e:o.e==null?null:+o.e,i:Math.max(0,+o.i||0),v:o.v==null?100:clamp(+o.v,0,100)});
function mPlace(m){
  const T=total(),others=musics.filter(x=>x!==m);
  if(!others.length)return 0;
  let mx=0;
  for(const x of others){
    if(x.e===0)return 0;
    const d=mDur(x),en=x.e>0?x.e:(d?x.s+Math.max(.1,d-(x.i||0)):0);
    if(!en)return 0;
    mx=Math.max(mx,en);
  }
  return(T&&mx>=T-.5)?0:+mx.toFixed(2);
}
/* Real hit map of a song: where the beats and accents really are (bass-weighted), plus a loudness curve.
   It follows tempo changes, breaks and syncopation because it reads the audio itself, not a fixed BPM grid. */
function reactMap(buf){
  const d=buf.getChannelData(0),sr=buf.sampleRate,n=d.length,hop=Math.max(1,Math.floor(sr/100)),F=Math.min(Math.floor(n/hop),120000);
  if(F<50)return null;
  const k=1-Math.exp(-2*Math.PI*160/sr),bass=new Float32Array(F),full=new Float32Array(F);let lp=0;
  for(let i=0;i<F;i++){let sb=0,sf=0;const a0=i*hop,b0=a0+hop;for(let j=a0;j<b0;j++){const x=d[j];lp+=k*(x-lp);sb+=lp*lp;sf+=x*x}bass[i]=Math.sqrt(sb/hop);full[i]=Math.sqrt(sf/hop)}
  const flux=new Float32Array(F);
  for(let i=5;i<F;i++){
    const mb=(bass[i-1]+bass[i-2]+bass[i-3]+bass[i-4]+bass[i-5])/5,mf=(full[i-1]+full[i-2]+full[i-3]+full[i-4]+full[i-5])/5;
    flux[i]=Math.max(0,bass[i]-mb)+.6*Math.max(0,full[i]-mf);
  }
  const R=40,nb=Math.ceil(F/100),lm=new Float32Array(nb);
  for(let i=0;i<F;i++){const b=(i/100)|0;if(flux[i]>lm[b])lm[b]=flux[i]}
  const on=[],os=[];let sum=0,cnt=0;
  for(let i=0;i<Math.min(F,R);i++){sum+=flux[i];cnt++}
  for(let i=0;i<F;i++){
    const add=i+R,del=i-R-1;if(add<F&&add>=R){sum+=flux[add];cnt++}if(del>=0){sum-=flux[del];cnt--}
    const f=flux[i];if(f<=0)continue;
    const b=(i/100)|0,ref=Math.max(lm[Math.max(0,b-1)],lm[b],lm[Math.min(nb-1,b+1)])||1,thr=(sum/Math.max(1,cnt))*1.5+ref*.12;
    if(f<thr)continue;
    let pk=true;for(let j=Math.max(0,i-4);j<=Math.min(F-1,i+4);j++)if(flux[j]>f){pk=false;break}
    if(!pk)continue;
    const st=clamp(f/ref,.3,1),t=i/100;
    if(on.length&&t-on[on.length-1]<.1){if(st>os[os.length-1]){on[on.length-1]=t;os[os.length-1]=st}continue}
    on.push(t);os.push(st);
  }
  const en=new Float32Array(F),ka=1-Math.exp(-1/12);let sm=0;
  for(let i=0;i<F;i++){sm+=ka*(full[i]-sm);en[i]=sm}
  const eb=new Float32Array(nb);for(let i=0;i<F;i++){const b=(i/100)|0;if(en[i]>eb[b])eb[b]=en[i]}
  for(let i=0;i<F;i++){const b=(i/100)|0,ref=Math.max(eb[Math.max(0,b-2)],eb[b],eb[Math.min(nb-1,b+2)])||1;en[i]=Math.pow(clamp(en[i]/ref,0,1),1.6)}
  return{on:Float32Array.from(on),os:Float32Array.from(os),en:en};
}
function rxHit(rx,p){
  const q=p+.04,on=rx.on;let lo=0,hi=on.length-1,i=-1;
  while(lo<=hi){const mid=(lo+hi)>>1;if(on[mid]<=q){i=mid;lo=mid+1}else hi=mid-1}
  const one=j=>{if(j<0)return 0;const dt=q-on[j];return dt>.8?0:rx.os[j]*Math.exp(-dt*7.5)*(1-Math.exp(-dt*90))};
  return clamp(Math.max(one(i),one(i-1))*1.35,0,1);
}
/* What the logo feels from the music at global time t: hit = sharp accent (0..1), flow = smooth loudness (0..1). */
function logoBeat(t){
  const T=total()||1e9;let m=null;
  for(const x of musics){if(t>=x.s-.001&&t<mEnd(x,T)){m=x;break}}
  if(!m)return{hit:0,flow:0};
  const rx=m.a.rx;
  if(S.wmSrc!=='grid'&&rx&&rx.on.length){
    const p=mPos(m,t);
    return{hit:rxHit(rx,p),flow:rx.en[Math.min(rx.en.length-1,Math.max(0,Math.floor(p*100)))]||0};
  }
  const h=beatPulse(t,true);
  return{hit:h,flow:h*.7};
}
async function analyzeMusic(m,file){
  const a=m.a,here=()=>musics.some(x=>x.a===a);
  try{
    audio();
    let buf=null;if(m.el&&m.el.isBuf){await m.el._ready;buf=m.el._buf}
    if(!buf)buf=await AC.decodeAudioData(await file.arrayBuffer());
    if(!here())return;
    const d=buf.getChannelData(0),sr=buf.sampleRate,n=d.length,B=180,seg=Math.max(1,Math.floor(n/B)),pk=new Float32Array(B);
    let top=0;
    for(let i=0;i<B;i++){let mx=0;const a0=i*seg,b0=Math.min(n,a0+seg),st=Math.max(1,seg>>7);for(let j=a0;j<b0;j+=st){const v=Math.abs(d[j]);if(v>mx)mx=v}pk[i]=mx;if(mx>top)top=mx}
    a.peaks=Array.from(pk,v=>v/(top||1));a.len=buf.duration;
    try{a.rx=reactMap(buf)}catch(err){a.rx=null}
    const hop=Math.max(1,Math.floor(sr/100)),maxF=Math.min(Math.floor(n/hop),9000),e=new Float32Array(maxF);
    for(let i=0;i<maxF;i++){let s=0,c=0;const a0=i*hop;for(let j=a0;j<a0+hop;j+=4){s+=d[j]*d[j];c++}e[i]=Math.sqrt(s/c)}
    const o=new Float32Array(maxF);for(let i=1;i<maxF;i++)o[i]=Math.max(0,e[i]-e[i-1]);
    const ac=[];let bestL=0,bestS=0;
    for(let L=30;L<=100;L++){
      let s=0;for(let i=0;i+L<maxF;i++)s+=o[i]*o[i+L];
      ac[L]=s;const bpm=6000/L,w=Math.exp(-.5*Math.pow(Math.log2(bpm/118)/.7,2));
      if(s*w>bestS){bestS=s*w;bestL=L}
    }
    if(bestL>30&&bestL<100){
      const y0=ac[bestL-1],y1=ac[bestL],y2=ac[bestL+1],den=y0-2*y1+y2,sh=den?clamp(.5*(y0-y2)/den,-.5,.5):0;
      a.bpm=Math.round(6000/(bestL+sh)*10)/10;
    }else a.bpm=bestL?Math.round(6000/bestL*10)/10:0;
    if(a.bpm>0){const Lf=6000/a.bpm;let bp=0,bs=-1;for(let p=0;p<Lf;p+=.5){let q=0;for(let t=p;t<maxF;t+=Lf)q+=o[Math.round(t)]||0;if(q>bs){bs=q;bp=p}}a.off=bp/100}
  }catch(err){if(here()){a.bpm=0}}
  if(here())render();
}
async function setMusic(f,name,driveId,p){
  p=p||{};
  const el=new BufAudio(f),nm=name||f.name,fresh=p.s==null;
  if(driveId)el._dv={st:'done',id:driveId,mime:f.type||'audio/mpeg',name:nm,sz:f.size};
  else if(f instanceof File)el._dv=queueUpload(f,'music','music');
  const m=mkTrack({id:p.id,name:nm,el,s:p.s,e:p.e,i:p.i,v:p.v});
  if(!fresh)mid=Math.max(mid,m.id);
  musics.push(m);
  if(fresh){
    MSEL=m.id;
    try{await el._ready}catch(e){}
    if(musics.includes(m)){m.s=mPlace(m)}
  }
  if(musics.includes(m)){render();analyzeMusic(m,f)}
}
const IMG_MAX=2400; 
async function loadImg(src,max=IMG_MAX){
  let blob=src,tmp='',el=null;
  if(typeof src==='string'){try{blob=await(await fetch(src)).blob()}catch(e){return null}}
  const gif=blob.type==='image/gif';
  try{if(!gif&&window.createImageBitmap)el=await createImageBitmap(blob,{imageOrientation:'from-image'})}catch(e){el=null}
  if(!el){ 
    tmp=URL.createObjectURL(blob);const im=new Image();im.src=tmp;await im.decode().catch(()=>{});
    if(!im.naturalWidth){URL.revokeObjectURL(tmp);return null}
    el=im;
  }
  let[w,h]=dimOf(el);
  if(!w||!h){if(el.close)el.close();if(tmp)URL.revokeObjectURL(tmp);return null}
  if(!gif&&Math.max(w,h)>max){
    const k=max/Math.max(w,h),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));
    const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(el,0,0,c.width,c.height);
    if(el.close)el.close();if(tmp){URL.revokeObjectURL(tmp);tmp=''}
    el=c;w=c.width;h=c.height;
  }
  const t=document.createElement('canvas');t.width=192;t.height=108;
  const tg=t.getContext('2d'),tk=Math.max(192/w,108/h);tg.fillStyle='#000';tg.fillRect(0,0,192,108);
  tg.drawImage(el,(192-w*tk)/2,(108-h*tk)/2,w*tk,h*tk);
  return{el,thumb:t.toDataURL('image/jpeg',.72)};
}
async function loadVid(url){
  const el=document.createElement('video');el.src=url;el.preload='metadata';el.playsInline=true;
  await new Promise(r=>{el.onloadedmetadata=r;el.onerror=r});
  if(!isFinite(el.duration)){await new Promise(r=>{el.ontimeupdate=()=>{el.ontimeupdate=null;r()};el.currentTime=1e7;setTimeout(r,3000)})}
  const dur=isFinite(el.duration)?el.duration:0;
  if(!dur)return null;
  let thumb='';
  try{
    el.currentTime=Math.min(.1,dur/2);await new Promise(r=>{el.onseeked=r;setTimeout(r,2000)});
    const t=document.createElement('canvas');t.width=96;t.height=54;
    const k=Math.max(96/el.videoWidth,54/el.videoHeight);
    t.getContext('2d').drawImage(el,(96-el.videoWidth*k)/2,(54-el.videoHeight*k)/2,el.videoWidth*k,el.videoHeight*k);
    thumb=t.toDataURL('image/jpeg',.7);
  }catch(e){}
  return{el,dur,thumb};
}
async function addFiles(list){
  list=[...list];if(!list.length)return[];pushHist();const made=[];
  
  const jobs=list.map(f=>{
    if(f.type.startsWith('audio/'))return{f,aud:true};
    const im=f.type.startsWith('image/');
    if(!im&&!f.type.startsWith('video/'))return null;
    return{f,im,dv:queueUpload(f,'media',im?'image':'video'),L:null};
  }).filter(Boolean);
  let ni=0;
  const work=async()=>{
    while(ni<jobs.length){
      const j=jobs[ni++];if(j.aud)continue;
      try{j.L=j.im?await loadImg(j.f):await loadVid(URL.createObjectURL(j.f))}catch(e){j.L=null}
    }
  };
  await Promise.all([work(),work(),work()]);
  for(const j of jobs){
    if(j.aud){await setMusic(j.f);continue}
    if(!j.L){j.dv.cancel=true;say('Could not read "'+j.f.name+'". Try another file.','err');continue}
    j.L.el._dv=j.dv;
    const nc=j.im
      ?mk({type:'img',name:j.f.name,el:j.L.el,dur:3,thumb:j.L.thumb})
      :mk({type:'vid',name:j.f.name,el:j.L.el,dur:j.L.dur,thumb:j.L.thumb,srcDur:j.L.dur,start:0,end:j.L.dur,speed:1,mute:false,sp:null});
    clips.push(nc);made.push(nc);
  }
  if(sel===null&&clips.length)sel=clips[0].id;
  render();redraw();
  return made;
}
$('#fMedia').onchange=e=>{const files=[...e.target.files];e.target.value='';addFiles(files)};
const addMusicFiles=async list=>{
  list=[...list].filter(f=>/^audio\//.test(f.type)||/\.(mp3|m4a|aac|wav|ogg|oga|flac|opus|weba)$/i.test(f.name));
  if(!list.length)return;
  pushHist();
  for(const f of list)await setMusic(f);
  say(list.length>1?`${list.length} songs added. Drag each bar under the timeline to move it, or drag its ends to stretch it.`:'Song added. Drag its bar under the timeline to move it, or drag either end to stretch it.','ok');
};
$('#fMusic').onchange=e=>{const f=[...e.target.files];e.target.value='';addMusicFiles(f)};
$('#fMusic2').onchange=e=>{const f=[...e.target.files];e.target.value='';addMusicFiles(f)};
const dz=$('#clipsPanel'),isFiles=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
['dragenter','dragover'].forEach(v=>dz.addEventListener(v,e=>{if(isFiles(e)){e.preventDefault();dz.classList.add('drag')}}));
['dragleave','drop'].forEach(v=>dz.addEventListener(v,e=>{dz.classList.remove('drag')}));
dz.addEventListener('drop',e=>{if(isFiles(e)){e.preventDefault();if(!busy)addFiles([...e.dataTransfer.files])}});

$('#bTitle').onclick=()=>{
  if(busy)return;pushHist();
  const c=mk({type:'title',name:'Title card',dur:4,title:{text:'Your title',sub:'Subtitle',bg:6,st:0}});titleThumb(c);
  const i=clips.findIndex(x=>x.id===sel);clips.splice(i>=0?i+1:0,0,c);sel=c.id;render();redraw();
};


const STUDIO={name:'Osia Atelier',tag:'Every frame tells a story.'};
function defName(){return 'Osia-Atelier_'+new Date().toLocaleDateString('en-CA')} 
/* Every download or upload gets its own date and time, so the same export saved twice never shares a name (no "download again?" prompt) */
function outName(){
  const d=new Date(),z=n=>String(n).padStart(2,'0'),
  stamp=`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}_${z(d.getHours())}-${z(d.getMinutes())}-${z(d.getSeconds())}`;
  let b=String(($('#fname').value||'').trim()||'Osia-Atelier').replace(/[\\/:*?"<>|]+/g,'-').replace(/\.(mp4|webm)$/i,'');
  b=b.replace(/[_\s-]*\d{4}-\d{2}-\d{2}(_\d{2}-\d{2}(-\d{2})?)?$/,'')||'Osia-Atelier';
  return b+'_'+stamp;
}
function osiaCard(kind){
  if(busy)return;pushHist();
  const intro=kind==='in',c=mk({type:'title',name:intro?'Osia intro':'Osia outro',dur:intro?5:5.5,title:{text:STUDIO.name,sub:intro?STUDIO.tag:'Thank you! Book your next story with us.',bg:6,st:0,an:'rise',mono:true}}); 
  titleThumb(c);if(intro)clips.unshift(c);else clips.push(c);
  sel=c.id;render();redraw();
}
$('#bOsiaIn').onclick=()=>osiaCard('in');
$('#bOsiaOut').onclick=()=>osiaCard('out');
$('#bLower').onclick=()=>{
  if(busy)return;pushHist();
  const d=new Date().toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
  texts.push({id:++tid,text:'Event name \u00b7 '+d,start:.5,end:6.5,pos:'bot',size:'m',color:'gold',font:'Newsreader',style:'box',anim:'slide'});
  renderTexts();redraw();
};
const OSIA_PRESET={n:'Osia Signature',logo:null,s:{wmSz:13,wmOp:88,wmAnim:'fade',wmShadow:true,preset:'',br:100,co:104,sa:96,bl:0,vig:true,cine:false,trans:'leak',motion:'auto',vvol:100,mvol:65,mfadein:true,mfade:true,mduck:true,pulse:false,sreframe:true,grade:'gold',gstr:45,glow:35,grain:25,leak:20}};


function updColBar(){
  const imgs=clips.filter(c=>c.type==='img'),bar=$('#colBar');
  bar.hidden=imgs.length<2;
  const n=imgs.filter(c=>PICK.has(c.id)).length,m=$('#bColMake');
  m.disabled=busy||n<2;m.textContent=n>=2?`Make collage (${n})`:'Make collage';
  $('#bColAll').textContent=imgs.length&&n===imgs.length?'Clear selection':'Select all images';
}
function makeCollages(list){
  const n=list.length,k=Math.ceil(n/COL_MAX),out=[],skip=new Set(list);let at=0;
  pushHist();
  for(let g=0;g<k;g++){
    const sz=Math.floor(n/k)+(g<n%k?1:0),grp=list.slice(at,at+sz);at+=sz;
    const c=mk({type:'collage',name:'Collage',dur:clamp(2+grp.length,3,10),
      col:{items:grp.map(x=>({el:x.el,name:x.name,rot:x.rot||0,flip:!!x.flip,an:colAnchor(x,skip)})),layout:pickLayout(grp.length),gap:2,round:2,bg:0,anim:1,fit:'stretch'}});
    collageThumb(c);
    const idx=clips.indexOf(grp[0]);clips.splice(idx,0,c);
    clips=clips.filter(x=>!grp.includes(x));
    out.push(c);skip.add(c);
  }
  list.forEach(x=>PICK.delete(x.id));
  sel=out[0].id;render();redraw();
  return out;
}
$('#bColAll').onclick=()=>{
  if(busy)return;
  const imgs=clips.filter(c=>c.type==='img');
  if(imgs.length&&imgs.every(c=>PICK.has(c.id)))PICK.clear();else imgs.forEach(c=>PICK.add(c.id));
  renderList();updColBar();
};
$('#bColMake').onclick=()=>{
  if(busy)return;
  const pk=clips.filter(c=>c.type==='img'&&PICK.has(c.id));
  if(pk.length<2)return say('Tick at least 2 images first.','err');
  const r=makeCollages(pk);
  say(r.length>1?`Made ${r.length} collages.`:'Collage made. Change its layout in the edit panel below.','ok');
};
document.addEventListener('change',e=>{
  const id=e.target.dataset&&e.target.dataset.pick;if(id===undefined)return;
  if(e.target.checked)PICK.add(+id);else PICK.delete(+id);
  const row=e.target.closest('.item');if(row)row.classList.toggle('pickd',e.target.checked);
  updColBar();
});
$('#fCollage').onchange=async e=>{
  const files=[...e.target.files].filter(f=>f.type.startsWith('image/'));e.target.value='';
  if(!files.length||busy)return;
  if(files.length<2)return say('Choose 2 or more images for a collage.','err');
  const made=(await addFiles(files))||[],imgs=made.filter(c=>c.type==='img');
  if(imgs.length>=2){const r=makeCollages(imgs);say(r.length>1?`Made ${r.length} collages.`:'Collage made. Change its layout in the edit panel below.','ok')}
};


function renderList(){
  [...PICK].forEach(id=>{if(!clips.some(c=>c.id===id&&c.type==='img'))PICK.delete(id)});
  $('#list').innerHTML=clips.length?clips.map((c,i)=>`
    <div class="item${c.id===sel?' sel':''}${PICK.has(c.id)?' pickd':''}" data-id="${c.id}" draggable="true">
      ${c.type==='img'?`<input type="checkbox" class="pk" data-pick="${c.id}" ${PICK.has(c.id)?'checked':''} aria-label="Select for collage">`:''}
      <div class="th" style="${c.thumb?`background-image:url(${c.thumb})`:''}">${c.thumb?'':'video'}</div>
      <div class="nm" title="${esc(label(c))}">${esc(label(c))}</div>
      ${c.type!=='vid'?`<input type="number" min="1" max="60" step="0.5" value="${+c.dur.toFixed(2)}" data-act="dur" aria-label="Seconds"> <span style="font-size:12px;color:var(--mut)">s</span>`:`<span style="font-size:12px;color:var(--mut)">${fmt(c.dur)}</span>`}
      ${c.type==='vid'?`<button data-act="mu" title="${c.mute?'Sound off':'Sound on'}" aria-label="${c.mute?'Unmute this clip':'Mute this clip'}">${c.mute?IC('mute'):IC('vol')}</button>`:''}
      <button data-act="up" ${i?'':'disabled'} aria-label="Move up">${IC('up')}</button>
      <button data-act="dn" ${i<clips.length-1?'':'disabled'} aria-label="Move down">${IC('down')}</button>
      <button data-act="rm" aria-label="Remove">${IC('x')}</button>
    </div>`).join(''):'<div class="empty">No clips yet. Drop videos and images here, or use the buttons above.</div>';
}
function mLen(m){
  const T=total();let en;
  if(T)en=mEnd(m,T);else{const d=mDur(m);en=m.e>0?m.e:(d?m.s+d-(m.i||0):m.s)}
  return Math.max(0,en-m.s);
}
const mBox=(m,T)=>{const s=Math.min(m.s,Math.max(0,T-.2));return{s,e:Math.max(s+.2,mEnd(m,T))}};
function musicCard(m){
  const a=m.a,T=total(),d=mDur(m),len=mLen(m),lenV=m.e===0?0:+len.toFixed(1);
  const loops=!!(d&&len>(d-(m.i||0))+.05);
  const info=a.bpm===null?'Analyzing the beat...':(a.bpm?`About ${Math.round(a.bpm)} BPM`:'Tempo not detected');
  return `<div class="item mus${m.id===MSEL?' sel':''}" data-mid="${m.id}"><div class="th">music</div><div class="mi"><span class="nm">${esc(m.name)}</span><canvas class="wave" data-mid="${m.id}" width="320" height="34"></canvas><span class="mt">${info}${d?' &middot; song '+fmt(d):''}${loops?' &middot; looping':''}</span><div class="mrow"><label>Start <input type="number" data-m="s" min="0" step="0.1" value="${+m.s.toFixed(2)}"> s</label><label title="0 means until the video ends">Length <input type="number" data-m="len" min="0" step="0.1" value="${lenV}"> s</label><label>Vol <input type="range" data-m="v" min="0" max="100" value="${m.v}"></label><button data-ma="end" title="Stretch this song to the end of the video (it loops if it is shorter)">Fill to end</button><button data-ma="rst" title="Back to the full song, played once">Full song</button></div></div><button data-ma="rm" aria-label="Remove this song">${IC('x')}</button></div>`;
}
function renderMusic(){
  const pend=PR.pms.map(p=>`<div class="item" style="cursor:default"><div class="th">music</div><div class="mi"><span class="nm">${esc(p.name||'Music')}</span><span class="mt mLoad" data-mid="${p.id}">${p.bad?'Could not load this song. Reload to try again.':'Loading music from Drive...'}</span></div></div>`).join('');
  const html=pend+musics.map(musicCard).join('');
  ['#mlist','#mlist2'].forEach(s=>{const b=$(s);if(b)b.innerHTML=html});
  drawWaves();
}
function drawWaves(){
  const col=getComputedStyle(document.documentElement).getPropertyValue('--ac').trim()||'#233a66';
  document.querySelectorAll('canvas.wave[data-mid]').forEach(w=>{
    const m=musics.find(x=>x.id==w.dataset.mid);if(!m||!m.a.peaks)return;
    const g=w.getContext('2d'),W=w.width,H=w.height,P=m.a.peaks,n=P.length,bw=W/n,d=mDur(m)||m.a.len||0,i0=m.i||0,len=mLen(m)||Math.max(.1,d-i0);
    g.clearRect(0,0,W,H);g.fillStyle=col;
    P.forEach((p,k)=>{
      const pos=(k+.5)/n*d,u=!d||(pos>=i0&&pos<i0+len)||(i0+len>d&&pos<i0+len-d);
      g.globalAlpha=u?.9:.22;const h=Math.max(2,p*H*.95);g.fillRect(k*bw+.5,(H-h)/2,Math.max(1,bw-1.5),h);
    });
    g.globalAlpha=1;
  });
}
function mSelect(id){
  MSEL=id;
  document.querySelectorAll('.tk.mu').forEach(b=>b.classList.toggle('on',+b.dataset.mid===id));
  document.querySelectorAll('.mus').forEach(c=>c.classList.toggle('sel',+c.dataset.mid===id));
}
function mFields(m){
  document.querySelectorAll('.mus[data-mid="'+m.id+'"]').forEach(c=>{
    const a=c.querySelector('[data-m=s]'),b=c.querySelector('[data-m=len]');
    if(a&&document.activeElement!==a)a.value=+m.s.toFixed(2);
    if(b&&document.activeElement!==b)b.value=m.e===0?0:+mLen(m).toFixed(1);
  });
}
function mVizUpdate(m){
  const tk=$('#trk'),T=total();if(!tk||!T)return;
  const old=tk.querySelector('svg.wv[data-mid="'+m.id+'"]');if(!old)return;
  const bx=mBox(m,T);old.outerHTML=musicViz(m,T,tk.clientWidth||320,bx.s,bx.e);
}
function mRefresh(){if(S.bsync&&!busy&&bsApply()){render();renderTracks();return}renderMusic();renderTracks();queueProject()}
function mCardEvents(box){
  if(!box)return;
  const find=el=>{const c=el.closest&&el.closest('.mus');return c?musics.find(x=>x.id==c.dataset.mid):null};
  box.addEventListener('click',e=>{
    const m=find(e.target);if(!m)return;
    const b=e.target.closest('[data-ma]');
    if(!b){mSelect(m.id);return}
    if(busy)return;
    const a=b.dataset.ma;
    if(a==='rm'){pushHist();try{m.el.pause()}catch(x){}musics=musics.filter(x=>x!==m);if(MSEL===m.id)MSEL=0;render();say('Song removed. Undo brings it back.','ok');return}
    if(a==='end'){pushHist();m.e=0;mRefresh();say('The song now stretches to the end of the video and loops if it is shorter.','ok');return}
    if(a==='rst'){pushHist();m.e=null;m.i=0;mRefresh();say('Back to the full song, played once.','ok')}
  });
  box.addEventListener('change',e=>{
    const t=e.target,k=t.dataset&&t.dataset.m;if(!k||k==='v')return;
    const m=find(t);if(!m)return;
    if(busy){mRefresh();return}
    const T=total(),v=+t.value;
    if(!isFinite(v)){mRefresh();return}
    pushHist();
    if(k==='s'){
      const ns=clamp(Math.round(v*10)/10,0,T?Math.max(0,T-.5):1e6);
      if(m.e>0)m.e=+(m.e+(ns-m.s)).toFixed(2);
      m.s=ns;
    }else if(k==='len'){
      if(v<=0)m.e=0;
      else{const en=m.s+Math.max(.5,v);m.e=T&&en>=T-.04?0:+en.toFixed(2)}
    }
    mRefresh();
  });
  box.addEventListener('input',e=>{
    const t=e.target;if(!t.dataset||t.dataset.m!=='v')return;
    const m=find(t);if(!m)return;
    m.v=clamp(+t.value||0,0,100);coalesce();
    document.querySelectorAll('.mus[data-mid="'+m.id+'"] input[data-m=v]').forEach(x=>{if(x!==t)x.value=m.v});
  });
}
mCardEvents($('#mlist'));mCardEvents($('#mlist2'));
function renderTl(){
  tlApply();
  $('#tl').innerHTML=clips.map(c=>`<div class="seg${c.id===sel?' sel':''}" data-id="${c.id}" style="flex:${c.dur};${c.thumb?`background-image:url(${c.thumb})`:''}" title="${esc(label(c))} (${fmt(c.dur)})"></div>`).join('')+'<i id="pg"></i>';
  if(sel!==TLSEL){TLSEL=sel;const g=$('#tl .seg.sel'),sc=$('#tlscroll');if(g&&sc){const a=g.offsetLeft,b=a+g.offsetWidth;if(a<sc.scrollLeft+8||b>sc.scrollLeft+sc.clientWidth-8)sc.scrollLeft=Math.max(0,a-sc.clientWidth*.3)}}
}
function render(){
  if(!busy)bsApply();
  renderList();updColBar();renderMusic();renderTl();
  if(!busy)say(clips.length?`${clips.length} clip${clips.length>1?'s':''}, ${fmt(total())} total${musics.length?' plus music':''}.`:'Add a video or image to get started.');
  renderInsp();updHist();
  $('#bBeat').disabled=busy||!anyBpm();
  if(!busy&&!clips.length)placeholder();
  queueProject();
}
function renderTexts(){
  const sl=(k,list,v)=>`<select data-k="${k}">${opts(list,v)}</select>`,tt=texts.filter(L=>!L.fx);
  $('#tlist').innerHTML=tt.length?tt.map(L=>`
    <div class="tx" data-tid="${L.id}">
      <div class="row" style="margin:0"><input type="text" data-k="text" value="${esc(L.text)}" placeholder="Type text or an emoji" style="flex:1;min-width:0"><button data-tx="rm" aria-label="Remove text">&times;</button></div>
      <div class="sub3">${sl('font',FONTS,L.font)}${sl('style',STYLES,L.style)}${sl('anim',ANIMS,L.anim)}</div>
      <div class="sub3">${sl('pos',POSS,L.pos)}${sl('size',TSIZES,L.size)}${sl('color',TCOLS,L.color)}</div>
      <div class="grid">
        <label class="f">Starts at (s)<input type="number" data-k="start" min="0" step="0.5" value="${L.start}"></label>
        <label class="f">Ends at (s, 0 = to the end)<input type="number" data-k="end" min="0" step="0.5" value="${L.end}"></label>
      </div>
    </div>`).join(''):'<div class="empty">No text yet. Add a title, caption or emoji.</div>';
  renderFx();
  queueProject();
}
function renderFx(){
  const sl=(k,list,v)=>`<select data-k="${k}">${opts(list,v)}</select>`,fl=texts.filter(L=>L.fx);
  const head=L=>`<div class="row" style="margin:0;align-items:center"><b style="flex:1">${fxName(L)}</b><button data-tx="rm" aria-label="Remove effect">&times;</button></div>`;
  const co=m=>'<option value="">Pick a clip</option>'+clips.map((c,i)=>`<option value="${i}">Clip ${i+1} (${fmtT(clipStart(c.id)+(m?c.dur:0))})</option>`).join('');
  const timing=L=>`<div class="grid">
        <label class="f">Starts at (s)<input type="number" data-k="start" min="0" step="0.5" value="${+(L.start||0).toFixed(2)}"></label>
        <label class="f">Length (s, 0 = to the end)<input type="number" data-k="len" min="0" step="0.5" value="${L.end>0?+(L.end-(L.start||0)).toFixed(2):0}"></label>
      </div>${clips.length?`<div class="grid"><label class="f">Start at the start of clip<select data-k="atstart">${co(0)}</select></label><label class="f">End at the end of clip<select data-k="atend">${co(1)}</select></label></div>`:''}`;
  $('#flist').innerHTML=fl.length?fl.map(L=>{
    const kd=fxKind(L);
    if(kd==='shimmer')return `
    <div class="tx" data-tid="${L.id}">
      ${head(L)}
      <div class="sub3">${sl('amount',FX_AMOUNT,L.amount)}${sl('speed',FX_SPEED,L.speed)}${sl('size',FX_SIZE,L.size)}</div>
      <div class="sub3">${sl('style',FX_SHIM,L.style||'all')}${sl('color',FX_COLORS,L.color)}${sl('dir',FX_DIR,L.dir||'right')}</div>
      ${timing(L)}
    </div>`;
    if(kd==='float')return `
    <div class="tx" data-tid="${L.id}">
      ${head(L)}
      <div class="sub3">${sl('shape',FX_SHAPE,L.shape||'mix')}${sl('amount',FX_AMOUNT,L.amount)}${sl('speed',FX_SPEED,L.speed)}</div>
      <div class="sub3">${sl('size',FX_SIZE,L.size)}${sl('sway',FX_SWAY,L.sway)}${sl('look',FX_LOOK,L.look)}</div>
      <div class="sub3">${sl('color',FX_COLORS,L.color)}${sl('dir',FX_DIR,L.dir||'up')}</div>
      ${timing(L)}
    </div>`;
    return `
    <div class="tx" data-tid="${L.id}">
      ${head(L)}
      <div class="sub3">${sl('amount',FX_AMOUNT,L.amount)}${sl('speed',FX_SPEED,L.speed)}${sl('size',FX_SIZE,L.size)}</div>
      <div class="sub3">${sl('sway',FX_SWAY,L.sway)}${sl('look',FX_LOOK,L.look)}${sl('color',FX_COLORS,L.color)}</div>
      <div class="sub3">${sl('dir',FX_DIR,L.dir||'down')}</div>
      ${timing(L)}
    </div>`}).join(''):'<div class="empty">No effects yet.</div>';
}
function renderAll(){render();renderTexts();redraw()}
function renderInsp(){
  const c=clips.find(x=>x.id===sel),el=$('#insp');
  if(!c){el.innerHTML='';return}
  const v=c.type==='vid',im=c.type==='img',ti=c.type==='title',co=c.type==='collage',enhanced=!ti&&!co&&(c.enh.b!==100||c.enh.c!==100||c.enh.s!==100);
  let h=`<h3>Edit clip: ${esc(label(c))}</h3>`;
  if(v){
    const sp=clamp(c.sp==null?c.start:c.sp,c.start,c.end);
    h+=`<div class="grid">
      <label class="f">Start (s)<input type="number" data-p="start" min="0" max="${c.srcDur.toFixed(1)}" step="0.1" value="${c.start.toFixed(1)}"></label>
      <label class="f">End (s)<input type="number" data-p="end" min="0" max="${c.srcDur.toFixed(1)}" step="0.1" value="${c.end.toFixed(1)}"></label>
      <label class="f">Speed<select data-p="speed">${[.5,1,1.5,2].map(x=>`<option value="${x}" ${x===c.speed?'selected':''}>${x}x</option>`).join('')}</select></label>
      <label class="ck" style="margin:0;align-self:end"><input type="checkbox" data-p="mute" ${c.mute?'checked':''}> Mute this clip</label>
    </div>
    <div class="grid" style="margin-top:10px">
      <label class="f">Volume <b>${c.vol==null?100:c.vol}%</b><input type="range" data-p="cvol" min="0" max="150" step="5" value="${c.vol==null?100:c.vol}"></label>
      <label class="f">Fade in (s)<input type="number" data-p="fi" min="0" max="5" step="0.5" value="${c.fi||0}"></label>
      <label class="f">Fade out (s)<input type="number" data-p="fo" min="0" max="5" step="0.5" value="${c.fo||0}"></label>
    </div>
    <div class="fs" id="fsBox"></div>
    <label class="f" style="margin-top:6px">Scrub the clip <b id="scT">${sp.toFixed(1)}s</b><input type="range" id="scrub" min="${c.start}" max="${c.end}" step="0.05" value="${sp}"></label>
    <div class="row" style="margin-top:6px"><button class="sm" data-q="setstart">Set start here</button><button class="sm" data-q="setend">Set end here</button><button class="sm" data-q="split">Split here</button></div>`;
  }
  if(co)h+=collageInsp(c);
  if(im)h+=`<label class="f" style="margin-top:6px">Image motion<select data-p="kb">${opts(KBS,c.kb)}</select></label>`;
  if(ti)h+=`<label class="f">Title<input type="text" data-p="ttext" value="${esc(c.title.text)}"></label>
    <label class="f" style="margin-top:8px">Subtitle<input type="text" data-p="tsub" value="${esc(c.title.sub)}"></label>
    <div class="grid" style="margin-top:8px"><label class="f">Background<select data-p="tbg">${BGS.map((b,i)=>`<option value="${i}" ${i===c.title.bg?'selected':''}>${b[0]}</option>`).join('')}</select></label>
    <label class="f">Seconds<input type="number" data-p="tdur" min="1" max="60" step="0.5" value="${+c.dur.toFixed(2)}"></label></div>
    <div class="grid" style="margin-top:8px"><label class="f">Style<select data-p="tst">${TSTYLES.map(([v,nm])=>`<option value="${v}" ${v===tcSt(c.title)?'selected':''}>${nm}</option>`).join('')}</select></label>
    <label class="f">Animation<select data-p="tan">${TANIM.map(([v,nm])=>`<option value="${v}" ${v===(c.title.an||TDEFAN[tcSt(c.title)])?'selected':''}>${nm}</option>`).join('')}</select></label></div>
    <div class="grid" style="margin-top:8px"><label class="f">Title font<select data-p="tfont"><option value="">Auto</option>${FONTS.map(([f,nm])=>`<option value="${f}" ${f===c.title.f?'selected':''}>${nm}</option>`).join('')}</select></label>
    <label class="ck" style="margin:0;align-self:end"><input type="checkbox" data-p="tmono" ${c.title.mono?'checked':''}> Monogram</label></div>
    <div class="grid" style="margin-top:8px"><label class="f">Title size <b>${c.title.sz||100}%</b><input type="range" data-p="tsz" min="40" max="160" step="5" value="${c.title.sz||100}"></label>
    <label class="f">Subtitle size <b>${c.title.ssz||100}%</b><input type="range" data-p="tssz" min="40" max="200" step="5" value="${c.title.ssz||100}"></label></div>`;
  h+=`<div class="row">${ti||co?'':`<button data-q="rot">Rotate 90&deg;</button><button data-q="flip" aria-pressed="${!!c.flip}">Flip</button>`}<button data-q="dup">Duplicate</button>${ti||co?'':`<button data-q="enh">Auto enhance</button>`}${enhanced?'<button data-q="enhx">Reset enhance</button>':''}</div>`;
  el.innerHTML=h;
  if(v&&!busy)filmstrip(c);
}


$('#insp').addEventListener('input',e=>{
  const c=clips.find(x=>x.id===sel);if(!c||busy)return;
  if(e.target.id==='scrub'){
    const t=+e.target.value;c.sp=t;$('#scT').textContent=t.toFixed(1)+'s';
    c.el.onseeked=()=>{c.el.onseeked=null;redraw()};c.el.currentTime=t;return;
  }
  const p=e.target.dataset.p;
  if(c.type==='collage'&&(p==='cgap'||p==='cround')){
    coalesce();c.col[p==='cgap'?'gap':'round']=+e.target.value;
    const lb=e.target.closest('label').querySelector('b');if(lb)lb.textContent=e.target.value;
    collageThumb(c);renderList();renderTl();redraw();return;
  }
  if(c.type==='title'&&(p==='tsz'||p==='tssz')){
    coalesce();c.title[p==='tsz'?'sz':'ssz']=+e.target.value;
    const lb=e.target.closest('label').querySelector('b');if(lb)lb.textContent=e.target.value+'%';
    titleThumb(c);renderList();renderTl();redraw();return;
  }
  if(p==='ttext'||p==='tsub'){
    coalesce();c.title[p==='ttext'?'text':'sub']=e.target.value;titleThumb(c);renderList();renderTl();redraw();
  }
});
$('#insp').addEventListener('change',e=>{
  const c=clips.find(x=>x.id===sel),p=e.target.dataset.p;if(!c||!p||busy)return;
  if(p==='ttext'||p==='tsub'||p==='cgap'||p==='cround'||p==='tsz'||p==='tssz')return;
  pushHist();
  const v=e.target.value,n=parseFloat(v);
  if(p==='start'){c.start=Math.max(0,Math.min(isNaN(n)?0:n,c.end-.2));c.sp=null}
  if(p==='end'){c.end=Math.min(c.srcDur,Math.max(isNaN(n)?c.srcDur:n,c.start+.2));c.sp=null}
  if(p==='speed')c.speed=n;
  if(p==='mute')c.mute=e.target.checked;
  if(p==='cvol')c.vol=clamp(isNaN(n)?100:n,0,150);
  if(p==='fi')c.fi=clamp(isNaN(n)?0:n,0,5);
  if(p==='fo')c.fo=clamp(isNaN(n)?0:n,0,5);
  if(p==='kb')c.kb=v;
  if(p==='tbg'){c.title.bg=+v;titleThumb(c)}
  if(p==='tst'){c.title.st=+v;titleThumb(c)}
  if(p==='tan')c.title.an=v;
  if(p==='tfont'){c.title.f=v;titleThumb(c)}
  if(p==='tmono'){c.title.mono=e.target.checked;titleThumb(c)}
  if(p==='tdur')c.dur=clamp(n||3,1,60);
  if(c.type==='collage'){
    if(p==='clay')c.col.layout=+v;
    if(p==='cbg')c.col.bg=+v;
    if(p==='canim')c.col.anim=+v;
    if(p==='cfit')c.col.fit=v==='keep'?'keep':'stretch';
    if(p==='cdur')c.dur=clamp(n||4,1,60);
    collageThumb(c);
  }
  if(c.type==='vid'){c.dur=(c.end-c.start)/c.speed;if(p==='start'||p==='end'){c.el.onseeked=()=>{c.el.onseeked=null;redraw()};c.el.currentTime=p==='end'?c.end:c.start}}
  render();redraw();
});
$('#insp').addEventListener('click',async e=>{
  const b=e.target.closest('[data-q]'),c=clips.find(x=>x.id===sel);if(!b||!c||busy)return;
  const q=b.dataset.q,i=clips.indexOf(c);
  if(c.type==='collage'&&['cmvl','cmvr','cdel','csplit','cadd'].includes(q)){collageAct(c,q,+b.dataset.i);return}
  if(q==='enh'){
    pushHist();busy=true;say('Analysing colours...');
    try{await autoEnhance(c)}catch(err){}
    busy=false;render();redraw();say('Colours improved for this clip.','ok');return;
  }
  if(q==='enhx'){pushHist();c.enh={b:100,c:100,s:100}}
  if(q==='rot'){pushHist();c.rot=(c.rot+90)%360}
  if(q==='flip'){pushHist();c.flip=!c.flip}
  if(q==='dup'){pushHist();const d={...c,id:++uid,enh:{...c.enh},title:c.title?{...c.title}:undefined,col:c.col?cloneCol(c.col):undefined};clips.splice(i+1,0,d);sel=d.id}
  if(q==='setstart'){pushHist();const t=c.sp==null?c.start:c.sp;c.start=Math.min(t,c.end-.2);c.sp=null;c.dur=(c.end-c.start)/c.speed}
  if(q==='setend'){pushHist();const t=c.sp==null?c.end:c.sp;c.end=Math.max(t,c.start+.2);c.sp=null;c.dur=(c.end-c.start)/c.speed}
  if(q==='split'){
    const t=c.sp==null?c.start:c.sp;
    if(t<=c.start+.2||t>=c.end-.2)return say('Move the scrubber inside the clip first, then split.','err');
    pushHist();const d={...c,id:++uid,enh:{...c.enh},start:t,sp:null,fi:0};
    c.end=t;c.fo=0;c.sp=null;c.dur=(c.end-c.start)/c.speed;d.dur=(d.end-d.start)/d.speed;clips.splice(i+1,0,d);
  }
  render();redraw();
});


function removeSel(){
  const i=clips.findIndex(c=>c.id===sel);if(i<0)return;
  pushHist();clips.splice(i,1);sel=clips.length?clips[Math.min(i,clips.length-1)].id:null;render();redraw();
}
document.addEventListener('click',e=>{
  if(busy)return;
  const sg=e.target.closest('.seg');
  if(sg){sel=+sg.dataset.id;render();redraw();return}
  const b=e.target.closest('[data-act]'),row=e.target.closest('.item[data-id]');
  if(!b){if(row&&!e.target.closest('input')){sel=+row.dataset.id;PH=clipStart(sel);render();redraw()}return}
  const r=b.closest('.item'),a=b.dataset.act;

  const i=clips.findIndex(c=>c.id==r.dataset.id);
  if(a==='up'&&i>0){pushHist();[clips[i-1],clips[i]]=[clips[i],clips[i-1]]}
  if(a==='dn'&&i<clips.length-1){pushHist();[clips[i+1],clips[i]]=[clips[i],clips[i+1]]}
  if(a==='rm'){pushHist();if(clips[i].id===sel)sel=null;clips.splice(i,1);if(sel===null&&clips.length)sel=clips[0].id}
  if(a==='mu'&&clips[i]&&clips[i].type==='vid'){pushHist();clips[i].mute=!clips[i].mute}
  render();redraw();
});
document.addEventListener('change',e=>{
  if(busy)return;
  if(e.target.dataset.act==='dur'){const c=clips.find(c=>c.id==e.target.closest('.item').dataset.id);if(c){pushHist();c.dur=clamp(+e.target.value||3,1,60);render();redraw()}}
});
$('#list').addEventListener('dragstart',e=>{
  const r=e.target.closest('.item');if(!r||busy)return;
  dragId=+r.dataset.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','clip');r.classList.add('dragging');
});
$('#list').addEventListener('dragover',e=>{
  if(dragId===null)return;e.preventDefault();
  $('#list').querySelectorAll('.over').forEach(x=>x.classList.remove('over'));
  const r=e.target.closest('.item');if(r)r.classList.add('over');
});
$('#list').addEventListener('drop',e=>{
  if(dragId===null)return;e.preventDefault();e.stopPropagation();
  const r=e.target.closest('.item');
  if(r){const to=clips.findIndex(c=>c.id==r.dataset.id),from=clips.findIndex(c=>c.id===dragId);
    if(from>-1&&to>-1&&from!==to){pushHist();const[m]=clips.splice(from,1);clips.splice(to,0,m)}}
  dragId=null;render();redraw();
});
$('#list').addEventListener('dragend',()=>{dragId=null;render()});


$('#bAddText').onclick=()=>{
  if(busy)return;pushHist();
  texts.push({id:++tid,text:'Your text',start:0,end:0,pos:'bot',size:'m',color:'white',font:'Manrope',style:'plain',anim:'fade'});
  renderTexts();redraw();
};
function parseCaps(raw,T){
  raw=raw.replace(/\r/g,'').trim();if(!raw)return[];
  const tc=x=>{const m=x.trim().match(/(?:(\d+):)?(\d+):(\d+)[,.](\d+)/);return m?(+(m[1]||0))*3600+(+m[2])*60+(+m[3])+(+('0.'+m[4])):null};
  if(raw.includes('-->'))return raw.split(/\n\s*\n/).map(b=>{const l=b.split('\n').filter(x=>x.trim()),i=l.findIndex(x=>x.includes('-->'));if(i<0)return null;const p=l[i].split('-->'),a=tc(p[0]),z=tc(p[1]);return a==null||z==null||a>=T?null:{text:l.slice(i+1).join(' ').replace(/<[^>]+>/g,'').trim(),start:a,end:Math.max(a+.3,z)}}).filter(x=>x&&x.text);
  let lines=raw.split('\n').map(x=>x.trim()).filter(Boolean);
  if(lines.length===1)lines=raw.split(/(?<=[.!?])\s+/).map(x=>x.trim()).filter(Boolean);
  const chunk=x=>{const o=[];let c='';x.split(/\s+/).forEach(w=>{if(c&&(c+' '+w).length>42){o.push(c);c=w}else c=c?c+' '+w:w});if(c)o.push(c);return o};
  lines=lines.flatMap(chunk);
  const w=lines.map(l=>Math.max(10,l.length)),sum=w.reduce((a,b)=>a+b,0);let t=0;
  return lines.map((l,i)=>{const d=T*w[i]/sum,o={text:l,start:+(t+.05).toFixed(2),end:+Math.max(t+.4,t+d-.05).toFixed(2)};t+=d;return o});
}
$('#bCap').onclick=()=>{
  if(busy)return;const T=total();if(!T)return say('Add a video or image first, then make captions.','err');
  const cs=parseCaps($('#capTxt').value,T);if(!cs.length)return say('Paste your script first: one caption per line, or SRT text.','err');
  pushHist();texts=texts.filter(t=>!t.cap);
  cs.forEach(c=>texts.push({id:++tid,cap:1,text:c.text,start:Math.max(0,c.start),end:Math.min(T,c.end),pos:$('#capPos').value,size:'m',color:'white',font:'Manrope',style:$('#capSt').value,anim:'fade'}));
  renderTexts();redraw();say(`${cs.length} caption${cs.length>1?'s':''} added. Edit any line in the list below.`,'ok');
};
$('#bCapX').onclick=()=>{if(busy)return;if(!texts.some(t=>t.cap))return say('There are no captions to remove.');pushHist();texts=texts.filter(t=>!t.cap);renderTexts();redraw();say('Captions removed.')};
const txOf=el=>texts.find(t=>t.id==(el.closest('.tx')||{dataset:{}}).dataset.tid);
$('#tlist').addEventListener('input',e=>{
  const L=txOf(e.target),k=e.target.dataset.k;if(!L||!k||e.target.tagName==='SELECT'||busy)return;
  coalesce();L[k]=k==='text'?e.target.value:Math.max(0,+e.target.value||0);redraw();
});
$('#tlist').addEventListener('change',e=>{
  const L=txOf(e.target),k=e.target.dataset.k;if(!L||!k||e.target.tagName!=='SELECT'||busy)return;
  pushHist();L[k]=e.target.value;redraw();
});
$('#tlist').addEventListener('click',e=>{
  const b=e.target.closest('[data-tx=rm]');if(!b||busy)return;
  const L=txOf(b);if(!L)return;pushHist();texts=texts.filter(t=>t!==L);renderTexts();redraw();
});

function addFxItem(kind){
  const T=total(),s=T?Math.min(+(PH||0).toFixed(1),Math.max(0,T-1)):0,end=(T&&T-s>6)?+(s+5).toFixed(1):0;
  const o={id:++tid,fx:kind,start:s,end:end};
  if(kind==='hearts')Object.assign(o,{amount:'few',speed:'slow',size:'m',sway:'soft',look:'solid',color:'red',dir:'down'});
  else if(kind==='float')Object.assign(o,{shape:'mix',amount:'med',speed:'slow',size:'m',sway:'soft',look:'solid',color:'pink',dir:'up'});
  else Object.assign(o,{style:'all',amount:'med',speed:'med',size:'m',color:'gold',dir:'right'});
  texts.push(o);
}
const fxAdder=(kinds,msg)=>()=>{if(busy)return;pushHist();kinds.forEach(addFxItem);renderTexts();redraw();renderTl();say(msg,'ok')};
$('#bAddFx').onclick=fxAdder(['hearts'],'Falling hearts added. Press Play to watch them fall. Change the start and length in the list below.');
$('#bAddFl').onclick=fxAdder(['float'],'Floating effect added. Press Play to watch it drift upward. Pick hearts, bubbles, stars or petals in the list below.');
$('#bAddSh').onclick=fxAdder(['shimmer'],'Shimmer added. Press Play to watch it sparkle. Change the style, color and length in the list below.');
$('#bAddMx').onclick=fxAdder(['float','shimmer'],'Magic combo added: floating hearts, bubbles and stars with a golden shimmer. Press Play to watch.');
$('#flist').addEventListener('input',e=>{
  const L=txOf(e.target),k=e.target.dataset.k;if(!L||!k||e.target.tagName==='SELECT'||busy)return;
  coalesce();const v=Math.max(0,+e.target.value||0);
  if(k==='start'){const len=L.end>0?Math.max(.5,L.end-(L.start||0)):0;L.start=v;L.end=len>0?+(v+len).toFixed(2):0} 
  else if(k==='len')L.end=v>0?+((L.start||0)+Math.max(.5,v)).toFixed(2):0;
  redraw();renderTl();
});
$('#flist').addEventListener('change',e=>{
  const L=txOf(e.target),k=e.target.dataset.k;if(!L||!k||e.target.tagName!=='SELECT'||busy)return;
  if(k==='atstart'||k==='atend'){
    const i=parseInt(e.target.value,10);if(isNaN(i)||!clips[i])return;pushHist();
    const T=total(),b=clipStart(clips[i].id);
    if(k==='atstart'){const len=L.end>0?Math.max(.5,L.end-(L.start||0)):0;L.start=+b.toFixed(2);L.end=len>0?+(L.start+len).toFixed(2):0}
    else{const e2=b+clips[i].dur;L.end=e2>=T-.04?0:+Math.max((L.start||0)+.5,e2).toFixed(2)}
    renderTexts();redraw();renderTl();return;
  }
  pushHist();L[k]=e.target.value;redraw();
});
$('#flist').addEventListener('click',e=>{
  const b=e.target.closest('[data-tx=rm]');if(!b||busy)return;
  const L=txOf(b);if(!L)return;pushHist();texts=texts.filter(t=>t!==L);renderTexts();redraw();renderTl();
});


let FXD=null;
const fxSnapPts=()=>{const T=total(),p=[0,T,PH];clips.forEach(c=>{const b=clipStart(c.id);p.push(b,b+c.dur)});MK.forEach(m=>p.push(m));musics.forEach(m=>{if(FXD&&FXD.M===m)return;const bx=mBox(m,T);p.push(bx.s,bx.e)});return p};
const fxSnap=(t,pps)=>{let b=null,bd=8/pps;fxSnapPts().forEach(q=>{const d=Math.abs(q-t);if(d<bd){bd=d;b=q}});return b}; 
const fxEdge=(bar,x)=>{const r=bar.getBoundingClientRect(),ed=Math.min(16,r.width/3);return x-r.left<ed?'l':(r.right-x<ed?'r':'move')};
$('#trk').addEventListener('pointerdown',e=>{
  const bar=e.target.closest('.tk.fx,.tk.mu');if(!bar||busy||recording||(e.pointerType==='mouse'&&e.button!==0))return;
  const T=total();if(!T)return;
  const M=bar.classList.contains('mu')?musics.find(x=>x.id==bar.dataset.mid):null,L=M?null:texts.find(t=>t.id==bar.dataset.tid);
  if(!M&&!L)return;
  e.preventDefault();try{bar.setPointerCapture(e.pointerId)}catch(x){}
  let s0,e0;
  if(M){mSelect(M.id);const bx=mBox(M,T);s0=bx.s;e0=bx.e}
  else{s0=Math.min(L.start||0,Math.max(0,T-.5));e0=Math.min(L.end>0?L.end:T,T)}
  FXD={L,M,bar,mode:fxEdge(bar,e.clientX),x0:e.clientX,s0,e0,i0:M?(M.i||0):0,T,pps:bar.parentNode.getBoundingClientRect().width/T,moved:false};
});
$('#trk').addEventListener('pointermove',e=>{
  const d=FXD;
  if(!d){const bar=e.target.closest&&e.target.closest('.tk.fx,.tk.mu');if(bar&&e.pointerType==='mouse')bar.style.cursor=fxEdge(bar,e.clientX)==='move'?'grab':'ew-resize';return}
  const dx=e.clientX-d.x0;
  if(!d.moved){if(Math.abs(dx)<4)return;pushHist();d.moved=true;d.bar.classList.add('drag')}
  const ds=dx/d.pps,{T,L,M}=d;let s=d.s0,en=d.e0;
  if(d.mode==='l'){const a=fxSnap(d.s0+ds,d.pps);s=clamp(a!=null?a:Math.round((d.s0+ds)*10)/10,0,d.e0-.5)}
  else if(d.mode==='r'){const z=fxSnap(d.e0+ds,d.pps);en=clamp(z!=null?z:Math.round((d.e0+ds)*10)/10,d.s0+.5,T)}
  else{
    const len=d.e0-d.s0;s=d.s0+ds;en=d.e0+ds;
    const a=fxSnap(s,d.pps),z=fxSnap(en,d.pps);
    if(a!=null&&(z==null||Math.abs(a-s)<=Math.abs(z-en)))s=a;else if(z!=null)s=z-len;else s=Math.round(s*10)/10;
    s=clamp(s,0,T-len);en=s+len;
  }
  d.bar.style.left=(s/T*100)+'%';d.bar.style.width=Math.max(1.5,(en-s)/T*100)+'%';
  if(M){
    M.s=+s.toFixed(2);M.e=en>=T-.04?0:+en.toFixed(2);
    const du=mDur(M);
    if(d.mode==='l')M.i=du?+((((d.i0+(s-d.s0))%du)+du)%du).toFixed(2):d.i0;
    mFields(M);mVizUpdate(M);
    const lp=du&&(en-s)>du-(M.i||0)+.05;
    say(`${M.name}: ${s.toFixed(1)}s to ${en>=T-.04?'the end':en.toFixed(1)+'s'}, ${(en-s).toFixed(1)}s long${lp?'. Looping to fill the bar.':'.'}`);
    return;
  }
  L.start=+s.toFixed(2);L.end=en>=T-.04?0:+en.toFixed(2);
  const ci=$('#flist [data-tid="'+L.id+'"]');
  if(ci){const a=ci.querySelector('[data-k=start]'),b=ci.querySelector('[data-k=len]');if(a)a.value=+s.toFixed(2);if(b)b.value=L.end>0?+(en-s).toFixed(2):0}
  say(`${fxName(L)}: ${s.toFixed(1)}s to ${en>=T-.04?'the end':en.toFixed(1)+'s'}, ${(en-s).toFixed(1)}s long.`);
});
const fxEnd=()=>{
  const d=FXD;if(!d)return;FXD=null;d.bar.classList.remove('drag');
  if(d.M){
    if(d.moved){
      if(S.bsync&&!busy&&bsApply())render();else renderMusic();renderTracks();queueProject();
      say(d.M.name+' updated. Press Play from here to hear it.','ok');
      if(!busy){PH=clamp(d.M.s,0,Math.max(0,d.T-.05));goTo(PH)}
    }
    return;
  }
  if(d.moved){renderTexts();renderTl();say(fxName(d.L)+' moved. Press Play from here to watch it.','ok')}
  if(!busy){PH=clamp(d.L.start||0,0,Math.max(0,d.T-.05));goTo(PH)} 
};
$('#trk').addEventListener('pointerup',fxEnd);
$('#trk').addEventListener('pointercancel',fxEnd);


LABELS.forEach(([a,b])=>{$('#'+a).oninput=()=>{$('#'+b).textContent=$('#'+a).value;redraw()}});
['wmPos','wmBeat','wmSrc','wmAnim','wmFx','wmFxCol','wmShadow','vig','cine','fit','barc','motion','trans'].forEach(i=>$('#'+i).addEventListener('change',redraw));
const relayout=()=>{if(busy)return;setSize();redraw()};
$('#ratio').onchange=relayout;$('#quality').onchange=relayout;$('#pvq').onchange=relayout;


const GRADES={
  teal:[['soft-light',[[0,'20,120,150'],[1,'255,130,50']],.9]],
  gold:[['soft-light',[[0,'255,196,110'],[1,'255,140,60']],.9],['screen',[[0,'255,170,80'],[1,'255,120,40']],.07]],
  moody:[['soft-light',[[0,'40,110,90'],[1,'20,60,60']],.9],['multiply',[[0,'200,225,215'],[1,'150,180,170']],.25]],
  rose:[['soft-light',[[0,'255,150,180'],[1,'255,190,150']],.8],['screen',[[0,'255,150,170'],[1,'255,150,170']],.05]],
  blue:[['soft-light',[[0,'70,120,230'],[1,'30,70,160']],.85]]
};
const FXB={},GRN=[];let GF=0;
function fxBuf(n,w,h){const b=FXB[n]||(FXB[n]=document.createElement('canvas'));if(b.width!==w||b.height!==h){b.width=w;b.height=h}return b}
function grainTile(i){ 
  if(GRN[i])return GRN[i];
  const w=1024,h=1024,c=document.createElement('canvas');c.width=w;c.height=h;
  const g=c.getContext('2d'),im=g.createImageData(w,h),u=new Uint32Array(im.data.buffer);
  for(let k=0;k<u.length;k++){const v=Math.max(0,Math.min(255,Math.round(128+(Math.random()+Math.random()+Math.random()-1.5)*70)));u[k]=0xff000000|(v<<16)|(v<<8)|v}
  g.putImageData(im,0,0);return GRN[i]=c;
}
function applyFx(t,fx){
  const gr=S.grade&&S.gstr>0,gl=S.glow>0,gn=S.grain>0,lk=S.leak>0,tl=fx&&fx.lk>0;
  if(!(gr||gl||gn||lk||tl))return; 
  const cw=cv.width,ch=cv.height,tm=(t!=null&&gT!=null)?gT:1.7,rich=S.fxq!=='light';
  cx.save();
  if(gr){ 
    (GRADES[S.grade]||[]).forEach(([op,stops,al])=>{
      const g=cx.createLinearGradient(0,0,cw*.25,ch);stops.forEach(([o,c])=>g.addColorStop(o,`rgb(${c})`));
      cx.globalCompositeOperation=op;cx.globalAlpha=Math.min(1,S.gstr/100*al*1.4);cx.fillStyle=g;cx.fillRect(0,0,cw,ch)});
  }
  if(gl){ 
    const dv=rich?6:10,bw=Math.max(32,Math.round(cw/dv)),bh=Math.max(18,Math.round(ch/dv)),b=fxBuf('glow',bw,bh),g=b.getContext('2d');
    g.globalCompositeOperation='copy';g.imageSmoothingQuality='high';g.filter='blur(2px) brightness(.85) contrast(1.5) saturate(1.1)';g.drawImage(cv,0,0,bw,bh);g.filter='none';
    cx.globalCompositeOperation='screen';cx.globalAlpha=S.glow/100*.6;cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(b,0,0,cw,ch);
  }
  if(lk){ 
    const a=S.leak/100,p=tm*.22;
    cx.globalCompositeOperation='screen';cx.globalAlpha=1;
    [[.5+.5*Math.sin(p*1.3+.5),.15+.2*Math.sin(p*.9),'255,150,60',.9],[.5+.45*Math.cos(p*.8+2),.85-.15*Math.sin(p*1.1),'255,80,120',.7]].forEach(([x,y,col,k])=>{
      const R=Math.max(cw,ch)*.6,g=cx.createRadialGradient(x*cw,y*ch,0,x*cw,y*ch,R),al=Math.min(1,.5*a*k*(.6+.4*Math.sin(p*2+x*5)));
      g.addColorStop(0,`rgba(${col},${al})`);g.addColorStop(1,`rgba(${col},0)`);cx.fillStyle=g;cx.fillRect(0,0,cw,ch)});
  }
  if(tl){ 
    const g=cx.createRadialGradient(cw*.5,ch*.45,0,cw*.5,ch*.45,Math.max(cw,ch)*.8);
    g.addColorStop(0,`rgba(255,196,120,${Math.min(1,fx.lk*.85)})`);g.addColorStop(1,`rgba(255,140,70,${fx.lk*.2})`);
    cx.globalCompositeOperation='screen';cx.globalAlpha=1;cx.fillStyle=g;cx.fillRect(0,0,cw,ch);
  }
  if(gn){ 
    GF++;const v=t==null?0:(rich?GF%3:Math.floor(GF/3)%3),tile=grainTile(v),T=1024,k=.92,ar=cw/ch;
    let sw=T*k,sh=sw/ar;if(sh>T*k){sh=T*k;sw=sh*ar}
    const sx=t==null?0:Math.random()*(T-sw),sy=t==null?0:Math.random()*(T-sh);
    cx.globalCompositeOperation='overlay';cx.globalAlpha=S.grain/100*.4;cx.drawImage(tile,sx,sy,sw,sh,0,0,cw,ch);
  }
  cx.restore();
}
const FXP={cine:{grade:'teal',gstr:55,glow:30,grain:35,leak:0},wed:{grade:'rose',gstr:45,glow:55,grain:20,leak:35},gold:{grade:'gold',gstr:60,glow:35,grain:25,leak:25},clean:{grade:'',gstr:60,glow:0,grain:0,leak:0}};
$('#fxp').onclick=e=>{
  const b=e.target.closest('button'),q=b&&FXP[b.dataset.p];if(!q||busy)return;
  Object.keys(q).forEach(k=>{$('#'+k).value=q[k]});
  LABELS.forEach(([a,l])=>{$('#'+l).textContent=$('#'+a).value});
  readS();redraw();queueSave();
};


function focusGrab(el){
  const W=72,H=40,t=document.createElement('canvas');t.width=W;t.height=H;
  const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(el,0,0,W,H);
  const d=g.getImageData(0,0,W,H).data,L=new Float32Array(W*H),Sa=new Float32Array(W*H);
  for(let i=0,j=0;i<d.length;i+=4,j++){const r=d[i],gg=d[i+1],b=d[i+2],mx=Math.max(r,gg,b);L[j]=.2126*r+.7152*gg+.0722*b;Sa[j]=mx?(mx-Math.min(r,gg,b))/mx:0}
  return{L,Sa,W,H};
}
function focusOf(fr){ 
  const{W,H}=fr[0],M=new Float32Array(W*H);
  fr.forEach((f,k)=>{for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
    const i=y*W+x;let v=Math.abs(f.L[i+1]-f.L[i-1])+Math.abs(f.L[i+W]-f.L[i-W])+f.Sa[i]*40; 
    if(k%2===1)v+=Math.abs(f.L[i]-fr[k-1].L[i])*1.5; 
    M[i]+=v}});
  const T=new Float32Array(W*H),B=new Float32Array(W*H),R=4;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let u=Math.max(0,x-R);u<=Math.min(W-1,x+R);u++){s+=M[y*W+u];n++}T[y*W+x]=s/n}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,n=0;for(let u=Math.max(0,y-R);u<=Math.min(H-1,y+R);u++){s+=T[u*W+x];n++}
    const dx=x/W-.5,dy=y/H-.5;B[y*W+x]=s/n*(.65+.35*Math.exp(-(dx*dx+dy*dy)/.32))} 
  const thr=Array.from(B).sort((a,b)=>a-b)[Math.floor(B.length*.85)];
  let sx=0,sy=0,sw=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=B[y*W+x]-thr;if(v>0){sx+=x*v;sy+=y*v;sw+=v}}
  return sw>0?[clamp((sx/sw+.5)/W,.1,.9),clamp((sy/sw+.5)/H,.1,.9)]:[.5,.5];
}
const HAS_FD='FaceDetector' in window; 
async function faceFocus(el){
  if(!HAS_FD)return null;
  try{
    faceFocus.d=faceFocus.d||new FaceDetector({fastMode:true,maxDetectedFaces:5});
    const[w,h]=dimOf(el),f=await faceFocus.d.detect(el);
    if(!f.length||!w)return null;
    let sx=0,sy=0,sa=0;f.forEach(x=>{const b=x.boundingBox,a=b.width*b.height;sx+=(b.x+b.width/2)*a;sy+=(b.y+b.height/2)*a;sa+=a});
    return[clamp(sx/sa/w,.1,.9),clamp(sy/sa/h,.1,.9)];
  }catch(e){return null}
}
const focusKey=c=>c.type==='vid'?Math.round(c.start*2)+'-'+Math.round(c.end*2):'i';
function getFocus(c){ 
  if(!c.el||!(c.type==='vid'||c.type==='img'))return null;
  const m=c.el._fcm||(c.el._fcm={}),k=focusKey(c);
  if(m[k])return m[k];
  if(c.type==='img'&&dimOf(c.el)[0]){try{m[k]=focusOf([focusGrab(c.el)])}catch(e){m[k]=[.5,.5]}return m[k]}
  return null;
}
async function ensureFocus(list){
  if(!S.sreframe||!['cover','auto'].includes(S.fit))return;
  const cr=cv.width/cv.height;
  for(const c of list||clips){
    if(abort)break;
    if(!c.el||c.rot||!(c.type==='vid'||c.type==='img'))continue;
    const m=c.el._fcm||(c.el._fcm={}),k=focusKey(c);
    if(c.type==='img'){if(HAS_FD&&!m.fd){m.fd=1;const f=await faceFocus(c.el);if(f)m.i=f}continue}
    if(m[k])continue;
    const[w,h]=dimOf(c.el);if(!w||Math.abs(w/h-cr)/cr<.06)continue; 
    if(S.fit==='auto'&&Math.abs(w/h-cr)/cr>=AUTO_TOL)continue; 
    const el=c.el,t0=el.currentTime,fr=[];let face=null;
    try{
      const span=c.end-c.start;
      for(const p of[.3,.7]){
        const t=c.start+span*p;await seekTo(el,t);
        if(!face)face=await faceFocus(el);
        fr.push(focusGrab(el));await seekTo(el,Math.min(c.end-.05,t+.25));fr.push(focusGrab(el));
      }
      m[k]=face||focusOf(fr);
    }catch(e){m[k]=[.5,.5]}
    try{await seekTo(el,t0)}catch(e){}
  }
}
['sreframe','fit','ratio'].forEach(id=>$('#'+id).addEventListener('change',async()=>{if(busy)return;await ensureFocus();if(!busy)redraw()}));


function lvlGain(c){ 
  if(!S.lvl||c.type!=='vid'||!c.el)return 1;
  const lv=c.el._lv;if(!lv||!lv.env)return 1;
  const a=Math.floor(c.start*10),b=Math.max(a+1,Math.ceil(c.end*10)),k=a+'-'+b,m=c.el._lgm||(c.el._lgm={});
  if(m[k]!=null)return m[k];
  let s=0,n=0;for(let i=a;i<b&&i<lv.env.length;i++){const v=lv.env[i];if(v>.012){s+=v*v;n++}}
  return m[k]=n>=5?clamp(.12/Math.sqrt(s/n),.5,1.8):1;
}
async function prepClips(){ 
  const vids=clips.filter(c=>c.type==='vid'&&c.el&&!c.mute);
  if(S.lvl){for(let i=0;i<vids.length;i++){
    if(abort)return;if(vids[i].el._lv)continue;
    say(`Checking the sound of clip ${i+1} of ${vids.length}...`);
    try{await soundProfile(vids[i])}catch(e){}
  }}
  if(S.sreframe&&['cover','auto'].includes(S.fit)){say('Finding the subject of each clip...');await ensureFocus()}
}


function beatPulse(t,force){
  if((!S.pulse&&!force)||t==null)return 0;
  const T=total()||1e9;let m=null;
  for(const x of musics){if(x.a.bpm>0&&t>=x.s-.001&&t<mEnd(x,T)){m=x;break}}
  if(!m)return 0;
  let beat=60/m.a.bpm;if(beat<.4)beat*=2;
  const n=(mPos(m,t)-(m.a.off||0))/beat,i=Math.floor(n),fr=n-i;
  return Math.exp(-fr*6.5)*(((i%4)+4)%4===0?1:.55);
}


function audio(){
  if(!AC){AC=new AudioContext();dest=AC.createMediaStreamDestination();mon=AC.createGain();mon.connect(AC.destination);bus=AC.createGain();const lim=AC.createDynamicsCompressor();lim.threshold.value=-3;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.003;lim.release.value=.12;bus.connect(lim);lim.connect(dest);lim.connect(mon);AN=AC.createAnalyser();AN.fftSize=4096;lim.connect(AN); 
    
    const o=AC.createOscillator(),z=AC.createGain();z.gain.value=0;o.connect(z);z.connect(dest);o.start()}
  return AC;
}



class BufAudio{
  constructor(f){this.isBuf=true;this._f=f;this._buf=null;this._fb=null;this._src=null;this._pos=0;this._t0=0;this._on=false;this._loop=false;this._d=NaN;this._hk=false;this._ready=this._load()}
  async _load(){
    try{
      const ac=audio(),ab=await ac.decodeAudioData(await this._f.arrayBuffer());
      if(ab.length*ab.numberOfChannels*4>150e6)throw new Error('too long');
      this._buf=ab;this._d=ab.duration;
    }catch(e){
      const a=new Audio(URL.createObjectURL(this._f));a.preload='auto';this._fb=a;
      a.addEventListener('loadedmetadata',()=>{this._d=a.duration});
      this._hook();
    }
    if(this._on){
      if(this._fb){this._fb.loop=this._loop;try{this._fb.currentTime=this._pos}catch(e){}this._fb.play().catch(()=>{})}
      else this._start();
    }
  }
  _hook(){if(this._fb&&this._g&&!this._hk&&AC){this._hk=true;AC.createMediaElementSource(this._fb).connect(this._g)}}
  _stop(){if(this._src){try{this._src.onended=null;this._src.stop()}catch(e){}try{this._src.disconnect()}catch(e){}this._src=null}}
  _start(){
    if(!this._buf||!AC||!this._g)return;
    this._stop();
    const s=AC.createBufferSource(),d=this._buf.duration;s.buffer=this._buf;s.loop=this._loop;s.connect(this._g);
    s.start(0,Math.min(this._pos%d,Math.max(0,d-.001)));
    this._src=s;this._t0=AC.currentTime;
  }
  get duration(){return this._fb?this._fb.duration:this._d}
  get paused(){return !this._on}
  get loop(){return this._loop}
  set loop(v){this._loop=!!v;if(this._fb)this._fb.loop=this._loop;if(this._src)this._src.loop=this._loop}
  get currentTime(){
    if(this._fb)return this._fb.currentTime;
    if(!this._on||!this._buf||!AC)return this._pos;
    const d=this._buf.duration,t=this._pos+(AC.currentTime-this._t0);
    return this._loop?t%d:Math.min(t,d);
  }
  set currentTime(v){
    v=Math.max(0,+v||0);
    if(this._fb){try{this._fb.currentTime=v}catch(e){}return}
    this._pos=v;
    if(this._on&&this._buf)this._start();
  }
  play(){
    this._on=true;
    if(this._fb){this._fb.loop=this._loop;return this._fb.play()}
    if(this._buf){try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}this._start()}
    return Promise.resolve();
  }
  pause(){
    if(this._fb){this._fb.pause();this._on=false;return}
    this._pos=this.currentTime;this._on=false;this._stop();
  }
}
function route(el,vol){
  audio();
  if(el.isBuf&&!el._g){const g=AC.createGain();g.connect(bus);el._g=g;el._hook()}
  else if(!el._g){const s=AC.createMediaElementSource(el),g=AC.createGain();s.connect(g);if(el instanceof HTMLVideoElement){const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=85;hp.Q.value=.7;g.connect(hp);hp.connect(bus)}else g.connect(bus);el._g=g}
  el._g.gain.cancelScheduledValues(0);el._g.gain.value=vol;
}
const musicStop=()=>{musics.forEach(m=>{if(!m.el.paused)try{m.el.pause()}catch(e){}})};
function mix(t,tot){
  if(!musics.length)return;
  const base=S.mvol/100;let tg=1;
  if(S.mduck&&curClip&&curClip.type==='vid'&&!curClip.mute&&S.vvol>0&&(curClip.vol==null||curClip.vol>0)){
    tg=.3;const lv=curClip.el._lv;
    if(lv&&lv.none)tg=1;
    else if(lv&&lv.env){const i=Math.floor(curClip.el.currentTime*10);let mx=0;for(let k=0;k<4;k++)mx=Math.max(mx,lv.env[i+k]||0);tg=mx>.02?.3:.85}
  }
  duckCur+=(tg-duckCur)*.12;
  musics.forEach(m=>{
    const el=m.el;if(!el._g)route(el,0);
    const s=m.s,e=mEnd(m,tot),on=t>=s-.001&&t<e;
    if(!PAUSED){
      if(on&&el.paused){el.loop=true;el.currentTime=mPos(m,t);el.play().catch(()=>{})}
      else if(!on&&!el.paused){try{el.pause()}catch(x){}}
    }
    let g=0;
    if(on){
      const fi=S.mfadein?clamp((t-s)/1.5,0,1):1,fo=S.mfade?clamp((e-t)/2,0,1):1;
      g=base*(m.v/100)*duckCur*fi*fo;
    }
    el._g.gain.value=g;
  });
}
function tick(t,tot){const n=performance.now();if(n-lastTick<400)return;lastTick=n;say(`${recording?'Recording':'Previewing'}... ${fmt(t)} / ${fmt(tot)}`)}


function setBusyUi(on){
  document.documentElement.classList.toggle('calm',!!on); 
  ['bPrev','bExp','bAuto','bEnhAll','bBeat','bSmartAud','bMuteAll','bUnmuteAll','bJoin','bCut','bSplit','bDel','bFit'].forEach(i=>{$('#'+i).disabled=on});
  if(!on)$('#bBeat').disabled=!anyBpm();
  $('#bPause').disabled=!(on&&!recording);['bBack','bFwd','bStart','bMark','bPrevPt','bNextPt','bIn','bOut','bLoop','bClrLp'].forEach(i=>{$('#'+i).disabled=on&&recording});
  updHist();
}
const GAP=24; 
function warm(n,cur){ 
  if(!n||n.type!=='vid'||n.el===cur.el)return;
  n.el.preload='auto';
  try{if(Math.abs(n.el.currentTime-n.start)>.05)n.el.currentTime=n.start}catch(e){}
}
function playClip(c,base,tot,off=0){
  return new Promise(res=>{
    let done=false;const fin=()=>{if(!done){done=true;res()}};
    lastDraw=0;
    const gap=recording?0:GAP; 
    if(c.type!=='vid'){
      let el=off,last=performance.now();
      const f=()=>{if(done)return;const now=performance.now();if(!PAUSED)el+=(now-last)/1000;last=now;
        if(abort||seekReq!==null||el>=c.dur)return fin();
        gT=base+el;mix(gT,tot);chkLoop();
        if(!PAUSED&&now-lastDraw>=gap){lastDraw=now;drawFrame(c,el/c.dur,el);tick(gT,tot);setPg((base+el)/tot)}
        requestAnimationFrame(f)};
      f();
    }else{
      const v=c.el;v.preload='auto';route(v,c.mute?0:cvol(c)*(c.fi>0&&off===0?0:1));v.currentTime=c.start+off*c.speed;v.playbackRate=c.speed;v.onended=fin;v.play().catch(fin);
      const f=()=>{if(done)return;
        if(abort||seekReq!==null||v.currentTime>=c.end-.03){v.pause();return fin()}
        if(PAUSED){if(!v.paused)v.pause();requestAnimationFrame(f);return}
        if(v.paused&&!v.ended)v.play().catch(()=>{});
        const now=performance.now(),el=Math.max(0,(v.currentTime-c.start)/c.speed);
        if(v._g&&!c.mute&&(c.fi>0||c.fo>0))v._g.gain.value=cvol(c)*Math.max(0,Math.min(1,c.fi>0?el/c.fi:1,c.fo>0?(c.dur-el)/c.fo:1));
        gT=base+el;mix(gT,tot);chkLoop();
        if(now-lastDraw>=gap){lastDraw=now;drawFrame(c,0,el);tick(gT,tot);setPg((base+el)/tot)}
        requestAnimationFrame(f)};
      f();
    }
  });
}
async function auditAudio(blob){
  try{
    if(blob.size>120e6)return null;
    const ab=await AC.decodeAudioData(await blob.arrayBuffer());let pk=0;
    for(let ch=0;ch<ab.numberOfChannels;ch++){const d=ab.getChannelData(ch);for(let i=0;i<d.length;i+=5){const a=Math.abs(d[i]);if(a>pk)pk=a}}
    return pk;
  }catch(e){return null}
}
/* ===== Export lock screen: elegant progress while recording, everything else locked ===== */
const XO=(()=>{
  const R=52,C=2*Math.PI*R;
  let el=null,on=false,st='',tOpen=0,tot=0,tm=null,pvT=null,tipT=null,cfT=null,stT=null,inertEls=[],title0='',pvc2=null,pvx2=null,tipI=0,lastPct=-1,wd=0,bound=false;
  const q=s=>el.querySelector(s);
  const lite=()=>{const f=document.querySelector('#fxq');return !!((f&&f.value==='light')||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches))};
  const coarse=()=>!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches);
  const LOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10.5" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  function build(){
    el=document.createElement('div');el.id='xo';el.hidden=true;el.tabIndex=-1;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Exporting your video');
    el.innerHTML=`<div class="xo-bg" aria-hidden="true"><i class="xo-bl b1"></i><i class="xo-bl b2"></i><div class="xo-pts"></div></div>
<div class="xo-card">
  <div class="xo-l"><div class="xo-pvw"><div class="xo-pv"><canvas class="xo-cv" width="236" height="420"></canvas><span class="xo-rec"><i></i>REC</span><span class="xo-tc"></span><u class="xo-shm"></u></div></div></div>
  <div class="xo-r">
    <div class="xo-lock">${LOCK}<span>Locked while exporting. Nothing can change your video.</span></div>
    <div class="xo-main">
      <div class="xo-ringw">
        <svg class="xo-ringsp" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="58" fill="none" stroke="var(--ac)" stroke-width="1.5" stroke-dasharray="1.5 7" stroke-linecap="round" opacity=".65"/></svg>
        <svg class="xo-rg" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="xoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--ac)"/><stop offset="1" style="stop-color:var(--ac2)"/></linearGradient></defs><circle cx="60" cy="60" r="${R}" fill="none" stroke="var(--line2)" stroke-width="7"/><circle class="xo-pgc" cx="60" cy="60" r="${R}" fill="none" stroke="url(#xoG)" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${C.toFixed(2)}"/></svg>
        <div class="xo-pct"><b class="xo-n">0</b><small>%</small></div>
        <svg class="xo-ok" viewBox="0 0 120 120" aria-hidden="true"><path class="xo-okp" pathLength="1" d="M38 62l16 16 30-34" fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <svg class="xo-no" viewBox="0 0 120 120" aria-hidden="true"><path d="M44 44l32 32M76 44L44 76" fill="none" stroke="var(--rec)" stroke-width="8" stroke-linecap="round"/></svg>
      </div>
      <div class="xo-txt"><h2 class="xo-t"></h2><p class="xo-s"></p></div>
    </div>
    <ol class="xo-steps"><li><i></i><span>Prepare</span></li><li><i></i><span>Record</span></li><li><i></i><span>Finish</span></li></ol>
    <div class="xo-stats"><div><small>Elapsed</small><b class="xe">0:00</b></div><div><small>Left</small><b class="xl">--:--</b></div><div><small>Video length</small><b class="xt">--:--</b></div></div>
    <p class="xo-warn" hidden>This tab was in the background while recording. Bring it to the front and watch the finished video for frozen or skipped parts.</p>
    <p class="xo-tip"></p>
    <div class="xo-act">
      <button type="button" class="xo-stop">Stop export</button>
      <div class="xo-cfm" hidden><span>Stop and discard this export?</span><button type="button" class="xo-keep pri">Keep exporting</button><button type="button" class="xo-yes">Yes, stop</button></div>
    </div>
    <div class="xo-fin" hidden><button type="button" class="xo-dl pri">Download video</button><button type="button" class="xo-back">Back to studio</button></div>
  </div>
  <div class="xo-burst" aria-hidden="true"></div>
</div>`;
    document.body.appendChild(el);
    pvc2=q('.xo-cv');pvx2=pvc2.getContext('2d',{alpha:false});
    q('.xo-stop').onclick=askStop;q('.xo-keep').onclick=keepGoing;q('.xo-yes').onclick=doStop;
    q('.xo-back').onclick=close;
    q('.xo-dl').onclick=()=>{const b=document.querySelector('#bDl');if(b)b.click()};
    if(!bound){
      bound=true;
      ['keydown','keyup','keypress'].forEach(t=>window.addEventListener(t,kb,true));
      ['drop','dragover','dragenter','paste','contextmenu'].forEach(t=>window.addEventListener(t,blk,true));
      window.addEventListener('focusin',e=>{if(on&&el&&!el.contains(e.target)){try{if(e.target.blur)e.target.blur();el.focus({preventScroll:true})}catch(x){}}},true);
    }
  }
  function kb(e){
    if(!on||!el)return;
    const ins=el.contains(e.target),ok=ins&&(e.key==='Tab'||e.key==='Enter'||e.key===' '),mod=e.ctrlKey||e.metaKey;
    if(!ok&&!/^F\d{1,2}$/.test(e.key)&&(!mod||/^[zyxvs]$/i.test(e.key)))e.preventDefault();
    e.stopImmediatePropagation();
    if(e.type==='keydown'&&e.key==='Escape')askStop();
  }
  function blk(e){if(on){e.preventDefault();e.stopPropagation()}}
  function lock(v){
    const de=document.documentElement;
    if(v){
      de.classList.add('xlock');
      inertEls=[...document.body.children].filter(n=>n!==el&&!/^(SCRIPT|STYLE|LINK|NOSCRIPT)$/.test(n.tagName)&&!['toasts','cf','odoc'].includes(n.id)&&!n.inert);
      inertEls.forEach(n=>{n.inert=true;n.setAttribute('aria-hidden','true')});
      try{if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()}catch(e){}
    }else{
      de.classList.remove('xlock');
      inertEls.forEach(n=>{n.inert=false;n.removeAttribute('aria-hidden')});inertEls=[];
    }
  }
  function particles(){
    const box=q('.xo-pts');box.innerHTML='';
    const n=lite()?0:(coarse()?7:14);
    for(let i=0;i<n;i++){const p=document.createElement('i');p.className='xo-pt';p.style.cssText=`--x:${(Math.random()*100).toFixed(1)}%;--s:${(2+Math.random()*4).toFixed(1)}px;--d:${(10+Math.random()*10).toFixed(1)}s;--w:${(-Math.random()*18).toFixed(1)}s;--dx:${((Math.random()-.5)*14).toFixed(1)}vw`;box.appendChild(p)}
  }
  function burst(){
    if(lite())return;
    const b=q('.xo-burst'),cols=['var(--ac)','var(--ac2)','var(--ok)','#ffd166','#f6b38a','#ffffff'];b.innerHTML='';
    for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,d=80+Math.random()*160,e=document.createElement('i');
      e.style.cssText=`--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d-40)}px;--r:${Math.round(Math.random()*540-270)}deg;background:${cols[i%cols.length]};width:${5+Math.round(Math.random()*5)}px;height:${3+Math.round(Math.random()*4)}px;animation-delay:${(Math.random()*.15).toFixed(2)}s`;b.appendChild(e)}
  }
  function tip(){
    const T=['Keep this tab open and in front until the circle reaches 100%.','Everything is locked while exporting, so nothing in your video can change.',(navigator.wakeLock?'Your screen is kept awake while your video is recorded.':'Keep your screen awake while your video is recorded.'),'On a phone, do not switch apps or lock the screen until it finishes.','You can stop the export at any time with the Stop button.'];
    const t=q('.xo-tip');t.classList.remove('in');void t.offsetWidth;t.textContent=T[tipI++%T.length];t.classList.add('in');
  }
  function setPct(p){
    p=clamp(p,0,1);const v=Math.round(p*100);
    if(v!==lastPct){lastPct=v;q('.xo-n').textContent=v}
    q('.xo-pgc').style.strokeDashoffset=(C*(1-p)).toFixed(2);
  }
  function setTxt(sel,t){const n=q(sel);if(n.textContent!==t)n.textContent=t}
  function set(s){
    if(!on)return;
    if(s==='rec'&&abort)return;
    st=s;el.dataset.st=s;
    el.classList.toggle('done',s==='done');el.classList.toggle('bad',s==='stopped'||s==='failed');
    const idx={prep:0,rec:1,stopping:1,fin:2,done:3}[s];
    el.querySelectorAll('.xo-steps li').forEach((li,i)=>{li.classList.toggle('done',idx!==undefined&&i<idx);li.classList.toggle('act',idx!==undefined&&i===idx&&s!=='done')});
    const M={prep:['Preparing your clips','Getting everything ready. Please keep this tab open.'],rec:['Creating your video','Recording in real time. Keep this tab open and in front.'],fin:['Finishing touches','Saving your video and checking the sound...'],stopping:['Stopping the export...','Wrapping up safely. One moment.'],stopped:['Export stopped','Nothing was saved. You can export again whenever you like.'],failed:['The export hit a problem',''],done:['Your video is ready','']}[s];
    q('.xo-t').textContent=M[0];if(M[1])q('.xo-s').textContent=M[1];
    q('.xo-act').hidden=!(s==='prep'||s==='rec');
    q('.xo-fin').hidden=!(s==='done'||s==='stopped'||s==='failed');
    q('.xo-dl').hidden=s!=='done';
    keepGoing();
    if(s==='prep'){q('.xo-pgc').style.strokeDashoffset=(C*.72).toFixed(2)}
    if(s==='fin'||s==='done')setPct(1);
  }
  function tick(){
    if(!on)return;
    const now=performance.now();
    setTxt('.xe',fmt((now-tOpen)/1000));
    if(st==='rec'||st==='stopping'){
      const g=gT||0,p=tot?clamp(g/tot,0,1):0,left=Math.max(0,tot-g);
      setPct(p);setTxt('.xl',fmt(left));setTxt('.xo-tc',fmt(g)+' / '+fmt(tot));
      if(st==='rec')setTxt('.xo-s','About '+fmt(left)+' left. Keep this tab open and in front.');
      document.title=Math.round(p*100)+'% exporting'+(title0?' · '+title0:'');
    }
    q('.xo-warn').hidden=!EXHID;
    if((st==='prep'||st==='rec'||st==='fin'||st==='stopping')&&!busy&&!recording){if(!wd)wd=now;else if(now-wd>2500)close()}else wd=0;
  }
  function pv(){
    if(!on||!pvx2||st==='done'||st==='stopped'||st==='failed')return;
    try{
      const w=cv.width,h=cv.height;if(!w||!h)return;
      const k=420/Math.max(w,h),pw=Math.max(2,Math.round(w*k)),ph=Math.max(2,Math.round(h*k));
      if(pvc2.width!==pw||pvc2.height!==ph){pvc2.width=pw;pvc2.height=ph}
      pvx2.drawImage(cv,0,0,pw,ph);
    }catch(e){}
  }
  function askStop(){
    if(!on||(st!=='prep'&&st!=='rec'))return;
    q('.xo-stop').hidden=true;q('.xo-cfm').hidden=false;
    clearTimeout(cfT);cfT=setTimeout(keepGoing,9000);
    try{q('.xo-keep').focus({preventScroll:true})}catch(e){}
  }
  function keepGoing(){
    if(!el)return;clearTimeout(cfT);
    q('.xo-cfm').hidden=true;q('.xo-stop').hidden=false;
    try{if(on)el.focus({preventScroll:true})}catch(e){}
  }
  function doStop(){
    if(!on)return;clearTimeout(cfT);
    abort=true;set('stopping');
  }
  function open(){
    if(on)return;
    if(!el)build();
    try{
      const sg=document.querySelector('.stage'),fe=document.fullscreenElement||document.webkitFullscreenElement;
      if(sg&&(sg.classList.contains('pfs')||fe===sg)){const b=document.querySelector('#bFs');if(b)b.click()}
    }catch(e){}
    clearTimeout(stT);
    on=true;tOpen=performance.now();lastPct=-1;tot=0;wd=0;tipI=0;
    el.hidden=false;el.classList.remove('warn');el.classList.toggle('xo-lite',lite());
    particles();
    q('.xo-burst').innerHTML='';q('.xo-n').textContent='0';
    setTxt('.xe','0:00');setTxt('.xl','--:--');setTxt('.xt','--:--');setTxt('.xo-tc','');
    q('.xo-warn').hidden=true;
    set('prep');
    title0=title0||document.title;
    lock(true);
    requestAnimationFrame(()=>{if(on)el.classList.add('on')});
    clearInterval(tm);tm=setInterval(tick,250);
    clearInterval(pvT);pvT=setInterval(pv,coarse()?260:200);
    tip();clearInterval(tipT);tipT=setInterval(tip,7000);
    try{el.focus({preventScroll:true})}catch(e){}
  }
  function close(){
    if(!on)return;
    on=false;clearInterval(tm);clearInterval(pvT);clearInterval(tipT);clearTimeout(cfT);clearTimeout(stT);
    el.classList.remove('on');lock(false);
    if(title0){document.title=title0;title0=''}
    const wasDone=st==='done';
    setTimeout(()=>{if(!on&&el){el.hidden=true;q('.xo-pts').innerHTML='';q('.xo-burst').innerHTML=''}},380);
    if(wasDone){const o=document.querySelector('#out');if(o&&!o.hidden){try{o.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}}}
  }
  function end(ok){
    if(!on)return;
    if(RETRYSAFE){close();return}
    if(ok){
      const m=document.querySelector('#msg');
      el.classList.toggle('warn',!!(m&&m.classList.contains('err')));
      set('done');
      q('.xo-s').textContent=(m&&m.textContent)||'Your video is ready. Download it or upload it to Drive from the studio.';
      burst();
      try{if(navigator.vibrate)navigator.vibrate([60,40,60])}catch(e){}
    }else{
      set('stopped');
      stT=setTimeout(()=>{if(st==='stopped')close()},3200);
    }
  }
  function fail(e){
    const msg=(e&&e.message)||String(e||'Unknown error');
    try{clearInterval(exTk);clearInterval(meterT)}catch(x){}
    try{musicStop()}catch(x){}
    try{if(api.rc&&api.rc.state&&api.rc.state!=='inactive')api.rc.stop()}catch(x){}
    try{if(api.wl)api.wl.release()}catch(x){}
    try{mon.gain.value=1}catch(x){}
    PAUSED=false;seekReq=null;curClip=null;gT=null;busy=false;abort=false;recording=false;PLAY=false;
    try{if(HI){HI=false;setSize()}}catch(x){}
    try{setBusyUi(false);$('#bStop').disabled=true;redraw()}catch(x){}
    try{say('The export stopped because of an error: '+msg,'err')}catch(x){}
    if(on){set('failed');q('.xo-s').textContent='Something went wrong while recording ('+msg+'). Your project was not changed. Please try the export again.'}
    Promise.reject(e);
  }
  const api={open,close,set,end,fail,rc:null,wl:null,setTotal(t){tot=t;if(on&&el)setTxt('.xt',fmt(t))}};
  return api;
})();

async function run(rec){
  try{return await run_(rec)}catch(e){if(rec)XO.fail(e);else throw e}
}
async function run_(rec){
  if(lzBlock())return;
  if(busy)return;
  if(!clips.length)return say('Add at least one clip first.','err');
  if(rec&&PR.pms.length)return say(PR.pms.some(p=>p.bad)?'Some saved music could not be loaded. Reload to try again.':'Your music is still loading from Drive. Try again in a moment.','err');
  busy=true;abort=false;recording=rec;duckCur=1;PLAY=true;pgLast=-1;PREVOK=false;readS();
  if(rec){HI=true;setSize()} 
  if(rec){outBlob=null;$('#out').hidden=true;$('#upmsg').textContent='';if(PR.ready&&PR.dirty)flushProject()} 
  setBusyUi(true);$('#bStop').disabled=false;if(rec)XO.open();
  audio();await AC.resume();if(AC.state!=='running'){try{await Promise.race([AC.resume(),sleep(1500)])}catch(e){}}mon.gain.value=rec?0:1;recPeak=0;
  await prepClips();
  let wl=null;if(rec&&navigator.wakeLock){try{wl=await navigator.wakeLock.request('screen')}catch(e){}} 
  const tot=total();let rc,chunks=[],mt='';XO.wl=wl;XO.rc=null;if(rec)XO.setTotal(tot);
  const hasSnd=musics.length>0||clips.some(c=>c.type==='vid'&&!c.mute&&S.vvol>0&&(c.vol==null||c.vol>0));
  let st=rec?0:PH;if(st>=tot-.1)st=0;
  if(!rec&&!JOIN&&LOOP&&LO!=null&&(st<(LI||0)||st>=LO))st=LI||0;
  const c0=clips[0];if(c0&&c0.type==='vid'){c0.el.preload='auto';await seekTo(c0.el,c0.start)}
  if(rec&&c0)drawFrame(c0,0,0); 
  if(rec){
    const ms=cv.captureStream(30);dest.stream.getAudioTracks().forEach(t=>ms.addTrack(t));
    
    const hd=$('#quality').value==='1080p',mp4s=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.4d0028,mp4a.40.2','video/mp4;codecs=avc1.42E028,mp4a.40.2'],webms=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus'],cands=(SAFEAUD?[...webms,...mp4s]:[...mp4s,...webms]).concat(['video/webm','video/mp4']).filter(t=>MediaRecorder.isTypeSupported(t));
    rc=null;
    for(const t of cands){
      try{const h264=t.includes('avc1')||t==='video/mp4';rc=new MediaRecorder(ms,{mimeType:t,videoBitsPerSecond:hd?(h264?10e6:8e6):(h264?6e6:5e6),audioBitsPerSecond:128000});mt=t;break}catch(e){rc=null}
    }
    if(!rc){rc=new MediaRecorder(ms);mt=rc.mimeType||'video/webm'}
    rc.ondataavailable=e=>e.data.size&&chunks.push(e.data);rc.start(500);XO.rc=rc;
    await new Promise(r=>setTimeout(r,150)); 
    say('Recording... keep this tab open and in front until it finishes.');EXHID=false;XO.set('rec');
    clearInterval(meterT);{const AB=new Float32Array(AN.fftSize);meterT=setInterval(()=>{try{AN.getFloatTimeDomainData(AB);let m=0;for(let i=0;i<AB.length;i++){const a=Math.abs(AB[i]);if(a>m)m=a}if(m>recPeak)recPeak=m}catch(e){}},60)}
    exTk=setInterval(()=>{const g=gT||0,p=tot?clamp(g/tot,0,1):0;if(p>.01&&!abort)say(`Recording... ${Math.round(p*100)}%, about ${fmt(Math.max(0,Math.round(tot-g)))} left. Keep this tab open and in front.`)},700);
  }else say('Previewing...');
  if(musics.length){
    musics.forEach(m=>{route(m.el,0);m.el.loop=true});musicStop();PAUSED=false;mix(st,tot);
  }
  let base=0,off=0,i=0;
  {const p=locate(st);i=p.i;base=p.base;off=p.off}
  seekReq=null;PAUSED=false;
  while(i<clips.length&&!abort){
    const c=clips[i];curClip=c;warm(clips[i+1],c);
    await playClip(c,base,tot,off);off=0;
    if(seekReq!==null&&!abort){const p=locate(seekReq);seekReq=null;i=p.i;base=p.base;off=p.off;if(!recording)musicStop();continue}
    base+=c.dur;i++;
  }
  curClip=null;clearInterval(exTk);clearInterval(meterT);
  musicStop();if(rec&&!abort)XO.set('fin');
  if(rec){await new Promise(r=>{rc.onstop=r;rc.stop()});
    if(!abort){
      outBlob=new Blob(chunks,{type:(rc.mimeType||mt).split(';')[0]});
      say('Finishing the video so you can skip forward and backward...');
      try{outBlob=await SKFX.makeSeekable(outBlob)}catch(e){}
      $('#bOpen').href=URL.createObjectURL(outBlob);$('#out').hidden=false;
      const doneMsg=`Done. ${(outBlob.size/1048576).toFixed(1)} MB. Download the video or upload it to Drive.`+(EXHID?' This tab was in the background while recording, so watch the video for frozen or skipped parts. If you see any, export again and keep the tab in front.':'');
      if(hasSnd){
        say('Checking the sound in your video...');
        const op=await auditAudio(outBlob);
        if(recPeak<.003)say(doneMsg+' WARNING: no sound was detected while recording. If your clips really have sound, check Video volume / Music volume and that no clip is muted, then export again.','err');
        else if(op!==null&&op<.002){RETRYSAFE=!SAFEAUD;say(doneMsg+' WARNING: the sound was playing, but this browser left it out of the saved file.','err')}
        else if(op===null)say(doneMsg+' (Could not double-check the sound in the file. Play it once before sharing.)',EXHID?'':'ok');
        else say(doneMsg+' Sound check passed.',EXHID?'':'ok');
      }else say(doneMsg,EXHID?'':'ok');
    }else say('Export stopped.','err');
  }else say(abort?(JOIN?'Join preview done.':'Stopped.'):'Preview finished.');
  if(rec)XO.end(!abort&&!!outBlob);
  if(wl){try{wl.release()}catch(e){}}
  if(!rec)PH=JOIN?JOIN.b:(abort&&gT!=null)?clamp(gT,0,tot):0;JOIN=null;
  PAUSED=false;seekReq=null;$('#bPause').innerHTML=IC('pause')+' Pause';
  pgLast=-1;setPg(tot?PH/tot:0);gT=null;busy=false;abort=false;recording=false;PLAY=false;
  clips.forEach(c=>{if(c.type==='vid'&&c.el)c.el.preload='metadata'}); 
  if(HI){HI=false;setSize()}
  setBusyUi(false);$('#bStop').disabled=true;if(!rec&&PH>0)goTo(PH);else redraw();
  if(PR.dirty)queueProject(800);
  if(RETRYSAFE){RETRYSAFE=false;if(await askBox({title:'The sound is missing',icon:ICN.w,html:'The sound was playing during the export, but your browser did not save it in the video. Export again using safe sound settings?',yes:'Export again',no:'Keep this file'})){SAFEAUD=true;run(true)}}
}
$('#bPrev').onclick=()=>run(false);
$('#bExp').onclick=async()=>{
  if(busy||lzBlock())return;
  const w=preCheck();
  if(w.length&&!await askBox({title:'Before you export',icon:ICN.w,html:`<ul class="bxl">${w.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`,yes:'Export anyway',no:'Go back'}))return;
  run(true);
};
$('#bStop').onclick=()=>{abort=true};
$('#bDl').onclick=()=>{
  if(!outBlob)return;
  const a=document.createElement('a'),m=$('#upmsg');
  a.href=URL.createObjectURL(outBlob);a.download=outName()+'.'+ext();
  document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000);
  m.className='msg';m.textContent='Download requested. If no file is saved, your browser is blocking downloads inside this page. Click "Open in new tab" and choose Save video as, or click "Upload to Google Drive" and use the download link.';
};


$('#bShare').hidden=!navigator.canShare;
$('#bShare').onclick=async()=>{
  if(!outBlob)return;
  const m=$('#upmsg'),file=new File([outBlob],outName()+'.'+ext(),{type:outBlob.type});
  try{
    if(!(navigator.canShare&&navigator.canShare({files:[file]})))throw new Error('unsupported');
    await navigator.share({files:[file],title:file.name});
    m.className='msg ok';m.textContent='Shared. Choose "Save video" or "Save to Photos" to keep it in your gallery.';
  }catch(e){
    if(e.name==='AbortError')return;
    m.className='msg err';m.textContent='Sharing is blocked in this page. Click "Upload to Google Drive", open the link on your phone and tap Download.';
  }
};


const API_URL=window.OSIA_API||'';
function apiPost_(fn,a){
  if(!API_URL||/^PASTE_/.test(API_URL))return Promise.reject(new Error('The API URL is not set. In index.html, set window.OSIA_API to your Apps Script Web app URL.'));
  if(fn==='saveLook')window.__lookTouched=1;
  return fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,args:a})})
    .then(r=>r.text().then(t=>{let j;try{j=JSON.parse(t)}catch(e){throw new Error('The server sent an unexpected reply ('+r.status+'). Check that the Web app is deployed with access set to Anyone.')}return j}))
    .then(j=>{
      if(!j||!j.ok)throw new Error((j&&j.error)||'Server error');
      if(fn==='saveLook'){try{localStorage.setItem('osia-look',JSON.stringify({theme:a[1],fx:!(a[2]===false||a[2]==='false'),hfx:a[3]}))}catch(e){}}
      return j.value===undefined?null:j.value;
    });
}
const gs=(fn,...a)=>apiPost_(fn,a);

const gsT=(ms,fn,...a)=>new Promise((ok,no)=>{let d=false;const t=setTimeout(()=>{if(d)return;d=true;no(new Error('timeout'))},ms);apiPost_(fn,a).then(v=>{if(d)return;d=true;clearTimeout(t);ok(v)},e=>{if(d)return;d=true;clearTimeout(t);no(e)})});
const b64=blob=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result.split(',')[1]);fr.readAsDataURL(blob)});
async function loadRecent(){
  const box=$('#recent');
  try{
    const rows=await gs('getExports',TOKEN);
    box.innerHTML=rows.length?rows.map(r=>`<div class="rr"><a href="${/^https:\/\/drive\.google\.com[/]/.test(r.url)?esc(r.url):'#'}" target="_blank" rel="noopener">${esc(r.name)}</a><span>${esc(r.mb)} MB &middot; ${esc(r.time)}</span></div>`).join(''):'<div class="msg">No exports yet.</div>';
  }catch(e){box.innerHTML=''}
}
async function exportDirect(blob,name,onp){ 
  let sess='';
  for(let a=0;a<2&&!sess;a++){
    const cfg=await upCfg(a>0);
    if(!cfg.exp)throw new Error('direct: no export folder');
    const x=await xhr('POST','https:/\/www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true',
      {Authorization:'Bearer '+cfg.token,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':blob.type,'X-Upload-Content-Length':String(blob.size)},
      JSON.stringify({name:name,mimeType:blob.type,parents:[cfg.exp]}));
    if(x.status===401&&a===0)continue;
    if(x.status!==200)throw new Error('direct init '+x.status);
    sess=x.getResponseHeader('Location')||'';
  }
  if(!sess)throw new Error('direct: no upload session');
  const CH=8*1048576;let r=null;
  for(let s=0;s<blob.size;){
    const e=Math.min(blob.size,s+CH);let ok=false;
    for(let a=0;a<3&&!ok;a++){
      let x;
      try{x=await xhr('PUT',sess,{'Content-Range':`bytes ${s}-${e-1}/${blob.size}`},blob.slice(s,e),l=>onp(Math.min(100,Math.round((s+l)/blob.size*100))))}
      catch(err){if(a>=2)throw err;await sleep(900*(a+1));continue}
      if(x.status===308)ok=true;
      else if(x.status===200||x.status===201){r=JSON.parse(x.responseText);ok=true}
      else if(x.status>=500){await sleep(900*(a+1))}
      else throw new Error('direct upload '+x.status);
    }
    if(!ok)throw new Error('direct upload failed');
    s=e;
  }
  if(!r||!r.id)throw new Error('The upload did not finish.');
  return{id:r.id,url:'https:/\/drive.google.com/file/d/'+r.id+'/view'};
}
$('#bUp').onclick=async()=>{
  if(!outBlob)return;
  const CH=4194304,m=$('#upmsg'),btn=$('#bUp'),nm=outName()+'.'+ext();
  btn.disabled=true;m.className='msg';m.textContent='Starting upload...';
  try{
    let r=null;
    if(DIRECT_UP){try{r=await exportDirect(outBlob,nm,p=>{m.textContent=`Uploading... ${p}%`})}catch(e){if(authErr(e))throw e;r=null}}
    if(!r){ 
      const sess=await gs('startUpload',TOKEN,nm,outBlob.type,outBlob.size);
      for(let s=0;s<outBlob.size;s+=CH){
        r=await gs('uploadChunk',TOKEN,sess,await b64(outBlob.slice(s,s+CH)),s,outBlob.size);
        m.textContent=`Uploading... ${Math.min(100,Math.round((s+CH)/outBlob.size*100))}%`;
      }
    }
    m.className='msg ok';m.innerHTML=`Uploaded to Drive: <a href="${r.url}" target="_blank" rel="noopener">open the video</a> | <a href="https:/\/drive.google.com/uc?export=download&id=${r.id}" target="_blank" rel="noopener">download the file</a>`;
    gs('logExport',TOKEN,nm,outBlob.size,r.url).then(loadRecent).catch(()=>{});
  }catch(err){
    if(authErr(err)){saveTok('');showGate('login','Session expired. Please log in again.','err')}
    m.className='msg err';m.textContent='Upload failed: '+(err.message||err);
  }
  btn.disabled=false;
};


const authErr=e=>/log in again/i.test((e&&e.message)||String(e||''));
const upCount=()=>UP.q.length+UP.act.size;
const upPct=()=>{if(!UP.tot)return 0;let d=UP.dn;UP.act.forEach(j=>{d+=j.sent||0});return Math.max(0,Math.min(100,Math.round(d/UP.tot*100)))};
const b64ToBytes=s=>{const bin=atob(s),n=bin.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=bin.charCodeAt(i);return u};
function updSave(){
  const e=$('#sv');if(!e)return;
  if(!PR.ready){e.hidden=true;return}
  e.hidden=false;
  const n=upCount(),bad=UP.failed.length;let t,c='';
  if(PR.hold){t=PR.hold;c='err'}
  else if(n){t=`Backing up ${n} file${n>1?'s':''} to Drive (${upPct()}%)...`;c='busy'}
  else if(bad){t=`${bad} file${bad>1?'s':''} not backed up`;c='err'}
  else if(PR.err){t='Not saved: '+PR.err;c='err'}
  else if(SYNC.conf){t='Changed on another device';c='err'}
  else if(PR.saving||PR.dirty){t='Saving...';c='busy'}
  else t='Saved to Drive';
  e.className=c;e.textContent=t;
  if(c==='err'&&!PR.hold&&!SYNC.conf){const b=document.createElement('button');b.textContent='Retry';b.onclick=retryAll;e.appendChild(b)}
}
function serialize(){
  const dv=el=>el&&el._dv&&el._dv.st==='done'?el._dv:null,cl=[];
  clips.forEach(c=>{
    const b={id:c.id,type:c.type,name:c.name,dur:c.dur,rot:c.rot,flip:c.flip,enh:c.enh,kb:c.kb};if(c.bo&&c.bs){b.bo=c.bo;b.bs=c.bs}
    if(c.type==='title'){b.title=c.title;cl.push(b);return}
    if(c.type==='collage'){
      const its=[];
      for(const it of c.col.items){const x=dv(it.el);if(!x)break;its.push({f:x.id,mime:x.mime,sz:x.sz||0,name:it.name,rot:it.rot||0,flip:!!it.flip,an:it.an===undefined?-1:(it.an===null?0:it.an)})}
      if(its.length!==c.col.items.length)return; 
      b.col={layout:c.col.layout,gap:c.col.gap,round:c.col.round,bg:c.col.bg,anim:c.col.anim,fit:c.col.fit,items:its};
      cl.push(b);return;
    }
    const d=dv(c.el);if(!d)return; 
    b.f=d.id;b.mime=d.mime;b.sz=d.sz||0;
    if(c.type==='vid'){b.srcDur=c.srcDur;b.start=c.start;b.end=c.end;b.speed=c.speed;b.mute=c.mute;b.vol=c.vol;b.fi=c.fi;b.fo=c.fo}
    cl.push(b);
  });
  const ld=logo&&dv(logo.el),mus=[];
  musics.forEach(m=>{const d=dv(m.el);if(d)mus.push({id:m.id,f:d.id,name:m.name,mime:d.mime,sz:d.sz||0,s:m.s,e:m.e,i:m.i||0,v:m.v})});
  PR.pms.forEach(p=>mus.push({id:p.id,f:p.f,name:p.name,mime:p.mime,sz:p.sz||0,s:p.s,e:p.e,i:p.i,v:p.v}));
  return{v:1,saved:Date.now(),uid,tid,sel,clips:cl,texts,
    musics:mus,mid,
    logo:ld?{f:ld.id,name:logo.name,mime:ld.mime,sz:ld.sz||0}:null,
    fname:$('#fname').value,settings:collectSettings()};
}
function queueProject(delay=2000){
  if(!PR.ready||PR.hold||!TOKEN)return;
  PR.dirty=true;clearTimeout(PR.t);PR.t=setTimeout(flushProject,delay);updSave();
}
async function flushProject(){
  clearTimeout(PR.t);
  if(!PR.ready||PR.hold||!TOKEN)return;
  if(PLAY&&busy&&!document.hidden){PR.t=setTimeout(flushProject,1500);return}
  if(PR.saving){PR.again=true;return}
  if(SYNC.conf){PR.dirty=true;updSave();return} 
  PR.saving=true;PR.dirty=false;PR.err='';updSave();
  try{
    const sr=await gs('saveProject',TOKEN,JSON.stringify(serialize()),CID,SYNC.ver);
    if(sr&&sr.conflict){PR.dirty=true;SYNC.conf=sr;syncBanner()} 
    else if(sr&&sr.ver!==undefined)SYNC.ver=sr.ver;
  }
  catch(e){
    PR.dirty=true;
    if(authErr(e)){PR.saving=false;saveTok('');showGate('login','Session expired. Please log in again.','err');return}
    PR.err=(e&&e.message)||'will retry';clearTimeout(PR.rt);PR.rt=setTimeout(flushProject,8000);
  }
  PR.saving=false;
  if(PR.again){PR.again=false;queueProject(300)}
  updSave();
}

const CID=Math.random().toString(36).slice(2,10)+Date.now().toString(36); 
const SYNC_MS=5000; 
const SYNC={ver:'',t:null,busy:false,conf:null,fails:0,lastIn:0};
['input','change'].forEach(ev=>document.addEventListener(ev,()=>{SYNC.lastIn=Date.now()},true)); 
function syncSchedule(ms){clearTimeout(SYNC.t);SYNC.t=setTimeout(syncTick,ms==null?(document.hidden?30000:SYNC_MS):ms)}
function syncCanApply(force){
  if(busy||recording||AR.busy||PR.hold||PR.mb||LZ.n>0||upCount()>0)return false;
  if(!force&&(PR.saving||PR.dirty||SYNC.conf||Date.now()-SYNC.lastIn<2500))return false;
  return true;
}
async function syncTick(){
  clearTimeout(SYNC.t);
  if(!TOKEN||!PR.ready||SYNC.busy){syncSchedule();return}
  SYNC.busy=true;
  try{
    const r=await gs('getProjectVersion',TOKEN);
    SYNC.fails=0;
    if(r&&r.ver!==SYNC.ver){
      if(r.cid===CID)SYNC.ver=r.ver; 
      else if(syncCanApply())await syncApply(r,false);
      
    }
  }catch(e){
    syncBar(false);
    if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err')}
    else SYNC.fails++;
  }
  SYNC.busy=false;
  syncSchedule(SYNC.fails?Math.min(60000,SYNC_MS*Math.pow(2,SYNC.fails)):null);
}
const syncSig=c=>{
  const n=v=>v==null?'':v,d=el=>el&&el._dv?el._dv.id:'';
  return [c.type,n(c.name),n(c.dur),n(c.rot),!!c.flip,n(c.kb),JSON.stringify(c.enh||null),
    c.type==='vid'?[n(c.start),n(c.end),n(c.speed),!!c.mute,n(c.vol),n(c.fi),n(c.fo),d(c.el)].join(','):'',
    c.type==='img'?d(c.el):'',c.type==='title'?JSON.stringify(c.title||null):'',
    c.type==='collage'?JSON.stringify({l:c.col.layout,g:c.col.gap,r:c.col.round,b:c.col.bg,a:c.col.anim,f:c.col.fit,i:c.col.items.map(i=>[d(i.el),i.rot||0,!!i.flip])}):''].join('|');
};
function syncSnap(){
  const m=new Map();clips.forEach(c=>m.set(c.id,syncSig(c)));
  const md=musics.map(m=>[m.el&&m.el._dv?m.el._dv.id:'',m.s,m.e,m.i||0,m.v].join(':')).concat(PR.pms.map(p=>[p.f,p.s,p.e,p.i||0,p.v].join(':'))).sort().join(',');
  return{m,ord:clips.map(c=>c.id).join(','),tx:JSON.stringify(texts),md,st:JSON.stringify(collectSettings())};
}
function syncLoaded(){ 
  const have=new Map();
  const put=(el,thumb)=>{const d=el&&el._dv;if(!d||d.st!=='done'||!d.id||el._pend)return;const o=have.get(d.id);if(!o||(!o.thumb&&thumb))have.set(d.id,{el,thumb:thumb||thumbGet(d.id)})};
  clips.forEach(c=>{if(c.type==='collage')c.col.items.forEach(i=>put(i.el));else if(c.el)put(c.el,c.thumb)});
  if(logo)put(logo.el);
  return have;
}
function hdrGlint(){ 
  const e=document.querySelector('.hlw');if(!e)return;
  e.classList.remove('glint');void e.offsetWidth;e.classList.add('glint');setTimeout(()=>e.classList.remove('glint'),1300);
}
function syncBar(on){
  let b=$('#synBar');
  if(!b){if(!on)return;b=document.createElement('div');b.id='synBar';b.setAttribute('aria-hidden','true');b.innerHTML='<i></i>';document.body.appendChild(b)}
  b.classList.toggle('on',!!on);
}
function syncChip(txt){
  let c=$('#synChip');
  if(!c){c=document.createElement('div');c.id='synChip';c.setAttribute('role','status');c.setAttribute('aria-live','polite');c.innerHTML='<i></i><span></span>';document.body.appendChild(c)}
  c.lastChild.textContent=txt;c.classList.add('on');clearTimeout(c._t);c._t=setTimeout(()=>c.classList.remove('on'),4200);
}
function syncMark(ids){
  ids.forEach(id=>document.querySelectorAll(`#list .item[data-id="${id}"],#tl .seg[data-id="${id}"]`).forEach(e=>e.classList.add('syn')));
  if(ids.length)setTimeout(()=>document.querySelectorAll('.syn').forEach(e=>e.classList.remove('syn')),2600);
}
function syncSummary(a,b){
  const add=[],chg=[];let rem=0;
  b.m.forEach((s,id)=>{if(!a.m.has(id))add.push(id);else if(a.m.get(id)!==s)chg.push(id)});
  a.m.forEach((s,id)=>{if(!b.m.has(id))rem++});
  const p=[],pl=n=>n+' clip'+(n>1?'s':'');
  if(add.length)p.push(pl(add.length)+' added');
  if(chg.length)p.push(pl(chg.length)+' edited');
  if(rem)p.push(pl(rem)+' removed');
  if(!add.length&&!rem&&a.ord!==b.ord)p.push('clips reordered');
  if(a.tx!==b.tx)p.push('text changed');
  if(a.md!==b.md)p.push('music changed');
  if(a.st!==b.st)p.push('look or settings changed');
  return{text:p.join(', ')||'project refreshed',ids:add.concat(chg)};
}
function syncClear(){ 
  clips.forEach(c=>{if(c.type==='vid')try{c.el.pause()}catch(e){}});
  musics.forEach(m=>{try{m.el.pause()}catch(e){}});musics=[];MSEL=0;
  logo=null;$('#logoName').textContent='No logo';$('#bLogoX').hidden=true;
  clips=[];texts=[];sel=null;hist=[];redo=[];
  $('#fname').value=defName();$('#out').hidden=true;outBlob=null;
  PR.pms=[];PR.err='';
  renderAll();clearTimeout(PR.t);PR.dirty=false;updSave();
}
async function syncApply(r,force){
  const me=$('#who').textContent,who=r&&r.by&&r.by!==me?r.by:'';
  syncBar(true);
  try{
    const lv=await gs('loadProjectV',TOKEN);
    if(!syncCanApply(force)){return} 
    const before=syncSnap(),pv=$('#pvq').value,keepSel=sel,oldMs=musics.slice();
    if(!lv.raw){
      syncClear();SYNC.ver=lv.ver||'';
      syncChip((who?who+': ':'')+'project was reset');say('The project was reset on another device.','ok');
      if(typeof renderHome==='function'&&document.body.classList.contains('v-home'))renderHome();
      return;
    }
    const res=await restoreProject({raw:lv.raw,have:syncLoaded(),noLazy:true,guard:()=>syncCanApply(force)});
    if(res.aborted)return;
    SYNC.ver=lv.ver||'';
    if($('#pvq').value!==pv){$('#pvq').value=pv;setSize()} 
    if(keepSel!=null&&clips.some(c=>c.id===keepSel))sel=keepSel; 
    if(oldMs.length&&PR.pms.length){
      const used=new Set();
      PR.pms=PR.pms.filter(p=>{
        const o=oldMs.find(x=>!used.has(x)&&x.el&&x.el._dv&&x.el._dv.st==='done'&&x.el._dv.id===p.f);
        if(!o)return true;
        used.add(o);musics.push(mkTrack({id:p.id,name:p.name,el:o.el,a:o.a,s:p.s,e:p.e,i:p.i,v:p.v}));return false;
      });
    }
    renderAll();clearTimeout(PR.t);PR.dirty=false;updSave(); 
    if(PR.pms.length)loadMusicBg();
    const sm=syncSummary(before,syncSnap());
    syncMark(sm.ids);
    const msg='Updated'+(who?' by '+who:' from another device')+': '+sm.text;
    syncChip(msg);say(msg+'.','ok');hdrGlint();
    if(typeof renderHome==='function'&&document.body.classList.contains('v-home'))renderHome();
  }finally{syncBar(false)}
}
function syncBanner(){
  let b=$('#synConf');
  if(!SYNC.conf){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='synConf';b.setAttribute('role','alert');document.body.appendChild(b)}
  const me=$('#who').textContent,who=SYNC.conf.by&&SYNC.conf.by!==me?SYNC.conf.by:'another device';
  b.innerHTML=`<div class="t"><b>Changed on ${esc(who)}</b><span>Your latest edit is not saved yet. Which version do you want?</span></div><div class="b"><button id="synTheirs">Load theirs</button><button id="synMine" class="pri">Keep mine</button></div>`;
  $('#synTheirs').onclick=async()=>{
    const c=SYNC.conf;SYNC.conf=null;syncBanner();clearTimeout(PR.t);PR.dirty=false;
    SYNC.busy=true;
    try{await syncApply(c,true)}catch(e){if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err')}else say('Could not load the other version: '+((e&&e.message)||e),'err')}
    SYNC.busy=false;updSave();
  };
  $('#synMine').onclick=()=>{SYNC.ver=SYNC.conf.ver;SYNC.conf=null;syncBanner();PR.dirty=true;flushProject()};
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncSchedule(300)});
window.addEventListener('online',()=>syncSchedule(300));
syncSchedule(SYNC_MS);
const UPK=new Map();let DIRECT_UP=true,UCFG=null;
const idle=async()=>{while(PLAY&&busy)await sleep(400)}; 
function queueUpload(file,kind,what){
  const key=kind+'|'+file.name+'|'+file.size+'|'+file.lastModified,old=UPK.get(key);
  if(old&&old.st!=='error'&&!old.cancel)return old; 
  const dv={st:'wait',id:'',mime:file.type||'application/octet-stream',name:file.name||'file',sz:file.size};
  if(!file.size){dv.st='error';return dv}
  UPK.set(key,dv);
  UP.q.push({file,kind,what,dv,sent:0});UP.tot+=file.size;pumpUp();updSave();
  return dv;
}
async function upCfg(force){
  if(!force&&UCFG&&Date.now()-UCFG.at<35*60000)return UCFG;
  UCFG=Object.assign(await gs('getUploadConfig',TOKEN),{at:Date.now()});
  DT.t=UCFG.token;DT.at=UCFG.at;return UCFG;
}
function xhr(method,url,headers,body,onup){
  return new Promise((res,rej)=>{
    const x=new XMLHttpRequest();x.open(method,url);
    Object.keys(headers||{}).forEach(k=>x.setRequestHeader(k,headers[k]));
    if(onup)x.upload.onprogress=e=>onup(e.loaded);
    x.onload=()=>res(x);x.onerror=x.ontimeout=()=>rej(new Error('network'));
    x.send(body);
  });
}
async function directUpload(j){
  const f=j.file,mime=j.dv.mime;let sess='';
  try{
    for(let a=0;a<2&&!sess;a++){
      const cfg=await upCfg(a>0);
      const x=await xhr('POST','https:/\/www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true',
        {Authorization:'Bearer '+cfg.token,'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':mime,'X-Upload-Content-Length':String(f.size)},
        JSON.stringify({name:f.name||'file',mimeType:mime,parents:[j.kind==='music'?cfg.music:cfg.media]}));
      if(x.status===401&&a===0)continue;
      if(x.status!==200)throw new Error('direct init '+x.status);
      sess=x.getResponseHeader('Location')||'';
    }
    if(!sess)throw new Error('direct: no upload session');
  }catch(e){if(authErr(e))throw e;e.initFail=true;throw e}
  const CH=8*1048576;let r=null;
  for(let s=0;s<f.size;){
    await idle();
    const e=Math.min(f.size,s+CH);let ok=false;
    for(let a=0;a<3&&!ok;a++){
      let x;
      try{x=await xhr('PUT',sess,{'Content-Range':`bytes ${s}-${e-1}/${f.size}`},f.slice(s,e),l=>{j.sent=s+l;updSave()})}
      catch(err){if(a>=2)throw err;await sleep(900*(a+1));continue}
      if(x.status===308)ok=true;
      else if(x.status===200||x.status===201){r=JSON.parse(x.responseText);ok=true}
      else if(x.status>=500){await sleep(900*(a+1))}
      else throw new Error('direct upload '+x.status);
    }
    if(!ok)throw new Error('direct upload failed');
    j.sent=e;s=e;
  }
  if(!r||!r.id)throw new Error('The upload did not finish.');
  return r.id;
}
async function serverUpload(j){
  const f=j.file,CH=4194304;
  const sess=await gs('startUpload',TOKEN,f.name||'file',j.dv.mime,f.size,j.kind);
  let r;
  for(let s=0;s<f.size;s+=CH){
    await idle();
    r=await gs('uploadChunk',TOKEN,sess,await b64(f.slice(s,s+CH)),s,f.size);
    j.sent=Math.min(f.size,s+CH);updSave();
  }
  if(!r||!r.done)throw new Error('The upload did not finish.');
  return r.id;
}
async function doUpload(j){
  const f=j.file;let id='';
  if(DIRECT_UP){
    try{id=await directUpload(j)}
    catch(e){if(authErr(e))throw e;if(e.initFail)DIRECT_UP=false;else throw e}
  }
  if(!id){j.sent=0;id=await serverUpload(j)}
  Object.assign(j.dv,{st:'done',id,name:f.name,sz:f.size});
  idbPut(id,f).then(idbPrune);
  gs('logMedia',TOKEN,j.kind,j.what,f.name,f.size,id).catch(()=>{});
  queueProject(500);
}
async function upWorker(){
  let expired=false;
  while(UP.q.length&&TOKEN&&!expired){
    await idle();if(!UP.q.length)break;
    const j=UP.q.shift();
    if(j.dv.cancel){UP.tot-=j.file.size;continue}
    j.sent=0;UP.act.add(j);updSave();
    let ok=false,last=null;
    for(let a=0;a<3&&!ok;a++){
      try{await doUpload(j);ok=true}
      catch(e){last=e;if(authErr(e))break;j.sent=0;await sleep(1500*(a+1))}
    }
    UP.act.delete(j);
    if(ok)UP.dn+=j.file.size;
    else{
      UP.tot-=j.file.size;j.dv.st='error';UP.failed.push(j);
      if(authErr(last))expired=true;
    }
    if(!UP.q.length&&!UP.act.size){UP.tot=0;UP.dn=0}
    updSave();
  }
  UP.run--;updSave();
  if(expired){saveTok('');showGate('login','Session expired. Please log in again.','err')}
}
function pumpUp(){
  while(TOKEN&&UP.run<(DIRECT_UP?3:2)&&UP.q.length){UP.run++;upWorker()}
}
function retryUploads(){
  UP.failed.splice(0).forEach(j=>{j.dv.st='wait';UP.tot+=j.file.size;UP.q.push(j)});
  if(UP.q.length)pumpUp();
}
function retryAll(){PR.err='';retryUploads();flushProject();updSave()}


let idbP=null;
function idbOpen(){
  return idbP||(idbP=new Promise(res=>{
    try{const q=indexedDB.open('vs-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('f',{keyPath:'id'});q.onsuccess=()=>res(q.result);q.onerror=q.onblocked=()=>res(null)}
    catch(e){res(null)}
  }));
}
async function idbGet(id){
  const db=await idbOpen();if(!db)return null;
  return new Promise(res=>{try{const q=db.transaction('f').objectStore('f').get(id);q.onsuccess=()=>res(q.result?q.result.blob:null);q.onerror=()=>res(null)}catch(e){res(null)}});
}
async function idbPut(id,blob){
  const db=await idbOpen();if(!db)return;
  await new Promise(res=>{try{const tx=db.transaction('f','readwrite');tx.objectStore('f').put({id,blob,size:blob.size,t:Date.now()});tx.oncomplete=tx.onerror=tx.onabort=()=>res()}catch(e){res()}});
}
async function idbDel(id){
  const db=await idbOpen();if(!db)return;
  await new Promise(res=>{try{const tx=db.transaction('f','readwrite');tx.objectStore('f').delete(id);tx.oncomplete=tx.onerror=tx.onabort=()=>res()}catch(e){res()}});
}
async function idbPrune(){
  const db=await idbOpen();if(!db)return;
  try{
    const all=await new Promise(res=>{const out=[];const q=db.transaction('f').objectStore('f').openCursor();q.onsuccess=()=>{const c=q.result;if(c){out.push({id:c.value.id,size:c.value.size||0,t:c.value.t||0});c.continue()}else res(out)};q.onerror=()=>res([])});
    let tot=all.reduce((a,x)=>a+x.size,0);const LIM=1.5*1024*1024*1024;
    if(tot<=LIM)return;
    all.sort((x,y)=>x.t-y.t);
    const st=db.transaction('f','readwrite').objectStore('f');
    for(const x of all){if(tot<=LIM)break;st.delete(x.id);tot-=x.size}
  }catch(e){}
}


const DT={t:'',at:0};let DIRECT=true;
async function driveTok(force){
  if(!force&&DT.t&&Date.now()-DT.at<35*60000)return DT.t;
  DT.t=await gs('getDriveToken',TOKEN);DT.at=Date.now();return DT.t;
}
async function dlDirect(id,mime,onp){
  for(let a=0;a<2;a++){
    const r=await fetch('https:/\/www.googleapis.com/drive/v3/files/'+encodeURIComponent(id)+'?alt=media&supportsAllDrives=true',{headers:{Authorization:'Bearer '+await driveTok(a>0)}});
    if(r.status===401&&a===0)continue;
    if(r.status===404)throw new Error('missing');
    if(!r.ok)throw new Error('direct '+r.status);
    const total=+r.headers.get('content-length')||0,rd=r.body&&r.body.getReader();
    if(!rd){const b=await r.blob();if(onp)onp(1);return new Blob([b],{type:mime||b.type})}
    const parts=[];let got=0;
    for(;;){const x=await rd.read();if(x.done)break;parts.push(x.value);got+=x.value.length;if(onp&&total)onp(Math.min(1,got/total))}
    if(onp)onp(1);
    return new Blob(parts,{type:mime||'application/octet-stream'});
  }
  throw new Error('direct auth');
}
async function dlDrive(id,size,mime,onp){
  const CH=4194304,n=Math.ceil(size/CH),parts=new Array(n);let next=0,done=0;
  async function w(){
    while(next<n){
      const i=next++;
      for(let a=0;;a++){
        try{parts[i]=b64ToBytes(await gs('readChunk',TOKEN,id,i*CH,Math.min(CH,size-i*CH)));break}
        catch(e){if(authErr(e)||a>=2)throw e;await sleep(700*(a+1))}
      }
      done++;if(onp)onp(done/n);
    }
  }
  await Promise.all([w(),w(),w(),w()]);
  return new Blob(parts,{type:mime||'application/octet-stream'});
}
async function getMediaBlob(id,mime,onp,skipCache){
  if(!skipCache){const c=await idbGet(id);if(c){if(onp)onp(1);return{blob:c,cached:true}}}
  let blob=null;
  if(DIRECT){
    try{blob=await dlDirect(id,mime,onp)}
    catch(e){if(authErr(e)||/missing/i.test((e&&e.message)||''))throw e;DIRECT=false}
  }
  if(!blob){const info=await gs('getMediaInfo',TOKEN,id);blob=await dlDrive(id,info.size,info.mime||mime,onp)}
  idbPut(id,blob).then(idbPrune);
  return{blob,cached:false};
}
async function fetchDrive(id,kind,mime,name,onp){
  let g=await getMediaBlob(id,mime,onp),L=null;
  for(let a=0;a<2;a++){
    L=kind==='vid'?await loadVid(URL.createObjectURL(g.blob)):await loadImg(g.blob);
    if(L||!g.cached)break;
    await idbDel(id);g=await getMediaBlob(id,mime,onp,true); 
  }
  if(!L)throw new Error('missing');
  L.el._dv={st:'done',id,mime:g.blob.type||mime,name,sz:g.blob.size};
  thumbSet(id,L.thumb);
  return L;
}
async function loadMusicBg(){
  if(PR.mb)return;PR.mb=true;
  try{
    for(;;){
      const m=PR.pms.find(x=>!x.bad);if(!m)break;
      try{
        const g=await getMediaBlob(m.f,m.mime,p=>{document.querySelectorAll('.mLoad[data-mid="'+m.id+'"]').forEach(el=>{el.textContent='Loading music from Drive... '+Math.round(p*100)+'%'})});
        const k=PR.pms.indexOf(m);if(k<0)continue;
        PR.pms.splice(k,1);setMusic(g.blob,m.name,m.f,{id:m.id,s:m.s,e:m.e,i:m.i,v:m.v});
      }catch(e){
        if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err');break}
        const k=PR.pms.indexOf(m);
        if(/missing/i.test((e&&e.message)||'')){if(k>=0)PR.pms.splice(k,1);render();say('A saved song is no longer in Drive: '+(m.name||'music')+'.','err');queueProject()}
        else{m.bad=true;document.querySelectorAll('.mLoad[data-mid="'+m.id+'"]').forEach(el=>{el.textContent='Could not load this song. Reload to try again.'})}
      }
    }
  }finally{PR.mb=false}
}
const CONC=(navigator.hardwareConcurrency||4)>=6&&!/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent)?6:3; 
const thumbGet=id=>{try{return localStorage.getItem('osia_th_'+id)||''}catch(e){return ''}};
const thumbSet=(id,t)=>{try{if(t)localStorage.setItem('osia_th_'+id,t)}catch(e){}};
const LZ={n:0,tot:0,bad:0};
const lzBlock=()=>{
  if(LZ.bad){say('Some saved files could not be loaded from Drive. Reload the page to try again.','err');return true}
  if(LZ.n>0){say(`Your files are still loading from Drive (${LZ.tot-LZ.n} of ${LZ.tot}). Play and export unlock when they finish.`,'err');return true}
  return false;
};
function lzSwap(ph,L){ 
  const fix=c=>{if(c.el===ph){c.el=L.el;c.thumb=L.thumb}};
  clips.forEach(fix);hist.concat(redo).forEach(x=>x.clips.forEach(fix));
}
function lazyStart(z){
  const{laz,PHm,gone}=z;let i=0,tm=null;
  LZ.tot=LZ.n=laz.length;LZ.bad=0;
  const app=$('#app'),bn=document.createElement('div');bn.id='lzBn';bn.innerHTML='<i></i><span></span>';app.parentNode.insertBefore(bn,app);app.classList.add('lz');
  const upd=()=>{const d=LZ.tot-LZ.n;bn.firstChild.style.width=(d/LZ.tot*100)+'%';bn.lastChild.textContent=`Loading your files from Drive in the background... ${d} of ${LZ.tot}. Play, export and clip tools unlock when they finish.`};
  const sched=()=>{clearTimeout(tm);tm=setTimeout(function f(){const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&!busy){tm=setTimeout(f,1200);return}if(!busy)render()},700)};
  const finish=()=>{
    clearTimeout(tm);app.classList.remove('lz');bn.remove();render();
    if(LZ.bad)say('Some saved files could not be loaded from Drive. Reload the page to try again.','err');
    else if(gone.length){say(`Loaded, but ${gone.length} file${gone.length>1?'s are':' is'} no longer in Drive: ${gone.join(', ')}.`,'err');queueProject()}
    else say(`All ${LZ.tot} files are loaded and ready.`,'ok');
  };
  const one=async()=>{
    while(i<laz.length){
      const[id,j]=laz[i++],p=PHm.get(id);
      try{const L=await fetchDrive(id,j.kind,j.mime,j.name);if(p)lzSwap(p.el,L)}
      catch(e){
        if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err');i=1e9;return}
        if(/missing/i.test((e&&e.message)||'')){gone.push(j.name||'file');if(p)clips=clips.filter(c=>c.el!==p.el)}
        else{LZ.bad++;PR.hold='Autosave paused: some saved files could not be loaded. Reload to try again.'}
      }
      LZ.n--;upd();sched();
    }
  };
  upd();
  Promise.all(Array.from({length:CONC},one)).then(()=>{if(i<1e9)finish()});
}
async function restoreProject(opt){
  opt=opt||{}; 
  let raw;
  if(opt.raw!==undefined)raw=opt.raw;
  else{
    const pre=PR.pre;PR.pre=null;
    const o=pre?await pre:null;
    const lv=o&&('v' in o)?o.v:await gsT(30000,'loadProjectV',TOKEN);
    raw=lv.raw;SYNC.ver=lv.ver||'';
  }
  if(!raw)return{gone:[],n:0,has:false};
  let P;try{P=JSON.parse(raw)}catch(e){PR.hold='Autosave paused: the saved project could not be read. Use New project to start over.';return{gone:[],n:0,has:true}}
  const jobs=new Map();
  (P.clips||[]).forEach(c=>{
    if(c.f&&!jobs.has(c.f))jobs.set(c.f,{kind:c.type==='vid'?'vid':'img',mime:c.mime,name:c.name,sz:c.sz||0});
    if(c.col&&Array.isArray(c.col.items))c.col.items.forEach(x=>{if(x.f&&!jobs.has(x.f))jobs.set(x.f,{kind:'img',mime:x.mime,name:x.name,sz:x.sz||0})});
  });
  if(P.logo&&P.logo.f)jobs.set(P.logo.f,{kind:'img',mime:P.logo.mime,name:P.logo.name,sz:P.logo.sz||0});
  {
    let ml=Array.isArray(P.musics)?P.musics.filter(x=>x&&x.f):[];
    if(!ml.length&&P.music&&P.music.f)ml=[{f:P.music.f,name:P.music.name,mime:P.music.mime,s:+P.mstart||0,e:0,i:0,v:100}];
    mid=Math.max(mid,+P.mid||0,...ml.map(x=>+x.id||0));
    PR.pms=ml.map(x=>({id:+x.id||++mid,f:x.f,name:x.name||'Music',mime:x.mime||'audio/mpeg',sz:x.sz||0,s:Math.max(0,+x.s||0),e:x.e==null?null:+x.e,i:Math.max(0,+x.i||0),v:x.v==null?100:clamp(+x.v,0,100)}));
  }
  const need=new Set(),laz=[],PHm=new Map();
  (P.clips||[]).forEach(c=>{if(c.col&&Array.isArray(c.col.items))c.col.items.forEach(x=>x.f&&need.add(x.f))});
  if(P.logo&&P.logo.f)need.add(P.logo.f);
  const lazyOn=!opt.noLazy&&jobs.size>8; 
  const list=[...jobs].filter(e=>{if(lazyOn&&!need.has(e[0])){laz.push(e);return false}return true}),got=new Map(),gone=[],prog=new Map();
  const phOf=id=>{
    const j=jobs.get(id);if(!lazyOn||!j||need.has(id))return null;
    let p=PHm.get(id);
    if(!p){
      let el;
      if(j.kind==='vid'){el=document.createElement('video');el.playsInline=true;el.preload='none'}
      else{el=document.createElement('canvas');el.width=160;el.height=90;const g=el.getContext('2d');g.fillStyle='#1b2231';g.fillRect(0,0,160,90)}
      el._dv={st:'done',id,mime:j.mime,name:j.name,sz:j.sz||0};el._pend=1;
      p={el,thumb:thumbGet(id)};PHm.set(id,p);
    }
    return p;
  };
  const useSz=list.length>0&&list.every(x=>x[1].sz>0);
  let transient=0,nextI=0,authFail=null;
  const paint=()=>{
    let w=0,d=0;list.forEach(([id,j])=>{const x=useSz?j.sz:1;w+=x;d+=x*(prog.get(id)||0)});
    const pc=w?Math.round(d/w*100):100;
    $('#gBar').style.width=pc+'%';
    $('#gSub').textContent=list.length?`Loading ${list.length} file${list.length>1?'s':''} from Drive... ${pc}%`:'Opening your project...';
  };
  paint();
  const worker=async()=>{
    while(nextI<list.length&&!authFail){
      const[id,j]=list[nextI++];
      if(opt.have&&opt.have.has(id)){got.set(id,opt.have.get(id));prog.set(id,1);paint();continue} 
      try{got.set(id,await fetchDrive(id,j.kind,j.mime,j.name,p=>{prog.set(id,p);paint()}))}
      catch(e){
        if(authErr(e)){authFail=e;return}
        if(/missing/i.test((e&&e.message)||''))gone.push(j.name||'file');else transient++;
      }
      prog.set(id,1);paint();
    }
  };
  await Promise.all(Array.from({length:CONC},worker));
  if(authFail)throw authFail;
  if(opt.guard&&!opt.guard())return{gone:[],n:0,has:true,aborted:true}; 
  if(transient)PR.hold='Autosave paused: some saved files could not be loaded. Reload to try again.';
  if(P.settings)applySettings(P.settings);
  clips=[];
  (P.clips||[]).forEach(o=>{
    const b={id:o.id,type:o.type,name:o.name,dur:o.dur,rot:o.rot||0,flip:!!o.flip,enh:o.enh||{b:100,c:100,s:100},kb:o.kb||''};if(o.bo&&o.bs){b.bo=o.bo;b.bs=o.bs}
    if(o.type==='title'){const c=mk({...b,title:o.title});titleThumb(c);clips.push(c);return}
    if(o.type==='collage'){
      const oc=o.col||{},its=(oc.items||[]).map(x=>{const G=got.get(x.f);return G?{el:G.el,name:x.name,rot:x.rot||0,flip:!!x.flip,an:x.an===undefined||x.an<0?undefined:(x.an===0?null:x.an)}:null}).filter(Boolean);
      if(its.length>1){
        const c=mk({...b,col:{items:its,layout:+oc.layout||0,gap:oc.gap==null?2:+oc.gap,round:oc.round==null?2:+oc.round,bg:+oc.bg||0,anim:oc.anim==null?1:+oc.anim,fit:oc.fit==='keep'?'keep':'stretch'}});
        collageThumb(c);clips.push(c);
      }else if(its.length===1){const c=imgClipFrom(its[0]);c.id=b.id;c.dur=b.dur;clips.push(c)}
      return;
    }
    const L=got.get(o.f)||phOf(o.f);if(!L)return;
    if(o.type==='vid')clips.push(mk({...b,el:L.el,thumb:L.thumb,srcDur:o.srcDur,start:o.start,end:o.end,speed:o.speed||1,mute:!!o.mute,vol:o.vol,fi:o.fi,fo:o.fo,sp:null}));
    else clips.push(mk({...b,el:L.el,thumb:L.thumb}));
  });
  texts=Array.isArray(P.texts)?P.texts:[];
  uid=Math.max(uid,P.uid||0,...clips.map(c=>c.id));tid=Math.max(tid,P.tid||0,...texts.map(t=>t.id||0));
  musics.forEach(m=>{try{m.el.pause()}catch(e){}});musics=[];MSEL=0;
  const G=P.logo&&got.get(P.logo.f);
  if(G){logo={el:G.el,name:P.logo.name};$('#logoName').textContent=P.logo.name;$('#bLogoX').hidden=false}
  else{logo=null;$('#logoName').textContent='No logo';$('#bLogoX').hidden=true}
  if(P.fname)$('#fname').value=P.fname;
  sel=clips.some(c=>c.id===P.sel)?P.sel:(clips[0]?clips[0].id:null);
  hist=[];redo=[];
  return{gone,n:clips.length,has:true,lz:laz.length?{laz,PHm,gone:[]}:null};
}
async function enter(user,view){
  showGate('restore','Looking for your saved project...');
  let note='',cls='',r=null;
  try{
    if(!PR.loaded){
      r=await restoreProject();
      if(!r.has)await loadServerSettings();
      PR.loaded=!PR.hold;
    }
  }catch(err){
    if(authErr(err)){saveTok('');showGate('login','Session expired. Please log in again.','err');return}
    PR.hold='Autosave paused: could not load your saved project. Reload to try again.';
    note='Could not load your saved project: '+(err&&err.message==='timeout'?'the server took too long to answer. Reload to try again.':(err.message||err));cls='err';
  }
  $('#gate').hidden=true;$('#app').hidden=false;$('#bLogout').hidden=false;document.body.classList.add('authed');$('#who').textContent=user;
  PR.ready=true;renderAll();
  if(r&&!r.gone.length){clearTimeout(PR.t);PR.dirty=false}
  if(r&&r.n&&!note){note=r.lz?`Opened your project (${r.n} clip${r.n>1?'s':''}). Your files are loading from Drive in the background.`:`Restored your project from Drive (${r.n} clip${r.n>1?'s':''}).`;cls='ok'}
  if(r&&r.gone.length){note=`Restored, but ${r.gone.length} file${r.gone.length>1?'s are':' is'} no longer in Drive: ${r.gone.join(', ')}.`;cls='err'}
  if(PR.hold&&!note){note=PR.hold;cls='err'}
  if(note)say(note,cls);
  if(window.go)go(view||(cls==='err'?'studio':'home')); 
  loadRecent();retryUploads();updSave();setTimeout(hdrGlint,900); 
  if(PR.pms.length)loadMusicBg();
  if(r&&r.lz)lazyStart(r.lz);
}
let newArm=0;
$('#bNew').onclick=async()=>{
  if(busy||!PR.ready)return;const b=$('#bNew');
  if(!newArm){newArm=setTimeout(()=>{newArm=0;b.textContent='New project'},4000);b.textContent='Click again to confirm';return}
  clearTimeout(newArm);newArm=0;b.textContent='New project';
  clearTimeout(PR.t);const was=PR.ready;PR.ready=false;
  try{
    while(PR.saving)await sleep(100);
    const nr=await gs('newProject',TOKEN,CID);if(nr&&nr.ver!==undefined)SYNC.ver=nr.ver;
  }catch(e){
    PR.ready=was;
    if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err');return}
    say('Could not start a new project: '+(e.message||e),'err');return;
  }
  clips.forEach(c=>{if(c.type==='vid')try{c.el.pause()}catch(e){}});
  musics.forEach(m=>{try{m.el.pause()}catch(e){}});musics=[];MSEL=0;
  logo=null;$('#logoName').textContent='No logo';$('#bLogoX').hidden=true;
  clips=[];texts=[];sel=null;hist=[];redo=[];UP.q.length=0;UP.failed.length=0;UP.dn=0;UP.tot=[...UP.act].reduce((a,j)=>a+j.file.size,0);
  $('#fname').value=defName();$('#out').hidden=true;outBlob=null;
  PR.pms=[];PR.hold='';PR.err='';PR.loaded=true;PR.ready=true;
  renderAll();clearTimeout(PR.t);PR.dirty=false;updSave();
  say('New project started. The previous one is archived in your Drive folder.','ok');
};

const AR={next:0,total:0,busy:false,armDel:'',loading:false};
function archRow(it){
  const info=(it.clips==null?'saved project':it.clips+' clip'+(it.clips==1?'':'s')+(it.texts?' &middot; '+it.texts+' text'+(it.texts==1?'':'s'):''))+(it.name&&!/^(my-video|Osia-Atelier_)/.test(it.name)?' &middot; '+esc(it.name):'');
  return `<div class="item" style="cursor:default" data-id="${esc(it.id)}"><span class="nm">${esc(it.when)} &middot; ${info}</span><button class="go" data-act="rest" title="Open this project">Restore</button><button data-act="del" title="Delete this archived project">${IC('x')}</button></div>`;
}
function archInfo(){$('#archInfo').textContent=AR.total?`${AR.total} archived project${AR.total>1?'s':''}, newest first.`:'No archived projects yet.'}
async function archLoad(more){
  if(AR.loading)return;AR.loading=true;
  const box=$('#archList');
  if(!more){AR.next=0;box.innerHTML='<div class="hint" style="margin:0">Loading...</div>'}
  try{
    const r=await gs('listArchives',TOKEN,AR.next);
    AR.total=r.total;AR.next=r.next;
    if(!more)box.innerHTML='';
    box.insertAdjacentHTML('beforeend',r.items.map(archRow).join(''));
    $('#archMore').hidden=r.next<0;archInfo();
  }catch(e){
    if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err')}
    else if(!more)box.innerHTML='<div class="hint" style="margin:0">Could not load the list. Close and open it again.</div>';
  }
  AR.loading=false;
}
async function archRestore(id){
  if(busy||!PR.ready||AR.busy)return;
  if(UP.q.length||UP.act.size){say('Wait for the uploads to finish, then try again.','err');return}
  AR.busy=true;
  const user=$('#who').textContent;
  try{
    clearTimeout(PR.t);
    while(PR.saving)await sleep(100);
    if(PR.dirty&&!PR.hold){await flushProject();while(PR.saving)await sleep(100)}
    if(PR.dirty&&!PR.hold){say('Could not save your current project yet. Try again in a moment.','err');AR.busy=false;return}
    PR.ready=false;
    await gs('restoreArchive',TOKEN,id,CID);
  }catch(e){
    AR.busy=false;PR.ready=true;
    if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err');return}
    say('Could not restore that project: '+(e.message||e),'err');return;
  }
  clips.forEach(c=>{if(c.type==='vid')try{c.el.pause()}catch(e){}});
  musics.forEach(m=>{try{m.el.pause()}catch(e){}});musics=[];MSEL=0;
  outBlob=null;$('#out').hidden=true;
  PR.loaded=false;PR.pre=null;PR.hold=false;PR.err='';PR.pms=[];
  $('#archBox').hidden=true;$('#bRest').textContent='Restore project';
  AR.busy=false;
  await enter(user,'studio');
}
async function archDelete(btn,id){
  if(AR.armDel!==id){
    AR.armDel=id;btn.textContent='Delete?';btn.style.color='var(--rec)';
    setTimeout(()=>{if(AR.armDel===id&&btn.isConnected){AR.armDel='';btn.innerHTML=IC('x');btn.style.color=''}},4000);
    return;
  }
  AR.armDel='';
  try{
    await gs('deleteArchive',TOKEN,id);
    const row=btn.closest('.item');if(row)row.remove();
    AR.total=Math.max(0,AR.total-1);archInfo();
    say('Archived project deleted (moved to your Drive trash).','ok');
  }catch(e){
    if(authErr(e)){saveTok('');showGate('login','Session expired. Please log in again.','err')}
    else say('Could not delete it: '+(e.message||e),'err');
  }
}
$('#bRest').onclick=()=>{
  const box=$('#archBox'),open=box.hidden;
  box.hidden=!open;$('#bRest').textContent=open?'Close list':'Restore project';
  if(open)archLoad(false);
};
$('#archMore').onclick=()=>archLoad(true);
$('#archList').onclick=e=>{
  const b=e.target.closest('button[data-act]');if(!b)return;
  const id=b.closest('.item').dataset.id;
  if(b.dataset.act==='rest')archRestore(id);else archDelete(b,id);
};

$('#tabs').onclick=e=>{
  const b=e.target.closest('button[data-t]');if(!b)return;
  document.querySelector('.side').dataset.t=b.dataset.t;
  $('#tabs').querySelectorAll('button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));
};
function renderTracks(){
  const T=total(),rl=$('#rl'),tk=$('#trk');
  if(!T){rl.innerHTML='';tk.innerHTML='';return}
  const mx=Math.max(8,Math.floor((tk.clientWidth||880)/100)),st=[1,2,5,10,15,30,60,120,300].find(v=>T/v<=mx)||600;
  let r='';for(let t=0;t<=T+1e-6;t+=st)r+=`<span style="left:${t/T*100}%">${fmt(t)}</span>`;
  rl.innerHTML=r;
  const bar=(s,e,cls,txt,at='')=>`<div class="tk${cls}"${at} style="left:${s/T*100}%;width:${Math.max(1.5,(e-s)/T*100)}%">${txt}</div>`;
  let h='';
  const tl1=texts.filter(L=>!L.fx),tl2=texts.filter(L=>L.fx);
  let gd='',gl='';
  if(tl2.length&&clips.length){
    const w=tk.clientWidth||320,stp=Math.max(1,Math.ceil(22/(w/clips.length)));let acc=0;
    clips.forEach((c,i)=>{acc+=c.dur;const x=(acc/T*100).toFixed(2);gd+=`<i style="left:${x}%"></i>`;gl+=`<i style="left:${x}%"></i>`;if((i+1)%stp===0||i===clips.length-1)gl+=`<span style="left:${x}%">${i+1}</span>`});
    h+=`<div class="tkl gl" title="Dashed lines mark where each clip ends. The number is the clip number.">${gl}</div>`;
  }
  if(tl1.length)h+='<div class="tkl">'+tl1.map(L=>{const s=Math.min(L.start||0,T);return bar(s,L.end>0?Math.min(L.end,T):T,'',esc(L.text||'Text'))}).join('')+'</div>';
  ['hearts','float','shimmer'].forEach(kd=>{const g=tl2.filter(L=>fxKind(L)===kd);if(g.length)h+='<div class="tkl fxr">'+(gd?'<div class="gd">'+gd+'</div>':'')+g.map(L=>{const s=Math.min(L.start||0,T);return bar(s,L.end>0?Math.min(L.end,T):T,' fx'+(kd==='float'?' fl':kd==='shimmer'?' sh':''),FX_KINDS[kd],` data-tid="${L.id}" title="Drag to move. Drag either end to stretch."`)}).join('')+'</div>'});
  if(musics.length){
    const lanes=[];
    musics.map(m=>({m,...mBox(m,T)})).sort((x,y)=>x.s-y.s).forEach(o=>{let L=lanes.find(l=>l.end<=o.s+.01);if(!L){L={end:0,items:[]};lanes.push(L)}L.items.push(o);L.end=o.e});
    lanes.forEach(L=>{h+='<div class="tkl mr">'+L.items.map(o=>bar(o.s,o.e,' mu'+(o.m.id===MSEL?' on':''),IC('note')+' '+esc(o.m.name||'Music'),` data-mid="${o.m.id}" title="Drag to move. Drag either end to trim or stretch. Stretch past the end of the song and it loops."`)).join('')+'</div>'});
  }
  tk.innerHTML=h;
  tk.querySelectorAll('.tk.mu').forEach(b=>{const m=musics.find(x=>x.id==b.dataset.mid);if(!m)return;const bx=mBox(m,T);b.parentNode.insertAdjacentHTML('beforeend',musicViz(m,T,tk.clientWidth||320,bx.s,bx.e))});
}
function musicViz(m,T,w,s,e){
  const P=m.a.peaks,d=mDur(m);
  if(!P||!(d>0)||!(e>s))return'';
  const N=clamp(Math.ceil((e-s)/T*w/2.6),8,1400),inn=(m.i||0)%d;
  let wv='',bt='',bs='',lp='';
  for(let k=0;k<N;k++){const t=s+(k+.5)/N*(e-s),pk=P[Math.min(P.length-1,Math.floor(mPos(m,t)/d*P.length))],h=1.5+pk*8;wv+=`M${(t/T*1000).toFixed(1)} ${(12-h).toFixed(1)}V${(12+h).toFixed(1)}`}
  for(let k=1;k<400;k++){const t=m.s-inn+k*d;if(t>=e)break;if(t>s+.02)lp+=`M${(t/T*1000).toFixed(1)} 0V24`}
  if(m.a.bpm>0){
    const b=60/m.a.bpm,off=m.a.off||0,dense=b/T*w<6;let cnt=0;
    for(let k=0;k<400&&cnt<3000;k++){
      const base=m.s-inn+k*d;if(base>=e)break;
      for(let j=0,x=off;x<d&&cnt<3000;j++,x=off+j*b){
        const t=base+x;if(t>=e)break;if(t<s)continue;cnt++;
        const down=j%4===0;if(dense&&!down)continue;
        const px=(t/T*1000).toFixed(1);if(down)bs+=`M${px} 10V24`;else bt+=`M${px} 17V24`;
      }
    }
  }
  return`<svg class="wv" data-mid="${m.id}" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true"><path class="wf" d="${wv}" stroke="rgba(6,36,26,.45)" stroke-width="1.6" vector-effect="non-scaling-stroke" fill="none"/><path class="bt" d="${bt}" stroke="rgba(255,255,255,.75)" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/><path class="bs" d="${bs}" stroke="#fff" stroke-width="1.6" vector-effect="non-scaling-stroke" fill="none"/><path class="lp" d="${lp}" stroke="#fff" stroke-width="1.2" stroke-dasharray="3 3" vector-effect="non-scaling-stroke" fill="none"/></svg>`;
}
function beatNear(t){
  const T=total()||1e9;
  for(const m of musics){
    if(!(m.a.bpm>0)||t<m.s-.001||t>=mEnd(m,T)+.001)continue;
    const b=60/m.a.bpm,pos=mPos(m,t),off=m.a.off||0,bp=off+Math.round((pos-off)/b)*b,bt=t+(bp-pos);
    if(Math.abs(bt-t)<.12)return bt;
  }
  return null;
}
function snapDur(c,dur){const base=clipStart(c.id),t=beatNear(base+dur);return t==null?dur:Math.max(.2,t-base)}
const _renderTl=renderTl;renderTl=function(){_renderTl();renderTracks()};


const _renderTl2=renderTl;renderTl=function(){_renderTl2();const T=total();PH=clamp(PH,0,T);pgLast=-1;setPg(T?((busy&&gT!=null?gT:PH)/T):0);MK=MK.filter(m=>m<=T);refreshMarks()};
const clipStart=id=>{let b=0;for(const c of clips){if(c.id===id)return b;b+=c.dur}return 0};
function locate(t){let b=0;for(let i=0;i<clips.length;i++){const d=clips[i].dur;if(t<b+d||i===clips.length-1)return{i,base:b,off:clamp(t-b,0,Math.max(0,d-.02))};b+=d}return{i:0,base:0,off:0}}
const fmtT=s=>fmt(s)+'.'+Math.floor(s%1*10);
function togglePause(){
  if(!busy||recording)return;
  PAUSED=!PAUSED;
  if(PAUSED)musicStop();
  $('#bPause').innerHTML=PAUSED?IC('play')+' Resume':IC('pause')+' Pause';
  say(PAUSED?`Paused at ${fmtT(gT||0)}`:'Previewing...');
}
async function goTo(t){
  const T=total();if(!T||recording)return;
  t=clamp(t,0,Math.max(0,T-.05));PH=t;
  if(busy){seekReq=t;if(PAUSED)togglePause();return}
  const p=locate(t),c=clips[p.i],my=++gtTok;
  if(c.id!==sel){sel=c.id;render()}
  pgLast=-1;setPg(t/T);$('#posT').textContent=`Position ${fmtT(t)} / ${fmt(T)}. Press Play to start from here.`;
  if(c.type==='vid')await seekTo(c.el,c.start+p.off*c.speed);
  if(my!==gtTok||busy)return;
  readS();drawFrame(c,c.type==='vid'?0:p.off/c.dur,null);
}
var TLN=-1,TLZ=null,TLHOLD=0,TLSEL=null,TLDRAGGING=false;
function tlZoomNow(){
  const sc=$('#tlscroll');if(!sc)return 1;
  const n=clips.length,cw=Math.max(200,sc.clientWidth-8),auto=Math.min(40,Math.max(1,60*n/cw));
  if(n!==TLN){TLN=n;TLZ=null}
  return TLZ==null?auto:clamp(TLZ,1,40);
}
function tlApply(){
  const sc=$('#tlscroll'),inn=$('#tlin');if(!sc||!inn)return;
  const cw=Math.max(200,sc.clientWidth-8),z=tlZoomNow();
  inn.style.width=z<=1.001?'100%':Math.round(cw*z)+'px';
  const lb=$('#tlZ');if(lb)lb.textContent=z<=1.001?'Whole timeline in view':'Zoom x'+z.toFixed(1)+'. Scroll left or right.';
}
function tlZoom(f,ax){
  const sc=$('#tlscroll'),inn=$('#tlin');if(!sc||!inn||!clips.length)return;
  const old=inn.clientWidth,x=ax==null?sc.clientWidth/2:ax,frac=(sc.scrollLeft+x)/Math.max(1,old);
  TLZ=clamp(+(tlZoomNow()*f).toFixed(3),1,40);
  tlApply();renderTracks();
  sc.scrollLeft=frac*inn.clientWidth-x;
}
function tlFit(){const sc=$('#tlscroll');TLZ=1;tlApply();renderTracks();if(sc)sc.scrollLeft=0}
function tlFollow(f){
  const sc=$('#tlscroll'),inn=$('#tlin');if(!sc||!inn||TLDRAGGING||Date.now()<TLHOLD)return;
  const W=inn.clientWidth,cw=sc.clientWidth;if(W<=cw+2)return;
  const x=f*W+4,l=sc.scrollLeft;
  if(x<l+20||x>l+cw-48)sc.scrollLeft=Math.max(0,x-cw*.3);
}
{
  const sc=$('#tlscroll');
  if(sc){
    $('#bTlZo').onclick=()=>tlZoom(1/1.5);
    $('#bTlZi').onclick=()=>tlZoom(1.5);
    $('#bTlFit').onclick=tlFit;
    ['wheel','touchstart'].forEach(ev=>sc.addEventListener(ev,()=>{TLHOLD=Date.now()+2500},{passive:true}));
    sc.addEventListener('pointerdown',()=>{TLDRAGGING=true},true);
    document.addEventListener('pointerup',()=>{TLDRAGGING=false});
    document.addEventListener('pointercancel',()=>{TLDRAGGING=false});
    sc.addEventListener('wheel',e=>{
      if(!clips.length)return;
      if(e.ctrlKey){e.preventDefault();tlZoom(e.deltaY<0?1.25:.8,e.clientX-sc.getBoundingClientRect().left);return}
      const inn=$('#tlin');
      if(inn.clientWidth>sc.clientWidth+2&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();sc.scrollLeft+=e.deltaY}
    },{passive:false});
    if(window.ResizeObserver){let lw=0,rt=0;new ResizeObserver(()=>{const w=sc.clientWidth;if(w===lw)return;lw=w;clearTimeout(rt);rt=setTimeout(()=>{tlApply();renderTracks()},80)}).observe(sc)}
  }
}
function skip(d){const T=total();if(!T||recording)return;const cur=seekReq!==null?seekReq:(busy&&gT!=null?gT:PH);goTo(clamp(cur+d,0,T-.05))}
{
  const tl=$('#tl');let drag=false;
  const at=e=>{const r=tl.getBoundingClientRect();return clamp((e.clientX-r.left)/Math.max(1,r.width),0,1)*total()};
  tl.addEventListener('pointerdown',e=>{if(recording||!clips.length)return;e.stopPropagation();if(EDITBAR&&!busy&&barDown(e))return;drag=true;try{tl.setPointerCapture(e.pointerId)}catch(x){}if(!busy)goTo(at(e))});
  tl.addEventListener('pointermove',e=>{if(DG){barMove(e);return}if(drag&&!busy)goTo(at(e))});
  tl.addEventListener('pointerup',e=>{if(DG){barUp();return}if(!drag)return;drag=false;if(busy)goTo(at(e))});
  tl.addEventListener('pointercancel',()=>{drag=false;if(DG)barUp()});
  tl.addEventListener('click',e=>e.stopPropagation()); 
}

function chkLoop(){if(recording)return;if(JOIN){if(gT>=JOIN.to)abort=true;return}if(LOOP&&LO!=null&&gT>=LO&&seekReq===null)seekReq=LI||0}
const curPos=()=>seekReq!==null?seekReq:(busy&&gT!=null?gT:PH);
function refreshMarks(){
  const tl=$('#tl'),T=total();if(!tl)return;
  tl.querySelectorAll('.lp,.mk').forEach(n=>n.remove());if(!T)return;
  let h='';
  if(LI!=null||LO!=null){const a=LI||0,b=LO!=null?LO:a;h+=`<b class="lp" style="left:${a/T*100}%;width:${Math.max(.6,(b-a)/T*100)}%"></b>`}
  h+=MK.map(m=>`<u class="mk" style="left:${m/T*100}%"></u>`).join('');
  tl.insertAdjacentHTML('beforeend',h);
}
function updLoopBtn(){const b=$('#bLoop');b.classList.toggle('pri',LOOP);b.innerHTML=IC('loop')+(LOOP?' Loop: on':' Loop: off')}
function addMark(){if(recording||!clips.length)return;const t=curPos(),i=MK.findIndex(m=>Math.abs(m-t)<.4);if(i>=0)MK.splice(i,1);else{MK.push(t);MK.sort((a,b)=>a-b)}refreshMarks();say(i>=0?'Marker removed.':`Marker added at ${fmtT(t)}. Use [ and ] to jump between markers and clips.`)}
function points(){let b=0;const p=[0];clips.forEach(c=>{p.push(b);b+=c.dur});MK.forEach(m=>p.push(m));return[...new Set(p.map(x=>+x.toFixed(2)))].sort((a,b)=>a-b)}
function gotoPt(d){if(recording||!clips.length)return;const t=curPos(),p=points(),q=d<0?p.filter(x=>x<t-.5).pop():p.find(x=>x>t+.05);if(q===undefined){if(d<0)goTo(0);else say('No more clips or markers ahead.')}else goTo(q)}
function setIn(){if(recording||!clips.length)return;LI=curPos();if(LO!=null&&LO<=LI)LO=null;if(LO==null){LOOP=false;updLoopBtn()}refreshMarks();say(`Loop start set at ${fmtT(LI)}. Now set the end (Out).`)}
function setOut(){if(recording||!clips.length)return;const t=curPos();if(LI!=null&&t<=LI+.2)return say('Loop end must be after the loop start.','err');LO=t;refreshMarks();say(`Loop end set at ${fmtT(t)}. Press Loop to repeat this part.`)}
function togLoop(){if(recording)return;if(LO==null)return say('Set a loop start (In) and end (Out) first.','err');LOOP=!LOOP;updLoopBtn();say(LOOP?'Loop on. Play repeats the marked part.':'Loop off.')}
function clrLoop(){LI=LO=null;LOOP=false;updLoopBtn();refreshMarks();say('Loop cleared.')}
function prevJoin(){
  if(busy)return;if(clips.length<2)return say('You need at least 2 clips to preview a join.','err');
  let b=0,best=null;const cur=PH,T=total();
  clips.forEach((c,i)=>{if(i>0&&(best===null||Math.abs(b-cur)<Math.abs(best-cur)))best=b;b+=c.dur});
  JOIN={b:best,to:Math.min(T,best+2)};PH=Math.max(0,best-2);run(false);
}
const cvol=c=>S.vvol/100*(c.vol==null?100:c.vol)/100*lvlGain(c);
$('#insp').addEventListener('input',e=>{if(e.target.dataset.p==='cvol'){const b=e.target.closest('label').querySelector('b');if(b)b.textContent=e.target.value+'%'}});
const FS=new Map();
async function filmstrip(c){
  if(c.el&&c.el._pend)return; 
  const key=c.id+'|'+c.start+'|'+c.end,put=u=>{const b=$('#fsBox');if(b&&sel===c.id)b.innerHTML=u.map(x=>x?`<i style="background-image:url(${x})"></i>`:'<i></i>').join('')};
  if(FS.has(key))return put(FS.get(key));
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.preload='auto';if(c.el.crossOrigin)v.crossOrigin=c.el.crossOrigin;
  v.src=c.el.currentSrc||c.el.src;
  try{
    await new Promise(r=>{v.onloadedmetadata=r;v.onerror=r;setTimeout(r,4000)});
    if(!v.videoWidth)return;
    const H=54,W=clamp(Math.round(H*v.videoWidth/v.videoHeight),30,96),k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d'),urls=[],n=10;
    for(let i=0;i<n;i++){
      if(busy||sel!==c.id)return;
      await seekTo(v,c.start+(c.end-c.start)*(i+.5)/n);
      try{g.drawImage(v,0,0,W,H);urls.push(k.toDataURL('image/jpeg',.6))}catch(e){urls.push('')}
    }
    if(FS.size>40)FS.clear();FS.set(key,urls);put(urls);
  }catch(e){}finally{v.removeAttribute('src');try{v.load()}catch(e){}}
}
function cutRange(){
  if(busy)return;
  if(LI==null||LO==null)return say('Set In and Out first, then press Cut.','err');
  const a=LI,z=LO,d=z-a;if(a>=total())return say('The In and Out marks are outside the video.','err');
  pushHist();let b=0;const out=[];
  for(const c of clips){
    const s=b;b+=c.dur;
    if(z<=s||a>=b){out.push(c);continue}
    const ca=Math.max(a,s)-s,cz=Math.min(z,b)-s;
    if(c.type==='vid'){
      const sp=c.speed;
      if(ca<=.05&&cz>=c.dur-.05)continue;
      if(ca<=.05){c.start+=cz*sp;c.fi=0;c.sp=null;c.dur=(c.end-c.start)/sp;if(c.dur>=.15)out.push(c)}
      else if(cz>=c.dur-.05){c.end=c.start+ca*sp;c.fo=0;c.sp=null;c.dur=(c.end-c.start)/sp;if(c.dur>=.15)out.push(c)}
      else{const e={...c,id:++uid,enh:{...c.enh},start:c.start+cz*sp,sp:null,fi:0};c.end=c.start+ca*sp;c.fo=0;c.sp=null;c.dur=(c.end-c.start)/sp;e.dur=(e.end-e.start)/sp;out.push(c,e)}
    }else{const nd=c.dur-(cz-ca);if(nd>=.3){c.dur=nd;out.push(c)}}
  }
  clips=out;LI=LO=null;LOOP=false;updLoopBtn();
  MK=MK.filter(m=>m<a||m>=z).map(m=>m>=z?m-d:m);
  texts.forEach(t=>{const s=t.start||0;if(t.end>0)t.end=t.end>=z?t.end-d:Math.min(t.end,a);if(s>=z)t.start=s-d;else if(s>a)t.start=a});
  PH=clamp(a,0,total());sel=clips.length?clips[locate(PH).i].id:null;
  render();renderTexts();redraw();
  if(clips.length)goTo(PH);
  say(`Cut out ${fmtT(d)}. The rest joined together. Use Undo if you want it back.`,'ok');
}

function splitAtPH(){
  if(busy||!clips.length)return;
  const p=locate(PH),c=clips[p.i];
  if(c.type!=='vid'&&c.type!=='img')return say('Split works on videos and photos.','err');
  if(p.off<=.2||p.off>=c.dur-.2)return say('Move the playhead inside a clip first (not at its very start or end), then split.','err');
  pushHist();
  const d={...c,id:++uid,enh:{...c.enh},sp:null,fi:0};
  if(c.type==='vid'){const t=c.start+p.off*c.speed;d.start=t;c.end=t;c.dur=(c.end-c.start)/c.speed;d.dur=(d.end-d.start)/d.speed}
  else{d.dur=c.dur-p.off;c.dur=p.off}
  c.fo=0;c.sp=null;clips.splice(p.i+1,0,d);sel=d.id;
  render();redraw();say(`Split at ${fmtT(PH)}. The right part is selected, press Delete clip to remove it.`,'ok');
}
function barDown(e){
  const sg=e.target.closest('.seg');if(!sg)return false;
  const id=+sg.dataset.id,c=clips.find(x=>x.id===id);if(!c)return false;
  const r=sg.getBoundingClientRect(),ed=Math.min(14,r.width/3),tl=$('#tl');
  const mode=e.clientX-r.left<ed?'l':(r.right-e.clientX<ed?'r':'move');
  try{tl.setPointerCapture(e.pointerId)}catch(er){}
  if(sel!==id){sel=id;render()}
  DG={id,mode,x0:e.clientX,pps:tl.getBoundingClientRect().width/Math.max(.1,total()),o:{start:c.start,end:c.end,dur:c.dur},moved:false};
  return true;
}
function barMove(e){
  const d=DG,c=clips.find(x=>x.id===d.id);if(!c)return;
  const dx=e.clientX-d.x0;if(!d.moved){if(Math.abs(dx)<5)return;pushHist();d.moved=true}
  if(d.mode==='move'){
    const r=$('#tl').getBoundingClientRect(),T=total(),t=clamp((e.clientX-r.left)/Math.max(1,r.width),0,1)*T,j=locate(Math.min(t,T-.01)).i,i=clips.indexOf(c);
    if(j!==i){clips.splice(i,1);clips.splice(j,0,c);renderTl()}
    return;
  }
  const ds=dx/d.pps;
  if(c.type==='vid'){
    if(d.mode==='r')c.end=clamp(c.start+snapDur(c,(d.o.end-c.start)/c.speed+ds)*c.speed,c.start+.2,c.srcDur);else c.start=clamp(d.o.start+ds*c.speed,0,c.end-.2);
    c.sp=null;c.dur=(c.end-c.start)/c.speed;
  }else c.dur=clamp(d.mode==='r'?snapDur(c,d.o.dur+ds):d.o.dur-ds,.5,60);
  renderTl();
}
function barUp(){
  const d=DG;DG=null;if(!d)return;
  const c=clips.find(x=>x.id===d.id);if(!c)return;
  if(d.moved)render();
  PH=clipStart(c.id);goTo(PH);
}
function togBar(){
  EDITBAR=!EDITBAR;const b=$('#bTlMode');$('#tl').classList.toggle('edit',EDITBAR);b.classList.toggle('pri',EDITBAR);
  b.innerHTML=IC('hbar')+(EDITBAR?' Edit on bar: on':' Edit on bar: off');
  say(EDITBAR?'Edit on bar is on: drag a clip to move it, drag its left or right edge to trim it. Press the button again to go back to seeking.':'Back to seek mode: click or drag the bar to choose where to play.');
}
$('#bSplit').onclick=splitAtPH;$('#bDel').onclick=()=>{if(!busy)removeSel()};$('#bTlMode').onclick=togBar;

const ICN={w:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>',b:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><path d="M7 7h.01"/></svg>'};
function askBox(o){
  return new Promise(res=>{
    const m=document.createElement('div');m.className='lgm';
    m.innerHTML=`<div class="lgb" role="dialog" aria-modal="true"><div class="lgi">${o.icon||ICN.b}</div><div class="lgt">${esc(o.title)}</div><div class="lgd">${o.html||''}</div>${o.input?`<input type="text" class="bxi" maxlength="40" placeholder="${esc(o.input)}" aria-label="${esc(o.input)}">`:''}<div class="lgr"><button class="bxn">${esc(o.no||'Cancel')}</button><button class="bxy pri">${esc(o.yes||'OK')}</button></div></div>`;
    document.body.appendChild(m);
    const yes=m.querySelector('.bxy'),no=m.querySelector('.bxn'),inp=m.querySelector('.bxi'),prev=document.activeElement;
    const done=v=>{document.removeEventListener('keydown',kd,true);m.remove();try{prev&&prev.focus&&prev.focus()}catch(e){}res(v)};
    const ok=()=>{if(inp){const v=inp.value.trim();if(!v){inp.focus();return}done(v)}else done(true)};
    const kd=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(inp?null:false)}
      else if(e.key==='Enter'&&inp&&e.target===inp){e.preventDefault();e.stopPropagation();ok()}
      else if(e.key==='Tab'){e.preventDefault();e.stopPropagation();const f=[...(inp?[inp]:[]),no,yes],i=f.indexOf(document.activeElement);f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}
      else if(e.target!==inp&&e.key!=='Enter'&&e.key!==' ')e.stopPropagation();
    };
    yes.onclick=ok;no.onclick=()=>done(inp?null:false);m.onclick=e=>{if(e.target===m)done(inp?null:false)};
    document.addEventListener('keydown',kd,true);
    (inp||no).focus();
  });
}
function preCheck(){
  readS();const w=[],T=total(),vids=clips.filter(c=>c.type==='vid');
  if(!clips.length)return w;
  if(vids.length&&!musics.length&&!PR.pms.length&&(S.vvol===0||vids.every(c=>c.mute||c.vol===0)))w.push('There will be no sound: every video is muted and there is no music.');
  {const late=musics.filter(m=>m.s>=T-.05).length;if(late)w.push(`${late} song${late>1?'s start':' starts'} after the video ends and will not play.`)}
  const sh=clips.filter(c=>c.dur<.5).length;if(sh)w.push(`${sh} clip${sh>1?'s are':' is'} shorter than half a second and will flash by.`);
  if($('#quality').value==='1080p'){const lo=clips.filter(c=>c.type==='vid'||c.type==='img').filter(c=>{const d=dimOf(c.el);return Math.max(d[0]||0,d[1]||0)<1280}).length;if(lo)w.push(`${lo} clip${lo>1?'s are':' is'} lower resolution than the HD 1080p export and may look soft.`)}
  const tx=texts.filter(t=>!t.fx&&(t.start||0)>=T-.05).length;if(tx)w.push(`${tx} text${tx>1?'s start':' starts'} after the video ends and will not appear.`);
  const fxl=texts.filter(t=>t.fx&&(t.start||0)>=T-.05).length;if(fxl)w.push(`${fxl} effect${fxl>1?'s start':' starts'} after the video ends and will not appear.`);
  if(upCount()>0)w.push('Some files are still uploading to Drive. The export works, but your project autosave is not complete yet.');
  if(T>120)w.push(`The export records in real time and will take about ${fmt(T)}. Keep this tab open and the screen awake.`);
  return w;
}
$('#bFit').onclick=async()=>{
  if(busy)return;
  if(!clips.length)return say('Add some clips first.','err');
  const tgt=clamp(+$('#flSec').value||0,5,600);
  if(total()<=tgt+.3)return say(`The video is already ${fmt(total())}, which fits within ${tgt} s.`,'ok');
  pushHist();busy=true;setBusyUi(true);let fail='';
  try{
    const f=tgt/total();
    for(let i=0;i<clips.length;i++){
      const c=clips[i],want=Math.max(c.type==='vid'?2:1.5,Math.round(c.dur*f*10)/10);
      if(want>=c.dur)continue;
      if(c.type==='vid'){say(`Fitting to ${tgt} s: finding the best moment ${i+1} of ${clips.length}...`);const[s,e]=await bestWindow(c,want*c.speed);c.start=s;c.end=e;c.dur=(e-s)/c.speed}
      else c.dur=want;
    }
  }catch(err){fail=err.message||String(err)}
  MK=[];LI=LO=null;LOOP=false;updLoopBtn();
  busy=false;setBusyUi(false);render();await showFrame();queueSave();
  if(fail)say('Fit to length stopped: '+fail,'err');
  else say(`Done. The video is now ${fmt(total())}${total()>tgt+1?` (some clips are already at their shortest, so it stays a little over ${tgt} s)`:''}.`,'ok');
};
let BR=[];
const BRAND_KEYS=['ratio','fit','barc','preset','br','co','sa','bl','vig','cine','trans','motion','wmPos','wmSz','wmOp','wmBeat','wmSrc','wmAmt','wmAnim','wmFx','wmFxCol','wmShadow','vvol','mvol','mfadein','mfade','mduck','pulse','sreframe','grade','gstr','glow','grain','leak'];
function renderBrands(){$('#brSel').innerHTML='<option value="">Brand preset...</option><option value="osia">Osia Signature (built in)</option>'+BR.map((b,i)=>`<option value="${i}">${esc(b.n)}</option>`).join('')}
async function loadBrandList(){try{const s=await gs('loadBrands',TOKEN);BR=s?JSON.parse(s):[];if(!Array.isArray(BR))BR=[]}catch(e){BR=[]}renderBrands()}
async function saveBrandList(){const j=JSON.stringify(BR);if(j.length>7800)throw new Error('Too many presets. Delete one first.');await gs('saveBrands',TOKEN,j)}
$('#brSave').onclick=async()=>{
  const n=await askBox({title:'Save brand preset',icon:ICN.b,html:'Name this look, for example a client or shop name. It saves your current filter, format, transition, sound levels and logo.',input:'Preset name',yes:'Save',no:'Cancel'});
  if(!n)return;
  readS();const all=collectSettings(),s={};BRAND_KEYS.forEach(k=>{s[k]=all[k]});
  let lg=null;
  if(logo){const d=logo.el&&logo.el._dv&&logo.el._dv.st==='done'?logo.el._dv:null;if(!d)return say('Wait for the logo to finish uploading to Drive, then save the preset again.','err');lg={f:d.id,name:logo.name,mime:d.mime,sz:d.sz||0}}
  const i=BR.findIndex(b=>b.n.toLowerCase()===n.toLowerCase()),b={n,s,logo:lg};
  if(i>=0)BR[i]=b;else BR.push(b);
  try{await saveBrandList();renderBrands();$('#brSel').value=String(i>=0?i:BR.length-1);say(`Brand preset "${n}" saved.`,'ok')}catch(e){if(i<0)BR.pop();say('Could not save the preset: '+(e.message||e),'err')}
};
$('#brApply').onclick=async()=>{
  const b=$('#brSel').value==='osia'?OSIA_PRESET:BR[+$('#brSel').value];if(!b||busy)return say('Choose a brand preset first.','err');
  pushHist();applySettings(b.s);
  if(b.logo){
    try{const G=await fetchDrive(b.logo.f,'img',b.logo.mime,b.logo.name);logo={el:G.el,name:b.logo.name};$('#logoName').textContent=b.logo.name;$('#bLogoX').hidden=false}
    catch(e){say(`"${b.n}" applied, but its logo could not be loaded from Drive.`,'err');queueSave();return}
  }
  redraw();queueSave();say(`Brand preset "${b.n}" applied.`,'ok');
};
$('#brDel').onclick=async()=>{
  if($('#brSel').value==='osia')return say('Osia Signature is built in, so it cannot be deleted.','ok');
  const i=+$('#brSel').value,b=BR[i];if(!b)return say('Choose a brand preset first.','err');
  if(!await askBox({title:'Delete this preset?',icon:ICN.w,html:`"${esc(b.n)}" will be removed. Your projects are not affected.`,yes:'Delete',no:'Keep it'}))return;
  BR.splice(i,1);try{await saveBrandList()}catch(e){}renderBrands();say('Preset deleted.','ok');
};
$('#bMark').onclick=addMark;$('#bPrevPt').onclick=()=>gotoPt(-1);$('#bNextPt').onclick=()=>gotoPt(1);
$('#bIn').onclick=setIn;$('#bOut').onclick=setOut;$('#bLoop').onclick=togLoop;$('#bClrLp').onclick=clrLoop;$('#bCut').onclick=cutRange;$('#bJoin').onclick=prevJoin;
$('#bPause').onclick=togglePause;
$('#bBack').onclick=()=>skip(-5);
$('#bFwd').onclick=()=>skip(5);
$('#bStart').onclick=()=>goTo(0);
['input','change'].forEach(ev=>$('#tlist').addEventListener(ev,renderTracks));


$('#fname').addEventListener('input',()=>queueProject());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&PR.dirty)flushProject()});
window.addEventListener('pagehide',()=>{if(PR.dirty)flushProject()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&recording)EXHID=true});
window.addEventListener('beforeunload',e=>{if(recording||(PR.ready&&(PR.dirty||PR.saving||upCount()>0))){e.preventDefault();e.returnValue=''}});


$('#fLogo').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const L=await loadImg(f,600);if(!L)return say('Could not read that logo. Try another image.','err');
  const el=L.el;
  el._dv=queueUpload(f,'media','logo');
  logo={el,name:f.name};$('#logoName').textContent=f.name;$('#bLogoX').hidden=false;redraw();queueProject();
};
$('#bLogoX').onclick=()=>{logo=null;$('#logoName').textContent='No logo';$('#bLogoX').hidden=true;redraw();queueProject()};
$('#bMatch').onclick=()=>{
  if(busy)return;
  if(!musics.length)return say(PR.pms.length?'Your music is still loading from Drive. Try again in a moment.':'Add music first.','err');
  if(musics.some(m=>!mDur(m)))return say('Music is still loading. Try again in a moment.','err');
  const imgs=clips.filter(c=>c.type!=='vid');
  if(!imgs.length)return say('Add at least one image or title card to stretch to the music.','err');
  const end=Math.max(...musics.map(m=>m.e>0?m.e:m.s+Math.max(.1,mDur(m)-(m.i||0)))),vid=clips.filter(c=>c.type==='vid').reduce((a,c)=>a+c.dur,0);
  const each=Math.max(1,Math.min(60,Math.round((end-vid)/imgs.length*10)/10));
  pushHist();imgs.forEach(c=>c.dur=each);render();say(`Each image now lasts ${each} s to fit the music.`,'ok');
};


/* ===== Beat-synced cuts (switch): moves every cut to the nearest beat, remembers the original lengths, and restores them when switched off ===== */
function bsGrid(){
  const pm=musics.filter(x=>x.a&&x.a.bpm>0).sort((x,y)=>x.s-y.s)[0];if(!pm)return null;
  let beat=60/pm.a.bpm;if(beat<.4)beat*=2;
  const r=S.bsRate||'auto',mult=r==='auto'?(beat>=1.5?1:beat>=.75?2:4):(+r||1),u=beat*mult;
  const ph=(((pm.s-(pm.i||0)+(pm.a.off||0))%u)+u)%u;
  return{u,ph,mult,bpm:pm.a.bpm};
}
function bsRestore(){
  clips.forEach(c=>{
    if(!c.bo)return;
    if(c.bs){
      const same=Math.abs(c.dur-c.bs.dur)<1e-4&&(c.bs.end==null||Math.abs((c.end||0)-c.bs.end)<1e-4);
      if(same){c.dur=c.bo.dur;if(c.bo.end!=null){c.end=c.bo.end;c.sp=null}}
    }
    delete c.bo;delete c.bs;
  });
}
function bsApply(){
  const sig=()=>clips.map(c=>c.dur+':'+c.end).join('|'),before=sig();
  bsRestore();
  const g=S.bsync?bsGrid():null;
  if(g){
    const minD=Math.max(.3,g.u*.5);let t=0;
    clips.forEach(c=>{
      const d0=c.dur,e0=c.end;let nd=d0;
      let k=Math.round((t+d0-g.ph)/g.u),ge=g.ph+k*g.u;
      while(ge-t<minD)ge+=g.u;
      nd=ge-t;
      if(c.type==='vid'){
        const avail=(c.srcDur-c.start)/c.speed;
        if(nd>avail+1e-6){const k2=Math.floor((t+avail-g.ph)/g.u+1e-9);nd=g.ph+k2*g.u-t;if(nd<minD)nd=d0}
        if(Math.abs(nd-d0)>1e-6){c.end=Math.min(c.srcDur,c.start+nd*c.speed);c.dur=(c.end-c.start)/c.speed;c.sp=null}
      }else if(nd<=60&&Math.abs(nd-d0)>1e-6)c.dur=Math.round(nd*1000)/1000;
      if(Math.abs(c.dur-d0)>1e-6){c.bo={dur:d0,end:e0};c.bs={dur:c.dur,end:c.end}}
      t+=c.dur;
    });
  }
  return sig()!==before;
}
function cutHit(c,t){
  if(!S.bsync||t==null||c===clips[0]||S.bsFx==='off'||!anyBpm())return 0;
  const L=.34;if(t>=L)return 0;const p=1-t/L;return p*p*p;
}
['bsync','bsRate'].forEach(i=>$('#'+i).addEventListener('change',()=>{
  if(busy)return;render();redraw();
  if(S.bsync&&!anyBpm())say('Beat-synced cuts is on. Add music and wait for the beat analysis, then the cuts will land on the beat.','ok');
  else if(S.bsync){const g=bsGrid();if(g)say(`Cuts now land on the beat (about ${Math.round(g.bpm)} BPM, every ${g.mult} beat${g.mult>1?'s':''}). Switch it off to get your original lengths back.`,'ok')}
  else say('Beat-synced cuts is off. Every clip is back to its own length.','ok');
}));

function beatSyncCore(){
  const pm=musics.filter(x=>x.a.bpm>0).sort((x,y)=>x.s-y.s)[0],bpm=pm&&pm.a.bpm;if(!bpm)return null;
  const beat=60/bpm,mult=beat>=1.5?1:beat>=.75?2:4,u=beat*mult;
  clips.forEach(c=>{
    if(c.type==='vid'){
      const avail=(c.srcDur-c.start)/c.speed;let want=Math.max(u,Math.round(c.dur/u)*u);
      if(want>avail+1e-6)want=Math.floor(avail/u)*u;
      if(want<u)return;
      c.end=Math.min(c.srcDur,c.start+want*c.speed);c.dur=(c.end-c.start)/c.speed;
    }else c.dur=clamp(Math.round(Math.max(u,Math.round(c.dur/u)*u)*100)/100,1,60);
  });
  return{bpm:Math.round(bpm),mult};
}
$('#bBeat').onclick=()=>{
  if(busy)return;
  if(!anyBpm())return say('Add music and wait for the beat analysis first.','err');
  pushHist();const r=beatSyncCore();render();redraw();
  say(`Cuts now land on the beat (about ${r.bpm} BPM, every ${r.mult} beat${r.mult>1?'s':''}).`,'ok');
};
$('#bEnhAll').onclick=async()=>{
  if(busy)return;
  const media=clips.filter(c=>c.type==='vid'||c.type==='img');
  if(!media.length)return say('Add a video or image first.','err');
  pushHist();busy=true;setBusyUi(true);
  try{
    for(let i=0;i<media.length;i++){say(`Improving colours... ${i+1} of ${media.length}`);await autoEnhance(media[i])}
  }catch(err){}
  busy=false;setBusyUi(false);render();await showFrame();
  say('Colours improved on every clip. You can reset any clip from its edit panel.','ok');
};
$('#bAuto').onclick=async()=>{
  if(busy)return;
  if(!clips.length)return say('Add some clips first.','err');
  pushHist();busy=true;setBusyUi(true);
  const notes=[];let fail='';
  try{
    const media=clips.filter(c=>c.type==='vid'||c.type==='img');
    if(media.length){
      let por=0;
      media.forEach(c=>{const[w,h]=dimOf(c.el),ar=(c.rot%180)?h/w:w/h;if(ar<1)por++});
      const ratio=por>media.length/2?'9:16':'16:9',mixed=por>0&&por<media.length;
      $('#ratio').value=ratio;$('#fit').value='auto';setSize();
      notes.push(ratio+(mixed?' with auto fit (no crop)':' format'));
    }
    for(let i=0;i<media.length;i++){say(`Auto-edit: improving colours ${i+1} of ${media.length}...`);await autoEnhance(media[i])}
    if(media.length)notes.push('colour fixed');
    const tgt=+$('#aeLen').value;
    if(tgt>0&&total()>tgt){
      const f=tgt/total();let cut=0;
      for(let i=0;i<clips.length;i++){
        const c=clips[i],want=Math.max(c.type==='vid'?2:1.5,Math.round(c.dur*f*10)/10);
        if(want>=c.dur)continue;
        if(c.type==='vid'){
          say(`Auto-edit: finding the best moment ${i+1} of ${clips.length}...`);
          const[s,e]=await bestWindow(c,want*c.speed);c.start=s;c.end=e;c.dur=(e-s)/c.speed;
        }else c.dur=want;
        cut++;
      }
      if(cut)notes.push('trimmed to best moments');
    }
    if($('#trans').value==='none')$('#trans').value='fade';
    $('#motion').value='auto';
    if(anyBpm()){const r=beatSyncCore();if(r)notes.push(`synced to ${r.bpm} BPM`);$('#pulse').checked=true;readS();notes.push('beat pulse')}
    if(musics.length&&clips.filter(c=>c.type==='vid').length>1){
      const r=await smartAudioCore((i,n)=>say(`Auto-edit: listening to clip ${i} of ${n}...`));
      if(r.keep||r.mute)notes.push(`sound kept on ${r.keep}, muted on ${r.mute}`);
    }
  }catch(err){fail=err.message||String(err)}
  busy=false;setBusyUi(false);render();await showFrame();queueSave();
  if(fail)say('Auto-edit stopped: '+fail,'err');
  else say(`Auto-edit done: ${notes.join(', ')||'nothing to change'}. Total ${fmt(total())}.`,'ok');
};


async function soundProfile(c){
  const el=c.el;if(el._lv)return el._lv;
  let lv={unk:true},buf=null;
  try{buf=await(await fetch(el.src)).arrayBuffer()}catch(e){}
  if(buf&&buf.byteLength<=80*1048576){
    try{
      audio();
      const ab=await AC.decodeAudioData(buf),d=ab.getChannelData(0),w=Math.max(2,Math.round(ab.sampleRate*.1)),n=Math.floor(d.length/w),env=new Float32Array(n);
      for(let i=0;i<n;i++){let s=0;const a=i*w;for(let j=a;j<a+w;j+=2)s+=d[j]*d[j];env[i]=Math.sqrt(s/(w/2))}
      lv={env};
    }catch(e){lv={none:true}}
  }
  el._lv=lv;return lv;
}
function keepSound(c,lv){
  if(lv.none)return null;
  if(lv.unk||!lv.env)return null;
  const a=Math.floor(c.start*10),b=Math.max(a+1,Math.ceil(c.end*10)),s=Array.from(lv.env.slice(a,b)).sort((x,y)=>x-y);
  if(!s.length)return false;
  const q=p=>s[Math.min(s.length-1,Math.floor(s.length*p))],p50=q(.5),p90=q(.9),act=s.filter(v=>v>.012).length/s.length;
  return act>=.3&&p90>=.025&&p90/(p50+1e-4)>=1.5;
}
async function smartAudioCore(prog){
  const vids=clips.filter(c=>c.type==='vid');let keep=0,mute=0,skip=0;
  for(let i=0;i<vids.length;i++){
    if(prog)prog(i+1,vids.length);
    const c=vids[i],k=keepSound(c,await soundProfile(c));
    if(k===null){skip++;continue}
    c.mute=!k;k?keep++:mute++;
  }
  return{keep,mute,skip};
}
$('#bSmartAud').onclick=async()=>{
  if(busy)return;
  if(!clips.some(c=>c.type==='vid'))return say('Add a video first.','err');
  pushHist();busy=true;setBusyUi(true);let r=null,fail='';
  try{r=await smartAudioCore((i,n)=>say(`Smart audio: listening to clip ${i} of ${n}...`))}catch(err){fail=err.message||String(err)}
  busy=false;setBusyUi(false);render();redraw();
  if(fail)say('Smart audio stopped: '+fail,'err');
  else say(`Smart audio: kept the sound on ${r.keep} clip${r.keep===1?'':'s'}, muted ${r.mute}${r.skip?', could not check '+r.skip:''}.${musics.length?' The music stays clear on the muted clips.':''}`,'ok');
};
$('#bMuteAll').onclick=()=>{
  if(busy)return;const v=clips.filter(c=>c.type==='vid');
  if(!v.length)return say('Add a video first.','err');
  pushHist();v.forEach(c=>c.mute=true);render();say('All videos muted. Only the music is heard.','ok');
};
$('#bUnmuteAll').onclick=()=>{
  if(busy)return;const v=clips.filter(c=>c.type==='vid');
  if(!v.length)return say('Add a video first.','err');
  pushHist();v.forEach(c=>c.mute=false);render();say('All videos unmuted.','ok');
};


['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault()));
document.addEventListener('touchmove',e=>{if(e.touches.length>1||(e.scale&&e.scale!==1))e.preventDefault()},{passive:false});
window.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey)e.preventDefault()},{passive:false});
window.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&['+','=','-','_','0'].includes(e.key))e.preventDefault()});


document.addEventListener('keydown',e=>{
  if($('#app').hidden||!document.body.classList.contains('v-studio')||document.querySelector('.rpm'))return; 
  const tag=(e.target.tagName||'').toLowerCase(),typing=tag==='input'||tag==='textarea'||tag==='select',mod=e.ctrlKey||e.metaKey,k=(e.key||'').toLowerCase();
  if(mod&&k==='z'&&!typing){e.preventDefault();e.shiftKey?redoIt():undo();return}
  if(mod&&k==='y'&&!typing){e.preventDefault();redoIt();return}
  if(typing||mod)return;
  if(e.code==='Space'&&tag!=='button'){e.preventDefault();if(!busy)run(false);else if(!recording)togglePause()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();skip((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?1:5))}
  if(e.key==='Home'){e.preventDefault();goTo(0)}
  if(k==='m')addMark();if(k==='i')setIn();if(k==='o')setOut();if(k==='l')togLoop();if(k==='[')gotoPt(-1);if(k===']')gotoPt(1);if(k==='x')cutRange();if(k==='s')splitAtPH();
  if((e.key==='Delete'||e.key==='Backspace')&&sel!==null&&!busy&&tag!=='button'){e.preventDefault();removeSel()}
});


(function(){
  const st=$('.stage'),b=$('#bFs'),bp=$('#bFsPlay');if(!st||!b)return;
  const EXP='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg>',COL='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h5V3M21 8h-5V3M3 16h5v5M21 16h-5v5"/></svg>';
  const fsEl=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
  const can=!!(st.requestFullscreen||st.webkitRequestFullscreen);
  const isFs=()=>fsEl()===st||st.classList.contains('pfs');
  function sync(){const on=isFs();b.innerHTML=on?COL:EXP;b.title=on?'Exit full view (Esc)':'Full view (F). Shift+F = browser full screen';b.setAttribute('aria-label',b.title)}
  function fallback(){st.classList.add('pfs');sync()}
  function enter(real){
    if(!real||!can){fallback();return} 
    try{const r=(st.requestFullscreen||st.webkitRequestFullscreen).call(st);if(r&&r.catch)r.catch(fallback)}catch(e){fallback()}
  }
  function leave(){
    if(st.classList.contains('pfs')){st.classList.remove('pfs');sync();return}
    if(fsEl()){try{(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}}
  }
  const toggle=e=>isFs()?leave():enter(!!(e&&e.shiftKey));
  b.onclick=toggle;
  $('#cv').addEventListener('dblclick',toggle);
  bp.onclick=()=>{if(!busy)run(false);else if(!recording)togglePause()};
  ['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,sync));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&st.classList.contains('pfs')){e.preventDefault();leave();return}
    if($('#app').hidden||!document.body.classList.contains('v-studio')||document.querySelector('.rpm'))return;
    const tag=(e.target.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||e.ctrlKey||e.metaKey||e.altKey)return;
    if((e.key||'').toLowerCase()==='f'){e.preventDefault();toggle(e)}
  });
  sync();

  
  $('#bPlay').onclick=()=>{
    if(!outBlob||document.querySelector('.rpm'))return;
    const url=URL.createObjectURL(outBlob),m=document.createElement('div');m.className='lgm rpm';
    m.innerHTML='<div class="rpb" role="dialog" aria-modal="true" aria-label="Video result"><video id="rpv" controls autoplay playsinline></video><div class="rpr"><button id="rpFs" class="sm" type="button" title="Shift+click = browser full screen">Full view</button><button id="rpPop" class="sm" type="button">Pop-out window</button><button id="rpX" class="pri" type="button">Close</button></div></div>';
    document.body.appendChild(m);
    const v=$('#rpv');v.src=url;
    v.addEventListener('loadedmetadata',()=>{ 
      if(v.duration===Infinity){v.currentTime=1e101;v.addEventListener('timeupdate',function f(){v.removeEventListener('timeupdate',f);v.currentTime=0;v.play().catch(()=>{})})}
    });
    const done=()=>{document.removeEventListener('keydown',kd,true);try{v.pause()}catch(e){}v.removeAttribute('src');v.load();URL.revokeObjectURL(url);m.remove()};
    const kd=e=>{if(e.key==='Escape'&&!fsEl()){e.preventDefault();e.stopPropagation();if(m.classList.contains('fill')){m.classList.remove('fill');$('#rpFs').textContent='Full view'}else done()}};
    document.addEventListener('keydown',kd,true);
    m.addEventListener('mousedown',e=>{if(e.target===m)done()});
    $('#rpX').onclick=done;
    $('#rpFs').onclick=e=>{
      if(e.shiftKey){try{(v.requestFullscreen||v.webkitRequestFullscreen||v.webkitEnterFullscreen).call(v)}catch(x){}return}
      const on=m.classList.toggle('fill');$('#rpFs').textContent=on?'Exit full view':'Full view'; 
    };
    $('#rpPop').onclick=()=>{
      const u2=URL.createObjectURL(outBlob),w=window.open(u2,'osiaResult','popup=yes,width='+Math.min(1100,screen.availWidth-80)+',height='+Math.min(680,screen.availHeight-120));
      if(w){done()}else{URL.revokeObjectURL(u2);say('Your browser blocked the pop-out window. Allow pop-ups for this site and try again.','err')}
    };
    v.focus();
  };
})();


(function(){
  try{
    const ms=navigator.mediaSession;
    if(ms&&window.MediaMetadata){
      ms.metadata=new MediaMetadata({title:'Osia Atelier',artist:'Studio preview'});
      ms.setActionHandler('pause',()=>{if(busy&&!recording&&!PAUSED)togglePause()});
      ms.setActionHandler('play',()=>{if(busy&&!recording&&PAUSED)togglePause()});
      ['previoustrack','nexttrack','seekbackward','seekforward'].forEach(a=>{try{ms.setActionHandler(a,null)}catch(e){}});
    }
  }catch(e){}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy&&!recording&&!PAUSED){try{togglePause()}catch(e){}}});
})();


try{TOKEN=sessionStorage.getItem('vs-token')||''}catch(e){}
function saveTok(t){TOKEN=t||'';try{t?sessionStorage.setItem('vs-token',t):sessionStorage.removeItem('vs-token')}catch(e){}}

function devId(){try{let d=localStorage.getItem('vs-dev')||'';if(d.length<20){const a=new Uint8Array(24);crypto.getRandomValues(a);d=Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');localStorage.setItem('vs-dev',d)}return d}catch(e){return ''}}
function gmsg(t,c=''){const m=$('#gmsg');m.textContent=t;m.className='msg '+c}
function showGate(mode,note,cls){
  gMode=mode;PR.ready=false;clearTimeout(PR.t);updSave();
  $('#app').hidden=true;$('#gate').hidden=false;$('#bLogout').hidden=true;document.body.classList.remove('authed','v-home','v-studio','v-settings');$('#who').textContent='';
  const su=mode==='signup',ld=mode==='load',rs=mode==='restore',er=mode==='error';
  $('#gTitle').textContent=su?'Create admin account':ld?'Checking...':rs?'Restoring your project':er?'Connection problem':'Admin log in';
  $('#gSub').textContent=su?'No admin account yet. Create one to use Osia Atelier.':ld?'Please wait.':rs?(note||'Please wait.'):er?'Could not reach the server.':'Log in to edit videos and use the studio.';
  $('#gProg').hidden=!rs;$('#gBar').style.width='0';
  $('#gForm').hidden=ld||rs||er;$('#gConfirmWrap').hidden=!su;$('#gRetry').hidden=!er;
  $('#gGo').textContent=su?'Sign up':'Log in';
  $('#gPass').autocomplete=su?'new-password':'current-password';
  $('#gPass').value='';$('#gPass2').value='';$('#gShow').checked=false;$('#gPass').type=$('#gPass2').type='password';
  gmsg(rs?'':(note||''),er?'err':(cls||''));
  if(!ld&&!rs&&!er)setTimeout(()=>$('#gUser').focus(),50);
}
$('#gShow').onchange=e=>{$('#gPass').type=$('#gPass2').type=e.target.checked?'text':'password'};
$('#gForm').onsubmit=async e=>{
  e.preventDefault();
  const u=$('#gUser').value.trim(),p=$('#gPass').value;
  if(u.length<3)return gmsg('Username must be at least 3 characters.','err');
  if(gMode==='signup'){
    if(p.length<8)return gmsg('Password must be at least 8 characters.','err');
    if(p!==$('#gPass2').value)return gmsg('Passwords do not match.','err');
  }else if(!p)return gmsg('Enter your password.','err');
  const b=$('#gGo');b.disabled=true;gmsg(gMode==='signup'?'Creating account...':'Logging in...');
  try{
    const r=await gs(gMode==='signup'?'signUp':'logIn',u,p,devId(),devInfo());
    saveTok(r.token);enter(r.username);
  }catch(err){
    const msg=err.message||String(err);
    if(/already exists/i.test(msg))showGate('login',msg,'err');
    else if(/sign up first/i.test(msg))showGate('signup',msg,'err');
    else gmsg(msg,'err');
  }
  b.disabled=false;
};
function askLogout(){
  return new Promise(res=>{
    const m=$('#lgModal'),yes=$('#lgYes'),no=$('#lgNo'),prev=document.activeElement;
    $('#lgD').textContent=busy?(recording?'An export is running right now. Logging out will stop it.':'A preview is playing. Logging out will stop it.'):(PR.dirty?'Your latest changes will be saved to Drive first, then you will be signed out.':'Your project stays saved in Drive, so you can pick up right where you left off.');
    const kd=e=>{
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();done(false)}
      else if(e.key==='Tab'){e.preventDefault();e.stopPropagation();(document.activeElement===yes?no:yes).focus()}
      else if(e.key!=='Enter'&&e.key!==' ')e.stopPropagation(); 
    };
    const done=v=>{m.hidden=true;document.removeEventListener('keydown',kd,true);yes.onclick=no.onclick=m.onclick=null;try{prev&&prev.focus&&prev.focus()}catch(e){}res(v)};
    yes.onclick=()=>done(true);no.onclick=()=>done(false);m.onclick=e=>{if(e.target===m)done(false)};
    document.addEventListener('keydown',kd,true);
    m.hidden=false;no.focus();
  });
}
$('#bLogout').onclick=async()=>{
  if(!await askLogout())return;
  abort=true;
  if(PR.ready&&PR.dirty){try{await flushProject()}catch(e){}}
  const t=TOKEN;saveTok('');
  try{await gs('logOut',t)}catch(e){}
  showGate('login','You are logged out.','ok');
};
let bootN=0,bootT=0;
async function boot(){
  clearTimeout(bootT);const my=++bootN;
  window.OD&&(OD.boot=true,OD.step('boot','login check started'));
  showGate('load');
  if(TOKEN&&!PR.loaded)PR.pre=gsT(30000,'loadProjectV',TOKEN).then(v=>({v}),e=>({e}));
  let last=null;
  for(let a=1;a<=4;a++){ 
    if(my!==bootN)return; 
    if(a>1){$('#gSub').textContent='The server is slow today. Trying again ('+a+' of 4)...';await new Promise(r=>setTimeout(r,1200))}
    try{
      window.OD&&(OD.auth='waiting',OD.step('getAuthState','sent (try '+a+' of 4)'));
      const s=await gsT(a===1?12000:15000,'getAuthState',TOKEN);
      if(my!==bootN)return;
      window.OD&&(OD.step('getAuthState','answered'),OD.ok());
      if(s.loggedIn)enter(s.username);
      else{saveTok('');showGate(s.hasAdmin?'login':'signup')}
      return;
    }catch(err){last=err;window.OD&&OD.step('getAuthState','failed: '+((err&&err.message)||err));if(!(err&&err.message==='timeout'))break} 
  }
  if(my!==bootN)return;
  const slow=!!(last&&last.message==='timeout');
  showGate('error',slow?'The server is taking too long to answer. Trying again on its own in a few seconds...':((last&&last.message)||String(last)));
  window.OD&&(OD.byWatch=false,OD.run('login check failed'));
  bootT=setTimeout(()=>{if(gMode==='error')boot()},slow?8000:20000);
}
$('#gRetry').onclick=boot;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&gMode==='error')boot()}); 


(function(){
  const f=$('#acForm');if(!f)return;
  const U=$('#acUser'),C=$('#acCur'),N=$('#acNew'),N2=$('#acNew2'),go=$('#acGo'),bar=$('#acBar'),lbl=$('#acLbl');
  const m=(t,c)=>{const e=$('#acMsg');e.textContent=t||'';e.className='msg'+(c?' '+c:'')};
  const strength=()=>{
    const p=N.value;let pts=0;
    if(p.length>=8)pts++;if(p.length>=12)pts++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))pts++;if(/\d/.test(p))pts++;if(/[^A-Za-z0-9]/.test(p))pts++;
    const lv=!p?0:p.length<8?1:pts>=4?4:pts===3?3:2;
    bar.style.width=(lv*25)+'%';
    bar.style.background=['','var(--rec)','#d8a21f','var(--ok)','var(--ok)'][lv];
    lbl.textContent=['','Too short (8+ characters)','Fair','Good','Strong'][lv];
  };
  const sync=()=>{
    const w=$('#who').textContent;
    $('#acName').textContent=w||'-';
    if(!w){f.reset();strength();m('')}else U.value=w;
  };
  new MutationObserver(sync).observe($('#who'),{childList:true,characterData:true,subtree:true});
  N.addEventListener('input',strength);
  $('#acShow').onchange=e=>{C.type=N.type=N2.type=e.target.checked?'text':'password'};
  f.onsubmit=async e=>{
    e.preventDefault();
    const u=U.value.trim(),cur=C.value,np=N.value;
    if(!cur)return m('Enter your current password to confirm it is you.','err');
    if(u.length<3)return m('Username must be at least 3 characters.','err');
    if(np){
      if(np.length<8)return m('New password must be at least 8 characters.','err');
      if(np!==N2.value)return m('The new passwords do not match.','err');
      if(np===cur)return m('New password must be different from the current one.','err');
    }
    if(u===$('#who').textContent&&!np)return m('Nothing to change yet. Edit the username or add a new password.','err');
    go.disabled=true;m('Saving...');
    try{
      const r=await gs('changeCredentials',TOKEN,cur,u,np,devId(),devInfo());
      saveTok(r.token);$('#who').textContent=r.username;
      C.value=N.value=N2.value='';strength();
      m(r.passwordChanged?'Saved. Your password was changed and other devices were signed out.':'Saved. Your username was updated and other devices were signed out.','ok');
    }catch(err){
      if(authErr(err)){saveTok('');showGate('login','Session expired. Please log in again.','err')}
      else m((err&&err.message?err.message:String(err)).replace(/^Error:\s*/,''),'err');
    }
    go.disabled=false;
  };
  sync();
})();


(function(){
  const list=$('#secList'),sum=$('#secSum'),msg=$('#secMsg'),flt=$('#secF');if(!list)return;
  let loading=false,DATA=null,only=false,mineTxt='';
  const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}; 
  const clear=()=>{list.textContent='';sum.textContent='Loading...';msg.textContent='';DATA=null};
  
  function group(rows){
    const out=[];
    rows.forEach(x=>{
      const g=out[out.length-1];
      if(g&&g.event===x.event&&g.user===x.user&&g.code===x.code){g.n++;g.first=x.time;g.isNew=g.isNew||x.status==='new';g.info=g.info||x.info}
      else out.push(Object.assign({n:1,first:x.time,isNew:x.status==='new'},x));
    });
    return out;
  }
  function render(){
    list.textContent='';if(!DATA)return;
    let gr=group(DATA.rows);
    if(only)gr=gr.filter(g=>g.bad||g.warn);
    gr=gr.slice(0,25);
    if(!gr.length){list.appendChild(el('div','empty',only?'Nothing needs attention. All clear.':'Nothing recorded yet.'));return}
    gr.forEach(g=>{
      const row=el('div','sec-r'+(g.bad?' bad':g.warn?' warn':''));
      const e=el('span','e',g.event);if(g.n>1)e.appendChild(el('span','sec-x','\u00d7'+g.n));
      const dv=el('span','dv',g.info||'Device not recorded');
      if(g.mine)dv.appendChild(el('span','sec-b me','This device'));
      if(g.isNew)dv.appendChild(el('span','sec-b new','New device'));
      else if(g.status==='trusted'&&!g.mine)dv.appendChild(el('span','sec-b','Trusted'));
      const d=el('span','d',[g.user?'User: '+g.user:'',g.details,g.n>1?'since '+g.first:''].filter(Boolean).join(' \u00b7 '));
      row.append(e,el('span','t',g.time),dv);if(d.textContent)row.append(d);list.appendChild(row);
    });
  }
  async function load(){
    if(!TOKEN||loading)return;loading=true;msg.textContent='';
    try{
      const r=await gs('getSecurityLog',TOKEN,devId());
      DATA=r;
      sum.textContent=(!r.total?'No security events yet.':(r.failed24?r.failed24+' wrong or blocked '+(r.failed24>1?'tries':'try')+' in the last 24 hours.':'No wrong tries in the last 24 hours.'))+'\nThis device: '+(devInfo()||'not detected')+'.';
      render();
    }catch(err){
      if(authErr(err)){saveTok('');showGate('login','Session expired. Please log in again.','err')}
      else{sum.textContent='';msg.textContent=(err&&err.message?err.message:String(err)).replace(/^Error:\s*/,'');msg.className='msg err'}
    }
    loading=false;
  }
  flt.addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;only=b.dataset.f==='att';
    flt.querySelectorAll('button[data-f]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()});
  $('#secRef').onclick=load;
  window.secRefresh=load;
  new MutationObserver(()=>{if(!$('#who').textContent)clear()}).observe($('#who'),{childList:true,characterData:true,subtree:true});
})();


let DEVSTR='';
function devInfo(){return DEVSTR}
(function(){
  const ua=navigator.userAgent||'',nav=navigator,o={t:'Computer',m:'',b:'',o:'',s:''};
  const brand=m=>/^SM-/i.test(m)?'Samsung '+m:/^(CPH|PH[A-Z]\d)/i.test(m)?'OPPO '+m:/^RMX/i.test(m)?'realme '+m:m;
  let m;
  if(/iPhone/.test(ua)){o.t='Phone';o.m='iPhone';m=ua.match(/OS (\d+)[_\d]*/);o.o='iOS'+(m?' '+m[1]:'')}
  else if(/iPad/.test(ua)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)){o.t='Tablet';o.m='iPad';m=ua.match(/OS (\d+)[_\d]*/);o.o='iPadOS'+(m?' '+m[1]:'')}
  else if(/Android/.test(ua)){
    o.t=/Mobile/.test(ua)?'Phone':'Tablet';m=ua.match(/Android (\d+)/);o.o='Android'+(m?' '+m[1]:'');
    m=ua.match(/Android [\d.]+;\s*([^;)]+)/);if(m){const v=m[1].replace(/\s+Build.*$/,'').trim();if(v.length>1&&v!=='K')o.m=brand(v)}
  }
  else if(/Windows/.test(ua))o.o='Windows';
  else if(/CrOS/.test(ua))o.o='ChromeOS';
  else if(/Mac OS X/.test(ua))o.o='macOS';
  else if(/Linux/.test(ua))o.o='Linux';
  if(m=ua.match(/Edg(?:e|A|iOS)?\/(\d+)/))o.b='Edge '+m[1];
  else if(m=ua.match(/OPR\/(\d+)/))o.b='Opera '+m[1];
  else if(m=ua.match(/SamsungBrowser\/(\d+)/))o.b='Samsung Internet '+m[1];
  else if(m=ua.match(/(?:Firefox|FxiOS)\/(\d+)/))o.b='Firefox '+m[1];
  else if(m=ua.match(/(?:Chrome|CriOS)\/(\d+)/))o.b='Chrome '+m[1];
  else if(m=ua.match(/Version\/(\d+).*Safari/))o.b='Safari '+m[1];
  try{const w=screen.width,h=screen.height;if(w&&h)o.s=Math.min(w,h)+'\u00d7'+Math.max(w,h)}catch(e){}
  const build=()=>{DEVSTR=[o.t,o.m,o.b,o.o,o.s].filter(Boolean).join(' \u00b7 ').slice(0,180)};
  build();
  
  try{const u=nav.userAgentData;if(u&&u.getHighEntropyValues)u.getHighEntropyValues(['model','platformVersion']).then(v=>{
    if(v.model&&v.model.length>1)o.m=brand(v.model);
    const pv=parseInt(v.platformVersion,10);
    if(o.o==='Windows'&&pv>0)o.o=pv>=13?'Windows 11':'Windows 10';
    else if(/^Android/.test(o.o)&&pv>0)o.o='Android '+pv;
    build();
  }).catch(()=>{})}catch(e){}
})();


(function(){
  const set=$('#vSet'),tb=$('#setTabs');if(!set||!tb)return;
  const pill=document.createElement('span');pill.className='pill';tb.insertBefore(pill,tb.firstChild);
  const move=()=>{const b=tb.querySelector('[aria-selected=true]');if(!b||!b.offsetWidth)return;
    pill.style.width=b.offsetWidth+'px';pill.style.transform='translateX('+b.offsetLeft+'px)';tb.classList.add('pl');
    if(tb.scrollWidth>tb.clientWidth)tb.scrollTo({left:b.offsetLeft-(tb.clientWidth-b.offsetWidth)/2,behavior:'smooth'})};
  function show(s){
    set.dataset.s=s;
    tb.querySelectorAll('button[data-s]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.s===s)));
    setTimeout(move,0);
    
    if(s==='security'&&window.secRefresh)window.secRefresh();
    if(s==='brand'&&window.hlRefresh)window.hlRefresh();
    if(s==='storage'&&typeof renderStorage==='function')renderStorage();
  }
  tb.addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b)show(b.dataset.s)});
  window.setOpen=()=>show(set.dataset.s||'account'); 
  if(window.ResizeObserver)new ResizeObserver(move).observe(tb);
  window.addEventListener('resize',move);
})();

FONTS.forEach(([f])=>{try{document.fonts.load(fontStr(f,20))}catch(e){}});
window.gfReady=()=>{try{Promise.all(FONTS.map(([f])=>document.fonts.load(fontStr(f,20)))).then(()=>{tcReset();if(!busy){clips.forEach(c=>{if(c.type==='title')titleThumb(c)});render();redraw()}}).catch(()=>{})}catch(e){}};
if(window.__gf)window.gfReady();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{redraw();renderTl()});
setSize();render();renderTexts();
$('#fname').value=defName();
DEFAULTS=collectSettings();
boot();

try{

(function(){
const $=s=>document.querySelector(s),root=document.documentElement;
let FX=!root.classList.contains('nofx'); 
const fxBtn=document.createElement('button');fxBtn.id='fxBtn';fxBtn.className='sm';
function applyFx(){root.classList.toggle('nofx',!FX);fxBtn.innerHTML=IC('spark')+' Effects: '+(FX?'On':'Off');fxBtn.setAttribute('aria-pressed',String(FX))}
fxBtn.onclick=()=>{FX=!FX;applyFx();saveLook();if(FX)toast('Effects on. Enjoy the studio!','ok')};
document.addEventListener('look-saved',()=>toast('Saved. Every device will open the studio with this look.','ok'));
const th=$('#themes');if(th)th.parentNode.insertBefore(fxBtn,th);
applyFx();



const UISND=(function(){
  let UC=null,out=null,on=true,last=0;
  try{on=localStorage.getItem('osia-snd')!=='off'}catch(e){}
  const rec=()=>{try{return typeof recording!=='undefined'&&recording}catch(e){return false}};
  function ctx(){
    if(UC)return UC;
    const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;
    try{UC=new A({latencyHint:'interactive'})}catch(e){return null}
    out=UC.createGain();out.gain.value=1;
    const lp=UC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=7000;
    const dl=UC.createDelay(.5);dl.delayTime.value=.12;
    const fb=UC.createGain();fb.gain.value=.22;
    const wet=UC.createGain();wet.gain.value=.16; 
    out.connect(lp);lp.connect(UC.destination);
    out.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(lp);
    return UC;
  }
  function tone(f,t,d,v,type){
    const o=UC.createOscillator(),g=UC.createGain();o.type=type||'sine';o.frequency.value=f;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.03);
    o.onended=()=>{try{g.disconnect()}catch(e){}};
  }
  const bell=(f,t,d,v)=>{tone(f,t,d,v);tone(f*2.01,t,d*.55,v*.28);tone(f*3.02,t,d*.3,v*.1)}; 
  const P={
    click:t=>bell(1318.5,t,.09,.11),
    soft:t=>bell(987.8,t,.07,.08),
    primary:t=>{bell(784,t,.11,.1);bell(1174.7,t+.065,.16,.12)},
    on:t=>{bell(880,t,.08,.09);bell(1318.5,t+.05,.1,.1)},
    off:t=>{bell(1318.5,t,.08,.08);bell(880,t+.05,.1,.08)},
    ok:t=>{bell(1046.5,t,.3,.1);bell(1318.5,t+.08,.3,.1);bell(1568,t+.16,.5,.11)},
    err:t=>{tone(392,t,.22,.13,'triangle');tone(311.1,t+.12,.34,.13,'triangle')},
    pop:t=>{bell(880,t,.4,.1);bell(1318.5,t+.09,.45,.07)}
  };
  function play(n,force){
    if((!on&&!force)||rec())return;
    const now=Date.now();if(now-last<45)return;last=now;
    const c=ctx();if(!c||!P[n])return;
    try{if(c.state!=='running')c.resume()}catch(e){}
    try{P[n](c.currentTime+.005)}catch(e){}
  }
  return{play,get on(){return on},set(v){on=!!v;try{localStorage.setItem('osia-snd',on?'on':'off')}catch(e){}}};
})();
document.addEventListener('click',e=>{
  const t=e.target;if(!e.isTrusted||!t||!t.closest)return;
  const b=t.closest('button,[role=button],[role=tab],a[href],summary,input[type=checkbox],input[type=radio],input[type=file],label');
  if(!b||b.disabled||b.getAttribute('aria-disabled')==='true'||b.id==='bSnd')return;
  if(b.tagName==='LABEL'&&(b.control||b.querySelector('input,select,textarea')))return; 
  let n='click';
  if(b.type==='checkbox'||b.type==='radio')n=b.checked?'on':'off';
  else if(b.matches('[role=tab],#nav button,#tabs button'))n='soft';
  else if(b.classList.contains('pri')||b.classList.contains('go'))n='primary';
  UISND.play(n);
},true);
(function(){ 
  const b=document.getElementById('bSnd');if(!b)return;
  const SP='<path d="M11 5L6 9H3v6h3l5 4V5z"/>',ON=SP+'<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',OFF=SP+'<path d="M16 9l5 6M21 9l-5 6"/>';
  const paint=()=>{const on=UISND.on,t='Interface sounds: '+(on?'on':'off');
    b.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(on?ON:OFF)+'</svg>';
    b.title=t;b.setAttribute('aria-label',t);b.setAttribute('aria-pressed',on?'true':'false')};
  b.onclick=()=>{if(UISND.on){UISND.play('off');UISND.set(false)}else{UISND.set(true);UISND.play('on')}paint()};
  paint();
})();
(function(){ 
  ['#gmsg','#hlMsg','#setmsg'].forEach(id=>{const m=document.querySelector(id);if(!m)return;let last='';
    new MutationObserver(()=>{const t=m.textContent.trim(),ok=m.classList.contains('ok'),er=m.classList.contains('err');
      if(t&&t!==last&&(ok||er))UISND.play(er?'err':'ok');last=t}).observe(m,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class']})});
  new MutationObserver(ms=>{for(const r of ms)for(const n of r.addedNodes)if(n.nodeType===1&&n.classList&&n.classList.contains('lgm')&&!n.classList.contains('rpm')){UISND.play('pop');return}}).observe(document.body,{childList:true});
})();


const tw=document.createElement('div');tw.id='toasts';tw.setAttribute('aria-live','polite');document.body.appendChild(tw);
let lastT='',lastAt=0;
function toast(t,c){
  if(!t)return;const n=Date.now();if(t===lastT&&n-lastAt<2500)return;lastT=t;lastAt=n;UISND.play(c==='err'?'err':c==='ok'?'ok':'pop');
  const d=document.createElement('div');d.className='toast '+(c||'');d.textContent=t.length>140?t.slice(0,137)+'...':t;tw.appendChild(d);
  while(tw.children.length>3)tw.firstChild.remove();
  setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},3200);
}
function watchMsg(id){const m=$(id);if(!m)return;let last='';
  new MutationObserver(()=>{const t=m.textContent.trim(),ok=m.classList.contains('ok'),er=m.classList.contains('err');
    if(t&&t!==last&&(ok||er))toast(t,ok?'ok':'err');last=t}).observe(m,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class']});}
['#msg','#upmsg'].forEach(watchMsg);


document.addEventListener('pointerdown',e=>{
  if(!FX||!e.target.closest)return;const b=e.target.closest('button,.btn');
  if(!b||b.disabled||b.classList.contains('tw'))return;
  const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,x=document.createElement('span');x.className='rip';
  x.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
  b.appendChild(x);setTimeout(()=>x.remove(),650);
},true);


const tabs=$('#tabs');
if(tabs){
  const pill=document.createElement('span');pill.className='pill';tabs.insertBefore(pill,tabs.firstChild);
  const move=()=>{const b=tabs.querySelector('[aria-selected=true]');if(!b||!b.offsetWidth)return;
    pill.style.width=b.offsetWidth+'px';pill.style.transform='translateX('+b.offsetLeft+'px)';tabs.classList.add('pl');
    if(tabs.scrollWidth>tabs.clientWidth)tabs.scrollTo({left:b.offsetLeft-(tabs.clientWidth-b.offsetWidth)/2,behavior:'smooth'})};
  tabs.addEventListener('click',()=>setTimeout(move,0));
  if(window.ResizeObserver)new ResizeObserver(move).observe(tabs);
  window.addEventListener('resize',move);move();
}


function grow(sel,itemSel){const c=$(sel);if(!c)return;let prev=0;
  new MutationObserver(()=>{const it=c.querySelectorAll(itemSel);
    if(it.length>prev){let k=0;for(let i=prev;i<it.length;i++){it[i].style.setProperty('--d',Math.min(k++*.05,.4)+'s');it[i].classList.add('pop')}}
    prev=it.length}).observe(c,{childList:true})}
grow('#list','.item');grow('#mlist','.item');grow('#mlist2','.item');grow('#archList','.item');grow('#tlist',':scope>*');


const tl=$('#tl'),stage=$('.stage');
if(tl){
  let prev=0,gt=0;const ms={},MS={3:'Three clips in. A beautiful start.',5:'Five clips in. Your story is taking shape.',10:'Ten clips! You are editing like a pro.',20:'Twenty clips! This is becoming a feature film.'};
  new MutationObserver(()=>{const n=tl.querySelectorAll('.seg').length;
    if(n>prev){tl.classList.add('grow');clearTimeout(gt);gt=setTimeout(()=>tl.classList.remove('grow'),700);
      if(prev===0&&stage){stage.classList.add('flash');setTimeout(()=>stage.classList.remove('flash'),900)}
      if(prev>0)Object.keys(MS).forEach(m=>{if(prev<m&&n>=m&&!ms[m]){ms[m]=1;toast(MS[m])}})}
    prev=n}).observe(tl,{childList:true});
}


if(stage)setInterval(()=>{
  let rec=false,live=false;
  try{rec=!!recording;live=!rec&&!!PLAY&&!(typeof PAUSED!=='undefined'&&PAUSED)}catch(e){}
  stage.classList.toggle('rec',rec);stage.classList.toggle('live',live);
},300);


function confetti(){
  if(!FX)return;
  const c=document.createElement('canvas');c.id='cf';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
  const g=c.getContext('2d'),cs=getComputedStyle(root),cols=[cs.getPropertyValue('--ac').trim(),cs.getPropertyValue('--ok').trim(),'#f6b38a','#c4637f','#ffd166','#ffffff'];
  const P=Array.from({length:90},()=>({x:innerWidth/2+(Math.random()-.5)*160,y:innerHeight*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*13-3,s:4+Math.random()*5,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[Math.random()*cols.length|0]||'#fff'}));
  const t0=performance.now();
  (function f(t){const k=t-t0;g.clearRect(0,0,c.width,c.height);
    P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=p.vr;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.globalAlpha=Math.max(0,1-k/2200);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/3,p.s,p.s*.6);g.restore()});
    if(k<2200)requestAnimationFrame(f);else c.remove()})(t0);
}
const out=$('#out');
if(out){let wasH=out.hidden;
  new MutationObserver(()=>{const h=out.hidden;
    if(wasH&&!h){out.classList.remove('show');void out.offsetWidth;out.classList.add('show');confetti()}
    wasH=h}).observe(out,{attributes:true,attributeFilter:['hidden']});}


const app=$('#app');
if(app){let wasHid=app.hidden;
  new MutationObserver(()=>{if(wasHid&&!app.hidden){toast('Welcome back! Your studio is ready.');setTimeout(()=>tabs&&tabs.dispatchEvent(new Event('click')),50)}wasHid=app.hidden}).observe(app,{attributes:true,attributeFilter:['hidden']});}


if(th){let tt=0;th.addEventListener('click',e=>{if(!FX||!e.target.closest('.tw'))return;root.classList.add('tfx');clearTimeout(tt);tt=setTimeout(()=>root.classList.remove('tfx'),550)},true)}
})();

}catch(e){console.error(e)}

try{

(function(){
const $=s=>document.querySelector(s);
const hdr=$('#hdrLogo'),gl=$('#gLogo'),btn=$('#bHdrLogo'),app=$('#app');
let ACT='',ICOK=false,SYNCED=false,busy=false,M=null;const imgs=new Map();
const E=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

['contextmenu','dragstart','selectstart'].forEach(ev=>document.addEventListener(ev,e=>{const t=e.target&&e.target.closest?e.target:(e.target&&e.target.parentElement);if(t&&t.closest('.hlw,.glogo,#gLogo,.hl-th'))e.preventDefault()},true)); 
function applyLogo(l){
  const ok=!!(l&&l.url);ACT=ok?l.id:'';ICOK=!!(ok&&l.icon);
  [hdr,gl].forEach(i=>{if(!i)return;if(ok){i.src=l.url;i.hidden=false}else{i.removeAttribute('src');i.hidden=true}});
  const hli=document.querySelector('.hli'); 
  if(hli){
    if(!ok)hli.style.removeProperty('--lm');
    else{const im=new Image();im.onload=()=>{if(ACT!==l.id)return;try{const k=80/Math.max(1,im.naturalHeight),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*k));c.height=80;c.getContext('2d').drawImage(im,0,0,c.width,c.height);hli.style.setProperty('--lm','url("'+c.toDataURL('image/png')+'")')}catch(e){}};im.src=l.url}
  }
  try{if(ok&&l.url.length<400000)localStorage.setItem('osia-hlogo',JSON.stringify({id:l.id,url:l.url}));else localStorage.removeItem('osia-hlogo')}catch(e){}
  if(ok)imgs.set(l.id,l.url);
}

try{const c=JSON.parse(localStorage.getItem('osia-hlogo')||'null');if(c&&c.url)applyLogo(c)}catch(e){}
function refresh(){gs('getActiveLogo').then(l=>{applyLogo(l||null);SYNCED=true;checkIcon()}).catch(()=>{})}
refresh();


if(app&&btn){btn.hidden=true;new MutationObserver(()=>{btn.hidden=true;checkIcon();if(!app.hidden)draw()}).observe(app,{attributes:true,attributeFilter:['hidden']})}

function say(t,c){const m=$('#hlMsg');if(m){m.textContent=t||'';m.className='msg'+(c?' '+c:'')}}
function fail(e){say((e&&e.message?e.message:String(e||'Something went wrong.')).replace(/^Error:\s*/,''),'err')}
function lock(on){busy=on;const P=$('#hlPanel');if(P)P.querySelectorAll('button,input').forEach(x=>{x.disabled=on})}

function shrink(file){return new Promise((ok,no)=>{
  const u=URL.createObjectURL(file),im=new Image();
  im.onload=()=>{URL.revokeObjectURL(u);
    const MAX=480,w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height;
    if(!w0||!h0){no(new Error('Could not read this image.'));return}
    const k=Math.min(1,MAX/Math.max(w0,h0)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(w0*k));c.height=Math.max(1,Math.round(h0*k));
    c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    c.toBlob(b=>b?ok(b):no(new Error('Could not process this image.')),'image/png')};
  im.onerror=()=>{URL.revokeObjectURL(u);no(new Error('This file is not a valid image.'))};
  im.src=u})}
const toUrl=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(new Error('Could not read the image.'));r.readAsDataURL(b)});


const ICON_EMBLEM_ONLY=true; 
function makeIcon(url){return new Promise((ok,no)=>{
  const im=new Image();
  im.onload=()=>{
    const w0=im.naturalWidth||im.width,h0=im.naturalHeight||im.height;
    if(!w0||!h0){no(new Error('Could not read the logo.'));return}
    const t=document.createElement('canvas');t.width=w0;t.height=h0;
    const tg=t.getContext('2d',{willReadFrequently:true});tg.drawImage(im,0,0);
    let sx=0,sy=0,sw=w0,sh=h0;
    try{
      const d=tg.getImageData(0,0,w0,h0).data;
      let x0=w0,y0=h0,x1=-1,y1=-1;
      for(let y=0;y<h0;y++)for(let x=0;x<w0;x++){
        const i=(y*w0+x)*4,a=d[i+3];
        if(a>20&&!(d[i]>245&&d[i+1]>245&&d[i+2]>245)){
          if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
      }
      if(x1>=0){sx=x0;sy=y0;sw=x1-x0+1;sh=y1-y0+1}
    }catch(e){}
    if(ICON_EMBLEM_ONLY&&sw>sh*1.4)sw=sh;
    const S=512,c=document.createElement('canvas');c.width=S;c.height=S;
    const g=c.getContext('2d');
    const k=Math.min(S*.94/sw,S*.94/sh),w=sw*k,h=sh*k;
    g.drawImage(im,sx,sy,sw,sh,(S-w)/2,(S-h)/2,w,h);
    ok(c.toDataURL('image/png'))};
  im.onerror=()=>no(new Error('Could not read the logo.'));
  im.src=url})}
async function ensureIcon(id,url){
  try{
    const d=await makeIcon(url),r=await gs('saveLogoIcon',TOKEN,id,d.split(',')[1]);
    if(r&&r.saved){ICOK=true;return r.shared?' Browser icon updated.':' Drive would not share the icon publicly, so the browser icon may not show.'}
    return ''
  }catch(e){return ' (The browser icon could not be updated.)'}
}
function checkIcon(){ 
  if(!SYNCED||ICOK||!ACT||!app||app.hidden||!TOKEN)return;
  const u=imgs.get(ACT);if(u){ICOK=true;ensureIcon(ACT,u)}
}
async function loadThumbs(){
  const P=$('#hlPanel');if(!P)return;
  for(const th of [...P.querySelectorAll('.hl-th[data-id]')]){
    const id=th.dataset.id;if(!P.isConnected)return;
    try{const u=imgs.get(id)||await gs('getLogoImage',TOKEN,id);imgs.set(id,u);th.innerHTML='<img alt="" draggable="false">';th.firstChild.src=u}catch(e){th.textContent='unavailable'}
  }
}
async function draw(){
  const g=$('#hlGrid');if(!g||!TOKEN||!app||app.hidden)return;
  try{
    const rows=await gs('listLogos',TOKEN);
    g.innerHTML=rows.length?rows.map(r=>`<div class="hl-it${r.active?' on':''}" data-id="${E(r.id)}"><div class="hl-th" data-id="${E(r.id)}">...</div><div class="hl-nm" title="${E(r.name)} (${r.kb} KB, ${E(r.time)})">${E(r.name)}</div><div class="hl-bt">${r.active?'<span class="hl-bd">Active</span>':'<button class="sm go" data-a="set">Set active</button>'}<button class="sm" data-a="del" aria-label="Delete logo" title="Delete this logo"><svg class="ic" aria-hidden="true"><use href="#i-trash"/></svg></button></div></div>`).join(''):'<div class="empty hl-em">No logos yet. Upload your first one.</div>';
    loadThumbs();
  }catch(e){fail(e)}
}
async function upload(file){
  if(busy||!file)return;
  lock(true);say('Preparing the logo...');
  try{
    const blob=await shrink(file),url=await toUrl(blob),act=$('#hlAct').checked;
    const nm='Logo - '+file.name.replace(/\.[^.]+$/,'').slice(0,60)+'.png';
    say('Uploading to Drive...');
    const r=await gs('uploadHeaderLogo',TOKEN,nm,'image/png',url.split(',')[1],act);
    imgs.set(r.id,url);let ic='';if(r.active){applyLogo({id:r.id,url:url});say('Setting the browser icon...');ic=await ensureIcon(r.id,url)}
    say(r.active?'Logo uploaded and set as active.'+ic:'Logo uploaded. Choose "Set active" to use it.','ok');
    await draw();
  }catch(e){fail(e)}
  lock(false);$('#hlFile').value='';
}
async function setActive(id){
  if(busy)return;lock(true);say('Setting the logo...');
  try{
    const u=imgs.get(id)||await gs('getLogoImage',TOKEN,id);
    await gs('setActiveLogo',TOKEN,id);applyLogo({id:id,url:u});say('Header logo updated.','ok');await draw();const n=await ensureIcon(id,u);say('Header logo updated.'+n,'ok');
  }catch(e){fail(e)}
  lock(false);
}
async function useDefault(){
  if(busy)return;lock(true);say('Restoring the default mark...');
  try{await gs('clearActiveLogo',TOKEN);applyLogo(null);say('Back to the default mark.','ok');await draw()}catch(e){fail(e)}
  lock(false);
}
async function del(id){
  if(busy)return;
  const yes=await askBox({title:'Delete this logo?',icon:ICN.w,html:'It is moved to the Drive trash and removed from the list.',yes:'Delete',no:'Keep it'});
  if(!yes)return;
  lock(true);say('Deleting...');
  try{await gs('deleteLogo',TOKEN,id);if(id===ACT)applyLogo(null);imgs.delete(id);say('Logo deleted.','ok');await draw()}catch(e){fail(e)}
  lock(false);
}
$('#hlFile').onchange=e=>upload(e.target.files&&e.target.files[0]);
$('#hlDef').onclick=useDefault;
$('#hlGrid').onclick=e=>{const b=e.target.closest('button[data-a]');if(!b)return;const id=b.closest('.hl-it').dataset.id;b.dataset.a==='set'?setActive(id):del(id)};
window.hlRefresh=draw; 
})();

}catch(e){console.error(e)}

const VIEWS=['home','studio','settings'];
function go(v){
  if(!VIEWS.includes(v))v='home';
  const cur=VIEWS.find(x=>document.body.classList.contains('v-'+x));
  if(cur==='studio'&&v!=='studio'){
    if(recording){say('Your video is still being recorded. Stay here until the export finishes.','err');return}
    if(busy)abort=true; 
  }
  VIEWS.forEach(x=>document.body.classList.toggle('v-'+x,x===v));
  document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
  if(v==='home')renderHome();
  if(v==='settings'){if(window.setOpen)window.setOpen();else{renderStorage();if(window.hlRefresh)window.hlRefresh()}}
  if(v==='studio')setTimeout(()=>{try{renderTl();redraw();window.dispatchEvent(new Event('resize'))}catch(e){}},30);
  window.scrollTo(0,0);
}
document.getElementById('nav').onclick=e=>{const b=e.target.closest('button[data-v]');if(b)go(b.dataset.v)};
document.getElementById('bRest').addEventListener('click',()=>go('home')); 

let hmT=null;
function renderHome(){
  const el=$('#hHero');if(!el)return;
  clearTimeout(hmT);
  const n=clips.length,has=n>0;
  const th=clips.slice(0,6).map(c=>c.thumb?`<img src="${c.thumb}" alt="">`:'<span></span>').join('');
  const bits=[`${n} clip${n===1?'':'s'}`,fmt(total())+' total'];
  {const nt=texts.filter(t=>!t.fx).length,nf=texts.length-nt;if(nt)bits.push(`${nt} text${nt===1?'':'s'}`);if(nf)bits.push(`${nf} effect${nf===1?'':'s'}`)}
  {const nm=musics.length+PR.pms.length;if(nm)bits.push(nm===1?'with music':nm+' songs')}
  let st=!PR.ready?'':PR.hold?PR.hold:(PR.saving||PR.dirty)?'Saving your latest changes...':'All changes saved to Drive.';
  if(LZ.n>0)st=`Loading your files from Drive: ${LZ.tot-LZ.n} of ${LZ.tot}.`+(st?' '+st:'');
  el.innerHTML=`<div><div class="hk">${has?'Your project':'Welcome back'}</div><h2>${has?'Continue where you left off':'Start your first video'}</h2><p class="hs">${has?esc(bits.join(' \u00b7 ')):'Add videos, photos, titles and music, then export one finished video.'}</p>${st?`<p class="hs2">${esc(st)}</p>`:''}</div>${has&&th?`<div class="hth">${th}</div>`:''}<div class="row" style="margin-top:0"><button id="hGo" class="pri">${has?'Continue in Studio':'Open Studio'}</button><button id="hNew" class="sm">New project</button></div>`;
  $('#hRest').textContent=$('#archBox').hidden?'Show archived projects':'Hide archived projects';
  if(document.body.classList.contains('v-home')&&(LZ.n>0||PR.saving||PR.dirty))hmT=setTimeout(renderHome,1500);
}
$('#vHome').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='hGo')go('studio');
  else if(b.id==='hRest'){$('#bRest').click();b.textContent=$('#archBox').hidden?'Show archived projects':'Hide archived projects'}
  else if(b.id==='hNew'){
    if(busy||!PR.ready)return;
    if(clips.length&&!await askBox({title:'Start a new project?',html:'This clears the current project from the Studio and starts a new empty one.',yes:'Start new',no:'Cancel'}))return;
    go('studio');$('#bNew').click();$('#bNew').click(); 
  }
});


$('#setLook').append($('#themes'),$('#fxBtn'));
async function renderStorage(){
  const e=$('#stInfo');if(!e)return;
  try{
    const db=await idbOpen();if(!db){e.textContent='Saved files are not available in this browser.';return}
    const r=await new Promise(res=>{let tot=0,cnt=0;const q=db.transaction('f').objectStore('f').openCursor();q.onsuccess=()=>{const c=q.result;if(c){tot+=c.value.size||0;cnt++;c.continue()}else res({tot,cnt})};q.onerror=()=>res({tot:0,cnt:0})});
    e.textContent=`${r.cnt} file${r.cnt===1?'':'s'} (${(r.tot/1048576).toFixed(0)} MB) are kept in this browser so your project opens faster. Your project itself stays safe in Drive.`;
  }catch(x){e.textContent='Could not check the saved files.'}
}
$('#bClrCache').onclick=async()=>{
  if(!await askBox({title:'Clear saved files?',html:'Your project stays safe in Drive. The files simply download again the next time you open it.',yes:'Clear',no:'Cancel'}))return;
  try{const db=await idbOpen();if(db)await new Promise(r=>{const q=db.transaction('f','readwrite').objectStore('f').clear();q.onsuccess=q.onerror=()=>r()})}catch(x){}
  try{Object.keys(localStorage).filter(k=>k.indexOf('osia_th_')===0).forEach(k=>localStorage.removeItem(k))}catch(x){}
  renderStorage();
};
