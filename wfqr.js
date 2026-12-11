/* WeFarm codes: real QR codes that carry short signed tokens, and a real camera scanner.
   Shared by index.html, classcode.html and gate.html. Needs vendor/qrcode.js loaded first.

   Token: WF1:<TYPE>:<ID>:<WINDOW>:<SIG>
     TYPE    PASS, CLASS, PAY rotate (window = seconds since 1970 / WF.WIN[TYPE]);
             TICKET, PARCEL, ORDER, GUEST carry a fixed id (window 0)
     ID      opaque id, never a name, email or balance
     SIG     first 8 bytes of HMAC-SHA256(key, "WF1:TYPE:ID:WINDOW"), hex
   Everything is uppercase A-Z 0-9 and ':', so the QR uses alphanumeric mode and stays small. */
const WF={
 /* DEMO ONLY. This key sits in the page, so anyone can read it and forge a code.
    In the real app it lives on the server or in the phone's secure chip, and the gate asks the server. */
 KEY:'wefarm-demo-key-2026',
 WIN:{PASS:15,CLASS:10,PAY:60},
 ME:'U7K3Q9',            /* the student's opaque id */
 tok:{}                  /* message -> signed token, so a re-render draws at once */
};
const wfWin=(type,t=Date.now())=>WF.WIN[type]?Math.floor(t/1000/WF.WIN[type]):0;
let wfKeyP=null;
async function wfSig(msg){const s=window.crypto&&crypto.subtle;if(!s)return '0000000000000000'; /* not a secure context: drawn, never valid */
 wfKeyP=wfKeyP||s.importKey('raw',new TextEncoder().encode(WF.KEY),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const b=new Uint8Array(await s.sign('HMAC',await wfKeyP,new TextEncoder().encode(msg)));
 return [...b.slice(0,8)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()}
async function wfToken(type,id,win=wfWin(type)){const m=`WF1:${type}:${id}:${win}`;return WF.tok[m]||(WF.tok[m]=`${m}:${await wfSig(m)}`)}

/* read any scanned text: {wf:false,text} for other codes, else {wf:true,ok,bad,expired,type,id,left} */
async function wfCheck(text,t=Date.now()){
 const m=/^WF1:([A-Z]+):([A-Z0-9]+):(\d+):([0-9A-F]{16})$/.exec(text);
 if(!m)return /^WF1:/.test(text)?{wf:true,bad:true}:{wf:false,text};
 const [,type,id,w,sig]=m,win=+w,r={wf:true,type,id};
 if(sig!==await wfSig(`WF1:${type}:${id}:${win}`)||sig==='0000000000000000')return {...r,bad:true};
 const W=WF.WIN[type];if(!W)return {...r,ok:win===0,bad:win!==0};
 const cur=wfWin(type,t);  /* the current or the previous window; one ahead for a clock a few seconds fast */
 if(win<cur-1)return {...r,expired:true};if(win>cur+1)return {...r,bad:true};
 return {...r,ok:true,left:Math.max(1,Math.ceil(((win+2)*W*1000-t)/1000))}}

/* draw: dark modules, red WeFarm logo in the centre (level H survives it) */
function qrSvg(text,logo=true){const q=qrcode(0,'H');q.addData(text,/^[0-9A-Z $%*+\-./:]*$/.test(text)?'Alphanumeric':'Byte');q.make();
 const n=q.getModuleCount(),c=n/2,L=Math.round(n*.22),h=L/2+.6;let d='';
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){if(logo&&Math.abs(x+.5-c)<h&&Math.abs(y+.5-c)<h)continue;if(q.isDark(y,x))d+=`M${x} ${y}h1v1h-1z`}
 return `<svg viewBox="-1 -1 ${n+2} ${n+2}" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#111" d="${d}"/>${logo?`<g transform="translate(${c-L/2} ${c-L/2}) scale(${L/6})" shape-rendering="auto"><rect width="6" height="6" rx="1.3" fill="#E8352B"/><path d="M3 4.6V3M3 3.2c0-.9.6-1.4 1.4-1.4 0 .9-.6 1.4-1.4 1.4z" stroke="#fff" stroke-width=".55" fill="#fff" stroke-linecap="round"/></g>`:''}</svg>`}
/* for templates: returns the code now if it is signed already, else an empty frame filled a moment later */
function qr(type,id,logo=true){const m=`WF1:${type}:${id}:${wfWin(type)}`;if(WF.tok[m])return qrSvg(WF.tok[m],logo);
 const k=m.replace(/:/g,'-');wfToken(type,id).then(t=>document.querySelectorAll(`[data-wfq="${k}"]`).forEach(n=>n.outerHTML=qrSvg(t,logo)));
 return `<svg viewBox="0 0 35 35" data-wfq="${k}"></svg>`}
async function qrFill(node,type,id,logo=true){const t=await wfToken(type,id);if(node)node.innerHTML=qrSvg(t,logo)}

/* camera: rear camera, decoded on the phone, nothing sent or stored. Resolves to stop() or null (no camera) */
const wfCamOk=()=>!!(window.isSecureContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
const wfLoad=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)});
async function wfCam(v,on){if(!wfCamOk())return null;let st,det=null;
 try{st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false})}catch(e){return null}
 try{if('BarcodeDetector' in window&&(await BarcodeDetector.getSupportedFormats()).includes('qr_code'))det=new BarcodeDetector({formats:['qr_code']})}catch(e){}
 if(!det&&!window.jsQR)await wfLoad('vendor/jsQR.js').catch(()=>{});
 const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});let live=true,busy=false,last='',lastT=0;
 v.muted=true;v.playsInline=true;v.srcObject=st;v.play().catch(()=>{});
 const id=setInterval(async()=>{if(busy||!live||v.readyState<2)return;busy=true;try{let t=null;
  if(det){const r=await det.detect(v);t=r[0]&&r[0].rawValue}
  else if(window.jsQR){const s=Math.min(1,640/v.videoWidth);cv.width=v.videoWidth*s|0;cv.height=v.videoHeight*s|0;cx.drawImage(v,0,0,cv.width,cv.height);
   const r=jsQR(cx.getImageData(0,0,cv.width,cv.height).data,cv.width,cv.height,{inversionAttempts:'dontInvert'});t=r&&r.data}
  if(t&&live&&(t!==last||Date.now()-lastT>2500)){last=t;lastT=Date.now();on(t)}}catch(e){}busy=false},250);
 return ()=>{live=false;clearInterval(id);st.getTracks().forEach(k=>k.stop());v.srcObject=null}}
