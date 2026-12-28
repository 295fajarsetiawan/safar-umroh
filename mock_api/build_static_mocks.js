'use strict';

const fs = require('fs');
const path = require('path');
const { createInitialData } = require('./data/seed');
const {
  buildEnvelope,
  buildPagination,
  toProgramSummary,
  getDocsForProgram,
  getChecklistForProgram,
  getPaymentOverview,
  getReadiness,
  getLiveSession,
  buildIdCard,
  buildJourneyDetail,
  buildTransactionSummary,
  buildMutowifDashboard
} = require('./helpers/response');

const db = createInitialData();
const outRoot = path.join(__dirname, 'v1');

function writeEnvelope(relPath, message, data, isList = false) {
  const pagination = isList && Array.isArray(data)
    ? buildPagination(data.length, 1, Math.max(20, data.length))
    : undefined;
  const payload = buildEnvelope(message, data, pagination);
  const fullPath = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify(payload, null, 2) + '\n');
}

// Auth & Content
writeEnvelope('auth/me-jamaah.json', 'Profil pengguna', db.users.jamaah);
writeEnvelope('auth/me-mutowif.json', 'Profil pengguna', db.users.mutowif);
writeEnvelope('home/banners.json', 'Daftar banner beranda', db.banners, true);

const flashSale = db.flashSaleItems.map((item) => {
  const p = db.programs.find((x) => x.id === item.programId);
  return p ? { ...item, program: toProgramSummary(p) } : null;
}).filter(Boolean);
writeEnvelope('home/flash-sale.json', 'Daftar program flash sale', flashSale, true);

writeEnvelope('promos.json', 'Daftar promo aktif', db.promos, true);
writeEnvelope('articles.json', 'Daftar artikel', db.articles, true);
writeEnvelope('announcements/latest.json', 'Pengumuman terbaru', db.announcement);

// Travels
writeEnvelope('travels.json', 'Daftar travel penyelenggara', db.travels, true);
db.travels.forEach((travel) => {
  const programs = db.programs.filter((p) => p.travelId === travel.id).map(toProgramSummary);
  writeEnvelope(`travels/${travel.id}.json`, 'Detail travel', { travel, programs });
});

// Programs
writeEnvelope('programs.json', 'Daftar program', db.programs.map(toProgramSummary), true);
db.programs.forEach((p) => {
  const travel = db.travels.find((t) => t.id === p.travelId) || db.travels[0];
  const isEnrolled = db.enrolledProgramIds.includes(p.id);
  writeEnvelope(`programs/${p.id}.json`, 'Detail program', {
    ...toProgramSummary(p),
    description: p.description,
    facilities: p.facilities,
    travel,
    mutowif: p.mutowif,
    logistics: p.logistics,
    jamaahFeatures: db.jamaahFeatures.map((f) => ({ ...f, unlocked: isEnrolled })),
    isEnrolled
  });
  const reviews = db.reviewsByProgram[p.id] || db.reviewsByProgram[1] || [];
  writeEnvelope(`programs/${p.id}/reviews.json`, 'Ulasan alumni program', reviews, true);
});

// Journeys
const journeys = db.enrolledProgramIds.map((id) => {
  const p = db.programs.find((x) => x.id === id);
  const t = db.travels.find((x) => x.id === p.travelId) || db.travels[0];
  return {
    programId: p.id,
    programName: p.name,
    departureLabel: p.departureLabel,
    durationDays: p.durationDays,
    imageUrl: p.images[0],
    travelName: t.name,
    mutowifName: p.mutowif.name,
    readinessPercent: getReadiness(db, p.id).overallPercent
  };
});
writeEnvelope('journeys.json', 'Daftar perjalanan saya', journeys, true);

db.programs.forEach((p) => {
  writeEnvelope(`journeys/${p.id}.json`, 'Detail perjalanan', buildJourneyDetail(db, p.id));
  writeEnvelope(`journeys/${p.id}/id-card.json`, 'Kartu jamaah digital', buildIdCard(db, p.id));
  writeEnvelope(`journeys/${p.id}/docs.json`, 'Daftar dokumen perjalanan', getDocsForProgram(db, p.id), true);
  writeEnvelope(`journeys/${p.id}/logistics.json`, 'Informasi penerbangan & hotel', p.logistics);
  writeEnvelope(`journeys/${p.id}/checklist.json`, 'Checklist persiapan', getChecklistForProgram(db, p.id), true);
  writeEnvelope(`journeys/${p.id}/rundown.json`, 'Rundown perjalanan', db.rundownsByProgram[p.id] || db.rundownsByProgram[1], true);
  writeEnvelope(`journeys/${p.id}/payments.json`, 'Ringkasan pembayaran', getPaymentOverview(db, p.id));
});

// Payments, Finance, Worship, Mutowif, Live
writeEnvelope('payments/banks.json', 'Daftar bank pembayaran', db.banks, true);
['jamaah', 'mutowif'].forEach((scope) => {
  writeEnvelope(`finance/transactions-${scope}.json`, 'Ringkasan transaksi', buildTransactionSummary(db, scope));
});
writeEnvelope('finance/savings.json', 'Daftar target tabungan', db.savings, true);
writeEnvelope('worship/guides.json', 'Panduan tuntunan umroh', db.worshipGuides, true);
writeEnvelope('worship/prayers.json', 'Kumpulan doa pilihan', db.prayers, true);

const assigned = db.programs.filter((p) => p.mutowif.name === db.users.mutowif.name);
writeEnvelope('mutowif/dashboard.json', 'Dashboard Mutowif', buildMutowifDashboard(db));
writeEnvelope('mutowif/schedules.json', 'Jadwal penugasan Mutowif', assigned.map(toProgramSummary), true);
writeEnvelope('mutowif/groups/1/members.json', 'Daftar jamaah rombongan', db.groupMembers[1] || [], true);
writeEnvelope('mutowif/tasks.json', 'Daftar tugas Mutowif', db.mutowifTasks, true);
writeEnvelope('live-sessions/1.json', 'Status sesi live', getLiveSession(db, 1));

console.log('Generated enveloped static mock JSON snapshots in demo/mock_api/v1/');
