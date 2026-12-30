'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { createInitialData } = require('./data/seed');
const {
  buildEnvelope,
  buildErrorEnvelope,
  paginateArray,
  toProgramSummary,
  getDocsForProgram,
  getChecklistForProgram,
  getPaymentOverview,
  getLiveSession,
  getSosStatus,
  buildIdCard,
  buildJourneyDetail,
  buildTransactionSummary,
  buildMutowifDashboard
} = require('./helpers/response');

const PORT = Number(process.env.PORT || 4010);
const HOST = process.env.HOST || '127.0.0.1';
const db = createInitialData();

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization'
  });
  res.end(JSON.stringify(payload));
}

function sendSuccess(res, status, message, data, pagination = undefined) {
  return sendJson(res, status, buildEnvelope(message, data, pagination));
}

function sendList(res, message, items, searchParams) {
  const page = Number(searchParams.get('page') || 1);
  const perPage = Number(searchParams.get('per_page') || searchParams.get('perPage') || 20);
  const { items: paged, pagination } = paginateArray(items, page, perPage);
  return sendSuccess(res, 200, message, paged, pagination);
}

function sendError(res, status, message, error = null) {
  return sendJson(res, status, buildErrorEnvelope(message, error));
}

function sendText(res, status, contentType, body) {
  res.writeHead(status, {
    'Content-Type': contentType,
    'Access-Control-Allow-Origin': '*'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body exceeds 1MB limit'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function renderSwaggerHtml() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Go Umroh Mock API — Swagger UI</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({ url: '/openapi.json', dom_id: '#swagger-ui' });
  </script>
</body>
</html>`;
}

function handleStaticDocs(method, pathname, res) {
  if (method === 'GET' && pathname === '/docs') {
    sendText(res, 200, 'text/html; charset=utf-8', renderSwaggerHtml());
    return true;
  }
  if (method === 'GET' && pathname === '/openapi.json') {
    sendText(res, 200, 'application/json; charset=utf-8', fs.readFileSync(path.join(__dirname, 'openapi.json'), 'utf8'));
    return true;
  }
  if (method === 'GET' && pathname === '/openapi.yaml') {
    sendText(res, 200, 'application/yaml; charset=utf-8', fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));
    return true;
  }
  return false;
}

function handleAuth(method, pathname, params, body, res) {
  if (method === 'POST' && pathname === '/api/v1/auth/login') {
    const role = body.role === 'mutowif' ? 'mutowif' : 'jamaah';
    return sendSuccess(res, 200, 'Berhasil masuk', {
      accessToken: `mock-access-token-${role}`,
      refreshToken: `mock-refresh-token-${role}`,
      user: db.users[role]
    }), true;
  }
  if (method === 'POST' && pathname === '/api/v1/auth/register') {
    db.users.jamaah = {
      ...db.users.jamaah,
      name: body.name || db.users.jamaah.name,
      email: body.email || db.users.jamaah.email,
      phone: body.phone || db.users.jamaah.phone
    };
    return sendSuccess(res, 201, 'Akun berhasil dibuat', {
      accessToken: 'mock-access-token-jamaah',
      refreshToken: 'mock-refresh-token-jamaah',
      user: db.users.jamaah
    }), true;
  }
  if (method === 'POST' && pathname === '/api/v1/auth/refresh') {
    const role = String(body.refreshToken || '').includes('mutowif') ? 'mutowif' : 'jamaah';
    return sendSuccess(res, 200, 'Token diperbarui', {
      accessToken: `mock-access-token-${role}-${Date.now()}`,
      refreshToken: `mock-refresh-token-${role}`
    }), true;
  }
  if (method === 'POST' && pathname === '/api/v1/auth/logout') {
    return sendSuccess(res, 200, 'Berhasil keluar', { loggedOut: true }), true;
  }
  if (method === 'GET' && pathname === '/api/v1/auth/me') {
    const role = params.get('role') === 'mutowif' ? 'mutowif' : 'jamaah';
    return sendSuccess(res, 200, 'Profil pengguna', db.users[role]), true;
  }
  if (method === 'PUT' && pathname === '/api/v1/auth/me') {
    const role = body.role === 'mutowif' ? 'mutowif' : 'jamaah';
    db.users[role] = {
      ...db.users[role],
      name: body.name || db.users[role].name,
      email: body.email || db.users[role].email,
      phone: body.phone || db.users[role].phone
    };
    return sendSuccess(res, 200, 'Profil diperbarui', db.users[role]), true;
  }
  return false;
}

function handleCatalogAndContent(method, pathname, params, res) {
  if (method === 'GET' && pathname === '/api/v1/home/banners') {
    return sendList(res, 'Daftar banner beranda', db.banners, params), true;
  }
  if (method === 'GET' && pathname === '/api/v1/home/flash-sale') {
    const items = db.flashSaleItems.map((item) => {
      const p = db.programs.find((x) => x.id === item.programId);
      return p ? { ...item, program: toProgramSummary(p) } : null;
    }).filter(Boolean);
    return sendList(res, 'Daftar program flash sale', items, params), true;
  }
  if (method === 'GET' && pathname === '/api/v1/promos') {
    return sendList(res, 'Daftar promo aktif', db.promos, params), true;
  }
  if (method === 'GET' && pathname === '/api/v1/articles') {
    const kind = params.get('kind');
    const items = kind ? db.articles.filter((a) => a.kind === kind) : db.articles;
    return sendList(res, 'Daftar artikel', items, params), true;
  }
  if (method === 'GET' && pathname === '/api/v1/announcements/latest') {
    return sendSuccess(res, 200, 'Pengumuman terbaru', db.announcement), true;
  }
  if (method === 'GET' && pathname === '/api/v1/travels') {
    return sendList(res, 'Daftar travel penyelenggara', db.travels, params), true;
  }
  const travelMatch = pathname.match(/^\/api\/v1\/travels\/([^/]+)$/);
  if (method === 'GET' && travelMatch) {
    const travel = db.travels.find((t) => t.id === travelMatch[1]);
    if (!travel) return sendError(res, 404, 'Travel tidak ditemukan', 'Travel not found'), true;
    const programs = db.programs.filter((p) => p.travelId === travel.id).map(toProgramSummary);
    return sendSuccess(res, 200, 'Detail travel', { travel, programs }), true;
  }
  if (method === 'GET' && pathname === '/api/v1/programs') {
    const type = params.get('type');
    const travelId = params.get('travelId');
    let list = db.programs;
    if (type) list = list.filter((p) => p.type === type);
    if (travelId) list = list.filter((p) => p.travelId === travelId);
    return sendList(res, 'Daftar program', list.map(toProgramSummary), params), true;
  }
  const reviewMatch = pathname.match(/^\/api\/v1\/programs\/(\d+)\/reviews$/);
  if (method === 'GET' && reviewMatch) {
    const programId = Number(reviewMatch[1]);
    const list = db.reviewsByProgram[programId] || db.reviewsByProgram[1] || [];
    return sendList(res, 'Ulasan alumni program', list, params), true;
  }
  const programMatch = pathname.match(/^\/api\/v1\/programs\/(\d+)$/);
  if (method === 'GET' && programMatch) {
    const program = db.programs.find((p) => p.id === Number(programMatch[1]));
    if (!program) return sendError(res, 404, 'Program tidak ditemukan', 'Program not found'), true;
    const travel = db.travels.find((t) => t.id === program.travelId) || db.travels[0];
    const isEnrolled = db.enrolledProgramIds.includes(program.id);
    return sendSuccess(res, 200, 'Detail program', {
      ...toProgramSummary(program),
      description: program.description,
      facilities: program.facilities,
      travel,
      mutowif: program.mutowif,
      logistics: program.logistics,
      jamaahFeatures: db.jamaahFeatures.map((f) => ({ ...f, unlocked: isEnrolled })),
      isEnrolled
    }), true;
  }
  return false;
}

function handleJourneysAndPayments(method, pathname, params, body, res) {
  if (method === 'GET' && pathname === '/api/v1/journeys') {
    const list = db.enrolledProgramIds.map((id) => {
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
        readinessPercent: buildJourneyDetail(db, p.id).readiness.overallPercent
      };
    });
    return sendList(res, 'Daftar perjalanan saya', list, params), true;
  }
  if (method === 'POST' && pathname === '/api/v1/journeys/enroll') {
    const programId = Number(body.programId);
    const program = db.programs.find((p) => p.id === programId);
    if (!program) return sendError(res, 404, 'Program tidak ditemukan', 'Program not found'), true;
    if (!db.enrolledProgramIds.includes(programId)) db.enrolledProgramIds.push(programId);
    if (body.promoCode) db.appliedPromoByProgram[programId] = body.promoCode;
    return sendSuccess(res, 201, 'Berhasil mengikuti program', buildJourneyDetail(db, programId)), true;
  }
  const journeyMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)$/);
  if (method === 'GET' && journeyMatch) {
    const detail = buildJourneyDetail(db, Number(journeyMatch[1]));
    return detail
      ? sendSuccess(res, 200, 'Detail perjalanan', detail)
      : sendError(res, 404, 'Perjalanan tidak ditemukan', 'Journey not found'), true;
  }
  const idCardMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/id-card$/);
  if (method === 'GET' && idCardMatch) {
    const card = buildIdCard(db, Number(idCardMatch[1]));
    return card
      ? sendSuccess(res, 200, 'Kartu jamaah digital', card)
      : sendError(res, 404, 'Program tidak ditemukan', 'Program not found'), true;
  }
  const docsMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/docs$/);
  if (method === 'GET' && docsMatch) {
    return sendList(res, 'Daftar dokumen perjalanan', getDocsForProgram(db, Number(docsMatch[1])), params), true;
  }
  const docUploadMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/docs\/([^/]+)\/upload$/);
  if (method === 'POST' && docUploadMatch) {
    const docs = getDocsForProgram(db, Number(docUploadMatch[1]));
    const doc = docs.find((d) => d.key === docUploadMatch[2]);
    if (!doc) return sendError(res, 404, 'Dokumen tidak ditemukan', 'Document not found'), true;
    doc.status = 'uploaded';
    return sendSuccess(res, 200, 'Dokumen berhasil diunggah (simulasi)', doc), true;
  }
  const docPatchMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/docs\/([^/]+)$/);
  if (method === 'PATCH' && docPatchMatch) {
    const docs = getDocsForProgram(db, Number(docPatchMatch[1]));
    const doc = docs.find((d) => d.key === docPatchMatch[2]);
    if (!doc) return sendError(res, 404, 'Dokumen tidak ditemukan', 'Document not found'), true;
    doc.status = body.uploaded ? 'uploaded' : 'pending';
    return sendSuccess(res, 200, 'Status dokumen diperbarui', doc), true;
  }
  const logisticsMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/logistics$/);
  if (method === 'GET' && logisticsMatch) {
    const p = db.programs.find((x) => x.id === Number(logisticsMatch[1]));
    return p
      ? sendSuccess(res, 200, 'Informasi penerbangan & hotel', p.logistics)
      : sendError(res, 404, 'Program tidak ditemukan', 'Program not found'), true;
  }
  const checklistMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/checklist$/);
  if (method === 'GET' && checklistMatch) {
    return sendList(res, 'Checklist persiapan', getChecklistForProgram(db, Number(checklistMatch[1])), params), true;
  }
  const checklistPatchMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/checklist\/([^/]+)$/);
  if (method === 'PATCH' && checklistPatchMatch) {
    const items = getChecklistForProgram(db, Number(checklistPatchMatch[1]));
    const item = items.find((x) => x.id === checklistPatchMatch[2]);
    if (!item) return sendError(res, 404, 'Item checklist tidak ditemukan', 'Checklist item not found'), true;
    item.completed = !!body.completed;
    return sendSuccess(res, 200, 'Checklist diperbarui', item), true;
  }
  const rundownMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/rundown$/);
  if (method === 'GET' && rundownMatch) {
    const programId = Number(rundownMatch[1]);
    return sendList(res, 'Rundown perjalanan', db.rundownsByProgram[programId] || db.rundownsByProgram[1], params), true;
  }
  const sosMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/sos$/);
  if (method === 'POST' && sosMatch) {
    const programId = Number(sosMatch[1]);
    db.sosByProgram[programId] = { active: !!body.active, updatedAt: new Date().toISOString() };
    return sendSuccess(res, 200, body.active ? 'Sinyal bantuan dikirim' : 'Status bantuan ditutup', getSosStatus(db, programId)), true;
  }
  if (method === 'GET' && pathname === '/api/v1/payments/banks') {
    return sendList(res, 'Daftar bank pembayaran', db.banks, params), true;
  }
  const payMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/payments$/);
  if (method === 'GET' && payMatch) {
    return sendSuccess(res, 200, 'Ringkasan pembayaran', getPaymentOverview(db, Number(payMatch[1]))), true;
  }
  if (method === 'POST' && payMatch) {
    const programId = Number(payMatch[1]);
    const record = {
      id: `pay-${Date.now()}`,
      programId,
      amount: Number(body.amount || 0),
      plan: body.plan === 'lunas' ? 'lunas' : 'cicilan',
      method: body.method || 'Virtual Account',
      bankCode: body.bankCode || 'BSI',
      paidAt: new Date().toISOString(),
      status: 'paid'
    };
    if (!db.paymentsByProgram[programId]) db.paymentsByProgram[programId] = [];
    db.paymentsByProgram[programId].push(record);
    return sendSuccess(res, 201, 'Pembayaran tercatat', record), true;
  }
  return false;
}

function handleFinanceAndWorship(method, pathname, params, body, res) {
  if (method === 'GET' && pathname === '/api/v1/finance/transactions') {
    const scope = params.get('scope') === 'mutowif' ? 'mutowif' : 'jamaah';
    return sendSuccess(res, 200, 'Ringkasan transaksi', buildTransactionSummary(db, scope)), true;
  }
  if (method === 'POST' && pathname === '/api/v1/finance/transactions') {
    const scope = body.scope === 'mutowif' ? 'mutowif' : 'jamaah';
    const entry = {
      id: `trx-${Date.now()}`,
      scope,
      kind: body.kind === 'out' ? 'out' : 'in',
      title: body.title || 'Transaksi',
      amount: Number(body.amount || 0),
      date: new Date().toISOString().slice(0, 10),
      source: body.source || 'Manual'
    };
    db.transactions[scope].push(entry);
    return sendSuccess(res, 201, 'Transaksi tersimpan', entry), true;
  }
  const txDeleteMatch = pathname.match(/^\/api\/v1\/finance\/transactions\/([^/]+)$/);
  if (method === 'DELETE' && txDeleteMatch) {
    const id = txDeleteMatch[1];
    for (const scope of ['jamaah', 'mutowif']) {
      const idx = db.transactions[scope].findIndex((t) => t.id === id);
      if (idx >= 0) {
        const [removed] = db.transactions[scope].splice(idx, 1);
        return sendSuccess(res, 200, 'Transaksi dihapus', removed), true;
      }
    }
    return sendError(res, 404, 'Transaksi tidak ditemukan', 'Transaction not found'), true;
  }
  if (method === 'POST' && pathname === '/api/v1/finance/receipts/scan') {
    const scope = body.scope === 'mutowif' ? 'mutowif' : 'jamaah';
    const entry = {
      id: `trx-ocr-${Date.now()}`,
      scope,
      kind: 'out',
      title: body.title || (scope === 'mutowif' ? 'Pengeluaran dari foto struk' : 'Belanja dari foto struk'),
      amount: 45000,
      date: new Date().toISOString().slice(0, 10),
      source: 'Foto struk · simulasi'
    };
    db.transactions[scope].push(entry);
    return sendSuccess(res, 201, 'Struk dipindai (simulasi)', entry), true;
  }
  if (method === 'GET' && pathname === '/api/v1/finance/savings') {
    return sendList(res, 'Daftar target tabungan', db.savings, params), true;
  }
  if (method === 'POST' && pathname === '/api/v1/finance/savings') {
    const goal = {
      id: `sav-${Date.now()}`,
      name: body.name || 'Target Ibadah',
      targetAmount: Number(body.targetAmount || 0),
      currentAmount: Number(body.initialAmount || 0)
    };
    db.savings.push(goal);
    return sendSuccess(res, 201, 'Target tabungan dibuat', goal), true;
  }
  const topupMatch = pathname.match(/^\/api\/v1\/finance\/savings\/([^/]+)\/topup$/);
  if (method === 'POST' && topupMatch) {
    const goal = db.savings.find((s) => s.id === topupMatch[1]);
    if (!goal) return sendError(res, 404, 'Target tabungan tidak ditemukan', 'Saving goal not found'), true;
    goal.currentAmount += Math.max(0, Number(body.amount || 0));
    return sendSuccess(res, 200, 'Tabungan ditambahkan', goal), true;
  }
  if (method === 'GET' && pathname === '/api/v1/worship/guides') {
    return sendList(res, 'Panduan tuntunan umroh', db.worshipGuides, params), true;
  }
  if (method === 'GET' && pathname === '/api/v1/worship/prayers') {
    return sendList(res, 'Kumpulan doa pilihan', db.prayers, params), true;
  }
  return false;
}

function handleMutowifAndLive(method, pathname, params, body, res) {
  if (method === 'GET' && pathname === '/api/v1/mutowif/dashboard') {
    return sendSuccess(res, 200, 'Dashboard Mutowif', buildMutowifDashboard(db)), true;
  }
  if (method === 'GET' && pathname === '/api/v1/mutowif/schedules') {
    const assigned = db.programs.filter((p) => p.mutowif.name === db.users.mutowif.name).map(toProgramSummary);
    return sendList(res, 'Jadwal penugasan Mutowif', assigned, params), true;
  }
  const membersMatch = pathname.match(/^\/api\/v1\/mutowif\/groups\/(\d+)\/members$/);
  if (method === 'GET' && membersMatch) {
    const members = db.groupMembers[Number(membersMatch[1])] || db.groupMembers[1] || [];
    return sendList(res, 'Daftar jamaah rombongan', members, params), true;
  }
  const memberDocsMatch = pathname.match(/^\/api\/v1\/mutowif\/groups\/(\d+)\/members\/([^/]+)\/docs$/);
  if (method === 'PATCH' && memberDocsMatch) {
    const members = db.groupMembers[Number(memberDocsMatch[1])] || db.groupMembers[1] || [];
    const member = members.find((m) => m.id === memberDocsMatch[2]);
    if (!member) return sendError(res, 404, 'Jamaah tidak ditemukan', 'Member not found'), true;
    if (body.docs && typeof body.docs === 'object') {
      member.docs = { ...member.docs, ...body.docs };
    }
    return sendSuccess(res, 200, 'Status dokumen jamaah diperbarui', member), true;
  }
  if (method === 'GET' && pathname === '/api/v1/mutowif/tasks') {
    return sendList(res, 'Daftar tugas Mutowif', db.mutowifTasks, params), true;
  }
  const taskPatchMatch = pathname.match(/^\/api\/v1\/mutowif\/tasks\/([^/]+)$/);
  if (method === 'PATCH' && taskPatchMatch) {
    const task = db.mutowifTasks.find((t) => t.id === taskPatchMatch[1]);
    if (!task) return sendError(res, 404, 'Tugas tidak ditemukan', 'Task not found'), true;
    task.completed = !!body.completed;
    return sendSuccess(res, 200, 'Status tugas diperbarui', task), true;
  }
  const liveMatch = pathname.match(/^\/api\/v1\/live-sessions\/(\d+)$/);
  if (method === 'GET' && liveMatch) {
    return sendSuccess(res, 200, 'Status sesi live', getLiveSession(db, Number(liveMatch[1]))), true;
  }
  const liveActionMatch = pathname.match(/^\/api\/v1\/live-sessions\/(\d+)\/(start|stop)$/);
  if (method === 'POST' && liveActionMatch) {
    const session = getLiveSession(db, Number(liveActionMatch[1]));
    session.isOpen = liveActionMatch[2] === 'start';
    session.updatedAt = new Date().toISOString();
    return sendSuccess(res, 200, session.isOpen ? 'Sesi live dibuka' : 'Sesi live ditutup', session), true;
  }
  return false;
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') return sendText(res, 204, 'text/plain', '');
  const parsed = new URL(req.url, `http://${HOST}:${PORT}`);
  const { pathname, searchParams } = parsed;
  const method = req.method;

  if (handleStaticDocs(method, pathname, res)) return;

  let body = {};
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    try { body = await readJsonBody(req); }
    catch (_) { return sendError(res, 400, 'Body JSON tidak valid', 'Invalid JSON body'); }
  }

  if (handleAuth(method, pathname, searchParams, body, res)) return;
  if (handleCatalogAndContent(method, pathname, searchParams, res)) return;
  if (handleJourneysAndPayments(method, pathname, searchParams, body, res)) return;
  if (handleFinanceAndWorship(method, pathname, searchParams, body, res)) return;
  if (handleMutowifAndLive(method, pathname, searchParams, body, res)) return;

  return sendError(res, 404, 'Endpoint tidak ditemukan', `Not found: ${pathname}`);
}

function startServer(port = PORT, host = HOST) {
  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      console.error('[MockAPI Error]', err);
      sendError(res, 500, 'Terjadi kesalahan internal server', 'Internal server error');
    });
  });
  return server.listen(port, host);
}

if (require.main === module) {
  startServer(PORT, HOST);
  console.log(`Go Umroh Mock API (Envelope Mode) running at http://${HOST}:${PORT}`);
  console.log(`Swagger UI  : http://${HOST}:${PORT}/docs`);
  console.log(`OpenAPI JSON: http://${HOST}:${PORT}/openapi.json`);
  console.log(`OpenAPI YAML: http://${HOST}:${PORT}/openapi.yaml`);
}

module.exports = { startServer };
