import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {getAuth,signInAnonymously,onAuthStateChanged,GoogleAuthProvider,linkWithPopup,signInWithPopup,signInWithCredential,signOut} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,doc,setDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
import {dstr} from './util.js';
const cfg={apiKey:"AIzaSyA6hgU57nEREGbtk0p8p5b1t2M8TVTsEEs",authDomain:"tes-gym.firebaseapp.com",projectId:"tes-gym",storageBucket:"tes-gym.appspot.com",messagingSenderId:"267593557178",appId:"1:267593557178:web:c28bf3b997d7da8b8d0e83"};
export const today=()=>dstr();
// history: { [namaLatihan]: [entri] }  -> riwayat dipakai bersama lintas hari
export const S={program:null,custom:{},history:{},plan:{start:null,cycle:[]},ts:0,daily:{date:today(),status:{}},streak:{count:0,lastDate:null},body:{}};
let ref,loaded=false,unsub,auth;
const LK='gym-local';
const lget=()=>{try{return JSON.parse(localStorage.getItem(LK))}catch{return null}};
const useLocal=L=>{S.program=L.program||null;S.custom=L.custom||{};S.plan=L.plan||{start:null,cycle:[]};S.ts=L.ts||0};
{const L=lget();if(L)useLocal(L)} // cadangan lokal: program tetap ada walau cloud gagal
function load(d){
  S.history=d.history||{};
  // migrasi dari format lama (historyLog per hari)
  for(const day of Object.values(d.workoutData||{}))for(const ex of day.exercises||[]){
    const a=S.history[ex.name]??=[];
    for(const e of ex.historyLog||[]) if(typeof e.value==='number'&&!a.some(x=>x.date===e.date)) a.push(e);
  }
  S.streak=d.streak||d.streakData||{count:0,lastDate:null};
  S.body=d.body||d.bodyMeasurements||{};S.program=d.program||null;S.custom=d.custom||{};S.plan=d.plan||{start:null,cycle:[]};S.ts=d.ts||0;
  const L=lget();if(L&&L.ts>S.ts){useLocal(L);setTimeout(save,0)}
  const dl=d.daily||d.dailyStatus;
  S.daily=dl&&dl.date===today()?{date:dl.date,status:dl.status||{},start:dl.start,end:dl.end}:{date:today(),status:{}};
}
export async function save(){
  S.ts=Date.now();
  try{localStorage.setItem(LK,JSON.stringify({program:S.program,custom:S.custom,plan:S.plan,ts:S.ts}))}catch{}
  if(!ref)return;
  S.daily.date=today();
  try{await setDoc(ref,JSON.parse(JSON.stringify({history:S.history,daily:S.daily,streak:S.streak,body:S.body,program:S.program,custom:S.custom,plan:S.plan,ts:S.ts})))} // tanpa merge, agar penghapusan ikut tersimpan
  catch(e){console.error(e);window.dispatchEvent(new CustomEvent('save-error'))}
}
export function init(onData){
  const app=initializeApp(cfg);
  const db=initializeFirestore(app,{localCache:persistentLocalCache()});
  auth=getAuth(app);
  onAuthStateChanged(auth,u=>{
    if(!u){signInAnonymously(auth);return}
    ref=doc(db,`artifacts/${cfg.projectId}/users/${u.uid}/data`,'workout_data');
    unsub?.();
    unsub=onSnapshot(ref,snap=>{
      if(snap.metadata.hasPendingWrites)return;
      if(snap.exists())load(snap.data()); else if(!loaded)save();
      loaded=true;onData();
    },e=>console.error(e));
  });
}

export const getUser=()=>auth?.currentUser;
// Login Google: akun anonim "ditautkan" sehingga data lama tetap ikut (uid sama)
export async function loginGoogle(){const prov=new GoogleAuthProvider(),u=auth.currentUser;
  try{if(u?.isAnonymous)await linkWithPopup(u,prov);else await signInWithPopup(auth,prov)}
  catch(e){if(e.code==='auth/credential-already-in-use'){const c=GoogleAuthProvider.credentialFromError(e);if(!c)throw e;localStorage.removeItem(LK);await signInWithCredential(auth,c)}else throw e}}
export async function logout(){localStorage.removeItem(LK);await signOut(auth);location.reload()}
