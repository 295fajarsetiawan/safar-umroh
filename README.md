# Safar — mockup Jamaah, Mutowif, dan Admin Travel

Buka `index.html` untuk meninjau layar Jamaah, Mutowif, dan Admin Travel. Data program, checklist, pembayaran, dan profil adalah contoh yang tersimpan di browser.

Pilih **Admin Travel** untuk membuka dashboard web simulasi. Admin dapat mengedit program, fasilitas, checklist khusus travel, rundown, penugasan Mutowif, banner, diskon, flash sale, berita, pengumuman, status dokumen, dan mencatat pembayaran contoh. Perubahan memakai data mockup yang sama dengan Jamaah dan Mutowif jika dibuka pada browser dan origin yang sama. Login admin hanya simulasi; isi email dan kata sandi contoh minimal 8 karakter.

Mutowif memiliki layar login simulasi. Isi identitas dan kata sandi contoh minimal 8 karakter, lalu buka menu bacaan di Beranda atau Profil. Keuangan operasional dan profil Mutowif memakai data contoh terpisah dari Jamaah.
Pada Keuangan Mutowif, nyalakan deteksi notifikasi untuk mencoba pencatatan QRIS contoh atau pilih foto struk untuk membuat pengeluaran contoh. Mockup belum membaca notifikasi sistem maupun nominal dari foto; foto hanya ditampilkan sementara dan tidak diunggah.

## Mencoba sesi WebRTC

Jalankan server lokal dari folder proyek:

```bash
rtk proxy python3 -m http.server 8765 --bind 127.0.0.1
```

1. Buka `http://127.0.0.1:8765/` di dua tab pada browser dan profil yang sama.
2. Di tab pertama, pilih **Aplikasi Mutowif**, masuk dengan data contoh, lalu buka **Jadwal** → **Detail rombongan** → **Buka sesi live**. Izinkan kamera dan mikrofon jika browser meminta.
3. Di tab kedua, pilih **Aplikasi Jamaah**, masuk dengan data contoh, ikuti program yang sama, lalu buka **Perjalanan Saya** → **Detail perjalanan** → **Gabung sesi live**.
4. Mutowif dapat menutup ruang. Tombol bergabung Jamaah akan kembali tidak aktif.

Demo ini memakai `BroadcastChannel` untuk signaling dan `RTCPeerConnection` untuk media antartab pada satu origin. Untuk sesi antarperangkat dan rombongan nyata, aplikasi memerlukan signaling melalui backend, autentikasi peserta, serta STUN/TURN atau SFU. Izin kamera dan mikrofon hanya diminta ketika tombol buka/gabung diklik.

## Data Al-Qur’an

Modul Al-Qur’an memakai data lokal dari [QuranJSON](https://github.com/penggguna/QuranJSON): 114 surah, teks Arab, dan terjemahan Indonesia per ayat. Data diringkas ke `assets/quran-id.js`; teks lisensi sumber disertakan di `assets/QURANJSON-LICENSE.txt`. Konten perlu diverifikasi oleh penanggung jawab materi agama sebelum aplikasi diterbitkan.
