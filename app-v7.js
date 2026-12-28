// Website Admin Travel: koleksi CRUD lokal yang dipakai bersama mockup Jamaah dan Mutowif.
if (!Array.isArray(state.adminCreatedTrips)) state.adminCreatedTrips=[];
if (!Array.isArray(state.adminArchivedTripIds)) state.adminArchivedTripIds=[];
if (!Array.isArray(state.adminCreatedDiscounts)) state.adminCreatedDiscounts=[];
if (!Array.isArray(state.adminArchivedDiscountCodes)) state.adminArchivedDiscountCodes=[];
if (!Array.isArray(state.adminCreatedPeople)) state.adminCreatedPeople=[];
if (!state.adminPeopleOverrides) state.adminPeopleOverrides={};
if (!Array.isArray(state.adminArchivedPeopleIndices)) state.adminArchivedPeopleIndices=[];
if (!Array.isArray(state.adminArchivedArticleIndices)) state.adminArchivedArticleIndices=[];
if (!Array.isArray(state.adminStaff)) state.adminStaff=[
  {name:'Ustadz Ahmad Fadli',role:'Mutowif utama',archived:false},
  {name:'Ustadz Rafi Maulana',role:'Mutowif pendamping',archived:false},
  {name:'Ustadz Hasan Basri',role:'Pembimbing rombongan',archived:false}
];
if (state.adminStaffIndex === undefined) state.adminStaffIndex=0;
if (state.adminArticleIndex === undefined) state.adminArticleIndex=0;

const basePeopleV7=people.map(p=>({...p,docs:p.docs.slice()}));
const baseTripCountV7=trips.length;
const baseDiscountCountV7=discounts.length;
function adminHydrateV7() {
  trips.splice(baseTripCountV7);
  state.adminCreatedTrips.forEach(item=>{
    const image=['assets/makkah.jpg','assets/madinah.jpg','assets/mina.jpg'].includes(item.image)?item.image:'assets/makkah.jpg';
    trips.push({id:Number(item.id),type:item.type==='Haji'?'Haji':'Umroh',name:item.name,date:item.date,days:item.days,slots:item.slots,icon:item.type==='Haji'?'🕋':'☪',price:item.amount?rupiah(item.amount):'Hubungi admin',description:item.description,facilities:item.facilities||[],images:[image,'assets/madinah.jpg']});
    if(!mutowifByTrip[item.id]) mutowifByTrip[item.id]={name:'Ustadz Ahmad Fadli',role:'Mutowif utama',initial:'AF'};
    if(!travelPacking[item.id]) travelPacking[item.id]=['Bukti ikut manasik','Salinan paspor untuk travel'];
  });
  discounts.splice(baseDiscountCountV7);
  state.adminCreatedDiscounts.forEach(item=>discounts.push({...item,value:rupiah(item.amount)}));
  people.splice(0,people.length,...basePeopleV7.map(p=>({...p,docs:p.docs.slice()})),...state.adminCreatedPeople.map(p=>({...p,docs:['KTP','Paspor','Vaksinasi','Kontak darurat']})));
  Object.entries(state.adminPeopleOverrides).forEach(([index,patch])=>{if(people[Number(index)])Object.assign(people[Number(index)],patch);});
}
const previousAdminApplyV7=adminApplyDataV6;
adminApplyDataV6=function(){adminHydrateV7();previousAdminApplyV7();};
adminApplyDataV6();

function activeTripsV7(){return trips.filter(t=>!state.adminArchivedTripIds.includes(t.id));}
function activePeopleV7(){return people.map((p,i)=>({p,i})).filter(x=>!state.adminArchivedPeopleIndices.includes(x.i));}
function activeStaffV7(){return state.adminStaff.filter(x=>!x.archived);}
function adminInitialsV7(name){return name.trim().split(/\s+/).map(x=>x[0]).slice(-2).join('').toUpperCase();}
function adminDateV7(){return new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});}

const previousHomeV7=homeV2;
homeV2=function(){
  const all=trips.slice();trips.splice(0,trips.length,...activeTripsV7());
  try{return previousHomeV7();}finally{trips.splice(0,trips.length,...all);}
};
const previousProgramListV7=programListV2;
programListV2=function(){
  const all=trips.slice();trips.splice(0,trips.length,...activeTripsV7());
  try{return previousProgramListV7();}finally{trips.splice(0,trips.length,...all);}
};
const previousChoosePromoV7=choosePromo;
choosePromo=function(code){
  if(state.adminArchivedDiscountCodes.includes(code)){toast('Promo tidak tersedia');return;}
  previousChoosePromoV7(code);
};
const previousDiscountSliderV7=discountSlider;
discountSlider=function(){
  const all=discounts.slice();discounts.splice(0,discounts.length,...discounts.filter(d=>!state.adminArchivedDiscountCodes.includes(d.code)&&!state.adminArchivedTripIds.includes(d.tripId)));
  try{return previousDiscountSliderV7();}finally{discounts.splice(0,discounts.length,...all);}
};
const previousPromoAmountV7=promoAmount;
promoAmount=function(id){return state.adminArchivedDiscountCodes.includes(state.promo)?0:previousPromoAmountV7(id);};
const previousJoinTripV7=joinTrip;
joinTrip=function(id){if(state.adminArchivedTripIds.includes(id)){toast('Program tidak tersedia');return;}previousJoinTripV7(id);};

adminProgramsV6=function(){
  return `${adminHeadingV6('KATALOG','Program Umroh & Haji','Tambah, edit, atau arsipkan program yang ditampilkan kepada Jamaah.','<button class="primary admin-add" onclick="go(\'admin-trip-new\')">＋ Tambah program</button>')}<div class="admin-program-grid">${trips.map(t=>{const archived=state.adminArchivedTripIds.includes(t.id);return `<article class="admin-program ${archived?'is-archived':''}"><img src="${t.images[0]}" alt="Foto ${escapeHtml(t.name)}"><div><span class="tag ${archived?'warn':''}">${archived?'Diarsipkan':t.type}</span><h3>${escapeHtml(t.name)}</h3><p>${escapeHtml(t.date)} · ${escapeHtml(t.days)}</p><strong>${escapeHtml(t.price)}</strong><div class="admin-card-actions"><button onclick="adminOpenTripV6(${t.id},'admin-trip-edit')">Edit</button><button class="danger" onclick="adminToggleTripV7(${t.id})">${archived?'Pulihkan':'Hapus dari katalog'}</button></div></div></article>`;}).join('')}</div><div class="notice" style="margin-top:16px">Menghapus dari katalog berarti mengarsipkan program. Perjalanan Jamaah yang sudah terdaftar tetap dapat dibuka.</div>`;
};
function adminToggleTripV7(id){
  const archived=state.adminArchivedTripIds.includes(id);
  state.adminArchivedTripIds=archived?state.adminArchivedTripIds.filter(x=>x!==id):[...state.adminArchivedTripIds,id];
  save();render();toast(archived?'Program dipulihkan':'Program dihapus dari katalog');
}
function adminTripNewV7(){
  return `${shell('Tambah Program','Program baru akan muncul di katalog Jamaah.','admin-programs')}<div class="card admin-narrow"><form onsubmit="adminCreateTripV7(event)"><div class="field"><label>Jenis program</label><select name="type"><option>Umroh</option><option>Haji</option></select></div><div class="field"><label>Nama program</label><input name="name" required maxlength="80" placeholder="Contoh: Umroh Syawal 1448 H"></div><div class="field"><label>Tanggal keberangkatan</label><input name="date" required maxlength="40" placeholder="Contoh: 15 Mei 2027"></div><div class="field"><label>Durasi</label><input name="days" required maxlength="30" placeholder="Contoh: 12 hari"></div><div class="field"><label>Kuota / ketersediaan</label><input name="slots" required maxlength="50" placeholder="Contoh: Sisa 20 kursi"></div><div class="field"><label>Harga (Rp; 0 bila belum ditentukan)</label><input name="amount" type="number" min="0" step="1" required></div><div class="field"><label>Foto utama</label><select name="image"><option value="assets/makkah.jpg">Makkah</option><option value="assets/madinah.jpg">Madinah</option><option value="assets/mina.jpg">Mina</option></select></div><div class="field"><label>Deskripsi</label><textarea name="description" required maxlength="800"></textarea></div><div class="field"><label>Fasilitas (satu per baris)</label><textarea name="facilities" required maxlength="700">Tiket penerbangan dan bagasi\nAkomodasi selama program\nTransportasi rombongan\nPendamping Mutowif</textarea></div><button class="primary wide">Terbitkan program contoh</button></form></div>`;
}
function adminCreateTripV7(event){
  event.preventDefault();const f=new FormData(event.target),amount=Number(f.get('amount'));
  const fields=['name','date','days','slots','description'];
  if(!Number.isSafeInteger(amount)||amount<0||fields.some(key=>!String(f.get(key)||'').trim())){toast('Periksa informasi program');return;}
  const facilities=String(f.get('facilities')||'').split('\n').map(x=>x.trim()).filter(Boolean);
  if(!facilities.length){toast('Isi minimal satu fasilitas');return;}
  const id=Math.max(0,...trips.map(t=>t.id))+1,type=f.get('type')==='Haji'?'Haji':'Umroh';
  const item={id,type,name:String(f.get('name')).trim(),date:String(f.get('date')).trim(),days:String(f.get('days')).trim(),slots:String(f.get('slots')).trim(),amount,description:String(f.get('description')).trim(),facilities,image:String(f.get('image'))};
  state.adminCreatedTrips.push(item);
  state.adminTripOverrides[id]={...item};
  adminApplyDataV6();save();go('admin-programs');toast('Program contoh diterbitkan');
}

adminJamaahV6=function(){
  return `${adminHeadingV6('DATA PESERTA','Jamaah & Dokumen','Kelola jamaah contoh dan status berkas yang dilihat Mutowif.','<button class="primary admin-add" onclick="go(\'admin-person-new\')">＋ Tambah jamaah</button>')}<div class="admin-columns"><section><div class="section"><h3>Daftar jamaah</h3><span class="tag">${activePeopleV7().length} aktif</span></div>${people.map((p,i)=>{const archived=state.adminArchivedPeopleIndices.includes(i);return `<div class="admin-person-entry ${archived?'is-archived':''}"><button class="admin-person-row" onclick="state.adminPersonIndex=${i};go('admin-person-detail')"><span class="avatar">${escapeHtml(p.initial)}</span><span><strong>${escapeHtml(p.name)}</strong><small>${archived?'Diarsipkan':missing(i)?missing(i)+' dokumen belum lengkap':'Dokumen lengkap'}</small></span><b>›</b></button></div>`;}).join('')}</section><section><div class="section"><h3>Jamaah aplikasi</h3></div><div class="card"><span class="tag">AKUN JAMAAH</span><h4>${escapeHtml(state.profile.name)}</h4><p>${escapeHtml(state.profile.email)}</p><p>${state.joined.length?state.joined.map(id=>trips.find(t=>t.id===id)?.name).filter(Boolean).map(escapeHtml).join(', '):'Belum mengikuti program'}</p><button class="outline" onclick="go('admin-payments')">Lihat pembayaran →</button></div><div class="notice">Data rombongan contoh dan akun Jamaah aplikasi ditampilkan terpisah pada mockup ini.</div></section></div>`;
};
const previousPersonDetailV7=adminPersonDetailV6;
adminPersonDetailV6=function(){
  const i=state.adminPersonIndex,p=people[i]||people[0],archived=state.adminArchivedPeopleIndices.includes(i);
  return previousPersonDetailV7()+`<div class="card admin-person-edit"><h4>Ubah data jamaah</h4><form onsubmit="adminSavePersonV7(event)"><div class="field"><label>Nama lengkap</label><input name="name" required maxlength="80" value="${escapeHtml(p.name)}"></div><button class="primary wide">Simpan perubahan</button></form><button class="admin-danger-action" onclick="adminTogglePersonV7(${i})">${archived?'Pulihkan jamaah':'Hapus jamaah dari rombongan'}</button></div>`;
};
function adminPersonNewV7(){
  return `${shell('Tambah Jamaah','Data contoh akan muncul pada daftar rombongan Mutowif.','admin-jamaah')}<div class="card admin-narrow"><form onsubmit="adminCreatePersonV7(event)"><div class="field"><label>Nama lengkap</label><input name="name" required maxlength="80" placeholder="Nama jamaah"></div><div class="notice">Status dokumen awal belum lengkap. Admin atau Mutowif dapat menandainya setelah verifikasi.</div><button class="primary wide">Simpan jamaah contoh</button></form></div>`;
}
function adminCreatePersonV7(event){
  event.preventDefault();const f=new FormData(event.target),name=String(f.get('name')||'').trim();
  if(!name){toast('Isi nama jamaah');return;}
  state.adminCreatedPeople.push({name,initial:adminInitialsV7(name)});
  adminApplyDataV6();save();go('admin-jamaah');toast('Jamaah contoh ditambahkan');
}
function adminSavePersonV7(event){
  event.preventDefault();const f=new FormData(event.target),name=String(f.get('name')||'').trim(),i=state.adminPersonIndex;
  if(!name||!people[i]){toast('Periksa nama jamaah');return;}
  state.adminPeopleOverrides[i]={name,initial:adminInitialsV7(name)};
  adminApplyDataV6();save();render();toast('Data jamaah diperbarui');
}
function adminTogglePersonV7(i){
  if(!people[i])return;
  const archived=state.adminArchivedPeopleIndices.includes(i);
  state.adminArchivedPeopleIndices=archived?state.adminArchivedPeopleIndices.filter(x=>x!==i):[...state.adminArchivedPeopleIndices,i];
  save();go('admin-jamaah');toast(archived?'Jamaah dipulihkan':'Jamaah dihapus dari rombongan');
}

function adminStaffV7(){
  return `${adminHeadingV6('TIM PENDAMPING','Data Mutowif','Tambah, edit, dan arsipkan pendamping yang bisa ditugaskan ke keberangkatan.','<button class="primary admin-add" onclick="go(\'admin-staff-new\')">＋ Tambah Mutowif</button>')}<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mutowif</th><th>Peran</th><th>Penugasan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${state.adminStaff.map((member,i)=>{const assignments=trips.filter(t=>mutowifByTrip[t.id]?.name===member.name&&!state.adminArchivedTripIds.includes(t.id));return `<tr class="${member.archived?'is-archived':''}"><td><strong>${escapeHtml(member.name)}</strong></td><td>${escapeHtml(member.role)}</td><td>${assignments.length} program</td><td><span class="tag ${member.archived?'warn':''}">${member.archived?'Diarsipkan':'Aktif'}</span></td><td><button onclick="state.adminStaffIndex=${i};go('admin-staff-edit')">Edit</button> <button class="danger" onclick="adminToggleStaffV7(${i})">${member.archived?'Pulihkan':'Arsipkan'}</button></td></tr>`;}).join('')}</tbody></table></div><div class="notice" style="margin-top:15px">Mutowif yang masih ditugaskan ke program aktif perlu dipindahkan terlebih dahulu sebelum diarsipkan.</div>`;
}
function adminStaffFormV7(isNew){
  const member=isNew?{name:'',role:'Mutowif utama'}:state.adminStaff[state.adminStaffIndex];
  if(!member)return `${shell('Data Mutowif','Data tidak tersedia.','admin-staff')}`;
  return `${shell(isNew?'Tambah Mutowif':'Edit Mutowif','Data pendamping untuk penugasan travel.','admin-staff')}<div class="card admin-narrow"><form onsubmit="${isNew?'adminCreateStaffV7':'adminSaveStaffV7'}(event)"><div class="field"><label>Nama lengkap</label><input name="name" required maxlength="80" value="${escapeHtml(member.name)}" placeholder="Contoh: Ustadz Ahmad Fadli"></div><div class="field"><label>Peran utama</label><select name="role"><option ${member.role==='Mutowif utama'?'selected':''}>Mutowif utama</option><option ${member.role==='Mutowif pendamping'?'selected':''}>Mutowif pendamping</option><option ${member.role==='Pembimbing rombongan'?'selected':''}>Pembimbing rombongan</option></select></div><button class="primary wide">${isNew?'Simpan Mutowif':'Simpan perubahan'}</button></form></div>`;
}
function adminCreateStaffV7(event){
  event.preventDefault();const f=new FormData(event.target),name=String(f.get('name')||'').trim();
  if(!name||state.adminStaff.some(x=>x.name.toLocaleLowerCase('id-ID')===name.toLocaleLowerCase('id-ID'))){toast('Nama Mutowif kosong atau sudah ada');return;}
  state.adminStaff.push({name,role:String(f.get('role')),archived:false});save();go('admin-staff');toast('Mutowif ditambahkan');
}
function adminSaveStaffV7(event){
  event.preventDefault();const f=new FormData(event.target),name=String(f.get('name')||'').trim(),i=state.adminStaffIndex,member=state.adminStaff[i];
  if(!member||!name||state.adminStaff.some((x,j)=>j!==i&&x.name.toLocaleLowerCase('id-ID')===name.toLocaleLowerCase('id-ID'))){toast('Periksa nama Mutowif');return;}
  const oldName=member.name;
  member.name=name;member.role=String(f.get('role'));
  Object.values(state.adminAssignments).forEach(assignment=>{if(assignment.name===oldName){assignment.name=name;assignment.role=member.role;}});
  trips.forEach(t=>{if(mutowifByTrip[t.id]?.name===oldName)state.adminAssignments[t.id]={name,role:member.role};});
  if(state.mutowifProfile.name===oldName)state.mutowifProfile.name=name;
  adminApplyDataV6();save();go('admin-staff');toast('Mutowif diperbarui');
}
function adminToggleStaffV7(i){
  const member=state.adminStaff[i];if(!member)return;
  if(!member.archived&&trips.some(t=>mutowifByTrip[t.id]?.name===member.name&&!state.adminArchivedTripIds.includes(t.id))){toast('Pindahkan penugasan aktif dahulu');return;}
  member.archived=!member.archived;save();render();toast(member.archived?'Mutowif diarsipkan':'Mutowif dipulihkan');
}
const previousDepartureDetailV7=adminDepartureDetailV6;
adminDepartureDetailV6=function(){
  const current=mutowifByTrip[state.selectedTrip]?.name;
  const options=state.adminStaff.filter(x=>!x.archived||x.name===current).map(x=>`<option ${x.name===current?'selected':''}>${escapeHtml(x.name)}</option>`).join('');
  return previousDepartureDetailV7().replace(/<select name="name">.*?<\/select>/,`<select name="name">${options}</select>`);
};

const previousContentV7=adminContentV6;
adminContentV6=function(){
  let html=previousContentV7();
  const discountSection=`<div class="section"><h3>Diskon aktif</h3><button onclick="go('admin-promo-new')">＋ Tambah promo</button></div>${discounts.map((d,i)=>{const archived=state.adminArchivedDiscountCodes.includes(d.code);return `<div class="admin-discount ${archived?'is-archived':''}"><div><strong>${escapeHtml(d.title)}</strong><small>${escapeHtml(d.code)} · ${escapeHtml(d.value)} · ${archived?'Diarsipkan':'Aktif'}</small></div><div class="admin-inline-actions"><button onclick="state.adminPromoIndex=${i};go('admin-promo-edit')">Edit</button><button class="danger" onclick="adminTogglePromoV7(${i})">${archived?'Pulihkan':'Hapus'}</button></div></div>`;}).join('')}`;
  html=html.replace(/<div class="section"><h3>Diskon aktif<\/h3><\/div>[\s\S]*?(?=<div class="section"><h3>Program flash sale<\/h3>)/,discountSection);
  const oldRows=state.adminArticles.slice().reverse().map(a=>`<div class="admin-discount"><div><strong>${escapeHtml(a.title)}</strong><small>${escapeHtml(a.kind)} · ${escapeHtml(a.date)}</small></div></div>`).join('');
  const articleRows=`<div class="section"><h3>Konten terbit</h3></div>${state.adminArticles.length?state.adminArticles.map((a,i)=>({a,i})).reverse().map(({a,i})=>{const archived=state.adminArchivedArticleIndices.includes(i);return `<div class="admin-discount ${archived?'is-archived':''}"><div><strong>${escapeHtml(a.title)}</strong><small>${escapeHtml(a.kind)} · ${escapeHtml(a.date)} · ${archived?'Diarsipkan':'Tampil di Jamaah'}</small></div><div class="admin-inline-actions"><button onclick="state.adminArticleIndex=${i};go('admin-article-edit')">Edit</button><button class="danger" onclick="adminToggleArticleV7(${i})">${archived?'Pulihkan':'Hapus'}</button></div></div>`;}).join(''):'<div class="notice">Belum ada konten baru dari admin.</div>'}`;
  if(oldRows)html=html.replace(oldRows,articleRows);
  else html=html.replace('</section></div>',`${articleRows}</section></div>`);
  return html;
};
function adminPromoNewV7(){
  return `${shell('Tambah Promo','Diskon baru akan tampil pada aplikasi Jamaah.','admin-content')}<div class="card admin-narrow"><form onsubmit="adminCreatePromoV7(event)"><div class="field"><label>Program</label><select name="tripId">${activeTripsV7().map(t=>`<option value="${t.id}">${escapeHtml(t.name)}</option>`).join('')}</select></div><div class="field"><label>Judul promo</label><input name="title" required maxlength="70" placeholder="Contoh: Hemat akhir tahun"></div><div class="field"><label>Kode promo</label><input name="code" required maxlength="24" pattern="[A-Za-z0-9]+" placeholder="HEMAT500"></div><div class="field"><label>Potongan (Rp)</label><input name="amount" type="number" min="1" step="1" required></div><button class="primary wide">Terbitkan promo contoh</button></form></div>`;
}
function adminCreatePromoV7(event){
  event.preventDefault();const f=new FormData(event.target),code=String(f.get('code')||'').trim().toUpperCase(),amount=Number(f.get('amount')),tripId=Number(f.get('tripId'));
  if(!code||!Number.isSafeInteger(amount)||amount<=0||!activeTripsV7().some(t=>t.id===tripId)||discounts.some(d=>d.code===code)){toast('Periksa kode, program, dan potongan');return;}
  state.adminCreatedDiscounts.push({title:String(f.get('title')).trim(),code,amount,tripId});
  adminApplyDataV6();save();go('admin-content');toast('Promo contoh diterbitkan');
}
function adminTogglePromoV7(i){
  const d=discounts[i];if(!d)return;
  const archived=state.adminArchivedDiscountCodes.includes(d.code);
  state.adminArchivedDiscountCodes=archived?state.adminArchivedDiscountCodes.filter(x=>x!==d.code):[...state.adminArchivedDiscountCodes,d.code];
  if(!archived&&state.promo===d.code)state.promo=null;
  save();render();toast(archived?'Promo dipulihkan':'Promo dihapus dari aplikasi Jamaah');
}
adminSavePromoV6=function(event){
  event.preventDefault();const f=new FormData(event.target),i=state.adminPromoIndex,d=discounts[i],amount=Number(f.get('amount')),code=String(f.get('code')||'').trim().toUpperCase(),title=String(f.get('title')||'').trim();
  if(!d||!title||!code||!Number.isSafeInteger(amount)||amount<=0||discounts.some((x,j)=>j!==i&&x.code===code)){toast('Periksa data promo');return;}
  const archived=state.adminArchivedDiscountCodes.includes(d.code);
  if(archived)state.adminArchivedDiscountCodes=state.adminArchivedDiscountCodes.filter(x=>x!==d.code).concat(code);
  if(state.promo===d.code)state.promo=code;
  state.adminDiscountOverrides[i]={title,code,amount};
  adminApplyDataV6();save();go('admin-content');toast('Promo contoh diperbarui');
};
function adminArticleEditV7(){
  const article=state.adminArticles[state.adminArticleIndex];
  if(!article)return `${shell('Edit Konten','Konten tidak tersedia.','admin-content')}`;
  return `${shell('Edit Konten','Perubahan berita tampil pada aplikasi Jamaah.','admin-content')}<div class="card admin-narrow"><form onsubmit="adminSaveArticleV7(event)"><div class="field"><label>Jenis konten</label><select name="kind">${['Berita','Promo','Informasi'].map(x=>`<option ${article.kind===x?'selected':''}>${x}</option>`).join('')}</select></div><div class="field"><label>Judul</label><input name="title" required maxlength="100" value="${escapeHtml(article.title)}"></div><div class="field"><label>Isi singkat</label><textarea name="body" required maxlength="600">${escapeHtml(article.body)}</textarea></div><button class="primary wide">Simpan perubahan</button></form></div>`;
}
function adminSaveArticleV7(event){
  event.preventDefault();const f=new FormData(event.target),article=state.adminArticles[state.adminArticleIndex],title=String(f.get('title')||'').trim(),body=String(f.get('body')||'').trim();
  if(!article||!title||!body){toast('Lengkapi konten');return;}
  article.kind=['Berita','Promo','Informasi'].includes(f.get('kind'))?String(f.get('kind')):'Informasi';
  article.title=title;article.body=body;article.icon=article.kind==='Promo'?'✦':'▤';
  adminApplyDataV6();save();go('admin-content');toast('Konten diperbarui');
}
function adminToggleArticleV7(i){
  if(!state.adminArticles[i])return;
  const archived=state.adminArchivedArticleIndices.includes(i);
  state.adminArchivedArticleIndices=archived?state.adminArchivedArticleIndices.filter(x=>x!==i):[...state.adminArchivedArticleIndices,i];
  adminApplyDataV6();save();render();toast(archived?'Konten dipulihkan':'Konten dihapus dari aplikasi Jamaah');
}

const previousAdminScreenV7=adminScreenV6;
adminScreenV6=function(){
  if(!state.adminLoggedIn)return adminLoginV6();
  if(state.page==='admin-trip-new')return adminTripNewV7();
  if(state.page==='admin-person-new')return adminPersonNewV7();
  if(state.page==='admin-staff')return adminStaffV7();
  if(state.page==='admin-staff-new')return adminStaffFormV7(true);
  if(state.page==='admin-staff-edit')return adminStaffFormV7(false);
  if(state.page==='admin-promo-new')return adminPromoNewV7();
  if(state.page==='admin-article-edit')return adminArticleEditV7();
  return previousAdminScreenV7();
};

const previousMutowifV7=enhancedMutowif;
enhancedMutowif=function(){
  if(state.mutowifLoggedIn&&state.page==='group'){
    const t=trips.find(x=>x.id===state.selectedTrip)||trips[0];
    return `${shell('Rombongan Jamaah',t.name+' · '+t.date,'schedule')}<div class="balance"><small>Jadwal keberangkatan</small><strong>${escapeHtml(t.date)}</strong><small>${activePeopleV7().length} jamaah contoh · Mutowif ${escapeHtml(mutowifByTrip[t.id].name)}</small></div><div class="section"><h3>Daftar jamaah</h3><span class="tag warn">Periksa kelengkapan</span></div>${activePeopleV7().map(({p,i})=>`<div class="list-item" onclick="state.selectedPerson=${i};go('person')" style="cursor:pointer"><div class="avatar">${escapeHtml(p.initial)}</div><div><strong>${escapeHtml(p.name)}</strong><small>${missing(i)?missing(i)+' data belum lengkap':'Data lengkap'}</small></div><span style="margin-left:auto;color:#8fa196">›</span></div>`).join('')}<div class="section"><h3>Koordinasi rombongan</h3></div><div class="actions"><button onclick="go('itinerary')">Lihat rundown</button><button onclick="go('brief')">Info jamaah</button></div>${liveCardMutowif()}`;
  }
  return previousMutowifV7();
};

const previousRenderV7=render;
render=function(){
  previousRenderV7();
  if(state.mode!=='admin')return;
  const nav=document.getElementById('nav');
  const sections=[
    ['admin-dashboard','⌂','Ringkasan'],
    ['admin-programs','◈','Program'],
    ['admin-departures','✈','Keberangkatan'],
    ['admin-jamaah','♧','Jamaah'],
    ['admin-staff','☪','Mutowif'],
    ['admin-payments','▣','Pembayaran'],
    ['admin-content','✦','Konten & Promo']
  ];
  const sectionOf={
    'admin-trip-new':'admin-programs','admin-trip-edit':'admin-programs',
    'admin-departure-detail':'admin-departures','admin-person-new':'admin-jamaah','admin-person-detail':'admin-jamaah',
    'admin-staff-new':'admin-staff','admin-staff-edit':'admin-staff',
    'admin-payment-detail':'admin-payments','admin-promo-new':'admin-content','admin-promo-edit':'admin-content','admin-article-edit':'admin-content'
  };
  const active=sectionOf[state.page]||state.page;
  nav.innerHTML=sections.map(([page,icon,label])=>`<button class="${active===page?'active':''}" onclick="go('${page}')"><b>${icon}</b><span>${label}</span></button>`).join('');
};

if(document.body.dataset.app==='admin'){
  state.mode='admin';
  state.page=state.adminLoggedIn?'admin-dashboard':'admin-login';
} else if(state.mode==='admin') {
  state.mode='jamaah';
  state.page='login';
}
render();
