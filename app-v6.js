// Panel Admin Travel berbagi data mockup dengan Jamaah dan Mutowif pada origin yang sama.
if (state.adminLoggedIn === undefined) state.adminLoggedIn = false;
if (!state.adminTripOverrides) state.adminTripOverrides = {};
if (!state.adminDiscountOverrides) state.adminDiscountOverrides = {};
if (!state.adminAssignments) state.adminAssignments = {};
if (!state.adminBanners) state.adminBanners = ['assets/makkah.jpg','assets/madinah.jpg','assets/mina.jpg'];
if (!Array.isArray(state.adminArticles)) state.adminArticles = [];
if (!state.adminNotice) state.adminNotice = '';
if (!state.adminTravelPacking) state.adminTravelPacking = {};
if (!state.adminRundowns) state.adminRundowns = {};
if (!state.adminFlashItems) state.adminFlashItems = [{id:1,theme:'Tema Ramadan'},{id:4,theme:'Tema Kurban'},{id:2,theme:'Plus Turki'}];
if (state.adminPersonIndex === undefined) state.adminPersonIndex = 0;
if (state.adminPromoIndex === undefined) state.adminPromoIndex = 0;
if (state.mode === 'admin' && !state.adminLoggedIn) state.page = 'admin-login';

const adminBaseNewsV6 = news.slice();
const previousTripAmountV6 = tripAmount;
tripAmount = function(t) {
  const amount = state.adminTripOverrides[t.id] && state.adminTripOverrides[t.id].amount;
  return amount === undefined ? previousTripAmountV6(t) : Number(amount);
};
function adminApplyDataV6() {
  trips.forEach(t => {
    const patch = state.adminTripOverrides[t.id];
    if (patch) Object.assign(t,{name:patch.name,date:patch.date,days:patch.days,slots:patch.slots,description:patch.description,facilities:patch.facilities || t.facilities,price:patch.amount ? rupiah(patch.amount) : 'Hubungi admin'});
    if (state.adminTravelPacking[t.id]) travelPacking[t.id] = state.adminTravelPacking[t.id];
    const guide = state.adminAssignments[t.id];
    if (guide) mutowifByTrip[t.id] = {name:guide.name,role:guide.role,initial:guide.name.trim().split(/\s+/).map(x => x[0]).slice(-2).join('').toUpperCase()};
  });
  discounts.forEach((d,i) => {
    const patch = state.adminDiscountOverrides[i];
    if (patch) Object.assign(d,patch,{value:rupiah(patch.amount)});
  });
  const currentNotice=state.adminNotice ? [{kind:'Informasi',title:'Pengumuman dari Travel',body:state.adminNotice,date:state.adminNoticeDate || 'Terbaru',icon:'▤'}] : [];
  news.splice(0,news.length,...currentNotice,...state.adminArticles.map((article,i)=>({article,i})).filter(x=>!(state.adminArchivedArticleIndices||[]).includes(x.i)).reverse().map(x=>({...x.article})),...adminBaseNewsV6);
}
adminApplyDataV6();

const previousHomeV6 = homeV2;
homeV2 = function() {
  const banners = state.adminBanners;
  return previousHomeV6()
    .replace('src="assets/makkah.jpg" alt="Promo perjalanan Ramadan di Makkah"',`src="${banners[0]}" alt="Promo perjalanan Ramadan di Makkah"`)
    .replace('src="assets/madinah.jpg" alt="Banner perjalanan Umroh Plus Turki"',`src="${banners[1]}" alt="Banner perjalanan Umroh Plus Turki"`)
    .replace('src="assets/mina.jpg" alt="Banner program tema Kurban"',`src="${banners[2]}" alt="Banner program tema Kurban"`);
};
flashBlock = function() {
  const items=state.adminFlashItems.map(item=>({item,t:trips.find(x=>x.id===Number(item.id))})).filter(x=>x.t);
  return `<div class="flash-head"><div class="row"><strong>⚡ Flash Sale</strong><small>Program bertema</small></div></div><div class="flash-list">${items.map(({item,t})=>`<div class="flash-row" onclick="openTrip(${t.id})"><img src="${t.images[0]}" alt="${escapeHtml(item.theme)}"><div><em>${escapeHtml(item.theme)}</em><strong>${escapeHtml(t.name)}</strong><small>${escapeHtml(t.price)} · ${escapeHtml(t.date)}</small></div><span style="margin-left:auto;color:#bd6b4b">›</span></div>`).join('')}</div>`;
};

const previousSetModeV6 = setMode;
setMode = function(mode) {
  if (mode === 'admin') {
    state.mode = 'admin';
    state.page = state.adminLoggedIn ? 'admin-dashboard' : 'admin-login';
    save(); render(); return;
  }
  previousSetModeV6(mode);
};
const previousGoV6 = go;
go = function(page) {
  if (state.mode === 'admin' && !state.adminLoggedIn && page !== 'admin-login') page = 'admin-login';
  previousGoV6(page);
};

function adminHeadingV6(kicker,title,description,action='') {
  return `<header class="admin-heading"><div><small>${kicker}</small><h2>${title}</h2><p>${description}</p></div>${action}</header>`;
}
function adminLoginV6() {
  return `<div class="admin-login-card"><div class="auth-logo"><div class="symbol">▦</div><h1>safar.</h1><p>Workspace Admin Travel</p></div><h1 class="title">Masuk ke panel travel</h1><p class="subtitle">Atur perjalanan, jamaah, pembayaran, Mutowif, dan informasi yang tampil di aplikasi.</p><form onsubmit="adminLoginSubmitV6(event)"><div class="field"><label>Email admin</label><input type="email" required autocomplete="username" placeholder="admin@travel.example"></div><div class="field"><label>Kata sandi</label><input type="password" minlength="8" required autocomplete="current-password" placeholder="Minimal 8 karakter"></div><button class="primary wide">Masuk ke dashboard</button></form><div class="notice" style="margin-top:17px">Login simulasi. Gunakan email dan kata sandi contoh; tidak ada autentikasi server.</div></div>`;
}
function adminLoginSubmitV6(event) {
  event.preventDefault(); state.adminLoggedIn = true; save(); go('admin-dashboard'); toast('Berhasil masuk sebagai Admin Travel');
}
function adminLogoutV6() {
  state.adminLoggedIn = false; state.page = 'admin-login'; save(); render(); toast('Berhasil keluar');
}
function adminDashboardV6() {
  const registered = state.joined.length;
  const paymentTotal = Object.values(state.payments).flat().reduce((sum,x) => sum + Number(x.amount || 0),0);
  const docsMissing = people.reduce((sum,_,i) => sum + missing(i),0);
  const first = trips[0];
  return `${adminHeadingV6('PANEL OPERASIONAL','Ringkasan Travel','Pantau program, keberangkatan, jamaah, dan pembayaran dari satu tempat.','<button class="admin-ghost" onclick="adminLogoutV6()">Keluar</button>')}<div class="admin-stats"><div><span>Program aktif</span><strong>${trips.length}</strong><small>Umroh & Haji</small></div><div><span>Keberangkatan</span><strong>${trips.filter(t=>t.type==='Umroh').length}</strong><small>Contoh jadwal</small></div><div><span>Jamaah aplikasi</span><strong>${registered}</strong><small>Program yang diikuti</small></div><div><span>Pembayaran tercatat</span><strong>${rupiah(paymentTotal)}</strong><small>Simulasi</small></div></div><div class="admin-columns"><section><div class="section"><h3>Keberangkatan terdekat</h3><button onclick="go('admin-departures')">Lihat semua</button></div><div class="admin-feature"><img src="${first.images[0]}" alt="Program ${escapeHtml(first.name)}"><div><span class="tag">${first.type}</span><h3>${escapeHtml(first.name)}</h3><p>${escapeHtml(first.date)} · ${escapeHtml(first.days)}</p><p>Mutowif: ${escapeHtml(mutowifByTrip[first.id].name)}</p><button onclick="adminOpenTripV6(${first.id},'admin-departure-detail')">Kelola keberangkatan →</button></div></div><div class="section"><h3>Perlu perhatian</h3></div><div class="admin-attention"><span class="admin-alert">${docsMissing}</span><div><strong>Dokumen jamaah belum lengkap</strong><small>Empat jamaah contoh dapat diperiksa dari menu Jamaah.</small></div><button onclick="go('admin-jamaah')">Periksa →</button></div><div class="admin-attention"><span class="admin-alert gold">${registered}</span><div><strong>Pembayaran program</strong><small>Lihat cicilan dan pelunasan Jamaah dari aplikasi.</small></div><button onclick="go('admin-payments')">Buka →</button></div></section><section><div class="section"><h3>Aksi cepat</h3></div><div class="admin-shortcuts"><button onclick="go('admin-programs')"><b>◈</b><strong>Kelola program</strong><small>Harga, jadwal, fasilitas</small></button><button onclick="go('admin-departures')"><b>✈</b><strong>Atur Mutowif</strong><small>Penugasan perjalanan</small></button><button onclick="go('admin-content')"><b>✦</b><strong>Konten & promo</strong><small>Banner, diskon, berita</small></button><button onclick="go('admin-payments')"><b>▣</b><strong>Pembayaran</strong><small>Cicilan & pelunasan</small></button></div><div class="section"><h3>Informasi terakhir</h3></div><div class="card"><span class="tag">PENGUMUMAN</span><h4>${escapeHtml(state.adminNotice || 'Belum ada pengumuman travel')}</h4><p>Pengumuman yang dibuat Admin tampil pada beranda Mutowif dan berita Jamaah.</p><button class="outline" onclick="go('admin-content')">Kelola informasi →</button></div></section></div>`;
}
function adminProgramsV6() {
  return `${adminHeadingV6('KATALOG','Program Umroh & Haji','Edit informasi yang dilihat Jamaah pada katalog dan detail program.')}<div class="admin-program-grid">${trips.map(t => `<article class="admin-program"><img src="${t.images[0]}" alt="Foto ${escapeHtml(t.name)}"><div><span class="tag">${t.type}</span><h3>${escapeHtml(t.name)}</h3><p>${escapeHtml(t.date)} · ${escapeHtml(t.days)}</p><strong>${escapeHtml(t.price)}</strong><button onclick="adminOpenTripV6(${t.id},'admin-trip-edit')">Edit program →</button></div></article>`).join('')}</div>`;
}
function adminOpenTripV6(id,page) { state.selectedTrip=id; save(); go(page); }
function adminTripEditV6() {
  const t = trips.find(x=>x.id===state.selectedTrip) || trips[0];
  return `${shell('Edit Program',t.type+' · perubahan tampil di aplikasi Jamaah','admin-programs')}<div class="admin-form-grid"><div class="card"><form onsubmit="adminSaveTripV6(event)"><div class="field"><label>Nama program</label><input name="name" required maxlength="80" value="${escapeHtml(t.name)}"></div><div class="field"><label>Tanggal keberangkatan</label><input name="date" required maxlength="40" value="${escapeHtml(t.date)}"></div><div class="field"><label>Durasi</label><input name="days" required maxlength="30" value="${escapeHtml(t.days)}"></div><div class="field"><label>Kuota / ketersediaan</label><input name="slots" required maxlength="50" value="${escapeHtml(t.slots)}"></div><div class="field"><label>Harga program (Rp; 0 jika belum ditentukan)</label><input name="amount" type="number" min="0" step="1" required value="${tripAmount(t)}"></div><div class="field"><label>Deskripsi</label><textarea name="description" required maxlength="800">${escapeHtml(t.description)}</textarea></div><div class="field"><label>Fasilitas (satu per baris)</label><textarea name="facilities" required maxlength="700">${escapeHtml(t.facilities.join('\n'))}</textarea></div><button class="primary wide">Simpan program</button></form></div><aside class="card admin-preview"><img src="${t.images[0]}" alt="Foto ${escapeHtml(t.name)}"><h4>Pratinjau Jamaah</h4><p>${escapeHtml(t.name)}</p><strong>${escapeHtml(t.price)}</strong><p>${escapeHtml(t.date)} · ${escapeHtml(t.days)}</p><div class="notice">Perubahan program disimpan sebagai data mockup di browser ini.</div></aside></div>`;
}
function adminSaveTripV6(event) {
  event.preventDefault(); const f=new FormData(event.target);
  const amount=Number(f.get('amount'));
  if (!Number.isSafeInteger(amount) || amount < 0) { toast('Periksa harga program'); return; }
  const id=state.selectedTrip;
  const patch={name:String(f.get('name')).trim(),date:String(f.get('date')).trim(),days:String(f.get('days')).trim(),slots:String(f.get('slots')).trim(),amount,description:String(f.get('description')).trim(),facilities:String(f.get('facilities')).split('\n').map(x=>x.trim()).filter(Boolean)};
  if (!patch.facilities.length) { toast('Isi minimal satu fasilitas'); return; }
  if (Object.values(patch).some(x=>x==='')) { toast('Lengkapi informasi program'); return; }
  state.adminTripOverrides[id]=patch; adminApplyDataV6(); save(); go('admin-programs'); toast('Program contoh diperbarui');
}
function adminDeparturesV6() {
  return `${adminHeadingV6('OPERASIONAL','Keberangkatan & Mutowif','Atur pendamping untuk setiap program dan pantau jadwal perjalanan.')}<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Program</th><th>Berangkat</th><th>Durasi</th><th>Mutowif</th><th></th></tr></thead><tbody>${trips.map(t=>`<tr><td><strong>${escapeHtml(t.name)}</strong><small>${t.type}</small></td><td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.days)}</td><td>${escapeHtml(mutowifByTrip[t.id].name)}</td><td><button onclick="adminOpenTripV6(${t.id},'admin-departure-detail')">Kelola →</button></td></tr>`).join('')}</tbody></table></div>`;
}
function adminDepartureDetailV6() {
  const t=trips.find(x=>x.id===state.selectedTrip) || trips[0], guide=mutowifByTrip[t.id];
  return `${shell('Detail Keberangkatan',t.name,'admin-departures')}<div class="admin-columns"><section><div class="card"><span class="tag">${t.type}</span><h4>${escapeHtml(t.name)}</h4><p>${escapeHtml(t.date)} · ${escapeHtml(t.days)}</p><p>${escapeHtml(t.slots)}</p><div class="admin-pill-row"><span>Rundown tersedia</span><span>Checklist travel tersedia</span><span>WebRTC dari Mutowif</span></div></div><div class="section"><h3>Rombongan contoh</h3></div>${people.map((p,i)=>`<div class="list-item"><div class="avatar">${p.initial}</div><div><strong>${escapeHtml(p.name)}</strong><small>${missing(i) ? missing(i)+' dokumen belum lengkap' : 'Dokumen lengkap'}</small></div></div>`).join('')}<div class="card"><h4>Persiapan perjalanan</h4><p>Checklist khusus travel dan rundown muncul di detail perjalanan Jamaah.</p><form onsubmit="adminSaveTravelPrepV6(event)"><div class="field"><label>Checklist travel (satu per baris)</label><textarea name="packing" required maxlength="700">${escapeHtml((travelPacking[t.id]||[]).join('\n'))}</textarea></div><div class="field"><label>Rundown utama (satu agenda per baris)</label><textarea name="rundown" required maxlength="700">${escapeHtml((state.adminRundowns[t.id]||['08.00 · Kumpul di bandara','10.00 · Check-in rombongan','14.00 · Perjalanan menuju tujuan']).join('\n'))}</textarea></div><button class="primary wide">Simpan persiapan</button></form></div></section><section><div class="card"><h4>Penugasan Mutowif</h4><p>Mutowif ini akan tampil pada detail perjalanan Jamaah dan jadwal Mutowif.</p><form onsubmit="adminSaveAssignmentV6(event)"><div class="field"><label>Nama Mutowif</label><select name="name"><option ${guide.name==='Ustadz Ahmad Fadli'?'selected':''}>Ustadz Ahmad Fadli</option><option ${guide.name==='Ustadz Rafi Maulana'?'selected':''}>Ustadz Rafi Maulana</option><option ${guide.name==='Ustadz Hasan Basri'?'selected':''}>Ustadz Hasan Basri</option></select></div><div class="field"><label>Peran</label><select name="role"><option ${guide.role==='Mutowif utama'?'selected':''}>Mutowif utama</option><option ${guide.role==='Mutowif pendamping'?'selected':''}>Mutowif pendamping</option><option ${guide.role==='Pembimbing rombongan'?'selected':''}>Pembimbing rombongan</option></select></div><button class="primary wide">Simpan penugasan</button></form></div><div class="card"><h4>Ringkasan checklist</h4>${(travelPacking[t.id]||[]).map(x=>`<p>✓ ${escapeHtml(x)}</p>`).join('')}<button class="outline" onclick="go('admin-jamaah')">Periksa jamaah →</button></div></section></div>`;
}
function adminSaveTravelPrepV6(event) {
  event.preventDefault();const f=new FormData(event.target);
  const packing=String(f.get('packing')).split('\n').map(x=>x.trim()).filter(Boolean);
  const rundown=String(f.get('rundown')).split('\n').map(x=>x.trim()).filter(Boolean);
  if(!packing.length||!rundown.length){toast('Isi checklist dan rundown');return;}
  state.adminTravelPacking[state.selectedTrip]=packing;
  state.adminRundowns[state.selectedTrip]=rundown;
  adminApplyDataV6();save();render();toast('Persiapan perjalanan diperbarui');
}
function adminSaveAssignmentV6(event) {
  event.preventDefault(); const f=new FormData(event.target);
  state.adminAssignments[state.selectedTrip]={name:String(f.get('name')),role:String(f.get('role'))};
  adminApplyDataV6(); save(); render(); toast('Penugasan Mutowif diperbarui');
}
function adminJamaahV6() {
  return `${adminHeadingV6('DATA PESERTA','Jamaah & Dokumen','Periksa status berkas yang juga terlihat pada aplikasi Mutowif.')}<div class="admin-columns"><section><div class="section"><h3>Jamaah contoh</h3><span class="tag">${people.length} data</span></div>${people.map((p,i)=>`<button class="admin-person-row" onclick="state.adminPersonIndex=${i};go('admin-person-detail')"><span class="avatar">${p.initial}</span><span><strong>${escapeHtml(p.name)}</strong><small>${missing(i) ? missing(i)+' dokumen belum lengkap' : 'Semua dokumen lengkap'}</small></span><b>›</b></button>`).join('')}</section><section><div class="section"><h3>Jamaah aplikasi</h3></div><div class="card"><span class="tag">AKUN JAMAAH</span><h4>${escapeHtml(state.profile.name)}</h4><p>${escapeHtml(state.profile.email)}</p><p>${state.joined.length ? state.joined.map(id=>trips.find(t=>t.id===id)?.name).filter(Boolean).map(escapeHtml).join(', ') : 'Belum mengikuti program'}</p><button class="outline" onclick="go('admin-payments')">Lihat pembayaran →</button></div><div class="notice">Empat jamaah di sebelah kiri adalah contoh rombongan. Akun Jamaah aplikasi tampil terpisah agar data mockup mudah dipahami.</div></section></div>`;
}
function adminPersonDetailV6() {
  const i=state.adminPersonIndex,p=people[i]||people[0];
  return `${shell('Dokumen Jamaah',p.name,'admin-jamaah')}<div class="card"><div class="row"><div class="avatar">${p.initial}</div><span class="tag ${missing(i)?'warn':''}">${missing(i)?missing(i)+' perlu dilengkapi':'Lengkap'}</span></div><h4>${escapeHtml(p.name)}</h4><p>Tandai dokumen yang telah diverifikasi. Status yang sama muncul di aplikasi Mutowif.</p></div><div class="admin-doc-grid">${p.docs.map((doc,j)=>`<label class="admin-doc"><input type="checkbox" ${checked(i,j)?'checked':''} onchange="adminToggleDocumentV6(${i},${j},this.checked)"><span><strong>${escapeHtml(doc)}</strong><small>${checked(i,j)?'Terverifikasi':'Belum lengkap'}</small></span></label>`).join('')}</div>`;
}
function adminToggleDocumentV6(i,j,value) { state.checks[`${i}-${j}`]=value; save(); renderKeepScroll(); }
function adminPaymentsV6() {
  const paidTotal=Object.values(state.payments).flat().reduce((sum,x)=>sum+Number(x.amount||0),0);
  return `${adminHeadingV6('KEUANGAN PROGRAM','Pembayaran Jamaah','Pantau cicilan dan pelunasan dari aplikasi Jamaah. Semua nilai adalah simulasi.')}<div class="admin-stats two"><div><span>Total tercatat</span><strong>${rupiah(paidTotal)}</strong><small>Dari pembayaran mockup</small></div><div><span>Program diikuti</span><strong>${state.joined.length}</strong><small>Jamaah aplikasi</small></div></div>${state.joined.length ? state.joined.map(id=>{const t=trips.find(x=>x.id===id);if(!t)return '';const total=Math.max(0,tripAmount(t)-promoAmount(id)),received=paid(id),remaining=Math.max(0,total-received),undetermined=!tripAmount(t);return `<div class="admin-payment-card"><div><span class="tag">${undetermined?'MENUNGGU HARGA':remaining?'CICILAN':'LUNAS'}</span><h3>${escapeHtml(t.name)}</h3><p>${escapeHtml(state.profile.name)} · ${escapeHtml(t.date)}</p></div><div class="admin-pay-numbers"><span>Tagihan <strong>${undetermined?'Belum ditentukan':rupiah(total)}</strong></span><span>Diterima <strong>${rupiah(received)}</strong></span><span>Sisa <strong>${undetermined?'—':rupiah(remaining)}</strong></span></div><div class="progress"><span style="width:${total?Math.min(100,received/total*100):0}%"></span></div><div class="admin-payment-actions"><button onclick="adminOpenTripV6(${id},'admin-payment-detail')">Rincian & catat pembayaran →</button></div></div>`}).join('') : '<div class="empty">Belum ada Jamaah yang mengikuti program. Coba daftar melalui aplikasi Jamaah untuk melihat data pembayaran di sini.</div>'}`;
}
function adminPaymentDetailV6() {
  const t=trips.find(x=>x.id===state.selectedTrip) || trips[0], total=Math.max(0,tripAmount(t)-promoAmount(t.id)),remaining=Math.max(0,total-paid(t.id)),list=state.payments[t.id]||[],undetermined=!tripAmount(t);
  return `${shell('Rincian Pembayaran',t.name,'admin-payments')}<div class="admin-columns"><section><div class="card"><h4>${escapeHtml(state.profile.name)}</h4><p>${escapeHtml(t.name)} · ${escapeHtml(t.date)}</p><div class="row"><span>Tagihan</span><strong>${undetermined?'Belum ditentukan':rupiah(total)}</strong></div><div class="row"><span>Sudah dibayar</span><strong class="green">${rupiah(paid(t.id))}</strong></div><div class="row"><span>Sisa</span><strong>${undetermined?'—':rupiah(remaining)}</strong></div></div><div class="section"><h3>Riwayat</h3></div>${list.length?list.slice().reverse().map(x=>`<div class="list-item"><div class="icon">✓</div><div><strong>${rupiah(x.amount)}</strong><small>${escapeHtml(x.date)} · ${escapeHtml(x.method)}</small></div></div>`).join(''):'<div class="empty">Belum ada pembayaran tercatat.</div>'}</section><section><div class="card"><h4>Catat pembayaran manual</h4><p>Untuk simulasi pembayaran yang diterima travel. Data langsung muncul pada rincian Jamaah.</p>${undetermined?'<div class="notice">Tentukan harga program dahulu sebelum mencatat pembayaran.</div>':remaining ? `<form onsubmit="adminRecordPaymentV6(event)"><div class="field"><label>Nominal (Rp)</label><input type="number" name="amount" min="1" max="${remaining}" step="1" required></div><div class="field"><label>Metode</label><select name="method"><option>Transfer bank · dicatat admin</option><option>Tunai · dicatat admin</option><option>Virtual Account · dicatat admin</option></select></div><button class="primary wide">Simpan pembayaran contoh</button></form>` : '<div class="notice">Pembayaran contoh sudah lunas.</div>'}</div></section></div>`;
}
function adminRecordPaymentV6(event) {
  event.preventDefault();const f=new FormData(event.target),t=trips.find(x=>x.id===state.selectedTrip),amount=Number(f.get('amount'));
  const remaining=Math.max(0,tripAmount(t)-promoAmount(t.id)-paid(t.id));
  if (!Number.isSafeInteger(amount)||amount<=0||amount>remaining){toast('Nominal melebihi sisa tagihan');return;}
  if (!state.payments[t.id]) state.payments[t.id]=[];
  state.payments[t.id].push({amount,method:String(f.get('method')),date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})});
  save();render();toast('Pembayaran contoh tercatat');
}
function adminContentV6() {
  const imageOptions=[['assets/makkah.jpg','Makkah'],['assets/madinah.jpg','Madinah'],['assets/mina.jpg','Mina']];
  return `${adminHeadingV6('KONTEN APLIKASI','Banner, Promo & Informasi','Kelola materi yang tampil pada beranda dan berita aplikasi Jamaah.')}<div class="admin-columns"><section><div class="section"><h3>Banner bergambar</h3></div><form class="card" onsubmit="adminSaveBannersV6(event)"><div class="admin-banner-preview">${state.adminBanners.map(src=>`<img src="${src}" alt="Pratinjau banner">`).join('')}</div>${state.adminBanners.map((src,i)=>`<div class="field"><label>Banner ${i+1}</label><select name="banner${i}">${imageOptions.map(([path,label])=>`<option value="${path}" ${src===path?'selected':''}>${label}</option>`).join('')}</select></div>`).join('')}<button class="primary wide">Simpan banner</button></form><div class="section"><h3>Diskon aktif</h3></div>${discounts.map((d,i)=>`<div class="admin-discount"><div><strong>${escapeHtml(d.title)}</strong><small>${escapeHtml(d.code)} · ${escapeHtml(d.value)}</small></div><button onclick="state.adminPromoIndex=${i};go('admin-promo-edit')">Edit →</button></div>`).join('')}<div class="section"><h3>Program flash sale</h3></div><form class="card" onsubmit="adminSaveFlashV6(event)">${state.adminFlashItems.map((item,i)=>`<div class="field"><label>Tema ${i+1}</label><input name="theme${i}" required maxlength="40" value="${escapeHtml(item.theme)}"></div><div class="field"><label>Program ${i+1}</label><select name="trip${i}">${trips.map(t=>`<option value="${t.id}" ${t.id===Number(item.id)?'selected':''}>${escapeHtml(t.name)}</option>`).join('')}</select></div>`).join('')}<button class="primary wide">Simpan flash sale</button></form></section><section><div class="section"><h3>Pengumuman travel</h3></div><form class="card" onsubmit="adminSaveNoticeV6(event)"><div class="field"><label>Informasi operasional</label><textarea name="notice" maxlength="350" required placeholder="Contoh: Briefing jamaah pada 17 Februari pukul 19.00">${escapeHtml(state.adminNotice)}</textarea></div><button class="primary wide">Simpan pengumuman</button></form><div class="section"><h3>Berita & informasi Jamaah</h3></div><form class="card" onsubmit="adminAddArticleV6(event)"><div class="field"><label>Jenis konten</label><select name="kind"><option>Berita</option><option>Promo</option><option>Informasi</option></select></div><div class="field"><label>Judul</label><input name="title" required maxlength="100" placeholder="Judul informasi"></div><div class="field"><label>Isi singkat</label><textarea name="body" required maxlength="600" placeholder="Isi berita atau informasi"></textarea></div><button class="primary wide">Terbitkan konten contoh</button></form>${state.adminArticles.slice().reverse().map(a=>`<div class="admin-discount"><div><strong>${escapeHtml(a.title)}</strong><small>${escapeHtml(a.kind)} · ${escapeHtml(a.date)}</small></div></div>`).join('')}</section></div>`;
}
function adminSaveFlashV6(event) {
  event.preventDefault();const f=new FormData(event.target);
  const items=[0,1,2].map(i=>({id:Number(f.get('trip'+i)),theme:String(f.get('theme'+i)).trim()}));
  if(items.some(x=>!trips.some(t=>t.id===x.id)||!x.theme)){toast('Periksa tema flash sale');return;}
  state.adminFlashItems=items;save();render();toast('Flash sale Jamaah diperbarui');
}
function adminSaveBannersV6(event) {
  event.preventDefault();const f=new FormData(event.target),allowed=['assets/makkah.jpg','assets/madinah.jpg','assets/mina.jpg'];
  const values=[0,1,2].map(i=>String(f.get('banner'+i)));
  if(values.some(x=>!allowed.includes(x))){toast('Pilihan banner tidak tersedia');return;}
  state.adminBanners=values;save();render();toast('Banner Jamaah diperbarui');
}
function adminPromoEditV6() {
  const i=state.adminPromoIndex,d=discounts[i]||discounts[0];
  return `${shell('Edit Diskon',trips.find(t=>t.id===d.tripId)?.name||'Program pilihan','admin-content')}<div class="card admin-narrow"><form onsubmit="adminSavePromoV6(event)"><div class="field"><label>Judul promo</label><input name="title" required maxlength="70" value="${escapeHtml(d.title)}"></div><div class="field"><label>Kode promo</label><input name="code" required maxlength="24" pattern="[A-Za-z0-9]+" value="${escapeHtml(d.code)}"></div><div class="field"><label>Potongan (Rp)</label><input name="amount" type="number" min="1" step="1" required value="${d.amount}"></div><button class="primary wide">Simpan diskon</button></form><div class="notice" style="margin-top:16px">Diskon contoh terlihat pada halaman promo Jamaah dan mengurangi rincian pembayaran jika kode diterapkan.</div></div>`;
}
function adminSavePromoV6(event) {
  event.preventDefault();const f=new FormData(event.target),amount=Number(f.get('amount'));
  if(!Number.isSafeInteger(amount)||amount<=0){toast('Periksa nominal diskon');return;}
  const code=String(f.get('code')).trim().toUpperCase();
  if(discounts.some((d,i)=>i!==state.adminPromoIndex&&d.code===code)){toast('Kode promo sudah digunakan');return;}
  state.adminDiscountOverrides[state.adminPromoIndex]={title:String(f.get('title')).trim(),code,amount};
  adminApplyDataV6();save();go('admin-content');toast('Diskon contoh diperbarui');
}
function adminSaveNoticeV6(event) {
  event.preventDefault();const f=new FormData(event.target);
  state.adminNotice=String(f.get('notice')).trim();if(!state.adminNotice){toast('Isi pengumuman dahulu');return;}
  state.adminNoticeDate=new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
  adminApplyDataV6();save();render();toast('Pengumuman travel diperbarui');
}
function adminAddArticleV6(event) {
  event.preventDefault();const f=new FormData(event.target);
  const title=String(f.get('title')).trim(),body=String(f.get('body')).trim();
  if(!title||!body){toast('Lengkapi judul dan isi');return;}
  const kind=['Berita','Promo','Informasi'].includes(f.get('kind'))?String(f.get('kind')):'Informasi';
  state.adminArticles.push({kind,title,body,date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}),icon:kind==='Promo'?'✦':'▤'});
  adminApplyDataV6();save();render();toast('Konten contoh diterbitkan');
}
function adminScreenV6() {
  const p=state.page;
  if(!state.adminLoggedIn || p==='admin-login') return adminLoginV6();
  if(p==='admin-dashboard') return adminDashboardV6();
  if(p==='admin-programs') return adminProgramsV6();
  if(p==='admin-trip-edit') return adminTripEditV6();
  if(p==='admin-departures') return adminDeparturesV6();
  if(p==='admin-departure-detail') return adminDepartureDetailV6();
  if(p==='admin-jamaah') return adminJamaahV6();
  if(p==='admin-person-detail') return adminPersonDetailV6();
  if(p==='admin-payments') return adminPaymentsV6();
  if(p==='admin-payment-detail') return adminPaymentDetailV6();
  if(p==='admin-content') return adminContentV6();
  if(p==='admin-promo-edit') return adminPromoEditV6();
  return adminDashboardV6();
}

const previousMutowifV6=enhancedMutowif;
const previousJourneyRundownV6=journeyRundownV3;
journeyRundownV3=function() {
  const items=state.adminRundowns[state.selectedTrip];
  if(!items || !items.length) return previousJourneyRundownV6();
  const t=trips.find(x=>x.id===state.selectedTrip) || trips[0];
  return `${shell('Rundown Perjalanan',t.name+' · agenda contoh dari travel','journey-detail')}<div class="card"><span class="tag">JADWAL PERJALANAN</span><h4>${escapeHtml(t.date)}</h4><div class="timeline">${items.map(item=>`<div class="step"><strong>${escapeHtml(item)}</strong><small>Ikuti pembaruan dari travel dan Mutowif.</small></div>`).join('')}</div></div>`;
};
enhancedMutowif=function() {
  const p=state.page,assigned=trips.filter(t=>mutowifByTrip[t.id]?.name===state.mutowifProfile.name);
  if(state.mutowifLoggedIn && p==='itinerary' && state.adminRundowns[state.selectedTrip]?.length) {
    const t=trips.find(x=>x.id===state.selectedTrip) || trips[0];
    return `${shell('Rundown Perjalanan',t.name+' · agenda contoh dari travel','dashboard')}<div class="card"><span class="tag">JADWAL PERJALANAN</span><h4>${escapeHtml(t.date)}</h4><div class="timeline">${state.adminRundowns[t.id].map(item=>`<div class="step"><strong>${escapeHtml(item)}</strong><small>Koordinasikan bersama rombongan.</small></div>`).join('')}</div></div>`;
  }
  if(state.mutowifLoggedIn && p==='schedule') return `<div class="top"><div><small>Agenda perjalanan</small><h2>Jadwal Mutowif</h2></div><div class="avatar">▦</div></div>${assigned.length?assigned.map(t=>`<div class="card"><div class="row"><span class="tag">Mendatang</span><small class="muted">${escapeHtml(t.date)}</small></div><h4>${escapeHtml(t.name)}</h4><p>${escapeHtml(t.days)} · ${escapeHtml(mutowifByTrip[t.id].role)}</p><button class="outline" onclick="state.selectedTrip=${t.id};go('group')">Detail rombongan →</button></div>`).join(''):'<div class="empty">Belum ada penugasan untuk akun Mutowif ini.</div>'}<div class="actions"><button onclick="go('tasks')">☑ Daftar tugas</button></div>`;
  if(state.mutowifLoggedIn && p==='dashboard') {
    const t=assigned[0];
    return `<div class="top"><div><small>Assalamu’alaikum 👋</small><h2>${escapeHtml(state.mutowifProfile.name)}</h2></div><div class="avatar" onclick="go('mutowif-profile')" style="cursor:pointer">MF</div></div><div class="hero"><small>KEBERANGKATAN BERIKUTNYA</small><h3>${t?escapeHtml(t.name):'Belum ada penugasan'}</h3><p style="font-size:12px;color:#d7eadb">${t?escapeHtml(t.date)+' · '+escapeHtml(t.days):'Hubungi Admin Travel untuk jadwal.'}</p><button onclick="go('schedule')">Lihat jadwal →</button></div><div class="mini-grid"><button onclick="go('schedule')"><b>${assigned.length}</b>Jadwal</button><button onclick="${t?`state.selectedTrip=${t.id};go('group')`:`go('schedule')`}"><b>${people.length}</b>Jamaah contoh</button><button onclick="go('tasks')"><b>${taskItems.filter(x=>!state.mutowifTasks[x.id]).length}</b>Tugas</button></div>${mutowifReadingMenuV5()}${state.adminNotice?`<div class="section"><h3>Pengumuman travel</h3></div><div class="notice">${escapeHtml(state.adminNotice)}</div>`:''}<div class="section"><h3>Prioritas hari ini</h3><button onclick="go('tasks')">Semua tugas</button></div><div class="card"><span class="tag warn">PERLU TINDAKAN</span><h4>Periksa kelengkapan jamaah</h4><p>${people.filter((_,i)=>missing(i)>0).length} jamaah contoh masih memiliki data yang belum lengkap.</p><button class="outline" onclick="${t?`state.selectedTrip=${t.id};go('group')`:`go('schedule')`}">Periksa data →</button></div>`;
  }
  return previousMutowifV6();
};

const previousRenderV6=render;
render=function() {
  const workspace=document.querySelector('.workspace');
  workspace.classList.toggle('admin-mode',state.mode==='admin');
  document.getElementById('mode-admin').classList.toggle('active',state.mode==='admin');
  if(state.mode!=='admin'){previousRenderV6();return;}
  document.getElementById('mode-jamaah').classList.remove('active');
  document.getElementById('mode-mutowif').classList.remove('active');
  const screen=document.getElementById('screen'),nav=document.getElementById('nav');
  screen.innerHTML=adminScreenV6();
  nav.style.display=state.adminLoggedIn?'flex':'none';
  const items=[['admin-dashboard','⌂','Ringkasan'],['admin-programs','◈','Program'],['admin-departures','✈','Keberangkatan'],['admin-jamaah','♧','Jamaah'],['admin-payments','▣','Pembayaran'],['admin-content','✦','Konten']];
  nav.innerHTML=items.map(([page,icon,label])=>`<button class="${state.page===page?'active':''}" onclick="go('${page}')"><b>${icon}</b>${label}</button>`).join('');
  screen.scrollTop=0;
};
window.addEventListener('storage',event=>{
  if(event.key!=='safarMockup'||!event.newValue)return;
  try { state={...initial,...JSON.parse(event.newValue)}; adminApplyDataV6(); render(); } catch(_) { /* Abaikan data tersimpan yang tidak valid. */ }
});
render();
