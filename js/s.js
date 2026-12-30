(()=>{const S=window.SHOP,R=document.body.dataset.root,$=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const KEY='jessy3-bag',FK='jessy3-form',NK='jessy3-name',item=id=>S.items.find(x=>x.id===id),str=(v,n)=>String(v??'').slice(0,n),num=v=>Math.min(99,Math.max(1,parseInt(v)||1));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const clean=v=>(Array.isArray(v)?v:[]).filter(l=>l&&item(l.id)&&item(l.id).s.includes(l.size)).map(l=>({id:l.id,size:l.size,qty:num(l.qty),egg:l.egg==='Eggless'?'Eggless':'With egg',msg:str(l.msg,60),theme:str(l.theme,80)}));let bag=clean(load(KEY,[]));addEventListener('storage',e=>{if(e.key===KEY){bag=clean(load(KEY,[]));draw()}});
let who=str(load(NK,''),14),form=load(FK,{});if(!form||typeof form!=='object')form={};
const total=()=>{let t=0,ask=0;bag.forEach(l=>{const p=S.price(item(l.id),l.size);p?t+=p*l.qty:ask+=l.qty});return!bag.length?'':!t?'Price on WhatsApp':S.rs(t)+(ask?` plus ${ask} priced on WhatsApp`:'')};
const own=()=>who?who+(/s$/i.test(who)?'’ ':'’s '):'';
const drawer=$('#bag'),find=$('#find'),say=t=>{$('#say').textContent=t};
const lineHTML=()=>bag.length?'<ul class="ln">'+bag.map((l,i)=>{const x=item(l.id),p=S.price(x,l.size);return`<li><span class="lp ${x.t}">${x.cut?`<img src="${R}img/${x.id}-t.webp" alt="">`:''}</span><div><b>${esc(x.n)}</b><p>${[l.size,x.noegg?'':l.egg].filter(Boolean).join(', ')}</p>${l.msg?`<p class="wd">${esc(l.msg)}</p>`:''}${l.theme?`<p>${esc(l.theme)}</p>`:''}<div class="qty"><button type="button" data-l="${i}" data-d="-1" aria-label="${l.qty>1?'One less':'Remove'} ${esc(x.n)}">−</button><span>${l.qty}</span><button type="button" data-l="${i}" data-d="1" aria-label="One more ${esc(x.n)}">+</button></div></div><strong>${p?S.rs(p*l.qty):'On WhatsApp'}</strong></li>`}).join('')+'</ul>':`<div class="empty"><p>Nothing in here yet.</p><a class="btn" href="${R}shop.html">See the bakes</a></div>`;
const draw=()=>{const n=bag.reduce((a,l)=>a+l.qty,0);$('[data-count]').textContent=n;$('[data-bag]').setAttribute('aria-label',`Bag, ${n} ${n===1?'item':'items'}`);
 drawer.innerHTML=`<div class="dh"><h2>${esc(own())||'Your '}bag</h2><button class="ic x" data-close aria-label="Close the bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div>${lineHTML()}${bag.length?`<div class="df"><p>${total()}</p><a class="btn big gold" href="${R}bag.html">Choose the day</a></div>`:''}`;
 const L=$('#lines');if(L){L.innerHTML=lineHTML();$('#ctot').textContent=bag.length?'Total '+total():'';$('#ckf').hidden=!bag.length;$('#ckh').textContent=(own()||'Your ')+'order.';note()}};
const sync=()=>{save(KEY,bag);draw()},open=d=>{if(!d.open)d.showModal()};
const add=l=>{const h=bag.find(b=>['id','size','egg','msg','theme'].every(k=>b[k]===l[k]));h?h.qty=num(h.qty+l.qty):bag.push(l);sync();say(item(l.id).n+' is in the bag');open(drawer);drawer.scrollTop=0};
document.addEventListener('click',e=>{const t=e.target,l=t.closest('[data-l]'),a=t.closest('[data-add]');
 if(l){const i=+l.dataset.l,d=+l.dataset.d,box=l.closest('dialog,#lines');if(bag[i].qty+d<1)bag.splice(i,1);else bag[i].qty=num(bag[i].qty+d);sync();(box.querySelector(`[data-l="${Math.min(i,bag.length-1)}"][data-d="${d}"]`)||box.querySelector('button,a'))?.focus()}
 else if(a)add({id:a.dataset.add,size:item(a.dataset.add).s[0],qty:1,egg:'With egg',msg:'',theme:''});
 else if(t.closest('[data-bag]')&&!$('#lines')){e.preventDefault();open(drawer)}
 else if(t.closest('[data-search]')){open(find);hits('');$('#q').value='';$('#q').focus()}
 else if(t.closest('[data-close]')||t===drawer||t===find)t.closest('dialog').close()});
const match=(x,q)=>q.toLowerCase().split(/\s+/).filter(Boolean).every(w=>[x.n,x.tag,x.d,S.cats.find(c=>c.id===x.c).label].join(' ').toLowerCase().includes(w.replace(/s$/,'')));
const hits=q=>{const h=S.items.filter(x=>match(x,q)).slice(0,q?8:4);$('#hits').innerHTML=h.length?h.map(x=>`<a href="${R}b/${x.id}.html"><span class="lp ${x.t}">${x.cut?`<img src="${R}img/${x.id}-t.webp" alt="">`:''}</span><b>${esc(x.n)}</b><span>${S.from(x)}</span></a>`).join(''):'<p>No bake matches that.</p>'};
$('#q').addEventListener('input',e=>hits(e.target.value));$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())location.href=R+'shop.html?q='+encodeURIComponent(e.target.value.trim())});

/* the name */
const day=$('#day'),nm=$('#nm');if(day){const w=()=>{who=nm.value.trim();day.innerHTML=who?`It’s <i>${esc(own().trim())}</i><br>day.`:'Whose day<br>is it?';day.style.setProperty('--l',Math.max(1,(who.length+6)/9.5));save(NK,who);draw()};nm.value=who;if(who)w();nm.addEventListener('input',w);$('#who').addEventListener('submit',e=>{e.preventDefault();location.href='shop.html?c=celebration'})}

/* rolling cakes */
const roll=$('#roll');if(roll&&!matchMedia('(prefers-reduced-motion:reduce)').matches){roll.classList.add('on');const rc=$$('.rc',roll),d=rc.map(r=>$('.disc',r));let tick=0;
 const go=()=>{tick=0;const b=roll.getBoundingClientRect(),H=innerHeight;if(b.top>H||b.bottom<0)return;const span=roll.offsetHeight-H,raw=Math.min(1,Math.max(0,-b.top/span))*(rc.length-1),f=Math.floor(raw),u=raw-f,v=Math.min(1,Math.max(0,(u-.22)/.56)),p=f+v*v*(3-2*v),W=innerWidth,dw=d[0].offsetWidth,far=W+dw*.1;
  rc.forEach((r,i)=>{const o=i-p,x=o>0?o*dw*1.15:o*far;d[i].style.transform=`translate3d(${x}px,0,0)`;d[i].firstElementChild.style.transform=`rotate(${x/(dw/2)}rad)`;const wipe=Math.min(1,Math.max(0,o));r.style.clipPath=i?`inset(0 0 0 ${wipe*100}%)`:'none';r.style.visibility=Math.abs(o)<1?'visible':'hidden';r.style.pointerEvents=Math.abs(o)<.5?'auto':'none'})};
 const rq=()=>{if(!tick)tick=requestAnimationFrame(go)};addEventListener('scroll',rq,{passive:true});addEventListener('resize',rq);go()}

/* brownie builder */
const mix=$('#mix');if(mix){const up=()=>{const x=item(mix.b.value),s=mix.s.value;$('#mp').textContent=S.rs(S.price(x,s));$$('.fimg img').forEach(m=>m.hidden=m.dataset.b!==x.id);$('.fimg').style.setProperty('--z',[.78,1][x.s.indexOf(s)]??1)};mix.addEventListener('change',up);mix.addEventListener('submit',e=>{e.preventDefault();add({id:mix.b.value,size:mix.s.value,qty:1,egg:'With egg',msg:'',theme:''})});up()}

/* shop filters */
const quilt=$('#quilt');if(quilt){const u=new URLSearchParams(location.search);let c=u.get('c')||'',q=u.get('q')||'',o='';const all=$$('.q',quilt),rows=$$('#also li');
 const up=()=>{const ok=e=>{const x=item(e.dataset.id);return(!c||x.c===c)&&match(x,q)},pr=e=>S.price(item(e.dataset.id),item(e.dataset.id).s[0])||(o==='hi'?0:1e9);
  let n=0,m=0;[...all].sort((a,b)=>o?(o==='lo'?pr(a)-pr(b):pr(b)-pr(a)):all.indexOf(a)-all.indexOf(b)).forEach(e=>{e.hidden=!ok(e);if(!e.hidden)n++;quilt.append(e)});rows.forEach(e=>{e.hidden=!ok(e);if(!e.hidden)m++});
  /* every row ends full, however many bakes are showing */
  const V=[...quilt.children].filter(e=>!e.hidden),D=[],T=V.map((e,i)=>i%7?3:6),L=V.length-1;
  for(let r=V.length,k=0;r>0;k++){const row=r===1?[6]:r===3||(k%2&&r>4)?[2,2,2]:k%4?[2,4]:[4,2];D.push(...row);r-=row.length}
  if(L>=0&&T.reduce((a,b)=>a+b,0)%6)T[L]=6;
  V.forEach((e,i)=>{e.style.setProperty('--d',Math.min(6,D[i]));e.style.setProperty('--t',T[i]);e.classList.toggle('lg',D[i]>2)});
  const C=S.cats.find(z=>z.id===c);$('#sht').textContent=q?`“${q}”`:who&&c==='celebration'?`Cakes for ${own()}day.`:C?C.title+'.':'Everything Jessy bakes.';$('#shb').textContent=C&&!q?C.blurb:`All of it is baked to order, so please book ${S.noticeDays} days ahead.`;
  $('#also').hidden=!m;$('#none').hidden=!!(n+m);quilt.dataset.n=n;$$('#bar [data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));say(`${n+m} bakes`)};
 if(!S.cats.some(z=>z.id===c))c='';$('#bar').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;c=b.dataset.c;q='';history.replaceState(null,'',c?'?c='+c:location.pathname);up()});$('#srt').addEventListener('change',e=>{o=e.target.value;up()});up()}

/* one bake */
const pf=$('#pf');if(pf){const x=item(pf.dataset.id);let n=1;const m=pf.elements.msg,on=$('#onc');const up=()=>{const p=S.price(x,pf.elements.size.value);$('#pp').textContent=p?S.rs(p*n):x.pl||'Price on WhatsApp';$('#qn').textContent=n;if(on){on.textContent=m.value;on.hidden=!m.value.trim()}};
 if(m&&who)m.value=who;pf.addEventListener('input',up);pf.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b){n=num(n+ +b.dataset.q);up()}});
 pf.addEventListener('submit',e=>{e.preventDefault();add({id:x.id,size:pf.elements.size.value,qty:n,egg:x.noegg?'With egg':pf.elements.egg.value,msg:(m?.value||'').trim(),theme:(pf.elements.theme?.value||'').trim()})});up()}

/* the order */
const ck=$('#ckf'),iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function text(){const f=ck.elements,o=['Hello Jessy, I would like to order:',''];if(who)o.splice(1,0,`This is for ${own()}day.`);
 bag.forEach((l,i)=>{const x=item(l.id),p=S.price(x,l.size);o.push(`${i+1}. ${x.n}, ${l.size} x ${l.qty}${p?' ('+S.rs(p*l.qty)+')':''}`);const m=[];if(!x.noegg)m.push(l.egg);if(l.msg)m.push(`Words: "${l.msg}"`);if(l.theme)m.push('Theme: '+l.theme);if(m.length)o.push('   '+m.join(', '))});
 o.push('','Total: '+total()+(f.get.value.startsWith('Pickup')?'':', shipping extra'));if(f.date.value)o.push('Day: '+new Date(f.date.value+'T00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));o.push(f.get.value+(f.get.value.startsWith('Pickup')||!f.area.value.trim()?'':': '+f.area.value.trim()));if(f.note.value.trim())o.push('Note: '+f.note.value.trim());if(f.name.value.trim())o.push('Name: '+f.name.value.trim());return o.join('\n')}
function note(){if(!ck)return;const g=ck.elements.get.value,pick=g.startsWith('Pickup');$('#area').hidden=pick;ck.elements.area.required=!pick;$('#cour').hidden=pick;$('#pre').textContent=text()}
if(ck){const d=new Date();d.setDate(d.getDate()+S.noticeDays);const f=ck.elements;f.date.min=iso(d);['name','area','note'].forEach(k=>{f[k].value=str(form[k],300)});if(form.date>=f.date.min)f.date.value=str(form.date,10);const r=$$('[name=get]',ck).find(z=>z.value===form.get);if(r)r.checked=true;
 ck.addEventListener('input',()=>{form={name:f.name.value,date:f.date.value,get:f.get.value,area:f.area.value,note:f.note.value};save(FK,form);note()});
 ck.addEventListener('submit',e=>{e.preventDefault();const n=new Date();n.setDate(n.getDate()+S.noticeDays);f.date.min=iso(n);if(!ck.reportValidity())return;window.open(`https://wa.me/${S.phone}?text=${encodeURIComponent(text())}`,'_blank','noopener')})}
draw()})();

// Photos further down load quietly once the page is open, a few at a time, so scrolling never waits. Not on data saver.
addEventListener('load',()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register((document.body.dataset.root||'./')+'sw.js').catch(()=>{});
const n=navigator.connection||{};if(n.saveData||/2g/.test(n.effectiveType||''))return;
const q=[...document.querySelectorAll('main img[loading=lazy]:not([hidden])')],go=()=>{const i=q.shift();if(!i)return;if(i.complete&&i.naturalWidth)return go();i.onload=i.onerror=()=>{i.onload=i.onerror=null;go()};i.loading='eager'};
const ahead=innerWidth<761?24:q.length;q.length=Math.min(q.length,ahead);setTimeout(()=>{for(let k=0;k<6;k++)go()},300)});
