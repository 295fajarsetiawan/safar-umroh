// Lapisan mockup Mutowif. Akun dan catatan keuangan tetap terpisah dari Jamaah.
if (!state.mutowifProfile) state.mutowifProfile = {name:'Ustadz Ahmad Fadli',email:'mutowif@safar.example',phone:'08xx-xxxx-xxxx'};
if (!Array.isArray(state.mutowifTransactions)) state.mutowifTransactions = [
  {kind:'Masuk',name:'Uang operasional perjalanan',amount:1500000,date:'15 Feb 2027'},
  {kind:'Keluar',name:'Transport koordinasi',amount:125000,date:'16 Feb 2027'}
];
if (state.mutowifLoggedIn === undefined) state.mutowifLoggedIn = false;
if (state.mutowifAutoNotif === undefined) state.mutowifAutoNotif = false;
if (state.mode === 'mutowif' && !state.mutowifLoggedIn) state.page = 'mutowif-login';

const previousSetModeV5 = setMode;
setMode = function(mode) {
  if (mode === 'mutowif') {
    state.mode = mode;
    state.page = state.mutowifLoggedIn ? 'dashboard' : 'mutowif-login';
    save(); render();
    return;
  }
  previousSetModeV5(mode);
};
const previousGoV5 = go;
go = function(page) {
  if (state.mode === 'mutowif' && !state.mutowifLoggedIn && page !== 'mutowif-login') page = 'mutowif-login';
  previousGoV5(page);
};

function mutowifLoginV5() {
  return `<div class="auth-logo"><div class="symbol">☪</div><h1>safar.</h1><p>Ruang kerja Mutowif.</p></div><h1 class="title">Masuk sebagai Mutowif</h1><p class="subtitle">Kelola jadwal, jamaah, bacaan ibadah, dan catatan operasional.</p><form onsubmit="loginMutowifV5(event)"><div class="field"><label>Email atau nomor ponsel</label><input name="identity" type="text" autocomplete="username" required placeholder="mutowif@safar.example"></div><div class="field"><label>Kata sandi</label><input name="password" type="password" autocomplete="current-password" minlength="8" required placeholder="Minimal 8 karakter"></div><button class="primary wide">Masuk</button></form><div class="notice" style="margin-top:18px">Login ini hanya simulasi. Isi email dan kata sandi contoh minimal 8 karakter.</div>`;
}
function loginMutowifV5(event) {
  event.preventDefault();
  state.mutowifLoggedIn = true;
  state.page = 'dashboard';
  save(); render(); toast('Berhasil masuk sebagai Mutowif');
}
function logoutMutowifV5() {
  state.mutowifLoggedIn = false;
  state.page = 'mutowif-login';
  save(); render(); toast('Berhasil keluar');
}
function mutowifReadingMenuV5() {
  return `<div class="section"><h3>Panduan ibadah</h3></div><div class="mutowif-reading-grid"><button onclick="go('guide')"><span>☪</span><strong>Tuntunan</strong><small>Langkah umroh</small></button><button onclick="go('prayers')"><span>☷</span><strong>Doa</strong><small>Bacaan pilihan</small></button><button onclick="go('quran')"><span>۞</span><strong>Al-Qur’an</strong><small>Arab & terjemahan</small></button></div>`;
}
function mutowifFinanceV5() {
  const entries = state.mutowifTransactions;
  const total = kind => entries.filter(x => x.kind === kind).reduce((sum,x) => sum + Number(x.amount),0);
  return `<div class="top"><div><small>Operasional pribadi</small><h2>Keuangan Mutowif</h2></div><div class="avatar">Rp</div></div><div class="balance"><small>Saldo catatan operasional</small><strong>${rupiah(total('Masuk')-total('Keluar'))}</strong><small>Simulasi pencatatan, bukan saldo rekening</small></div><div class="stat-grid"><div class="stat"><small>Uang masuk</small><strong class="green">${rupiah(total('Masuk'))}</strong></div><div class="stat"><small>Uang keluar</small><strong class="red">${rupiah(total('Keluar'))}</strong></div></div><div class="actions"><button onclick="go('mutowif-add-transaction')">＋ Catat transaksi</button></div><div class="section"><h3>Pencatatan otomatis</h3></div><div class="toggle-row"><div><strong>Deteksi notifikasi transaksi</strong><small>Simulasi notifikasi pembayaran QRIS dari aplikasi lain.</small></div><button class="switch ${state.mutowifAutoNotif ? 'on' : ''}" role="switch" aria-checked="${state.mutowifAutoNotif}" aria-label="Deteksi notifikasi transaksi Mutowif" onclick="toggleMutowifNotifV5()"></button></div><div class="actions"><button onclick="simulateMutowifNotifV5()">🔔 Simulasikan notifikasi</button><button onclick="go('mutowif-scan-photo')">▣ Foto struk</button></div><div class="notice" style="margin-top:10px">Pembacaan notifikasi Android dan angka pada struk belum aktif. Transaksi yang dibuat di sini memakai nilai contoh.</div><div class="section"><h3>Riwayat transaksi</h3></div>${entries.length ? entries.slice().reverse().map(x => `<div class="list-item"><div class="icon">${x.kind === 'Masuk' ? '↓' : '↑'}</div><div><strong>${escapeHtml(x.name)}</strong><small>${escapeHtml(x.date)} · ${x.kind}${x.source ? ' · ' + escapeHtml(x.source) : ''}</small></div><span class="amount ${x.kind === 'Masuk' ? 'green' : 'red'}">${x.kind === 'Masuk' ? '+' : '−'}${rupiah(x.amount)}</span></div>`).join('') : '<div class="empty">Belum ada catatan transaksi.</div>'}<div class="notice" style="margin-top:16px">Data contoh tersimpan di browser ini dan tidak terhubung ke sistem pembayaran.</div>`;
}
function toggleMutowifNotifV5() {
  state.mutowifAutoNotif = !state.mutowifAutoNotif;
  save(); renderKeepScroll();
}
function simulateMutowifNotifV5() {
  if (!state.mutowifAutoNotif) { toast('Aktifkan deteksi notifikasi dahulu'); return; }
  state.mutowifTransactions.push({kind:'Keluar',name:'QRIS konsumsi rombongan',amount:45000,date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}),source:'Notifikasi contoh'});
  save(); renderKeepScroll(); toast('Pengeluaran dari notifikasi contoh tercatat');
}
let mutowifReceiptPreviewV5 = '';
function mutowifScanPhotoV5() {
  return `${shell('Foto Struk','Pilih foto struk pengeluaran operasional.','mutowif-finance')}<div class="scan-preview">▣<br>Foto struk akan diproses sebagai simulasi</div><div class="field"><label>Pilih foto struk</label><input type="file" accept="image/*" onchange="processMutowifReceiptV5(this)"></div><div class="card"><h4>Alur pencatatan</h4><p>1. Pilih foto struk dari galeri.</p><p>2. Catatan uang keluar contoh dibuat otomatis.</p><p>3. Tinjau hasil dan batalkan jika perlu.</p></div><div class="notice">Nominal Rp 45.000 adalah data demo, bukan hasil pembacaan foto. Foto tidak diunggah.</div>`;
}
function processMutowifReceiptV5(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast('Pilih gambar struk'); input.value = ''; return; }
  if (mutowifReceiptPreviewV5) URL.revokeObjectURL(mutowifReceiptPreviewV5);
  mutowifReceiptPreviewV5 = URL.createObjectURL(file);
  const entry = {id:'mutowif-receipt-'+Date.now(),kind:'Keluar',name:'Pengeluaran dari foto struk',amount:45000,date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}),source:'Foto struk · simulasi'};
  state.mutowifTransactions.push(entry);
  state.mutowifLastReceiptId = entry.id;
  save(); go('mutowif-receipt-result'); toast('Pengeluaran contoh tercatat');
}
function mutowifReceiptResultV5() {
  const entry = state.mutowifTransactions.find(x => x.id === state.mutowifLastReceiptId);
  if (!entry) return `${shell('Hasil Foto Struk','Tidak ada catatan baru.','mutowif-finance')}`;
  return `${shell('Struk Tercatat','Catatan uang keluar Mutowif dibuat otomatis.','mutowif-finance')}<div class="scan-preview">${mutowifReceiptPreviewV5 ? `<img src="${mutowifReceiptPreviewV5}" alt="Foto struk yang dipilih">` : 'Foto tidak tersimpan setelah halaman ditutup'}</div><div class="card" style="margin-top:14px"><span class="tag">UANG KELUAR · CONTOH</span><h4>${escapeHtml(entry.name)}</h4><div class="price">${rupiah(entry.amount)}</div><p>${escapeHtml(entry.date)} · dari foto struk</p></div><div class="notice">Nilai ini simulasi. Pada aplikasi Android nanti, nominal perlu dibaca dengan OCR dan dikonfirmasi pengguna.</div><button class="primary wide" onclick="go('mutowif-finance')">Lihat catatan keuangan</button><button class="show-more" onclick="undoMutowifReceiptV5()">Batalkan catatan contoh</button>`;
}
function undoMutowifReceiptV5() {
  const index = state.mutowifTransactions.findIndex(x => x.id === state.mutowifLastReceiptId);
  if (index >= 0) state.mutowifTransactions.splice(index,1);
  state.mutowifLastReceiptId = null;
  if (mutowifReceiptPreviewV5) URL.revokeObjectURL(mutowifReceiptPreviewV5);
  mutowifReceiptPreviewV5 = '';
  save(); go('mutowif-finance'); toast('Catatan contoh dibatalkan');
}
function mutowifAddTransactionV5() {
  return `${shell('Catat Transaksi','Pemasukan atau pengeluaran operasional Mutowif.','mutowif-finance')}<form onsubmit="saveMutowifTransactionV5(event)"><div class="field"><label>Jenis transaksi</label><select name="kind"><option>Masuk</option><option>Keluar</option></select></div><div class="field"><label>Judul catatan</label><input name="name" required maxlength="80" placeholder="Contoh: Transport rombongan"></div><div class="field"><label>Nominal (Rp)</label><input name="amount" type="number" min="1" step="1" required placeholder="0"></div><button class="primary wide">Simpan catatan</button></form>`;
}
function saveMutowifTransactionV5(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const amount = Number(form.get('amount'));
  const name = String(form.get('name') || '').trim();
  if (!name || !Number.isSafeInteger(amount) || amount <= 0) { toast('Periksa judul dan nominal'); return; }
  state.mutowifTransactions.push({kind:form.get('kind') === 'Keluar' ? 'Keluar' : 'Masuk',name,amount,date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})});
  save(); go('mutowif-finance'); toast('Catatan operasional tersimpan');
}
function mutowifProfileV5() {
  const p = state.mutowifProfile;
  return `<div class="top"><div><small>Akun Mutowif</small><h2>Profil Saya</h2></div><div class="avatar">⚙</div></div><div class="profile-head"><div class="avatar">${escapeHtml(p.name.slice(0,2).toUpperCase())}</div><strong>${escapeHtml(p.name)}</strong><small>${escapeHtml(p.email)}</small></div><div class="profile-link" onclick="go('mutowif-edit-profile')"><span>◉</span> Edit profil <span>›</span></div><div class="profile-link" onclick="go('schedule')"><span>▦</span> Jadwal keberangkatan <span>›</span></div><div class="profile-link" onclick="go('tasks')"><span>☑</span> Daftar tugas <span>›</span></div><div class="profile-link" onclick="go('mutowif-finance')"><span>▣</span> Keuangan operasional <span>›</span></div><div class="profile-link" onclick="go('guide')"><span>☪</span> Tuntunan umroh <span>›</span></div><div class="profile-link" onclick="go('prayers')"><span>☷</span> Kumpulan doa <span>›</span></div><div class="profile-link" onclick="go('quran')"><span>۞</span> Al-Qur’an <span>›</span></div><button class="show-more" onclick="logoutMutowifV5()">Keluar dari mockup</button>`;
}
function mutowifEditProfileV5() {
  const p = state.mutowifProfile;
  return `${shell('Edit Profil','Ubah profil contoh Mutowif.','mutowif-profile')}<form onsubmit="saveMutowifProfileV5(event)"><div class="field"><label>Nama lengkap</label><input name="name" required maxlength="80" value="${escapeHtml(p.name)}"></div><div class="field"><label>Email</label><input name="email" type="email" required value="${escapeHtml(p.email)}"></div><div class="field"><label>Nomor ponsel</label><input name="phone" required value="${escapeHtml(p.phone)}"></div><div class="notice">Profil contoh hanya disimpan di browser ini.</div><button class="primary wide">Simpan profil</button></form>`;
}
function saveMutowifProfileV5(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  const name = String(form.get('name') || '').trim();
  const email = String(form.get('email') || '').trim();
  const phone = String(form.get('phone') || '').trim();
  if (!name || !email || !phone) { toast('Lengkapi profil'); return; }
  state.mutowifProfile = {name,email,phone};
  save(); go('mutowif-profile'); toast('Profil Mutowif diperbarui');
}

const previousMutowifV5 = enhancedMutowif;
enhancedMutowif = function() {
  const page = state.page;
  if (!state.mutowifLoggedIn || page === 'mutowif-login') return mutowifLoginV5();
  if (page === 'guide') return guideV2();
  if (page === 'guide-detail') return guideDetailV2();
  if (page === 'prayers') return prayerListV4();
  if (page === 'prayer-detail') return prayerDetailV4();
  if (page === 'quran') return quranListV4();
  if (page === 'quran-detail') return quranDetailV4();
  if (page === 'mutowif-finance') return mutowifFinanceV5();
  if (page === 'mutowif-add-transaction') return mutowifAddTransactionV5();
  if (page === 'mutowif-scan-photo') return mutowifScanPhotoV5();
  if (page === 'mutowif-receipt-result') return mutowifReceiptResultV5();
  if (page === 'mutowif-profile') return mutowifProfileV5();
  if (page === 'mutowif-edit-profile') return mutowifEditProfileV5();
  const base = previousMutowifV5();
  if (page === 'dashboard') {
    return base.replace('Mutowif Safar</h2>',`${escapeHtml(state.mutowifProfile.name)}</h2>`).replace('class="avatar">MF</div>','class="avatar" onclick="go(\'mutowif-profile\')" style="cursor:pointer">MF</div>').replace('<div class="section"><h3>Prioritas hari ini</h3>',`${mutowifReadingMenuV5()}<div class="section"><h3>Prioritas hari ini</h3>`);
  }
  return base;
};

render = function() {
  document.getElementById('mode-jamaah').classList.toggle('active',state.mode === 'jamaah');
  document.getElementById('mode-mutowif').classList.toggle('active',state.mode === 'mutowif');
  const screen = document.getElementById('screen');
  screen.innerHTML = state.mode === 'jamaah' ? enhancedJamaah() : enhancedMutowif();
  const nav = state.mode === 'jamaah'
    ? [['home','⌂','Beranda'],['programs','◈','Program'],['journeys','✈','Perjalanan'],['finance','▣','Keuangan'],['profile','◉','Profil']]
    : [['dashboard','⌂','Beranda'],['schedule','▦','Jadwal'],['group','♧','Jamaah'],['mutowif-finance','▣','Keuangan'],['mutowif-profile','◉','Profil']];
  const hide = state.mode === 'jamaah' ? ['login','register'].includes(state.page) : !state.mutowifLoggedIn || state.page === 'mutowif-login';
  document.getElementById('nav').style.display = hide ? 'none' : 'flex';
  document.getElementById('nav').innerHTML = nav.map(([page,icon,label]) => `<button class="${state.page === page ? 'active' : ''}" onclick="go('${page}')"><b>${icon}</b>${label}</button>`).join('');
  screen.scrollTop = 0;
};
render();
