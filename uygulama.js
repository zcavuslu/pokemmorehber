// PokeMMO Rehber: tek sayfalık uygulama. Kütüphane ve derleme adımı yok.
{
// Kullanım hakkın olan Pokémon görsellerini img/ klasörüne koyup (ör. img/garchomp.png) aşağıya 'img/' yaz; rozetlerin yerine geçer.
const RESIM_KLASORU='';
const ANAHTAR='pokemmo-rehber-1',P=['P1','P2','P3','P4'],ST=['HP','Atk','Def','SpA','SpD','Spe'];
let S={kutu:[],g:{},gunluk:[]};try{S={...S,...JSON.parse(localStorage.getItem(ANAHTAR)||'{}')}}catch(e){}
const kaydet=()=>{try{localStorage.setItem(ANAHTAR,JSON.stringify(S))}catch(e){}};
const app=document.getElementById('app'),$=s=>document.querySelector(s);
const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const duz=s=>String(s).toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const R=id=>REHBERLER.find(g=>g.id===id);
const D=id=>S.g[id]??={};
const slug=n=>duz(n).replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
let suz='hepsi',ara='',vurgu='',emin='',boxara='';

/* ---- ortak parçalar ---- */
const sim=t=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${TIP[t][2]}"/></svg>`;
const rozet=n=>{const t=TIPLER[n];if(!t)return`<span class="bdg one" style="--a:#6b4f55;--b:#6b4f55">${sim('Normal')}</span>`;
 return`<span class="bdg ${t[1]?'':'one'}" title="${E(n)}: ${t.map(x=>TIP[x][0]).join(' / ')}" style="--a:${TIP[t[0]][1]};--b:${TIP[t[1]||t[0]][1]}">${t.map(sim).join('')}${RESIM_KLASORU?`<img src="${RESIM_KLASORU}${slug(n)}.png" alt="" onerror="this.remove()">`:''}</span>`};
const tipler=n=>(TIPLER[n]||[]).map(t=>`<span class="ty" style="--a:${TIP[t][1]}">${TIP[t][0]}</span>`).join(' ');
const TIK='<svg viewBox="0 0 24 24"><path d="M4 13l5 5L20 6"/></svg>';
const tik=(a,on,l)=>`<button class="tick" data-a="${a}" aria-pressed="${!!on}" aria-label="${E(l)}">${TIK}</button>`;
const seg=(items,cur,a)=>`<div class="seg">${items.map(([k,l])=>`<button data-a="${a}:${k}" aria-pressed="${k===cur}">${E(l)}</button>`).join('')}</div>`;
const liste=a=>`<ul class="lst">${a.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`;
const tekil=n=>n.split(' / ')[0];
const ekip=(g,p)=>g.kind==='raid'?g.teams[p]:g.kind==='red'?g.teams[p].mons:g.team;
const kart=(m,o={})=>`<article class="card ${vurgu&&vurgu===m.n?'hit':''}"><div class="hd">${rozet(m.n)}<div><h3>${E(m.n)}</h3>${tipler(m.n)}</div>${o.tik||''}</div>
 <dl>${[['Eşya',m.item],['Yetenek',m.ab],['Doğa',m.nat],['Kullanım',m.when],['IV',Array.isArray(m.iv)?'':m.iv],['EV',Array.isArray(m.ev)?'':m.ev]].filter(x=>x[1]).map(([a,b])=>`<dt>${a}</dt><dd>${E(b)}</dd>`).join('')}</dl>
 ${[m.iv,m.ev,m.fs].some(Array.isArray)?`<table class="st"><tr><th></th>${ST.map(s=>`<th>${s}</th>`).join('')}</tr>${[['IV',m.iv],['EV',m.ev],['Final',m.fs]].filter(x=>Array.isArray(x[1])).map(([l,v])=>`<tr><th>${l}</th>${v.map(x=>`<td>${E(x)}</td>`).join('')}</tr>`).join('')}</table>`:''}
 <div class="mv">${(m.mv||[]).map(x=>`<span>${E(x)}</span>`).join('')}</div>${m.opt?`<p class="sm"><b>Optimal IV</b><br>${m.opt.map(E).join('<br>')}</p>`:''}${m.note?`<p class="sm">${E(m.note)}</p>`:''}</article>`;
const baslik=(g,alt)=>`<div class="gh">${afis(g.id)}<div class="w"><h1>${E(g.boss||g.name)}</h1><p>${E(alt)}</p></div></div>`;
const kaynak=g=>`<section class="w sm dim"><p>Strateji kaynağı: ${g.link?`<a href="${E(g.link)}" target="_blank" rel="noopener">${E(g.src)}</a>`:E(g.src)}. ${g.forum?`Aynı takımın <a href="${E(g.forum)}" target="_blank" rel="noopener">PokeMMO forumundaki rehberi</a>. `:''}${E(g.tr||'Türkçe rehber: Rocket Team Türkiye.')}</p></section>`;

/* ---- ana sayfa ---- */
const ilerleme=g=>{const d=D(g.id);if(g.turns){const n=g.turns.length;return d.tur?[`Tur ${d.tur+1} / ${n}`,(d.tur+1)/n]:null}
 if(g.kind==='rerun'){const r=g.routes.find(r=>r.id===d.rota)||g.routes[0],t=r.e.filter(e=>e.num),n=t.filter(e=>d.ok?.[r.id]?.[e.id]).length;return n?[`${n} / ${t.length} salon`,n/t.length]:null}};
const altyazi=g=>g.turns?`${g.name}, ${g.turns.length} tur`:g.kind==='red'?'Haftalık savaş, karar ağacı':g.routes.map(r=>r.label).join(', ');
function ana(){app.innerHTML=`<div class="hero">${MANZARA}<div class="w"><h1>Karargâha hoş geldin</h1><p>Rocket Team Türkiye'nin PokeMMO operasyon merkezi. ${REHBERLER.length} rehber: görevini seç, rolünü al, sıradaki hamleni gör.</p>
 <label class="srch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15.5 15.5 22 22"/></svg><input id="ara" type="search" placeholder="Pokémon, hamle, eşya veya salon" aria-label="Tüm rehberlerde ara" autocomplete="off" value="${E(ara)}"></label></div></div><div class="serit"></div>
 <section class="w" id="sonuc" aria-live="polite"></section>`;sonuc()}
function sonuc(){const q=duz(ara.trim()),el=$('#sonuc');if(q.length>1)return el.innerHTML=bul(q);
 const gs=REHBERLER.filter(g=>suz==='hepsi'||(suz==='raid')===(g.kind==='raid'));
 el.innerHTML=`<div class="row" style="margin-bottom:18px;justify-content:space-between"><h2 style="font-size:clamp(24px,3vw,32px)">Görevini seç</h2>${seg([['hepsi','Tümü'],['raid','Raidler'],['rerun','Rerunlar']],suz,'suz')}</div><div class="posters">${gs.map(g=>{const i=ilerleme(g);return`<a class="poster" style="--g:${RENK[g.id]}" href="#${g.id}">${afis(g.id)}<div><h3>${E(g.boss||g.name)}</h3><span>${E(altyazi(g))}</span>${i?`<span><b>${i[0]}</b></span><span class="bar"><i style="width:${i[1]*100}%"></i></span>`:''}</div></a>`}).join('')}</div>`}
function bul(q){const out=[];const has=s=>s&&duz(s).includes(q);
 for(const g of REHBERLER){const hits=[];const roles=g.kind==='raid'?P:g.kind==='red'?['inf','bls']:[''];
  for(const p of roles)for(const m of ekip(g,p))if(has(m.n)||has(m.item)||has(m.ab)||(m.mv||[]).some(has)){const mv=(m.mv||[]).join(', ');hits.push(`<button class="step" style="background:var(--card);color:var(--ink)" data-a="git:${g.id}:takim:${p}:${E(m.n)}">${rozet(m.n)}<span>${E(m.n)}<small>${[p&&(g.kind==='red'?g.teams[p].label:p),m.item,mv].filter(Boolean).map(E).join(' · ')}</small></span></button>`)}
  if(g.kind==='rerun')for(const r of g.routes)for(const e of r.e)if(e.num&&(has(e.n)||(e.alts||[]).some(has)))hits.push(`<button class="step" style="background:var(--card);color:var(--ink)" data-a="git:${g.id}:rota:${r.id}:${e.id}"><span class="no" style="background:${RENK[g.id]};color:#fff">${e.num}</span><span>${E(e.n)}<small>${E(r.label)} · ${E(e.leads.join(' + '))}</small></span></button>`);
  if(g.kind==='red')for(const p of roles)for(const l of g.teams[p].leads)if(has(l.name))hits.push(`<button class="step" style="background:var(--card);color:var(--ink)" data-a="git:red:agac:${p}:${l.id}">${rozet(l.name)}<span>Rakip lead: ${E(l.name)}<small>${E(g.teams[p].label)} · ${E(g.regions[l.region])}</small></span></button>`);
  if(hits.length)out.push(`<div style="margin-bottom:26px"><h3 style="margin-bottom:10px;font-size:20px">${E(g.boss||g.name)} <span class="dim">${hits.length}</span></h3><div class="cards">${hits.join('')}</div></div>`)}
 return out.join('')||'<p>Sonuç yok. Pokémon, hamle ve eşya adlarını İngilizce yaz (ör. Garchomp, Focus Blast).</p>'}

/* ---- raid ---- */
function raid(g){const d=D(g.id),p=d.rol||'P1',tab=d.tab||'tur';
 app.innerHTML=`<div style="--g:${RENK[g.id]}">${baslik(g,`${g.name}. ${g.place}.`)}<div class="bar2"><div class="w">${seg(P.map(x=>[x,x]),p,'rol')}${seg([['tur','Savaş'],['takim','Takım'],['tablo','Tablo'],['kural','Kurallar']],tab,'tab')}</div></div>
 <div class="w" style="padding-top:22px">${{tur:raidTur,takim:raidTakim,tablo:raidTablo,kural:raidKural}[tab](g,d,p)}</div>${kaynak(g)}</div>`;
 const c=$('.turns [aria-current]');if(c){const b=c.parentNode;b.scrollLeft=c.offsetLeft-b.offsetLeft-b.clientWidth/2+22}}
const hamle=x=>[x.m,x.sub].filter(Boolean).join(' ');
const uyari=t=>t.warn||t.at?`<div class="warn ${t.reset?'rs':''}">${t.at?`<b>${E(t.at)}</b>`:''}${E(t.warn)}</div>`:'';
function raidTur(g,d,p){const i=Math.min(d.tur||0,g.turns.length-1),t=g.turns[i],n=g.turns[i+1],k=P.indexOf(p),me=t.a[k];
 return`<div class="fight"><div class="in"><div class="turns">${g.turns.map((x,j)=>`<button data-a="tur:${j}" class="${j<i?'past':''}" ${j===i?'aria-current="step"':''}>${E(x.l)}</button>`).join('')}</div>
 ${t.phase?`<p>${E(t.phase)}</p>`:''}<div class="me">${rozet(tekil(me.p))}<div><i>${p}: ${E(me.p)}</i><b>${E(hamle(me))}</b>${me.alt?`<i>Alternatif: ${E(me.alt)}</i>`:''}</div></div>
 ${me.note?`<div class="warn">${E(me.note)}</div>`:''}${uyari(t)}
 ${t.hp?`<div><div class="row" style="margin-bottom:6px"><span>${E(t.hpl||'Boss HP')}</span><b style="margin-left:auto">${E(t.hp)}</b></div><div class="hpb"><i style="width:${t.hpn||0}%"></i></div></div>`:''}
 <div class="mates">${t.a.map((x,j)=>j===k?'':`<div class="mate">${rozet(tekil(x.p))}<div><small>${P[j]}: ${E(x.p)}</small><b>${E(hamle(x))}</b>${x.alt?`<small>Alt: ${E(x.alt)}</small>`:''}${x.note?`<small>${E(x.note)}</small>`:''}</div></div>`).join('')}</div></div></div>
 <div class="nav"><button class="btn" data-a="turg:-1" ${i?'':'disabled'} aria-label="Önceki tur">Geri</button><button class="btn" data-a="tur:0" ${i?'':'disabled'}>Başa al</button>
 ${n?`<button class="btn p" data-a="turg:1">Sonraki: ${E(n.a[k].p)}, ${E(hamle(n.a[k]))}</button>`:'<button class="btn" disabled>Son tur</button>'}</div>`}
function raidTakim(g,d,p){const hz=d.hazir?.[p]||{},n=Object.values(hz).filter(Boolean).length,ro=g.roles[p];
 return`<div class="row" style="margin-bottom:16px"><h2 class="h2" style="margin:0">${p}: ${n} / 6 hazır</h2><button class="btn" style="margin-left:auto" data-a="hzsil">${emin==='hz'?'Emin misin?':'Sıfırla'}</button></div>
 ${ro.role?`<p style="margin-bottom:10px;font-weight:600">${E(ro.role)}</p>`:''}${ro.note?`<div class="warn" style="margin-bottom:16px">${E(ro.note)}</div>`:''}
 <p class="dim" style="margin-bottom:14px">Party sırası 1'den 6'ya. Hazır olan build'i işaretle; Pokémon kutuna da eklenir.</p><div class="cards">${g.teams[p].map(m=>kart(m,{tik:tik('hz:'+m.s,hz[m.s],m.n+' hazır')})).join('')}</div>`}
function raidTablo(g,d,p){const k=P.indexOf(p);return`<div class="scroll"><table class="mx"><thead><tr><th class="name">Tur</th>${P.map(x=>`<th>${x}</th>`).join('')}<th>Kontrol</th></tr></thead><tbody>${g.turns.map((t,i)=>`<tr><td class="name"><button class="btn" data-a="turac:${i}">${E(t.l)}</button>${t.hp?`<small>${E(t.hp)}</small>`:''}</td>${t.a.map((x,j)=>`<td class="${j===k?'me2':''}"><b>${E(hamle(x))}</b><small>${E(x.p)}${x.alt?', alt: '+E(x.alt):''}${x.note?'. '+E(x.note):''}</small></td>`).join('')}<td>${E([t.at,t.warn].filter(Boolean).join(': '))||'—'}</td></tr>`).join('')}</tbody></table></div>`}
const kontroller=(g,d,a)=>`<ul class="lst">${a.map((c,i)=>`<li class="row"><span class="grow">${E(c)}</span>${tik('kon:'+i,d.kon?.[i],c)}</li>`).join('')}</ul>`;
function raidKural(g,d){return`<div class="two">${g.speed.length?`<div><h2 class="h2">Hız sırası</h2>${liste(g.speed)}</div>`:''}${g.hp?`<div><h2 class="h2">Boss HP eşikleri</h2><ul class="lst">${g.hp.map(h=>`<li><div class="row"><b>${E(h[1])}</b><span style="margin-left:auto">${E(h[0])}</span></div><div class="pr" style="margin-top:6px"><i style="width:${parseInt(h[0])}%"></i></div></li>`).join('')}</ul></div>`:''}
 ${g.checks?`<div><h2 class="h2">Başlamadan önce</h2>${kontroller(g,d,g.checks)}</div>`:''}${g.rules.length?`<div><h2 class="h2">Zorunlu kurallar</h2>${liste(g.rules)}</div>`:''}${g.notes.length?`<div><h2 class="h2">Notlar</h2>${liste(g.notes)}</div>`:''}</div>`}

/* ---- tek kişilik savaş (Ho-Oh) ---- */
const CANAVAR={Entei:'Hidden Power (Ground)',Raikou:'Hidden Power (Ground)',Suicune:'Thunderbolt'};
function solo(g){const d=D(g.id),tab=d.tab||'tur';
 app.innerHTML=`<div style="--g:${RENK[g.id]}">${baslik(g,g.about+' '+g.place+'.')}<div class="bar2"><div class="w">${seg([['tur','Savaş'],['takim','Takım'],['kural','Kurallar'],['sayac','Haftalık sayaç']],tab,'tab')}</div></div>
 <div class="w" style="padding-top:22px">${{tur:soloTur,takim:g=>`<div class="cards">${g.team.map(m=>kart(m,{tik:tik('kutu:'+m.n,S.kutu.includes(m.n),m.n+' kutumda')})).join('')}</div>`,kural:raidKural,sayac:soloSayac}[tab](g,d)}</div>${kaynak(g)}</div>`;
 const c=$('.turns [aria-current]');if(c){const b=c.parentNode;b.scrollLeft=c.offsetLeft-b.offsetLeft-b.clientWidth/2+22}}
function soloTur(g,d){const i=Math.min(d.tur||0,g.turns.length-1),t=g.turns[i],n=g.turns[i+1],cv=t.a.some(x=>x.m==='CANAVAR'),c=d.cv||'Entei';
 return`<div class="fight"><div class="in"><div class="turns">${g.turns.map((x,j)=>`<button data-a="tur:${j}" class="${j<i?'past':''}" ${j===i?'aria-current="step"':''}>${E(x.l)}</button>`).join('')}</div><p class="q" style="margin:0">${E(t.at)}</p>
 ${cv?`<div><p style="margin-bottom:8px">Hangi canavar geldi?</p><div class="opts" style="grid-template-columns:repeat(3,1fr)">${Object.keys(CANAVAR).map(k=>`<button data-a="cv:${k}" aria-pressed="${k===c}">${k}</button>`).join('')}</div></div>`:''}
 <div class="trio">${t.a.map((x,j)=>{const b=x.m==='CANAVAR';return`<div class="me">${rozet(g.team[j].n)}<div><i>${g.team[j].n}</i><b>${E(b?CANAVAR[c]:x.m)}</b>${b||x.t?`<i>Hedef: ${E(b?c:x.t)}</i>`:''}</div></div>`}).join('')}</div>${t.warn?`<div class="warn">${E(t.warn)}</div>`:''}</div></div>
 <div class="nav"><button class="btn" data-a="turg:-1" ${i?'':'disabled'}>Geri</button><button class="btn" data-a="tur:0" ${i?'':'disabled'}>Başa al</button>${n?`<button class="btn p" data-a="turg:1">Sonraki tur: ${E(n.at)}</button>`:'<button class="btn p" data-a="tab:sayac">Kazandım, sayacı başlat</button>'}</div>`}
function soloSayac(g,d){const k=d.kar||[],hafta=6048e5;return`<h2 class="h2">Haftalık sayaç</h2><p style="margin-bottom:16px;max-width:60ch">Ho-Oh'yu yendiğin karakteri ekle; yeniden ne zaman savaşabileceğini gösterir.</p>
 <form id="kform" class="row" style="margin-bottom:18px"><label class="fld grow" style="max-width:340px">Karakter adı<input id="kad" required maxlength="24" placeholder="Karakter adı"></label><button class="btn p" style="align-self:end;min-height:48px">Şimdi yendim</button></form>
 ${k.length?`<ul class="lst">${k.map((x,i)=>{const r=x.z+hafta-Date.now(),s=Math.ceil(r/36e5);return`<li class="row"><span class="grow"><b>${E(x.n)}</b><br>${r>0?`${s/24|0} gün ${s%24} saat sonra (${new Date(x.z+hafta).toLocaleString('tr-TR',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})})`:'Hazır, savaşabilirsin'}</span><button class="btn" data-a="kyen:${i}">${emin==='y'+i?'Emin misin?':'Şimdi yendim'}</button><button class="btn" data-a="ksil:${i}">${emin==='s'+i?'Emin misin?':'Sil'}</button></li>`}).join('')}</ul>`:'<p class="dim">Henüz karakter eklemedin.</p>'}`}

/* ---- salon rotaları ---- */
const kalan=d=>d.bitis?Math.max(0,(d.bitis-Date.now())/1e3):d.kalan??3600;
const sure=s=>{s=Math.ceil(s);return`${String(s/60|0).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
const rotasi=g=>g.routes.find(r=>r.id===D(g.id).rota)||g.routes[0];
function tempo(g,r,d){const pc=r.e.filter(e=>e.pace&&d.pas?.[r.id]?.[e.id]!=null).pop();if(!pc)return'';const f=Math.round(d.pas[r.id][pc.id]-pc.pace*60);return`Son kontrol: plandan ${sure(Math.abs(f))} ${f<0?'geride':'önde'}`}
function rerun(g){const d=D(g.id),r=rotasi(g),tab=d.tab||'rota',ok=d.ok?.[r.id]||{},gy=r.e.filter(e=>e.num),n=gy.filter(e=>ok[e.id]).length;
 app.innerHTML=`<div style="--g:${RENK[g.id]}">${baslik(g,`${g.about} ${g.ver}.`)}<div class="bar2"><div class="w"><span class="clock" id="saat">${sure(kalan(d))}</span><button class="btn p" data-a="saat">${d.bitis?'Duraklat':'Başlat'}</button><button class="btn" data-a="rsil">${emin==='r'?'Emin misin?':'Sıfırla'}</button><span class="sm"><b>${n} / ${gy.length} salon</b> <span class="dim">${tempo(g,r,d)}</span></span><div class="pr"><i style="width:${n/gy.length*100}%"></i></div></div></div>
 <div class="w" style="padding-top:20px"><div class="row">${seg(g.routes.map(x=>[x.id,x.label]),r.id,'rota')}${seg([['rota','Rota'],['takim','Takım'],...(g.rng?[['ek','Ek bilgiler']]:[])],tab,'tab')}</div>
 ${{rota:rota,takim:rTakim,ek:rEk}[tab](g,r,d,ok)}</div>${kaynak(g)}</div>`}
function rota(g,r,d,ok){const f=d.f||{},nx=r.e.find(e=>e.num&&!ok[e.id]);let h='',buf='',reg=null;
 const bas=()=>{if(buf)h+=(reg?`<div class="reg"><h2>${E(reg.r)}</h2><span class="dim">${reg.d} / ${reg.t}</span></div>`:'')+`<div class="gyms">${buf}</div>`;buf=''};
 r.e.forEach((e,i)=>{if(e.r){bas();const a=[];for(let j=i+1;j<r.e.length&&!r.e[j].r;j++)if(r.e[j].num)a.push(r.e[j]);reg={r:e.r,t:a.length,d:a.filter(x=>ok[x.id]).length};return}
  if(e.sec){buf+=`<div class="stop" style="background:var(--g);color:#fff">${E(e.sec)}</div>`;return}
  if(f.kalan&&ok[e.id])return;if(e.h){buf+=`<div class="stop ${ok[e.id]?'ok':''}"><span class="grow">${E(e.label)}${e.pace?`<br><span class="sm">Hedef: ~${e.pace} dk kala</span>`:''}</span>${tik('ok:'+e.h,ok[e.h],e.label)}</div>`;return}
  if(f.x&&!e.x||f.ops&&e.opt)return;
  buf+=`<article id="s-${e.id}" class="gym ${ok[e.id]?'ok':''} ${e===nx?'next':''} ${vurgu===e.id?'hit':''}"><div class="hd"><div>${e.leads.slice(0,2).map(rozet).join('')}</div><div><h3>${e.num}. ${E(e.n)}</h3><span class="sm dim">${E([e.el,e.leads.join(' + ')].filter(Boolean).join(' · '))}</span></div>${tik('ok:'+e.id,ok[e.id],e.n+' tamam')}</div>
  ${e.def?`<p class="def">${E(e.def)}</p>`:''}${e.x||e.heal||e.opt||e.tags||e.pace?`<div class="row">${(e.x||[]).map(x=>`<span class="tag y">${E(x)}</span>`).join('')}${e.heal?`<span class="tag y">${E(e.heal)}</span>`:''}${e.opt?'<span class="tag">Opsiyonel</span>':''}${(e.tags||[]).map(x=>`<span class="tag">${E(x)}</span>`).join('')}${e.pace?`<span class="tag">~${e.pace} dk kala</span>`:''}</div>`:''}
  ${e.note?`<p>${E(e.note)}</p>`:''}${e.alts?`<ul class="alts">${e.alts.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:''}</article>`});bas();
 const hasX=r.e.some(e=>e.x),hasO=r.e.some(e=>e.opt),fl=(k,l)=>`<button data-a="f:${k}" aria-pressed="${!!f[k]}">${l}</button>`;
 return`<div class="lst" style="margin:16px 0">${liste(r.info).replace(/^<ul class="lst">|<\/ul>$/g,'').replace(/<li>/g,'<div>').replace(/<\/li>/g,'</div>')}<a href="${E(r.paste)}" target="_blank" rel="noopener">${E(r.label)} Pokepaste</a></div>
 <div class="seg">${fl('kalan','Yalnız kalanlar')}${hasX?fl('x','Yalnız X-Item'):''}${hasO?fl('ops','Opsiyonelleri gizle'):''}</div>${h||'<p style="padding:40px 0">Bu süzgeçte salon kalmadı.</p>'}`}
const rTakim=(g,r)=>`<div style="padding-top:20px"><div class="cards">${(g.teamAlt?.[r.id]||g.team).map(m=>kart(m,{tik:tik('kutu:'+m.n,S.kutu.includes(m.n),m.n+' kutumda')})).join('')}</div><h2 class="h2" style="margin-top:32px">Rota kuralları</h2>${liste(g.tips)}${g.paste?`<div class="row" style="margin:28px 0 12px"><h2 class="h2" style="margin:0">Showdown metni</h2><button class="btn" data-a="kopya">Kopyala</button></div><pre class="card scroll" id="paste" style="margin:0">${E(g.paste)}</pre>`:''}</div>`;
const rEk=g=>`<section><h2>RNG sözlüğü</h2><div class="cards">${g.rng.map(x=>`<div class="card" style="gap:4px"><h3>${E(x[0])}</h3><p>${E(x[1])}</p></div>`).join('')}</div></section>
 <section><h2>Atlanan salonlar ve bonus savaşlar</h2><div class="cards">${g.extra.map(e=>`<div class="card"><div class="hd">${(e.leads||[]).slice(0,2).map(rozet).join('')}<div><h3>${E(e.n)}</h3><span class="sm dim">${E(e.k)}, ${E(e.el)}</span></div></div>${e.lead?`<b>${E(e.lead)}</b>`:`<b>${E(e.leads.join(' + '))}</b>`}<p>${E(e.note)}</p>${e.alts.length?`<ul class="alts">${e.alts.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`:''}</div>`).join('')}</div></section>
 <section><h2>Klasik ve Infinity farkları</h2><div class="scroll"><table class="mx" style="min-width:0"><tr><th>Salon</th><th>Klasik</th><th>Infinity</th></tr>${g.diff.map(x=>`<tr>${x.map((c,i)=>`<td>${i?E(c):`<b>${E(c)}</b>`}</td>`).join('')}</tr>`).join('')}</table></div></section>`;

/* ---- red ---- */
const BR={kanto:'#d63b3b',unova:'#2f6fd0',sinnoh:'#8a4fd0',johto:'#c98a10',hoenn:'#1f9365'},BT={SEND:'Gönder',SWAP:'Değiştir',SACK:'Feda',SETUP:'Kur',MOVE:'Hamle',MOXIE:'Moxie',WARN:'Kontrol'};
function red(g){const d=D('red'),tk=d.takim||'inf',T=g.teams[tk],tab=d.tab||'agac';
 app.innerHTML=`<div style="--g:${RENK.red}">${baslik(g,g.about)}<div class="bar2"><div class="w">${seg(Object.entries(g.teams).map(([k,v])=>[k,v.label]),tk,'takim')}${seg([['agac','Karar ağacı'],['sweep','Sweep'],['takim','Takım'],['ozet','Özet'],['kiyas','Kıyas'],['gunluk','Günlük']],tab,'tab')}</div></div>
 <div class="w" style="padding-top:22px">${{agac:rdAgac,sweep:rdSweep,takim:rdTakim,ozet:rdOzet,kiyas:rdKiyas,gunluk:rdGunluk}[tab](g,d,tk,T)}</div>${kaynak(g)}</div>`}
const sw=x=>`<div class="sweep"><h3>${E(x.title)}</h3>${x.rows.map(r=>`<div><b>${E(r[0])}</b><span>${E(r[1])}</span></div>`).join('')}</div>`;
function rdAgac(g,d,tk,T){const l=T.leads.find(x=>x.id===d['lead_'+tk])||T.leads[0],ck=d.ck||{},br=d.br||{};let no=0;
 const dugum=(n,yol)=>{let h=n.warn?`<div class="warn">${E(n.warn)}</div>`:'';
  h+=(n.steps||[]).map(s=>{const k=yol+(++no);return`<button class="step ${ck[k]?'ok':''}" data-a="ck:${k}" aria-pressed="${!!ck[k]}"><span class="no">${no}</span><span>${s.b.map(b=>`<em>${BT[b]||b}</em>`).join('')}${E(s.t)}${s.note?`<small>${E(s.note)}</small>`:''}</span></button>`}).join('');
  if(n.moxie)h+=moxie(d);if(n.sweep){const x=g.sweeps[tk].find(s=>s.id===n.sweep);if(x)h+=sw(x)}
  if(n.jump)h+=`<button class="btn p" data-a="lead:${n.jump}">${E(n.jl)}</button>`;
  if(n.br){const c=br[yol+n.br.id];h+=`<p class="q">${E(n.br.q)}</p><div class="opts">${n.br.opts.map((o,i)=>`<button data-a="br:${yol+n.br.id}:${i}" aria-pressed="${c===i}">${E(o.label)}</button>`).join('')}</div>`;if(c!=null)h+=dugum(n.br.opts[c],yol+n.br.id+c+'-')}return h};
 return`<p style="font-weight:600;margin-bottom:14px">${E(T.banner)} <span class="dim">(${E(T.date)})</span></p><h2 class="h2">Rakip neyle açtı?</h2><div class="leads">${T.leads.map(x=>`<button data-a="lead:${x.id}" aria-pressed="${x===l}" style="--rc:${BR[x.region]}">${E(x.name)}<small>${E(cap(g.regions[x.region]))}</small></button>`).join('')}</div>
 <div class="fight" id="cozum" style="margin-top:22px;scroll-margin-top:150px"><div class="in"><div class="me">${rozet(tekil(l.name).replace('*',''))}<div><i>${E(cap(g.regions[l.region]))}</i><b>${E(l.name)}</b></div></div><div class="steps">${dugum(T.flows[l.id],tk+l.id+'-')}</div><button class="btn" style="justify-self:start" data-a="bastan">Baştan al</button></div></div>`}
const cap=s=>s[0]+s.slice(1).toLocaleLowerCase('en');
function moxie(d){const a={Blastoise:'Sucker Punch ×2',Charizard:'Protect → Sucker Punch',Venusaur:'KONTROL. TR: Sucker Punch ×2 | Colored: Brave Bird (güneşte SP ×2)'},b={Pikachu:'Sucker Punch',Venusaur:'Sucker Punch',Blastoise:'KONTROL. Sucker Punch (×1 veya ×2)',Snorlax:'Superpower (Atk/Def düşer)'},x=d.m1||'Blastoise',y=d.m2||'Pikachu',lv=d.mx||0;
 const s=(o,c,k)=>`<div class="opts">${Object.keys(o).map(n=>`<button data-a="${k}:${n}" aria-pressed="${n===c}">${n}</button>`).join('')}</div><div class="warn"><b>${c}</b>${E(o[c])}</div>`;
 return`<p class="q">Moxie seviyesi</p><div class="opts">${[0,1,2].map(n=>`<button data-a="mx:${n}" aria-pressed="${n===lv}">+${n}</button>`).join('')}</div><p class="q">2. rakip (+1)</p>${s(a,x,'m1')}<p class="q">Kalan (+2)</p>${s(b,y,'m2')}`}
const rdSweep=(g,d,tk)=>`<div class="cards">${g.sweeps[tk].map(x=>`<div style="border:1.5px solid var(--line);border-radius:18px">${sw(x)}</div>`).join('')}</div>`;
const rdTakim=(g,d,tk,T)=>`<div class="cards">${T.mons.map(m=>kart(m,{tik:tik('kutu:'+m.n,S.kutu.includes(m.n),m.n+' kutumda')})).join('')}</div>${T.checks?`<div class="two" style="margin-top:32px"><div><h2 class="h2">Savaş öncesi kontrol</h2>${kontroller(g,d,T.checks)}</div><div><h2 class="h2">Kaynaklar arası farklar</h2>${liste(T.notes)}</div></div>`:''}`;
const rdOzet=(g,d,tk,T)=>`<ul class="lst">${T.leads.map(l=>`<li><b>${E(l.name)}</b> <span class="tag" style="background:${BR[l.region]};color:#fff">${E(cap(g.regions[l.region]))}</span><br>${E(l.sum)}</li>`).join('')}</ul>`;
const rdKiyas=g=>`<div class="scroll"><table class="mx" style="min-width:760px"><tr><th class="name">Bölge</th><th>Infernape + Jolteon</th><th>Blissey</th></tr>${g.cmp.map(c=>`<tr><td class="name"><b>${E(c.label)}</b></td>${['inf','bls'].map(k=>`<td><b>${E(c[k].sw)}</b><br>${E(c[k].mv)}<small>${E(c[k].diff)}</small></td>`).join('')}</tr>`).join('')}</table></div>`;
const bugun=()=>{const t=new Date;return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
function rdGunluk(g,d,tk){const j=S.gunluk,w=j.filter(x=>x.s==='Kazandım').length;return`<form id="gform" class="card" style="margin-bottom:20px"><div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr))"><label class="fld">Tarih<input id="gt" type="date" value="${bugun()}"></label><label class="fld">Takım<select id="gk">${Object.entries(g.teams).map(([k,v])=>`<option ${k===tk?'selected':''}>${E(v.label)}</option>`).join('')}</select></label><label class="fld">Bölge / lead<input id="gl" required placeholder="Kanto / Pikachu"></label><label class="fld">Sonuç<select id="gs"><option>Kazandım</option><option>Zorlandım</option><option>Kaybettim</option></select></label></div><button class="btn p">Kaydı ekle</button></form>
 ${j.length?`<p style="margin-bottom:12px"><b>${j.length} savaş, %${Math.round(w/j.length*100)} kazanma</b></p><ul class="lst">${j.map((x,i)=>`<li class="row"><span class="grow"><b>${E(x.s)}</b>, ${E(x.l)}<br><span class="sm dim">${E(x.t)}, ${E(x.k)}</span></span><button class="btn" data-a="gsil:${i}">${emin==='g'+i?'Emin misin?':'Sil'}</button></li>`).reverse().join('')}</ul>`:'<p class="dim">Henüz savaş kaydı yok. İlk savaşını yukarıdan ekle.</p>'}`}

/* ---- kutum ---- */
function kutum(){app.innerHTML=`<div style="--g:var(--red)"><section class="w"><h1 style="font-size:clamp(32px,5vw,48px);font-weight:800">Kutum</h1><p style="margin:10px 0 20px;max-width:62ch">Elindeki Pokémon'lara dokun; hangi role hazır olduğun aşağıda sıralansın. Yalnızca türe bakar, IV ve doğayı takım kartından kontrol et.</p>
 <div class="row" style="margin-bottom:16px"><label class="fld grow" style="max-width:320px"><input id="boxara" type="search" placeholder="Pokémon ara" aria-label="Pokémon ara" value="${E(boxara)}"></label><b>${S.kutu.length} / ${Object.keys(TIPLER).length}</b><button class="btn" data-a="kutusil">${emin==='k'?'Emin misin?':'Kutuyu boşalt'}</button></div><div class="box" id="box"></div></section>
 <section class="w"><h2>Hazır olduğun roller</h2><div class="cards" id="hazirlik"></div></section></div>`;kutuciz()}
function kutuciz(){const q=duz(boxara);$('#box').innerHTML=Object.keys(TIPLER).filter(n=>duz(n).includes(q)).map(n=>`<button data-a="kutu:${n}" aria-pressed="${S.kutu.includes(n)}">${rozet(n)}${E(n)}</button>`).join('')||'<p>Bu adda Pokémon yok.</p>';
 const a=[];for(const g of REHBERLER)for(const p of g.kind==='raid'?P:g.kind==='red'?['inf','bls']:['']){const t=[...new Set(ekip(g,p).map(m=>m.n))],ek=t.filter(n=>!S.kutu.includes(n));a.push({g,p,t,ek,o:1-ek.length/t.length})}
 a.sort((x,y)=>y.o-x.o);$('#hazirlik').innerHTML=a.map(x=>`<button class="rd" style="--g:${RENK[x.g.id]}" data-a="git:${x.g.id}:takim:${x.p}:"><b>${E(x.g.boss||x.g.name)} ${E(x.g.kind==='red'?x.g.teams[x.p].label:x.p)}</b><span class="pr"><i style="width:${x.o*100}%"></i></span><span class="sm">${x.t.length-x.ek.length} / ${x.t.length} tür${x.ek.length?`. Eksik: ${E(x.ek.join(', '))}`:'. Tamam!'}</span></button>`).join('')}

/* ---- yönlendirme ve olaylar ---- */
const id=()=>location.hash.slice(1)||'ana';
let sayfa='';
function ciz(){let i=id(),g=R(i);if(!g&&i!=='kutum')i='ana';const yeni=i!==sayfa,y=scrollY,sl=[...document.querySelectorAll('.bar2 .seg')].map(e=>e.scrollLeft);sayfa=i;
 document.querySelectorAll('[data-nav]').forEach(a=>a.dataset.nav===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.body.classList.toggle('us',i==='ana');g?{raid,rerun,red,solo}[g.kind](g):i==='kutum'?kutum():ana();
 document.querySelectorAll('.bar2 .seg').forEach((e,k)=>{if(!yeni)e.scrollLeft=sl[k]||0});scrollTo(0,yeni?0:y);if(vurgu){const h=$('.hit');if(h)h.scrollIntoView({block:'center'});vurgu=''}}
let et;const onay=(k,f)=>{clearTimeout(et);if(emin===k){emin='';f()}else{emin=k;et=setTimeout(()=>{emin='';ciz()},3500)}};
const ekle=n=>{if(!S.kutu.includes(n))S.kutu.push(n)};
const A={suz(v){suz=v;sonuc();return 1},
 rol(v,d){d.rol=v},tab(v,d){d.tab=v},tur(v,d){d.tur=+v},turg(v,d,g){d.tur=Math.max(0,Math.min(g.turns.length-1,(d.tur||0)+ +v))},turac(v,d){d.tur=+v;d.tab='tur'},
 hz(v,d,g){const p=d.rol||'P1',h=((d.hazir??={})[p]??={});h[v]=!h[v];if(h[v])ekle(g.teams[p][v-1].n)},hzsil(v,d){onay('hz',()=>{(d.hazir??={})[d.rol||'P1']={}})},
 kon(v,d){(d.kon??={})[v]=!d.kon[v]},
 saat(v,d){if(d.bitis){d.kalan=kalan(d);d.bitis=0}else{const k=kalan(d)||3600;d.bitis=Date.now()+k*1e3}},
 rsil(v,d,g){onay('r',()=>{const r=rotasi(g).id;if(d.ok)d.ok[r]={};if(d.pas)d.pas[r]={};d.bitis=0;d.kalan=3600})},
 rota(v,d){d.rota=v},f(v,d){(d.f??={})[v]=!d.f[v]},
 ok(v,d,g){const r=rotasi(g),o=((d.ok??={})[r.id]??={}),e=r.e.find(e=>(e.h||e.id)===v);o[v]=!o[v];const p=((d.pas??={})[r.id]??={});if(o[v]&&e.pace&&d.bitis)p[v]=kalan(d);else delete p[v]},
 takim(v,d){d.takim=v},lead(v,d){d['lead_'+(d.takim||'inf')]=v;A.bastan(0,d);setTimeout(()=>$('#cozum')?.scrollIntoView({block:'start'}))},ck(v,d){(d.ck??={})[v]=!d.ck[v]},
 br(v,d,g,i){(d.br??={})[v]=+i;},bastan(v,d){d.ck={};d.br={};d.mx=0},mx(v,d){d.mx=+v},m1(v,d){d.m1=v},m2(v,d){d.m2=v},
 cv(v,d){d.cv=v},kyen(v,d){onay('y'+v,()=>d.kar[v].z=Date.now())},ksil(v,d){onay('s'+v,()=>d.kar.splice(+v,1))},
 gsil(v){onay('g'+v,()=>S.gunluk.splice(+v,1))},
 kutu(n){const i=S.kutu.indexOf(n);i<0?S.kutu.push(n):S.kutu.splice(i,1)},kutusil(){onay('k',()=>S.kutu=[])},
 kopya(v,d,g,_,b){navigator.clipboard?.writeText(g.paste).then(()=>b.textContent='Kopyalandı',()=>b.textContent='Metni seçip kopyala');return 1},
 git(i,_,__,tab,b,rol,ad){const d=D(i),g=R(i);d.tab=tab;if(g.kind==='raid')d.rol=rol;if(g.kind==='red')d.takim=rol;if(tab==='rota'){d.rota=rol;d.f={}}if(tab==='agac'){d['lead_'+rol]=ad;A.bastan(0,d)}vurgu=ad||'';kaydet();location.hash=i;return 1}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const [a,v,w,x,y]=b.dataset.a.split(':'),g=R(id());
 const stop=A[a](v,g?D(g.id):{},g,w,b,x,y);kaydet();if(stop)return;const key=b.dataset.a;
 if(sayfa==='kutum'&&a==='kutu'){const y=scrollY;kutum();scrollTo(0,y)}else ciz();
 [...document.querySelectorAll('[data-a]')].find(q=>q.dataset.a===key)?.focus({preventScroll:true})});
document.addEventListener('input',e=>{if(e.target.id==='ara'){ara=e.target.value;sonuc()}if(e.target.id==='boxara'){boxara=e.target.value;kutuciz()}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='kform'){(D('hooh').kar??=[]).push({n:$('#kad').value.trim(),z:Date.now()});kaydet();return ciz()}if(e.target.id!=='gform')return;S.gunluk.push({t:$('#gt').value,k:$('#gk').value,l:$('#gl').value,s:$('#gs').value});kaydet();ciz()});
document.addEventListener('keydown',e=>{const g=R(id());if(!g||!g.turns||(D(g.id).tab||'tur')!=='tur'||/INPUT|SELECT/.test(e.target.tagName)||e.altKey||e.ctrlKey||e.metaKey)return;const v={ArrowRight:1,ArrowLeft:-1}[e.key];if(v){e.preventDefault();A.turg(v,D(g.id),g);kaydet();ciz()}});
setInterval(()=>{const g=R(id());if(!g||g.kind!=='rerun')return;const d=D(g.id),k=kalan(d),s=$('#saat');if(d.bitis&&!k){d.bitis=0;d.kalan=0;kaydet();ciz();return}if(s){s.textContent=sure(k);s.classList.toggle('lo',k<600)}},250);
addEventListener('hashchange',ciz);ciz();
}
