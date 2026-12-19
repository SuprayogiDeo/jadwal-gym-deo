import {$,$$,dstr,dn,weekStart,esc,toast,e1rm,download} from './util.js';
import {PROGRAM,IMG,imgUrl,MUSCLE,CHARS,QUOTES} from './data.js';
import {S,init,save,today} from './store.js';
const prog=()=>S.program||PROGRAM,imgOf=n=>imgUrl(n)||S.custom[n]?.img||'';
let day='Day 1',cal=new Date(),charts={},rec=null,tick=0,endAt=0,actx,page='workout';
const ls=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const lset=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const hist=n=>(S.history[n]||[]).filter(e=>typeof e.value==='number');
const last=n=>[...hist(n)].sort((a,b)=>b.date.localeCompare(a.date))[0];
const onToday=e=>dstr(new Date(e.date))===today();
const status=d=>S.daily.status[d]||{};
const fmt=l=>`${String(Math.floor(l/60)).padStart(2,'0')}:${String(l%60).padStart(2,'0')}`;
const grid={color:'rgba(255,255,255,.1)'},tk={color:'#9ca3af'};
function chart(id,cfg){charts[id]?.destroy();charts[id]=new Chart($('#'+id),cfg)}
const themed=a=>`rgba(${getComputedStyle(document.documentElement).getPropertyValue('--c')},${a})`;

function render(){
  if(S.daily.date!==today())S.daily={date:today(),status:{}};
  $('#streak').textContent=S.streak.count>0?`| 🔥 ${S.streak.count} Hari`:'';
  $('#title').textContent='Jadwal Gym '+(localStorage.getItem('gymUsername')||'Deo');
  renderWorkout();
  if(page==='stats')renderStats();if(page==='cal')renderCal();if(page==='body')renderBody();
}
function renderWorkout(){
  $('#days').innerHTML=Object.keys(prog()).map(d=>{const full=Object.keys(status(d)).length===prog()[d].ex.length;
    return `<button data-d="${d}" class="${d===day?'on ':''}${full?'done':''}"><b>${d}</b><br><small>${prog()[d].title} ${CHARS[cur].emo}</small></button>`}).join('');
  const {title,ex}=prog()[day],st=status(day),n=Object.keys(st).length;
  $('#workout').innerHTML=`<div class="row"><h2>${title} ${CHARS[cur].emo}</h2><button id="edit" class="btn" style="width:auto;padding:6px 12px">✏️ Edit</button></div><div class="row"><span>Progres Hari Ini</span><span>${n}/${ex.length}</span></div><div class="bar"><i style="width:${n/ex.length*100}%"></i></div>`+
   ex.map((name,i)=>{const s=st[i];let info='';
    if(s?.status==='completed')info=`<b style="color:#34d399">✅ ${s.sets}${s.type==='Failure Set'?'🔥':''} set × ${s.reps} rep × ${s.value} kg</b>`;
    else if(s)info='<b style="color:#fbbf24">❌ Dilewati</b>';
    const acts=s?`<button data-a="hist" data-i="${i}">Riwayat</button><button class="" data-a="rec" data-i="${i}" style="background:#2563eb">Ubah</button><button data-a="undo" data-i="${i}" style="background:#dc2626">Urungkan</button>`
      :`<button data-a="hist" data-i="${i}">Riwayat</button><button data-a="rec" data-i="${i}" style="background:#059669">Catat</button><button data-a="skip" data-i="${i}" style="background:#d97706">Lewati</button>`;
    return `<div class="ex"><img loading="lazy" src="${imgOf(name)}" alt="" onerror="this.style.visibility='hidden'"><div class="btns"><h4>${name}</h4>${info}<div class="acts">${acts}</div></div></div>`}).join('')+`<button id="finish" class="btn ok" ${n<ex.length?'disabled':''}>Selesaikan Latihan Hari Ini</button>`;
}
function firstToday(){ // streak naik sekali per hari
  if(Object.values(S.daily.status).some(d=>Object.keys(d).length))return;
  const l=S.streak.lastDate,t=today(),diff=l?dn(t)-dn(l):null;
  if(diff===null||diff>1)S.streak.count=1;else if(diff===1)S.streak.count++;else if(!S.streak.count)S.streak.count=1;
  S.streak.lastDate=t;
}
const modal=h=>{$('#modal-body').innerHTML=h;$('#modal').classList.remove('hidden')};
const closeModal=()=>{$('#modal').classList.add('hidden');charts.h?.destroy()};
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal'||e.target.dataset.close!==undefined)closeModal()});

function openRec(i){
  const name=prog()[day].ex[i],l=last(name);rec={i,name};
  modal(`<h3>Catat: ${name}</h3><div class="mini">Terakhir: ${l?`${l.sets} × ${l.reps} × ${l.value} kg (1RM ≈ ${e1rm(l.value,l.reps)} kg)`:'belum ada catatan'}</div>
   ${l&&l.reps>=12?'<div class="mini pr">💡 Reps terakhir ≥12, coba naikkan beban 2,5 kg.</div>':''}
   <div class="g3"><label>Set<input id="r-s" type="number" value="${l?.sets??''}"></label><label>Rep<input id="r-r" type="number" value="${l?.reps??''}"></label><label>Beban (kg)<input id="r-w" type="number" step="0.5" value="${l?.value??''}"></label></div>
   <label>Catatan<textarea id="r-n" rows="2"></textarea></label>
   <label class="chk"><input id="r-f" type="checkbox"> 🔥 Failure Set</label>
   <div class="g2"><button class="btn" data-close>Batal</button><button class="btn pri" id="r-save">Simpan</button></div>`);
}
function saveRec(){
  const sets=parseInt($('#r-s').value),reps=parseInt($('#r-r').value),value=parseFloat($('#r-w').value);
  if(!(sets>0&&reps>0&&value>=0))return toast('Isi semua kolom dengan angka valid.',true);
  const {i,name}=rec,old=hist(name).filter(e=>!onToday(e)),best=Math.max(0,...old.map(e=>e.value));
  const entry={date:new Date().toISOString(),sets,reps,value,type:$('#r-f').checked?'Failure Set':'Set Utama',notes:$('#r-n').value.trim()};
  firstToday();
  S.history[name]=[...(S.history[name]||[]).filter(e=>!onToday(e)),entry];
  (S.daily.status[day]??={})[i]={status:'completed',...entry};
  save();closeModal();render();
  toast(best>0&&value>best?'🏆 Rekor beban baru!':'Catatan disimpan!');
  if(ls('autoTimer',false))startTimer();
}
function showHist(i){
  const name=prog()[day].ex[i],h=[...hist(name)].sort((a,b)=>a.date.localeCompare(b.date));
  modal(`<div class="row"><h3>Riwayat: ${name}</h3><button data-close style="width:auto;background:none;color:#fff;border:0;font-size:1.5rem">×</button></div>
   <div class="ch" style="height:180px"><canvas id="h"></canvas></div>
   ${h.length?[...h].reverse().map(e=>`<div class="mini"><span class="muted">${new Date(e.date).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</span><br><b>${e.sets}${e.type==='Failure Set'?'🔥':''} × ${e.reps} × ${e.value} kg</b> <span class="muted">· 1RM ≈ ${e1rm(e.value,e.reps)}</span>${e.notes?`<br><i class="muted">"${esc(e.notes)}"</i>`:''}</div>`).join(''):'<p class="muted">Belum ada riwayat.</p>'}`);
  chart('h',{type:'line',data:{labels:h.map(e=>dstr(new Date(e.date)).slice(5)),datasets:[{data:h.map(e=>e.value),borderColor:themed(1),backgroundColor:themed(.2),fill:true,tension:.2}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:tk,grid},y:{ticks:tk,grid}}}});
}
$('#workout').addEventListener('click',e=>{
  if(e.target.id==='finish')return popup();if(e.target.id==='edit')return openEd();const b=e.target.closest('[data-a]');if(!b)return;const i=+b.dataset.i,name=prog()[day].ex[i];
  if(b.dataset.a==='rec')openRec(i);
  else if(b.dataset.a==='hist')showHist(i);
  else if(b.dataset.a==='skip'){if(!confirm('Lewati latihan ini?'))return;firstToday();(S.daily.status[day]??={})[i]={status:'skipped'};save();render()}
  else if(b.dataset.a==='undo'){if(!confirm('Hapus catatan hari ini untuk latihan ini?'))return;
    delete S.daily.status[day][i];S.history[name]=(S.history[name]||[]).filter(x=>!onToday(x));save();render()}
});
$('#modal').addEventListener('click',e=>{if(e.target.id==='r-save')saveRec()});
$('#days').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b){day=b.dataset.d;renderWorkout()}});

function renderStats(){
  const L=['Arms','Back','Chest','Core','Legs','Glutes','Shoulders'],sc=Object.fromEntries(L.map(l=>[l,0])),wk={};
  for(const [n,a] of Object.entries(S.history))for(const e of a){if(typeof e.value!=='number')continue;
    (MUSCLE[n]||[S.custom[n]?.m]).forEach(m=>m in sc&&sc[m]++);const w=weekStart(e.date);wk[w]=(wk[w]||0)+e.value*e.sets*e.reps}
  chart('c-muscle',{type:'radar',data:{labels:L,datasets:[{data:L.map(l=>sc[l]),borderColor:themed(1),backgroundColor:themed(.3)}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{r:{angleLines:grid,grid,ticks:{display:false},pointLabels:{color:'#e5e7eb'},beginAtZero:true}}}});
  const ws=Object.keys(wk).sort().slice(-8);
  chart('c-vol',{type:'bar',data:{labels:ws.map(w=>w.slice(5)),datasets:[{data:ws.map(w=>wk[w]),backgroundColor:themed(.7)}]},
   options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:tk,grid},y:{ticks:tk,grid,beginAtZero:true}}}});
}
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

// Editor program latihan
let ed=null;const MG=['Arms','Back','Chest','Core','Legs','Glutes','Shoulders'];
function openEd(){const o=prog()[day];ed={title:o.title,ex:[...o.ex]};edRender()}
function edRender(){modal(`<h3>Edit ${day}</h3><label>Nama hari<input id="e-t" value="${esc(ed.title)}"></label>
 ${ed.ex.map((n,i)=>`<div class="row mini"><span>${esc(n)}</span><span style="display:flex;gap:4px"><button data-e="up" data-i="${i}">↑</button><button data-e="dn" data-i="${i}">↓</button><button data-e="rm" data-i="${i}">✕</button></span></div>`).join('')}
 <h4>Tambah latihan</h4><input id="e-n" list="lib" placeholder="Ketik atau pilih nama latihan"><datalist id="lib">${Object.keys(IMG).map(n=>`<option value="${n}">`).join('')}</datalist>
 <label>Otot (untuk latihan baru)<select id="e-m">${MG.map(m=>`<option>${m}</option>`).join('')}</select></label><input id="e-i" placeholder="URL gambar/GIF (opsional)">
 <button class="btn" data-e="add">+ Tambah</button><div class="g2"><button class="btn" data-close>Batal</button><button class="btn pri" data-e="save">Simpan</button></div>`)}
function saveEd(){if(!ed.ex.length)return toast('Minimal 1 latihan.',true);
  const old=prog()[day],st=status(day),ns={};ed.ex.forEach((n,i)=>{const j=old.ex.indexOf(n);if(j>-1&&st[j])ns[i]=st[j]});
  S.program=structuredClone(prog());S.program[day]={title:ed.title.trim()||day,ex:ed.ex};S.daily.status[day]=ns;save();closeModal();render();toast('Program disimpan!')}
$('#modal').addEventListener('click',e=>{const b=e.target.closest('[data-e]');if(!b)return;
  ed.title=$('#e-t').value;const a=b.dataset.e,i=+b.dataset.i,x=ed.ex;
  if(a==='up'&&i>0)[x[i-1],x[i]]=[x[i],x[i-1]];
  else if(a==='dn'&&i<x.length-1)[x[i+1],x[i]]=[x[i],x[i+1]];
  else if(a==='rm')x.splice(i,1);
  else if(a==='add'){const n=$('#e-n').value.trim();if(!n)return toast('Isi nama latihan.',true);if(x.includes(n))return toast('Sudah ada di hari ini.',true);
    if(!IMG[n]&&!MUSCLE[n])S.custom[n]={m:$('#e-m').value,img:$('#e-i').value.trim()};x.push(n)}
  else if(a==='save')return saveEd();
  edRender()});
// Pengaturan
const tm=ls('timer',{m:1,s:30});$('#t-auto').checked=ls('autoTimer',false);$('#t-comm').checked=ls('commentary',true);$('#t-comm').onchange=e=>lset('commentary',e.target.checked);$('#name').value=localStorage.getItem('gymUsername')||'';
const wm=$('#w-m'),wsec=$('#w-s');
[[wm,'menit'],[wsec,'detik']].forEach(([c,l])=>c.innerHTML=Array.from({length:60},(_,i)=>`<div>${i}<small>${l}</small></div>`).join(''));
const saveT=()=>lset('timer',{m:Math.round(wm.scrollTop/44),s:Math.round(wsec.scrollTop/44)});
let wt;[wm,wsec].forEach(c=>c.addEventListener('scroll',()=>{clearTimeout(wt);wt=setTimeout(saveT,150)}));
const setWheel=()=>requestAnimationFrame(()=>{const t=ls('timer',{m:1,s:30});wm.scrollTop=t.m*44;wsec.scrollTop=t.s*44});
$('#t-auto').onchange=e=>lset('autoTimer',e.target.checked);
$('#name-save').onclick=()=>{const v=$('#name').value.trim();v?localStorage.setItem('gymUsername',v):localStorage.removeItem('gymUsername');render();toast('Nama disimpan!')};
$('#exp-json').onclick=()=>download(`gym-backup-${today()}.json`,JSON.stringify(S),'application/json');
$('#imp-json').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text());if(!d.history)throw 0;
  if(!confirm('Timpa data sekarang dengan backup ini?'))return;Object.assign(S,{history:d.history,streak:d.streak||S.streak,body:d.body||{},program:d.program||null,custom:d.custom||{}});save();render();toast('Data dipulihkan!')}catch{toast('File backup tidak valid.',true)}e.target.value=''};
$('#clear').onclick=()=>{if(!confirm('Hapus SEMUA data? Tidak bisa dibatalkan.'))return;Object.assign(S,{history:{},daily:{date:today(),status:{}},streak:{count:0,lastDate:null},body:{}});save();render()};

// Timer berbasis waktu akhir (akurat saat tab di background)
function beep(){try{actx??=new AudioContext();[523,659,784,1047].forEach((f,i)=>{const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime+i*.15;o.frequency.value=f;o.connect(g);g.connect(actx.destination);g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.start(t);o.stop(t+.15)})}catch{}navigator.vibrate?.([200,100,200])}
function stopTimer(done){clearInterval(tick);tick=0;$('#fab').textContent='⏱';if(done){beep();toast('Istirahat selesai! 💪')}}
function startTimer(){const {m,s}=ls('timer',{m:1,s:30});if(!m&&!s)return;
  try{actx??=new AudioContext();actx.resume()}catch{}
  endAt=Date.now()+(m*60+s)*1000;clearInterval(tick);
  const t=()=>{const r=Math.ceil((endAt-Date.now())/1000);r<=0?stopTimer(true):$('#fab').textContent=fmt(r)};t();tick=setInterval(t,250)}
$('#fab').onclick=()=>tick?stopTimer():startTimer();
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
function popup(){if(!ls('commentary',true))return;const s=CHARS[cur].skins;
  modal(`<div style="text-align:center"><img src="${s[Math.random()*s.length|0]}" style="width:190px;height:190px;object-fit:cover;border-radius:50%;border:4px solid rgb(var(--c))"><p><i>${QUOTES[Math.random()*QUOTES.length|0]}</i></p><button class="btn" data-close>Tutup</button></div>`)}
function weekly(){const ws=weekStart(new Date()),pw=weekStart(new Date(Date.now()-7*864e5));if(localStorage.getItem('lastWeekly')===ws)return;
  let tot=0,days=new Set(),cnt={};
  for(const [n,a] of Object.entries(S.history))for(const e of a){if(typeof e.value!=='number'||weekStart(e.date)!==pw)continue;tot+=e.value*e.sets*e.reps;days.add(dstr(new Date(e.date)));cnt[n]=(cnt[n]||0)+e.sets}
  localStorage.setItem('lastWeekly',ws);if(!days.size)return;const fav=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
  modal(`<div style="text-align:center"><img src="${CHARS[cur].profile}" style="width:110px;height:110px;object-fit:cover;border-radius:50%;border:4px solid rgb(var(--c))"><h2>Kerja Bagus Minggu Lalu!</h2></div><div class="mini">🗓️ ${days.size} sesi</div><div class="mini">🏋️ ${tot.toLocaleString('id-ID')} kg total beban</div><div class="mini">💪 Favorit: ${fav}</div><button class="btn pri" data-close>Lanjutkan! 🔥</button>`)}
setChar(sel,false);init(()=>{render();if(!wkDone){wkDone=1;weekly()}});
