// Lapisan v8: Profil Travel, Preview Fitur Jamaah pada Detail Paket, dan Pusat Fitur Aktif pada Detail Perjalanan.
const travelProfilesV8 = {
  safar: {
    id: 'safar',
    name: 'Safar Amanah Tour & Travel',
    initial: 'SA',
    city: 'Jakarta Selatan',
    license: 'PPIU Kemenag No. U.148/2024 (contoh)',
    rating: '4.9',
    departures: '1.240+ jamaah',
    since: 'Sejak 2018',
    phone: '021-5550-1448 (contoh)',
    summary: 'Penyelenggara Umroh & Haji Khusus dengan fokus pendampingan ibadah yang tenang, transparan, dan terintegrasi aplikasi jamaah.',
    highlights: [
      'Pendampingan Mutowif bersertifikat & sesi live audio/video',
      'Update dokumen, visa, dan jadwal keberangkatan langsung di aplikasi',
      'Hotel dekat Masjidil Haram & Masjid Nabawi sesuai ketentuan paket',
      'Tim layanan jamaah 24 jam selama berada di Tanah Suci'
    ]
  },
  haramain: {
    id: 'haramain',
    name: 'Al-Haramain Premier Travel',
    initial: 'HP',
    city: 'Bandung',
    license: 'PPIU Kemenag No. U.292/2023 (contoh)',
    rating: '4.8',
    departures: '890+ jamaah',
    since: 'Sejak 2019',
    phone: '022-5550-2027 (contoh)',
    summary: 'Spesialis perjalanan Umroh Plus wisata halal mancanegara dan rombongan keluarga dengan itinerary terukur.',
    highlights: [
      'Rute penerbangan langsung & transit nyaman bersama tour leader',
      'Kartu jamaah digital & info hotel real-time untuk seluruh rombongan',
      'Manasik hybrid online + offline sebelum hari keberangkatan',
      'Transparansi cicilan dan riwayat pembayaran di aplikasi'
    ]
  }
};

const tripTravelMapV8 = { 1: 'safar', 2: 'haramain', 3: 'safar', 4: 'safar', 5: 'haramain' };

const tripLogisticsV8 = {
  1: {
    kloter: 'Kloter SFR-RMD-01',
    bus: 'Bus 02 · Rombongan A',
    airline: 'Saudia Airlines (contoh)',
    flightOut: 'SV 817 · CGK → JED',
    flightBack: 'SV 816 · MED → CGK',
    baggage: '30 kg bagasi + 7 kg kabin',
    hotelMakkah: 'Pullman Zamzam Makkah (contoh · ★5)',
    hotelMakkahDist: '±150 m ke pelataran Masjidil Haram',
    hotelMadinah: 'Anwar Al Madinah Mövenpick (contoh · ★5)',
    hotelMadinahDist: '±100 m ke gerbang Masjid Nabawi',
    roomType: 'Quad / 4 jamaah per kamar (dapat upgrade)',
    meetingPoint: 'Lobi Utama Hotel & Pintu King Fahd (Gate 79)'
  },
  2: {
    kloter: 'Kloter HPM-TRK-04',
    bus: 'Bus 01 · Grup Turki',
    airline: 'Turkish Airlines (contoh)',
    flightOut: 'TK 57 · CGK → IST → JED',
    flightBack: 'TK 95 · MED → IST → CGK',
    baggage: '30 kg bagasi + 8 kg kabin',
    hotelMakkah: 'Swissôtel Al Maqam (contoh · ★5)',
    hotelMakkahDist: '±120 m ke Masjidil Haram',
    hotelMadinah: 'Pullman Zamzam Madina (contoh · ★5)',
    hotelMadinahDist: '±150 m ke Masjid Nabawi',
    roomType: 'Triple / 3 jamaah per kamar',
    meetingPoint: 'Titik Kumpul Lobi Hotel & Area Payung 12 Nabawi'
  },
  3: {
    kloter: 'Kloter SFR-HAJ-01',
    bus: 'Bus 01 · Haji Khusus',
    airline: 'Garuda Indonesia (contoh)',
    flightOut: 'GA 980 · CGK → JED',
    flightBack: 'GA 981 · MED → CGK',
    baggage: '35 kg bagasi + 7 kg kabin',
    hotelMakkah: 'Fairmont Makkah Clock Royal (contoh · ★5)',
    hotelMakkahDist: 'Akses langsung Masjidil Haram',
    hotelMadinah: 'Oberoi Madinah (contoh · ★5)',
    hotelMadinahDist: '±80 m ke Masjid Nabawi',
    roomType: 'Double / 2 jamaah per kamar',
    meetingPoint: 'Posko Maktab & Lobi Hotel Rombongan'
  },
  4: {
    kloter: 'Kloter SFR-KRB-02',
    bus: 'Bus 03 · Rombongan Kurban',
    airline: 'Saudia Airlines (contoh)',
    flightOut: 'SV 819 · CGK → JED',
    flightBack: 'SV 818 · MED → CGK',
    baggage: '30 kg bagasi + 7 kg kabin',
    hotelMakkah: 'Makkah Towers (contoh · ★5)',
    hotelMakkahDist: '±180 m ke Masjidil Haram',
    hotelMadinah: 'Dallah Taibah Hotel (contoh · ★4)',
    hotelMadinahDist: '±140 m ke Masjid Nabawi',
    roomType: 'Quad / 4 jamaah per kamar',
    meetingPoint: 'Lobi Hotel & Pintu Marwah'
  },
  5: {
    kloter: 'Kloter HPM-REG-06',
    bus: 'Bus 02 · Reguler Madinah',
    airline: 'Lion Air Direct (contoh)',
    flightOut: 'JT 110 · CGK → MED',
    flightBack: 'JT 111 · JED → CGK',
    baggage: '25 kg bagasi + 7 kg kabin',
    hotelMakkah: 'Emaar Grand Hotel (contoh · ★4)',
    hotelMakkahDist: '±450 m ke Masjidil Haram',
    hotelMadinah: 'Concorde Dar Al Khair (contoh · ★4)',
    hotelMadinahDist: '±200 m ke Masjid Nabawi',
    roomType: 'Quad / 4 jamaah per kamar',
    meetingPoint: 'Lobi Utama Hotel & Gate 25 Nabawi'
  }
};

const jamaahDocTemplatesV8 = [
  { key: 'ktp', label: 'KTP / Identitas Diri', hint: 'Unggah foto KTP yang jelas', selfUpload: true },
  { key: 'paspor', label: 'Paspor (masa berlaku min. 6 bln)', hint: 'Halaman biodata paspor aktif', selfUpload: true },
  { key: 'vaksin', label: 'Sertifikat Vaksin Meningitis', hint: 'Buku kuning / sertifikat resmi', selfUpload: true },
  { key: 'foto', label: 'Pas Foto 4x6 Latar Putih', hint: 'Untuk keperluan visa & kartu jamaah', selfUpload: true },
  { key: 'visa', label: 'Visa Umroh / Haji', hint: 'Diproses & diterbitkan oleh travel', selfUpload: false },
  { key: 'tiket', label: 'E-Tiket & Boarding Info', hint: 'Tersedia H-7 sebelum keberangkatan', selfUpload: false }
];

const jamaahFeatureCatalogV8 = [
  { id: 'eid', icon: '🪪', title: 'Kartu Jamaah Digital (E-ID)', desc: 'Identitas kloter, nomor bus, hotel Makkah & Madinah, QR rombongan, dan kontak darurat.', page: 'journey-id-card' },
  { id: 'docs', icon: '📄', title: 'Tracker Dokumen & Visa', desc: 'Pantau kelengkapan KTP, Paspor, Vaksin, Visa Umroh, hingga E-Tiket dalam satu layar.', page: 'journey-docs' },
  { id: 'logistics', icon: '✈', title: 'Info Penerbangan & Hotel', desc: 'Rincian maskapai, nomor flight, bagasi, lokasi hotel, dan estimasi jarak ke masjid.', page: 'journey-logistics' },
  { id: 'packing', icon: '☑', title: 'Checklist Persiapan Khusus', desc: 'Daftar perlengkapan umum ditambah checklist khusus dari travel penyelenggara.', page: 'packing' },
  { id: 'rundown', icon: '▦', title: 'Rundown Harian & Pengumuman', desc: 'Jadwal kegiatan harian, titik kumpul, serta pembaruan pengumuman langsung dari travel.', page: 'journey-rundown' },
  { id: 'live', icon: '◉', title: 'Bimbingan Live Mutowif (WebRTC)', desc: 'Gabung sesi audio/video langsung bersama Mutowif saat manasik maupun di Tanah Suci.', page: 'journey-detail' },
  { id: 'payment', icon: '▣', title: 'Pembayaran Cicilan & Riwayat', desc: 'Bayar bertahap atau lunas, pantau potongan promo, dan simpan riwayat pembayaran.', page: 'payment' },
  { id: 'worship', icon: '☪', title: 'Panduan Ibadah & Tombol SOS', desc: 'Akses cepat Tuntunan, Doa, Al-Qur’an, serta tombol bantuan darurat ke Mutowif.', page: 'guide' }
];

if (!state.jamaahDocs) state.jamaahDocs = {};
if (!state.sosActive) state.sosActive = {};
if (!state.selectedTravelId) state.selectedTravelId = 'safar';

function getTravelForTripV8(tripId) {
  const key = tripTravelMapV8[tripId] || 'safar';
  return travelProfilesV8[key] || travelProfilesV8.safar;
}
function getLogisticsForTripV8(tripId) {
  return tripLogisticsV8[tripId] || {
    kloter: `Kloter SFR-0${tripId}`,
    bus: 'Bus 01 · Rombongan Utama',
    airline: 'Maskapai terjadwal (contoh)',
    flightOut: 'CGK → JED (mengikuti jadwal resmi)',
    flightBack: 'MED → CGK (mengikuti jadwal resmi)',
    baggage: '30 kg bagasi + 7 kg kabin',
    hotelMakkah: 'Hotel bintang 4/5 area Masjidil Haram (contoh)',
    hotelMakkahDist: 'Estimasi dekat area masjid',
    hotelMadinah: 'Hotel bintang 4/5 area Masjid Nabawi (contoh)',
    hotelMadinahDist: 'Estimasi dekat area masjid',
    roomType: 'Quad / sesuai pilihan paket',
    meetingPoint: 'Lobi Utama Hotel Rombongan'
  };
}
function getDocStateV8(tripId) {
  const saved = state.jamaahDocs[tripId] || {};
  return { ktp: true, paspor: false, vaksin: false, foto: false, visa: false, tiket: false, ...saved };
}
function toggleJamaahDocV8(tripId, docKey) {
  const current = getDocStateV8(tripId);
  current[docKey] = !current[docKey];
  state.jamaahDocs[tripId] = current;
  save();
  renderKeepScroll();
  toast(current[docKey] ? 'Dokumen ditandai siap (simulasi)' : 'Status dokumen dikembalikan');
}
function journeyReadinessV8(tripId) {
  const t = trips.find(x => x.id === tripId) || trips[0];
  const docs = getDocStateV8(tripId);
  const docDone = jamaahDocTemplatesV8.filter(d => docs[d.key]).length;
  const docTotal = jamaahDocTemplatesV8.length;

  const generalDone = completedCount(packingItems, 'global');
  const travelList = travelPacking[tripId] || [];
  const travelDone = completedCount(travelList, `travel-${tripId}`);
  const packDone = generalDone + travelDone;
  const packTotal = packingItems.length + travelList.length;

  const totalCost = Math.max(0, tripAmount(t) - promoAmount(tripId));
  const payRatio = totalCost > 0 ? Math.min(1, paid(tripId) / totalCost) : 1;
  const overall = Math.round(((docDone / docTotal) * 0.35 + (packTotal ? packDone / packTotal : 1) * 0.35 + payRatio * 0.30) * 100);
  return { docDone, docTotal, packDone, packTotal, totalCost, payRatio, overall };
}
function openTravelDetailV8(travelId, backPage) {
  state.selectedTravelId = travelId;
  state.travelBackPage = backPage || state.page;
  save();
  go('travel-detail');
}
function openUnlockedFeatureV8(tripId, page) {
  state.selectedTrip = tripId;
  save();
  go(page);
}
function copyJamaahCodeV8(code) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(() => toast('Kode jamaah disalin')).catch(() => toast(code));
  } else {
    toast(code);
  }
}
function triggerSosV8(tripId) {
  state.sosActive[tripId] = !state.sosActive[tripId];
  save();
  renderKeepScroll();
  toast(state.sosActive[tripId] ? 'Sinyal bantuan contoh dikirim ke Mutowif' : 'Status bantuan darurat ditutup');
}

// Alur setelah klik "Ikuti program": langsung buka Detail Perjalanan agar UX fitur aktif langsung terasa.
const previousJoinTripV8 = joinTrip;
joinTrip = function(id) {
  if (state.adminArchivedTripIds && state.adminArchivedTripIds.includes(id)) {
    toast('Program tidak tersedia');
    return;
  }
  const alreadyJoined = state.joined.includes(id);
  if (!alreadyJoined) {
    state.joined.push(id);
  }
  state.selectedTrip = id;
  save();
  go('journey-detail');
  toast(alreadyJoined ? 'Membuka detail perjalanan Anda' : 'Paket diambil! Semua fitur jamaah kini aktif');
};

// Override Detail Paket Umroh & Travel
const previousTripDetailV8 = tripDetailV2;
tripDetailV2 = function() {
  const t = trips.find(x => x.id === state.selectedTrip) || trips[0];
  const travel = getTravelForTripV8(t.id);
  const log = getLogisticsForTripV8(t.id);
  const enrolled = state.joined.includes(t.id);
  const tabs = ['Deskripsi', 'Fasilitas', 'Fitur Jamaah', 'Review'];
  if (!tabs.includes(state.detailTab)) state.detailTab = 'Deskripsi';

  let content = '';
  if (state.detailTab === 'Deskripsi') {
    content = `<div class="card"><h4>Tentang perjalanan</h4><p style="font-size:12px;line-height:1.7">${escapeHtml(t.description)}</p><p>📅 Keberangkatan: ${escapeHtml(t.date)} · Durasi: ${escapeHtml(t.days)}</p><p>✈ Maskapai contoh: ${escapeHtml(log.airline)}</p><p>🏨 Makkah: ${escapeHtml(log.hotelMakkah)}</p><p>👥 Ketersediaan: ${escapeHtml(t.slots)}</p></div>
      <div class="desc-highlight-box"><strong>✨ Yang otomatis aktif setelah Anda ambil paket ini</strong><p>• Kartu Jamaah Digital (E-ID), QR rombongan & kontak darurat</p><p>• Tracker Dokumen & Visa, Info Hotel/Flight, serta Checklist khusus travel</p><p>• Bimbingan Live Mutowif (WebRTC), Rundown harian & Pengumuman travel</p><button class="link" style="margin-top:6px" onclick="setDetailTab('Fitur Jamaah')">Lihat semua ${jamaahFeatureCatalogV8.length} fitur jamaah →</button></div>`;
  } else if (state.detailTab === 'Fasilitas') {
    content = `<div class="card"><h4>Fasilitas program</h4>${t.facilities.map(f => `<p>✓ ${escapeHtml(f)}</p>`).join('')}<p style="margin-top:12px">Rincian final mengikuti ketentuan paket penyelenggara.</p></div>`;
  } else if (state.detailTab === 'Fitur Jamaah') {
    content = `<div class="notice">${enrolled ? 'Anda sudah terdaftar di paket ini. Ketuk fitur di bawah untuk langsung membukanya.' : 'Berikut fitur digital yang otomatis terbuka di menu Perjalanan Saya begitu Anda mengambil paket ini.'}</div>
      <div class="feature-preview-list">${jamaahFeatureCatalogV8.map(f => `<div class="feature-preview-item ${enrolled ? 'is-active' : ''}" ${enrolled ? `onclick="openUnlockedFeatureV8(${t.id},'${f.page}')"` : ''}><div class="feature-icon-box">${f.icon}</div><div class="feature-preview-body"><strong>${escapeHtml(f.title)}</strong><p>${escapeHtml(f.desc)}</p><span class="feature-status-pill ${enrolled ? 'active' : ''}">${enrolled ? '✓ Aktif · Buka →' : '🔒 Terbuka setelah daftar'}</span></div></div>`).join('')}</div>`;
  } else if (state.detailTab === 'Review') {
    content = `<div class="notice">Ulasan berikut adalah contoh tampilan dari alumni perjalanan.</div><div class="review"><strong>★★★★★ · Rina A.</strong><small>Alumni perjalanan · contoh</small><p>Informasi jadwal mudah diikuti dan pendampingan membantu persiapan.</p></div><div class="review"><strong>★★★★★ · Yusuf M.</strong><small>Alumni perjalanan · contoh</small><p>Checklist, kartu jamaah digital, dan info hotel membuat perjalanan jauh lebih tenang.</p></div>`;
  }

  const enrolledBanner = enrolled
    ? `<div class="enrolled-banner"><div class="row"><span class="enrolled-badge">✓ Anda terdaftar di paket ini</span><small style="color:#d6efe1">${escapeHtml(log.kloter)}</small></div><h4>Semua fitur perjalanan sudah aktif</h4><p>Kelola dokumen, kartu jamaah, jadwal, hingga sesi live Mutowif dari Detail Perjalanan.</p><div class="enrolled-actions"><button class="btn-light" onclick="openJourney(${t.id})">Detail Perjalanan →</button><button class="btn-ghost" onclick="openUnlockedFeatureV8(${t.id},'journey-id-card')">🪪 Kartu Jamaah</button></div></div>`
    : '';

  const travelCard = `<div class="travel-mini-card" onclick="openTravelDetailV8('${travel.id}','trip')"><div class="travel-logo">${escapeHtml(travel.initial)}</div><div><strong>${escapeHtml(travel.name)}</strong><small>★ ${travel.rating} · ${escapeHtml(travel.departures)} · ${escapeHtml(travel.city)}</small><span class="travel-verified">✓ ${escapeHtml(travel.license)}</span></div><span class="journey-arrow">›</span></div>`;

  return `${shell(t.name, 'Detail program, travel & fitur jamaah', 'programs')}
    ${enrolledBanner}
    <div class="detail-gallery">${t.images.map((image, i) => `<img src="${image}" alt="Galeri ${escapeHtml(t.name)} ${i + 1}">`).join('')}</div>
    <div class="row" style="margin-top:12px"><span class="tag">${escapeHtml(t.type)}</span><small class="muted">${escapeHtml(t.slots)}</small></div>
    <h2 style="font-size:21px;margin:10px 0 5px">${escapeHtml(t.name)}</h2>
    <div class="row"><span class="price">${escapeHtml(t.price)}</span><small class="muted">${escapeHtml(t.days)}</small></div>
    ${travelCard}
    ${discounts.some(d => d.tripId === t.id && !(state.adminArchivedDiscountCodes || []).includes(d.code)) ? `<div class="notice" style="margin-top:10px">Ada promo untuk program ini. <button class="link" onclick="go('promos')">Lihat diskon →</button></div>` : ''}
    <div class="detail-tabs">${tabs.map(x => `<button class="${state.detailTab === x ? 'active' : ''}" onclick="setDetailTab('${x}')">${x}</button>`).join('')}</div>
    ${content}
    <button class="primary wide" onclick="joinTrip(${t.id})">${enrolled ? 'Buka Detail Perjalanan Saya →' : 'Ikuti program & aktifkan fitur'}</button>`;
};

// Layar Detail Travel Penyelenggara
function travelDetailV8() {
  const travel = travelProfilesV8[state.selectedTravelId] || travelProfilesV8.safar;
  const back = state.travelBackPage || 'programs';
  const relatedTrips = (typeof activeTripsV7 === 'function' ? activeTripsV7() : trips).filter(t => getTravelForTripV8(t.id).id === travel.id);
  return `${shell('Profil Travel', 'Penyelenggara perjalanan ibadah', back)}
    <div class="travel-hero">
      <span class="enrolled-badge">✓ ${escapeHtml(travel.license)}</span>
      <h3>${escapeHtml(travel.name)}</h3>
      <p>${escapeHtml(travel.summary)}</p>
      <div class="travel-stats">
        <div><strong>★ ${travel.rating}</strong><small>Rating alumni</small></div>
        <div><strong>${escapeHtml(travel.departures)}</strong><small>Tercatat contoh</small></div>
        <div><strong>${escapeHtml(travel.since)}</strong><small>${escapeHtml(travel.city)}</small></div>
      </div>
    </div>
    <div class="section"><h3>Keunggulan layanan jamaah</h3></div>
    <div class="card">${travel.highlights.map(h => `<p>✓ ${escapeHtml(h)}</p>`).join('')}</div>
    <div class="section"><h3>Layanan & kontak travel</h3></div>
    <div class="card">
      <p>📞 Pusat bantuan: <strong>${escapeHtml(travel.phone)}</strong></p>
      <p>📍 Kantor contoh: ${escapeHtml(travel.city)}</p>
      <button class="outline" onclick="toast('Simulasi: membuka chat CS ${escapeHtml(travel.name)}')">💬 Hubungi CS Travel</button>
    </div>
    <div class="section"><h3>Program dari travel ini</h3></div>
    <div class="two-grid">${relatedTrips.map(programTile).join('')}</div>`;
}

// Override Detail Perjalanan: Pusat Fitur Aktif untuk Jamaah Terdaftar
const previousJourneyDetailV8 = journeyDetailV3;
journeyDetailV3 = function() {
  const t = trips.find(x => x.id === state.selectedTrip);
  if (!t || !state.joined.includes(t.id)) {
    return `${shell('Detail Perjalanan', 'Program belum diikuti.', 'journeys')}<button class="primary wide" onclick="go('programs')">Lihat program</button>`;
  }
  const guide = mutowifByTrip[t.id] || { name: 'Ustadz Ahmad Fadli', role: 'Mutowif utama', initial: 'AF' };
  const travel = getTravelForTripV8(t.id);
  const log = getLogisticsForTripV8(t.id);
  const ready = journeyReadinessV8(t.id);
  const remaining = due(t.id);
  const sosOn = !!state.sosActive[t.id];

  return `${shell('Detail Perjalanan', t.name, 'journeys')}
    <img src="${t.images[0]}" alt="Foto ${escapeHtml(t.name)}" class="journey-hero">
    <div class="readiness-card">
      <div class="row"><span class="readiness-kloter">✓ TERDAFTAR · ${escapeHtml(log.kloter)}</span><strong style="font-size:13px">${ready.overall}% siap</strong></div>
      <h4>${escapeHtml(t.name)}</h4>
      <p class="readiness-meta">📅 ${escapeHtml(t.date)} · ${escapeHtml(t.days)} · ${escapeHtml(travel.name)}</p>
      <div class="readiness-bar"><span style="width:${ready.overall}%"></span></div>
      <div class="readiness-pills">
        <span>📄 Dokumen ${ready.docDone}/${ready.docTotal}</span>
        <span>☑ Checklist ${ready.packDone}/${ready.packTotal}</span>
        <span>▣ ${ready.totalCost ? (remaining ? 'Cicilan aktif' : 'Lunas') : 'Info admin'}</span>
      </div>
    </div>
    <div class="travel-mini-card" onclick="openTravelDetailV8('${travel.id}','journey-detail')">
      <div class="travel-logo">${escapeHtml(travel.initial)}</div>
      <div><strong>${escapeHtml(travel.name)}</strong><small>${escapeHtml(log.bus)} · ${escapeHtml(log.airline)}</small></div>
      <span class="journey-arrow">›</span>
    </div>
    ${state.adminNotice ? `<div class="section"><h3>Pengumuman terbaru travel</h3></div><div class="notice">📢 ${escapeHtml(state.adminNotice)}${state.adminNoticeDate ? `<br><small class="muted">Diperbarui ${escapeHtml(state.adminNoticeDate)}</small>` : ''}</div>` : ''}
    <div class="section"><h3>Fitur jamaah Anda</h3><span class="tag">Aktif</span></div>
    <div class="feature-hub-grid">
      <button class="feature-hub-tile" onclick="go('journey-id-card')">
        <div class="feature-hub-top"><span class="feature-hub-icon">🪪</span><span class="feature-hub-badge">E-ID</span></div>
        <strong>Kartu Jamaah</strong>
        <small>QR rombongan, kloter & kontak darurat</small>
      </button>
      <button class="feature-hub-tile" onclick="go('journey-docs')">
        <div class="feature-hub-top"><span class="feature-hub-icon">📄</span><span class="feature-hub-badge ${ready.docDone < ready.docTotal ? 'warn' : ''}">${ready.docDone}/${ready.docTotal} siap</span></div>
        <strong>Dokumen & Visa</strong>
        <small>KTP, paspor, vaksin, visa & e-tiket</small>
      </button>
      <button class="feature-hub-tile" onclick="go('journey-logistics')">
        <div class="feature-hub-top"><span class="feature-hub-icon">✈</span><span class="feature-hub-badge">Info</span></div>
        <strong>Flight & Hotel</strong>
        <small>Maskapai, hotel Makkah & Madinah</small>
      </button>
      <button class="feature-hub-tile" onclick="go('packing')">
        <div class="feature-hub-top"><span class="feature-hub-icon">☑</span><span class="feature-hub-badge ${ready.packDone < ready.packTotal ? 'warn' : ''}">${ready.packDone}/${ready.packTotal}</span></div>
        <strong>Checklist</strong>
        <small>Perlengkapan umum & khusus travel</small>
      </button>
      <button class="feature-hub-tile" onclick="go('journey-rundown')">
        <div class="feature-hub-top"><span class="feature-hub-icon">▦</span><span class="feature-hub-badge">Agenda</span></div>
        <strong>Rundown Harian</strong>
        <small>Jadwal ibadah & titik kumpul</small>
      </button>
      <button class="feature-hub-tile" onclick="go('payment')">
        <div class="feature-hub-top"><span class="feature-hub-icon">▣</span><span class="feature-hub-badge ${remaining > 0 ? 'warn' : ''}">${ready.totalCost ? (remaining > 0 ? 'Cicilan' : 'Lunas') : 'Admin'}</span></div>
        <strong>Pembayaran</strong>
        <small>${ready.totalCost ? (remaining > 0 ? 'Sisa ' + rupiah(remaining) : 'Pembayaran lunas') : 'Konfirmasi admin'}</small>
      </button>
    </div>
    <div class="section"><h3>Pendamping ibadah di Tanah Suci</h3></div>
    <div class="worship-strip">
      <button onclick="go('guide')"><b>☪</b>Tuntunan</button>
      <button onclick="go('prayers')"><b>☷</b>Doa</button>
      <button onclick="go('quran')"><b>۞</b>Al-Qur’an</button>
    </div>
    <div class="section"><h3>Rincian pembayaran</h3></div>
    ${tripAmount(t) ? `<div class="card"><div class="row"><span class="muted">Biaya program</span><strong>${rupiah(tripAmount(t) - promoAmount(t.id))}</strong></div><div class="row" style="margin-top:9px"><span class="muted">Sudah dibayar</span><strong class="green">${rupiah(paid(t.id))}</strong></div><div class="progress"><span style="width:${Math.min(100, paid(t.id) / Math.max(1, tripAmount(t) - promoAmount(t.id)) * 100)}%"></span></div><p>Sisa tagihan: ${rupiah(remaining)}</p><button class="outline" onclick="go('payment')">${remaining ? 'Bayar / lihat rincian' : 'Lihat riwayat pembayaran'} →</button></div>` : `<div class="card"><p>Biaya dan cara pembayaran akan dikonfirmasi admin.</p></div>`}
    <div class="section"><h3>Mutowif & bantuan rombongan</h3></div>
    <div class="card mutowif-card"><div class="avatar">${escapeHtml(guide.initial)}</div><div><strong>${escapeHtml(guide.name)}</strong><small>${escapeHtml(guide.role)} · ${escapeHtml(log.bus)}</small></div></div>
    <div class="sos-card">
      <div class="row"><span class="tag warn">BANTUAN CEPAT</span><small class="muted">Simulasi darurat</small></div>
      <h4>${sosOn ? 'Sinyal bantuan aktif (contoh)' : 'Terpisah dari rombongan?'}</h4>
      <p>${sosOn ? `Mutowif (${escapeHtml(guide.name)}) menerima lokasi contoh Anda. Menuju titik kumpul: <strong>${escapeHtml(log.meetingPoint)}</strong>.` : `Kirim notifikasi cepat ke Mutowif dan tampilkan titik kumpul rombongan (${escapeHtml(log.meetingPoint)}).`}</p>
      <button class="sos-btn ${sosOn ? 'sent' : ''}" onclick="triggerSosV8(${t.id})">${sosOn ? '✓ Tandai sudah bersama rombongan' : '🆘 Kirim sinyal bantuan ke Mutowif'}</button>
    </div>
    ${liveCardJamaah()}`;
};

// Sub-layar 1: Kartu Jamaah Digital (E-ID)
function journeyIdCardV8() {
  const t = trips.find(x => x.id === state.selectedTrip) || trips[0];
  const travel = getTravelForTripV8(t.id);
  const log = getLogisticsForTripV8(t.id);
  const guide = mutowifByTrip[t.id] || { name: 'Ustadz Ahmad Fadli', role: 'Mutowif utama' };
  const jamaahCode = `SFR-2027-0${t.id}4`;

  return `${shell('Kartu Jamaah Digital', 'Tunjukkan saat check-in bandara, hotel, atau koordinasi rombongan.', 'journey-detail')}
    <div class="eid-card">
      <div class="eid-head">
        <div class="eid-brand">safar.<small>KARTU JAMAAH DIGITAL</small></div>
        <span class="eid-chip">${escapeHtml(log.kloter)}</span>
      </div>
      <p class="eid-name">${escapeHtml(state.profile.name)}</p>
      <p class="eid-code">ID JAMAAH: ${jamaahCode} · ${escapeHtml(t.type.toUpperCase())}</p>
      <div class="eid-grid">
        <div><small>Program</small><strong>${escapeHtml(t.name)}</strong></div>
        <div><small>Keberangkatan</small><strong>${escapeHtml(t.date)}</strong></div>
        <div><small>Rombongan</small><strong>${escapeHtml(log.bus)}</strong></div>
        <div><small>Mutowif</small><strong>${escapeHtml(guide.name)}</strong></div>
        <div><small>Hotel Makkah</small><strong>${escapeHtml(log.hotelMakkah.split('(')[0].trim())}</strong></div>
        <div><small>Hotel Madinah</small><strong>${escapeHtml(log.hotelMadinah.split('(')[0].trim())}</strong></div>
      </div>
      <div class="eid-qr-wrap">
        <svg viewBox="0 0 64 64" aria-label="QR Code contoh jamaah">
          <rect width="64" height="64" rx="6" fill="#f3faf5"/>
          <rect x="6" y="6" width="16" height="16" fill="#145945"/><rect x="9" y="9" width="10" height="10" fill="#fff"/><rect x="12" y="12" width="4" height="4" fill="#145945"/>
          <rect x="42" y="6" width="16" height="16" fill="#145945"/><rect x="45" y="9" width="10" height="10" fill="#fff"/><rect x="48" y="12" width="4" height="4" fill="#145945"/>
          <rect x="6" y="42" width="16" height="16" fill="#145945"/><rect x="9" y="45" width="10" height="10" fill="#fff"/><rect x="12" y="48" width="4" height="4" fill="#145945"/>
          <rect x="27" y="8" width="4" height="4" fill="#145945"/><rect x="33" y="12" width="5" height="5" fill="#145945"/><rect x="26" y="20" width="6" height="4" fill="#145945"/>
          <rect x="10" y="28" width="8" height="4" fill="#145945"/><rect x="24" y="28" width="12" height="6" fill="#145945"/><rect x="42" y="28" width="6" height="6" fill="#145945"/><rect x="52" y="30" width="6" height="4" fill="#145945"/>
          <rect x="28" y="40" width="6" height="6" fill="#145945"/><rect x="38" y="42" width="8" height="4" fill="#145945"/><rect x="50" y="42" width="8" height="8" fill="#145945"/>
          <rect x="28" y="50" width="10" height="6" fill="#145945"/><rect x="42" y="52" width="6" height="6" fill="#145945"/>
        </svg>
        <div>
          <strong>QR Absensi & Identitas</strong>
          <small>Dipindai Mutowif saat boarding bus & kumpul rombongan (tampilan contoh).</small>
        </div>
      </div>
    </div>
    <div class="card" style="margin-top:12px">
      <h4>Kontak darurat rombongan</h4>
      <p>🏢 ${escapeHtml(travel.name)}: <strong>${escapeHtml(travel.phone)}</strong></p>
      <p>📍 Titik kumpul darurat: ${escapeHtml(log.meetingPoint)}</p>
      <button class="outline" onclick="copyJamaahCodeV8('${jamaahCode}')">▢ Salin kode jamaah</button>
    </div>`;
}

// Sub-layar 2: Tracker Dokumen & Visa
function journeyDocsV8() {
  const t = trips.find(x => x.id === state.selectedTrip) || trips[0];
  const docs = getDocStateV8(t.id);
  const done = jamaahDocTemplatesV8.filter(d => docs[d.key]).length;
  const total = jamaahDocTemplatesV8.length;

  return `${shell('Dokumen & Visa', t.name, 'journey-detail')}
    <div class="card">
      <div class="row"><strong>Kelengkapan berkas Anda</strong><span class="tag">${done}/${total} siap</span></div>
      <div class="progress"><span style="width:${Math.round(done / total * 100)}%"></span></div>
      <p>Tandai dokumen pribadi yang sudah disiapkan. Status Visa & E-Tiket diperbarui oleh travel.</p>
    </div>
    <div class="section"><h3>Daftar dokumen perjalanan</h3></div>
    ${jamaahDocTemplatesV8.map(d => {
      const isDone = !!docs[d.key];
      const badgeText = d.selfUpload ? (isDone ? 'Terkirim · Contoh' : 'Belum diunggah') : (isDone ? 'Terbit' : 'Diproses travel');
      return `<div class="doc-row">
        <div class="doc-status-dot ${isDone ? 'done' : d.selfUpload ? '' : 'process'}">${isDone ? '✓' : d.selfUpload ? '•' : '◷'}</div>
        <div class="doc-row-body">
          <strong>${escapeHtml(d.label)}</strong>
          <small>${escapeHtml(d.hint)} · ${badgeText}</small>
        </div>
        ${d.selfUpload
          ? `<button class="doc-action-btn ${isDone ? 'done' : ''}" onclick="toggleJamaahDocV8(${t.id},'${d.key}')">${isDone ? 'Batalkan' : 'Tandai siap'}</button>`
          : `<span class="feature-status-pill">Travel</span>`}
      </div>`;
    }).join('')}
    <div class="notice" style="margin-top:12px">Status dokumen di layar ini tersimpan sementara di browser dan langsung mempengaruhi progres kesiapan di Detail Perjalanan.</div>`;
}

// Sub-layar 3: Info Penerbangan, Hotel & Travel
function journeyLogisticsV8() {
  const t = trips.find(x => x.id === state.selectedTrip) || trips[0];
  const log = getLogisticsForTripV8(t.id);
  const travel = getTravelForTripV8(t.id);

  return `${shell('Penerbangan & Hotel', t.name + ' · ' + log.kloter, 'journey-detail')}
    <div class="section"><h3>Informasi penerbangan</h3></div>
    <div class="card">
      <span class="tag">${escapeHtml(log.airline)}</span>
      <div class="logistics-route">
        <div><small>Berangkat</small><strong>${escapeHtml(log.flightOut)}</strong></div>
        <span class="logistics-arrow">✈</span>
      </div>
      <div class="logistics-route" style="margin-bottom:8px">
        <div><small>Kepulangan</small><strong>${escapeHtml(log.flightBack)}</strong></div>
        <span class="logistics-arrow">↩</span>
      </div>
      <p>🧳 Bagasi: ${escapeHtml(log.baggage)}</p>
      <p>🚌 Rombongan darat: ${escapeHtml(log.bus)}</p>
    </div>
    <div class="section"><h3>Akomodasi hotel</h3></div>
    <div class="card">
      <div class="hotel-item">
        <span class="tag">MAKKAH</span>
        <strong style="margin-top:6px">${escapeHtml(log.hotelMakkah)}</strong>
        <small>📍 ${escapeHtml(log.hotelMakkahDist)}</small>
      </div>
      <div class="hotel-item">
        <span class="tag">MADINAH</span>
        <strong style="margin-top:6px">${escapeHtml(log.hotelMadinah)}</strong>
        <small>📍 ${escapeHtml(log.hotelMadinahDist)}</small>
      </div>
      <div class="hotel-item">
        <strong>Tipe kamar & titik kumpul</strong>
        <small>🛏 ${escapeHtml(log.roomType)}</small>
        <small>📌 Titik kumpul: ${escapeHtml(log.meetingPoint)}</small>
      </div>
    </div>
    <div class="section"><h3>Travel penyelenggara</h3></div>
    <div class="travel-mini-card" onclick="openTravelDetailV8('${travel.id}','journey-logistics')">
      <div class="travel-logo">${escapeHtml(travel.initial)}</div>
      <div><strong>${escapeHtml(travel.name)}</strong><small>${escapeHtml(travel.license)}</small></div>
      <span class="journey-arrow">›</span>
    </div>
    <div class="notice" style="margin-top:10px">Nomor penerbangan, nama hotel, dan kamar adalah data contoh mockup. Jadwal final mengikuti konfirmasi resmi travel.</div>`;
}

// Daftarkan layar baru ke router enhancedJamaah
const previousJamaahV8 = enhancedJamaah;
enhancedJamaah = function() {
  const p = state.page;
  if (p === 'travel-detail') return travelDetailV8();
  if (p === 'journey-id-card') return journeyIdCardV8();
  if (p === 'journey-docs') return journeyDocsV8();
  if (p === 'journey-logistics') return journeyLogisticsV8();
  return previousJamaahV8();
};

render();
