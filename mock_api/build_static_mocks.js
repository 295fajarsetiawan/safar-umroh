'use strict';

const fs = require('fs');
const path = require('path');
const { createInitialData } = require('./data/seed');

const db = createInitialData();
const outRoot = path.join(__dirname, 'v1');

function writeJson(relPath, payload) {
  const fullPath = path.join(outRoot, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify(payload, null, 2) + '\n');
}

function toProgramSummary(p) {
  return {
    id: p.id,
    travelId: p.travelId,
    type: p.type,
    name: p.name,
    departureDate: p.departureDate,
    departureLabel: p.departureLabel,
    durationDays: p.durationDays,
    priceAmount: p.priceAmount,
    slotsRemaining: p.slotsRemaining,
    slotsLabel: p.slotsLabel,
    images: p.images
  };
}

function getDocs(programId) {
  return db.docsByProgram[programId] || db.docsByProgram[1].map((d) => ({
    ...d,
    status: d.selfUpload ? 'pending' : 'processing'
  }));
}

function getChecklist(programId) {
  const travelList = db.travelChecklists[programId] || [
    { id: `trv-${programId}-1`, label: 'Bukti ikut manasik program', source: 'Travel', completed: false }
  ];
  return [...db.generalChecklist, ...travelList];
}

function getPaymentOverview(programId) {
  const program = db.programs.find((p) => p.id === programId);
  const history = db.paymentsByProgram[programId] || [];
  const promoCode = db.appliedPromoByProgram[programId];
  const promo = db.promos.find((x) => x.code === promoCode && x.programId === programId && x.active);
  const discountAmount = promo ? promo.discountAmount : 0;
  const totalAmount = program ? program.priceAmount : 0;
  const paidAmount = history.reduce((sum, item) => sum + item.amount, 0);
  const dueAmount = Math.max(0, totalAmount - discountAmount - paidAmount);
  return { programId, totalAmount, discountAmount, paidAmount, dueAmount, history };
}

function getReadiness(programId) {
  const docs = getDocs(programId);
  const docsDone = docs.filter((d) => d.status === 'uploaded' || d.status === 'verified').length;
  const checklist = getChecklist(programId);
  const checklistDone = checklist.filter((c) => c.completed).length;
  const payment = getPaymentOverview(programId);
  const netCost = Math.max(0, payment.totalAmount - payment.discountAmount);
  const paymentRatio = netCost > 0 ? Math.min(1, Number((payment.paidAmount / netCost).toFixed(2))) : 1;
  const overallPercent = Math.round(
    ((docsDone / docs.length) * 0.35 + (checklistDone / checklist.length) * 0.35 + paymentRatio * 0.30) * 100
  );
  return { overallPercent, docsDone, docsTotal: docs.length, checklistDone, checklistTotal: checklist.length, paymentRatio };
}

// Auth & Content
writeJson('auth/me-jamaah.json', db.users.jamaah);
writeJson('auth/me-mutowif.json', db.users.mutowif);
writeJson('home/banners.json', db.banners);
writeJson('promos.json', db.promos);
writeJson('articles.json', db.articles);
writeJson('announcements/latest.json', db.announcement);

// Travels
writeJson('travels.json', db.travels);
db.travels.forEach((travel) => {
  const programs = db.programs.filter((p) => p.travelId === travel.id).map(toProgramSummary);
  writeJson(`travels/${travel.id}.json`, { travel, programs });
});

// Programs
writeJson('programs.json', db.programs.map(toProgramSummary));
db.programs.forEach((p) => {
  const travel = db.travels.find((t) => t.id === p.travelId) || db.travels[0];
  const isEnrolled = db.enrolledProgramIds.includes(p.id);
  writeJson(`programs/${p.id}.json`, {
    ...toProgramSummary(p),
    description: p.description,
    facilities: p.facilities,
    travel,
    mutowif: p.mutowif,
    logistics: p.logistics,
    jamaahFeatures: db.jamaahFeatures.map((f) => ({ ...f, unlocked: isEnrolled })),
    isEnrolled
  });
});

// Journeys
writeJson('journeys.json', db.enrolledProgramIds.map((id) => {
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
    readinessPercent: getReadiness(p.id).overallPercent
  };
}));

db.programs.forEach((p) => {
  const travel = db.travels.find((t) => t.id === p.travelId) || db.travels[0];
  const jamaahCode = `SFR-2027-0${p.id}4`;
  writeJson(`journeys/${p.id}.json`, {
    program: toProgramSummary(p),
    travel,
    mutowif: p.mutowif,
    logistics: p.logistics,
    readiness: getReadiness(p.id),
    announcement: db.announcement,
    paymentSummary: getPaymentOverview(p.id),
    liveSession: db.liveSessions[p.id] || { programId: p.id, isOpen: false, roomCode: `LIVE-SFR-${p.id}`, hostName: p.mutowif.name, updatedAt: '2026-12-28T01:00:00Z' },
    sosStatus: { programId: p.id, active: false, meetingPoint: p.logistics.meetingPoint, updatedAt: null }
  });
  writeJson(`journeys/${p.id}/id-card.json`, {
    jamaahCode,
    jamaahName: db.users.jamaah.name,
    programName: p.name,
    programType: p.type,
    departureLabel: p.departureLabel,
    kloter: p.logistics.kloter,
    bus: p.logistics.bus,
    mutowifName: p.mutowif.name,
    hotelMakkah: p.logistics.hotelMakkah,
    hotelMadinah: p.logistics.hotelMadinah,
    travelName: travel.name,
    emergencyPhone: travel.phone,
    meetingPoint: p.logistics.meetingPoint,
    qrPayload: `goumroh://jamaah/${jamaahCode}?kloter=${encodeURIComponent(p.logistics.kloter)}`
  });
  writeJson(`journeys/${p.id}/docs.json`, getDocs(p.id));
  writeJson(`journeys/${p.id}/logistics.json`, p.logistics);
  writeJson(`journeys/${p.id}/checklist.json`, getChecklist(p.id));
  writeJson(`journeys/${p.id}/rundown.json`, db.rundownsByProgram[p.id] || db.rundownsByProgram[1]);
  writeJson(`journeys/${p.id}/payments.json`, getPaymentOverview(p.id));
});

// Payments, Finance, Worship, Mutowif
writeJson('payments/banks.json', db.banks);
['jamaah', 'mutowif'].forEach((scope) => {
  const list = db.transactions[scope];
  const totalIn = list.filter((x) => x.kind === 'in').reduce((s, x) => s + x.amount, 0);
  const totalOut = list.filter((x) => x.kind === 'out').reduce((s, x) => s + x.amount, 0);
  writeJson(`finance/transactions-${scope}.json`, { scope, balance: totalIn - totalOut, totalIn, totalOut, transactions: list });
});
writeJson('finance/savings.json', db.savings);
writeJson('worship/guides.json', db.worshipGuides);
writeJson('worship/prayers.json', db.prayers);

const assigned = db.programs.filter((p) => p.mutowif.name === db.users.mutowif.name);
const members = db.groupMembers[1] || [];
writeJson('mutowif/dashboard.json', {
  mutowif: db.users.mutowif,
  nextProgram: assigned[0] ? toProgramSummary(assigned[0]) : null,
  assignedCount: assigned.length,
  incompleteMembersCount: members.filter((m) => Object.values(m.docs).some((ok) => !ok)).length,
  pendingTasksCount: db.mutowifTasks.filter((t) => !t.completed).length,
  announcement: db.announcement
});
writeJson('mutowif/schedules.json', assigned.map(toProgramSummary));
writeJson('mutowif/groups/1/members.json', members);
writeJson('mutowif/tasks.json', db.mutowifTasks);
writeJson('live-sessions/1.json', db.liveSessions[1]);

console.log('Generated static mock JSON snapshots in demo/mock_api/v1/');
