// Modul bacaan lokal. Data Arab dan terjemahan berasal dari QuranJSON (lihat lisensi di assets/).
const quranSurahs = (window.SAFAR_QURAN && window.SAFAR_QURAN.surahs) || [];
const prayerCatalog = [
  {title:'Doa kebaikan dunia dan akhirat',subtitle:'Memohon kebaikan dan perlindungan',refs:[[2,201]],icon:'✦'},
  {title:'Doa perjalanan',subtitle:'Mengingat Allah saat menaiki kendaraan',refs:[[43,13],[43,14]],icon:'✈'},
  {title:'Doa memohon ampun',subtitle:'Memohon rahmat dan pengampunan',refs:[[7,23]],icon:'☪'},
  {title:'Doa untuk orang tua',subtitle:'Memohon ampun bagi keluarga',refs:[[14,41]],icon:'♡'}
];
if (!state.selectedSurah) state.selectedSurah = 1;
if (!state.quranFontSize) state.quranFontSize = 25;
if (state.prayerIndex === undefined) state.prayerIndex = 0;

function quranVerse(surahNumber,verseNumber) {
  const surah=quranSurahs.find(x=>x.number===surahNumber);
  return surah && surah.verses.find(x=>x.number===verseNumber);
}
function openSurah(number) { state.selectedSurah=number; save(); go('quran-detail'); }
function openPrayer(index) { state.prayerIndex=index; save(); go('prayer-detail'); }
function setQuranFontSize(delta) {
  state.quranFontSize=Math.max(21,Math.min(34,state.quranFontSize+delta));
  save();renderKeepScroll();
}
function filterSurahs(query) {
  const term=query.trim().toLocaleLowerCase('id-ID');
  document.querySelectorAll('.surah-row').forEach(row => {
    row.hidden=!row.dataset.search.includes(term);
  });
}
function verseCard(verse) {
  return `<article class="verse-card"><div class="verse-number">${verse.number}</div><p class="verse-arabic" lang="ar" dir="rtl" style="font-size:${state.quranFontSize}px">${escapeHtml(verse.arabic)}</p><div class="verse-translation"><span>Terjemahan Indonesia</span><p>${escapeHtml(verse.indonesian)}</p></div></article>`;
}
function quranListV4() {
  return `<div class="top"><div><small>Bacaan ibadah</small><h2>Al-Qur’an</h2></div><div class="avatar">☪</div></div><div class="quran-hero"><span>114 SURAH · 6.236 AYAT</span><strong>Baca Al-Qur’an dan terjemahannya</strong><small>Terjemahan Indonesia tampil pada setiap ayat.</small></div><div class="field"><label>Cari surah</label><input type="search" placeholder="Nama atau nomor surah" oninput="filterSurahs(this.value)"></div><div class="surah-list">${quranSurahs.map(s => `<button class="surah-row" data-search="${escapeHtml(`${s.number} ${s.name} ${s.meaning}`.toLocaleLowerCase('id-ID'))}" onclick="openSurah(${s.number})"><span class="surah-number">${s.number}</span><span class="surah-text"><strong>${escapeHtml(s.name)}</strong><small>${escapeHtml(s.meaning)} · ${s.verseCount} ayat</small></span><span class="surah-arabic" lang="ar">${escapeHtml(s.arabicName)}</span></button>`).join('')}</div><p class="quran-source">Sumber data: QuranJSON. Teks dan terjemahan perlu diverifikasi sebelum aplikasi diterbitkan.</p>`;
}
function quranDetailV4() {
  const surah=quranSurahs.find(x=>x.number===state.selectedSurah);
  if (!surah) return `${shell('Al-Qur’an','Data surah tidak tersedia.','quran')}`;
  return `${shell(surah.name,`${surah.meaning} · ${surah.verseCount} ayat · ${surah.type}`,'quran')}<div class="quran-toolbar"><span>${surah.number} / 114</span><div><button onclick="setQuranFontSize(-2)" aria-label="Kecilkan teks Arab">A−</button><button onclick="setQuranFontSize(2)" aria-label="Besarkan teks Arab">A+</button></div></div>${surah.verses.map(verseCard).join('')}<div class="quran-nav"><button ${surah.number===1?'disabled':''} onclick="openSurah(${surah.number-1})">← Sebelumnya</button><button ${surah.number===114?'disabled':''} onclick="openSurah(${surah.number+1})">Berikutnya →</button></div><p class="quran-source">Terjemahan Indonesia: QuranJSON. Periksa kembali dengan sumber rujukan sebelum digunakan sebagai materi resmi.</p>`;
}
function prayerListV4() {
  return `<div class="top"><div><small>Bacaan pilihan</small><h2>Kumpulan Doa</h2></div><div class="avatar">☷</div></div><p class="subtitle">Pilih doa untuk membaca teks Arab, terjemahan Indonesia, dan rujukan ayat.</p>${prayerCatalog.map((item,i) => `<button class="prayer-row" onclick="openPrayer(${i})"><span class="prayer-icon">${item.icon}</span><span><strong>${item.title}</strong><small>${item.subtitle}</small></span><span class="prayer-arrow">›</span></button>`).join('')}<div class="notice" style="margin-top:15px">Bacaan diambil dari ayat Al-Qur’an. Konsultasikan panduan ibadah dengan pembimbing.</div>`;
}
function prayerDetailV4() {
  const item=prayerCatalog[state.prayerIndex] || prayerCatalog[0];
  return `${shell(item.title,item.subtitle,'prayers')}<div class="quran-hero prayer-hero"><span>DOA PILIHAN</span><strong>${item.title}</strong><small>Arab dan terjemahan per ayat</small></div>${item.refs.map(([surahNumber,verseNumber]) => {
    const verse=quranVerse(surahNumber,verseNumber);
    if(!verse)return '';
    const surah=quranSurahs.find(x=>x.number===surahNumber);
    return `<div class="prayer-reference">${surah.name} · ayat ${verseNumber}</div>${verseCard(verse)}`;
  }).join('')}<button class="show-more" onclick="openSurah(${item.refs[0][0]})">Baca surah lengkap →</button>`;
}

const oldHomeV4=homeV2;
homeV2=function() {
  return oldHomeV4().replace('<button onclick="go(\'promos\')"><b>✦</b><span>Promo</span></button>', '<button onclick="go(\'quran\')"><b>☪</b><span>Al-Qur’an</span></button><button onclick="go(\'promos\')"><b>✦</b><span>Promo</span></button>');
};
const oldGuideV4=guideV2;
guideV2=function() {
  return oldGuideV4()+`<div class="guide-card" onclick="go('quran')"><div class="symbol">☪</div><div><strong>Al-Qur’an</strong><small>114 surah dengan terjemahan Indonesia</small></div><span style="margin-left:auto">›</span></div>`;
};
const oldProfileV4=profileV2;
profileV2=function() {
  return oldProfileV4().replace('<div class="profile-link" onclick="go(\'prayers\')">', '<div class="profile-link" onclick="go(\'quran\')"><span>☪</span> Al-Qur’an <span>›</span></div><div class="profile-link" onclick="go(\'prayers\')">');
};
prayersV2=prayerListV4;

const oldJamaahV4=enhancedJamaah;
enhancedJamaah=function() {
  if(state.page==='prayer-detail')return prayerDetailV4();
  if(state.page==='quran')return quranListV4();
  if(state.page==='quran-detail')return quranDetailV4();
  return oldJamaahV4();
};
render();
