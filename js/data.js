const G='https://fitnessprogramer.com/wp-content/uploads/';
export const IMG={'Lat Pull Down':'2021/02/Lat-Pulldown.gif','Rowing':'2021/02/Seated-Cable-Row.gif','Back Extension':'2021/06/seated-back-extension.gif','Face Pull':'2021/02/Face-Pull.gif','Bar Overhead':'2021/04/Cable-Rope-Overhead-Triceps-Extension.gif','Pushdown Overhand':'2021/02/Pushdown.gif','Reverse Grip Pushdown':'2021/06/Reverse-Grip-Pushdown.gif','Bench Press':'2021/02/Barbell-Bench-Press.gif','Fly Machine':'2021/02/Pec-Deck-Fly.gif','High to Low Cable':'2021/02/High-Cable-Crossover.gif','Preacher Curl':'2021/02/Dumbbell-Preacher-Curl.gif','Seated DB Curl':'2021/02/Seated-Incline-Dumbbell-Curl.gif','Hammer Curl':'2021/02/Hammer-Curl.gif','Shoulder Press':'2021/02/Dumbbell-Shoulder-Press.gif','Machine Lateral Raise':'2021/06/Lateral-Raise-Machine.gif','Squat Smith Machine':'2024/10/smith-machine-squat.gif','Adduction':'2021/02/HIP-ADDUCTION-MACHINE.gif','Leg Press':'2015/11/Leg-Press.gif','Calf Raises':'2022/04/Standing-Barbell-Calf-Raise.gif'};
export const imgUrl=n=>IMG[n]?G+IMG[n]:'';
// gambar lokal: img/<nama-latihan>.gif (diunduh dengan download-gif.py), cadangan ke URL luar
export const imgLocal=n=>IMG[n]?`img/${n.toLowerCase().replace(/[^a-z0-9]+/g,'-')}.gif`:'';
export const BANK={
 Push:{
  Chest:['Bench Press','Incline Bench Press','DB Bench Press','Incline DB Press','Chest Press Machine','Fly Machine','High to Low Cable','Low to High Cable','Cable Fly','Push Up'],
  Shoulders:['Shoulder Press','Machine Shoulder Press','Arnold Press','Machine Lateral Raise','DB Lateral Raise','Cable Lateral Raise','Front Raise'],
  Triceps:['Bar Overhead','Pushdown Overhand','Reverse Grip Pushdown','Skull Crusher','Close Grip Bench Press','Tricep Dips','Tricep Kickback']},
 Pull:{
  Back:['Lat Pull Down','Rowing','Back Extension','Pull Up','Bent Over Row','T-Bar Row','One Arm DB Row','Straight Arm Pulldown','Chest Supported Row'],
  'Rear Delt':['Face Pull','Reverse Fly Machine','Shrug'],
  Biceps:['Preacher Curl','Seated DB Curl','Hammer Curl','Barbell Curl','Cable Curl','Concentration Curl']},
 Leg:{
  Quads:['Squat Smith Machine','Barbell Squat','Leg Press','Leg Extension','Hack Squat','Lunges','Bulgarian Split Squat'],
  Hamstrings:['Romanian Deadlift','Leg Curl','Stiff Leg Deadlift'],
  Glutes:['Hip Thrust','Glute Kickback','Abduction'],
  Adductors:['Adduction'],
  Calves:['Calf Raises','Seated Calf Raise']},
 Core:{Core:['Plank','Crunch','Leg Raise','Cable Crunch','Russian Twist']}};
// Hanya latihan yang punya gambar (IMG) yang tampil di bank. Tambah gambar di IMG -> latihan otomatis muncul.
for(const [c,subs] of Object.entries(BANK)){for(const [s,l] of Object.entries(subs)){subs[s]=l.filter(n=>IMG[n]);if(!subs[s].length)delete subs[s]}if(!Object.keys(subs).length)delete BANK[c]}
// subgrup -> label otot untuk grafik rangkuman
export const SUBM={Chest:['Chest'],Shoulders:['Shoulders'],Triceps:['Arms'],Back:['Back'],'Rear Delt':['Back','Shoulders'],Biceps:['Arms'],Quads:['Legs'],Hamstrings:['Legs','Glutes'],Glutes:['Glutes'],Adductors:['Legs'],Calves:['Legs'],Core:['Core']};
export const MUSCLE={};for(const c of Object.values(BANK))for(const [s,l] of Object.entries(c))l.forEach(n=>MUSCLE[n]=SUBM[s]);
export const muscleOf=(n,cu)=>MUSCLE[n]||(cu?.[n]?.m?[cu[n].m]:[]);

export const CHARS={
 zenitsu:{name:'Zenitsu Agatsuma',emo:'⚡️',theme:'250,204,21',profile:'https://i.pinimg.com/1200x/ae/3a/41/ae3a410ee7b152111d597975ef88b2c6.jpg',skins:['https://i.pinimg.com/originals/f5/63/c4/f563c48a719f50a312fda1402288029c.gif','https://media1.tenor.com/m/p5r7Quf1vj0AAAAC/zenitsu-agatsuma.gif','https://i.pinimg.com/originals/a4/c8/92/a4c8928a6f94c9244f77c5108e438676.gif']},
 zoro:{name:'Roronoa Zoro',emo:'⚔️',theme:'74,222,128',profile:'https://i.pinimg.com/736x/70/79/fe/7079fe09e60184db8f6ca7c9cd3a74cc.jpg',skins:['https://media1.tenor.com/m/5y7PwxS-3sYAAAAC/zoro-one-piece.gif','https://media1.tenor.com/m/3h13g6I9ggsAAAAC/zoro-roronoa-zoro.gif','https://media1.tenor.com/m/xVgoMSv8wXgAAAAd/zoro-one-piece.gif']},
 gojo:{name:'Satoru Gojo',emo:'❄️',theme:'96,165,250',profile:'https://i.pinimg.com/736x/8b/25/46/8b254684316c0913b76f55e19002c898.jpg',skins:['https://media1.tenor.com/m/O1jup2811GIAAAAC/gojo-satoru.gif','https://media1.tenor.com/m/p53eMaTqXVEAAAAC/gojo-satoru-jujutsu-kaisen.gif','https://media1.tenor.com/m/9tFv_OHe3VUAAAAC/gojo-satoru-jujutsu-kaisen.gif']},
 eren:{name:'Eren Yeager',emo:'🔥',theme:'163,163,163',profile:'https://i.pinimg.com/736x/18/d1/87/18d187d867756f7f18d695257cf2ee3f.jpg',skins:['https://media1.tenor.com/m/y2rW2v0ilDcAAAAC/eren-eren-yeager.gif','https://media1.tenor.com/m/b2y0tV8p9fMAAAAC/eren-jaeger-attack-on-titan.gif','https://media1.tenor.com/m/h9bAl3yWzcEAAAAC/eren-yeager.gif']},
 random:{name:'Random',emo:'✨',theme:'156,163,175',profile:'https://i.pinimg.com/736x/0e/ee/9b/0eee9bfaf9217cacbc7aa387b6f07bb9.jpg',skins:[]}};
export const QUOTES=['Luar biasa!','KEKUATAN LUAR BIASA!','Tidak ada yang bisa menghentikanmu!','Rekor baru! Kamu hebat!','Kerja bagus! Progres yang hebat!','Aku tahu kamu bisa!','Lihat? Usahamu terbayar!','Satu langkah lebih dekat ke tujuan!','Jangan menyerah!','Setiap latihan berarti!','Kamu lebih kuat dari yang kamu kira.','Disiplin adalah jembatan antara tujuan dan pencapaian.','Fokus pada progres, bukan kesempurnaan.'];
