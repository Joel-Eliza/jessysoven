(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,nav=document.getElementById('nav');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// statement words
const st=document.getElementById('stmt'),words=st.textContent.trim().split(/\s+/);
st.innerHTML=words.map(w=>'<span>'+w+'</span>').join(' ');
const spans=[...st.children],sec=document.getElementById('statement');
const feats=[...document.querySelectorAll('.fimg')];
const hs=document.getElementById('gallery'),track=document.getElementById('track');
let lastY=scrollY;
function tick(){
  const H=innerHeight,y=scrollY;
  // nav hide on down, show on up
  const hh=document.getElementById('hero').getBoundingClientRect();
  if(y>H*.4&&y>lastY+4)nav.classList.add('gone');else if(y<lastY-4||y<H*.4)nav.classList.remove('gone');
  lastY=y;
  // statement
  const r=sec.getBoundingClientRect(),p=clamp(-r.top/(sec.offsetHeight-H)*1.15);
  spans.forEach((s,i)=>s.classList.toggle('on',reduced||p>=(i+.4)/spans.length));
  // features
  feats.forEach(f=>{const b=f.getBoundingClientRect(),q=reduced?1:clamp((H-b.top)/(H*.6));
    f.style.setProperty('--sc',(.92+.08*q).toFixed(3));f.style.setProperty('--r',(40-16*q).toFixed(1)+'px')});
  // horizontal gallery
  if(!reduced&&innerWidth>860){
    const dist=track.scrollWidth-innerWidth+0;hs.style.height=(dist+H)+'px';
    const g=hs.getBoundingClientRect(),q=clamp(-g.top/(hs.offsetHeight-H));
    track.style.transform=`translate3d(${(-q*dist).toFixed(1)}px,0,0)`;
  }else{hs.style.height='';track.style.transform=''}
}
let tk=false;addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;tick()})}},{passive:true});
addEventListener('resize',tick);addEventListener('load',tick);tick();
})();
(()=>{
const $=id=>document.getElementById(id);
const hero=$('hero'),cv=$('film'),ctx=cv.getContext('2d'),stage=$('stage'),dim=$('dim'),bar=$('loadbar');
const caps=[...document.querySelectorAll('[data-cap]')],nav=$('nav'),cue=document.querySelector('.cue');
const mobile=innerWidth<768&&innerWidth>=innerHeight,phone=innerWidth<768&&innerHeight>innerWidth,dir=phone?'frames/brownie-p/':mobile?'frames/brownie-m-q70/':'frames/brownie-q70/',N=96;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const name=i=>dir+String(i*2+1).padStart(4,'0')+'.webp';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ease=t=>t>=1?1:1-Math.pow(2,-10*t); // the one easing: ease-out expo
const lerp=(a,b,t)=>a+(b-a)*t;
const win=(p,a,b,c,d)=>p<a||p>d?0:p<b?ease((p-a)/(b-a)):p<=c?1:1-ease((p-c)/(d-c));

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rv').forEach((e,i)=>{e.style.transitionDelay=(i%3)*80+'ms';io.observe(e)});

if(reduced){
  // three static frames, no scrub, no pin
  hero.style.height='auto';hero.querySelector('.pin').style.cssText='position:static;height:auto;overflow:visible';
  hero.innerHTML='<div class="wrap" style="padding-top:110px"><p class="eyebrow">Jessy\'s Oven · Chennai</p><h1 class="h2">Brownies, baked at home.</h1></div>'+
   [[0,'Whole slab','Triple chocolate, baked by Jessy.'],[40,'The cut','One clean cut.'],[90,'Fudgy centre','Brownies worth asking for.']].map(([i,e,t])=>`<div class="wrap" style="margin-top:32px"><img src="${name(i)}" alt="${e}" style="width:100%;border-radius:24px"><p class="eyebrow" style="margin-top:16px">${e}</p><p class="h2" style="font-size:28px">${t}</p></div>`).join('');
  nav.classList.add('solid');return;
}

// ---- hero film
const imgs=new Array(N);let loaded=0,ready=false;
// speed: frame 1 first, then coarse-to-fine (every 16th, 8th, 4th, 2nd, rest), 6 at a time; film scrubs on nearest loaded frame meanwhile
const order=[];{const seen=new Set();for(const st of [N,16,8,4,2,1])for(let i=0;i<N;i+=st)if(!seen.has(i)){seen.add(i);order.push(i)}}
let q=0;const next=()=>{if(q>=order.length)return;const i=order[q++],im=new Image();im.decoding='async';im.fetchPriority=i===0?'high':'low';
 im.onload=im.onerror=()=>{loaded++;bar.style.transform=`scaleX(${loaded/N})`;if(loaded===N){ready=true;bar.style.opacity=0}if(i===0){const go=()=>setTimeout(()=>{for(let k=0;k<(phone?3:6);k++)next()},phone?600:0);document.readyState==='complete'?go():addEventListener('load',go,{once:true})}else next()};im.src=name(i);imgs[i]=im};
next();
const ok=im=>im&&im.complete&&im.naturalWidth;
function nearest(f){const r=Math.round(f);if(ok(imgs[r]))return r;for(let d=1;d<N;d++){if(ok(imgs[r-d]))return r-d;if(ok(imgs[r+d]))return r+d}return 0}
// timeline: [progress, frame index] (frames 1-40 -> idx 0-19, 40-110 -> 20-54, 110-192 -> 55-95)
const KF=[[.02,0],[.30,19],[.52,54],[.92,95]];
function frameAt(p){if(p<=KF[0][0])return 0;for(let k=1;k<KF.length;k++)if(p<=KF[k][0])return lerp(KF[k-1][1],KF[k][1],(p-KF[k-1][0])/(KF[k][0]-KF[k-1][0]));return N-1}
function zoomAt(p){return p<.02?1:p<.30?lerp(1,1.05,(p-.02)/.28):p<.52?1.05:p<.92?lerp(1.05,1.05,(p-.52)/.4):1.05}
const FX=[[0,.5],[19,.72],[32,.74],[54,.54],[95,.55]]; // focal x (fraction of frame width) by frame index
function focalX(f){for(let k=1;k<FX.length;k++)if(f<=FX[k][0]){const t=(f-FX[k-1][0])/(FX[k][0]-FX[k-1][0]),u=t*t*(3-2*t);return lerp(FX[k-1][1],FX[k][1],u)}return FX[FX.length-1][1]}
function draw(f,z){
  const im=imgs[nearest(f)];if(!ok(im))return;
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const sw=phone?1280:im.naturalWidth,sh=phone?662:im.naturalHeight*.92; // cut the bottom 8% (generator sparkle)
  const port=h>w;ctx.fillStyle='#1c100c';ctx.fillRect(0,0,w,h);
  if(port){ // portrait: cover-fit, focal x follows the action (knife enters right, cut right of centre, fudgy centre mid)
    const s=Math.max(w/sw,h/sh)*z,vw=w/s,vh=h/s,fx=focalX(f)*sw,fy=sh*.52;
    let sx=clamp(fx-vw/2,0,Math.max(0,sw-vw)),sy=clamp(fy-vh/2,0,Math.max(0,sh-vh));
    if(phone){ // frames are pre-cropped to x 333..1178, y 0..662 of the 1280x720 original, scaled by k
      const k=im.naturalWidth/845;sx=clamp(sx,333,Math.max(333,1178-vw));
      ctx.drawImage(im,(sx-333)*k,sy*k,Math.min(vw,845)*k,Math.min(vh,662)*k,0,0,w,h);
    }else ctx.drawImage(im,sx,sy,Math.min(vw,sw),Math.min(vh,sh),0,0,w,h);
    const q=ctx.createLinearGradient(0,h*.55,0,h);q.addColorStop(0,'rgba(28,16,12,0)');q.addColorStop(1,'rgba(28,16,12,.78)');ctx.fillStyle=q;ctx.fillRect(0,h*.55,w,h*.45);
  }else{
  let s=Math.max(w/sw,h/sh),dw=sw*s,dh=sh*s;
  let dx=(w-dw)*.8,dy=(h-dh)/2;
  const cx=w*.55,cy=h*.62;dx=cx+(dx-cx)*z;dy=cy+(dy-cy)*z;dw*=z;dh*=z;
  ctx.drawImage(im,0,0,sw,sh,dx,dy,dw,dh);
  }
  window.__frame=Math.round(f);
}
let tp=0,sp=0,sf=0;
function rawP(){const r=hero.getBoundingClientRect(),t=hero.offsetHeight-innerHeight;return clamp(-r.top/t)}
function render(){
  const W=innerWidth,H=innerHeight,p=sp;
  stage.style.clipPath='none';cue.style.opacity=p>.9?0:1;
  // frames + push-in
  const f=frameAt(p);draw(f,zoomAt(p));
  // captions
  const c=[[-1,0,.27,.31],[.33,.37,.47,.51],[.56,.62,.9,.97]];
  caps.forEach((el,k)=>{const o=win(p,...c[k]);el.style.opacity=o.toFixed(2);el.style.transform=`translateY(${((1-o)*18).toFixed(1)}px)`});
  nav.classList.toggle('solid',hero.getBoundingClientRect().bottom<64);
  window.__sp=p;window.__p=tp;
}
function loop(){tp=rawP();sp+=(tp-sp)*.15;if(Math.abs(tp-sp)<.0004)sp=tp;render();requestAnimationFrame(loop)}
sp=tp=rawP();loop();
})();
