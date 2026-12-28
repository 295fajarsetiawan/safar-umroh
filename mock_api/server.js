'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { createInitialData } = require('./data/seed');

const PORT = Number(process.env.PORT || 4010);
const HOST = process.env.HOST || '127.0.0.1';
const db = createInitialData();

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization'
  });
  res.end(JSON.stringify(data));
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
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try { resolve(JSON.parse(raw)); }
      catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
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

function getDocsForProgram(programId) {
  if (!db.docsByProgram[programId]) {
    db.docsByProgram[programId] = db.docsByProgram[1].map((d) => ({
      ...d,
      status: d.selfUpload ? 'pending' : 'processing'
    }));
  }
  return db.docsByProgram[programId];
}

function getChecklistForProgram(programId) {
  const travelList = db.travelChecklists[programId] || [
    { id: `trv-${programId}-1`, label: 'Bukti ikut manasik program', source: 'Travel', completed: false },
    { id: `trv-${programId}-2`, label: 'Salinan paspor untuk travel', source: 'Travel', completed: false }
  ];
  db.travelChecklists[programId] = travelList;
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
  const docs = getDocsForProgram(programId);
  const docsDone = docs.filter((d) => d.status === 'uploaded' || d.status === 'verified').length;
  const checklist = getChecklistForProgram(programId);
  const checklistDone = checklist.filter((c) => c.completed).length;
  const payment = getPaymentOverview(programId);
  const netCost = Math.max(0, payment.totalAmount - payment.discountAmount);
  const paymentRatio = netCost > 0 ? Math.min(1, Number((payment.paidAmount / netCost).toFixed(2))) : 1;
  const overallPercent = Math.round(
    ((docsDone / docs.length) * 0.35 + (checklistDone / checklist.length) * 0.35 + paymentRatio * 0.30) * 100
  );
  return {
    overallPercent,
    docsDone,
    docsTotal: docs.length,
    checklistDone,
    checklistTotal: checklist.length,
    paymentRatio
  };
}

function getLiveSession(programId) {
  if (!db.liveSessions[programId]) {
    const program = db.programs.find((p) => p.id === programId);
    db.liveSessions[programId] = {
      programId,
      isOpen: false,
      roomCode: `LIVE-SFR-${programId}`,
      hostName: program ? program.mutowif.name : 'Mutowif Safar',
      updatedAt: new Date().toISOString()
    };
  }
  return db.liveSessions[programId];
}

function getSosStatus(programId) {
  const program = db.programs.find((p) => p.id === programId);
  const saved = db.sosByProgram[programId] || { active: false, updatedAt: null };
  return {
    programId,
    active: saved.active,
    meetingPoint: program ? program.logistics.meetingPoint : 'Lobi Utama Hotel',
    updatedAt: saved.updatedAt
  };
}

function buildJourneyDetail(programId) {
  const program = db.programs.find((p) => p.id === programId);
  if (!program) return null;
  const travel = db.travels.find((t) => t.id === program.travelId) || db.travels[0];
  return {
    program: toProgramSummary(program),
    travel,
    mutowif: program.mutowif,
    logistics: program.logistics,
    readiness: getReadiness(programId),
    announcement: db.announcement,
    paymentSummary: getPaymentOverview(programId),
    liveSession: getLiveSession(programId),
    sosStatus: getSosStatus(programId)
  };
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

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') return sendText(res, 204, 'text/plain', '');
  const parsed = new URL(req.url, `http://${HOST}:${PORT}`);
  const pathname = parsed.pathname;
  const method = req.method;

  if (method === 'GET' && pathname === '/docs') {
    return sendText(res, 200, 'text/html; charset=utf-8', renderSwaggerHtml());
  }
  if (method === 'GET' && pathname === '/openapi.json') {
    return sendText(res, 200, 'application/json; charset=utf-8', fs.readFileSync(path.join(__dirname, 'openapi.json'), 'utf8'));
  }
  if (method === 'GET' && pathname === '/openapi.yaml') {
    return sendText(res, 200, 'application/yaml; charset=utf-8', fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));
  }

  let body = {};
  if (['POST', 'PUT', 'PATCH'].includes(method)) {
    try { body = await readJsonBody(req); }
    catch (_) { return sendJson(res, 400, { error: 'Invalid JSON body' }); }
  }

  // Auth
  if (method === 'POST' && pathname === '/api/v1/auth/login') {
    const role = body.role === 'mutowif' ? 'mutowif' : 'jamaah';
    return sendJson(res, 200, {
      accessToken: `mock-access-token-${role}`,
      refreshToken: `mock-refresh-token-${role}`,
      user: db.users[role]
    });
  }
  if (method === 'POST' && pathname === '/api/v1/auth/register') {
    db.users.jamaah = {
      ...db.users.jamaah,
      name: body.name || db.users.jamaah.name,
      email: body.email || db.users.jamaah.email,
      phone: body.phone || db.users.jamaah.phone
    };
    return sendJson(res, 201, {
      accessToken: 'mock-access-token-jamaah',
      refreshToken: 'mock-refresh-token-jamaah',
      user: db.users.jamaah
    });
  }
  if (method === 'GET' && pathname === '/api/v1/auth/me') {
    const role = parsed.searchParams.get('role') === 'mutowif' ? 'mutowif' : 'jamaah';
    return sendJson(res, 200, db.users[role]);
  }
  if (method === 'PUT' && pathname === '/api/v1/auth/me') {
    const role = body.role === 'mutowif' ? 'mutowif' : 'jamaah';
    db.users[role] = {
      ...db.users[role],
      name: body.name || db.users[role].name,
      email: body.email || db.users[role].email,
      phone: body.phone || db.users[role].phone
    };
    return sendJson(res, 200, db.users[role]);
  }

  // Content
  if (method === 'GET' && pathname === '/api/v1/home/banners') return sendJson(res, 200, db.banners);
  if (method === 'GET' && pathname === '/api/v1/promos') return sendJson(res, 200, db.promos);
  if (method === 'GET' && pathname === '/api/v1/articles') {
    const kind = parsed.searchParams.get('kind');
    return sendJson(res, 200, kind ? db.articles.filter((a) => a.kind === kind) : db.articles);
  }
  if (method === 'GET' && pathname === '/api/v1/announcements/latest') return sendJson(res, 200, db.announcement);

  // Travels
  if (method === 'GET' && pathname === '/api/v1/travels') return sendJson(res, 200, db.travels);
  const travelMatch = pathname.match(/^\/api\/v1\/travels\/([^/]+)$/);
  if (method === 'GET' && travelMatch) {
    const travel = db.travels.find((t) => t.id === travelMatch[1]);
    if (!travel) return sendJson(res, 404, { error: 'Travel not found' });
    const programs = db.programs.filter((p) => p.travelId === travel.id).map(toProgramSummary);
    return sendJson(res, 200, { travel, programs });
  }

  // Programs
  if (method === 'GET' && pathname === '/api/v1/programs') {
    const type = parsed.searchParams.get('type');
    const travelId = parsed.searchParams.get('travelId');
    let list = db.programs;
    if (type) list = list.filter((p) => p.type === type);
    if (travelId) list = list.filter((p) => p.travelId === travelId);
    return sendJson(res, 200, list.map(toProgramSummary));
  }
  const programMatch = pathname.match(/^\/api\/v1\/programs\/(\d+)$/);
  if (method === 'GET' && programMatch) {
    const program = db.programs.find((p) => p.id === Number(programMatch[1]));
    if (!program) return sendJson(res, 404, { error: 'Program not found' });
    const travel = db.travels.find((t) => t.id === program.travelId) || db.travels[0];
    const isEnrolled = db.enrolledProgramIds.includes(program.id);
    return sendJson(res, 200, {
      ...toProgramSummary(program),
      description: program.description,
      facilities: program.facilities,
      travel,
      mutowif: program.mutowif,
      logistics: program.logistics,
      jamaahFeatures: db.jamaahFeatures.map((f) => ({ ...f, unlocked: isEnrolled })),
      isEnrolled
    });
  }

  // Journeys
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
        readinessPercent: getReadiness(p.id).overallPercent
      };
    });
    return sendJson(res, 200, list);
  }
  if (method === 'POST' && pathname === '/api/v1/journeys/enroll') {
    const programId = Number(body.programId);
    const program = db.programs.find((p) => p.id === programId);
    if (!program) return sendJson(res, 404, { error: 'Program not found' });
    if (!db.enrolledProgramIds.includes(programId)) db.enrolledProgramIds.push(programId);
    if (body.promoCode) db.appliedPromoByProgram[programId] = body.promoCode;
    return sendJson(res, 201, buildJourneyDetail(programId));
  }

  const journeyMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)$/);
  if (method === 'GET' && journeyMatch) {
    const detail = buildJourneyDetail(Number(journeyMatch[1]));
    return detail ? sendJson(res, 200, detail) : sendJson(res, 404, { error: 'Journey not found' });
  }

  const idCardMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/id-card$/);
  if (method === 'GET' && idCardMatch) {
    const programId = Number(idCardMatch[1]);
    const p = db.programs.find((x) => x.id === programId);
    if (!p) return sendJson(res, 404, { error: 'Program not found' });
    const travel = db.travels.find((t) => t.id === p.travelId) || db.travels[0];
    const jamaahCode = `SFR-2027-0${p.id}4`;
    return sendJson(res, 200, {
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
  }

  const docsMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/docs$/);
  if (method === 'GET' && docsMatch) return sendJson(res, 200, getDocsForProgram(Number(docsMatch[1])));

  const docPatchMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/docs\/([^/]+)$/);
  if (method === 'PATCH' && docPatchMatch) {
    const docs = getDocsForProgram(Number(docPatchMatch[1]));
    const doc = docs.find((d) => d.key === docPatchMatch[2]);
    if (!doc) return sendJson(res, 404, { error: 'Document not found' });
    doc.status = body.uploaded ? 'uploaded' : 'pending';
    return sendJson(res, 200, doc);
  }

  const logisticsMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/logistics$/);
  if (method === 'GET' && logisticsMatch) {
    const p = db.programs.find((x) => x.id === Number(logisticsMatch[1]));
    return p ? sendJson(res, 200, p.logistics) : sendJson(res, 404, { error: 'Program not found' });
  }

  const checklistMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/checklist$/);
  if (method === 'GET' && checklistMatch) return sendJson(res, 200, getChecklistForProgram(Number(checklistMatch[1])));

  const checklistPatchMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/checklist\/([^/]+)$/);
  if (method === 'PATCH' && checklistPatchMatch) {
    const items = getChecklistForProgram(Number(checklistPatchMatch[1]));
    const item = items.find((x) => x.id === checklistPatchMatch[2]);
    if (!item) return sendJson(res, 404, { error: 'Checklist item not found' });
    item.completed = !!body.completed;
    return sendJson(res, 200, item);
  }

  const rundownMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/rundown$/);
  if (method === 'GET' && rundownMatch) {
    const programId = Number(rundownMatch[1]);
    return sendJson(res, 200, db.rundownsByProgram[programId] || db.rundownsByProgram[1]);
  }

  const sosMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/sos$/);
  if (method === 'POST' && sosMatch) {
    const programId = Number(sosMatch[1]);
    db.sosByProgram[programId] = { active: !!body.active, updatedAt: new Date().toISOString() };
    return sendJson(res, 200, getSosStatus(programId));
  }

  // Payments
  if (method === 'GET' && pathname === '/api/v1/payments/banks') return sendJson(res, 200, db.banks);
  const payMatch = pathname.match(/^\/api\/v1\/journeys\/(\d+)\/payments$/);
  if (method === 'GET' && payMatch) return sendJson(res, 200, getPaymentOverview(Number(payMatch[1])));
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
    return sendJson(res, 201, record);
  }

  // Finance
  if (method === 'GET' && pathname === '/api/v1/finance/transactions') {
    const scope = parsed.searchParams.get('scope') === 'mutowif' ? 'mutowif' : 'jamaah';
    const list = db.transactions[scope];
    const totalIn = list.filter((x) => x.kind === 'in').reduce((s, x) => s + x.amount, 0);
    const totalOut = list.filter((x) => x.kind === 'out').reduce((s, x) => s + x.amount, 0);
    return sendJson(res, 200, { scope, balance: totalIn - totalOut, totalIn, totalOut, transactions: list });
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
    return sendJson(res, 201, entry);
  }
  if (method === 'GET' && pathname === '/api/v1/finance/savings') return sendJson(res, 200, db.savings);
  if (method === 'POST' && pathname === '/api/v1/finance/savings') {
    const goal = {
      id: `sav-${Date.now()}`,
      name: body.name || 'Target Ibadah',
      targetAmount: Number(body.targetAmount || 0),
      currentAmount: Number(body.initialAmount || 0)
    };
    db.savings.push(goal);
    return sendJson(res, 201, goal);
  }

  // Worship
  if (method === 'GET' && pathname === '/api/v1/worship/guides') return sendJson(res, 200, db.worshipGuides);
  if (method === 'GET' && pathname === '/api/v1/worship/prayers') return sendJson(res, 200, db.prayers);

  // Mutowif
  if (method === 'GET' && pathname === '/api/v1/mutowif/dashboard') {
    const assigned = db.programs.filter((p) => p.mutowif.name === db.users.mutowif.name);
    const members = db.groupMembers[1] || [];
    const incompleteMembersCount = members.filter((m) => Object.values(m.docs).some((ok) => !ok)).length;
    const pendingTasksCount = db.mutowifTasks.filter((t) => !t.completed).length;
    return sendJson(res, 200, {
      mutowif: db.users.mutowif,
      nextProgram: assigned[0] ? toProgramSummary(assigned[0]) : null,
      assignedCount: assigned.length,
      incompleteMembersCount,
      pendingTasksCount,
      announcement: db.announcement
    });
  }
  if (method === 'GET' && pathname === '/api/v1/mutowif/schedules') {
    const assigned = db.programs.filter((p) => p.mutowif.name === db.users.mutowif.name).map(toProgramSummary);
    return sendJson(res, 200, assigned);
  }
  const membersMatch = pathname.match(/^\/api\/v1\/mutowif\/groups\/(\d+)\/members$/);
  if (method === 'GET' && membersMatch) {
    return sendJson(res, 200, db.groupMembers[Number(membersMatch[1])] || db.groupMembers[1]);
  }
  if (method === 'GET' && pathname === '/api/v1/mutowif/tasks') return sendJson(res, 200, db.mutowifTasks);
  const taskPatchMatch = pathname.match(/^\/api\/v1\/mutowif\/tasks\/([^/]+)$/);
  if (method === 'PATCH' && taskPatchMatch) {
    const task = db.mutowifTasks.find((t) => t.id === taskPatchMatch[1]);
    if (!task) return sendJson(res, 404, { error: 'Task not found' });
    task.completed = !!body.completed;
    return sendJson(res, 200, task);
  }

  // Live Session
  const liveMatch = pathname.match(/^\/api\/v1\/live-sessions\/(\d+)$/);
  if (method === 'GET' && liveMatch) return sendJson(res, 200, getLiveSession(Number(liveMatch[1])));
  const liveActionMatch = pathname.match(/^\/api\/v1\/live-sessions\/(\d+)\/(start|stop)$/);
  if (method === 'POST' && liveActionMatch) {
    const session = getLiveSession(Number(liveActionMatch[1]));
    session.isOpen = liveActionMatch[2] === 'start';
    session.updatedAt = new Date().toISOString();
    return sendJson(res, 200, session);
  }

  return sendJson(res, 404, { error: 'Endpoint not found', path: pathname });
}

function startServer(port = PORT, host = HOST) {
  const server = http.createServer((req, res) => {
    handleRequest(req, res).catch((err) => {
      sendJson(res, 500, { error: 'Internal server error', message: err.message });
    });
  });
  return server.listen(port, host);
}

if (require.main === module) {
  startServer(PORT, HOST);
  console.log(`Go Umroh Mock API running at http://${HOST}:${PORT}`);
  console.log(`Swagger UI  : http://${HOST}:${PORT}/docs`);
  console.log(`OpenAPI JSON: http://${HOST}:${PORT}/openapi.json`);
  console.log(`OpenAPI YAML: http://${HOST}:${PORT}/openapi.yaml`);
}

module.exports = { startServer };
