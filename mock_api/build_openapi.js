'use strict';

const fs = require('fs');
const path = require('path');

const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const jsonContent = (schema) => ({ 'application/json': { schema } });
const okResp = (description, schema, isList = false) => ({
  description,
  content: jsonContent({
    type: 'object',
    required: ['message', 'error', 'data'],
    properties: {
      message: { type: 'string' },
      error: { type: 'string', nullable: true },
      data: schema,
      ...(isList ? { pagination: ref('PaginationMeta') } : {})
    }
  })
});

const openapiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Go Umroh & Mutowif API',
    version: '1.0.0',
    description: 'Kontrak OpenAPI 3.0.3 untuk aplikasi Flutter Go Umroh (Jamaah), Go Umroh Mutowif, dan Travel. Digunakan untuk codegen model Flutter dan integrasi langsung ke backend.'
  },
  servers: [
    { url: 'http://127.0.0.1:4010', description: 'Local Interactive Mock API Server (GET/POST/PUT/PATCH)' },
    { url: 'https://295fajarsetiawan.github.io/safar-umroh/mock_api', description: 'GitHub Pages Static Mock JSON (GET *.json)' }
  ],
  tags: [
    { name: 'Auth' },
    { name: 'Content' },
    { name: 'Travels' },
    { name: 'Programs' },
    { name: 'Journeys' },
    { name: 'Payments' },
    { name: 'Finance' },
    { name: 'Worship' },
    { name: 'Mutowif' },
    { name: 'LiveSession' }
  ],
  paths: {
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        operationId: 'login',
        summary: 'Login Jamaah atau Mutowif',
        requestBody: { required: true, content: jsonContent(ref('LoginRequest')) },
        responses: { '200': okResp('Berhasil login', ref('AuthResponse')) }
      }
    },
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        operationId: 'register',
        summary: 'Registrasi akun Jamaah baru',
        requestBody: { required: true, content: jsonContent(ref('RegisterRequest')) },
        responses: { '201': okResp('Akun berhasil dibuat', ref('AuthResponse')) }
      }
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        operationId: 'getCurrentUser',
        summary: 'Ambil profil pengguna aktif',
        parameters: [{ name: 'role', in: 'query', schema: { type: 'string', enum: ['jamaah', 'mutowif'] } }],
        responses: { '200': okResp('Profil pengguna', ref('UserProfile')) }
      },
      put: {
        tags: ['Auth'],
        operationId: 'updateCurrentUser',
        summary: 'Perbarui profil pengguna aktif',
        requestBody: { required: true, content: jsonContent(ref('UpdateProfileRequest')) },
        responses: { '200': okResp('Profil diperbarui', ref('UserProfile')) }
      }
    },
    '/api/v1/auth/refresh': {
      post: {
        tags: ['Auth'],
        operationId: 'refreshToken',
        summary: 'Perbarui access token menggunakan refresh token',
        requestBody: { required: true, content: jsonContent({ type: 'object', properties: { refreshToken: { type: 'string' } } }) },
        responses: { '200': okResp('Token diperbarui', { type: 'object', properties: { accessToken: { type: 'string' }, refreshToken: { type: 'string' } } }) }
      }
    },
    '/api/v1/auth/logout': {
      post: {
        tags: ['Auth'],
        operationId: 'logout',
        summary: 'Keluar dari sesi aktif',
        responses: { '200': okResp('Berhasil keluar', { type: 'object', properties: { loggedOut: { type: 'boolean' } } }) }
      }
    },
    '/api/v1/home/flash-sale': {
      get: {
        tags: ['Content'],
        operationId: 'getFlashSale',
        summary: 'Daftar program flash sale beranda',
        responses: { '200': okResp('Daftar flash sale', { type: 'array', items: { type: 'object' } }, true) }
      }
    },
    '/api/v1/home/banners': {
      get: {
        tags: ['Content'],
        operationId: 'getHomeBanners',
        summary: 'Daftar banner promo beranda',
        responses: { '200': okResp('Daftar banner', { type: 'array', items: ref('BannerItem') }) }
      }
    },
    '/api/v1/promos': {
      get: {
        tags: ['Content'],
        operationId: 'getPromos',
        summary: 'Daftar promo & diskon aktif',
        responses: { '200': okResp('Daftar promo', { type: 'array', items: ref('PromoItem') }) }
      }
    },
    '/api/v1/articles': {
      get: {
        tags: ['Content'],
        operationId: 'getArticles',
        summary: 'Daftar berita, promo, dan informasi',
        parameters: [{ name: 'kind', in: 'query', schema: { type: 'string', enum: ['Berita', 'Promo', 'Informasi'] } }],
        responses: { '200': okResp('Daftar artikel', { type: 'array', items: ref('ArticleItem') }) }
      }
    },
    '/api/v1/announcements/latest': {
      get: {
        tags: ['Content'],
        operationId: 'getLatestAnnouncement',
        summary: 'Pengumuman terbaru dari travel',
        responses: { '200': okResp('Pengumuman terbaru', ref('Announcement')) }
      }
    },
    '/api/v1/travels': {
      get: {
        tags: ['Travels'],
        operationId: 'getTravels',
        summary: 'Daftar travel penyelenggara',
        responses: { '200': okResp('Daftar travel', { type: 'array', items: ref('TravelProfile') }) }
      }
    },
    '/api/v1/travels/{travelId}': {
      get: {
        tags: ['Travels'],
        operationId: 'getTravelDetail',
        summary: 'Detail profil travel dan paket yang tersedia',
        parameters: [{ name: 'travelId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': okResp('Detail travel', ref('TravelDetailResponse')) }
      }
    },
    '/api/v1/programs': {
      get: {
        tags: ['Programs'],
        operationId: 'getPrograms',
        summary: 'Katalog program Umroh & Haji',
        parameters: [
          { name: 'type', in: 'query', schema: { type: 'string', enum: ['Umroh', 'Haji'] } },
          { name: 'travelId', in: 'query', schema: { type: 'string' } }
        ],
        responses: { '200': okResp('Daftar program', { type: 'array', items: ref('ProgramSummary') }) }
      }
    },
    '/api/v1/programs/{programId}': {
      get: {
        tags: ['Programs'],
        operationId: 'getProgramDetail',
        summary: 'Detail paket Umroh/Haji, travel penyelenggara, dan preview fitur jamaah',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Detail program', ref('ProgramDetail')) }
      }
    },
    '/api/v1/programs/{programId}/reviews': {
      get: {
        tags: ['Programs'],
        operationId: 'getProgramReviews',
        summary: 'Ulasan alumni untuk program tertentu',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Ulasan alumni', { type: 'array', items: { type: 'object' } }, true) }
      }
    },
    '/api/v1/journeys': {
      get: {
        tags: ['Journeys'],
        operationId: 'getMyJourneys',
        summary: 'Daftar perjalanan yang diikuti Jamaah',
        responses: { '200': okResp('Daftar perjalanan saya', { type: 'array', items: ref('JourneySummary') }) }
      }
    },
    '/api/v1/journeys/enroll': {
      post: {
        tags: ['Journeys'],
        operationId: 'enrollProgram',
        summary: 'Ambil / daftar program dan aktifkan fitur jamaah',
        requestBody: { required: true, content: jsonContent(ref('EnrollProgramRequest')) },
        responses: { '201': okResp('Detail perjalanan yang baru aktif', ref('JourneyDetail')) }
      }
    },
    '/api/v1/journeys/{programId}': {
      get: {
        tags: ['Journeys'],
        operationId: 'getJourneyDetail',
        summary: 'Detail perjalanan aktif jamaah (readiness, fitur aktif, travel, pembayaran, live, SOS)',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Detail perjalanan', ref('JourneyDetail')) }
      }
    },
    '/api/v1/journeys/{programId}/id-card': {
      get: {
        tags: ['Journeys'],
        operationId: 'getJamaahIdCard',
        summary: 'Kartu Jamaah Digital (E-ID & QR rombongan)',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Kartu jamaah digital', ref('JamaahIdCard')) }
      }
    },
    '/api/v1/journeys/{programId}/docs': {
      get: {
        tags: ['Journeys'],
        operationId: 'getJourneyDocs',
        summary: 'Daftar status dokumen & visa jamaah',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Daftar dokumen', { type: 'array', items: ref('JourneyDocument') }) }
      }
    },
    '/api/v1/journeys/{programId}/docs/{docKey}': {
      patch: {
        tags: ['Journeys'],
        operationId: 'updateJourneyDoc',
        summary: 'Perbarui status unggah dokumen pribadi jamaah',
        parameters: [
          { name: 'programId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'docKey', in: 'path', required: true, schema: { type: 'string' } }
        ],
        requestBody: { required: true, content: jsonContent(ref('UpdateDocRequest')) },
        responses: { '200': okResp('Dokumen diperbarui', ref('JourneyDocument')) }
      }
    },
    '/api/v1/journeys/{programId}/docs/{docKey}/upload': {
      post: {
        tags: ['Journeys'],
        operationId: 'uploadJourneyDoc',
        summary: 'Unggah berkas dokumen perjalanan (simulasi)',
        parameters: [
          { name: 'programId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'docKey', in: 'path', required: true, schema: { type: 'string' } }
        ],
        responses: { '200': okResp('Dokumen diunggah', ref('JourneyDocument')) }
      }
    },
    '/api/v1/journeys/{programId}/logistics': {
      get: {
        tags: ['Journeys'],
        operationId: 'getJourneyLogistics',
        summary: 'Info penerbangan, hotel Makkah & Madinah, dan kloter',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Detail logistik', ref('TripLogistics')) }
      }
    },
    '/api/v1/journeys/{programId}/checklist': {
      get: {
        tags: ['Journeys'],
        operationId: 'getJourneyChecklist',
        summary: 'Checklist perlengkapan umum & khusus travel',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Checklist perjalanan', { type: 'array', items: ref('ChecklistItem') }) }
      }
    },
    '/api/v1/journeys/{programId}/checklist/{itemId}': {
      patch: {
        tags: ['Journeys'],
        operationId: 'toggleChecklistItem',
        summary: 'Tandai item checklist selesai/belum',
        parameters: [
          { name: 'programId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'itemId', in: 'path', required: true, schema: { type: 'string' } }
        ],
        requestBody: { required: true, content: jsonContent(ref('ToggleBooleanRequest')) },
        responses: { '200': okResp('Item checklist diperbarui', ref('ChecklistItem')) }
      }
    },
    '/api/v1/journeys/{programId}/rundown': {
      get: {
        tags: ['Journeys'],
        operationId: 'getJourneyRundown',
        summary: 'Rundown harian perjalanan',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Rundown harian', { type: 'array', items: ref('RundownItem') }) }
      }
    },
    '/api/v1/journeys/{programId}/sos': {
      post: {
        tags: ['Journeys'],
        operationId: 'updateSosStatus',
        summary: 'Aktifkan/nonaktifkan sinyal bantuan darurat ke Mutowif',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: { required: true, content: jsonContent(ref('SosRequest')) },
        responses: { '200': okResp('Status SOS', ref('SosStatus')) }
      }
    },
    '/api/v1/payments/banks': {
      get: {
        tags: ['Payments'],
        operationId: 'getBankOptions',
        summary: 'Daftar bank untuk VA & transfer',
        responses: { '200': okResp('Daftar bank', { type: 'array', items: ref('BankOption') }) }
      }
    },
    '/api/v1/journeys/{programId}/payments': {
      get: {
        tags: ['Payments'],
        operationId: 'getPaymentOverview',
        summary: 'Ringkasan tagihan & riwayat pembayaran program',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Ringkasan pembayaran', ref('PaymentOverview')) }
      },
      post: {
        tags: ['Payments'],
        operationId: 'createPayment',
        summary: 'Catat pembayaran cicilan/pelunasan program',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        requestBody: { required: true, content: jsonContent(ref('CreatePaymentRequest')) },
        responses: { '201': okResp('Pembayaran tercatat', ref('PaymentRecord')) }
      }
    },
    '/api/v1/finance/transactions': {
      get: {
        tags: ['Finance'],
        operationId: 'getFinanceOverview',
        summary: 'Ringkasan keuangan pribadi (Jamaah) atau operasional (Mutowif)',
        parameters: [{ name: 'scope', in: 'query', schema: { type: 'string', enum: ['jamaah', 'mutowif'] } }],
        responses: { '200': okResp('Ringkasan keuangan', ref('FinanceOverview')) }
      },
      post: {
        tags: ['Finance'],
        operationId: 'createFinanceTransaction',
        summary: 'Tambah transaksi masuk/keluar',
        requestBody: { required: true, content: jsonContent(ref('CreateTransactionRequest')) },
        responses: { '201': okResp('Transaksi tersimpan', ref('FinanceTransaction')) }
      }
    },
    '/api/v1/finance/savings': {
      get: {
        tags: ['Finance'],
        operationId: 'getSavingGoals',
        summary: 'Daftar target tabungan ibadah Jamaah',
        responses: { '200': okResp('Daftar tabungan', { type: 'array', items: ref('SavingGoal') }) }
      },
      post: {
        tags: ['Finance'],
        operationId: 'createSavingGoal',
        summary: 'Buat target tabungan baru',
        requestBody: { required: true, content: jsonContent(ref('CreateSavingRequest')) },
        responses: { '201': okResp('Target tabungan dibuat', ref('SavingGoal')) }
      }
    },
    '/api/v1/finance/transactions/{txId}': {
      delete: {
        tags: ['Finance'],
        operationId: 'deleteTransaction',
        summary: 'Hapus transaksi (undo catatan struk)',
        parameters: [{ name: 'txId', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { '200': okResp('Transaksi dihapus', ref('TransactionItem')) }
      }
    },
    '/api/v1/finance/receipts/scan': {
      post: {
        tags: ['Finance'],
        operationId: 'scanReceipt',
        summary: 'Simulasi OCR foto struk pengeluaran',
        responses: { '201': okResp('Struk dipindai', ref('TransactionItem')) }
      }
    },
    '/api/v1/finance/savings/{savingId}/topup': {
      post: {
        tags: ['Finance'],
        operationId: 'topupSaving',
        summary: 'Tambahkan nominal ke target tabungan',
        parameters: [{ name: 'savingId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: jsonContent({ type: 'object', properties: { amount: { type: 'number' } } }) },
        responses: { '200': okResp('Tabungan ditambahkan', ref('SavingGoal')) }
      }
    },
    '/api/v1/worship/guides': {
      get: {
        tags: ['Worship'],
        operationId: 'getWorshipGuides',
        summary: 'Daftar langkah tuntunan Umroh',
        responses: { '200': okResp('Tuntunan ibadah', { type: 'array', items: ref('WorshipGuide') }) }
      }
    },
    '/api/v1/worship/prayers': {
      get: {
        tags: ['Worship'],
        operationId: 'getPrayers',
        summary: 'Kumpulan doa pilihan',
        responses: { '200': okResp('Daftar doa', { type: 'array', items: ref('PrayerItem') }) }
      }
    },
    '/api/v1/mutowif/dashboard': {
      get: {
        tags: ['Mutowif'],
        operationId: 'getMutowifDashboard',
        summary: 'Ringkasan dashboard Mutowif',
        responses: { '200': okResp('Dashboard Mutowif', ref('MutowifDashboard')) }
      }
    },
    '/api/v1/mutowif/schedules': {
      get: {
        tags: ['Mutowif'],
        operationId: 'getMutowifSchedules',
        summary: 'Jadwal keberangkatan yang ditugaskan ke Mutowif',
        responses: { '200': okResp('Jadwal Mutowif', { type: 'array', items: ref('ProgramSummary') }) }
      }
    },
    '/api/v1/mutowif/groups/{programId}/members': {
      get: {
        tags: ['Mutowif'],
        operationId: 'getGroupMembers',
        summary: 'Daftar jamaah pada rombongan keberangkatan',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Daftar jamaah', { type: 'array', items: ref('GroupMember') }) }
      }
    },
    '/api/v1/mutowif/groups/{programId}/members/{memberId}/docs': {
      patch: {
        tags: ['Mutowif'],
        operationId: 'updateMemberDocs',
        summary: 'Perbarui status verifikasi dokumen jamaah oleh Mutowif',
        parameters: [
          { name: 'programId', in: 'path', required: true, schema: { type: 'integer' } },
          { name: 'memberId', in: 'path', required: true, schema: { type: 'string' } }
        ],
        requestBody: { required: true, content: jsonContent({ type: 'object', properties: { docs: { type: 'object', additionalProperties: { type: 'boolean' } } } }) },
        responses: { '200': okResp('Dokumen jamaah diperbarui', ref('GroupMember')) }
      }
    },
    '/api/v1/mutowif/tasks': {
      get: {
        tags: ['Mutowif'],
        operationId: 'getMutowifTasks',
        summary: 'Daftar tugas lapangan Mutowif',
        responses: { '200': okResp('Daftar tugas', { type: 'array', items: ref('MutowifTask') }) }
      }
    },
    '/api/v1/mutowif/tasks/{taskId}': {
      patch: {
        tags: ['Mutowif'],
        operationId: 'toggleMutowifTask',
        summary: 'Perbarui status tugas Mutowif',
        parameters: [{ name: 'taskId', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: { required: true, content: jsonContent(ref('ToggleBooleanRequest')) },
        responses: { '200': okResp('Tugas diperbarui', ref('MutowifTask')) }
      }
    },
    '/api/v1/live-sessions/{programId}': {
      get: {
        tags: ['LiveSession'],
        operationId: 'getLiveSessionStatus',
        summary: 'Status ruang live WebRTC rombongan',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Status live session', ref('LiveSessionStatus')) }
      }
    },
    '/api/v1/live-sessions/{programId}/start': {
      post: {
        tags: ['LiveSession'],
        operationId: 'startLiveSession',
        summary: 'Mutowif membuka sesi live WebRTC',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Live session aktif', ref('LiveSessionStatus')) }
      }
    },
    '/api/v1/live-sessions/{programId}/stop': {
      post: {
        tags: ['LiveSession'],
        operationId: 'stopLiveSession',
        summary: 'Mutowif menutup sesi live WebRTC',
        parameters: [{ name: 'programId', in: 'path', required: true, schema: { type: 'integer' } }],
        responses: { '200': okResp('Live session ditutup', ref('LiveSessionStatus')) }
      }
    }
  },
  components: {
    schemas: {
      LoginRequest: {
        type: 'object',
        required: ['identity', 'password'],
        properties: {
          identity: { type: 'string', example: 'jamaah@goumroh.example' },
          password: { type: 'string', minLength: 8 },
          role: { type: 'string', enum: ['jamaah', 'mutowif'], default: 'jamaah' }
        }
      },
      RegisterRequest: {
        type: 'object',
        required: ['name', 'email', 'password'],
        properties: {
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' },
          password: { type: 'string', minLength: 8 }
        }
      },
      UpdateProfileRequest: {
        type: 'object',
        required: ['name', 'email', 'phone'],
        properties: {
          role: { type: 'string', enum: ['jamaah', 'mutowif'], default: 'jamaah' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          phone: { type: 'string' }
        }
      },
      UserProfile: {
        type: 'object',
        required: ['id', 'role', 'name', 'email', 'phone', 'avatarInitial'],
        properties: {
          id: { type: 'string' },
          role: { type: 'string', enum: ['jamaah', 'mutowif'] },
          name: { type: 'string' },
          email: { type: 'string' },
          phone: { type: 'string' },
          avatarInitial: { type: 'string' }
        }
      },
      AuthResponse: {
        type: 'object',
        required: ['accessToken', 'refreshToken', 'user'],
        properties: {
          accessToken: { type: 'string' },
          refreshToken: { type: 'string' },
          user: ref('UserProfile')
        }
      },
      BannerItem: {
        type: 'object',
        required: ['id', 'title', 'subtitle', 'imageUrl', 'targetProgramId'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          subtitle: { type: 'string' },
          imageUrl: { type: 'string' },
          targetProgramId: { type: 'integer' },
          promoCode: { type: 'string', nullable: true }
        }
      },
      PromoItem: {
        type: 'object',
        required: ['code', 'title', 'discountAmount', 'programId', 'active'],
        properties: {
          code: { type: 'string' },
          title: { type: 'string' },
          discountAmount: { type: 'integer' },
          programId: { type: 'integer' },
          active: { type: 'boolean' }
        }
      },
      ArticleItem: {
        type: 'object',
        required: ['id', 'kind', 'title', 'publishedDate', 'imageUrl', 'body'],
        properties: {
          id: { type: 'string' },
          kind: { type: 'string', enum: ['Berita', 'Promo', 'Informasi'] },
          title: { type: 'string' },
          publishedDate: { type: 'string' },
          imageUrl: { type: 'string' },
          body: { type: 'string' }
        }
      },
      Announcement: {
        type: 'object',
        required: ['id', 'message', 'updatedAt'],
        properties: {
          id: { type: 'string' },
          message: { type: 'string' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      },
      TravelProfile: {
        type: 'object',
        required: ['id', 'name', 'initial', 'city', 'license', 'rating', 'departuresCount', 'sinceYear', 'phone', 'summary', 'highlights'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          initial: { type: 'string' },
          city: { type: 'string' },
          license: { type: 'string' },
          rating: { type: 'number' },
          departuresCount: { type: 'integer' },
          sinceYear: { type: 'integer' },
          phone: { type: 'string' },
          summary: { type: 'string' },
          highlights: { type: 'array', items: { type: 'string' } }
        }
      },
      MutowifSummary: {
        type: 'object',
        required: ['id', 'name', 'role', 'initial'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          role: { type: 'string' },
          initial: { type: 'string' }
        }
      },
      TripLogistics: {
        type: 'object',
        required: ['kloter', 'bus', 'airline', 'flightOut', 'flightBack', 'baggage', 'hotelMakkah', 'hotelMakkahDist', 'hotelMadinah', 'hotelMadinahDist', 'roomType', 'meetingPoint'],
        properties: {
          kloter: { type: 'string' },
          bus: { type: 'string' },
          airline: { type: 'string' },
          flightOut: { type: 'string' },
          flightBack: { type: 'string' },
          baggage: { type: 'string' },
          hotelMakkah: { type: 'string' },
          hotelMakkahDist: { type: 'string' },
          hotelMadinah: { type: 'string' },
          hotelMadinahDist: { type: 'string' },
          roomType: { type: 'string' },
          meetingPoint: { type: 'string' }
        }
      },
      JamaahFeatureItem: {
        type: 'object',
        required: ['id', 'icon', 'title', 'description', 'unlocked'],
        properties: {
          id: { type: 'string' },
          icon: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' },
          unlocked: { type: 'boolean' }
        }
      },
      ProgramSummary: {
        type: 'object',
        required: ['id', 'travelId', 'type', 'name', 'departureDate', 'departureLabel', 'durationDays', 'priceAmount', 'slotsRemaining', 'slotsLabel', 'images'],
        properties: {
          id: { type: 'integer' },
          travelId: { type: 'string' },
          type: { type: 'string', enum: ['Umroh', 'Haji'] },
          name: { type: 'string' },
          departureDate: { type: 'string' },
          departureLabel: { type: 'string' },
          durationDays: { type: 'integer' },
          priceAmount: { type: 'integer' },
          slotsRemaining: { type: 'integer' },
          slotsLabel: { type: 'string' },
          images: { type: 'array', items: { type: 'string' } }
        }
      },
      ProgramDetail: {
        allOf: [
          ref('ProgramSummary'),
          {
            type: 'object',
            required: ['description', 'facilities', 'travel', 'mutowif', 'logistics', 'jamaahFeatures', 'isEnrolled'],
            properties: {
              description: { type: 'string' },
              facilities: { type: 'array', items: { type: 'string' } },
              travel: ref('TravelProfile'),
              mutowif: ref('MutowifSummary'),
              logistics: ref('TripLogistics'),
              jamaahFeatures: { type: 'array', items: ref('JamaahFeatureItem') },
              isEnrolled: { type: 'boolean' }
            }
          }
        ]
      },
      TravelDetailResponse: {
        type: 'object',
        required: ['travel', 'programs'],
        properties: {
          travel: ref('TravelProfile'),
          programs: { type: 'array', items: ref('ProgramSummary') }
        }
      },
      EnrollProgramRequest: {
        type: 'object',
        required: ['programId'],
        properties: {
          programId: { type: 'integer' },
          promoCode: { type: 'string', nullable: true }
        }
      },
      JourneyReadiness: {
        type: 'object',
        required: ['overallPercent', 'docsDone', 'docsTotal', 'checklistDone', 'checklistTotal', 'paymentRatio'],
        properties: {
          overallPercent: { type: 'integer' },
          docsDone: { type: 'integer' },
          docsTotal: { type: 'integer' },
          checklistDone: { type: 'integer' },
          checklistTotal: { type: 'integer' },
          paymentRatio: { type: 'number' }
        }
      },
      JourneySummary: {
        type: 'object',
        required: ['programId', 'programName', 'departureLabel', 'durationDays', 'imageUrl', 'travelName', 'mutowifName', 'readinessPercent'],
        properties: {
          programId: { type: 'integer' },
          programName: { type: 'string' },
          departureLabel: { type: 'string' },
          durationDays: { type: 'integer' },
          imageUrl: { type: 'string' },
          travelName: { type: 'string' },
          mutowifName: { type: 'string' },
          readinessPercent: { type: 'integer' }
        }
      },
      JourneyDetail: {
        type: 'object',
        required: ['program', 'travel', 'mutowif', 'logistics', 'readiness', 'paymentSummary', 'liveSession', 'sosStatus'],
        properties: {
          program: ref('ProgramSummary'),
          travel: ref('TravelProfile'),
          mutowif: ref('MutowifSummary'),
          logistics: ref('TripLogistics'),
          readiness: ref('JourneyReadiness'),
          announcement: ref('Announcement'),
          paymentSummary: ref('PaymentOverview'),
          liveSession: ref('LiveSessionStatus'),
          sosStatus: ref('SosStatus')
        }
      },
      JamaahIdCard: {
        type: 'object',
        required: ['jamaahCode', 'jamaahName', 'programName', 'programType', 'departureLabel', 'kloter', 'bus', 'mutowifName', 'hotelMakkah', 'hotelMadinah', 'travelName', 'emergencyPhone', 'meetingPoint', 'qrPayload'],
        properties: {
          jamaahCode: { type: 'string' },
          jamaahName: { type: 'string' },
          programName: { type: 'string' },
          programType: { type: 'string' },
          departureLabel: { type: 'string' },
          kloter: { type: 'string' },
          bus: { type: 'string' },
          mutowifName: { type: 'string' },
          hotelMakkah: { type: 'string' },
          hotelMadinah: { type: 'string' },
          travelName: { type: 'string' },
          emergencyPhone: { type: 'string' },
          meetingPoint: { type: 'string' },
          qrPayload: { type: 'string' }
        }
      },
      JourneyDocument: {
        type: 'object',
        required: ['key', 'label', 'hint', 'selfUpload', 'status'],
        properties: {
          key: { type: 'string' },
          label: { type: 'string' },
          hint: { type: 'string' },
          selfUpload: { type: 'boolean' },
          status: { type: 'string', enum: ['pending', 'uploaded', 'processing', 'verified'] }
        }
      },
      UpdateDocRequest: {
        type: 'object',
        required: ['uploaded'],
        properties: { uploaded: { type: 'boolean' } }
      },
      ChecklistItem: {
        type: 'object',
        required: ['id', 'label', 'source', 'completed'],
        properties: {
          id: { type: 'string' },
          label: { type: 'string' },
          source: { type: 'string', enum: ['Umum', 'Travel'] },
          completed: { type: 'boolean' }
        }
      },
      ToggleBooleanRequest: {
        type: 'object',
        required: ['completed'],
        properties: { completed: { type: 'boolean' } }
      },
      RundownItem: {
        type: 'object',
        required: ['day', 'dateLabel', 'time', 'title', 'description'],
        properties: {
          day: { type: 'integer' },
          dateLabel: { type: 'string' },
          time: { type: 'string' },
          title: { type: 'string' },
          description: { type: 'string' }
        }
      },
      SosRequest: {
        type: 'object',
        required: ['active'],
        properties: {
          active: { type: 'boolean' },
          note: { type: 'string', nullable: true }
        }
      },
      SosStatus: {
        type: 'object',
        required: ['programId', 'active', 'meetingPoint'],
        properties: {
          programId: { type: 'integer' },
          active: { type: 'boolean' },
          meetingPoint: { type: 'string' },
          updatedAt: { type: 'string', format: 'date-time', nullable: true }
        }
      },
      BankOption: {
        type: 'object',
        required: ['code', 'name', 'vaPrefix'],
        properties: {
          code: { type: 'string' },
          name: { type: 'string' },
          vaPrefix: { type: 'string' }
        }
      },
      PaymentRecord: {
        type: 'object',
        required: ['id', 'programId', 'amount', 'plan', 'method', 'bankCode', 'paidAt', 'status'],
        properties: {
          id: { type: 'string' },
          programId: { type: 'integer' },
          amount: { type: 'integer' },
          plan: { type: 'string', enum: ['cicilan', 'lunas'] },
          method: { type: 'string' },
          bankCode: { type: 'string' },
          paidAt: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['pending', 'paid'] }
        }
      },
      PaymentOverview: {
        type: 'object',
        required: ['programId', 'totalAmount', 'discountAmount', 'paidAmount', 'dueAmount', 'history'],
        properties: {
          programId: { type: 'integer' },
          totalAmount: { type: 'integer' },
          discountAmount: { type: 'integer' },
          paidAmount: { type: 'integer' },
          dueAmount: { type: 'integer' },
          history: { type: 'array', items: ref('PaymentRecord') }
        }
      },
      CreatePaymentRequest: {
        type: 'object',
        required: ['amount', 'plan', 'method', 'bankCode'],
        properties: {
          amount: { type: 'integer', minimum: 1 },
          plan: { type: 'string', enum: ['cicilan', 'lunas'] },
          method: { type: 'string' },
          bankCode: { type: 'string' }
        }
      },
      FinanceTransaction: {
        type: 'object',
        required: ['id', 'scope', 'kind', 'title', 'amount', 'date'],
        properties: {
          id: { type: 'string' },
          scope: { type: 'string', enum: ['jamaah', 'mutowif'] },
          kind: { type: 'string', enum: ['in', 'out'] },
          title: { type: 'string' },
          amount: { type: 'integer' },
          date: { type: 'string' },
          source: { type: 'string', nullable: true }
        }
      },
      CreateTransactionRequest: {
        type: 'object',
        required: ['scope', 'kind', 'title', 'amount'],
        properties: {
          scope: { type: 'string', enum: ['jamaah', 'mutowif'] },
          kind: { type: 'string', enum: ['in', 'out'] },
          title: { type: 'string' },
          amount: { type: 'integer', minimum: 1 },
          source: { type: 'string', nullable: true }
        }
      },
      FinanceOverview: {
        type: 'object',
        required: ['scope', 'balance', 'totalIn', 'totalOut', 'transactions'],
        properties: {
          scope: { type: 'string', enum: ['jamaah', 'mutowif'] },
          balance: { type: 'integer' },
          totalIn: { type: 'integer' },
          totalOut: { type: 'integer' },
          transactions: { type: 'array', items: ref('FinanceTransaction') }
        }
      },
      SavingGoal: {
        type: 'object',
        required: ['id', 'name', 'targetAmount', 'currentAmount'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          targetAmount: { type: 'integer' },
          currentAmount: { type: 'integer' }
        }
      },
      CreateSavingRequest: {
        type: 'object',
        required: ['name', 'targetAmount', 'initialAmount'],
        properties: {
          name: { type: 'string' },
          targetAmount: { type: 'integer', minimum: 1 },
          initialAmount: { type: 'integer', minimum: 0 }
        }
      },
      WorshipGuide: {
        type: 'object',
        required: ['id', 'title', 'icon', 'summary'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          icon: { type: 'string' },
          summary: { type: 'string' }
        }
      },
      PrayerItem: {
        type: 'object',
        required: ['id', 'title', 'subtitle', 'arabic', 'translation'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          subtitle: { type: 'string' },
          arabic: { type: 'string' },
          translation: { type: 'string' }
        }
      },
      GroupMember: {
        type: 'object',
        required: ['id', 'name', 'initial', 'docs'],
        properties: {
          id: { type: 'string' },
          name: { type: 'string' },
          initial: { type: 'string' },
          docs: {
            type: 'object',
            additionalProperties: { type: 'boolean' }
          }
        }
      },
      MutowifTask: {
        type: 'object',
        required: ['id', 'title', 'dueLabel', 'completed'],
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          dueLabel: { type: 'string' },
          completed: { type: 'boolean' }
        }
      },
      MutowifDashboard: {
        type: 'object',
        required: ['mutowif', 'assignedCount', 'incompleteMembersCount', 'pendingTasksCount', 'announcement'],
        properties: {
          mutowif: ref('UserProfile'),
          nextProgram: ref('ProgramSummary'),
          assignedCount: { type: 'integer' },
          incompleteMembersCount: { type: 'integer' },
          pendingTasksCount: { type: 'integer' },
          announcement: ref('Announcement')
        }
      },
      PaginationMeta: {
        type: 'object',
        required: ['current_page', 'per_page', 'total_items', 'total_pages'],
        properties: {
          current_page: { type: 'integer' },
          per_page: { type: 'integer' },
          total_items: { type: 'integer' },
          total_pages: { type: 'integer' }
        }
      },
      LiveSessionStatus: {
        type: 'object',
        required: ['programId', 'isOpen', 'roomCode', 'hostName', 'updatedAt'],
        properties: {
          programId: { type: 'integer' },
          isOpen: { type: 'boolean' },
          roomCode: { type: 'string' },
          hostName: { type: 'string' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      }
    }
  }
};

function toYaml(value, indent = 0) {
  const pad = ' '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') {
    if (value === '' || /[:#\[\]{}&*!|>'"%@`\n]/.test(value) || /^\s|\s$/.test(value)) {
      return JSON.stringify(value);
    }
    return value;
  }
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    return value.map((item) => {
      if (item && typeof item === 'object') {
        const rendered = toYaml(item, indent + 2).trimStart();
        return `${pad}- ${rendered}`;
      }
      return `${pad}- ${toYaml(item, indent + 2)}`;
    }).join('\n');
  }
  const entries = Object.entries(value);
  if (!entries.length) return '{}';
  return entries.map(([k, v]) => {
    const key = /^[A-Za-z0-9_$-]+$/.test(k) ? k : JSON.stringify(k);
    if (v && typeof v === 'object' && (!Array.isArray(v) ? Object.keys(v).length : v.length)) {
      return `${pad}${key}:\n${toYaml(v, indent + 2)}`;
    }
    return `${pad}${key}: ${toYaml(v, indent + 2)}`;
  }).join('\n');
}

const outDir = __dirname;
fs.writeFileSync(path.join(outDir, 'openapi.json'), JSON.stringify(openapiSpec, null, 2) + '\n');
fs.writeFileSync(path.join(outDir, 'openapi.yaml'), toYaml(openapiSpec) + '\n');
console.log('Generated mock_api/openapi.json and mock_api/openapi.yaml');
