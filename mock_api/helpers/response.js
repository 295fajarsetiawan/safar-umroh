'use strict';

/**
 * Shared DRY helpers for Go Umroh Mock API (server.js & build_static_mocks.js).
 * Follows diginova-platform global JSON response envelope:
 * { message, error, data, pagination? }
 */

function buildPagination(totalItems, page = 1, perPage = 20) {
  const safePerPage = Math.max(1, Number(perPage) || 20);
  const safeTotal = Math.max(0, Number(totalItems) || 0);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safePerPage));
  const currentPage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  return {
    current_page: currentPage,
    per_page: safePerPage,
    total_items: safeTotal,
    total_pages: totalPages
  };
}

function buildEnvelope(message, data, pagination = undefined) {
  const payload = {
    message,
    error: null,
    data
  };
  if (pagination) {
    payload.pagination = pagination;
  }
  return payload;
}

function buildErrorEnvelope(message, error = null) {
  return {
    message,
    error: error || message,
    data: null
  };
}

function paginateArray(items, page = 1, perPage = 20) {
  const pagination = buildPagination(items.length, page, perPage);
  const start = (pagination.current_page - 1) * pagination.per_page;
  const sliced = items.slice(start, start + pagination.per_page);
  return { items: sliced, pagination };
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

function getDocsForProgram(db, programId) {
  if (!db.docsByProgram[programId]) {
    db.docsByProgram[programId] = db.docsByProgram[1].map((d) => ({
      ...d,
      status: d.selfUpload ? 'pending' : 'processing'
    }));
  }
  return db.docsByProgram[programId];
}

function getChecklistForProgram(db, programId) {
  const travelList = db.travelChecklists[programId] || [
    { id: `trv-${programId}-1`, label: 'Bukti ikut manasik program', source: 'Travel', completed: false },
    { id: `trv-${programId}-2`, label: 'Salinan paspor untuk travel', source: 'Travel', completed: false }
  ];
  db.travelChecklists[programId] = travelList;
  return [...db.generalChecklist, ...travelList];
}

function getPaymentOverview(db, programId) {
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

function getReadiness(db, programId) {
  const docs = getDocsForProgram(db, programId);
  const docsDone = docs.filter((d) => d.status === 'uploaded' || d.status === 'verified').length;
  const checklist = getChecklistForProgram(db, programId);
  const checklistDone = checklist.filter((c) => c.completed).length;
  const payment = getPaymentOverview(db, programId);
  const netCost = Math.max(0, payment.totalAmount - payment.discountAmount);
  const paymentRatio = netCost > 0 ? Math.min(1, Number((payment.paidAmount / netCost).toFixed(2))) : 1;
  const docsRatio = docs.length ? docsDone / docs.length : 1;
  const checklistRatio = checklist.length ? checklistDone / checklist.length : 1;
  const overallPercent = Math.round((docsRatio * 0.35 + checklistRatio * 0.35 + paymentRatio * 0.30) * 100);
  return {
    overallPercent,
    docsDone,
    docsTotal: docs.length,
    checklistDone,
    checklistTotal: checklist.length,
    paymentRatio
  };
}

function getLiveSession(db, programId) {
  if (!db.liveSessions[programId]) {
    const program = db.programs.find((p) => p.id === programId);
    db.liveSessions[programId] = {
      programId,
      isOpen: false,
      roomCode: `LIVE-SFR-${programId}`,
      hostName: program ? program.mutowif.name : 'Mutowif Safar',
      updatedAt: '2026-12-28T01:00:00Z'
    };
  }
  return db.liveSessions[programId];
}

function getSosStatus(db, programId) {
  const program = db.programs.find((p) => p.id === programId);
  const saved = db.sosByProgram[programId] || { active: false, updatedAt: null };
  return {
    programId,
    active: saved.active,
    meetingPoint: program ? program.logistics.meetingPoint : 'Lobi Utama Hotel',
    updatedAt: saved.updatedAt
  };
}

function buildIdCard(db, programId) {
  const p = db.programs.find((x) => x.id === programId);
  if (!p) return null;
  const travel = db.travels.find((t) => t.id === p.travelId) || db.travels[0];
  const jamaahCode = `SFR-2027-0${p.id}4`;
  return {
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
  };
}

function buildJourneyDetail(db, programId) {
  const program = db.programs.find((p) => p.id === programId);
  if (!program) return null;
  const travel = db.travels.find((t) => t.id === program.travelId) || db.travels[0];
  return {
    program: toProgramSummary(program),
    travel,
    mutowif: program.mutowif,
    logistics: program.logistics,
    readiness: getReadiness(db, programId),
    announcement: db.announcement,
    paymentSummary: getPaymentOverview(db, programId),
    liveSession: getLiveSession(db, programId),
    sosStatus: getSosStatus(db, programId)
  };
}

function buildTransactionSummary(db, scope) {
  const list = db.transactions[scope] || [];
  const totalIn = list.filter((x) => x.kind === 'in').reduce((s, x) => s + x.amount, 0);
  const totalOut = list.filter((x) => x.kind === 'out').reduce((s, x) => s + x.amount, 0);
  return { scope, balance: totalIn - totalOut, totalIn, totalOut, transactions: list };
}

function buildMutowifDashboard(db) {
  const assigned = db.programs.filter((p) => p.mutowif.name === db.users.mutowif.name);
  const members = db.groupMembers[1] || [];
  return {
    mutowif: db.users.mutowif,
    nextProgram: assigned[0] ? toProgramSummary(assigned[0]) : null,
    assignedCount: assigned.length,
    incompleteMembersCount: members.filter((m) => Object.values(m.docs).some((ok) => !ok)).length,
    pendingTasksCount: db.mutowifTasks.filter((t) => !t.completed).length,
    announcement: db.announcement
  };
}

module.exports = {
  buildPagination,
  buildEnvelope,
  buildErrorEnvelope,
  paginateArray,
  toProgramSummary,
  getDocsForProgram,
  getChecklistForProgram,
  getPaymentOverview,
  getReadiness,
  getLiveSession,
  getSosStatus,
  buildIdCard,
  buildJourneyDetail,
  buildTransactionSummary,
  buildMutowifDashboard
};
