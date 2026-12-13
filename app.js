const rooms=[
 {id:'design',name:'Design & Kopi',category:'Kreatif',emoji:'✳',color:'linear-gradient(135deg,#8469b3,#352d53)',tag:'DESAIN',count:64,desc:'Tempat ngobrolin desain, ide liar, dan kopi yang keburu dingin.',people:['A','R','D'],messages:[['Alya','Lagi bikin sesuatu yang belum tahu bentuknya. Kalian biasanya mulai dari mana?'],['Raka','Aku mulai dari playlist dulu, baru buka Figma ☕']]},
 {id:'music',name:'Musik Tengah Malam',category:'Santai',emoji:'♫',color:'linear-gradient(135deg,#ca8465,#573b58)',tag:'MUSIK',count:128,desc:'Drop lagu favoritmu. Kita dengarkan bareng sampai lupa waktu.',people:['N','K','Y'],messages:[['Nara','Ada yang lagi dengerin album baru?'],['Kian','Lagu penutupnya juara banget.']]},
 {id:'tech',name:'Tech, tapi Santai',category:'Teknologi',emoji:'⌘',color:'linear-gradient(135deg,#527d92,#273e5a)',tag:'TEKNOLOGI',count:42,desc:'Bahas teknologi tanpa jargon. Rasa penasaran diterima di sini.',people:['B','F','I'],messages:[['Bima','Punya rekomendasi tools produktivitas yang sederhana?'],['Fira','Aku pakai Obsidian, setup awalnya gampang kok.']]},
 {id:'books',name:'Halaman & Cerita',category:'Belajar',emoji:'▤',color:'linear-gradient(135deg,#b09262,#554338)',tag:'BUKU',count:36,desc:'Buku yang mengubah cara pandangmu, satu halaman demi satu.',people:['S','M','T'],messages:[['Sita','Baru selesai baca Laut Bercerita. Masih kepikiran.'],['Tara','Buku itu memang tinggal lama di kepala.']]},
 {id:'slow',name:'Pelan-pelan Saja',category:'Santai',emoji:'☁',color:'linear-gradient(135deg,#71958d,#3d555a)',tag:'SLOW LIVING',count:29,desc:'Ruang tenang buat tarik napas, cerita, dan merayakan hal kecil.',people:['L','J','P'],messages:[['Laras','Hari ini berhasil jalan pagi. Kecil tapi berarti 🌱']]},
 {id:'photo',name:'Di Balik Lensa',category:'Kreatif',emoji:'◉',color:'linear-gradient(135deg,#ac7380,#603f56)',tag:'FOTOGRAFI',count:51,desc:'Berbagi cerita lewat cahaya, bayangan, dan momen yang nyaris lewat.',people:['D','E','G'],messages:[['Dewa','Golden hour hari ini cantik banget.']]},
 {id:'build',name:'Indie Makers ID',category:'Teknologi',emoji:'⌘',color:'linear-gradient(135deg,#60865e,#364c39)',tag:'BUILD IN PUBLIC',count:78,desc:'Bangun sesuatu bersama. Proses, kegagalan, dan kemenangan kecil.',people:['I','R','W'],messages:[['Intan','Minggu ini akhirnya launch beta!']]},
 {id:'learn',name:'Belajar Bareng',category:'Belajar',emoji:'✎',color:'linear-gradient(135deg,#a5855f,#57483d)',tag:'BELAJAR',count:93,desc:'Teman fokus untuk belajar hal baru. Nggak harus jago dulu.',people:['A','F','N'],messages:[['Farah','Sesi pomodoro pertama selesai!']]}
];
let activeFilter='Semua',activeRoomSort='recent',activeFeedSort='newest',toastTimer,threadFilter='',editingPostId='',editingComment=null,openCommentPostId='';
const $=s=>document.querySelector(s),grid=$('#roomGrid');
const DEMO_ACCOUNTS=[
 {username:'admin',password:'EchoAdmin123!',role:'admin',defaultName:'Admin Echo'},
 {username:'user',password:'EchoUser123!',role:'user',defaultName:'Pengguna Echo'},
 {username:'premium',password:'EchoPremium123!',role:'premium',defaultName:'Anggota Plus'}
];
function getCurrentUser(){const username=localStorage.getItem('echoSession');return DEMO_ACCOUNTS.find(a=>a.username===username)||null}
function isAdmin(){return getCurrentUser()?.role==='admin'}
function isDemoContent(item){return /^(sample-|dummy-)/.test(String(item?.id||''))}
function profileKey(username=getCurrentUser()?.username||'guest'){return `echoProfile:${username}`}
function getPrivateProfile(username=getCurrentUser()?.username||'guest'){try{return JSON.parse(localStorage.getItem(profileKey(username))||'{}')}catch{return{}}}
function privateDisplayName(user=getCurrentUser()){return user?getPrivateProfile(user.username).displayName||user.defaultName:'Akun anonim'}
const roomSortOrder=['recent','popular','name'],roomSortLabels={recent:'Aktivitas terbaru',popular:'Paling ramai',name:'Nama A–Z'};
const feedSortOrder=['newest','popular','discussed'],feedSortLabels={newest:'Terbaru',popular:'Terpopuler',discussed:'Paling ramai'};
function getCustom(){try{const parsed=JSON.parse(localStorage.getItem('echoRooms')||'[]');return Array.isArray(parsed)?parsed:[]}catch{return[]}}
function allRooms(){return [...getCustom(),...rooms]}
function sortRoomsList(list){
  if(activeRoomSort==='popular')return [...list].sort((a,b)=>(b.count||0)-(a.count||0));
  if(activeRoomSort==='name')return [...list].sort((a,b)=>a.name.localeCompare(b.name,'id'));
  return list;
}
function getRoomMessagesMap(){try{const parsed=JSON.parse(localStorage.getItem('echoRoomMessages')||'{}');return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{}}catch{return{}}}
function getSavedRoomMessages(roomId){const map=getRoomMessagesMap();return Array.isArray(map[roomId])?map[roomId]:[]}
function saveRoomMessage(roomId,entry){const map=getRoomMessagesMap();const list=Array.isArray(map[roomId])?map[roomId]:[];list.push(entry);map[roomId]=list;localStorage.setItem('echoRoomMessages',JSON.stringify(map))}
function card(r){return `<article class="room-card" data-id="${esc(r.id)}"><div class="card-cover" style="background:${esc(r.color)}"><span class="cover-tag">${esc(r.tag)}</span><span class="cover-live"><i></i> ${r.count} online</span><span class="cover-art">${esc(r.emoji)}</span></div><div class="card-body"><h3 class="card-title">${esc(r.name)}</h3><p class="card-description">${esc(r.desc)}</p><div class="card-meta"><div class="member-avatars">${(r.people||[]).slice(0,3).map((p,i)=>`<i style="--i:${i}">${esc(p)}</i>`).join('')}<span>${r.count} orang</span></div><span class="card-join">Masuk ↗</span></div></div></article>`}
function render(){
  const all=allRooms();
  const countBadge=$('#allRoomsCount');
  if(countBadge)countBadge.textContent=all.length;
  const filtered=all.filter(r=>activeFilter==='Semua'||r.category===activeFilter);
  const list=sortRoomsList(filtered);
  grid.innerHTML=list.map(card).join('')||'<p style="color:#9297a4;font-size:12px">Belum ada ruang di kategori ini.</p>';
  grid.querySelectorAll('.room-card').forEach(c=>c.onclick=()=>openRoom(c.dataset.id));
  renderSidebar();
}
function renderSidebar(){
  const saved=getCustom();
  const ids=['design','music','tech'];
  const mini=ids.map(id=>rooms.find(r=>r.id===id)).filter(Boolean);
  $('#myRooms').innerHTML=[...saved,...mini].slice(0,5).map(r=>`<button class="room-link" data-room="${esc(r.id)}" title="${esc(r.name)}"><span class="room-emoji" style="background:${esc(r.color)}">${esc(r.emoji)}</span>${esc(r.name)}<small>${r.count}</small></button>`).join('');
  document.querySelectorAll('.room-link[data-room]').forEach(b=>b.onclick=()=>openRoom(b.dataset.room));
}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
function showModal(html){$('#modalContent').innerHTML=html;$('#modal').classList.add('open');$('#modal').setAttribute('aria-hidden','false')}
function closeModal(){$('#modal').classList.remove('open');$('#modal').setAttribute('aria-hidden','true')}
function createRoom(){
  showModal(`<div class="modal-kicker">MULAI SESUATU YANG BARU</div><h2>Buat ruangmu</h2><p>Ruang yang baik dimulai dari satu percakapan.</p><form id="createForm"><label for="roomName">Nama ruang</label><input id="roomName" maxlength="36" placeholder="Contoh: Ide Minggu Ini" required><label for="roomAbout">Ceritakan sedikit tentang ruang ini</label><textarea id="roomAbout" maxlength="120" placeholder="Apa yang akan dibicarakan di sini?" required></textarea><label for="roomCategory">Kategori</label><select id="roomCategory"><option>Kreatif</option><option>Teknologi</option><option>Santai</option><option>Belajar</option></select><button class="modal-submit">Buat ruang ↗</button></form>`);
  $('#createForm').onsubmit=e=>{
    e.preventDefault();
    const list=getCustom(),name=$('#roomName').value.trim(),desc=$('#roomAbout').value.trim(),anon=getAnon();
    if(!name||!desc)return;
    list.unshift({id:'custom-'+Date.now(),name,category:$('#roomCategory').value,emoji:'✳',color:'linear-gradient(135deg,#879d61,#454c36)',tag:$('#roomCategory').value.toUpperCase(),count:1,desc,people:[anon[0].toUpperCase()],messages:[[anon,'Selamat datang di ruang ini! Mulai percakapan pertamamu 👋']]});
    localStorage.setItem('echoRooms',JSON.stringify(list));
    closeModal();
    activeFilter='Semua';
    document.querySelectorAll('.filter').forEach(b=>b.classList.toggle('active',b.dataset.filter==='Semua'));
    render();
    toast('Ruang baru berhasil dibuat!');
  };
}
function normalizeRoomMessage(m){
  if(Array.isArray(m))return{author:m[0]||'Anonim',text:m[1]||'',mine:false,createdAt:null};
  return{author:m.author||'Anonim',text:m.text||'',mine:m.ownerId===getAnon(),createdAt:m.createdAt||null};
}
function openRoom(id){
  const r=allRooms().find(x=>x.id===id);
  if(!r)return;
  const combined=[...(r.messages||[]).map(normalizeRoomMessage),...getSavedRoomMessages(r.id).map(normalizeRoomMessage)];
  showModal(`<div class="chat-head"><span class="chat-room-icon" style="background:${esc(r.color)}">${esc(r.emoji)}</span><div><h2>${esc(r.name)}</h2><p><span class="live-pulse" style="display:inline-block;vertical-align:middle;margin-right:5px"></span>${r.count} orang sedang di sini</p></div></div><div class="chat-feed" id="chatFeed">${combined.map(m=>message(m.author,m.text,m.mine,m.createdAt)).join('')}</div><form class="chat-compose" id="chatForm"><input id="chatInput" maxlength="240" placeholder="Kirim sebagai ${esc(getAnon())}..." autocomplete="off" required><button aria-label="Kirim">↑</button></form>`);
  const feed=$('#chatFeed');
  feed.scrollTop=feed.scrollHeight;
  $('#chatForm').onsubmit=e=>{
    e.preventDefault();
    const input=$('#chatInput'),val=input.value.trim();
    if(!val)return;
    const entry={author:getAnon(),ownerId:getAnon(),text:val,createdAt:Date.now()};
    saveRoomMessage(r.id,entry);
    feed.insertAdjacentHTML('beforeend',message(entry.author,entry.text,true,entry.createdAt));
    input.value='';
    feed.scrollTop=feed.scrollHeight;
  };
}
function message(name,text,mine=false,createdAt=null){
  const when=createdAt?dateLabel(createdAt):(mine?'sekarang':'baru saja');
  return `<div class="chat-message ${mine?'mine':''}">${mine?'':`<span class="chat-avatar">${esc((name||'A')[0].toUpperCase())}</span>`}<div class="chat-bubble"><small>${esc(name)} · ${when}</small>${esc(text)}</div></div>`;
}
$('#filters').onclick=e=>{const b=e.target.closest('.filter');if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));render()};
$('#addRoom').onclick=$('#createFromHero').onclick=$('#bannerCreate').onclick=createRoom;
$('#modalClose').onclick=closeModal;
$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
$('#exploreBtn').onclick=()=>document.querySelector('.content-section').scrollIntoView({behavior:'smooth'});
$('#viewAll').onclick=()=>{
  activeFilter='Semua';
  activeRoomSort='recent';
  document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x.dataset.filter==='Semua'));
  $('#sortBtn').innerHTML=`◷ <span>${roomSortLabels[activeRoomSort]}</span>⌄`;
  render();
  grid.scrollIntoView({behavior:'smooth',block:'nearest'});
};
$('#searchTrigger').onclick=()=>showModal(`<div class="modal-kicker">CARI FREKUENSIMU</div><h2>Jelajahi ruang</h2><p>Ketik nama ruang atau topik yang ingin kamu temukan.</p><label for="searchInput">Pencarian</label><input id="searchInput" placeholder="Misalnya: musik, desain, belajar..."><div id="searchResults" style="margin-top:12px"></div>`);
document.addEventListener('input',e=>{if(e.target.id!=='searchInput')return;const q=e.target.value.trim().toLowerCase();const found=allRooms().filter(r=>(r.name+' '+r.desc+' '+r.category).toLowerCase().includes(q));$('#searchResults').innerHTML=q?found.map(r=>`<button class="room-link" style="width:100%" data-result="${esc(r.id)}"><span class="room-emoji" style="background:${esc(r.color)}">${esc(r.emoji)}</span>${esc(r.name)}<small>${r.count} online</small></button>`).join('')||'<p>Tidak ada ruang yang cocok.</p>':'';document.querySelectorAll('[data-result]').forEach(b=>b.onclick=()=>openRoom(b.dataset.result))});
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault();
    if(!$('#threadsPage').hidden)$('#threadSearch').click();
    else $('#searchTrigger').click();
  }
  if(e.key==='Escape')closeModal();
});
$('#sortBtn').onclick=()=>{
  activeRoomSort=roomSortOrder[(roomSortOrder.indexOf(activeRoomSort)+1)%roomSortOrder.length];
  $('#sortBtn').innerHTML=`◷ <span>${roomSortLabels[activeRoomSort]}</span>⌄`;
  render();
  toast(`Ruang diurutkan: ${roomSortLabels[activeRoomSort]}`);
};
document.querySelectorAll('.trending-mini[data-room]').forEach(b=>b.onclick=()=>openRoom(b.dataset.room));
render();

// Identitas samaran dibuat sekali per browser dan tidak ditampilkan sebagai pengaturan.
const anonAdjectives=['Awan','Teduh','Senja','Rintik','Rembulan','Embun','Pendar','Hening','Langit','Ruang','Pijar','Lazuardi'];
const anonNouns=['Kecil','Pagi','Biru','Jauh','Tenang','Pulang','Sore','Rahasia','Kelana','Hangat','Hujan','Bintang'];
function getAnon(){const username=getCurrentUser()?.username||'guest',key=`echoAnonName:${username}`;let id=localStorage.getItem(key);if(!id){if(username==='user'&&!localStorage.getItem('echoAnonMigration:user')){id=localStorage.getItem('echoAnonName');localStorage.setItem('echoAnonMigration:user','1')}if(!id){const pick=a=>a[Math.floor(Math.random()*a.length)];id=`${pick(anonAdjectives)} ${pick(anonNouns)} ${Math.floor(10+Math.random()*90)}`}localStorage.setItem(key,id)}return id}
const sampleThreads=[
 {id:'sample-1',author:'Senja Pagi 24',text:'Hari ini aku mengantar ibu kontrol. Di perjalanan pulang beliau menggenggam tanganku dan bilang terima kasih sudah menemani. Hal sederhana itu bikin aku sadar, ternyata selama ini aku takut kehilangan waktu bersama beliau. Kalau kamu masih punya kesempatan, sempatkan duduk sebentar dengan orang yang kamu sayang.',createdAt:Date.now()-7200000,likes:24,liked:false,saved:false,comments:[{author:'Awan Biru 61',text:'Makasih sudah mengingatkan. Aku mau telepon ibu malam ini.'},{author:'Embun Hangat 32',text:'Peluk jauh buat kamu. Semoga ibumu selalu sehat.'}]},
 {id:'sample-2',author:'Rintik Kelana 48',text:'Waktu kecil, setiap malam Jumat dari kamar belakang selalu terdengar suara kursi digeser. Rumah kami kecil dan kamar itu sudah lama kosong. Suatu malam aku memberanikan diri mengecek. Kursinya memang bergeser sendiri—karena lantainya miring. Tapi sampai sekarang, suara langkah setelah kursi itu masih belum punya penjelasan.',createdAt:Date.now()-5400000,likes:57,liked:false,saved:false,comments:[{author:'Pendar Sore 17',text:'Bagian suara langkahnya bikin merinding 😭'},{author:'Langit Teduh 55',text:'Coba ceritain lagi detail rumahnya!'}]},
 {id:'sample-3',author:'Lazuardi Kecil 73',text:'Aku baru pindah kota dan belum punya teman dekat. Makan malam sendirian awalnya terasa biasa, tapi tadi melihat meja sebelah tertawa ramai-ramai membuatku kangen rumah. Semoga besok aku punya keberanian untuk menyapa seseorang duluan.',createdAt:Date.now()-3600000,likes:19,liked:false,saved:false,comments:[{author:'Pijar Hujan 42',text:'Kamu sudah berani cerita di sini. Semoga segera ketemu teman yang cocok.'}]},
 {id:'sample-4',author:'Rembulan Jauh 36',text:'Cerita seram dari kos lama: jam tiga pagi ada yang mengetuk pintu tiga kali. Aku lihat dari lubang pintu, koridornya kosong. Besoknya tetangga bilang jangan pernah dibuka kalau ketukannya tiga kali. Malam berikutnya ada yang mengetuk lagi—kali ini dari dalam lemari.',createdAt:Date.now()-1800000,likes:83,liked:false,saved:false,comments:[{author:'Hening Bintang 21',text:'Aku baca ini sambil sendirian di kamar, terima kasih ya 😅'},{author:'Awan Pagi 64',text:'LANJUTANNYA MANA'}]}
];
const dummyStories=[
['Aku masih menyimpan pesan suara terakhir dari sahabatku. Kadang kuputar lagi cuma untuk mendengar dia tertawa. #kehilangan #persahabatan'],
['Pernah bangun tidur dan melihat nenek duduk di kursi ruang tamu. Aku sapa, beliau tersenyum lalu menghilang. Paginya baru ingat nenek sudah meninggal tiga tahun lalu. #seram #keluarga'],
['Hari ini gagal lagi wawancara kerja. Rasanya berat, tapi aku tetap mengirim satu lamaran lagi sebelum tidur. #karier #semangat'],
['Ada suara anak kecil tertawa dari kamar mandi kos yang kosong. Saat dicek, kerannya menyala sendiri dan cerminnya penuh bekas telapak tangan kecil. #seram #kos'],
['Aku dan ayah sudah lama tidak bicara. Tadi beliau mengirim foto kucing kami dengan pesan “dia mencarimu”. Entah kenapa itu terasa seperti ajakan pulang. #keluarga #rindu'],
['Sudah tiga bulan merawat tanaman kecil di meja. Hari ini muncul daun baru. Mungkin aku juga sedang tumbuh pelan-pelan. #keseharian #harapan'],
['Tetangga kos mengetuk pukul dua pagi dan berbisik jangan melihat jendela. Aku telanjur melihat: ada orang berdiri di luar lantai empat. #seram #malam'],
['Aku sering merasa tertinggal melihat teman-teman sudah punya banyak pencapaian. Hari ini mencoba mengingatkan diri bahwa hidup bukan lomba lari. #selflove #proses'],
['Adikku menyisakan potongan kue terakhir untukku. Dulu kami sering bertengkar soal hal kecil, sekarang tinggal beda kota. #keluarga #rindu'],
['Di rumah lama, jam dinding selalu berhenti pukul 03.17. Kami ganti baterai berkali-kali, tapi jam itu tetap kembali ke waktu yang sama. #seram #misteri'],
['Akhirnya berani bilang “aku butuh bantuan” ke teman. Ternyata meminta ditemani tidak membuatku jadi beban. #kesehatanmental #teman'],
['Aku menemukan catatan kecil di buku perpustakaan: “kalau kamu membaca ini, semoga harimu membaik.” Hari yang berat jadi sedikit lebih ringan. #kebaikan #keseharian'],
['Setiap malam ada ketukan dari loteng. Rumah ini tidak punya loteng. Ayah bilang itu pipa, tapi suara langkahnya selalu berhenti tepat di atas kamarku. #seram #rumah'],
['Sudah lama tidak menggambar karena merasa hasilnya harus sempurna. Hari ini corat-coret saja dan ternyata menyenangkan. #kreatif #proses'],
['Ibu pura-pura tidak suka bunga, tapi selalu menaruh bunga pemberianku di gelas paling bagus. #keluarga #bahagia'],
['Di lorong kantor yang sudah gelap, aku melihat pantulan seseorang berjalan di belakangku. Saat menoleh, lorongnya kosong. Di kaca, sosok itu masih ada. #seram #kantor'],
['Satu minggu tanpa membandingkan hidupku dengan unggahan orang lain. Ternyata pikiranku lebih tenang dari yang kukira. #selflove #digitaldetox'],
['Hari ini berani makan siang sendiri di tempat baru. Tidak ada yang memperhatikan, tapi aku bangga sudah melakukannya. #berani #keseharian'],
['Kucing rumah selalu menggeram ke sudut ruang makan setiap malam. Semalam kamera menangkap kursi bergeser sendiri. #seram #hewan'],
['Aku diterima di kampus yang kuinginkan setelah dua kali gagal. Untuk kamu yang masih berjuang, semoga kabar baikmu segera datang. #kuliah #semangat'],
['Teman lama mengirimkan playlist buatan kami waktu SMA. Satu lagu saja cukup membuatku merasa pulang ke masa itu. #persahabatan #musik'],
['Lift apartemen berhenti di lantai yang tidak ada di panel. Pintu terbuka ke lorong gelap dengan nomor kamar rumah lamaku. #seram #misteri'],
['Aku mulai menulis tiga hal kecil yang kusyukuri. Hari ini: air hangat, pesan dari teman, dan bisa tidur tanpa alarm. #syukur #keseharian'],
['Sudah berbulan-bulan mencari kerja. Hari ini belum ada hasil, tapi aku merapikan CV dan mencoba lagi. Itu cukup untuk hari ini. #karier #pelanpelan'],
['Ada foto keluarga baru di rumah kakek. Di barisan belakang berdiri seseorang yang tidak dikenal siapa pun, padahal wajahnya tampak sangat akrab. #seram #keluarga'],
['Aku mengirim pesan minta maaf setelah lama gengsi. Balasannya cuma “aku juga”. Rasanya seperti menurunkan tas berat. #teman #maaf'],
['Hujan pertama setelah kemarau. Aku duduk di teras dan menyadari sudah lama tidak benar-benar berhenti untuk mendengarkan. #hujan #tenang'],
['Nenek selalu menelepon tepat saat aku pulang kerja. Sejak beliau tiada, ponselku kadang berdering di jam yang sama—layarnya menampilkan namanya. #seram #rindu'],
['Aku pindah kota sendirian dan hari ini akhirnya hafal jalan pulang tanpa membuka peta. Kota ini mulai terasa sedikit seperti rumah. #merantau #harapan'],
['Tidak apa-apa kalau kemajuanmu hari ini hanya bangun dari kasur dan mandi. Kadang itu memang pencapaian besar. #kesehatanmental #selflove'],
['Teman sekamarku tidur sambil menghadap tembok. Pagi tadi ia bilang semalam melihat seseorang berdiri di samping ranjangku. #seram #kos'],
['Aku belum tahu mau jadi apa, dan untuk pertama kalinya aku merasa tidak perlu buru-buru menemukan jawabannya. #masaDepan #proses'],
['Ayah tidak pernah bilang sayang, tapi selalu memastikan lampu teras menyala saat aku pulang malam. #keluarga #kasihsayang'],
['Waktu kecil aku punya teman khayalan bernama Bimo. Saat beres-beres rumah lama, ibu menemukan gambar Bimo di foto keluarga lama—berdiri di belakangku. #seram #masaKecil'],
['Hari ini aku memilih istirahat tanpa merasa bersalah. Dunia tetap berjalan, dan aku juga boleh mengambil jeda. #istirahat #selflove'],
['Satu pesan “sudah makan?” dari orang yang tepat bisa terasa lebih hangat dari banyak kata. #hubungan #perhatian'],
['Pukul tiga pagi alarm kebakaran berbunyi. Semua penghuni keluar, tapi satpam bilang gedung tidak punya sistem alarm sejak renovasi. #seram #gedung'],
['Aku selalu takut mencoba hal baru karena takut terlihat bodoh. Hari ini ikut kelas keramik dan pulang membawa mangkuk miring yang kusayang. #belajar #berani'],
['Kakek mengajariku membuat teh dengan cara yang sama selama bertahun-tahun. Sekarang setiap seduhan mengingatkanku untuk menelepon beliau. #keluarga #rindu'],
['Setelah hari yang kacau, aku membeli roti hangat di warung langganan. Penjualnya ingat namaku. Hal kecil, tapi rasanya dilihat. #kebaikan #keseharian'],
['Di cermin kamar mandi sekolah, tulisan “jangan pulang sendiri” muncul setiap Jumat. Kami bersihkan, besoknya muncul lagi dari sisi dalam cermin. #seram #sekolah'],
['Aku sedang belajar menerima bahwa beberapa orang hanya tinggal sebentar dalam hidup kita. Kenangannya tetap boleh disimpan baik-baik. #kehilangan #ikhlas'],
['Malam ini adikku bercerita tentang harinya selama satu jam. Aku cuma mendengarkan, dan ternyata itu yang ia butuhkan. #keluarga #mendengarkan'],
['Perjalanan pulang terasa panjang, tapi orang asing di bus memberikan tempat duduknya saat melihat aku kelelahan. Terima kasih, siapa pun kamu. #kebaikan #harapan'],
['Lampu kamar berkedip setiap kali aku menyebut nama penghuni lama rumah ini. Aku baru tahu namanya dari surat di dalam laci. #seram #rumah'],
['Aku tidak menyelesaikan semua daftar tugasku, tapi berhasil menyelesaikan satu hal yang paling kutakuti. Rasanya lega. #kerja #proses'],
['Temanku mengingat detail kecil yang pernah kuceritakan berbulan-bulan lalu. Kadang perhatian memang tinggal di hal sederhana. #persahabatan #bahagia'],
['Di foto wisuda, ada bayangan hitam di belakang semua orang. Kami baru sadar setelah foto itu dicetak. Tidak ada yang berdiri di sana. #seram #foto'],
['Kalau hari ini belum ada yang bilang: kamu sudah berusaha sebaik mungkin dengan tenaga yang kamu punya. #semangat #selflove'],
['Aku berhenti mengejar hubungan yang membuatku terus menebak-nebak. Sedih, tapi akhirnya bisa tidur nyenyak. #hubungan #pulih']
];
const dummyAuthors=['Awan Pagi','Embun Teduh','Senja Kecil','Pijar Tenang','Langit Biru','Hening Sore','Ruang Hangat','Rintik Jauh','Pendar Hujan','Bintang Kelana','Aroma Kopi','Bulan Rahasia'];
sampleThreads.push(...dummyStories.map((story,i)=>({id:`dummy-${String(i+1).padStart(2,'0')}`,author:`${dummyAuthors[i%dummyAuthors.length]} ${String(11+(i*7)%88).padStart(2,'0')}`,text:story[0],createdAt:Date.now()-(i+5)*720000,likes:(i*13+7)%96,liked:false,saved:false,comments:i%5===0?[{author:`Teduh Awan ${20+i}`,text:'Terima kasih sudah berbagi cerita ini. Aku ikut membaca sampai selesai.'}]:[]})));
function getThreads(){try{const stored=JSON.parse(localStorage.getItem('echoThreads')||'[]');const list=Array.isArray(stored)?stored:[];const merged=[...sampleThreads.filter(s=>!list.some(t=>t.id===s.id)).map(t=>({...t,comments:t.comments.map(c=>({...c}))})),...list];if(merged.length!==list.length)localStorage.setItem('echoThreads',JSON.stringify(merged));return merged}catch{return sampleThreads.map(t=>({...t,comments:t.comments.map(c=>({...c}))}))}}
function saveThreads(list){localStorage.setItem('echoThreads',JSON.stringify(list))}
const stickerMap={hug:['🫂','Peluk hangat'],heart:['💗','Hati berdenyut'],sparkle:['✨','Semangat berkilau'],ghost:['👻','Hantu lucu'],coffee:['☕','Waktunya ngopi'],star:['⭐','Bintang bersinar']};
function plainThreadSnippet(text='',maxLen=95){
  const clean=String(text).replace(/\[\[sticker:(hug|heart|sparkle|ghost|coffee|star)\]\]/g,(_,k)=>stickerMap[k]?.[0]||'').replace(/\s+/g,' ').trim();
  return clean.length>maxLen?`${clean.slice(0,maxLen)}…`:clean;
}
function sortThreadsList(list){
  if(activeFeedSort==='popular')return [...list].sort((a,b)=>(b.likes||0)-(a.likes||0)||(b.createdAt||0)-(a.createdAt||0));
  if(activeFeedSort==='discussed')return [...list].sort((a,b)=>((b.comments||[]).length)-((a.comments||[]).length)||(b.createdAt||0)-(a.createdAt||0));
  return [...list].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
}
function openInfoModal(kind){
  const anon=getAnon();
  const threads=getThreads();
  const roomsTotal=allRooms().length;
  const info={
    about:{
      kicker:'TENTANG APLIKASI',
      title:'Echo Room',
      body:`<p>Prototipe aplikasi komunitas untuk berbagi cerita, pengalaman, dan mengobrol secara anonim dengan fokus pada utas teks.</p><ul class="modal-list"><li>Nama samaran dibuat acak per browser tanpa foto profil wajah.</li><li>Utas mendukung teks, emoji, stiker animasi, serta #hashtag untuk pencarian topik.</li><li>Saat ini tersedia <b>${roomsTotal}</b> ruang obrolan dan <b>${threads.length}</b> utas di browser ini.</li></ul><div class="modal-note"><b>Batasan prototipe:</b> Semua data disimpan lokal di <code>localStorage</code> dan belum disinkronkan antar pengguna atau perangkat.</div>`
    },
    help:{
      kicker:'PANDUAN SINGKAT',
      title:'Bantuan Echo Room',
      body:`<ul class="modal-list"><li><b>Tulis utas:</b> Buka menu <b>Utas</b>, tulis ceritamu (maks. 1000 karakter), tambahkan emoji, stiker animasi, atau <code>#hashtag</code>.</li><li><b>Cari cepat:</b> Tekan <code>⌘ K</code> / <code>Ctrl + K</code> di Beranda untuk mencari ruang, atau di Utas untuk mencari cerita.</li><li><b>Kelola karya:</b> Buka menu <b>Akun</b> untuk melihat, mengedit, atau menghapus utas dan komentar milikmu.</li><li><b>Ruang obrolan:</b> Klik kartu ruang mana saja untuk mengobrol, atau tekan <b>＋ Buat ruang</b> untuk membuat ruang baru.</li></ul>`
    },
    privacy:{
      kicker:'PRIVASI & ANONIMITAS',
      title:'Catatan Privasi',
      body:`<p>Identitasmu di browser ini disamarkan sebagai <b>${esc(anon)}</b> dan utas tidak menerima unggahan gambar.</p><ul class="modal-list"><li>Jangan mencantumkan nama asli, nomor kontak, alamat, akun media sosial, atau detail lain yang dapat mengungkap identitasmu.</li><li>Data tersimpan lokal di <code>localStorage</code> browser yang sedang kamu pakai.</li></ul><div class="modal-note"><b>Penting:</b> Karena belum memiliki backend, sistem login privasi, dan moderasi server, penyamaran ini hanya berlaku di antarmuka dan belum menjamin anonimitas penuh untuk layanan publik.</div>`
    },
    workspace:{
      kicker:'KOMUNITAS LOKAL',
      title:'Echo Community',
      body:`<p>Kamu sedang menjelajahi ruang publik lokal sebagai <b>${esc(anon)}</b>.</p><ul class="modal-list"><li><b>${roomsTotal} ruang</b> aktif di daftar ruangmu.</li><li><b>${threads.length} utas</b> tersimpan di browser ini.</li><li>Identitas samaran tetap konsisten di utas, komentar, dan ruang obrolan.</li></ul>`
    },
    inbox:{
      kicker:'SEGERA HADIR',
      title:'Pesan Pribadi',
      body:`<p>Fitur pesan pribadi antar pengguna belum tersedia pada versi prototipe front-end ini.</p><div class="modal-note">Untuk mengirim pesan secara aman dan privat antar perangkat, diperlukan backend, enkripsi, serta manajemen akun yang dirancang untuk privasi. Sementara ini, kamu bisa berdiskusi melalui <b>Utas</b> dan <b>Ruang</b>.</div>`
    }
  }[kind];
  if(!info)return;
  showModal(`<div class="modal-kicker">${info.kicker}</div><h2>${info.title}</h2>${info.body}`);
}
function openNotificationsModal(){
  const prefs=getAccountPrefs();
  const threads=getThreads();
  const myPosts=threads.filter(ownPost).length;
  const myComments=threads.reduce((sum,t)=>sum+(t.comments||[]).filter(c=>ownComment(c,t)).length,0);
  const latest=[...threads].sort((a,b)=>b.createdAt-a.createdAt).slice(0,3);
  $('#notifBtn')?.classList.add('read');
  showModal(`<div class="modal-kicker">AKTIVITAS LOKAL</div><h2>Notifikasi</h2><p>Ringkasan aktivitas tersimpan di browser ini untuk <b>${esc(getAnon())}</b>.</p><div class="notif-list"><div class="notif-item"><b>Jejakmu saat ini</b><small>${myPosts} utas diterbitkan · ${myComments} komentar ditulis · Notifikasi komentar ${prefs.notifyComments!==false?'aktif':'nonaktif'}</small></div>${latest.map(t=>`<div class="notif-item"><b>${esc(t.author)} · ${dateLabel(t.createdAt)}</b><small>${esc(plainThreadSnippet(t.text,85))}</small></div>`).join('')}</div>`);
}
function openMoneyModal(kind){
 const details={
  plus:{title:'Echo Plus',price:'Rp19.000 / bulan (harga usulan)',text:'Paket pendukung dapat mencakup tema tambahan, paket stiker, koleksi simpanan, dan prompt menulis. Utas, anonimitas dasar, dan fitur keamanan tetap gratis.',action:'Checkout belum tersedia. Tidak ada pembayaran yang diproses.'},
  'support-10000':{title:'Dukungan Rp10.000',price:'Dukungan satu kali',text:'Contoh kontribusi untuk membantu biaya hosting dan moderasi komunitas.',action:'Payment gateway belum dikonfigurasi. Tidak ada dana yang dipotong.'},
  'support-25000':{title:'Dukungan Rp25.000',price:'Dukungan satu kali',text:'Contoh kontribusi untuk membantu biaya hosting dan moderasi komunitas.',action:'Payment gateway belum dikonfigurasi. Tidak ada dana yang dipotong.'},
  'support-50000':{title:'Dukungan Rp50.000',price:'Dukungan satu kali',text:'Contoh kontribusi untuk membantu biaya hosting dan moderasi komunitas.',action:'Payment gateway belum dikonfigurasi. Tidak ada dana yang dipotong.'},
  sponsor:{title:'Sponsor ruang bertema',price:'Kemitraan brand atau penerbit',text:'Paket dapat berisi label sponsor yang transparan, dukungan biaya untuk ruang tertentu, dan materi informasi yang disetujui moderator. Sponsor tidak mendapat akses ke identitas atau isi pribadi pengguna.',action:'Form minat dan kontrak sponsor perlu disambungkan ke backend.'},
  campus:{title:'Echo untuk kampus',price:'Paket komunitas organisasi',text:'Ruang privat terkelola, alat moderasi, tema komunitas, dan laporan agregat untuk kampus. Laporan tidak menampilkan nama samaran atau isi utas personal.',action:'Paket dan harga kampus masih perlu divalidasi; belum ada sistem tagihan.'},
  ads:{title:'Iklan kontekstual',price:'Tahap setelah moderasi siap',text:'Penempatan iklan dapat mengikuti kategori ruang secara umum. Jangan menargetkan iklan berdasarkan curhatan, kondisi emosional, atau identitas anonim pengguna.',action:'Iklan belum dipasang. Konten forum buatan pengguna harus dimoderasi dan mematuhi kebijakan penyedia iklan sebelum monetisasi.'}
 }[kind];
 if(!details)return;
 showModal(`<div class="modal-kicker">MODEL PENDAPATAN · PRATINJAU</div><h2>${details.title}</h2><p class="money-modal-price">${details.price}</p><p>${details.text}</p><div class="modal-note"><b>Belum aktif:</b> ${details.action} Fitur ini hanya menunjukkan rancangan, bukan transaksi nyata.</div><button type="button" class="modal-submit" id="moneyModalClose">Mengerti</button>`);
 $('#moneyModalClose').onclick=closeModal;
}
function formatThreadText(text=''){return esc(text).replace(/\[\[sticker:(hug|heart|sparkle|ghost|coffee|star)\]\]/g,(_,key)=>`<span class="inline-sticker sticker-${key}" role="img" aria-label="Stiker ${stickerMap[key][1]}">${stickerMap[key][0]}</span>`).replace(/(^|[^\p{L}\p{N}_])#([\p{L}\p{N}_]+)/gu,(_,before,tag)=>`${before}<button type="button" class="hashtag-link" data-tag="${esc(tag.toLowerCase())}">#${tag}</button>`).replace(/\n/g,'<br>')}
function tagsIn(text=''){return [...new Set((text.match(/#[\p{L}\p{N}_]+/gu)||[]).map(x=>x.slice(1).toLowerCase()))]}
function ownPost(t){return !!t&&!isDemoContent(t)&&(t.ownerId===getAnon()||(!t.ownerId&&t.author===getAnon()))}
function ownComment(c,parent){return !!c&&(c.ownerId===getAnon()||(!c.ownerId&&!isDemoContent(parent)&&c.author===getAnon()))}
function dateLabel(time){return time?new Date(time).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):''}
function postMarkup(t){const comments=t.comments||[],mine=ownPost(t),canDeletePost=mine||(isAdmin()&&!isDemoContent(t)),isEditing=editingPostId===t.id&&mine;return `<article class="thread-post" data-post="${esc(t.id)}"><div class="thread-author"><span class="anon-letter">${esc((t.author||'A')[0].toUpperCase())}</span><div><b>${esc(t.author)}</b><small>Diposting ${dateLabel(t.createdAt)}${t.updatedAt?` · Diedit ${dateLabel(t.updatedAt)}`:''}</small></div><span class="post-anon">ANONIM</span></div>${isEditing?`<form class="inline-edit-form" data-post-edit-form="${esc(t.id)}"><textarea maxlength="1000" required>${esc(t.text)}</textarea><div><button type="button" data-action="cancel-post-edit">Batal</button><button class="edit-save">Simpan perubahan</button></div></form>`:`<p class="thread-copy">${formatThreadText(t.text)}</p>`}<div class="thread-actions"><button class="like-button ${t.liked?'liked':''}" data-action="like" data-id="${esc(t.id)}">${t.liked?'♥':'♡'} <span>${t.likes||0}</span></button><button class="post-action" data-action="comments" data-id="${esc(t.id)}">▢ <span>${comments.length} komentar</span></button><button class="post-action ${t.saved?'saved':''}" data-action="save" data-id="${esc(t.id)}">${t.saved?'▣':'▢'} <span>${t.saved?'Tersimpan':'Simpan'}</span></button><button class="post-action" data-action="share" data-id="${esc(t.id)}">↗ <span>Bagikan</span></button>${mine?`<button class="post-action owner-action" data-action="edit-post" data-id="${esc(t.id)}">✎ <span>Edit</span></button>`:''}${canDeletePost?`<button class="post-action owner-action delete-action" data-action="delete-post" data-id="${esc(t.id)}">× <span>Hapus</span></button>`:''}</div><div class="comments-panel" data-comments-for="${esc(t.id)}" ${openCommentPostId===t.id?'':'hidden'}>${comments.map((c,index)=>{const canEdit=ownComment(c,t),canDelete=canEdit||(isAdmin()&&!isDemoContent(t)),editing=editingComment?.postId===t.id&&editingComment.index===index;return `<div class="comment-row"><span class="comment-avatar">${esc((c.author||'A')[0].toUpperCase())}</span><div class="comment-content"><b>${esc(c.author)}</b><small class="comment-time">${c.createdAt?`Dikirim ${dateLabel(c.createdAt)}`:''}${c.updatedAt?` · Diedit ${dateLabel(c.updatedAt)}`:''}</small>${editing?`<form class="comment-edit-form" data-comment-edit-form="${esc(t.id)}" data-index="${index}"><textarea maxlength="300" required>${esc(c.text)}</textarea><button type="button" data-action="cancel-comment-edit">Batal</button><button class="edit-save">Simpan</button></form>`:`<p>${formatThreadText(c.text)}</p>`}${(canEdit||canDelete)&&!editing?`<div class="comment-owner-actions">${canEdit?`<button data-action="edit-comment" data-id="${esc(t.id)}" data-index="${index}">Edit</button>`:''}${canDelete?`<button class="delete-action" data-action="delete-comment" data-id="${esc(t.id)}" data-index="${index}">Hapus</button>`:''}</div>`:''}</div></div>`}).join('')}<form class="comment-form" data-comment-form="${esc(t.id)}"><span class="comment-avatar">${esc(getAnon()[0].toUpperCase())}</span><input maxlength="300" placeholder="Komentar sebagai ${esc(getAnon())}..." required><button>Kirim</button></form></div></article>`}
function bindFeed(feed){
 feed.querySelectorAll('[data-tag]').forEach(b=>b.onclick=()=>openHashtag(b.dataset.tag));
 feed.querySelectorAll('[data-action]').forEach(b=>b.onclick=async()=>{
  const action=b.dataset.action,id=b.dataset.id,arr=getThreads(),t=id?arr.find(x=>x.id===id):null,index=Number(b.dataset.index);
  if(action==='cancel-post-edit'){editingPostId='';renderFeeds();return}
  if(action==='cancel-comment-edit'){editingComment=null;renderFeeds();return}
  if(action==='edit-post'&&t&&ownPost(t)){editingPostId=id;renderFeeds();return}
  if(action==='delete-post'&&t&&(ownPost(t)||(isAdmin()&&!isDemoContent(t)))){if(!confirm('Hapus utas ini? Tindakan ini tidak dapat dibatalkan.'))return;saveThreads(arr.filter(x=>x.id!==id));editingPostId='';renderFeeds();toast('Utas dihapus');return}
  if(action==='edit-comment'&&t&&ownComment(t.comments?.[index],t)){editingComment={postId:id,index};openCommentPostId=id;renderFeeds();return}
  if(action==='delete-comment'&&t&&(ownComment(t.comments?.[index],t)||(isAdmin()&&!isDemoContent(t)))){if(!confirm('Hapus komentar ini?'))return;t.comments.splice(index,1);saveThreads(arr);openCommentPostId=id;editingComment=null;renderFeeds();toast('Komentar dihapus');return}
  if(!t)return;
  if(action==='like'){t.liked=!t.liked;t.likes=Math.max(0,(t.likes||0)+(t.liked?1:-1));saveThreads(arr);renderFeeds();return}
  if(action==='save'){t.saved=!t.saved;saveThreads(arr);renderFeeds();toast(t.saved?'Utas disimpan':'Dihapus dari simpanan');return}
  if(action==='comments'){openCommentPostId=openCommentPostId===id?'':id;renderFeeds();return}
  if(action==='share'){const shareText=`${t.author} di Echo Room: ${t.text}`;try{if(navigator.share)await navigator.share({title:'Utas Echo Room',text:shareText});else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(shareText);toast('Teks utas disalin untuk dibagikan')}else{window.prompt('Salin utas ini untuk dibagikan:',shareText)}}catch(err){if(err.name!=='AbortError')toast('Utas siap dibagikan')}}
 });
 feed.querySelectorAll('[data-post-edit-form]').forEach(form=>form.onsubmit=e=>{e.preventDefault();const arr=getThreads(),t=arr.find(x=>x.id===form.dataset.postEditForm),text=form.querySelector('textarea').value.trim();if(!t||!ownPost(t)||!text)return;t.text=text;t.updatedAt=Date.now();saveThreads(arr);editingPostId='';renderFeeds();toast('Utas diperbarui')});
 feed.querySelectorAll('[data-comment-edit-form]').forEach(form=>form.onsubmit=e=>{e.preventDefault();const arr=getThreads(),t=arr.find(x=>x.id===form.dataset.commentEditForm),i=Number(form.dataset.index),c=t?.comments?.[i],text=form.querySelector('textarea').value.trim();if(!c||!ownComment(c,t)||!text)return;c.text=text;c.updatedAt=Date.now();saveThreads(arr);editingComment=null;openCommentPostId=t.id;renderFeeds();toast('Komentar diperbarui')});
 feed.querySelectorAll('[data-comment-form]').forEach(form=>form.onsubmit=e=>{e.preventDefault();const input=form.querySelector('input'),text=input.value.trim();if(!text)return;const arr=getThreads(),t=arr.find(x=>x.id===form.dataset.commentForm);if(!t)return;t.comments=t.comments||[];t.comments.push({author:getAnon(),ownerId:getAnon(),text,createdAt:Date.now()});saveThreads(arr);openCommentPostId=t.id;renderFeeds()});
}
function getAccountPrefs(){const user=getCurrentUser();try{return JSON.parse(localStorage.getItem(`echoAccountPrefs:${user?.username||'guest'}`)||(user?.username==='user'?localStorage.getItem('echoAccountPrefs'):'{}')||'{}')}catch{return{}}}
function renderAccount(){const user=getCurrentUser();if(!user)return;const profile=getPrivateProfile(user.username),name=profile.displayName||user.defaultName,threads=getThreads(),posts=threads.filter(ownPost).sort((a,b)=>b.createdAt-a.createdAt),comments=threads.flatMap(t=>(t.comments||[]).map((c,index)=>({t,c,index}))).filter(x=>ownComment(x.c,x.t)).sort((a,b)=>(b.c.createdAt||0)-(a.c.createdAt||0));$('#accountName').textContent=name;$('#accountAvatar').textContent=(name[0]||'A').toUpperCase();$('#accountRole').textContent=user.role==='premium'?'PREMIUM':user.role.toUpperCase();$('#accountDisplayName').value=name;$('#accountAnonName').textContent=getAnon();$('#accountBio').value=getAccountPrefs().bio||'';$('#notifyComments').checked=getAccountPrefs().notifyComments!==false;$('#notifyCommunity').checked=getAccountPrefs().notifyCommunity!==false;$('#myPostCount').textContent=`${posts.length} utas`;$('#myCommentCount').textContent=`${comments.length} komentar`;$('#adminPanel').hidden=!isAdmin();if(isAdmin()){const userPosts=threads.filter(t=>!isDemoContent(t));const userComments=userPosts.reduce((n,t)=>n+(t.comments||[]).length,0);$('#adminPostCount').textContent=`${userPosts.length} utas · ${userComments} komentar`;$(`#adminUsersList`).innerHTML=DEMO_ACCOUNTS.map(a=>`<div class="admin-user-row"><b>${esc(a.username)}</b><span>${a.role==='premium'?'Premium':a.role==='admin'?'Admin':'User'}</span></div>`).join('');const adminFeed=$('#adminPosts');adminFeed.innerHTML=userPosts.length?userPosts.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(postMarkup).join(''):'<div class="empty-feed"><span>✓</span><h3>Belum ada konten pengguna</h3><p>Utas yang dibuat akun demo akan muncul di sini untuk moderasi.</p></div>';bindFeed(adminFeed)}const postFeed=$('#accountPosts');postFeed.innerHTML=posts.length?posts.map(postMarkup).join(''):'<div class="empty-feed"><span>▤</span><h3>Belum ada utas buatanmu</h3><p>Utas yang kamu terbitkan dengan nama samaran ini akan muncul di sini.</p></div>';bindFeed(postFeed);const commentFeed=$('#accountComments');commentFeed.innerHTML=comments.length?comments.map(({t,c,index})=>`<article class="my-comment-item"><div class="my-comment-context"><span class="comment-avatar">${esc((c.author||'A')[0].toUpperCase())}</span><div><b>${esc(c.author)}</b><small>Di utas: ${esc(plainThreadSnippet(t.text,95))}</small><small>${c.createdAt?`Dikirim ${dateLabel(c.createdAt)}`:''}${c.updatedAt?` · Diedit ${dateLabel(c.updatedAt)}`:''}</small></div></div>${editingComment?.postId===t.id&&editingComment.index===index?`<form class="comment-edit-form account-comment-edit" data-comment-edit-form="${esc(t.id)}" data-index="${index}"><textarea maxlength="300" required>${esc(c.text)}</textarea><button type="button" data-action="cancel-comment-edit">Batal</button><button class="edit-save">Simpan</button></form>`:`<p class="my-comment-text">${formatThreadText(c.text)}</p><div class="comment-owner-actions"><button data-action="edit-comment" data-id="${esc(t.id)}" data-index="${index}">Edit</button><button class="delete-action" data-action="delete-comment" data-id="${esc(t.id)}" data-index="${index}">Hapus</button></div>`}</article>`).join(''):'<div class="empty-feed"><span>▢</span><h3>Belum ada komentar buatanmu</h3><p>Komentar yang kamu tulis di utas komunitas akan tercatat di sini.</p></div>';bindFeed(commentFeed)}
function renderFeeds(){
  const all=getThreads();
  const newestList=[...all].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
  const sortedForPage=sortThreadsList(all);
  const filtered=threadFilter?sortedForPage.filter(t=>tagsIn(t.text).includes(threadFilter)):sortedForPage;
  const home=$('#homeThreadFeed'),page=$('#threadFeed'),saved=$('#savedThreadFeed');
  if(home){home.innerHTML=newestList.slice(0,4).map(postMarkup).join('');bindFeed(home)}
  if(page){
    page.innerHTML=filtered.map(postMarkup).join('')||`<div class="empty-feed"><span>#</span><h3>Tidak ada utas dengan #${esc(threadFilter)}</h3><p>Coba hashtag lain atau buat utas baru.</p></div>`;
    bindFeed(page);
    const indicator=$('#activeTagFilter');
    if(indicator){
      indicator.hidden=!threadFilter;
      indicator.innerHTML=threadFilter?`Menampilkan <b>#${esc(threadFilter)}</b><button type="button" id="clearTagFilter">Hapus filter ×</button>`:'';
      $('#clearTagFilter')?.addEventListener('click',()=>{threadFilter='';renderFeeds()});
    }
  }
  if(saved){
    const onlySaved=newestList.filter(t=>t.saved);
    saved.innerHTML=onlySaved.length?onlySaved.map(postMarkup).join(''):'<div class="empty-feed"><span>♡</span><h3>Belum ada utas tersimpan</h3><p>Tekan Simpan pada utas yang ingin kamu baca kembali.</p></div>';
    bindFeed(saved);
  }
  if(openCommentPostId)document.querySelectorAll(`[data-comments-for="${CSS.escape(openCommentPostId)}"]`).forEach(p=>p.hidden=false);
  if(!$('#accountPage').hidden)renderAccount();
}
function renderThreads(){renderFeeds()}
function refreshIdentityUI(){const alias=getAnon(),name=privateDisplayName(),initial=(name[0]||'A').toUpperCase();$('#anonName').textContent=alias;$('#anonAvatar').textContent=alias[0].toUpperCase();$('#sidebarAnonName').textContent=name;$('#sidebarAnonAvatar').textContent=initial;$('#accountName').textContent=name;$('#accountAvatar').textContent=initial;$('#accountAnonName').textContent=alias;document.querySelectorAll('[data-open-account]').forEach(b=>b.textContent=initial)}
refreshIdentityUI();$('#authGate').hidden=!!getCurrentUser();
$('#accountQuick').onclick=()=>document.querySelector('[data-page="account"]').click();$('#accountQuick').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#accountQuick').click()}};document.querySelectorAll('[data-open-account]').forEach(b=>b.onclick=()=>document.querySelector('[data-page="account"]').click());
$('#accountSettings').onsubmit=e=>{e.preventDefault();const user=getCurrentUser();if(!user)return;const oldProfile=getPrivateProfile(user.username);localStorage.setItem(profileKey(user.username),JSON.stringify({...oldProfile,displayName:$('#accountDisplayName').value.trim()||user.defaultName,bio:$('#accountBio').value.trim()}));localStorage.setItem(`echoAccountPrefs:${user.username}`,JSON.stringify({bio:$('#accountBio').value.trim(),notifyComments:$('#notifyComments').checked,notifyCommunity:$('#notifyCommunity').checked}));refreshIdentityUI();renderAccount();toast('Pengaturan akun disimpan di browser ini')};
function login(username,password){const user=DEMO_ACCOUNTS.find(a=>a.username===username&&a.password===password);if(!user){$('#loginError').hidden=false;$('#loginError').textContent='Username atau password tidak cocok.';return}localStorage.setItem('echoSession',user.username);$('#loginError').hidden=true;$('#authGate').hidden=true;refreshIdentityUI();renderFeeds();toast(`Berhasil masuk sebagai ${user.role==='premium'?'anggota premium':user.role}`)}
$('#loginForm').onsubmit=e=>{e.preventDefault();login($('#loginUsername').value.trim().toLowerCase(),$('#loginPassword').value)};document.querySelectorAll('[data-demo-login]').forEach(b=>b.onclick=()=>{const user=DEMO_ACCOUNTS.find(a=>a.username===b.dataset.demoLogin);if(!user)return;$('#loginUsername').value=user.username;$('#loginPassword').value=user.password;login(user.username,user.password)});$('#logoutButton').onclick=()=>{localStorage.removeItem('echoSession');window.location.reload()};
$('#threadForm').onsubmit=e=>{e.preventDefault();const input=$('#threadText'),text=input.value.trim();if(!text)return;const list=getThreads();list.push({id:`thread-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,author:getAnon(),ownerId:getAnon(),text,createdAt:Date.now(),likes:0,liked:false,saved:false,comments:[]});saveThreads(list);input.value='';$('#charCount').textContent='0 / 1000';renderThreads();toast('Utas diterbitkan secara anonim')};
$('#threadText').oninput=e=>$('#charCount').textContent=`${e.target.value.length} / 1000`;
function insertThreadText(value){const input=$('#threadText'),start=input.selectionStart,end=input.selectionEnd;input.setRangeText(value,start,end,'end');input.focus();$('#charCount').textContent=`${input.value.length} / 1000`;$('#emojiPicker').hidden=true;$('#stickerPicker').hidden=true}
$('#emojiToggle').onclick=()=>{$('#stickerPicker').hidden=true;$('#emojiPicker').hidden=!$('#emojiPicker').hidden};$('#stickerToggle').onclick=()=>{$('#emojiPicker').hidden=true;$('#stickerPicker').hidden=!$('#stickerPicker').hidden};document.querySelectorAll('[data-emoji]').forEach(b=>b.onclick=()=>insertThreadText(b.dataset.emoji));document.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=()=>insertThreadText(` [[sticker:${b.dataset.sticker}]] `));
function openHashtag(tag){threadFilter=String(tag).replace(/^#/,'').toLowerCase();document.querySelector('[data-page="threads"]').click();renderFeeds()}
document.querySelectorAll('.nav-item[data-page]').forEach(link=>link.addEventListener('click',e=>{e.preventDefault();const page=link.dataset.page;if(page==='inbox'){openInfoModal('inbox');return}document.querySelectorAll('.nav-item').forEach(x=>x.classList.toggle('active',x===link));$('#discoverPage').hidden=page!=='discover';$('#threadsPage').hidden=page!=='threads';$('#savedPage').hidden=page!=='saved';$('#accountPage').hidden=page!=='account';$('#earnPage').hidden=page!=='earn';if(page==='threads'||page==='saved')renderFeeds();if(page==='account')renderAccount();window.scrollTo({top:0,behavior:'smooth'})}));
$('#feedSort').onclick=()=>{
  activeFeedSort=feedSortOrder[(feedSortOrder.indexOf(activeFeedSort)+1)%feedSortOrder.length];
  $('#feedSort').textContent=`${feedSortLabels[activeFeedSort]} ⌄`;
  renderFeeds();
  toast(`Utas diurutkan: ${feedSortLabels[activeFeedSort]}`);
};
$('#threadSearch').onclick=()=>showModal(`<div class="modal-kicker">CARI DI UTAS</div><h2>Temukan cerita</h2><p>Cari kata atau topik dari utas yang tersimpan di browser ini.</p><label for="threadSearchInput">Kata kunci</label><input id="threadSearchInput" placeholder="Contoh: keluarga, kuliah, kerja..."><div id="threadSearchResults" style="margin-top:12px"></div>`);
document.addEventListener('input',e=>{if(e.target.id!=='threadSearchInput')return;const q=e.target.value.trim().toLowerCase(),hits=getThreads().filter(t=>t.text.toLowerCase().includes(q)||tagsIn(t.text).some(tag=>`#${tag}`.includes(q)));$('#threadSearchResults').innerHTML=q?(hits.length?hits.map(t=>`<button class="room-link thread-search-result" style="width:100%;white-space:normal" data-thread-hit="${esc(t.id)}"><span class="room-emoji" style="background:#303b25">✳</span><span style="text-align:left">${esc(plainThreadSnippet(t.text,110))}<small class="search-tags">${tagsIn(t.text).map(tag=>'#'+esc(tag)).join(' ')}</small></span></button>`).join(''):'<p style="font-size:10px;color:#999">Belum ada utas yang cocok.</p>'):'';document.querySelectorAll('[data-thread-hit]').forEach(b=>b.onclick=()=>{closeModal();threadFilter='';document.querySelector('[data-page="threads"]').click();const hit=getThreads().find(t=>t.id===b.dataset.threadHit);renderThreads();if(hit){const post=[...document.querySelectorAll('#threadFeed .thread-post')].find(p=>p.dataset.post===hit.id);post?.scrollIntoView({behavior:'smooth',block:'center'})}})});
function goToThreads(write=false){document.querySelector('[data-page="threads"]').click();if(write)setTimeout(()=>$('#threadText').focus(),180)}
$('#allThreadsBtn').onclick=()=>goToThreads();$('#writeThreadHome').onclick=()=>goToThreads(true);
$('#workspaceBtn')?.addEventListener('click',()=>openInfoModal('workspace'));
$('#notifBtn')?.addEventListener('click',openNotificationsModal);
document.querySelectorAll('footer a[data-info]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openInfoModal(a.dataset.info)}));
document.querySelectorAll('[data-money]').forEach(b=>b.addEventListener('click',()=>openMoneyModal(b.dataset.money)));
renderFeeds();
