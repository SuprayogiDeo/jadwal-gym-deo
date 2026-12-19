export const $=(s,r=document)=>r.querySelector(s);
export const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const p=n=>String(n).padStart(2,'0');
// Tanggal LOKAL (bukan UTC) -> aman untuk WIB
export const dstr=(d=new Date())=>`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
export const dn=s=>Date.parse(s+'T00:00:00Z')/864e5;
export const weekStart=d=>{d=new Date(d);d.setDate(d.getDate()-((d.getDay()+6)%7));return dstr(d)};
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const e1rm=(w,r)=>Math.round(w*(1+r/30)*10)/10;
let tt;export function toast(m,err){const t=$('#toast');t.textContent=m;t.className='show'+(err?' err':'');clearTimeout(tt);tt=setTimeout(()=>t.className='',2500)}
export function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
