// Lapisan mockup Jamaah. Semua data dan transaksi di file ini adalah simulasi lokal.
const previousJamaah = enhancedJamaah;

const tripPhotos = {
  1: ['assets/makkah.jpg', 'assets/madinah.jpg'],
  2: ['assets/madinah.jpg', 'assets/makkah.jpg'],
  3: ['assets/mina.jpg', 'assets/makkah.jpg'],
  4: ['assets/makkah.jpg', 'assets/mina.jpg'],
  5: ['assets/madinah.jpg', 'assets/makkah.jpg']
};

trips.push(
  {id:4,type:'Umroh',name:'Umroh Tema Kurban',date:'20 Jun 2027',days:'11 hari',price:'Rp 32.900.000',icon:'☪',slots:'Sisa 10 kursi'},
  {id:5,type:'Umroh',name:'Umroh Reguler Madinah',date:'8 Agu 2027',days:'10 hari',price:'Rp 29.900.000',icon:'✦',slots:'Sisa 15 kursi'}
);
trips.forEach(t => {
  t.images = tripPhotos[t.id];
  t.description = t.type === 'Haji'
    ? 'Program Haji dengan pendampingan persiapan, perjalanan, dan kegiatan ibadah. Rincian layanan serta jadwal final akan dikonfirmasi oleh penyelenggara.'
    : `Perjalanan ${t.name} dengan pendamping Mutowif, manasik, dan agenda ibadah yang disusun agar jamaah dapat mempersiapkan diri dengan tenang.`;
  t.facilities = ['Tiket penerbangan dan bagasi', 'Akomodasi selama program', 'Transportasi rombongan', 'Pendamping Mutowif', 'Manasik dan perlengkapan dasar'];
});

const discounts = [
  {code:'RAMADHAN1JT',title:'Ramadan lebih hemat',value:'Rp 1 juta',amount:1000000,tripId:1},
  {code:'TURKI750',title:'Umroh Plus Turki',value:'Rp 750 ribu',amount:750000,tripId:2},
  {code:'KURBAN500',title:'Tema Kurban',value:'Rp 500 ribu',amount:500000,tripId:4}
];
news.push({kind:'Berita',title:'Tips menyusun perlengkapan ibadah dalam satu tas',date:'18 Des 2026',icon:'🧳',body:'Pisahkan dokumen penting dan perlengkapan harian agar mudah diambil saat perjalanan. Gunakan checklist di aplikasi untuk menandai barang yang sudah disiapkan.'});

if (!state.homeFilter) state.homeFilter = 'Semua';
if (!state.newsFilter) state.newsFilter = 'Semua';
if (!state.detailTab) state.detailTab = 'Deskripsi';
if (state.autoNotif === undefined) state.autoNotif = false;
if (!state.packing) state.packing = {};
if (!state.profile) state.profile = {name:'Jamaah Safar',email:'jamaah@example.com',phone:'08xx-xxxx-xxxx'};

tripAmount = function(t) {
  return ({1:34900000,2:42500000,3:0,4:32900000,5:29900000})[t.id] || 0;
};
promoAmount = function(id) {
  const promo = discounts.find(d => d.code === state.promo && d.tripId === id);
  return promo ? promo.amount : 0;
};
choosePromo = function(code) {
  const promo = discounts.find(d => d.code === code);
  if (!promo) return;
  state.promo = code;
  state.selectedTrip = promo.tripId;
  state.detailTab = 'Deskripsi';
  save(); go('trip'); toast('Kode promo contoh diterapkan');
};

function renderKeepScroll() {
  const screen = document.getElementById('screen');
  const position = screen.scrollTop;
  render(); screen.scrollTop = position;
}
function setHomeFilter(filter) { state.homeFilter = filter; save(); renderKeepScroll(); }
function setNewsFilter(filter) { state.newsFilter = filter; save(); renderKeepScroll(); }
function setDetailTab(tab) { state.detailTab = tab; save(); renderKeepScroll(); }
function openTrip(id) { state.selectedTrip = id; state.detailTab = 'Deskripsi'; save(); go('trip'); }

function programTile(t) {
  return `<div class="program-tile" onclick="openTrip(${t.id})"><img src="${t.images[0]}" alt="Foto program ${escapeHtml(t.name)}"><div class="body"><span class="tag">${t.type}</span><strong>${t.name}</strong><small>${t.date} · ${t.days}</small><div class="price">${t.price}</div><button>Detail →</button></div></div>`;
}
function newsTile(n, i) {
  const image = n.kind === 'Promo' ? 'assets/makkah.jpg' : i % 2 ? 'assets/mina.jpg' : 'assets/madinah.jpg';
  return `<div class="news-tile" onclick="state.selectedNews=${i};go('article')"><img src="${image}" alt="Gambar ${n.kind}"><div class="body"><span class="tag ${n.kind === 'Promo' ? 'warn' : ''}">${n.kind}</span><strong>${n.title}</strong><small>${n.date}</small><button>Baca →</button></div></div>`;
}
function filterButtons(selected, setter, values) {
  return `<div class="filter-row">${values.map(x => `<button class="${selected === x ? 'active' : ''}" onclick="${setter}('${x}')">${x}</button>`).join('')}</div>`;
}
function discountSlider() {
  return `<div class="mini-slider">${discounts.map(d => `<button class="discount-tile" onclick="choosePromo('${d.code}')"><span class="percent">${d.value}</span><strong>${d.title}</strong><small>Potongan program pilihan</small><span class="code">${d.code}</span></button>`).join('')}</div>`;
}
function flashBlock() {
  return `<div class="flash-head"><div class="row"><strong>⚡ Flash Sale</strong><small>Program bertema</small></div></div><div class="flash-list">${[
    {id:1,theme:'Tema Ramadan'},
    {id:4,theme:'Tema Kurban'},
    {id:2,theme:'Plus Turki'}
  ].map(item => { const t = trips.find(x => x.id === item.id); return `<div class="flash-row" onclick="openTrip(${t.id})"><img src="${t.images[0]}" alt="${item.theme}"><div><em>${item.theme}</em><strong>${t.name}</strong><small>${t.price} · ${t.date}</small></div><span style="margin-left:auto;color:#bd6b4b">›</span></div>`; }).join('')}</div>`;
}
function homeV2() {
  const visible = trips.filter(t => state.homeFilter === 'Semua' || t.type === state.homeFilter).slice(0,4);
  const shownNews = news.map((n,i) => ({n,i})).filter(x => state.newsFilter === 'Semua' || x.n.kind === state.newsFilter).slice(0,4);
  return `<div class="top"><div><small>Assalamu’alaikum 👋</small><h2>${escapeHtml(state.profile.name)}</h2></div><div class="avatar" onclick="go('profile')" style="cursor:pointer">${escapeHtml(state.profile.name.slice(0,2).toUpperCase())}</div></div>
    <div class="image-slider" aria-label="Banner promo bergambar"><button class="image-slide" onclick="choosePromo('RAMADHAN1JT')" aria-label="Lihat promo Ramadan"><img src="assets/makkah.jpg" alt="Promo perjalanan Ramadan di Makkah"><span class="dots"><i class="on"></i><i></i><i></i></span></button><button class="image-slide" onclick="openTrip(2)" aria-label="Lihat Umroh Plus Turki"><img src="assets/madinah.jpg" alt="Banner perjalanan Umroh Plus Turki"><span class="dots"><i></i><i class="on"></i><i></i></span></button><button class="image-slide" onclick="openTrip(4)" aria-label="Lihat tema Kurban"><img src="assets/mina.jpg" alt="Banner program tema Kurban"><span class="dots"><i></i><i></i><i class="on"></i></span></button></div>
    <div class="quick-card"><div class="quick-grid quick-under-banner" aria-label="Menu cepat"><button onclick="go('guide')"><b>☪</b><span>Tuntunan</span></button><button onclick="go('prayers')"><b>☷</b><span>Doa</span></button><button onclick="go('promos')"><b>✦</b><span>Promo</span></button></div></div>
    <div class="section"><h3>Diskon untuk Anda</h3><button onclick="go('promos')">Semua</button></div>${discountSlider()}
    ${flashBlock()}
    <div class="section"><h3>Program tersedia</h3><button onclick="go('programs')">Lihat semua</button></div>${filterButtons(state.homeFilter,'setHomeFilter',['Semua','Umroh','Haji'])}<div class="two-grid">${visible.map(programTile).join('')}</div><button class="show-more" onclick="go('programs')">Lihat program selanjutnya →</button>
    <div class="section"><h3>Berita & promo</h3><button onclick="go('news')">Lihat semua</button></div>${filterButtons(state.newsFilter,'setNewsFilter',['Semua','Berita','Promo','Informasi'])}<div class="two-grid">${shownNews.map(x => newsTile(x.n,x.i)).join('')}</div><button class="show-more" onclick="go('news')">Lihat berita selanjutnya →</button>
    `;
}

function programListV2() {
  return `<div class="top"><div><small>Temukan perjalanan</small><h2>Program Ibadah</h2></div><div class="avatar">☪</div></div>${filterButtons(state.filter,'setProgramFilter',['Semua','Umroh','Haji'])}<div class="two-grid">${trips.filter(t => state.filter === 'Semua' || t.type === state.filter).map(programTile).join('')}</div>`;
}
function setProgramFilter(filter) { state.filter = filter; save(); renderKeepScroll(); }

function tripDetailV2() {
  const t = trips.find(x => x.id === state.selectedTrip) || trips[0];
  const tabs = ['Deskripsi','Fasilitas','Review'];
  let content = '';
  if (state.detailTab === 'Deskripsi') content = `<div class="card"><h4>Tentang perjalanan</h4><p style="font-size:12px;line-height:1.7">${t.description}</p><p>Keberangkatan: ${t.date} · Durasi: ${t.days}</p><p>Ketersediaan: ${t.slots}</p></div>`;
  if (state.detailTab === 'Fasilitas') content = `<div class="card"><h4>Fasilitas program</h4>${t.facilities.map(f => `<p>✓ ${f}</p>`).join('')}<p style="margin-top:12px">Rincian final mengikuti ketentuan paket penyelenggara.</p></div>`;
  if (state.detailTab === 'Rundown') content = `<div class="card"><h4>Jadwal contoh</h4><div class="timeline"><div class="step"><strong>Hari 1 · Keberangkatan</strong><small>Bandara, check-in rombongan, penerbangan</small></div><div class="step"><strong>Hari 2 · Kedatangan</strong><small>Transfer hotel dan orientasi bersama Mutowif</small></div><div class="step"><strong>Hari 3–${t.days.split(' ')[0]} · Agenda ibadah</strong><small>Rincian kegiatan diumumkan sebelum berangkat</small></div></div></div>`;
  if (state.detailTab === 'Review') content = `<div class="notice">Ulasan berikut adalah contoh tampilan dari alumni perjalanan.</div><div class="review"><strong>★★★★★ · Rina A.</strong><small>Alumni perjalanan · contoh</small><p>Informasi jadwal mudah diikuti dan pendampingan membantu persiapan.</p></div><div class="review"><strong>★★★★★ · Yusuf M.</strong><small>Alumni perjalanan · contoh</small><p>Checklist dan informasi program membuat barang bawaan lebih teratur.</p></div>`;
  return `${shell(t.name,'Detail program & persiapan','programs')}<div class="detail-gallery">${t.images.map((image,i) => `<img src="${image}" alt="Galeri ${escapeHtml(t.name)} ${i+1}">`).join('')}</div><div class="row" style="margin-top:12px"><span class="tag">${t.type}</span><small class="muted">${t.slots}</small></div><h2 style="font-size:21px;margin:10px 0 5px">${t.name}</h2><div class="row"><span class="price">${t.price}</span><small class="muted">${t.days}</small></div>${discounts.some(d => d.tripId === t.id) ? `<div class="notice" style="margin-top:12px">Ada promo untuk program ini. <button class="link" onclick="go('promos')">Lihat diskon →</button></div>` : ''}<div class="detail-tabs">${tabs.map(x => `<button class="${state.detailTab === x ? 'active' : ''}" onclick="setDetailTab('${x}')">${x}</button>`).join('')}</div>${content}<button class="primary wide" onclick="joinTrip(${t.id})">${state.joined.includes(t.id) ? 'Buka perjalanan saya' : 'Ikuti program'}</button>`;
}

function newsListV2() {
  const shown = news.map((n,i) => ({n,i})).filter(x => state.newsFilter === 'Semua' || x.n.kind === state.newsFilter);
  return `${shell('Berita & Promo','Kabar dan informasi perjalanan.','home')}${filterButtons(state.newsFilter,'setNewsFilter',['Semua','Berita','Promo','Informasi'])}<div class="two-grid">${shown.map(x => newsTile(x.n,x.i)).join('')}</div>`;
}
function articleV2() {
  const n = news[state.selectedNews] || news[0], image = n.kind === 'Promo' ? 'assets/makkah.jpg' : 'assets/madinah.jpg';
  return `${shell(n.kind,n.date,'news')}<img src="${image}" alt="Ilustrasi berita" style="width:100%;height:180px;object-fit:cover;border-radius:16px"><span class="tag" style="margin-top:12px">${n.kind}</span><h2 style="font-size:20px;line-height:1.35">${n.title}</h2><p class="guide-copy">${n.body}</p>${n.kind === 'Promo' ? '<button class="primary wide" onclick="go(\'promos\')">Lihat promo</button>' : ''}`;
}

function promosV2() {
  return `${shell('Diskon & Promo','Geser kartu promo dan pilih yang sesuai.','home')}${discountSlider()}<div class="section"><h3>Program flash sale</h3></div>${flashBlock()}<div class="notice" style="margin-top:14px">Semua harga, potongan, dan kuota adalah data contoh mockup.</div>`;
}

const packingItems = ['Paspor dan dokumen identitas','Tiket dan jadwal perjalanan','Pakaian ihram / perlengkapan ibadah','Obat pribadi','Pengisi daya dan adaptor','Perlengkapan mandi','Sandal yang nyaman','Kontak darurat'];
const mutowifByTrip = {
  1:{name:'Ustadz Ahmad Fadli',role:'Mutowif utama',initial:'AF'},
  2:{name:'Ustadz Rafi Maulana',role:'Mutowif pendamping',initial:'RM'},
  3:{name:'Ustadz Hasan Basri',role:'Pembimbing rombongan',initial:'HB'},
  4:{name:'Ustadz Ahmad Fadli',role:'Mutowif utama',initial:'AF'},
  5:{name:'Ustadz Rafi Maulana',role:'Mutowif pendamping',initial:'RM'}
};
function openJourney(id) { state.selectedTrip=id; save(); go('journey-detail'); }
function journeysV3() {
  return `<div class="top"><div><small>Program yang Anda ikuti</small><h2>Perjalanan Saya</h2></div><div class="avatar">✈</div></div>${state.joined.length ? state.joined.map(id => { const t=trips.find(x=>x.id===id); if(!t)return ''; return `<div class="card journey-card"><img src="${t.images[0]}" alt="Foto ${escapeHtml(t.name)}"><div class="row" style="margin-top:11px"><span class="tag">Terdaftar</span><small class="muted">${t.date}</small></div><h4>${t.name}</h4><p>${t.days} · Mutowif: ${mutowifByTrip[id].name}</p><button class="outline" onclick="openJourney(${id})">Detail perjalanan →</button></div>`; }).join('') : '<div class="empty">Belum ada perjalanan yang diikuti.<br><button class="link" onclick="go(\'programs\')">Lihat program →</button></div>'}`;
}
function journeyDetailV3() {
  const t=trips.find(x=>x.id===state.selectedTrip),guide=mutowifByTrip[state.selectedTrip];
  if(!t || !state.joined.includes(t.id))return `${shell('Detail Perjalanan','Program belum diikuti.','journeys')}<button class="primary wide" onclick="go('programs')">Lihat program</button>`;
  const checkedCount=packingItems.filter((_,i)=>state.packing[`${t.id}-${i}`]).length;
  return `${shell('Detail Perjalanan',t.name,'journeys')}<img src="${t.images[0]}" alt="Foto ${escapeHtml(t.name)}" class="journey-hero"><div class="card" style="margin-top:12px"><span class="tag">Terdaftar</span><h4>${t.name}</h4><p>📅 ${t.date} · ${t.days}</p><p>Informasi akhir keberangkatan mengikuti pemberitahuan penyelenggara.</p></div>
    <div class="section"><h3>Persiapan saya</h3></div><div class="journey-option" onclick="go('packing')"><span class="journey-symbol">☑</span><div><strong>Checklist perlengkapan</strong><small>${checkedCount} dari ${packingItems.length} sudah disiapkan</small></div><span class="journey-arrow">›</span></div><div class="journey-option" onclick="go('journey-rundown')"><span class="journey-symbol">▦</span><div><strong>Rundown perjalanan</strong><small>Agenda harian dan titik kumpul</small></div><span class="journey-arrow">›</span></div>
    <div class="section"><h3>Rincian pembayaran</h3></div>${tripAmount(t) ? `<div class="card"><div class="row"><span class="muted">Biaya program</span><strong>${rupiah(tripAmount(t)-promoAmount(t.id))}</strong></div><div class="row" style="margin-top:9px"><span class="muted">Sudah dibayar</span><strong class="green">${rupiah(paid(t.id))}</strong></div><div class="progress"><span style="width:${Math.min(100,paid(t.id)/(tripAmount(t)-promoAmount(t.id))*100)}%"></span></div><p>Sisa tagihan: ${rupiah(due(t.id))}</p><button class="outline" onclick="go('payment')">${due(t.id) ? 'Bayar / lihat rincian' : 'Lihat riwayat pembayaran'} →</button></div>` : `<div class="card"><p>Biaya dan cara pembayaran akan dikonfirmasi admin.</p></div>`}
    <div class="section"><h3>Mutowif Anda</h3></div><div class="card mutowif-card"><div class="avatar">${guide.initial}</div><div><strong>${guide.name}</strong><small>${guide.role} · data contoh</small></div></div>`;
}
function journeyRundownV3() {
  const t=trips.find(x=>x.id===state.selectedTrip);
  return `${shell('Rundown Perjalanan',t.name+' · jadwal contoh','journey-detail')}<div class="card"><span class="tag">SEBELUM BERANGKAT</span><h4>Persiapan rombongan</h4><div class="timeline"><div class="step"><strong>Briefing dan manasik</strong><small>Informasi titik kumpul, dokumen, dan bagasi.</small></div><div class="step"><strong>Pemeriksaan akhir</strong><small>Konfirmasi checklist bersama Mutowif.</small></div></div></div><div class="card"><span class="tag">HARI KEBERANGKATAN</span><h4>${t.date}</h4><div class="timeline"><div class="step"><strong>08.00 · Kumpul rombongan</strong><small>Lokasi akhir diumumkan penyelenggara.</small></div><div class="step"><strong>10.00 · Check-in</strong><small>Dokumen dan bagasi diperiksa bersama.</small></div><div class="step"><strong>14.00 · Perjalanan</strong><small>Jam contoh, mengikuti jadwal resmi.</small></div></div></div><div class="card"><span class="tag">SETELAH TIBA</span><h4>Orientasi dan ibadah</h4><p>Transfer ke penginapan, pengarahan Mutowif, dan agenda ibadah sesuai program.</p></div>`;
}
function packingV2() {
  const key = String(state.selectedTrip), count = packingItems.filter((_,i) => state.packing[`${key}-${i}`]).length;
  return `${shell('Checklist Perlengkapan','Tandai persiapan yang sudah selesai.','journey-detail')}<div class="card"><div class="row"><strong>Persiapan Anda</strong><span class="tag">${count}/${packingItems.length}</span></div><div class="progress"><span style="width:${count/packingItems.length*100}%"></span></div><p>Status checklist tersimpan sementara di browser.</p></div>${packingItems.map((item,i) => `<label class="check"><input type="checkbox" ${state.packing[`${key}-${i}`] ? 'checked' : ''} onchange="state.packing['${key}-${i}']=this.checked;save();renderKeepScroll()"><span>${item}</span></label>`).join('')}`;
}

const guideItems = [
  {title:'Persiapan & niat',icon:'☪',body:'Pelajari niat dan aturan ihram sesuai bimbingan pembimbing ibadah. Pastikan dokumen dan perlengkapan siap sebelum berangkat.'},
  {title:'Tawaf',icon:'◌',body:'Ikuti arahan Mutowif mengenai titik awal, urutan putaran, dan keselamatan rombongan selama tawaf.'},
  {title:'Sa’i',icon:'↔',body:'Pelajari urutan perjalanan antara Shafa dan Marwah bersama pembimbing. Jaga kondisi fisik dan tetap bersama rombongan.'},
  {title:'Tahallul',icon:'✂',body:'Tahallul dilakukan setelah rangkaian ibadah terkait selesai. Ikuti penjelasan pembimbing untuk tata cara yang sesuai.'}
];
function guideV2() {
  return `<div class="top"><div><small>Persiapan spiritual</small><h2>Tuntunan Umroh</h2></div><div class="avatar">☪</div></div><div class="notice">Panduan ringkas untuk mockup. Rujuk pembimbing ibadah untuk tata cara dan bacaan yang lengkap.</div><div class="section"><h3>Langkah ibadah</h3></div>${guideItems.map((g,i) => `<div class="guide-card" onclick="state.selectedGuide=${i};go('guide-detail')"><div class="symbol">${g.icon}</div><div><strong>${g.title}</strong><small>Ketuk untuk melihat ringkasan</small></div><span style="margin-left:auto">›</span></div>`).join('')}<div class="section"><h3>Bacaan & doa</h3></div><div class="guide-card" onclick="go('prayers')"><div class="symbol">☷</div><div><strong>Kumpulan doa</strong><small>Bacaan pendek dan artinya</small></div><span style="margin-left:auto">›</span></div>`;
}
function guideDetailV2() {
  const g = guideItems[state.selectedGuide || 0];
  return `${shell(g.title,'Ringkasan tuntunan ibadah','guide')}<div class="card"><div style="font-size:42px;color:#17634d">${g.icon}</div><h4>${g.title}</h4><p style="font-size:13px;line-height:1.7">${g.body}</p></div><button class="primary wide" onclick="go('prayers')">Lihat bacaan doa</button>`;
}
function prayersV2() {
  return `${shell('Bacaan Doa','Bacaan singkat untuk persiapan ibadah.','home')}<div class="card guide-copy"><span class="tag">DOA KEBAIKAN</span><p class="arabic" lang="ar" dir="rtl">رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ</p><h4>Arti ringkas</h4><p>Memohon kebaikan di dunia dan akhirat serta perlindungan dari azab neraka.</p></div><div class="card guide-copy"><span class="tag">DOA PERJALANAN</span><h4>Pengingat</h4><p>Awali perjalanan dengan mengingat Allah, memohon keselamatan, dan menjaga niat ibadah. Bacaan lengkap dapat dipelajari bersama pembimbing.</p></div><div class="notice">Konten doa pada mockup ini bersifat ringkas dan perlu ditinjau pembimbing sebelum dipublikasikan.</div>`;
}

function financeV2() {
  const base = legacyJamaah();
  const extra = `<div class="section"><h3>Pencatatan otomatis</h3></div><div class="toggle-row"><div><strong>Deteksi notifikasi transaksi</strong><small>Simulasi notifikasi pembayaran QRIS dari Gojek.</small></div><button class="switch ${state.autoNotif ? 'on' : ''}" role="switch" aria-checked="${state.autoNotif}" aria-label="Deteksi notifikasi transaksi" onclick="state.autoNotif=!state.autoNotif;save();renderKeepScroll()"></button></div><div class="actions"><button onclick="simulateGojekNotification()">🔔 Simulasikan notif Gojek</button><button onclick="go('scan-photo')">▣ Foto struk</button></div><div class="notice" style="margin-top:10px">Notifikasi Android dan pembacaan nominal struk masih disimulasikan. Memilih foto struk langsung menambah catatan uang keluar contoh.</div>`;
  return base.replace('<div class="section"><h3>Transaksi terbaru</h3>', `${extra}<div class="section"><h3>Transaksi terbaru</h3>`);
}
function simulateGojekNotification() {
  if (!state.autoNotif) { toast('Aktifkan deteksi notifikasi dahulu'); return; }
  state.transactions.push({kind:'Keluar',name:'QRIS Gojek · Kopi & Roti',date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}),amount:45000,source:'Notifikasi contoh'});
  save(); renderKeepScroll(); toast('Transaksi QRIS contoh otomatis tercatat');
}
let receiptPreviewUrl = '';
function processReceipt(input) {
  const file = input.files && input.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) { toast('Pilih file gambar struk'); input.value = ''; return; }
  if (receiptPreviewUrl) URL.revokeObjectURL(receiptPreviewUrl);
  receiptPreviewUrl = URL.createObjectURL(file);
  const entry = {id:'receipt-'+Date.now(),kind:'Keluar',name:'Belanja dari foto struk',date:new Date().toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}),amount:45000,source:'Foto struk · simulasi'};
  state.transactions.push(entry);
  state.lastReceiptId = entry.id;
  save(); go('receipt-result'); toast('Uang keluar contoh langsung tercatat');
}
function undoReceipt() {
  const index = state.transactions.findIndex(x => x.id === state.lastReceiptId);
  if (index >= 0) state.transactions.splice(index,1);
  state.lastReceiptId = null;
  save(); go('finance'); toast('Catatan contoh dibatalkan');
}
function scanPhotoV2() {
  return `${shell('Foto Struk','Pilih foto struk pengeluaran Anda.','finance')}<div class="scan-preview">▣<br>Foto struk akan diproses sebagai simulasi</div><div class="field"><label>Pilih foto struk</label><input type="file" accept="image/*" onchange="processReceipt(this)"></div><div class="card"><h4>Alur pencatatan</h4><p>1. Pilih foto struk dari galeri.</p><p>2. Catatan uang keluar contoh langsung dibuat.</p><p>3. Lihat hasil dan batalkan jika perlu.</p></div><div class="notice">Nominal Rp 45.000 adalah data demo. Mockup ini belum membaca angka yang sebenarnya dari foto, dan foto tidak diunggah.</div>`;
}
function receiptResultV2() {
  const entry = state.transactions.find(x => x.id === state.lastReceiptId);
  if (!entry) return `${shell('Hasil Foto Struk','Tidak ada catatan baru.','finance')}`;
  return `${shell('Struk Tercatat','Catatan uang keluar dibuat otomatis.','finance')}<div class="scan-preview">${receiptPreviewUrl ? `<img src="${receiptPreviewUrl}" alt="Foto struk yang dipilih">` : 'Foto tidak disimpan setelah halaman ditutup'}</div><div class="card" style="margin-top:14px"><span class="tag">UANG KELUAR · CONTOH</span><h4>${entry.name}</h4><div class="price">${rupiah(entry.amount)}</div><p>${entry.date} · dari foto struk</p></div><div class="notice">Nilai ini contoh simulasi, bukan hasil pembacaan foto. Pada aplikasi Android nanti nominal harus dibaca dengan OCR lalu diverifikasi.</div><button class="primary wide" onclick="go('finance')">Lihat catatan keuangan</button><button class="show-more" onclick="undoReceipt()">Batalkan catatan contoh</button>`;
}

function profileV2() {
  return `<div class="top"><div><small>Akun Jamaah</small><h2>Profil Saya</h2></div><div class="avatar">⚙</div></div><div class="profile-head"><div class="avatar">${escapeHtml(state.profile.name.slice(0,2).toUpperCase())}</div><strong>${escapeHtml(state.profile.name)}</strong><small>${escapeHtml(state.profile.email)}</small></div><div class="profile-link" onclick="go('edit-profile')"><span>◉</span> Edit profil <span>›</span></div><div class="profile-link" onclick="go('journeys')"><span>✈</span> Perjalanan saya <span>›</span></div><div class="profile-link" onclick="go('savings')"><span>◎</span> Target tabungan <span>›</span></div><div class="profile-link" onclick="go('prayers')"><span>☷</span> Bacaan doa <span>›</span></div><div class="profile-link" onclick="go('finance')"><span>▣</span> Pengaturan pencatatan <span>›</span></div><button class="show-more" onclick="go('login')">Keluar dari mockup</button>`;
}
function editProfileV2() {
  return `${shell('Edit Profil','Gunakan data contoh untuk mencoba formulir.','profile')}<form onsubmit="saveProfile(event)"><div class="field"><label>Nama lengkap</label><input name="name" required value="${escapeHtml(state.profile.name)}"></div><div class="field"><label>Email</label><input name="email" type="email" required value="${escapeHtml(state.profile.email)}"></div><div class="field"><label>Nomor ponsel</label><input name="phone" required value="${escapeHtml(state.profile.phone)}"></div><div class="notice">Data profil contoh tersimpan hanya di browser ini.</div><button class="primary wide">Simpan profil</button></form>`;
}
function saveProfile(event) {
  event.preventDefault();
  const form = new FormData(event.target);
  state.profile = {name:String(form.get('name')).trim(),email:String(form.get('email')).trim(),phone:String(form.get('phone')).trim()};
  save(); go('profile'); toast('Profil contoh diperbarui');
}

enhancedJamaah = function() {
  const page = state.page;
  if (page === 'home') return homeV2();
  if (page === 'programs') return programListV2();
  if (page === 'trip') return tripDetailV2();
  if (page === 'promos') return promosV2();
  if (page === 'news') return newsListV2();
  if (page === 'article') return articleV2();
  if (page === 'journeys') return journeysV3();
  if (page === 'journey-detail') return journeyDetailV3();
  if (page === 'journey-rundown') return journeyRundownV3();
  if (page === 'packing') return packingV2();
  if (page === 'guide') return guideV2();
  if (page === 'guide-detail') return guideDetailV2();
  if (page === 'prayers') return prayersV2();
  if (page === 'finance') return financeV2();
  if (page === 'scan-photo') return scanPhotoV2();
  if (page === 'receipt-result') return receiptResultV2();
  if (page === 'profile') return profileV2();
  if (page === 'edit-profile') return editProfileV2();
  if (page === 'payment') return previousJamaah().replace("onclick=\"go('journeys')\"", "onclick=\"go('journey-detail')\"");
  return previousJamaah();
};

render = function() {
  document.getElementById('mode-jamaah').classList.toggle('active',state.mode === 'jamaah');
  document.getElementById('mode-mutowif').classList.toggle('active',state.mode === 'mutowif');
  const screen = document.getElementById('screen');
  screen.innerHTML = state.mode === 'jamaah' ? enhancedJamaah() : enhancedMutowif();
  const nav = state.mode === 'jamaah'
    ? [['home','⌂','Beranda'],['programs','◈','Program'],['journeys','✈','Perjalanan'],['finance','▣','Keuangan'],['profile','◉','Profil']]
    : [['dashboard','⌂','Beranda'],['schedule','▦','Jadwal'],['group','♧','Jamaah'],['tasks','☑','Tugas']];
  const hide = state.mode === 'jamaah' && ['login','register'].includes(state.page);
  document.getElementById('nav').style.display = hide ? 'none' : 'flex';
  document.getElementById('nav').innerHTML = nav.map(([page,icon,label]) => `<button class="${state.page === page ? 'active' : ''}" onclick="go('${page}')"><b>${icon}</b>${label}</button>`).join('');
  screen.scrollTop = 0;
};
render();
