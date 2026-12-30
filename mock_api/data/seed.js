'use strict';

function createInitialData() {
  const users = {
    jamaah: {
      id: 'usr-jamaah-01',
      role: 'jamaah',
      name: 'Jamaah Safar',
      email: 'jamaah@goumroh.example',
      phone: '0812-3456-7890',
      avatarInitial: 'JS'
    },
    mutowif: {
      id: 'usr-mutowif-01',
      role: 'mutowif',
      name: 'Ustadz Ahmad Fadli',
      email: 'mutowif@goumroh.example',
      phone: '0811-2233-4455',
      avatarInitial: 'AF'
    }
  };

  const travels = [
    {
      id: 'safar',
      name: 'Safar Amanah Tour & Travel',
      initial: 'SA',
      city: 'Jakarta Selatan',
      license: 'PPIU Kemenag No. U.148/2024',
      rating: 4.9,
      departuresCount: 1240,
      sinceYear: 2018,
      phone: '021-5550-1448',
      summary: 'Penyelenggara Umroh & Haji Khusus dengan fokus pendampingan ibadah yang tenang, transparan, dan terintegrasi aplikasi jamaah.',
      highlights: [
        'Pendampingan Mutowif bersertifikat & sesi live audio/video',
        'Update dokumen, visa, dan jadwal keberangkatan langsung di aplikasi',
        'Hotel dekat Masjidil Haram & Masjid Nabawi sesuai ketentuan paket',
        'Tim layanan jamaah 24 jam selama berada di Tanah Suci'
      ]
    },
    {
      id: 'haramain',
      name: 'Al-Haramain Premier Travel',
      initial: 'HP',
      city: 'Bandung',
      license: 'PPIU Kemenag No. U.292/2023',
      rating: 4.8,
      departuresCount: 890,
      sinceYear: 2019,
      phone: '022-5550-2027',
      summary: 'Spesialis perjalanan Umroh Plus wisata halal mancanegara dan rombongan keluarga dengan itinerary terukur.',
      highlights: [
        'Rute penerbangan langsung & transit nyaman bersama tour leader',
        'Kartu jamaah digital & info hotel real-time untuk seluruh rombongan',
        'Manasik hybrid online + offline sebelum hari keberangkatan',
        'Transparansi cicilan dan riwayat pembayaran di aplikasi'
      ]
    }
  ];

  const programs = [
    {
      id: 1,
      travelId: 'safar',
      type: 'Umroh',
      name: 'Umroh Ramadhan 1448 H',
      departureDate: '2027-02-18',
      departureLabel: '18 Feb 2027',
      durationDays: 12,
      priceAmount: 34900000,
      slotsRemaining: 8,
      slotsLabel: 'Sisa 8 kursi',
      images: ['/assets/makkah.jpg', '/assets/madinah.jpg'],
      description: 'Perjalanan Umroh Ramadhan 1448 H dengan pendamping Mutowif, manasik, dan agenda ibadah yang disusun agar jamaah dapat mempersiapkan diri dengan tenang.',
      facilities: [
        'Tiket penerbangan PP dan bagasi 30 kg',
        'Hotel bintang 5 dekat Masjidil Haram & Nabawi',
        'Transportasi bus AC eksekutif selama program',
        'Pendamping Mutowif bersertifikat & sesi live',
        'Manasik, perlengkapan ibadah, dan kartu jamaah digital'
      ],
      mutowif: { id: 'mtw-1', name: 'Ustadz Ahmad Fadli', role: 'Mutowif utama', initial: 'AF' },
      logistics: {
        kloter: 'Kloter SFR-RMD-01',
        bus: 'Bus 02 · Rombongan A',
        airline: 'Saudia Airlines',
        flightOut: 'SV 817 · CGK → JED',
        flightBack: 'SV 816 · MED → CGK',
        baggage: '30 kg bagasi + 7 kg kabin',
        hotelMakkah: 'Pullman Zamzam Makkah (★5)',
        hotelMakkahDist: '±150 m ke pelataran Masjidil Haram',
        hotelMadinah: 'Anwar Al Madinah Mövenpick (★5)',
        hotelMadinahDist: '±100 m ke gerbang Masjid Nabawi',
        roomType: 'Quad / 4 jamaah per kamar',
        meetingPoint: 'Lobi Utama Hotel & Pintu King Fahd (Gate 79)'
      }
    },
    {
      id: 2,
      travelId: 'haramain',
      type: 'Umroh',
      name: 'Umroh Plus Turki',
      departureDate: '2027-04-12',
      departureLabel: '12 Apr 2027',
      durationDays: 15,
      priceAmount: 42500000,
      slotsRemaining: 12,
      slotsLabel: 'Sisa 12 kursi',
      images: ['/assets/madinah.jpg', '/assets/makkah.jpg'],
      description: 'Program Umroh Plus wisata sejarah Islam Istanbul & Bursa bersama tour leader dan Mutowif berpengalaman.',
      facilities: [
        'Tiket Turkish Airlines PP + city tour Istanbul',
        'Hotel bintang 5 di Makkah, Madinah, dan Istanbul',
        'Transportasi rombongan & makan 3x sehari',
        'Pendamping Mutowif & tour leader',
        'Manasik dan perlengkapan lengkap'
      ],
      mutowif: { id: 'mtw-2', name: 'Ustadz Rafi Maulana', role: 'Mutowif pendamping', initial: 'RM' },
      logistics: {
        kloter: 'Kloter HPM-TRK-04',
        bus: 'Bus 01 · Grup Turki',
        airline: 'Turkish Airlines',
        flightOut: 'TK 57 · CGK → IST → JED',
        flightBack: 'TK 95 · MED → IST → CGK',
        baggage: '30 kg bagasi + 8 kg kabin',
        hotelMakkah: 'Swissôtel Al Maqam (★5)',
        hotelMakkahDist: '±120 m ke Masjidil Haram',
        hotelMadinah: 'Pullman Zamzam Madina (★5)',
        hotelMadinahDist: '±150 m ke Masjid Nabawi',
        roomType: 'Triple / 3 jamaah per kamar',
        meetingPoint: 'Titik Kumpul Lobi Hotel & Area Payung 12 Nabawi'
      }
    },
    {
      id: 3,
      travelId: 'safar',
      type: 'Haji',
      name: 'Haji Khusus 1448 H',
      departureDate: '2027-05-15',
      departureLabel: 'Estimasi Mei 2027',
      durationDays: 26,
      priceAmount: 0,
      slotsRemaining: 6,
      slotsLabel: 'Pendaftaran dibuka',
      images: ['/assets/mina.jpg', '/assets/makkah.jpg'],
      description: 'Program Haji Khusus dengan pendampingan persiapan, perjalanan, maktab VIP, dan bimbingan ibadah intensif.',
      facilities: [
        'Kuota resmi Haji Khusus & maktab VIP',
        'Hotel bintang 5 ring 1 Makkah & Madinah',
        'Bimbingan manasik intensif & Mutowif senior',
        'Layanan kesehatan & tim operasional 24 jam'
      ],
      mutowif: { id: 'mtw-3', name: 'Ustadz Hasan Basri', role: 'Pembimbing rombongan', initial: 'HB' },
      logistics: {
        kloter: 'Kloter SFR-HAJ-01',
        bus: 'Bus 01 · Haji Khusus',
        airline: 'Garuda Indonesia',
        flightOut: 'GA 980 · CGK → JED',
        flightBack: 'GA 981 · MED → CGK',
        baggage: '35 kg bagasi + 7 kg kabin',
        hotelMakkah: 'Fairmont Makkah Clock Royal (★5)',
        hotelMakkahDist: 'Akses langsung Masjidil Haram',
        hotelMadinah: 'Oberoi Madinah (★5)',
        hotelMadinahDist: '±80 m ke Masjid Nabawi',
        roomType: 'Double / 2 jamaah per kamar',
        meetingPoint: 'Posko Maktab & Lobi Hotel Rombongan'
      }
    },
    {
      id: 4,
      travelId: 'safar',
      type: 'Umroh',
      name: 'Umroh Tema Kurban',
      departureDate: '2027-06-20',
      departureLabel: '20 Jun 2027',
      durationDays: 11,
      priceAmount: 32900000,
      slotsRemaining: 10,
      slotsLabel: 'Sisa 10 kursi',
      images: ['/assets/makkah.jpg', '/assets/mina.jpg'],
      description: 'Perjalanan Umroh bertema Kurban dengan agenda kajian, ziarah Makkah-Madinah, dan bimbingan ibadah harian.',
      facilities: [
        'Tiket penerbangan PP & bagasi 30 kg',
        'Hotel bintang 4/5 strategis',
        'Transportasi rombongan & konsumsi penuh',
        'Pendamping Mutowif & manasik'
      ],
      mutowif: { id: 'mtw-1', name: 'Ustadz Ahmad Fadli', role: 'Mutowif utama', initial: 'AF' },
      logistics: {
        kloter: 'Kloter SFR-KRB-02',
        bus: 'Bus 03 · Rombongan Kurban',
        airline: 'Saudia Airlines',
        flightOut: 'SV 819 · CGK → JED',
        flightBack: 'SV 818 · MED → CGK',
        baggage: '30 kg bagasi + 7 kg kabin',
        hotelMakkah: 'Makkah Towers (★5)',
        hotelMakkahDist: '±180 m ke Masjidil Haram',
        hotelMadinah: 'Dallah Taibah Hotel (★4)',
        hotelMadinahDist: '±140 m ke Masjid Nabawi',
        roomType: 'Quad / 4 jamaah per kamar',
        meetingPoint: 'Lobi Hotel & Pintu Marwah'
      }
    },
    {
      id: 5,
      travelId: 'haramain',
      type: 'Umroh',
      name: 'Umroh Reguler Madinah',
      departureDate: '2027-08-08',
      departureLabel: '8 Agu 2027',
      durationDays: 10,
      priceAmount: 29900000,
      slotsRemaining: 15,
      slotsLabel: 'Sisa 15 kursi',
      images: ['/assets/madinah.jpg', '/assets/makkah.jpg'],
      description: 'Perjalanan Umroh Reguler dengan jadwal nyaman, mengawali ibadah di Madinah dan bimbingan Mutowif sepanjang perjalanan.',
      facilities: [
        'Tiket penerbangan PP & bagasi 25 kg',
        'Hotel bintang 4 dekat Masjidil Haram & Nabawi',
        'Transportasi bus AC & makan 3x sehari',
        'Pendamping Mutowif & manasik'
      ],
      mutowif: { id: 'mtw-2', name: 'Ustadz Rafi Maulana', role: 'Mutowif pendamping', initial: 'RM' },
      logistics: {
        kloter: 'Kloter HPM-REG-06',
        bus: 'Bus 02 · Reguler Madinah',
        airline: 'Lion Air Direct',
        flightOut: 'JT 110 · CGK → MED',
        flightBack: 'JT 111 · JED → CGK',
        baggage: '25 kg bagasi + 7 kg kabin',
        hotelMakkah: 'Emaar Grand Hotel (★4)',
        hotelMakkahDist: '±450 m ke Masjidil Haram',
        hotelMadinah: 'Concorde Dar Al Khair (★4)',
        hotelMadinahDist: '±200 m ke Masjid Nabawi',
        roomType: 'Quad / 4 jamaah per kamar',
        meetingPoint: 'Lobi Utama Hotel & Gate 25 Nabawi'
      }
    }
  ];

  const flashSaleItems = [
    { programId: 1, theme: 'Tema Ramadan', badgeLabel: 'Hemat Rp 1 Jt' },
    { programId: 4, theme: 'Tema Kurban', badgeLabel: 'Kuota Terbatas' },
    { programId: 2, theme: 'Plus Turki', badgeLabel: 'Favorit Keluarga' }
  ];

  const defaultReviews = [
    { id: 'rev-1', author: 'Rina A.', rating: 5, period: 'Alumni · 2026', comment: 'Informasi jadwal mudah diikuti dan pendampingan Mutowif sangat membantu persiapan.' },
    { id: 'rev-2', author: 'Yusuf M.', rating: 5, period: 'Alumni · 2026', comment: 'Checklist, kartu jamaah digital, dan info hotel membuat perjalanan jauh lebih tenang.' }
  ];

  const reviewsByProgram = {
    1: defaultReviews,
    2: [
      { id: 'rev-201', author: 'Dewi K.', rating: 5, period: 'Alumni · 2026', comment: 'Rute Istanbul dan Bursa sangat teratur, hotel dekat masjid.' },
      ...defaultReviews.slice(1)
    ],
    3: defaultReviews,
    4: defaultReviews,
    5: [
      { id: 'rev-501', author: 'Hendra P.', rating: 5, period: 'Alumni · 2026', comment: 'Cocok untuk jamaah pemula, jadwal ibadah santai dan terarah.' }
    ]
  };

  const jamaahFeatures = [
    { id: 'eid', icon: 'id_card', title: 'Kartu Jamaah Digital (E-ID)', description: 'Identitas kloter, nomor bus, hotel Makkah & Madinah, QR rombongan, dan kontak darurat.' },
    { id: 'docs', icon: 'description', title: 'Tracker Dokumen & Visa', description: 'Pantau kelengkapan KTP, Paspor, Vaksin, Visa Umroh, hingga E-Tiket dalam satu layar.' },
    { id: 'logistics', icon: 'flight', title: 'Info Penerbangan & Hotel', description: 'Rincian maskapai, nomor flight, bagasi, lokasi hotel, dan estimasi jarak ke masjid.' },
    { id: 'packing', icon: 'checklist', title: 'Checklist Persiapan Khusus', description: 'Daftar perlengkapan umum ditambah checklist khusus dari travel penyelenggara.' },
    { id: 'rundown', icon: 'calendar', title: 'Rundown Harian & Pengumuman', description: 'Jadwal kegiatan harian, titik kumpul, serta pembaruan pengumuman langsung dari travel.' },
    { id: 'live', icon: 'live_tv', title: 'Bimbingan Live Mutowif (WebRTC)', description: 'Gabung sesi audio/video langsung bersama Mutowif saat manasik maupun di Tanah Suci.' },
    { id: 'payment', icon: 'payments', title: 'Pembayaran Cicilan & Riwayat', description: 'Bayar bertahap atau lunas, pantau potongan promo, dan simpan riwayat pembayaran.' },
    { id: 'worship', icon: 'mosque', title: 'Panduan Ibadah & Tombol SOS', description: 'Akses cepat Tuntunan, Doa, Al-Qur’an, serta tombol bantuan darurat ke Mutowif.' }
  ];

  const banners = [
    { id: 'bnr-1', title: 'Promo Umroh Ramadhan', subtitle: 'Potongan Rp 1.000.000 pendaftar awal', imageUrl: '/assets/makkah.jpg', targetProgramId: 1, promoCode: 'RAMADHAN1JT' },
    { id: 'bnr-2', title: 'Umroh Plus Turki', subtitle: '15 hari bersama Turkish Airlines', imageUrl: '/assets/madinah.jpg', targetProgramId: 2, promoCode: 'TURKI750' },
    { id: 'bnr-3', title: 'Umroh Tema Kurban', subtitle: 'Kuota terbatas bulan Juni 2027', imageUrl: '/assets/mina.jpg', targetProgramId: 4, promoCode: 'KURBAN500' }
  ];

  const promos = [
    { code: 'RAMADHAN1JT', title: 'Ramadan lebih hemat', discountAmount: 1000000, programId: 1, active: true },
    { code: 'TURKI750', title: 'Umroh Plus Turki', discountAmount: 750000, programId: 2, active: true },
    { code: 'KURBAN500', title: 'Tema Kurban', discountAmount: 500000, programId: 4, active: true }
  ];

  const articles = [
    { id: 'art-1', kind: 'Informasi', title: 'Panduan persiapan dokumen sebelum berangkat Umroh', publishedDate: '2026-12-24', imageUrl: '/assets/madinah.jpg', body: 'Siapkan paspor, identitas, dan dokumen kesehatan lebih awal. Periksa kembali nama dan masa berlaku dokumen bersama petugas sebelum keberangkatan.' },
    { id: 'art-2', kind: 'Promo', title: 'Diskon pendaftaran Umroh Ramadhan untuk periode awal', publishedDate: '2026-12-22', imageUrl: '/assets/makkah.jpg', body: 'Potongan Rp 1.000.000 bagi jamaah yang mendaftar program Umroh Ramadhan menggunakan kode RAMADHAN1JT.' },
    { id: 'art-3', kind: 'Berita', title: 'Manasik bersama untuk jamaah keberangkatan Februari', publishedDate: '2026-12-20', imageUrl: '/assets/mina.jpg', body: 'Sesi manasik membantu jamaah memahami rangkaian ibadah dan persiapan perjalanan.' }
  ];

  const announcement = {
    id: 'ann-1',
    message: 'Manasik akbar rombongan Februari dilaksanakan 7 hari sebelum keberangkatan. Pastikan paspor sudah diunggah.',
    updatedAt: '2026-12-28T01:00:00Z'
  };

  const banks = [
    { code: 'BSI', name: 'Bank Syariah Indonesia', vaPrefix: '9001' },
    { code: 'BCA', name: 'Bank Central Asia', vaPrefix: '3901' },
    { code: 'MANDIRI', name: 'Bank Mandiri', vaPrefix: '8801' },
    { code: 'BNI', name: 'Bank Negara Indonesia', vaPrefix: '8201' },
    { code: 'BRI', name: 'Bank Rakyat Indonesia', vaPrefix: '2620' },
    { code: 'PERMATA', name: 'Bank Permata', vaPrefix: '8528' }
  ];

  const generalChecklist = [
    { id: 'gen-1', label: 'Paspor dan dokumen identitas', source: 'Umum', completed: true },
    { id: 'gen-2', label: 'Tiket dan jadwal perjalanan', source: 'Umum', completed: false },
    { id: 'gen-3', label: 'Pakaian ihram / perlengkapan ibadah', source: 'Umum', completed: true },
    { id: 'gen-4', label: 'Obat pribadi & vitamin', source: 'Umum', completed: false },
    { id: 'gen-5', label: 'Pengisi daya dan adaptor universal', source: 'Umum', completed: false },
    { id: 'gen-6', label: 'Kontak darurat keluarga & travel', source: 'Umum', completed: true }
  ];

  const travelChecklists = {
    1: [
      { id: 'trv-1-1', label: 'Bukti ikut manasik Ramadan', source: 'Travel', completed: false },
      { id: 'trv-1-2', label: 'Form kesehatan dari travel', source: 'Travel', completed: false },
      { id: 'trv-1-3', label: 'Ukuran seragam rombongan', source: 'Travel', completed: true }
    ],
    2: [
      { id: 'trv-2-1', label: 'Bukti ikut manasik Plus Turki', source: 'Travel', completed: false },
      { id: 'trv-2-2', label: 'Dokumen tambahan rute Turki', source: 'Travel', completed: false }
    ],
    3: [
      { id: 'trv-3-1', label: 'Bukti ikut manasik Haji', source: 'Travel', completed: false },
      { id: 'trv-3-2', label: 'Form kesehatan dari travel', source: 'Travel', completed: false }
    ],
    4: [
      { id: 'trv-4-1', label: 'Bukti ikut manasik tema Kurban', source: 'Travel', completed: false },
      { id: 'trv-4-2', label: 'Ukuran seragam rombongan', source: 'Travel', completed: false }
    ],
    5: [
      { id: 'trv-5-1', label: 'Bukti ikut manasik reguler', source: 'Travel', completed: false },
      { id: 'trv-5-2', label: 'Salinan paspor untuk travel', source: 'Travel', completed: false }
    ]
  };

  const docsByProgram = {
    1: [
      { key: 'ktp', label: 'KTP / Identitas Diri', hint: 'Unggah foto KTP yang jelas', selfUpload: true, status: 'verified' },
      { key: 'paspor', label: 'Paspor (min. berlaku 6 bln)', hint: 'Halaman biodata paspor aktif', selfUpload: true, status: 'pending' },
      { key: 'vaksin', label: 'Sertifikat Vaksin Meningitis', hint: 'Buku kuning / sertifikat resmi', selfUpload: true, status: 'pending' },
      { key: 'foto', label: 'Pas Foto 4x6 Latar Putih', hint: 'Untuk keperluan visa & kartu jamaah', selfUpload: true, status: 'uploaded' },
      { key: 'visa', label: 'Visa Umroh / Haji', hint: 'Diproses & diterbitkan oleh travel', selfUpload: false, status: 'processing' },
      { key: 'tiket', label: 'E-Tiket & Boarding Info', hint: 'Tersedia H-7 sebelum keberangkatan', selfUpload: false, status: 'processing' }
    ]
  };

  const rundownsByProgram = {
    1: [
      { day: 1, dateLabel: '18 Feb 2027', time: '08:00', title: 'Kumpul di Bandara Soekarno-Hatta', description: 'Terminal 3 Internasional, pembagian paspor & boarding pass.' },
      { day: 1, dateLabel: '18 Feb 2027', time: '14:00', title: 'Penerbangan menuju Jeddah (SV 817)', description: 'Persiapan miqat sesuai arahan Mutowif.' },
      { day: 2, dateLabel: '19 Feb 2027', time: '06:00', title: 'Tiba di Makkah & Check-in Hotel', description: 'Istirahat singkat, dilanjutkan Umroh pertama bersama Mutowif.' }
    ]
  };

  const enrolledProgramIds = [1];
  const appliedPromoByProgram = { 1: 'RAMADHAN1JT' };
  const paymentsByProgram = {
    1: [
      { id: 'pay-101', programId: 1, amount: 8500000, plan: 'cicilan', method: 'Virtual Account', bankCode: 'BSI', paidAt: '2026-12-20T09:15:00Z', status: 'paid' }
    ]
  };
  const sosByProgram = {};
  const liveSessions = {
    1: { programId: 1, isOpen: false, roomCode: 'LIVE-SFR-1', hostName: 'Ustadz Ahmad Fadli', updatedAt: '2026-12-28T01:00:00Z' }
  };

  const transactions = {
    jamaah: [
      { id: 'trx-j-1', scope: 'jamaah', kind: 'in', title: 'Setoran tabungan awal', amount: 2500000, date: '2026-12-10', source: 'Manual' },
      { id: 'trx-j-2', scope: 'jamaah', kind: 'out', title: 'Perlengkapan ibadah', amount: 350000, date: '2026-12-12', source: 'Manual' }
    ],
    mutowif: [
      { id: 'trx-m-1', scope: 'mutowif', kind: 'in', title: 'Uang operasional perjalanan', amount: 1500000, date: '2026-12-15', source: 'Transfer Travel' },
      { id: 'trx-m-2', scope: 'mutowif', kind: 'out', title: 'Transport koordinasi', amount: 125000, date: '2026-12-16', source: 'Manual' }
    ]
  };

  const savings = [
    { id: 'sav-1', name: 'Tabungan Umroh Ramadhan', targetAmount: 34900000, currentAmount: 8500000 }
  ];

  const worshipGuides = [
    { id: 'gd-1', title: 'Persiapan & Niat Ihram', icon: 'ihram', summary: 'Pelajari niat, larangan ihram, dan titik miqat sesuai bimbingan Mutowif.' },
    { id: 'gd-2', title: 'Tawaf', icon: 'tawaf', summary: '7 putaran mengelilingi Ka’bah dimulai dari arah Hajar Aswad dengan menjaga kekhusyukan.' },
    { id: 'gd-3', title: 'Sa’i', icon: 'sai', summary: 'Berjalan 7 kali antara Bukit Shafa dan Marwah sembari memperbanyak doa dan zikir.' },
    { id: 'gd-4', title: 'Tahallul', icon: 'tahallul', summary: 'Mencukur atau memotong sebagian rambut sebagai penutup rangkaian ibadah Umroh.' }
  ];

  const prayers = [
    { id: 'pr-1', title: 'Doa Kebaikan Dunia & Akhirat', subtitle: 'QS. Al-Baqarah: 201', arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ', translation: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat dan lindungilah kami dari azab neraka.' },
    { id: 'pr-2', title: 'Doa Perjalanan', subtitle: 'QS. Az-Zukhruf: 13–14', arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ', translation: 'Maha Suci Allah yang telah menundukkan semua ini bagi kami padahal kami sebelumnya tidak mampu menguasainya.' }
  ];

  const groupMembers = {
    1: [
      { id: 'mem-1', name: 'Ahmad Fauzi', initial: 'AF', docs: { ktp: true, paspor: true, vaksin: true, emergency: true } },
      { id: 'mem-2', name: 'Siti Aminah', initial: 'SA', docs: { ktp: true, paspor: false, vaksin: true, emergency: false } },
      { id: 'mem-3', name: 'Nur Hidayah', initial: 'NH', docs: { ktp: true, paspor: false, vaksin: true, emergency: false } },
      { id: 'mem-4', name: 'Budi Santoso', initial: 'BS', docs: { ktp: true, paspor: true, vaksin: true, emergency: true } }
    ]
  };

  const mutowifTasks = [
    { id: 'tsk-1', title: 'Verifikasi kelengkapan paspor rombongan', dueLabel: 'Hari ini', completed: false },
    { id: 'tsk-2', title: 'Konfirmasi jadwal briefing manasik', dueLabel: 'Besok', completed: true },
    { id: 'tsk-3', title: 'Uji ruang live WebRTC sebelum keberangkatan', dueLabel: 'H-3', completed: false }
  ];

  return {
    users, travels, programs, flashSaleItems, reviewsByProgram, jamaahFeatures, banners, promos, articles,
    announcement, banks, generalChecklist, travelChecklists, docsByProgram,
    rundownsByProgram, enrolledProgramIds, appliedPromoByProgram,
    paymentsByProgram, sosByProgram, liveSessions, transactions, savings,
    worshipGuides, prayers, groupMembers, mutowifTasks
  };
}

module.exports = { createInitialData };
