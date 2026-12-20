import {$,$$,dstr,dn,weekStart,esc,toast,e1rm,download} from './util.js';
import {BANK,SUBM,imgUrl,imgLocal,muscleOf,CHARS,QUOTES} from './data.js';
import {S,init,save,today,getUser,loginGoogle,logout} from './store.js';
const prog=()=>S.program||{},dk=()=>Object.keys(prog()).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true})),
sched=d=>{const q=S.plan;if(!q?.start||!q.cycle?.length)return null;const L=q.cycle.length;return q.cycle[(((dn(d)-dn(q.start))%L)+L)%L]},
imgOf=n=>imgUrl(n)||S.custom[n]?.img||'';
let fo=null,fdir=0,hh=[],day='',cal=new Date(),charts={},rec=null,tick=0,endAt=0,actx,page='workout';
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const lset=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const hist=n=>(S.history[n]||[]).filter(e=>typeof e.value==='number');
const last=n=>[...hist(n)].sort((a,b)=>b.date.localeCompare(a.date))[0];
const onToday=e=>dstr(new Date(e.date))===today();
const imgTag=(n,cls)=>{const r=imgUrl(n),src=r?imgLocal(n):(S.custom[n]?.img||'');
 return src?`<img ${cls?`class="${cls}" `:''}loading="lazy" src="${esc(src)}" data-r="${esc(r)}" alt="" onerror="if(this.dataset.r&&!this.dataset.f){this.dataset.f=1;this.src=this.dataset.r}else this.style.visibility='hidden'">`:`<div class="ph ${cls||''}">🏋️</div>`};
const fv=v=>v>=1000?(v/1000).toFixed(1).replace('.',',')+' ton':Math.round(v)+' kg',open=new Set(),vol=e=>e.list?e.list.reduce((a,x)=>a+x.w*x.r,0):e.value*e.sets*e.reps;
const sumry=e=>{if(!e.list)return `${e.sets}${e.type==='Failure Set'?'🔥':''} set × ${e.reps} rep × ${e.value} kg`;
 const same=e.list.every(x=>x.w===e.list[0].w);
 return (same?`${e.list[0].w} kg × ${e.list.map(x=>x.r).join('/')}`:e.list.map(x=>`${x.w}×${x.r}`).join(' · ')+' kg')+(e.type==='Failure Set'?' 🔥':'')};
const status=d=>S.daily.status[d]||{};
const fmt=l=>`${String(Math.floor(l/60)).padStart(2,'0')}:${String(l%60).padStart(2,'0')}`;
const grid={color:'rgba(128,128,128,.2)'},tk={color:'#9ca3af'};
function chart(id,cfg){charts[id]?.destroy();charts[id]=new Chart($('#'+id),cfg)}
const themed=a=>`rgba(${getComputedStyle(document.documentElement).getPropertyValue('--c')},${a})`;

function render(){
  if(S.daily.date!==today())S.daily={date:today(),status:{}};
  $('#streak').textContent=S.streak.count>0?`| 🔥 ${S.streak.count} Hari`:'';
  $('#title').textContent='Jadwal Gym '+(localStorage.getItem('gymUsername')||'Deo');
  renderWorkout();
  renderSess();if(page==='set')renderAcct();if(page==='stats')renderStats();if(page==='cal')renderCal();if(page==='body')renderBody();
}
const summ=()=>{const st=Object.values(status(day)).filter(x=>x.status==='completed'),v=st.reduce((a,x)=>a+vol(x),0),
  m=S.daily.start?Math.max(1,Math.round(((S.daily.end?Date.parse(S.daily.end):Date.now())-Date.parse(S.daily.start))/6e4)):0;
  return `<div class="g3 stat"><div><b>⏱ ${S.daily.start&&!S.daily.end&&!ls('showTimer',false)?'berjalan':m?m+' mnt':'–'}</b><small>durasi</small></div><div><b>📦 ${fv(v)}</b><small>volume</small></div><div><b>🏆 ${st.filter(x=>x.pr).length}</b><small>PR hari ini</small></div></div><button id="fstart" class="btn pri">▶ Mulai Mode Fokus</button>`};
function renderWorkout(){
  if(!dk().length){S.program={'Day 1':{title:'',ex:[]}};save()}
  const ks=dk(),st0=sched(today());
  if(!prog()[day])day=ks.includes(st0)?st0:(ks[0]||'');
  $('#days').innerHTML=ks.map(d=>{const L=prog()[d].ex.length,full=L>0&&Object.keys(status(d)).length===L;
    return `<button data-d="${esc(d)}" class="${d===day?'on ':''}${full?'done':''}"><b>${esc(d)}${d===st0?' 📍':''}</b><br><small>${esc(prog()[d].title||'Baru')} ${CHARS[cur].emo}</small></button>`}).join('')+'<button id="addday"><b>＋</b><br><small>Day</small></button><button id="sched"><b>🗓</b><br><small>Jadwal</small></button>';
  const banner=st0==='rest'?'<div class="mini">😴 Hari ini jadwalnya <b>Rest Day</b>. Tetap boleh latihan kalau mau.</div>':'';
  if(!day){$('#workout').innerHTML=banner+'<p class="muted">Belum ada Day. Tap ＋ Day, beri nama, lalu pilih latihan dari bank latihan (Push / Pull / Leg).</p>';return}
  const {title,ex}=prog()[day],st=status(day),n=Object.keys(st).length;
  $('#workout').innerHTML=banner+`<div class="row"><h2>${esc(title||day)} ${CHARS[cur].emo}</h2><button id="edit" class="btn" style="width:auto;padding:6px 12px">✏️ Edit</button></div>`+(ex.length?summ()+`<div class="row"><span>Progres Hari Ini</span><span>${n}/${ex.length}</span></div><div class="bar"><i style="width:${n/ex.length*100}%"></i></div>`:'<p class="muted">Belum ada latihan. Tap ✏️ Edit untuk memilih dari bank latihan.</p>')+
   ex.map((name,i)=>{const s=st[i];let info='';
    if(s?.status==='completed'&&!open.has(day+i))return `<div class="ex fold" data-a="open" data-i="${i}"><span>✅ <b>${esc(name)}</b> · ${sumry(s)}</span><span>▾</span></div>`;
    if(s?.status==='completed')info=`<b style="color:#34d399">✅ ${sumry(s)}</b>`;
    else if(!s){const l=last(name),pr=Math.max(0,...hist(name).map(e=>e.value));info=`<span class="muted">${l?'Terakhir: '+sumry(l)+(pr?` · 🏆 ${pr} kg`:''):'Belum ada catatan'}</span>`}
    else if(s.status==='skipped')info='<b style="color:#fbbf24">❌ Dilewati</b>';
    const acts=s?`<button data-a="hist" data-i="${i}">Riwayat</button>${s.status==='completed'?`<button data-a="open" data-i="${i}">Lipat</button>`:''}<button class="" data-a="rec" data-i="${i}" style="background:#2563eb">Ubah</button><button data-a="undo" data-i="${i}" style="background:#dc2626">Urungkan</button>`
      :`<button data-a="hist" data-i="${i}">Riwayat</button><button data-a="rec" data-i="${i}" style="background:#059669">Catat</button><button data-a="skip" data-i="${i}" style="background:#d97706">Lewati</button>`;
    const im=imgOf(name);return `<div class="ex">${imgTag(name)}<div class="btns"><h4>${esc(name)}</h4>${im?'':`<a class="muted" target="_blank" rel="noopener" href="https://www.youtube.com/results?search_query=${encodeURIComponent(name+' exercise form')}">▶ Lihat contoh gerakan</a><br>`}${info}<div class="acts">${acts}</div></div></div>`}).join('')+(ex.length?`<button id="finish" class="btn ok" ${n<ex.length?'disabled':''}>Selesaikan Latihan Hari Ini</button>`:'');
}
function firstToday(){ // streak naik sekali per hari
  if(Object.values(S.daily.status).some(d=>Object.keys(d).length))return;
  const l=S.streak.lastDate,t=today(),diff=l?dn(t)-dn(l):null;
  const gapRest=()=>{for(let k=1;k<diff;k++)if(sched(new Date((dn(l)+k)*864e5).toISOString().slice(0,10))!=='rest')return false;return true}; // rest day tidak memutus streak
  if(diff===null||(diff>1&&!gapRest()))S.streak.count=1;else if(diff>=1)S.streak.count++;else if(!S.streak.count)S.streak.count=1;
  S.streak.lastDate=t;
}
const modal=(h,wide)=>{$('#modal-body').innerHTML=h;$('#modal').classList.toggle('wide',!!wide);$('#modal').classList.remove('hidden')};
const closeModal=()=>{$('#modal').classList.add('hidden');charts.h?.destroy()};
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.dataset.close!==undefined)closeModal()});

function loadRec(i){const name=prog()[day].ex[i],s=status(day)[i],done=s?.status==='completed',l=done?s:last(name);
  const rows=l?(l.list?l.list.map(x=>({w:x.w,r:x.r,ok:done})):Array.from({length:l.sets||1},()=>({w:l.value,r:l.reps,ok:done}))):[{w:'',r:'',ok:false}];
  rec={i,name,rows,notes:done?(s.notes||''):'',f:done&&s.type==='Failure Set'}}
const openRec=i=>{loadRec(i);recRender()};
const setsHtml=()=>`<div class="srow sh"><span>Set</span><span>Beban (kg)</span><span>Rep</span><span>✔</span></div>
 ${rec.rows.map((x,n)=>`<div class="srow"><span>${n+1}</span><div class="stp"><button data-rc="wm" data-n="${n}">−</button><input type="number" inputmode="decimal" step="any" data-f="w" data-n="${n}" value="${x.w}"><button data-rc="wp" data-n="${n}">+</button></div><div class="stp"><button data-rc="rm" data-n="${n}">−</button><input type="number" inputmode="numeric" data-f="r" data-n="${n}" value="${x.r}"><button data-rc="rp" data-n="${n}">+</button></div><input type="checkbox" data-f="ok" data-n="${n}" ${x.ok?'checked':''}></div>`).join('')}
 <div class="g2"><button class="btn" data-rc="add">＋ Set</button><button class="btn" data-rc="del">− Hapus set</button></div>`;
function recRender(){const {name}=rec,l=last(name),pr=Math.max(0,...hist(name).map(e=>e.value)),st=ls('wstep',2.5),up=l&&(l.list?l.list.every(x=>x.r>=12):l.reps>=12);
  modal(`<div class="row"><h3>Catat: ${esc(name)}</h3><button data-close style="width:auto;background:none;color:inherit;border:0;font-size:1.5rem">×</button></div>
   <div class="mini">Terakhir: ${l?`${sumry(l)} (1RM ≈ ${e1rm(l.value,l.reps)} kg)`:'belum ada catatan'}${pr?` · 🏆 PR ${pr} kg`:''}</div>
   ${up?`<div class="mini pr">💡 Semua rep ≥12, coba naikkan beban ${st} kg.</div>`:''}
   ${setsHtml()}
   <label>Catatan<textarea id="r-n" rows="2">${esc(rec.notes)}</textarea></label>
   <label class="chk"><input id="r-f" type="checkbox" ${rec.f?'checked':''}> 🔥 Failure Set (set terakhir)</label>
   <div class="g2"><button class="btn" data-close>Batal</button><button class="btn pri" id="r-save">Simpan</button></div>`)}
const rerec=()=>{if(fo){fdir=0;focusRender()}else recRender()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b||!rec)return;
  const n=+b.dataset.n,a=b.dataset.rc,Rw=rec.rows,st=ls('wstep',2.5),num=v=>parseFloat(v)||0,rd=v=>Math.round(v*100)/100;
  if(a==='wm')Rw[n].w=Math.max(0,rd(num(Rw[n].w)-st));else if(a==='wp')Rw[n].w=rd(num(Rw[n].w)+st);
  else if(a==='rm')Rw[n].r=Math.max(0,num(Rw[n].r)-1);else if(a==='rp')Rw[n].r=num(Rw[n].r)+1;
  else if(a==='add'){const z=Rw[Rw.length-1];Rw.push({w:z.w,r:z.r,ok:false})}else if(a==='del'&&Rw.length>1)Rw.pop();
  rerec()});
document.addEventListener('input',e=>{const t=e.target;if(!rec)return;if(t.dataset.f==='w'||t.dataset.f==='r')rec.rows[+t.dataset.n][t.dataset.f]=t.value;else if(t.id==='r-n')rec.notes=t.value});
document.addEventListener('change',e=>{const t=e.target;if(!rec)return;
  if(t.dataset.f==='ok'){rec.rows[+t.dataset.n].ok=t.checked;if(t.checked&&ls('autoTimer',false))startTimer()}else if(t.id==='r-f')rec.f=t.checked});
function saveRec(){
  let Rw=rec.rows.filter(x=>x.ok);if(!Rw.length)Rw=rec.rows;
  const list=Rw.map(x=>({w:parseFloat(x.w),r:parseInt(x.r)}));
  if(!list.every(x=>x.w>=0&&x.r>0)){toast('Isi beban & rep dengan angka valid.',true);return false}
  const {i,name}=rec,old=hist(name).filter(e=>!onToday(e)),best=Math.max(0,...old.map(e=>e.value)),
   top=list.reduce((a,b)=>b.w>a.w||(b.w===a.w&&b.r>a.r)?b:a),isPr=best>0&&top.w>best;
  const entry={date:new Date().toISOString(),sets:list.length,reps:top.r,value:top.w,type:rec.f?'Failure Set':'Set Utama',notes:rec.notes.trim(),list,pr:isPr};
  firstToday();S.daily.start??=entry.date;delete S.daily.end;
  S.history[name]=[...(S.history[name]||[]).filter(e=>!onToday(e)),entry];
  (S.daily.status[day]??={})[i]={status:'completed',...entry};
  save();if(!fo)closeModal();render();
  toast(isPr?'🏆 Rekor beban baru!':'Catatan disimpan!');return true}
function drawH(m){const h=hh;chart('h',{type:'line',data:{labels:h.map(e=>dstr(new Date(e.date)).slice(5)),datasets:[{data:h.map(e=>m==='r'?e1rm(e.value,e.reps):e.value),borderColor:themed(1),backgroundColor:themed(.2),fill:true,tension:.2}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:tk,grid},y:{ticks:tk,grid}}}})}
function showHist(i){
  const name=prog()[day].ex[i],h=[...hist(name)].sort((a,b)=>a.date.localeCompare(b.date));hh=h;
  const pr=h.length?h.reduce((a,b)=>b.value>a.value?b:a):null,b1=h.length?Math.max(...h.map(e=>e1rm(e.value,e.reps))):0,dd=d=>new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
  modal(`<div class="row"><h3>Riwayat: ${esc(name)}</h3><button data-close style="width:auto;background:none;color:inherit;border:0;font-size:1.5rem">×</button></div>
   ${pr?`<div class="mini">🏆 PR: <b>${pr.value} kg</b> (${dd(pr.date)}) · 1RM terbaik ≈ <b>${b1} kg</b></div><div class="chips"><button data-hm="w" class="on">Beban</button><button data-hm="r">1RM</button></div>`:''}
   <div class="ch" style="height:180px"><canvas id="h"></canvas></div>
   ${h.length?[...h].reverse().map(e=>`<div class="mini"><span class="muted">${new Date(e.date).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</span><br><b>${sumry(e)}</b> <span class="muted">· 1RM ≈ ${e1rm(e.value,e.reps)}</span>${e.notes?`<br><i class="muted">"${esc(e.notes)}"</i>`:''}</div>`).join(''):'<p class="muted">Belum ada riwayat.</p>'}`);
  drawH('w')}
$('#modal').addEventListener('click',e=>{const b=e.target.closest('[data-hm]');if(!b)return;$$('[data-hm]').forEach(x=>x.classList.toggle('on',x===b));drawH(b.dataset.hm)});
// Mode fokus: satu latihan layar penuh
function openFocus(){const ex=prog()[day].ex;if(!ex.length)return toast('Tambahkan latihan dulu.',true);fo={};const f=ex.findIndex((_,i)=>!status(day)[i]);fGo(f>-1?f:0,0)}
function fGo(i,dir){fo.i=i;fdir=dir;loadRec(i);focusRender();$('#focus').classList.remove('hidden')}
function focusRender(){const F=$('#focus'),y=F.scrollTop,ex=prog()[day].ex,{i}=fo,name=ex[i],l=last(name),pr=Math.max(0,...hist(name).map(e=>e.value)),im=imgOf(name);
  F.innerHTML=`<div class="fwrap"><div class="row"><button data-fo="x" style="width:auto;padding:8px 14px">✕ Keluar</button><span>Latihan ${i+1} dari ${ex.length}</span></div><div class="bar"><i style="width:${(i+1)/ex.length*100}%"></i></div>
  <div ${fdir?`class="fslide" style="--d:${fdir*40}px"`:''}><div style="text-align:center">${imgTag(name,'fimg')}<h2>${esc(name)}</h2><div class="muted">${l?'Terakhir: '+sumry(l)+' · 1RM ≈ '+e1rm(l.value,l.reps)+' kg':'Belum ada catatan'}${pr?` · 🏆 PR ${pr} kg`:''}</div></div>${setsHtml()}</div>
  <div class="g2"><button class="btn" data-fo="prev" ${i?'':'disabled'}>← Sebelumnya</button><button class="btn pri" data-fo="next">${i<ex.length-1?'Berikutnya →':'Selesai ✔'}</button></div></div>`;F.scrollTop=y}
function closeFocus(){fo=null;rec=null;$('#focus').classList.add('hidden');render()}
$('#focus').addEventListener('click',e=>{const b=e.target.closest('[data-fo]');if(!b||!fo)return;const a=b.dataset.fo,n=prog()[day].ex.length;
  if(rec.rows.some(x=>x.ok)&&!saveRec())return;
  if(a==='x')closeFocus();else if(a==='prev')fo.i>0&&fGo(fo.i-1,-1);
  else if(fo.i<n-1)fGo(fo.i+1,1);else{const all=Object.keys(status(day)).length===n;closeFocus();if(all)popup()}});
let tx=null;$('#focus').addEventListener('touchstart',e=>{tx=e.target.closest('input,button')?null:e.touches[0].clientX},{passive:true});
$('#focus').addEventListener('touchend',e=>{if(tx===null||!fo)return;const dx=e.changedTouches[0].clientX-tx;tx=null;if(Math.abs(dx)>70)$(`#focus [data-fo="${dx<0?'next':'prev'}"]`)?.click()},{passive:true});
$('#workout').addEventListener('click',e=>{
  if(e.target.id==='finish')return popup();if(e.target.id==='fstart')return openFocus();if(e.target.id==='edit')return openEd();const b=e.target.closest('[data-a]');if(!b)return;const i=+b.dataset.i,name=prog()[day].ex[i];
  if(b.dataset.a==='open'){const k=day+i;open.has(k)?open.delete(k):open.add(k);renderWorkout()}
  else if(b.dataset.a==='rec')openRec(i);
  else if(b.dataset.a==='hist')showHist(i);
  else if(b.dataset.a==='skip'){if(!confirm('Lewati latihan ini?'))return;firstToday();(S.daily.status[day]??={})[i]={status:'skipped'};save();render()}
  else if(b.dataset.a==='undo'){if(!confirm('Hapus catatan hari ini untuk latihan ini?'))return;
    delete S.daily.status[day][i];S.history[name]=(S.history[name]||[]).filter(x=>!onToday(x));save();render()}
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='r-save')saveRec()});
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='addday'){const n=Math.max(0,...dk().map(k=>parseInt(k.replace(/\D/g,''))||0))+1;day='Day '+n;S.program={...prog(),[day]:{title:'',ex:[]}};save();renderWorkout();openEd()}
  else if(b.id==='sched')openSch();
  else if(b.dataset.d){day=b.dataset.d;renderWorkout()}});

function renderStats(){
  const L=['Arms','Back','Chest','Core','Legs','Glutes','Shoulders'],sc=Object.fromEntries(L.map(l=>[l,0])),wk={};
  for(const [n,a] of Object.entries(S.history))for(const e of a){if(typeof e.value!=='number')continue;
    muscleOf(n,S.custom).forEach(m=>m in sc&&sc[m]++);const w=weekStart(e.date);wk[w]=(wk[w]||0)+vol(e)}
  chart('c-muscle',{type:'radar',data:{labels:L,datasets:[{data:L.map(l=>sc[l]),borderColor:themed(1),backgroundColor:themed(.3)}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{r:{angleLines:grid,grid,ticks:{display:false},pointLabels:{color:getComputedStyle(document.body).color},beginAtZero:true}}}});
  const ws=Object.keys(wk).sort().slice(-8);
  chart('c-vol',{type:'bar',data:{labels:ws.map(w=>w.slice(5)),datasets:[{data:ws.map(w=>wk[w]),backgroundColor:themed(.7)}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:tk,grid},y:{ticks:tk,grid,beginAtZero:true}}}});
  const names=Object.keys(S.history).filter(n=>hist(n).length),bo={indexAxis:'y',responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:tk,grid,beginAtZero:true},y:{ticks:tk,grid}}};
  const prs=names.map(n=>[n,Math.max(...hist(n).map(e=>e.value))]).sort((a,b)=>b[1]-a[1]).slice(0,10);
  chart('c-pr',{type:'bar',data:{labels:prs.map(x=>x[0]),datasets:[{data:prs.map(x=>x[1]),backgroundColor:themed(.7)}]},options:bo});
  const cut=Date.now()-28*864e5,mv=Object.fromEntries(L.map(l=>[l,0]));
  for(const [n,a] of Object.entries(S.history))for(const e of a){if(typeof e.value!=='number'||Date.parse(e.date)<cut)continue;const ms=muscleOf(n,S.custom);ms.forEach(m=>m in mv&&(mv[m]+=vol(e)/ms.length))}
  chart('c-mv',{type:'bar',data:{labels:L,datasets:[{data:L.map(l=>Math.round(mv[l])),backgroundColor:themed(.7)}]},options:{...bo,indexAxis:'x'}});
  const sel=$('#st-ex'),cv=sel.value;sel.innerHTML=names.map(n=>`<option>${esc(n)}</option>`).join('');sel.value=names.includes(cv)?cv:(names[0]||'');drawProg();
}
function drawProg(){const n=$('#st-ex').value,h=n?[...hist(n)].sort((a,b)=>a.date.localeCompare(b.date)):[];
  chart('c-prog',{type:'line',data:{labels:h.map(e=>dstr(new Date(e.date)).slice(5)),datasets:[{label:'Beban teratas',data:h.map(e=>e.value),borderColor:themed(1),tension:.2},{label:'1RM',data:h.map(e=>e1rm(e.value,e.reps)),borderColor:'#34d399',tension:.2}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:tk.color}}},scales:{x:{ticks:tk,grid},y:{ticks:tk,grid}}}})}
$('#st-ex').onchange=drawProg;
function renderAcct(){const u=getUser();$('#acct').textContent=!u?'Menyambungkan…':u.isAnonymous?'Belum masuk (data hanya terikat ke browser ini)':'Masuk: '+(u.email||'Google');$('#login').textContent='Masuk dengan Google';$('#login').classList.toggle('hidden',!!(u&&!u.isAnonymous))}
$('#login').onclick=async()=>{const u=getUser();try{
  if(u&&!u.isAnonymous){if(confirm('Keluar dari akun?'))await logout();return}
  await loginGoogle();save();renderAcct();toast('Berhasil masuk!')}catch(e){console.error(e);toast('Login gagal: '+(e.code||e.message),true)}};
function renderCal(){
  const y=cal.getFullYear(),m=cal.getMonth(),dates=new Set(Object.values(S.history).flat().map(e=>dstr(new Date(e.date))));
  $('#cal-title').textContent=cal.toLocaleDateString('id-ID',{month:'long',year:'numeric'});
  let h=['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(n=>`<div class="n">${n}</div>`).join('')+'<div></div>'.repeat(new Date(y,m,1).getDay());
  for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const s=dstr(new Date(y,m,d));h+=`<div class="${dates.has(s)?'w ':''}${s===today()?'t':''}">${d}</div>`}
  $('#cal').innerHTML=h;
}
$('#prev').onclick=()=>{cal.setDate(1);cal.setMonth(cal.getMonth()-1);renderCal()};
$('#next').onclick=()=>{cal.setDate(1);cal.setMonth(cal.getMonth()+1);renderCal()};
const BK=['weight','arm','waist','chest'];
function renderBody(){
  const t=S.body[today()]||{};BK.forEach(k=>$('#b-'+k).value=t[k]??'');
  const k=$('#b-metric').value,ds=Object.keys(S.body).sort().filter(d=>S.body[d][k]!=null);
  chart('c-body',{type:'line',data:{labels:ds.map(d=>d.slice(5)),datasets:[{data:ds.map(d=>S.body[d][k]),borderColor:themed(1),backgroundColor:themed(.2),fill:true,tension:.2}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:tk,grid},y:{ticks:tk,grid}}}});
}
$('#b-metric').onchange=renderBody;
$('#b-save').onclick=()=>{const t=S.body[today()]??={};BK.forEach(k=>{const v=parseFloat($('#b-'+k).value);if(!isNaN(v))t[k]=v});save();renderBody();toast('Pengukuran disimpan!')};

// Editor Day + bank latihan
let ed=null,sc=null;
const bankList=(c,s)=>[...BANK[c][s],...Object.entries(S.custom).filter(([,v])=>v.cat===c&&v.sub===s).map(([n])=>n)];
function openEd(){const o=prog()[day];ed={title:o.title,ex:[...o.ex],cat:'Push',sub:null};edRender()}
function edRender(){const c=ed.cat,ss=Object.keys(BANK[c]),s=ed.sub=ss.includes(ed.sub)?ed.sub:ss[0],y=$('.eb')?.scrollTop||0;
 modal(`<div class="eh"><div><small>Edit hari</small><h3>${esc(day)}</h3></div><button class="x" data-close>×</button></div>
 <div class="eb">
  <div class="sec"><label>Nama Day<input id="e-t" value="${esc(ed.title)}" placeholder="mis. Chest &amp; Tricep"></label></div>
  <div class="sec"><div class="st">Latihan di Day ini <span class="badge">${ed.ex.length}</span></div>
   ${ed.ex.map((n,i)=>`<div class="erow"><span class="num">${i+1}</span><span class="nm">${esc(n)}</span><span class="ctl"><button data-e="up" data-i="${i}">↑</button><button data-e="dn" data-i="${i}">↓</button><button data-e="rm" data-i="${i}">✕</button></span></div>`).join('')||'<p class="muted">Belum ada. Pilih dari bank di bawah.</p>'}</div>
  <div class="sec"><div class="st">Bank Latihan</div>
   <div class="lbl">Kategori</div><div class="seg">${Object.keys(BANK).map(k=>`<button data-e="cat" data-v="${k}" class="${k===c?'on':''}">${k}</button>`).join('')}</div>
   <div class="lbl">Otot</div><div class="subs">${ss.map(k=>`<button data-e="sub" data-v="${esc(k)}" class="${k===s?'on':''}">${esc(k)}</button>`).join('')}</div>
   <div class="bgrid">${bankList(c,s).map(n=>{const on=ed.ex.includes(n);return `<button class="bi ${on?'on':''}" data-e="tg" data-n="${esc(n)}"><span>${on?'✓':'＋'}</span>${esc(n)}</button>`}).join('')}</div>
   <details class="more"><summary>＋ Latihan buatan sendiri di ${esc(s)}</summary><input id="e-n" placeholder="Nama latihan"><input id="e-i" placeholder="URL gambar/GIF, mis. img/nama.gif"><button class="btn" data-e="add">Tambah ke bank &amp; Day ini</button></details></div>
  <div class="acts2"><button class="btn" data-e="copy">📋 Salin jadi Day baru</button><button class="btn bad" data-e="del">🗑 Hapus Day</button></div>
 </div>
 <div class="ef"><button class="btn" data-close>Batal</button><button class="btn pri" data-e="save">Simpan</button></div>`,true);
 const eb=$('.eb');if(eb)eb.scrollTop=y}
function saveEd(){
  const old=prog()[day],st=status(day),ns={};ed.ex.forEach((n,i)=>{const j=old.ex.indexOf(n);if(j>-1&&st[j])ns[i]=st[j]});
  S.program=structuredClone(prog());S.program[day]={title:ed.title.trim(),ex:ed.ex};S.daily.status[day]=ns;save();closeModal();render();toast('Day disimpan!')}
$('#modal').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b||!ed)return;
  ed.title=$('#e-t').value;const a=b.dataset.e,i=+b.dataset.i,x=ed.ex;
  if(a==='up'&&i>0)[x[i-1],x[i]]=[x[i],x[i-1]];
  else if(a==='dn'&&i<x.length-1)[x[i+1],x[i]]=[x[i],x[i+1]];
  else if(a==='rm')x.splice(i,1);
  else if(a==='cat'){ed.cat=b.dataset.v;ed.sub=null}
  else if(a==='sub')ed.sub=b.dataset.v;
  else if(a==='tg'){const n=b.dataset.n,k=x.indexOf(n);k>-1?x.splice(k,1):x.push(n)}
  else if(a==='add'){const n=$('#e-n').value.trim();if(!n)return toast('Isi nama latihan.',true);if(x.includes(n))return toast('Sudah ada di Day ini.',true);
    if(!muscleOf(n,S.custom).length)S.custom[n]={cat:ed.cat,sub:ed.sub,m:SUBM[ed.sub][0],img:$('#e-i').value.trim()};x.push(n)}
  else if(a==='copy'){const n=Math.max(0,...dk().map(k=>parseInt(k.replace(/\D/g,''))||0))+1,k='Day '+n;S.program={...prog(),[k]:{title:(ed.title||day)+' (salinan)',ex:[...ed.ex]}};day=k;save();closeModal();render();return toast('Day disalin!')}
  else if(a==='del'){if(!confirm(`Hapus ${day} beserta isinya?`))return;const {[day]:_,...rest}=prog();S.program=rest;S.plan.cycle=(S.plan.cycle||[]).filter(v=>v!==day);delete S.daily.status[day];day='';save();closeModal();return render()}
  else if(a==='save')return saveEd();
  edRender()});
// Jadwal siklus (Day + Rest) dari tanggal mulai
function openSch(){const q=S.plan||{};sc={start:q.start||today(),cycle:[...(q.cycle||[])]};schRender()}
function schRender(){modal(`<h3>Jadwal Siklus</h3><p class="muted">Susun urutan Day dan Rest. Siklus berulang otomatis mulai dari tanggal mulai (slot 1).</p>
 <label>Tanggal mulai<input id="s-d" type="date" value="${sc.start}"></label>
 ${sc.cycle.map((v,i)=>`<div class="row mini"><span>${i+1}. ${v==='rest'?'😴 Rest':esc(v)+' · '+esc(prog()[v]?.title||'')}</span><span style="display:flex;gap:4px"><button data-s="up" data-i="${i}">↑</button><button data-s="dn" data-i="${i}">↓</button><button data-s="rm" data-i="${i}">✕</button></span></div>`).join('')||'<p class="muted">Belum ada slot.</p>'}
 <div class="chips">${dk().map(k=>`<button data-s="add" data-v="${esc(k)}">＋ ${esc(k)}</button>`).join('')}<button data-s="add" data-v="rest">＋ Rest</button></div>
 <div class="g2"><button class="btn" data-close>Batal</button><button class="btn pri" data-s="save">Simpan</button></div><button class="btn" data-s="clr">Matikan jadwal (pilih Day manual)</button>`)}
$('#modal').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b||!sc)return;
  sc.start=$('#s-d').value||today();const a=b.dataset.s,i=+b.dataset.i,x=sc.cycle;
  if(a==='up'&&i>0)[x[i-1],x[i]]=[x[i],x[i-1]];
  else if(a==='dn'&&i<x.length-1)[x[i+1],x[i]]=[x[i],x[i+1]];
  else if(a==='rm')x.splice(i,1);
  else if(a==='add')x.push(b.dataset.v);
  else if(a==='clr'){S.plan={start:null,cycle:[]};save();closeModal();day='';return render()}
  else if(a==='save'){S.plan=x.length?{start:sc.start,cycle:x}:{start:null,cycle:[]};save();closeModal();day='';toast('Jadwal disimpan!');return render()}
  schRender()});
// Pengaturan
const tm=ls('timer',{m:1,s:30});$('#t-auto').checked=ls('autoTimer',false);$('#t-comm').checked=ls('commentary',true);$('#t-comm').onchange=e=>lset('commentary',e.target.checked);$('#name').value=localStorage.getItem('gymUsername')||'';
const wm=$('#w-m'),wsec=$('#w-s');
[[wm,'menit'],[wsec,'detik']].forEach(([c,l])=>c.innerHTML=Array.from({length:60},(_,i)=>`<div>${i}<small>${l}</small></div>`).join(''));
const saveT=()=>lset('timer',{m:Math.round(wm.scrollTop/44),s:Math.round(wsec.scrollTop/44)});
let wt;[wm,wsec].forEach(c=>c.addEventListener('scroll',()=>{clearTimeout(wt);wt=setTimeout(saveT,150)}));
const setWheel=()=>requestAnimationFrame(()=>{const t=ls('timer',{m:1,s:30});wm.scrollTop=t.m*44;wsec.scrollTop=t.s*44});
$('#w-step').value=ls('wstep',2.5);$('#w-step').onchange=e=>lset('wstep',Math.max(.25,parseFloat(e.target.value)||2.5));
$('#t-auto').onchange=e=>lset('autoTimer',e.target.checked);
$('#name-save').onclick=()=>{const v=$('#name').value.trim();v?localStorage.setItem('gymUsername',v):localStorage.removeItem('gymUsername');render();toast('Nama disimpan!')};
$('#exp-json').onclick=()=>download(`gym-backup-${today()}.json`,JSON.stringify(S),'application/json');
$('#imp-json').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.history)throw 0;
  if(!confirm('Timpa data sekarang dengan backup ini?'))return;Object.assign(S,{history:d.history,streak:d.streak||S.streak,body:d.body||{},program:d.program||null,custom:d.custom||{},plan:d.plan||{start:null,cycle:[]}});save();render();toast('Data dipulihkan!')}catch{toast('File backup tidak valid.',true)}e.target.value=''};
$('#clr-prog').onclick=()=>{if(!confirm('Kosongkan semua Day & jadwal? Riwayat latihan tetap aman.'))return;S.program={};S.plan={start:null,cycle:[]};S.daily.status={};day='';save();render()};
$('#clear').onclick=()=>{if(!confirm('Hapus SEMUA data? Tidak bisa dibatalkan.'))return;Object.assign(S,{history:{},daily:{date:today(),status:{}},streak:{count:0,lastDate:null},body:{}});save();render()};

// Timer berbasis waktu akhir (akurat saat tab di background)
let alarm=[];
function stopAlarm(){alarm.forEach(o=>{try{o.stop()}catch{}});alarm=[];if(!tick)$('#fab').textContent='⏱'}
function beep(){try{actx??=new AudioContext();actx.resume();const t0=actx.currentTime; // alarm ±10 detik, tap tombol timer untuk berhenti
  for(let k=0;k<10;k++)[880,1100,880,1100].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=t0+k+i*.2;o.type='square';o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.start(t);o.stop(t+.19);alarm.push(o)})}catch{}
  navigator.vibrate?.([300,150,300,150,300]);$('#fab').textContent='🔔';setTimeout(stopAlarm,10500)}
function stopTimer(done){clearInterval(tick);tick=0;$('#fab').textContent='⏱';if(done){beep();toast('Istirahat selesai! 💪')}}
function startTimer(){stopAlarm();const {m,s}=ls('timer',{m:1,s:30});if(!m&&!s)return;
  try{actx??=new AudioContext();actx.resume()}catch{}
  endAt=Date.now()+(m*60+s)*1000;clearInterval(tick);
  const t=()=>{const r=Math.ceil((endAt-Date.now())/1000);r<=0?stopTimer(true):$('#fab').textContent=fmt(r)};t();tick=setInterval(t,250)}
$('#fab').onclick=()=>alarm.length?stopAlarm():tick?stopTimer():startTimer();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.daily.date!==today())render()});

$$('#tabs button').forEach(b=>b.onclick=()=>{page=b.dataset.p;
  $$('.page').forEach(p=>p.classList.toggle('hidden',p.id!=='p-'+page));$$('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
  $('#fab').classList.toggle('hidden',page!=='workout');render();if(page==='set')setWheel()});
$('#tabs button').classList.add('on');
window.addEventListener('save-error',()=>toast('Gagal menyimpan ke cloud.',true));
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(console.warn);

// Karakter & tema
const pick=()=>{const k=Object.keys(CHARS).filter(x=>x!=='random');return k[Math.random()*k.length|0]};
let sel=localStorage.getItem('char')||'zenitsu',cur=sel==='random'?pick():sel,rt,wkDone=0;
if(!CHARS[sel])sel=cur='zenitsu';
function setChar(k,save=true){sel=k;if(save)localStorage.setItem('char',k);clearTimeout(rt);cur=k==='random'?pick():k;
  if(k==='random')rt=setTimeout(()=>setChar('random',false),(15+Math.random()*15)*6e4);
  document.documentElement.style.setProperty('--c',CHARS[cur].theme);renderChars();render()}
function renderChars(){$('#chars').innerHTML=Object.entries(CHARS).map(([k,c])=>`<div class="pc ${k===sel?'on':''}" data-k="${k}"><img src="${c.profile}" alt=""><b>${c.name}</b></div>`).join('')}
$('#chars').onclick=e=>{const d=e.target.closest('[data-k]');if(d){setChar(d.dataset.k);toast(CHARS[d.dataset.k].name+' dipilih!')}};
function endSess(){S.daily.end=new Date().toISOString();save();render()}
function popup(){const st=Object.values(status(day)).filter(x=>x.status==='completed'),v=st.reduce((a,x)=>a+vol(x),0),s=CHARS[cur].skins,d=S.daily,live=d.start&&!d.end,
   m=d.start?Math.max(1,Math.round(((d.end?Date.parse(d.end):Date.now())-Date.parse(d.start))/6e4)):0;
  modal(`<div style="text-align:center">${ls('commentary',true)&&s.length?`<img src="${s[Math.random()*s.length|0]}" style="width:150px;height:150px;object-fit:cover;border-radius:50%;border:4px solid rgb(var(--c))">`:''}<h2>Latihan Selesai! 💪</h2><p><i>${QUOTES[Math.random()*QUOTES.length|0]}</i></p></div>
   <div class="g3 stat"><div><b>⏱ ${m?m+' mnt':'–'}</b><small>durasi</small></div><div><b>📦 ${fv(v)}</b><small>volume</small></div><div><b>🏆 ${st.filter(x=>x.pr).length}</b><small>PR</small></div></div>
   ${live?'<button class="btn pri" id="p-end">✔ Selesai, akhiri sesi gym</button><button class="btn" data-close>Lanjut Day lain (sesi tetap jalan)</button>':'<button class="btn pri" data-close>Tutup</button>'}`)}
$('#modal').addEventListener('click',e=>{if(e.target.id==='p-end'){endSess();closeModal();toast('Sesi gym selesai 💪')}});
function weekly(){const ws=weekStart(new Date()),pw=weekStart(new Date(Date.now()-7*864e5));if(localStorage.getItem('lastWeekly')===ws)return;
  let tot=0,days=new Set(),cnt={};
  for(const [n,a] of Object.entries(S.history))for(const e of a){if(typeof e.value!=='number'||weekStart(e.date)!==pw)continue;tot+=vol(e);days.add(dstr(new Date(e.date)));cnt[n]=(cnt[n]||0)+e.sets}
  localStorage.setItem('lastWeekly',ws);if(!days.size)return;const fav=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
  modal(`<div style="text-align:center"><img src="${CHARS[cur].profile}" style="width:110px;height:110px;object-fit:cover;border-radius:50%;border:4px solid rgb(var(--c))"><h2>Kerja Bagus Minggu Lalu!</h2></div><div class="mini">🗓️ ${days.size} sesi</div><div class="mini">🏋️ ${tot.toLocaleString('id-ID')} kg total beban</div><div class="mini">💪 Favorit: ${fav}</div><button class="btn pri" data-close>Lanjutkan! 🔥</button>`)}
setChar(sel,false);init(()=>{render();if(!wkDone){wkDone=1;weekly()}});

// Tema & ukuran huruf
const applyTheme=()=>{const t=ls('theme','dark'),L=t==='light'||(t==='auto'&&matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.classList.toggle('light',L);document.documentElement.style.setProperty('--fs',ls('fs',16)+'px');
  $$('#th button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$$('#fs button').forEach(b=>b.classList.toggle('on',+b.dataset.f===ls('fs',16)))};
$('#th').onclick=e=>{const b=e.target.closest('[data-t]');if(b){lset('theme',b.dataset.t);applyTheme();render()}};
$('#fs').onclick=e=>{const b=e.target.closest('[data-f]');if(b){lset('fs',+b.dataset.f);applyTheme()}};
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change',applyTheme);applyTheme();

// Tombol sesi gym di pojok atas: durasi dihitung dari saat ditekan
const fmtT=ms=>{const s=Math.max(0,Math.floor(ms/1000)),q=n=>String(n).padStart(2,'0'),h=s/3600|0;return (h?h+':':'')+q((s%3600)/60|0)+':'+q(s%60)};
function renderSess(){const b=$('#sess'),d=S.daily;if(!b||!d)return;
  if(!d.start){b.textContent='▶ Mulai Gym';b.className=''}
  else if(!d.end){b.textContent=ls('showTimer',false)?'⏱ '+fmtT(Date.now()-Date.parse(d.start)):'● Sesi berjalan';b.className='on'}
  else{b.textContent='✔ '+Math.max(1,Math.round((Date.parse(d.end)-Date.parse(d.start))/6e4))+' mnt';b.className='fin'}}
$('#sess').onclick=()=>{const d=S.daily;
  if(d.start&&!d.end){if(confirm('Akhiri sesi gym sekarang?')){endSess();toast('Sesi gym selesai 💪')}return}
  if(d.end&&!confirm('Mulai sesi baru?'))return;
  d.start=new Date().toISOString();delete d.end;save();render();toast('Sesi dimulai. Semangat! 💪')};
$('#t-show').checked=ls('showTimer',false);$('#t-show').onchange=e=>{lset('showTimer',e.target.checked);renderSess()};
setInterval(renderSess,1000);renderSess();
