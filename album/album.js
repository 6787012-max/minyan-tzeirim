const CFG={url:'https://cmsusfmwjtpfewbydzpi.supabase.co',anon:'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNtc3VzZm13anRwZmV3YnlkenBpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NjE1NzUsImV4cCI6MjEwMzQzNzU3NX0.bVI6dRLXfjCkVgdDNZPbzEk-897IOzZCaNocqtNkg9w'};

/* ---------- קבועים (מועתקים מ-build.py: STRIP, ZOOM, רוחב מסגרת) ---------- */
const NSP_MAX=25, MAX_FRAMED=4, NIMG=36, W_CM=56, H_CM=21, FOLD=28, MARGIN=1.4, RIGHT_EDGE=54.6;
const SIZE_LABEL={small:'קטן',medium:'בינוני',large:'גדול',mix:'גדולה וקטנה'};
const SIDE_LABEL={auto:'אוטומטי',right:'ימינה',left:'שמאלה'};
const FRAME_LABEL={white:'לבנה',thin:'קו דק',none:'בלי מסגרת'};
const FONT_LABEL={sans:'נקי',serif:'נטוי אלגנטי'};
const CHIPS=['FAMILY','LOVE','HAPPY BIRTHDAY','SMILE','TOGETHER','SWEET','PLAY','FOREVER'];
const BORDER={white:0.28,thin:0.06,none:0};
const STRIP={0:[.28,.15],1:[.33,.38],2:[.33,.38],3:[.28,.10],4:[.15,.26],5:[.14,.20],6:[.14,.20],7:[.18,.20],8:[.30,.44],9:[.24,.20],10:[.22,.18],11:[.13,.28],12:[.30,.15],13:[.15,.10],14:[.17,.09],15:[.17,.20],16:[.34,.15],17:[.26,.30],18:[.14,.20],19:[.26,.34],20:[.18,.34],21:[.22,.20],22:[.22,.36],23:[.38,.26],24:[.24,.30],25:[.10,.24],26:[.32,.34],27:[.18,.36],28:[.12,.12],29:[.10,.16],30:[.08,.24],31:[.24,.17],32:[.30,.14],33:[.20,.30],34:[.05,.05],35:[.05,.20]};
const ZOOM={2:[22,.33],17:[25,.17],29:[22,.22],30:[22,.19],32:[22,.22],33:[22,.28],35:[20,.04]};
const RATIO=[1.5004,1.5004,0.6665,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.4993,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,0.667,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,1.5004,0.6665,0.6665,1.5004,0.6675,0.6675,1.5004,0.6665];
const SNAP_CM=0.25;
// צירופים של תמונה וצד רקע שנראים פחות טוב ("תמונה-צד": 1). לא מציגים אותם כתמונה גדולה בלי הסבה.
const WEAK={'34-left':1,'34-right':1,'16-left':1,'28-left':1,'29-left':1};
const SUGGEST=['תחליפי בין שתי התמונות כאן','תבחרי לי סידור יפה יותר'];
const ICON={
  undo:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  next:'<path d="M9 5l7 7-7 7"/>',
  prev:'<path d="M15 5l-7 7 7 7"/>',
  big:'<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M7 16l3.5-4.5 2.5 3 2-2.5 3 4"/>',
  swap:'<path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="M17 20l4-4-4-4"/><path d="M21 16H7"/>',
  reset:'<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/>',
  trash:'<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  close:'<path d="M6 6l12 12M18 6 6 18"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  pencil:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  check:'<path d="M5 12l4 4 10-10"/>',
  up:'<path d="M6 15l6-6 6 6"/>',
  down:'<path d="M6 9l6 6 6-6"/>',
  book:'<path d="M4 5h6a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-6a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h6z"/>',
  clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  small:'<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="6.5" y="8" width="4.5" height="6"/><rect x="13" y="8" width="4.5" height="6"/>',
  medium:'<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="5" y="7" width="7" height="10"/><rect x="14" y="7" width="5" height="6"/>',
  large:'<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="5" y="6" width="10" height="12"/><rect x="16" y="6" width="3" height="5"/>',
  mix:'<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="5" y="6" width="9" height="12"/><rect x="16" y="6" width="3" height="3"/><rect x="16" y="11" width="3" height="3"/>'
};

/* ---------- עזרים ---------- */
const $=s=>document.querySelector(s);
const pad2=n=>String(n).padStart(2,'0');
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const r2=v=>Math.round(v*100)/100;
const pct=(v,d)=>(v/d*100).toFixed(3)+'%';
const capitalize=s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();
function el(tag,props){
  const node=document.createElement(tag);
  if(props){
    for(const k of Object.keys(props)){
      const v=props[k];
      if(v===undefined||v===null||v===false)continue;
      if(k==='class')node.className=v;
      else if(k==='text')node.textContent=v;
      else if(k==='style'){for(const sk of Object.keys(v)){if(sk.startsWith('--'))node.style.setProperty(sk,String(v[sk]));else node.style[sk]=v[sk];}}
      else if(k==='value')node.value=v;
      else if(k.startsWith('on'))node.addEventListener(k.slice(2),v);
      else if(v===true)node.setAttribute(k,'');
      else node.setAttribute(k,String(v));
    }
  }
  for(let a=2;a<arguments.length;a++){
    const kids=[].concat(arguments[a]);
    for(const kid of kids){
      if(kid===null||kid===undefined||kid===false)continue;
      node.append(kid instanceof Node?kid:document.createTextNode(String(kid)));
    }
  }
  return node;
}
function icon(name){
  const s=el('span',{class:'ic','aria-hidden':'true'});
  s.innerHTML='<svg viewBox="0 0 24 24">'+ICON[name]+'</svg>';
  return s;
}
function toast(msg){
  const t=$('#toast');
  t.textContent=msg;
  t.classList.add('on');
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>t.classList.remove('on'),3600);
}

/* ---------- מצב ---------- */
const S={
  layout:null, rev:-1, saved:'', dirty:false, sending:false, saveTimer:null, retryTimer:null,
  undo:[], redo:[], spread:0, tab:'pics', onlyFree:false, sel:null, drag:null, dz:null,
  viewing:null, viewingAt:null, chatUndo:null, highlight:new Set(), msgs:[], msgSig:'', lastId:0, seenClaude:0,
  unread:0, status:'idle', alive:true, pollTimer:null, polling:false, chatAll:false, finished:false, gate:false
};

/* ---------- שרת ---------- */
function getKey(){
  const m=/[#&]k=([^&]+)/.exec(location.hash||'');
  if(m){
    try{localStorage.setItem('album-key',decodeURIComponent(m[1]));}catch(e){}
    history.replaceState(null,'',location.pathname+location.search);
    return decodeURIComponent(m[1]);
  }
  try{return localStorage.getItem('album-key')||'';}catch(e){return '';}
}
async function api(op,a){
  const res=await fetch(CFG.url+'/rest/v1/rpc/album_api',{
    method:'POST',
    headers:{apikey:CFG.anon,'Content-Type':'application/json'},
    body:JSON.stringify({k:getKey(),op:op,a:a||{}})
  });
  if(!res.ok)throw new Error('http '+res.status);
  const j=await res.json();
  if(j&&j.err==='key'){showGate();throw new Error('key');}
  return j;
}
function showGate(){
  S.gate=true;
  $('#boot').hidden=true;
  $('#app').hidden=true;
  $('#gate').hidden=false;
}

/* ---------- תבנית הכפולה (אותו חישוב כמו build.py) ---------- */
function rowsFor(ratios,bw,bh,gap,size){
  const n=ratios.length;
  if(size==='mix'&&n===2&&Math.min(ratios[0],ratios[1])>1){
    const h1=Math.min(bh*0.60,bw*0.92/ratios[0]);
    const h2=Math.min(bh-gap-h1,h1*0.62);
    const y=(bh-h1-h2-gap)/2;
    return [
      [h1*ratios[0]/2+(bw-h1*ratios[0])*0.25,y+h1/2,h1],
      [bw-h2*ratios[1]/2-(bw-h1*ratios[0])*0.25,y+h1+gap+h2/2,h2]
    ];
  }
  let best=null;
  for(let mask=0;mask<Math.pow(2,n-1);mask++){
    const rows=[];
    let cur=[0];
    for(let k=1;k<n;k++){
      if((mask>>(k-1))&1){rows.push(cur);cur=[];}
      cur.push(k);
    }
    rows.push(cur);
    let hs=rows.map(q=>(bw-gap*(q.length-1))/q.reduce((s,k)=>s+ratios[k],0));
    const hmax=({small:8,large:15.5})[size]??((n===1&&ratios[0]>1)?11:13);
    hs=hs.map(h=>Math.min(h,hmax));
    const tot=hs.reduce((s,h)=>s+h,0);
    const lim=bh-gap*(rows.length-1);
    if(tot>lim)hs=hs.map(h=>h*lim/tot);
    let area=0;
    rows.forEach((q,r)=>q.forEach(k=>{area+=hs[r]*hs[r]*ratios[k];}));
    if(!best||area>best.area)best={area:area,rows:rows,hs:hs};
  }
  let rows=best.rows, hs=best.hs;
  if(size==='small'&&n>1)hs=hs.map(h=>h*0.75);
  const out=new Array(n);
  let y=(bh-hs.reduce((s,h)=>s+h,0)-gap*(rows.length-1))/2;
  rows.forEach((q,r)=>{
    const h=hs[r];
    const w=q.reduce((s,k)=>s+h*ratios[k],0)+gap*(q.length-1);
    let x=(bw-w)/2;
    q.forEach(k=>{out[k]=[x+h*ratios[k]/2,y+h/2,h];x+=h*ratios[k]+gap;});
    y+=h+gap;
  });
  return out;
}
/* geometry(L,i): מחשב את מיקומי הכפולה בס"מ (x,y = מרכז, h = גובה תמונה). null אם הכפולה ריקה. */
function geometry(L,i){
  const sp=L.spreads[i];
  const fr=sp.framed.slice();
  let main=sp.main;
  if(main===null){if(!fr.length)return null;main=fr.shift();}
  const side=(sp.side==='left'||sp.side==='right')?sp.side:(STRIP[main][0]>STRIP[main][1]?'left':'right');
  const mw=ZOOM[main]?ZOOM[main][0]:21*RATIO[main];
  const x0=Math.max(mw+0.9,29), x1=RIGHT_EDGE;
  const title=(sp.title||'').trim(), cap=(sp.caption||'').trim();
  const top=(title&&fr.length)?6.6:1.7;
  const bot=(cap&&!title)?17.9:19.3;
  const flip=side==='left'?(x=>W_CM-x):(x=>x);
  const b=BORDER[(L.style&&L.style.frame)||'white']??BORDER.white;
  const framed=[];
  if(fr.length){
    const auto=rowsFor(fr.map(id=>RATIO[id]),x1-x0,bot-top,0.95,sp.size||'medium');
    fr.forEach((id,k)=>{
      const bx=sp.boxes&&sp.boxes[k];
      if(bx)framed.push({id:id,k:k,cx:bx.x,cy:bx.y,h:bx.h,manual:true,b:b});
      else framed.push({id:id,k:k,cx:flip(x0+auto[k][0]),cy:top+auto[k][1],h:auto[k][2],manual:false,b:b});
    });
  }
  const cx=flip((x0+x1)/2);
  const serif=!!(L.style&&L.style.font==='serif');
  const tp=sp.titlePos, cp=sp.captionPos;
  const g={main:main,side:side,mw:mw,framed:framed,bg:'b'+pad2(main)+'-'+side,title:null,caption:null,border:b,
    mainLeft:side==='left'?W_CM-mw:0};
  if(title){
    g.title=tp?{text:title,x:tp.x,y:tp.y,size:tp.size,manual:true}
              :{text:title,x:cx,y:fr.length?3.2:9,size:fr.length?2.9:4.2,manual:false};
  }
  if(cap){
    const sans=!serif;
    const capGeom=(y,size)=>{
      if(cp)size=cp.size;
      const base=size;
      size=Math.min(size,size*22/Math.max(1,cap.length));
      return {text:sans?cap.toUpperCase():capitalize(cap),x:cp?cp.x:cx,y:cp?cp.y:y,
        size:sans?size:size*1.6,base:base,track:sans?0.4:0,sans:sans,manual:!!cp};
    };
    g.caption=title?capGeom(fr.length?5.7:13,1.0):capGeom(fr.length?19.3:10.5,fr.length?0.95:1.4);
  }
  return g;
}
function frameBox(f){
  return {w:f.h*RATIO[f.id]+2*f.b, h:f.h+2*f.b};
}
function warningsFor(g){
  const out=[];
  if(!g)return out;
  g.framed.forEach((f,k)=>{
    const bx=frameBox(f);
    const left=f.cx-bx.w/2, right=f.cx+bx.w/2;
    if(left<FOLD&&right>FOLD)out.push('תמונה '+(f.id+1)+' נופלת על הקפל באמצע הכפולה.');
    if(left<MARGIN-0.05||right>RIGHT_EDGE+0.05)out.push('תמונה '+(f.id+1)+' יוצאת מהשוליים.');
  });
  return out;
}

/* ---------- סידור נתונים ---------- */
function emptySpread(){return {main:null,side:'auto',size:'medium',framed:[],title:'',caption:'',note:''};}
function normSpread(sp0){
  const sp=Object.assign(emptySpread(),sp0||{});
  sp.framed=Array.isArray(sp.framed)?sp.framed.slice(0,MAX_FRAMED):[];
  if(sp.main===undefined)sp.main=null;
  if(!['left','right','auto'].includes(sp.side))sp.side='auto';
  if(!SIZE_LABEL[sp.size])sp.size='medium';
  if(sp.main===null&&sp.framed.length){
    sp.main=sp.framed.shift();
    if(Array.isArray(sp.boxes))sp.boxes.shift();
  }
  if(Array.isArray(sp.boxes)){
    sp.boxes=sp.boxes.slice(0,sp.framed.length);
    while(sp.boxes.length<sp.framed.length)sp.boxes.push(null);
    if(sp.boxes.every(x=>!x))delete sp.boxes;
  }
  return sp;
}
function normalizeLayout(raw){
  const L=Object.assign({version:1,style:{},message:'',spreads:[]},clone(raw||{}));
  L.style=Object.assign({frame:'white',font:'sans'},L.style||{});
  L.message=L.message||'';
  if(!Array.isArray(L.spreads))L.spreads=[];
  L.spreads=L.spreads.slice(0,NSP_MAX).map(normSpread);
  if(!L.spreads.length)L.spreads.push(emptySpread());
  return L;
}
function locate(L,id){
  for(let i=0;i<L.spreads.length;i++){
    const sp=L.spreads[i];
    if(sp.main===id)return {i:i,role:'main',k:-1};
    const k=sp.framed.indexOf(id);
    if(k>=0)return {i:i,role:'framed',k:k};
  }
  return null;
}
function placedSet(L){
  const s=new Set();
  L.spreads.forEach(sp=>{if(sp.main!==null)s.add(sp.main);sp.framed.forEach(x=>s.add(x));});
  return s;
}

/* ---------- פעולות על טיוטה (כל אחת מחזירה {msg} או {err}) ---------- */
function removeFromSpread(sp,id){
  if(sp.main===id){
    sp.main=null;
    if(sp.framed.length){sp.main=sp.framed.shift();if(sp.boxes)sp.boxes.shift();}
  }
  const k=sp.framed.indexOf(id);
  if(k>=0){sp.framed.splice(k,1);if(sp.boxes)sp.boxes.splice(k,1);}
}
function dropFrom(L,id,exceptI){
  L.spreads.forEach((sp,i)=>{if(i!==exceptI)removeFromSpread(sp,id);});
}
function addFramed(sp,id){sp.framed.push(id);if(sp.boxes)sp.boxes.push(null);}
function opMain(L,i,id,replace){
  const sp=L.spreads[i];
  if(sp.main===id)return {err:'התמונה כבר הראשית בכפולה '+(i+1)};
  const j=sp.framed.indexOf(id);
  dropFrom(L,id,i);
  if(j>=0){sp.framed.splice(j,1);if(sp.boxes)sp.boxes.splice(j,1);}
  const old=sp.main;
  sp.main=id;
  let msg='התמונה נבחרה כראשית לכפולה '+(i+1);
  if(old!==null){
    if(!replace&&sp.framed.length<MAX_FRAMED){
      if(j>=0){sp.framed.splice(j,0,old);if(sp.boxes)sp.boxes.splice(j,0,null);}
      else addFramed(sp,old);
      msg='התמונה הקודמת עברה למסגרת';
    }else msg='התמונה הקודמת חזרה למגש';
  }
  return {msg:msg};
}
function opAddFramed(L,i,id){
  const sp=L.spreads[i];
  if(sp.main===id||sp.framed.indexOf(id)>=0)return {err:'התמונה כבר נמצאת בכפולה הזאת'};
  if(sp.main===null){dropFrom(L,id,i);sp.main=id;return {msg:'התמונה נכנסה כראשית לכפולה'};}
  if(sp.framed.length>=MAX_FRAMED)return {err:'בכפולה כבר '+MAX_FRAMED+' תמונות במסגרת. אפשר להוציא אחת קודם'};
  dropFrom(L,id,i);
  addFramed(sp,id);
  return {msg:'התמונה נוספה למסגרת'};
}
function opReplaceFramed(L,i,k,id){
  const sp=L.spreads[i];
  if(sp.main===id)return {err:'התמונה כבר הראשית בכפולה'};
  const j=sp.framed.indexOf(id);
  if(j===k)return {err:'התמונה כבר במקום הזה'};
  if(j>=0){
    const t=sp.framed[j];sp.framed[j]=sp.framed[k];sp.framed[k]=t;
    if(sp.boxes){const u=sp.boxes[j];sp.boxes[j]=sp.boxes[k];sp.boxes[k]=u;}
    return {msg:'שתי התמונות הוחלפו ביניהן'};
  }
  dropFrom(L,id,i);
  sp.framed[k]=id;
  return {msg:'התמונה הוחלפה. הקודמת חזרה למגש'};
}
function opRemoveFramed(L,i,k){
  const sp=L.spreads[i];
  sp.framed.splice(k,1);
  if(sp.boxes)sp.boxes.splice(k,1);
  return {msg:'התמונה הוצאה מהמסגרת וחזרה למגש'};
}
function opClearMain(L,i){
  L.spreads[i].main=null;
  return {msg:'התמונה הראשית חזרה למגש'};
}
function opSpreadAdd(L,at){
  if(L.spreads.length>=NSP_MAX)return {err:'אי אפשר ליותר מ-'+NSP_MAX+' כפולות'};
  L.spreads.splice(at,0,emptySpread());
  return {msg:'נוספה כפולה ריקה'};
}
function opSpreadRemove(L,i){
  if(L.spreads.length<=1)return {err:'חייבת להישאר לפחות כפולה אחת'};
  L.spreads.splice(i,1);
  return {msg:'הכפולה הוסרה. התמונות שבה חזרו למגש'};
}
function opSpreadMove(L,from,to){
  if(to<0||to>=L.spreads.length||from===to)return {};
  const sp=L.spreads.splice(from,1)[0];
  L.spreads.splice(to,0,sp);
  return {};
}

/* ---------- ביטול / חזרה, ושמירה ---------- */
function mutate(label,fn){
  if(S.viewing){toast('את רואה גרסה ישנה. לחצי על "חזרה לעבודה" כדי לשנות.');return false;}
  const before=JSON.stringify(S.layout);
  const next=clone(S.layout);
  const res=fn(next)||{};
  if(res.err){toast(res.err);return false;}
  next.spreads=next.spreads.map(normSpread);
  if(JSON.stringify(next)===before)return false;
  const wk=weakFix(next,JSON.parse(before));
  S.undo.push({label:label,before:before});
  if(S.undo.length>100)S.undo.shift();
  S.redo=[];
  S.layout=next;
  S.chatUndo=null;
  hideNotice();
  markDirty();
  renderAll();
  if(wk.stuck)notice('התמונה הזאת יפה יותר במסגרת',[{label:'ביטול',fn:doUndo}]);
  else if(wk.msg||res.msg)toast(wk.msg||res.msg);
  return true;
}
// כשתמונה הופכת לגדולה בצירוף חלש: עוברים לצד השני אם הוא טוב, אחרת מסמנים.
function weakFix(next,prev){
  const out={msg:'',stuck:false};
  next.spreads.forEach((sp,i)=>{
    const old=prev.spreads[i];
    if(sp.main===null||!old)return;
    if(old.main===sp.main&&old.side===sp.side)return;
    const side=(sp.side==='left'||sp.side==='right')?sp.side:(STRIP[sp.main][0]>STRIP[sp.main][1]?'left':'right');
    if(!WEAK[pad2(sp.main)+'-'+side])return;
    const other=side==='left'?'right':'left';
    if(!WEAK[pad2(sp.main)+'-'+other]){sp.side=other;out.msg='הכפולה עברה לצד שמתאים יותר לתמונה';}
    else out.stuck=true;
  });
  return out;
}
function doUndo(){
  if(S.viewing||!S.undo.length)return;
  const u=S.undo.pop();
  S.redo.push({label:u.label,before:JSON.stringify(S.layout)});
  S.layout=JSON.parse(u.before);
  S.sel=null;
  markDirty();
  renderAll();
  toast('בוטל: '+u.label);
}
function doRedo(){
  if(S.viewing||!S.redo.length)return;
  const u=S.redo.pop();
  S.undo.push({label:u.label,before:JSON.stringify(S.layout)});
  S.layout=JSON.parse(u.before);
  S.sel=null;
  markDirty();
  renderAll();
  toast('בוצע שוב: '+u.label);
}
function markDirty(){
  S.dirty=true;
  saveDraft();
  setSave('pending');
  clearTimeout(S.saveTimer);
  S.saveTimer=setTimeout(flush,900);
}
function saveDraft(){
  try{localStorage.setItem('album-draft',JSON.stringify({rev:S.rev,layout:S.layout}));}catch(e){}
}
function setSave(kind){
  const t={saved:'נשמר',saving:'שומר…',pending:'שומר…',offline:'אין חיבור, ננסה שוב',error:'לא נשמר, ננסה שוב'}[kind]||'';
  const node=$('#saveState');
  node.textContent=t;
  node.dataset.kind=kind;
}
async function flush(){
  clearTimeout(S.saveTimer);
  if(!S.dirty||S.viewing||!S.layout)return true;
  if(S.sending)return false;
  S.sending=true;
  setSave('saving');
  const snap=JSON.stringify(S.layout);
  let ok=false;
  try{
    const r=await api('save',{rev:S.rev,layout:JSON.parse(snap)});
    if(r&&typeof r.rev==='number'){
      S.rev=r.rev;
      S.saved=snap;
      S.dirty=JSON.stringify(S.layout)!==snap;
      if(!S.dirty){try{localStorage.removeItem('album-draft');}catch(e){}}
      else saveDraft();
      setSave(S.dirty?'pending':'saved');
      ok=true;
    }else if(r&&r.err==='conflict'){
      S.sending=false;
      await resolveConflict();
      return true;
    }else{
      setSave('error');
    }
  }catch(e){
    if(!S.gate){setSave('offline');clearTimeout(S.retryTimer);S.retryTimer=setTimeout(flush,4000);}
  }finally{
    S.sending=false;
  }
  if(ok&&S.dirty)S.saveTimer=setTimeout(flush,900);
  return ok;
}
async function resolveConflict(){
  try{localStorage.setItem('album-local-copy',JSON.stringify({at:Date.now(),layout:S.layout}));}catch(e){}
  try{
    const st=await api('state',{rev:-1,after:S.lastId});
    absorbMsgs(st.msgs||[]);
    S.rev=st.rev;
    S.layout=normalizeLayout(st.layout);
    S.saved=JSON.stringify(S.layout);
    S.dirty=false;
    S.undo=[];S.redo=[];
    try{localStorage.removeItem('album-draft');}catch(e){}
    setSave('saved');
    renderAll();
    notice('הייתה גרסה חדשה מהמחשב, ולכן טענתי אותה. השינויים שלך לא אבדו.',[
      {label:'שחזור השינויים שלי',fn:restoreLocalCopy}
    ]);
  }catch(e){setSave('offline');}
}
function restoreLocalCopy(){
  let copy=null;
  try{copy=JSON.parse(localStorage.getItem('album-local-copy')||'null');}catch(e){}
  if(!copy||!copy.layout){toast('אין גרסה מקומית לשחזור.');return;}
  S.layout=normalizeLayout(copy.layout);
  S.undo=[];S.redo=[];
  hideNotice();
  markDirty();
  renderAll();
  toast('השינויים המקומיים שוחזרו.');
}

/* ---------- הודעות, עדכון מהשרת ---------- */
function absorbMsgs(list){
  const sig=JSON.stringify(list.map(m=>[m.id,m.done,m.body]));
  if(sig===S.msgSig)return;
  S.msgSig=sig;
  S.msgs=list.slice().sort((a,b)=>a.id-b.id);
  S.lastId=S.msgs.length?S.msgs[S.msgs.length-1].id:S.lastId;
  let fresh=0;
  S.msgs.forEach(m=>{
    if(m.who==='claude'&&m.id>S.seenClaude){fresh++;S.seenClaude=m.id;}
  });
  if(fresh&&S.tab!=='chat'){S.unread+=fresh;}
  renderChat();
  renderTop();
}
function applyServerLayout(rev,layout){
  const prev=JSON.stringify(S.layout);
  const next=normalizeLayout(layout);
  const diff=[];
  const old=JSON.parse(prev);
  next.spreads.forEach((sp,i)=>{
    if(!old.spreads[i]||JSON.stringify(old.spreads[i])!==JSON.stringify(sp))diff.push(i);
  });
  S.layout=next;
  S.rev=rev;
  S.saved=JSON.stringify(next);
  S.dirty=false;
  S.undo=[];S.redo=[];
  try{localStorage.removeItem('album-draft');}catch(e){}
  S.highlight=new Set(diff);
  if(diff.length){
    S.chatUndo={layout:prev};
    setTimeout(()=>{S.highlight=new Set();repaint();},15000);
    notice('קלוד עדכן את האלבום. הכפולות ששונו מסומנות.',[
      {label:'ביטול השינוי',fn:undoChatChange}
    ]);
  }
  setSave('saved');
  renderAll();
}
function undoChatChange(){
  if(!S.chatUndo)return;
  const target=JSON.parse(S.chatUndo.layout);
  S.chatUndo=null;
  S.layout=normalizeLayout(target);
  S.highlight=new Set();
  hideNotice();
  markDirty();
  renderAll();
  toast('השינוי של קלוד בוטל.');
}
async function poll(){
  clearTimeout(S.pollTimer);
  if(document.hidden||!S.layout||S.polling)return;
  S.polling=true;
  try{
    const st=await api('state',{rev:S.rev,after:0});
    S.alive=st.alive;
    S.status=st.status||'idle';
    absorbMsgs(st.msgs||[]);
    if(st.layout&&!S.sending){
      if(S.dirty)flush();
      else applyServerLayout(st.rev,st.layout);
    }
    renderTop();
  }catch(e){
    if(!S.gate)setSave('offline');
  }finally{
    S.polling=false;
  }
  if(S.gate||document.hidden)return;
  const busy=S.status!=='idle'||S.msgs.some(m=>m.who==='user'&&!m.done);
  S.pollTimer=setTimeout(poll,busy?3000:20000);
}

/* ---------- תמונות: שרת, מטמון, תצוגה ---------- */
const IMG=new Map();
const TAGS={};
const PENDING=new Set();
let DBP=null;
function idb(){
  if(!DBP)DBP=new Promise((res,rej)=>{
    if(!window.indexedDB)return rej(new Error('no idb'));
    const r=indexedDB.open('album-local',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('pics');
    r.onsuccess=()=>res(r.result);
    r.onerror=()=>rej(r.error);
  });
  return DBP;
}
async function idbGet(key){
  try{
    const d=await idb();
    return await new Promise((res,rej)=>{
      const q=d.transaction('pics').objectStore('pics').get(key);
      q.onsuccess=()=>res(q.result||null);
      q.onerror=()=>rej(q.error);
    });
  }catch(e){return null;}
}
function b64Url(b64){
  const bin=atob(b64);
  const u8=new Uint8Array(bin.length);
  for(let k=0;k<bin.length;k++)u8[k]=bin.charCodeAt(k);
  return URL.createObjectURL(new Blob([u8],{type:'image/jpeg'}));
}
function setImg(name,b64){
  if(IMG.has(name))return;
  IMG.set(name,b64Url(b64));
  repaint();
}
async function ensurePics(names){
  const want=names.filter(n=>TAGS[n]!==undefined&&!IMG.has(n)&&!PENDING.has(n));
  if(!want.length)return;
  const missing=[];
  const got=await Promise.all(want.map(async n=>({n:n,b:await idbGet(n+'|'+TAGS[n])})));
  got.forEach(x=>{if(x.b)setImg(x.n,x.b);else missing.push(x.n);});
  if(missing.length&&!S.packAsked)askPack('חלק מהתמונות לא נמצאו במכשיר. בחרי שוב את קובץ התמונות.');
}
/* התמונות נקראות רק מקובץ שנמצא במכשיר, ונשמרות בדפדפן הזה. הן לא עוברות ברשת. */
function askPack(msg){
  S.packAsked=true;
  $('#packNote').textContent=msg||'';
  $('#pack').hidden=false;
}
async function readPack(file){
  const note=$('#packNote'),btn=$('#packBtn');
  note.textContent='טוענת את התמונות…';btn.disabled=true;
  try{
    const j=JSON.parse(await file.text());
    const names=Object.keys(j.pics||{}).filter(n=>/^([pt]\d\d|b\d\d-(left|right))$/.test(n)&&typeof j.pics[n]==='string');
    if(j.kind!=='album-pics'||!names.length)throw new Error('format');
    const tag=String(j.tag||'1'),idx={};
    names.forEach(n=>{idx[n]=tag;});
    try{
      const d=await idb();
      await new Promise((res,rej)=>{
        const t=d.transaction('pics','readwrite'),o=t.objectStore('pics');
        o.clear();names.forEach(n=>o.put(j.pics[n],n+'|'+tag));o.put(idx,'pack-index');
        t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error);
      });
      if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    }catch(e){toast('הדפדפן לא שומר את התמונות. בפעם הבאה צריך לבחור שוב את הקובץ.');}
    IMG.forEach(u=>URL.revokeObjectURL(u));IMG.clear();
    Object.keys(TAGS).forEach(n=>delete TAGS[n]);Object.assign(TAGS,idx);
    names.forEach(n=>setImg(n,j.pics[n]));
    $('#pack').hidden=true;S.packAsked=false;repaint();maybeIntro();
  }catch(e){
    note.textContent='זה לא קובץ התמונות של האלבום. בחרי את הקובץ שקיבלת.';
  }
  btn.disabled=false;
}
function maybeIntro(){
  try{if(!localStorage.getItem('album-intro-done'))openIntro();}catch(e){}
}
function imgFor(id){return IMG.get('p'+pad2(id))||IMG.get('t'+pad2(id))||'';}
function thumbFor(id){return IMG.get('t'+pad2(id))||IMG.get('p'+pad2(id))||'';}
function currentLayout(){return S.viewing||S.layout;}
let repaintQ=false;
function repaint(){
  if(repaintQ)return;
  repaintQ=true;
  requestAnimationFrame(()=>{
    repaintQ=false;
    if(!S.layout)return;
    if(!S.drag)renderStage();
    renderStrip();
    renderTray();
  });
}
async function loadImages(){
  const idx=await idbGet('pack-index');
  if(!idx){askPack('');return;}
  Object.assign(TAGS,idx);
  maybeIntro();
  const L=S.layout;
  const cur=geometry(L,S.spread);
  const first=cur?[cur.bg]:[];
  const thumbs=[];
  for(let n=0;n<NIMG;n++)thumbs.push('t'+pad2(n));
  const bgs=[];
  L.spreads.forEach((sp,i)=>{const g=geometry(L,i);if(g&&bgs.indexOf(g.bg)<0)bgs.push(g.bg);});
  await ensurePics(first.concat(thumbs,bgs));
  if(cur)await ensurePics(['p'+pad2(cur.main)].concat(cur.framed.map(f=>'p'+pad2(f.id))));
  repaint();
}

/* ---------- תצוגה: כפולה ---------- */
function setPos(node,cx,cy,w,h){
  node.style.left=pct(cx,W_CM);
  node.style.top=pct(cy,H_CM);
  if(w!==undefined)node.style.width=pct(w,W_CM);
  if(h!==undefined)node.style.height=pct(h,H_CM);
}
function frameEl(f,k,sel,warn){
  const bx=frameBox(f);
  const node=el('div',{class:'item'+(sel?' sel':'')+(warn?' warn':''),'data-kind':'frame','data-k':k,style:{'--b':f.b}},
    imgFor(f.id)?el('img',{src:imgFor(f.id),alt:'תמונה '+(f.id+1),draggable:'false'}):el('span'));
  setPos(node,f.cx,f.cy,bx.w,bx.h);
  return node;
}
function drawSpread(host,L,i,editable){
  host.replaceChildren();
  const g=geometry(L,i);
  const sel=editable?S.sel:null;
  host.classList.toggle('is-empty',!g);
  if(!g){
    host.append(el('p',{class:'empty-hint',text:editable?'גררי לכאן תמונה':'כפולה ריקה'}));
    if(editable)host.append(el('div',{class:'guides'}),el('div',{class:'zones'}));
    return;
  }
  const bg=IMG.get(g.bg);
  if(bg){
    host.append(el('img',{class:'bg',src:bg,alt:''}));
  }else{
    const t=thumbFor(g.main);
    host.append(el('div',{class:'bg bg-wait',style:t?{backgroundImage:'url("'+t+'")'}:{}}));
    const fm=el('img',{class:'fallback-main',src:t||undefined,alt:'',style:{left:pct(g.mainLeft,W_CM),width:pct(g.mw,W_CM)}});
    host.append(fm);
  }
  if(editable){
    host.append(el('div',{class:'fold'}));
    host.append(el('div',{class:'hit','data-kind':'main',style:{left:pct(g.mainLeft,W_CM),width:pct(g.mw,W_CM)}}));
  }
  g.framed.forEach((f,k)=>{
    const warn=warningsFor(g).some(w=>w.indexOf('תמונה '+(f.id+1)+' ')===0);
    const node=frameEl(f,k,sel&&sel.kind==='frame'&&sel.k===k,warn);
    if(S.highlight.has(i))node.classList.add('changed');
    host.append(node);
  });
  if(g.title){
    const node=el('div',{class:'txt title'+(sel&&sel.kind==='title'?' sel':''),'data-kind':'title',style:{'--fs':g.title.size}},g.title.text);
    setPos(node,g.title.x,g.title.y);
    host.append(node);
  }
  if(g.caption){
    const c=g.caption;
    const node=el('div',{class:'txt cap'+(c.sans?'':' serif')+(sel&&sel.kind==='caption'?' sel':''),'data-kind':'caption',style:{'--fs':c.size}},c.text);
    setPos(node,c.x,c.y);
    host.append(node);
  }
  if(editable){
    host.append(el('div',{class:'guides'}),el('div',{class:'zones'}));
    if(sel&&sel.kind==='frame'&&g.framed[sel.k]){
      const f=g.framed[sel.k];
      const bx=frameBox(f);
      [[-1,1,'sw'],[1,1,'se']].forEach(c=>{
        const hx=f.cx+c[0]*bx.w/2, hy=f.cy+c[1]*bx.h/2;
        const hd=el('span',{class:'handle','data-handle':c[2],'aria-hidden':'true',style:{left:pct(hx,W_CM),top:pct(hy,H_CM)}});
        host.append(hd);
      });
    }
  }
}
function renderStage(){
  const host=$('#stage');
  const L=currentLayout();
  const i=clamp(S.spread,0,L.spreads.length-1);
  const editable=!S.viewing;
  drawSpread(host,L,i,editable);
  host.classList.toggle('viewing',!!S.viewing);
  const g=geometry(L,i);
  const w=warningsFor(g);
  let hint=w.join(' ');
  if(!g)hint=editable?'כפולה ריקה. לא תופיע באלבום עד שתוסיפי לה תמונה.':'';
  if(S.viewing)hint='את רואה גרסה ישנה מ-'+S.viewingAt+'. אפשר לצפות, ולשחזר אותה.';
  $('#stageHint').textContent=hint;
  $('#spreadLabel').textContent='כפולה '+(i+1)+' · עמודים '+(2*i+1)+'–'+(2*i+2);
  renderFloat();
}
function renderFloat(){
  const host=$('#floatHost');
  host.replaceChildren();
  if(!S.sel||S.viewing)return;
  const stage=$('#stage');
  const target=stage.querySelector('[data-kind="'+S.sel.kind+'"]'+(S.sel.k!==null&&S.sel.k!==undefined?'[data-k="'+S.sel.k+'"]':''));
  if(!target)return;
  const L=S.layout, i=S.spread, g=geometry(L,i);
  const btns=[];
  const kind=S.sel.kind;
  if(kind==='frame'){
    const k=S.sel.k;
    btns.push(el('button',{type:'button',class:'btn-small',title:'הפוך לתמונה הגדולה',onclick:()=>mutate('הפיכה לתמונה הגדולה',L2=>opMain(L2,i,g.framed[k].id,false))},icon('big'),'הפוך לגדולה'));
    btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>openPicker('החלפת תמונה בכפולה '+(i+1),id=>mutate('החלפה',L2=>opReplaceFramed(L2,i,k,id)))},icon('swap'),'החלפה'));
    if(g.framed[k].manual)btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>mutate('איפוס מיקום',L2=>{const s=L2.spreads[i];if(s.boxes)s.boxes[k]=null;})},icon('reset'),'איפוס מיקום'));
    btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>mutate('הוצאה ממסגרת',L2=>opRemoveFramed(L2,i,k))},icon('trash'),'הוצאה'));
  }else if(kind==='main'){
    btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>openPicker('החלפת התמונה הגדולה',id=>mutate('החלפת ראשית',L2=>opMain(L2,i,id,true)))},icon('swap'),'החלפה'));
    btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>mutate('הוצאה מהכפולה',L2=>opClearMain(L2,i))},icon('trash'),'הוצאה'));
  }else{
    btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>editText(kind)},icon('pencil'),'שינוי'));
    const field=kind==='title'?'titlePos':'captionPos';
    if(g[kind]&&g[kind].manual)btns.push(el('button',{type:'button',class:'btn-small',onclick:()=>mutate('איפוס מיקום',L2=>{delete L2.spreads[i][field];})},icon('reset'),'איפוס מיקום'));
  }
  const wrap=$('#stageWrap').getBoundingClientRect();
  const r=target.getBoundingClientRect();
  let top=r.top-wrap.top-12;
  const above=top>48;
  if(!above)top=r.bottom-wrap.top+12;
  const bar=el('div',{class:'floatbar',role:'toolbar','aria-label':'פעולות על הבחירה',style:{left:(r.left-wrap.left+r.width/2)+'px',top:top+'px',transform:above?'translate(-50%,-100%)':'translate(-50%,0)'}},btns);
  host.append(bar);
}
function editText(kind){
  const stage=$('#stage');
  const node=stage.querySelector('[data-kind="'+kind+'"]');
  if(!node||S.viewing)return;
  const g=geometry(S.layout,S.spread);
  const cur=kind==='title'?g.title.text:g.caption.text;
  const raw=kind==='title'?(S.layout.spreads[S.spread].title||''):(S.layout.spreads[S.spread].caption||'');
  const input=el('input',{type:'text',class:'inline-edit',dir:'ltr',maxlength:'80',value:raw||cur,'aria-label':kind==='title'?'כותרת הכפולה':'כיתוב הכפולה'});
  input.style.left=node.style.left;
  input.style.top=node.style.top;
  stage.append(input);
  input.focus();
  input.select();
  let done=false;
  const commit=(keep)=>{
    if(done)return;
    done=true;
    const val=input.value.trim();
    input.remove();
    if(!keep)return;
    const i=S.spread;
    if(kind==='title')mutate('שינוי כותרת',L2=>{L2.spreads[i].title=val;});
    else mutate('שינוי כיתוב',L2=>{L2.spreads[i].caption=val;});
  };
  input.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();commit(true);}
    if(e.key==='Escape'){e.preventDefault();commit(false);}
  });
  input.addEventListener('blur',()=>commit(true));
}

/* ---------- גרירה וגודל על הכפולה ---------- */
function snapFor(d,cx,cy){
  const g=geometry(S.layout,S.spread);
  const isF=d.kind==='frame';
  const half=isF?frameBox({h:d.cur.h,id:d.id,b:d.b}):{w:0,h:0};
  const hw=half.w/2, hh=half.h/2;
  const xT=[MARGIN,FOLD,RIGHT_EDGE], yT=[MARGIN,10.5,H_CM-MARGIN];
  g.framed.forEach((f,k)=>{
    if(k===d.k)return;
    const bx=frameBox(f);
    xT.push(f.cx-bx.w/2,f.cx,f.cx+bx.w/2);
    yT.push(f.cy-bx.h/2,f.cy,f.cy+bx.h/2);
  });
  let bx=null, by=null;
  [cx-hw,cx,cx+hw].forEach(e=>xT.forEach(t=>{const df=t-e;if(Math.abs(df)<SNAP_CM&&(!bx||Math.abs(df)<Math.abs(bx.d)))bx={d:df,t:t};}));
  [cy-hh,cy,cy+hh].forEach(e=>yT.forEach(t=>{const df=t-e;if(Math.abs(df)<SNAP_CM&&(!by||Math.abs(df)<Math.abs(by.d)))by={d:df,t:t};}));
  const guides=[];
  if(bx){cx+=bx.d;guides.push({axis:'x',pos:bx.t});}
  if(by){cy+=by.d;guides.push({axis:'y',pos:by.t});}
  return {cx:cx,cy:cy,guides:guides};
}
function showGuides(list){
  const host=$('#stage .guides');
  if(!host)return;
  host.replaceChildren();
  list.forEach(gd=>{
    host.append(gd.axis==='x'?el('div',{class:'guide v',style:{left:pct(gd.pos,W_CM)}}):el('div',{class:'guide h',style:{top:pct(gd.pos,H_CM)}}));
  });
}
function onStageDown(e){
  if(S.viewing||e.button!==0)return;
  const handle=e.target.closest('[data-handle]');
  const hit=e.target.closest('[data-kind]');
  if(!handle&&!hit){
    if(S.sel){S.sel=null;renderStage();}
    return;
  }
  const i=S.spread;
  const g=geometry(S.layout,i);
  let kind,k=null;
  if(handle){
    if(!S.sel||S.sel.kind!=='frame')return;
    kind='frame';k=S.sel.k;
  }else{
    kind=hit.getAttribute('data-kind');
    if(hit.hasAttribute('data-k'))k=Number(hit.getAttribute('data-k'));
  }
  e.preventDefault();
  S.sel={kind:kind,k:k};
  if(kind==='main'){renderStage();return;}
  const stage=$('#stage');
  const rect=stage.getBoundingClientRect();
  let orig,id=null,b=0,size=null;
  if(kind==='frame'){const f=g.framed[k];orig={cx:f.cx,cy:f.cy,h:f.h};id=f.id;b=f.b;}
  else if(kind==='title'){orig={cx:g.title.x,cy:g.title.y};size=g.title.size;}
  else {orig={cx:g.caption.x,cy:g.caption.y};size=g.caption.base;}
  S.drag={kind:kind,k:k,mode:handle?'resize':'move',sx:e.clientX,sy:e.clientY,ppc:rect.width/W_CM,orig:orig,cur:Object.assign({},orig),moved:false,id:id,b:b,size:size,i:i,
    node:stage.querySelector('[data-kind="'+kind+'"]'+(k!==null?'[data-k="'+k+'"]':''))};
  window.addEventListener('pointermove',onDragMove);
  window.addEventListener('pointerup',onDragEnd);
  window.addEventListener('pointercancel',onDragEnd);
}
function onDragMove(e){
  const d=S.drag;
  if(!d)return;
  const dxp=e.clientX-d.sx, dyp=e.clientY-d.sy;
  if(!d.moved&&Math.hypot(dxp,dyp)<3)return;
  d.moved=true;
  if(d.mode==='move'){
    const dx=dxp/d.ppc, dy=dyp/d.ppc;
    const s=snapFor(d,d.orig.cx+dx,d.orig.cy+dy);
    d.cur={cx:clamp(s.cx,0,W_CM),cy:clamp(s.cy,0,H_CM),h:d.orig.h};
    showGuides(s.guides);
  }else{
    const dy=dyp/d.ppc;
    d.cur={cx:d.orig.cx,cy:d.orig.cy,h:clamp(d.orig.h+2*dy,1.2,19)};
  }
  if(!d.node)return;
  if(d.kind==='frame'){
    const bx=frameBox({h:d.cur.h,id:d.id,b:d.b});
    setPos(d.node,d.cur.cx,d.cur.cy,bx.w,bx.h);
  }else setPos(d.node,d.cur.cx,d.cur.cy);
}
function onDragEnd(){
  window.removeEventListener('pointermove',onDragMove);
  window.removeEventListener('pointerup',onDragEnd);
  window.removeEventListener('pointercancel',onDragEnd);
  const d=S.drag;
  S.drag=null;
  showGuides([]);
  if(!d)return;
  if(!d.moved){renderStage();return;}
  const c=d.cur, i=d.i;
  if(d.kind==='frame'){
    mutate(d.mode==='resize'?'שינוי גודל תמונה':'הזזת תמונה',L2=>{
      const sp=L2.spreads[i];
      if(!sp.boxes)sp.boxes=sp.framed.map(()=>null);
      sp.boxes[d.k]={x:r2(c.cx),y:r2(c.cy),h:r2(c.h)};
    });
  }else if(d.kind==='title'){
    mutate('הזזת כותרת',L2=>{L2.spreads[i].titlePos={x:r2(c.cx),y:r2(c.cy),size:d.size};});
  }else{
    mutate('הזזת כיתוב',L2=>{L2.spreads[i].captionPos={x:r2(c.cx),y:r2(c.cy),size:d.size};});
  }
}
function arrowKey(e){
  if(!S.sel||S.viewing)return;
  const t=e.target;
  if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;
  const step=e.shiftKey?0.5:0.1;
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(e.key==='Delete'||e.key==='Backspace'){
    if(S.sel.kind==='frame'){e.preventDefault();const k=S.sel.k;S.sel=null;mutate('הוצאה ממסגרת',L2=>opRemoveFramed(L2,S.spread,k));}
    return;
  }
  if(e.key==='Escape'){S.sel=null;renderStage();return;}
  if(!dir)return;
  e.preventDefault();
  const i=S.spread, g=geometry(S.layout,i);
  const kind=S.sel.kind;
  if(kind==='main')return;
  let cx,cy,h=null,f=null;
  if(kind==='frame'){f=g.framed[S.sel.k];cx=f.cx;cy=f.cy;h=f.h;}
  else if(kind==='title'){cx=g.title.x;cy=g.title.y;}
  else {cx=g.caption.x;cy=g.caption.y;}
  cx=clamp(cx+dir[0]*step,0,W_CM);cy=clamp(cy+dir[1]*step,0,H_CM);
  const k=S.sel.k;
  if(kind==='frame')mutate('הזזה',L2=>{const sp=L2.spreads[i];if(!sp.boxes)sp.boxes=sp.framed.map(()=>null);sp.boxes[k]={x:r2(cx),y:r2(cy),h:r2(h)};});
  else if(kind==='title')mutate('הזזה',L2=>{L2.spreads[i].titlePos={x:r2(cx),y:r2(cy),size:g.title.size};});
  else mutate('הזזה',L2=>{L2.spreads[i].captionPos={x:r2(cx),y:r2(cy),size:g.caption.base};});
}

/* ---------- גרירה מהמגש לכפולה ---------- */
function dropZone(e){
  const g=geometry(S.layout,S.spread);
  const host=$('#stage');
  const r=host.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*W_CM, y=(e.clientY-r.top)/r.height*H_CM;
  if(!g)return {type:'add'};
  for(const f of g.framed){
    const bx=frameBox(f);
    if(Math.abs(x-f.cx)<=bx.w/2&&Math.abs(y-f.cy)<=bx.h/2)return {type:'replace',k:f.k};
  }
  if(x>=g.mainLeft&&x<=g.mainLeft+g.mw)return {type:'promote'};
  return {type:'add'};
}
function drawZones(z){
  const host=$('#stage .zones');
  if(!host)return;
  host.replaceChildren();
  if(!z){return;}
  const g=geometry(S.layout,S.spread);
  let label='',rect=null;
  if(z.type==='promote'){label='הפוך לתמונה הגדולה';rect={l:g.mainLeft,t:0,w:g.mw,h:H_CM};}
  else if(z.type==='replace'){const f=g.framed[z.k];const bx=frameBox(f);label='החלפה של התמונה';rect={l:f.cx-bx.w/2,t:f.cy-bx.h/2,w:bx.w,h:bx.h};}
  else{label='הוספה למסגרת';const left=g.side==='left';rect={l:left?0:g.mw,t:0,w:W_CM-g.mw,h:H_CM};}
  host.append(el('div',{class:'zone-box z-'+z.type,style:{left:pct(rect.l,W_CM),top:pct(rect.t,H_CM),width:pct(rect.w,W_CM),height:pct(rect.h,H_CM)}}));
  host.append(el('div',{class:'zone-label',text:label}));
}
function setupDrop(){
  const host=$('#stage');
  host.addEventListener('dragover',e=>{
    if(S.viewing||!e.dataTransfer||!Array.from(e.dataTransfer.types).includes('application/x-album-img'))return;
    e.preventDefault();
    e.dataTransfer.dropEffect='copy';
    const z=dropZone(e);
    const same=S.dz&&JSON.stringify(S.dz)===JSON.stringify(z);
    if(!same){S.dz=z;drawZones(z);}
  });
  host.addEventListener('dragleave',e=>{
    if(!host.contains(e.relatedTarget)){S.dz=null;drawZones(null);}
  });
  host.addEventListener('drop',e=>{
    if(S.viewing)return;
    const id=Number(e.dataTransfer.getData('application/x-album-img'));
    e.preventDefault();
    const z=S.dz||dropZone(e);
    S.dz=null;
    drawZones(null);
    if(isNaN(id))return;
    const i=S.spread;
    if(z.type==='promote')mutate('הפיכה לתמונה הגדולה',L2=>opMain(L2,i,id,false));
    else if(z.type==='replace')mutate('החלפה',L2=>opReplaceFramed(L2,i,z.k,id));
    else mutate('הוספה למסגרת',L2=>opAddFramed(L2,i,id));
  });
}

/* ---------- רצועת הכפולות ---------- */
function renderStrip(){
  const box=$('#strip');
  box.replaceChildren();
  const L=currentLayout();
  L.spreads.forEach((sp,i)=>{
    const g=geometry(L,i);
    const bg=g?IMG.get(g.bg):null;
    const cls='sp-thumb'+(i===S.spread?' cur':'')+(!S.viewing&&S.highlight.has(i)?' changed':'');
    const node=el('button',{type:'button',class:cls,draggable:S.viewing?undefined:'true','data-i':i,'aria-label':'כפולה '+(i+1)+', עמודים '+(2*i+1)+' ו-'+(2*i+2),'aria-current':i===S.spread?'true':undefined,
      onclick:()=>setSpread(i),
      ondragstart:e=>{e.dataTransfer.setData('application/x-album-spread',String(i));e.dataTransfer.effectAllowed='move';},
      ondragover:e=>{if(Array.from(e.dataTransfer.types).includes('application/x-album-spread')){e.preventDefault();}},
      ondrop:e=>{
        const from=Number(e.dataTransfer.getData('application/x-album-spread'));
        if(isNaN(from))return;
        e.preventDefault();
        if(from!==i)mutate('סדר כפולות',L2=>opSpreadMove(L2,from,i));
        S.spread=i;
      }},
      bg?el('img',{src:bg,alt:''}):el('span',{class:'sp-empty'}),
      el('span',{class:'sp-num',text:String(i+1)}));
    box.append(node);
  });
}
function setSpread(i){
  const n=currentLayout().spreads.length;
  S.spread=clamp(i,0,n-1);
  S.sel=null;
  renderAll();
  const cur=$('#strip .sp-thumb.cur');
  if(cur)cur.scrollIntoView({block:'nearest',inline:'nearest'});
}

/* ---------- מגש התמונות ---------- */
function tileFor(id,onclick,draggable){
  const loc=locate(currentLayout(),id);
  const thumb=thumbFor(id);
  const node=el('button',{type:'button',class:'tile'+(loc?'':' free'),'data-img':id,draggable:draggable?'true':undefined,
    'aria-label':'תמונה '+(id+1)+(loc?', בכפולה '+(loc.i+1):', לא באלבום'),
    onclick:()=>onclick(id),
    ondragstart:e=>{
      e.dataTransfer.setData('application/x-album-img',String(id));
      e.dataTransfer.setData('text/plain',String(id));
      e.dataTransfer.effectAllowed='copy';
      document.body.classList.add('dragging-img');
    },
    ondragend:()=>{document.body.classList.remove('dragging-img');S.dz=null;drawZones(null);}
  },
    thumb?el('img',{src:thumb,alt:''}):el('span',{class:'ph'}),
    el('span',{class:'num',text:String(id+1)}),
    el('span',{class:'loc',text:loc?'כפולה '+(loc.i+1):'לא באלבום'}));
  return node;
}
function renderTray(){
  const box=$('#tray');
  if(!box||!S.layout)return;
  box.replaceChildren();
  const placed=placedSet(currentLayout());
  let free=0;
  for(let id=0;id<NIMG;id++){
    if(!placed.has(id))free++;
    if(S.onlyFree&&placed.has(id))continue;
    box.append(tileFor(id,openImage,true));
  }
  $('#freeCount').textContent='לא באלבום: '+free;
}
function openImage(id){
  const L=S.layout;
  const loc=locate(L,id);
  const body=el('div',{class:'img-dialog'});
  const big=imgFor(id);
  body.append(big?el('img',{class:'big',src:big,alt:'תמונה '+(id+1)}):el('p',{class:'muted',text:'התמונה נטענת…'}));
  body.append(el('p',{class:'muted',text:loc?(loc.role==='main'?'ראשית':'במסגרת')+' בכפולה '+(loc.i+1):'לא נמצאת כרגע באלבום'}));
  const sel=el('select',{'aria-label':'בחירת כפולה'});
  L.spreads.forEach((sp,i)=>sel.append(el('option',{value:String(i),text:'כפולה '+(i+1)+' (עמודים '+(2*i+1)+'–'+(2*i+2)+')'})));
  sel.value=String(S.spread);
  const actions=el('div',{class:'stack'});
  const paint=()=>{
    actions.replaceChildren();
    const i=Number(sel.value);
    const sp=S.layout.spreads[i];
    actions.append(el('button',{type:'button',class:'btn-wide',onclick:()=>{closeModal();mutate('הפיכה לתמונה הגדולה',L2=>opMain(L2,i,id,false));}},'הפוך לתמונה הגדולה בכפולה '+(i+1)));
    if(sp.framed.length<MAX_FRAMED)actions.append(el('button',{type:'button',class:'btn-wide',onclick:()=>{closeModal();mutate('הוספה למסגרת',L2=>opAddFramed(L2,i,id));}},'הוספה למסגרת בכפולה '+(i+1)));
    if(sp.main!==null&&sp.main!==id)actions.append(el('button',{type:'button',class:'btn-wide',onclick:()=>{closeModal();mutate('החלפת ראשית',L2=>opMain(L2,i,id,true));}},'החלפת התמונה הגדולה בכפולה '+(i+1)));
    sp.framed.forEach((fid,k)=>{
      if(fid===id)return;
      actions.append(el('button',{type:'button',class:'btn-wide',onclick:()=>{closeModal();mutate('החלפה',L2=>opReplaceFramed(L2,i,k,id));}},'החלפת תמונה '+(fid+1)+' במסגרת בכפולה '+(i+1)));
    });
  };
  sel.addEventListener('change',paint);
  paint();
  body.prepend(el('label',{class:'lbl'},el('span',{text:'לאיזו כפולה?'}),sel));
  body.append(actions);
  if(loc)body.append(el('button',{type:'button',class:'btn-wide danger',onclick:()=>{closeModal();mutate('הוצאה מהאלבום',L2=>{L2.spreads.forEach(sp=>removeFromSpread(sp,id));});}},'הוצאה מהאלבום (תחזור למגש)'));
  showModal('תמונה '+(id+1),body,[el('button',{type:'button',class:'btn-quiet',onclick:closeModal},'סגירה')]);
}
function openPicker(title,onPick){
  const grid=el('div',{class:'picker'});
  for(let id=0;id<NIMG;id++)grid.append(tileFor(id,x=>{closeModal();onPick(x);},false));
  showModal(title,el('div',{},el('p',{class:'muted',text:'לחצי על תמונה. התמונה שהייתה כאן תחזור למגש.'}),grid),[el('button',{type:'button',class:'btn-quiet',onclick:closeModal},'ביטול')]);
}

/* ---------- לשונית עיצוב ---------- */
function liveField(input,label,apply){
  let snap=null;
  input.addEventListener('focus',()=>{snap=JSON.stringify(S.layout);});
  input.addEventListener('input',()=>{
    if(S.viewing)return;
    apply(input.value);
    S.chatUndo=null;
    markDirty();
    renderStage();
  });
  input.addEventListener('change',()=>{
    if(snap!==null&&snap!==JSON.stringify(S.layout)){
      S.undo.push({label:label,before:snap});
      if(S.undo.length>100)S.undo.shift();
      S.redo=[];
      renderTop();
    }
    snap=null;
  });
}
function renderDesign(){
  const box=$('#designBox');
  if(!box||!S.layout)return;
  box.replaceChildren();
  const L=S.layout, i=S.spread, sp=L.spreads[i];
  const sizeBtns=el('div',{class:'size-grid'},['small','medium','large','mix'].map(v=>el('button',{type:'button',class:'opt','aria-pressed':String(sp.size===v),
    onclick:()=>mutate('סידור הכפולה',L2=>{const s=L2.spreads[i];s.size=v;delete s.boxes;})},
    el('span',{class:'lay'},icon(v)),el('span',{text:SIZE_LABEL[v]}))));
  const weakSide=(v)=>sp.main!==null&&(v==='left'||v==='right')&&WEAK[pad2(sp.main)+'-'+v];
  const sideBtns=el('div',{class:'row wrap'},['auto','right','left'].map(v=>el('button',{type:'button',class:'btn-small','aria-pressed':String(sp.side===v),
    onclick:()=>mutate('צד ההמשך',L2=>{L2.spreads[i].side=v;})},SIDE_LABEL[v]+(weakSide(v)?' (פחות מומלץ)':''))));
  const title=el('input',{type:'text',dir:'ltr',maxlength:'80',value:sp.title||'',placeholder:'למשל FAMILY'});
  liveField(title,'כותרת כפולה '+(i+1),v=>{S.layout.spreads[i].title=v;});
  const cap=el('input',{type:'text',dir:'ltr',maxlength:'80',value:sp.caption||'',placeholder:'למשל HAPPY BIRTHDAY'});
  liveField(cap,'כיתוב כפולה '+(i+1),v=>{S.layout.spreads[i].caption=v;});
  const note=el('textarea',{rows:'2',placeholder:'למשל: תמונה גדולה יותר, בלי הכיתוב'});
  note.value=sp.note||'';
  liveField(note,'הערה לכפולה '+(i+1),v=>{S.layout.spreads[i].note=v;});
  const chips=el('div',{class:'row wrap chips',dir:'ltr'},CHIPS.map(c=>el('button',{type:'button',class:'btn-small chip',onclick:()=>mutate('כיתוב',L2=>{L2.spreads[i].caption=c;})},c)),
    el('button',{type:'button',class:'btn-small chip',onclick:()=>mutate('בלי כיתוב',L2=>{L2.spreads[i].caption='';})},'בלי כיתוב'));
  const frames=el('div',{class:'row wrap'},['white','thin','none'].map(v=>el('button',{type:'button',class:'opt wide','aria-pressed':String(L.style.frame===v),
    onclick:()=>mutate('מסגרת',L2=>{L2.style.frame=v;})},el('span',{class:'sw sw-'+v}),el('span',{text:FRAME_LABEL[v]}))));
  const fonts=el('div',{class:'row wrap'},['sans','serif'].map(v=>el('button',{type:'button',class:'opt wide','aria-pressed':String(L.style.font===v),
    onclick:()=>mutate('גופן',L2=>{L2.style.font=v;})},el('span',{class:'aa aa-'+v,text:'Aa'}),el('span',{text:FONT_LABEL[v]}))));
  const msg=el('textarea',{rows:'3',placeholder:'כתבי כאן כל דבר כללי על האלבום'});
  msg.value=L.message||'';
  liveField(msg,'הודעה כללית',v=>{S.layout.message=v;});
  box.append(
    el('h2',{class:'sec',text:'כפולה '+(i+1)+' · עמודים '+(2*i+1)+' ו-'+(2*i+2)}),
    el('h3',{class:'sec2',text:'סידור התמונות'}),
    el('p',{class:'muted small',text:'בחירה כאן מסדרת מחדש את התמונות במסגרת, ומבטלת מיקומים שגררת ידנית.'}),
    sizeBtns,
    el('h3',{class:'sec2',text:'לאן הרקע ממשיך'}),
    sideBtns,
    el('h3',{class:'sec2',text:'כותרת וכיתוב'}),
    el('label',{class:'lbl'},el('span',{text:'כותרת גדולה (באנגלית)'}),title),
    el('label',{class:'lbl'},el('span',{text:'כיתוב (באנגלית)'}),cap),
    chips,
    el('label',{class:'lbl'},el('span',{text:'איך את רוצה שהעמוד הזה ייראה?'}),note),
    el('h3',{class:'sec2',text:'סגנון האלבום'}),
    el('p',{class:'muted small',text:'מסגרת לתמונות במסגרת'}),frames,
    el('p',{class:'muted small',text:'גופן הכיתוב והכותרת'}),fonts,
    el('h3',{class:'sec2',text:'הכפולה והאלבום'}),
    el('div',{class:'row wrap'},
      el('button',{type:'button',class:'btn-small',disabled:i===0,onclick:()=>mutate('הזזת כפולה',L2=>opSpreadMove(L2,i,i-1))},icon('up'),'הזזה למעלה'),
      el('button',{type:'button',class:'btn-small',disabled:i===L.spreads.length-1,onclick:()=>mutate('הזזת כפולה',L2=>opSpreadMove(L2,i,i+1))},icon('down'),'הזזה למטה')),
    el('h3',{class:'sec2',text:'הודעה כללית'}),
    msg
  );
}

/* ---------- צ'אט ---------- */
function renderChat(){
  const box=$('#chatMsgs');
  if(!box)return;
  box.replaceChildren();
  if(!S.msgs.length)box.append(el('p',{class:'muted',text:'כאן מופיעות ההודעות לקלוד. אפשר לכתוב מה לשנות, והוא יענה כאן.'}));
  S.msgs.forEach(m=>{
    const mine=m.who==='user';
    const meta=m.meta||{};
    const b=el('div',{class:'bubble '+(mine?'mine':'theirs')},el('p',{class:'bubble-text',text:m.body}));
    if(meta.spread)b.append(el('p',{class:'muted small',text:'על כפולה '+meta.spread}));
    if(mine&&m.done)b.append(el('p',{class:'muted small',text:'טופל'}));
    if(!mine&&Array.isArray(meta.done)&&meta.done.length)b.append(el('ul',{class:'done'},meta.done.map(t=>el('li',{},icon('check'),String(t)))));
    if(!mine&&Array.isArray(meta.pending)&&meta.pending.length)b.append(el('div',{class:'pending'},el('p',{class:'muted small',text:'עוד לא נעשה:'}),el('ul',{},meta.pending.map(t=>el('li',{text:String(t)})))));
    box.append(b);
  });
  box.scrollTop=box.scrollHeight;
  const pendingUser=S.msgs.some(m=>m.who==='user'&&!m.done);
  const st=$('#chatStatus');
  let text='';
  if(pendingUser&&!S.alive)text='המחשב בבית כבוי כרגע. ההודעה נשמרה ותטופל כשיידלק.';
  else if(pendingUser&&S.status!=='idle')text='קלוד עובד על זה…';
  st.textContent=text;
  st.hidden=!text;
  const sc=$('#scopeBtn');
  const sp=2*S.spread+1;
  sc.textContent=S.chatAll?'שולחת על כל האלבום':'שולחת על עמודים '+sp+'–'+(sp+1);
  sc.setAttribute('aria-pressed',String(S.chatAll));
}
async function sendChat(){
  const ta=$('#chatInput');
  const body=ta.value.trim();
  if(!body)return;
  const spread=S.chatAll?null:S.spread+1;
  try{
    const r=await api('say',{body:body,spread:spread,kind:'chat'});
    if(r&&r.err){toast(r.err==='many'?'שלחת הרבה הודעות בשעה האחרונה. נסי שוב מאוחר יותר.':'ההודעה לא נשלחה. ננסה שוב.');return;}
    ta.value='';
    S.msgs.push({id:r.id,at:new Date().toISOString(),who:'user',kind:'chat',body:body,meta:{spread:spread},done:false});
    S.lastId=Math.max(S.lastId,r.id);
    S.status='wait';
    renderChat();
    renderTop();
    clearTimeout(S.pollTimer);
    poll();
  }catch(e){
    if(!S.gate)toast('ההודעה לא נשלחה. ננסה שוב.');
  }
}

/* ---------- סרגל עליון, הודעה מרכזית ---------- */
function renderTop(){
  if(!S.layout)return;
  $('#undoBtn').disabled=!S.undo.length||!!S.viewing;
  $('#redoBtn').disabled=!S.redo.length||!!S.viewing;
  $('#doneBtn').disabled=S.finished||!!S.viewing;
  $('#doneBtn').textContent=S.finished?'נשלח. קיבלתי':'סיימתי, שלחי לי אלבום מוכן';
  const pill=$('#pill');
  const pendingUser=S.msgs.some(m=>m.who==='user'&&!m.done);
  if(S.status!=='idle'&&pendingUser){pill.hidden=false;pill.textContent='קלוד עובד על זה…';}
  else pill.hidden=true;
  const unread=$('#chatBadge');
  unread.hidden=!S.unread;
  unread.textContent=S.unread?String(S.unread):'';
}
function notice(text,actions){
  const n=$('#notice');
  $('#noticeText').textContent=text;
  const box=$('#noticeActions');
  box.replaceChildren();
  (actions||[]).forEach(a=>box.append(el('button',{type:'button',class:'btn-small',onclick:a.fn},a.label)));
  box.append(el('button',{type:'button',class:'btn-quiet btn-small',onclick:hideNotice},'סגירה'));
  n.hidden=false;
}
function hideNotice(){
  $('#notice').hidden=true;
}

/* ---------- חלונות קופצים ---------- */
let lastFocus=null;
function showModal(title,bodyNode,foot){
  lastFocus=document.activeElement;
  $('#modalTitle').textContent=title;
  const body=$('#modalBody');
  body.replaceChildren(bodyNode);
  const f=$('#modalFoot');
  f.replaceChildren();
  (foot||[]).forEach(n=>f.append(n));
  $('#modal').hidden=false;
  const first=$('#modalBody button, #modalBody input, #modalBody textarea, #modalBody select, #modalFoot button');
  if(first)first.focus();
}
function closeModal(){
  $('#modal').hidden=true;
  $('#modalBody').replaceChildren();
  $('#modalFoot').replaceChildren();
  if(lastFocus&&typeof lastFocus.focus==='function')lastFocus.focus();
}
function confirmBox(title,text,okLabel,onOk){
  showModal(title,el('p',{text:text}),[
    el('button',{type:'button',class:'btn-quiet',onclick:closeModal},'ביטול'),
    el('button',{type:'button',class:'primary',onclick:()=>{closeModal();onOk();}},okLabel)
  ]);
}

/* ---------- גרסאות ---------- */
async function openVersions(){
  let list=[];
  try{list=await api('versions',{});}catch(e){toast('לא הצלחתי לטעון את הגרסאות.');return;}
  const box=el('div',{});
  const input=el('input',{type:'text',maxlength:'80',placeholder:'למשל: לפני החתונה',dir:'rtl','aria-label':'שם לגרסה'});
  box.append(el('div',{class:'row wrap'},input,el('button',{type:'button',class:'btn-small',onclick:async()=>{
    await flush();
    const label=input.value.trim();
    try{await api('keep',{label:label});toast('הגרסה נשמרה.');openVersions();}catch(e){toast('הגרסה לא נשמרה.');}
  }},'שמירת גרסה בשם')));
  if(!list.length)box.append(el('p',{class:'muted',text:'עדיין אין גרסאות שמורות.'}));
  const ul=el('ul',{class:'ver-list'});
  list.forEach(v=>{
    const when=new Date(v.at).toLocaleString('he-IL',{dateStyle:'short',timeStyle:'short'});
    const name=v.label||(v.who==='claude'?'לפני שינוי בצ׳אט':'גרסה שנשמרה');
    ul.append(el('li',{class:'ver'},
      el('div',{},el('strong',{text:name}),el('div',{class:'muted small',text:when})),
      el('div',{class:'row'},
        el('button',{type:'button',class:'btn-small',onclick:()=>viewVersion(v.id,v.at)},'צפייה'),
        el('button',{type:'button',class:'btn-small',onclick:()=>restoreVersion(v.id)},'שחזור'))));
  });
  box.append(ul);
  showModal('גרסאות',box,[el('button',{type:'button',class:'btn-quiet',onclick:closeModal},'סגירה')]);
}
async function viewVersion(id,at){
  await flush();
  let lay=null;
  try{lay=await api('version',{id:id});}catch(e){}
  if(!lay||!lay.spreads){toast('הגרסה לא נמצאה.');return;}
  S.viewing=normalizeLayout(lay);
  S.viewingAt=new Date(at).toLocaleString('he-IL',{dateStyle:'short',timeStyle:'short'});
  S.spread=0;S.sel=null;
  closeModal();
  notice('את רואה גרסה ישנה מ-'+S.viewingAt+'. אי אפשר לשנות אותה כאן.',[
    {label:'חזרה לעבודה',fn:exitViewing},
    {label:'שחזור לגרסה הזו',fn:()=>restoreVersion(id,true)}
  ]);
  renderAll();
}
function exitViewing(){
  S.viewing=null;S.viewingAt=null;
  hideNotice();
  renderAll();
}
async function restoreVersion(id,fromView){
  await flush();
  let lay=null;
  try{lay=await api('version',{id:id});}catch(e){}
  if(!lay||!lay.spreads){toast('הגרסה לא נמצאה.');return;}
  try{await api('keep',{label:'לפני שחזור'});}catch(e){toast('לא הצלחתי לשמור את הגרסה הנוכחית. לא שיחזרתי.');return;}
  S.viewing=null;S.viewingAt=null;
  S.layout=normalizeLayout(lay);
  S.undo=[];S.redo=[];
  hideNotice();
  closeModal();
  markDirty();
  renderAll();
  await flush();
  toast('הגרסה שוחזרה. הגרסה הקודמת נשמרה בשם "לפני שחזור".');
}

/* ---------- סיום ---------- */
function openFinish(){
  const L=S.layout;
  const placed=placedSet(L);
  const free=[];
  for(let id=0;id<NIMG;id++)if(!placed.has(id))free.push(id+1);
  const empty=[];
  L.spreads.forEach((sp,i)=>{if(sp.main===null)empty.push(i+1);});
  const body=el('div',{},
    el('p',{text:'באלבום יהיו '+placed.size+' תמונות ב-'+L.spreads.length+' כפולות.'}));
  if(free.length)body.append(el('p',{class:'warn',text:'לא נכנסו לאלבום: '+free.join(', ')+'. הן לא יופיעו בו.'}));
  if(empty.length)body.append(el('p',{class:'warn',text:'כפולות ריקות (לא יופיעו): '+empty.join(', ')+'.'}));
  L.spreads.forEach((sp,i)=>{
    warningsFor(geometry(L,i)).forEach(w=>body.append(el('p',{class:'warn',text:'כפולה '+(i+1)+': '+w})));
  });
  body.append(el('p',{class:'muted',text:'אחרי שתאשרי, השינויים יישמרו והאלבום המוכן יגיע אלייך במייל.'}));
  showModal('לפני השליחה',body,[
    el('button',{type:'button',class:'btn-quiet',onclick:closeModal},'ביטול'),
    el('button',{type:'button',class:'primary',onclick:confirmFinish},'אישור ושליחה')
  ]);
}
async function confirmFinish(){
  closeModal();
  await flush();
  if(S.dirty){toast('עוד לא הצלחתי לשמור. נסי שוב בעוד רגע.');return;}
  try{
    const r=await api('say',{body:'סיימתי',spread:null,kind:'finish'});
    if(r&&r.err){toast('לא נשלח. ננסה שוב.');return;}
    S.finished=true;
    renderTop();
    notice('קיבלתי. האלבום המוכן יגיע אלייך במייל.',[]);
  }catch(e){toast('לא נשלח. ננסה שוב.');}
}

/* ---------- דפדוף מלא, הדרכה ---------- */
function openBook(){
  $('#book').hidden=false;
  renderBook();
  $('#bookClose').focus();
}
function renderBook(){
  const L=currentLayout();
  const i=clamp(S.spread,0,L.spreads.length-1);
  $('#bookLabel').textContent='כפולה '+(i+1)+' · עמודים '+(2*i+1)+' ו-'+(2*i+2);
  drawSpread($('#bookStage'),L,i,false);
  $('#bookPrev').disabled=i===0;
  $('#bookNext').disabled=i===L.spreads.length-1;
}
function bookStep(d){
  const n=currentLayout().spreads.length;
  S.spread=clamp(S.spread+d,0,n-1);
  renderBook();
  renderStage();
  renderStrip();
  renderDesign();
}
function closeBook(){$('#book').hidden=true;}
const INTRO=[
  'בכל כפולה יש תמונה גדולה ותמונות במסגרת. לחצי על תמונה כדי לבחור אותה, וגררי כדי להזיז.',
  'תמונות שעוד לא נכנסו לאלבום נמצאות בלשונית תמונות. גררי אחת לכפולה, או לחצי עליה.',
  'כל שינוי נשמר אוטומטית. בלשונית צ\'אט אפשר לכתוב לקלוד מה לשנות.'
];
function openIntro(){
  let step=0;
  const text=el('p',{class:'intro-text'});
  const dots=el('p',{class:'muted small'});
  const draw=()=>{
    text.textContent=INTRO[step];
    dots.textContent=(step+1)+' מתוך '+INTRO.length;
    const last=step===INTRO.length-1;
    $('#modalFoot').replaceChildren();
    $('#modalFoot').append(el('button',{type:'button',class:'btn-quiet',onclick:()=>{closeModal();try{localStorage.setItem('album-intro-done','1');}catch(e){}}},'דילוג'),
      el('button',{type:'button',class:'primary',onclick:()=>{if(last){closeModal();try{localStorage.setItem('album-intro-done','1');}catch(e){}}else{step++;draw();}}},last?'הבנתי':'הבאה'));
  };
  showModal('איך עובדים כאן',el('div',{},text,dots),[]);
  draw();
}

/* ---------- קלט מקלדת, מגע, חלונות ---------- */
function bindEvents(){
  $('#undoBtn').addEventListener('click',doUndo);
  $('#redoBtn').addEventListener('click',doRedo);
  $('#versionsBtn').addEventListener('click',openVersions);
  $('#bookBtn').addEventListener('click',openBook);
  $('#helpBtn').addEventListener('click',openIntro);
  $('#doneBtn').addEventListener('click',openFinish);
  $('#prevSpread').addEventListener('click',()=>setSpread(S.spread-1));
  $('#nextSpread').addEventListener('click',()=>setSpread(S.spread+1));
  $('#addSpread').addEventListener('click',()=>{if(S.viewing)return;mutate('כפולה חדשה',L2=>opSpreadAdd(L2,S.spread+1))&&setSpread(S.spread+1);});
  $('#removeSpread').addEventListener('click',()=>{
    if(S.viewing)return;
    const i=S.spread;
    confirmBox('הסרת הכפולה','הכפולה תיעלם, והתמונות שבה יחזרו למגש. אפשר לבטל עם "ביטול" למעלה.','הסרה',()=>{
      mutate('הסרת כפולה',L2=>opSpreadRemove(L2,i));
      S.spread=clamp(S.spread,0,currentLayout().spreads.length-1);
      renderAll();
    });
  });
  $('#bookPrev').addEventListener('click',()=>bookStep(-1));
  $('#bookNext').addEventListener('click',()=>bookStep(1));
  $('#bookClose').addEventListener('click',closeBook);
  $('#modalClose').addEventListener('click',closeModal);
  $('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal();});
  $('#onlyFree').addEventListener('change',e=>{S.onlyFree=e.target.checked;renderTray();});
  document.querySelectorAll('.tabs [role="tab"]').forEach(btn=>{
    btn.addEventListener('click',()=>selectTab(btn.dataset.tab));
  });
  $('#sendChat').addEventListener('click',sendChat);
  $('#chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendChat();}});
  $('#scopeBtn').addEventListener('click',()=>{S.chatAll=!S.chatAll;renderChat();});
  const q=$('#quick');
  SUGGEST.forEach(t=>q.append(el('button',{type:'button',class:'btn-small chip',onclick:()=>{$('#chatInput').value=t;$('#chatInput').focus();}},t)));
  $('#stage').addEventListener('pointerdown',onStageDown);
  setupDrop();
  window.addEventListener('keydown',e=>{
    if(S.gate)return;
    if(!$('#book').hidden){
      if(e.key==='Escape')closeBook();
      else if(e.key==='ArrowLeft')bookStep(1);
      else if(e.key==='ArrowRight')bookStep(-1);
      return;
    }
    if(!$('#modal').hidden){
      if(e.key==='Escape')closeModal();
      return;
    }
    if((e.ctrlKey||e.metaKey)&&!(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))){
      const k=e.key.toLowerCase();
      if(k==='z'&&!e.shiftKey){e.preventDefault();doUndo();return;}
      if(k==='y'||(k==='z'&&e.shiftKey)){e.preventDefault();doRedo();return;}
    }
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))return;
    arrowKey(e);
  });
  window.addEventListener('resize',fitStage);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.layout)poll();});
  window.addEventListener('beforeunload',e=>{if(S.dirty){e.preventDefault();e.returnValue='';}});
  const io=new ResizeObserver(fitStage);
  io.observe($('#stageWrap'));
}
function selectTab(name){
  S.tab=name;
  document.querySelectorAll('.tabs [role="tab"]').forEach(b=>{
    const on=b.dataset.tab===name;
    b.setAttribute('aria-selected',String(on));
    b.tabIndex=on?0:-1;
  });
  $('#secPics').hidden=name!=='pics';
  $('#secDesign').hidden=name!=='design';
  $('#secChat').hidden=name!=='chat';
  if(name==='chat'){S.unread=0;renderTop();renderChat();}
  if(name==='design')renderDesign();
}
function fitStage(){
  const wrap=$('#stageWrap');
  if(!wrap)return;
  const availW=Math.max(120,wrap.clientWidth);
  let w=availW;
  if(window.innerWidth>760){
    const availH=Math.max(120,wrap.clientHeight-12);
    w=Math.min(availW,availH*W_CM/H_CM);
  }
  $('#stage').style.width=Math.floor(w)+'px';
  renderFloat();
}

/* ---------- עלייה ---------- */
function renderAll(){
  if(!S.layout)return;
  renderStage();
  renderStrip();
  renderTray();
  renderDesign();
  renderChat();
  renderTop();
  renderFloat();
}
function buildStatic(){
  $('#undoBtn').replaceChildren(icon('undo'));
  $('#redoBtn').replaceChildren(icon('redo'));
  $('#prevSpread').replaceChildren(icon('prev'));
  $('#nextSpread').replaceChildren(icon('next'));
  $('#bookPrev').replaceChildren(icon('prev'));
  $('#bookNext').replaceChildren(icon('next'));
  $('#modalClose').replaceChildren(icon('close'));
  $('#bookClose').replaceChildren('סגירה');
}
async function boot(){
  buildStatic();
  bindEvents();
  try{indexedDB.deleteDatabase('album-cache');}catch(e){}
  $('#packBtn').addEventListener('click',()=>$('#packFile').click());
  $('#packFile').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)readPack(f);});
  if(!getKey()){showGate();return;}
  let st;
  try{
    st=await api('state',{rev:-1,after:0});
  }catch(e){
    if(!S.gate){
      $('#boot').querySelector('p').textContent='אין חיבור לאלבום כרגע. נסי לרענן את הדף בעוד רגע.';
    }
    return;
  }
  if(!st||!st.layout){$('#boot').querySelector('p').textContent='האלבום עדיין לא מוכן. נסי שוב מאוחר יותר.';return;}
  absorbMsgs(st.msgs||[]);
  S.rev=st.rev;
  const serverLayout=normalizeLayout(st.layout);
  S.saved=JSON.stringify(serverLayout);
  let layout=serverLayout;
  let draft=null;
  try{draft=JSON.parse(localStorage.getItem('album-draft')||'null');}catch(e){draft=null;}
  if(draft&&draft.layout&&JSON.stringify(normalizeLayout(draft.layout))!==S.saved){
    if(draft.rev===S.rev){layout=normalizeLayout(draft.layout);S.dirty=true;}
    else{
      try{localStorage.setItem('album-local-copy',JSON.stringify({at:Date.now(),layout:draft.layout}));}catch(e){}
    }
  }
  S.layout=layout;
  $('#boot').hidden=true;
  $('#app').hidden=false;
  selectTab('pics');
  fitStage();
  renderAll();
  setSave(S.dirty?'pending':'saved');
  if(S.dirty){notice('שחזרתי שינויים שלא נשמרו. הם יישמרו עכשיו.',[]);flush();}
  loadImages();
  poll();
}
document.addEventListener('DOMContentLoaded',boot);
