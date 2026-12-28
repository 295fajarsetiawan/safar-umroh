// Checklist perjalanan dan ruang WebRTC lokal untuk prototipe dua tab.
const travelPacking = {
  1:['Bukti ikut manasik Ramadan','Form kesehatan dari travel','Ukuran seragam rombongan','Salinan paspor untuk travel'],
  2:['Bukti ikut manasik Plus Turki','Dokumen tambahan rute Turki','Ukuran seragam rombongan','Form kesehatan dari travel'],
  3:['Bukti ikut manasik Haji','Dokumen keberangkatan dari travel','Form kesehatan dari travel','Perlengkapan khusus sesuai arahan travel'],
  4:['Bukti ikut manasik tema Kurban','Form kesehatan dari travel','Ukuran seragam rombongan'],
  5:['Bukti ikut manasik reguler','Form kesehatan dari travel','Salinan paspor untuk travel']
};

function completedCount(items, prefix) {
  return items.filter((_,i) => !!state.packing[`${prefix}-${i}`]).length;
}
function checklistSection(title, source, items, prefix) {
  const completed = completedCount(items,prefix);
  return `<div class="check-section"><div class="section"><h3>${title}</h3><span class="check-source ${source === 'Travel' ? 'travel' : ''}">${source}</span></div><p class="muted" style="font-size:11px;margin:3px 0">${completed} dari ${items.length} selesai</p><div class="progress"><span style="width:${items.length ? completed/items.length*100 : 0}%"></span></div>${items.map((item,i) => `<label class="check"><input type="checkbox" ${state.packing[`${prefix}-${i}`] ? 'checked' : ''} onchange="state.packing['${prefix}-${i}']=this.checked;save();renderKeepScroll()"><span>${item}</span></label>`).join('')}</div>`;
}

packingV2 = function() {
  const t = trips.find(x => x.id === state.selectedTrip) || trips[0];
  const items = travelPacking[t.id] || [];
  return `${shell('Checklist Persiapan',t.name,'journey-detail')}<div class="notice">Checklist umum berlaku untuk semua perjalanan. Checklist travel ditentukan sesuai program yang Anda ikuti.</div>${checklistSection('Perlengkapan umum','Umum',packingItems,'global')}${checklistSection('Persiapan dari travel','Travel',items,`travel-${t.id}`)}`;
};

const baseJourneyDetail = journeyDetailV3;
journeyDetailV3 = function() {
  const base = baseJourneyDetail();
  if (!state.joined.includes(state.selectedTrip)) return base;
  const general = completedCount(packingItems,'global');
  const travel = completedCount(travelPacking[state.selectedTrip] || [],`travel-${state.selectedTrip}`);
  const total = packingItems.length + (travelPacking[state.selectedTrip] || []).length;
  return base.replace(/\d+ dari 8 sudah disiapkan/,`${general+travel} dari ${total} selesai (umum + travel)`) + liveCardJamaah();
};

const rtcRoomsKey = 'safarLiveRooms';
let rtcRole = null;
let rtcRoomId = null;
let rtcMemberId = null;
let rtcChannel = null;
let rtcLocalStream = null;
let rtcRemoteStream = null;
const rtcRemoteStreams = new Map();
let rtcClientPeer = null;
const rtcHostPeers = new Map();
const rtcEarlyCandidates = new Map();

function readRooms() {
  try { return JSON.parse(localStorage.getItem(rtcRoomsKey) || '{}'); }
  catch (_) { return {}; }
}
function roomInfo(id) { return readRooms()[id] || null; }
function roomIsOpen(id) { const room=roomInfo(id); return !!(room && room.open); }
function writeRoom(id, open, hostId) {
  const rooms=readRooms();
  rooms[id] = {open,hostId:open ? hostId : null,changedAt:Date.now()};
  localStorage.setItem(rtcRoomsKey,JSON.stringify(rooms));
}
function liveCardJamaah() {
  const open=roomIsOpen(state.selectedTrip);
  return `<div class="section"><h3>Sesi live Mutowif</h3></div><div class="live-card"><div class="row"><strong>WebRTC bersama Mutowif</strong><span class="live-badge ${open ? '' : 'off'}">${open ? '● LIVE' : 'Belum dimulai'}</span></div><h4>${open ? 'Ruang sudah dibuka' : 'Menunggu Mutowif'}</h4><p>${open ? 'Anda dapat bergabung langsung dari detail perjalanan ini.' : 'Tombol bergabung akan tersedia setelah Mutowif membuka sesi.'}</p><button ${open ? '' : 'disabled'} onclick="joinLiveRoom()">${open ? 'Gabung sesi live →' : 'Belum dapat bergabung'}</button></div>`;
}
function liveCardMutowif() {
  const open=roomIsOpen(state.selectedTrip);
  const own=rtcRole === 'host' && rtcRoomId === state.selectedTrip;
  return `<div class="section"><h3>Sesi live jamaah</h3></div><div class="live-card"><div class="row"><strong>Ruang WebRTC</strong><span class="live-badge ${open ? '' : 'off'}">${open ? '● LIVE' : 'Tertutup'}</span></div><h4>${open ? 'Jamaah dapat bergabung' : 'Buka ruang untuk jamaah'}</h4><p>${open ? 'Tombol bergabung muncul pada detail perjalanan Jamaah.' : 'Kamera dan mikrofon diminta saat Anda membuka ruang.'}</p>${open ? `<button ${own ? '' : 'disabled'} onclick="go('live-room')">${own ? 'Kembali ke ruang →' : 'Aktif di tab Mutowif lain'}</button>` : `<button onclick="startLiveRoom()">Buka sesi live →</button>`}</div>`;
}

const baseMutowif = enhancedMutowif;
enhancedMutowif = function() {
  if (state.page === 'live-room') return liveRoomScreen(true);
  const base=baseMutowif();
  return state.page === 'group' ? base + liveCardMutowif() : base;
};
const baseJamaah = enhancedJamaah;
enhancedJamaah = function() {
  if (state.page === 'join-live') return liveRoomScreen(false);
  return baseJamaah();
};

function canUseWebRTC() {
  return typeof RTCPeerConnection !== 'undefined' && typeof BroadcastChannel !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
async function acquireMedia() {
  try { return await navigator.mediaDevices.getUserMedia({video:true,audio:true}); }
  catch (_) { return await navigator.mediaDevices.getUserMedia({audio:true}); }
}
function newMemberId() { return Math.random().toString(36).slice(2,11); }
function signal(message) { if (rtcChannel) rtcChannel.postMessage({room:rtcRoomId,from:rtcMemberId,...message}); }
function attachStreams() {
  const local=document.getElementById('rtc-local');
  const remote=document.getElementById('rtc-remote');
  const grid=document.getElementById('rtc-remote-grid');
  const placeholder=document.getElementById('rtc-status');
  if (local && rtcLocalStream) local.srcObject=rtcLocalStream;
  if (remote && rtcRemoteStream) remote.srcObject=rtcRemoteStream;
  if (grid) {
    rtcRemoteStreams.forEach((stream,id) => {
      let video=grid.querySelector(`[data-peer="${id}"]`);
      if(!video){video=document.createElement('video');video.dataset.peer=id;video.autoplay=true;video.playsInline=true;video.className='remote-video';grid.appendChild(video);}
      video.srcObject=stream;
    });
  }
  if (placeholder && (rtcRemoteStream || rtcRemoteStreams.size)) placeholder.style.display='none';
}
function configurePeer(peer, otherId) {
  peer._pendingCandidates=[];
  peer.onicecandidate = event => { if(event.candidate)signal({to:otherId,type:'candidate',candidate:event.candidate.toJSON ? event.candidate.toJSON() : event.candidate}); };
  peer.ontrack = event => { if(rtcRole === 'host')rtcRemoteStreams.set(otherId,event.streams[0]);else rtcRemoteStream=event.streams[0];attachStreams(); };
  peer.onconnectionstatechange = () => {
    if(rtcRole === 'host' && ['closed','failed','disconnected'].includes(peer.connectionState)) {
      rtcRemoteStreams.delete(otherId);
      const video=document.querySelector(`[data-peer="${otherId}"]`);
      if(video)video.remove();
    }
    const status=document.getElementById('rtc-status');
    if(status)status.textContent=peer.connectionState === 'connected' ? 'Terhubung' : `Status: ${peer.connectionState}`;
  };
}
async function applyCandidate(peer, candidate) {
  if (!peer.remoteDescription) { peer._pendingCandidates.push(candidate); return; }
  try { await peer.addIceCandidate(candidate); } catch (_) {}
}
async function flushCandidates(peer) {
  for(const candidate of peer._pendingCandidates)await applyCandidate(peer,candidate);
  peer._pendingCandidates=[];
}
async function hostSignal(message) {
  if(message.room !== rtcRoomId || message.to !== rtcMemberId)return;
  if(message.type === 'offer') {
    const peer=new RTCPeerConnection();
    rtcHostPeers.set(message.from,peer);
    configurePeer(peer,message.from);
    rtcLocalStream.getTracks().forEach(track => peer.addTrack(track,rtcLocalStream));
    await peer.setRemoteDescription(message.sdp);
    await flushCandidates(peer);
    for(const candidate of rtcEarlyCandidates.get(message.from) || [])await applyCandidate(peer,candidate);
    rtcEarlyCandidates.delete(message.from);
    const answer=await peer.createAnswer();
    await peer.setLocalDescription(answer);
    signal({to:message.from,type:'answer',sdp:{type:peer.localDescription.type,sdp:peer.localDescription.sdp}});
  } else if(message.type === 'candidate') {
    const peer=rtcHostPeers.get(message.from);
    if(peer)await applyCandidate(peer,message.candidate);
    else rtcEarlyCandidates.set(message.from,[...(rtcEarlyCandidates.get(message.from) || []),message.candidate]);
  }
}
async function clientSignal(message) {
  if(message.room !== rtcRoomId || message.to !== rtcMemberId || !rtcClientPeer)return;
  if(message.type === 'answer') {
    await rtcClientPeer.setRemoteDescription(message.sdp);
    await flushCandidates(rtcClientPeer);
  } else if(message.type === 'candidate')await applyCandidate(rtcClientPeer,message.candidate);
}
function teardownRTC() {
  if(rtcClientPeer)rtcClientPeer.close();
  rtcClientPeer=null;
  rtcHostPeers.forEach(peer => peer.close());
  rtcHostPeers.clear();
  rtcEarlyCandidates.clear();
  rtcRemoteStreams.clear();
  if(rtcLocalStream)rtcLocalStream.getTracks().forEach(track => track.stop());
  rtcLocalStream=null;rtcRemoteStream=null;
  if(rtcChannel)rtcChannel.close();
  rtcChannel=null;rtcRole=null;rtcRoomId=null;rtcMemberId=null;
}
async function startLiveRoom() {
  if(!canUseWebRTC()){toast('WebRTC tidak tersedia di browser ini');return;}
  const id=state.selectedTrip;
  if(roomIsOpen(id)){toast('Ruang sudah dibuka di tab lain');return;}
  try {
    rtcLocalStream=await acquireMedia();
    rtcRole='host';rtcRoomId=id;rtcMemberId=newMemberId();
    rtcChannel=new BroadcastChannel(`safar-live-${id}`);
    rtcChannel.onmessage=event => { hostSignal(event.data).catch(()=>toast('Koneksi jamaah terputus')); };
    writeRoom(id,true,rtcMemberId);
    go('live-room');
  } catch (_) { teardownRTC();toast('Izin kamera atau mikrofon diperlukan'); }
}
async function joinLiveRoom() {
  const id=state.selectedTrip,room=roomInfo(id);
  if(!room || !room.open){toast('Mutowif belum membuka ruang');return;}
  if(!canUseWebRTC()){toast('WebRTC tidak tersedia di browser ini');return;}
  try {
    rtcLocalStream=await acquireMedia();
    rtcRole='client';rtcRoomId=id;rtcMemberId=newMemberId();
    rtcChannel=new BroadcastChannel(`safar-live-${id}`);
    rtcChannel.onmessage=event => { clientSignal(event.data).catch(()=>toast('Koneksi Mutowif terputus')); };
    rtcClientPeer=new RTCPeerConnection();
    configurePeer(rtcClientPeer,room.hostId);
    rtcLocalStream.getTracks().forEach(track => rtcClientPeer.addTrack(track,rtcLocalStream));
    const offer=await rtcClientPeer.createOffer();
    await rtcClientPeer.setLocalDescription(offer);
    go('join-live');
    signal({to:room.hostId,type:'offer',sdp:{type:rtcClientPeer.localDescription.type,sdp:rtcClientPeer.localDescription.sdp}});
  } catch (_) { teardownRTC();toast('Izin kamera atau mikrofon diperlukan'); }
}
function endLiveRoom() {
  if(rtcRole === 'host' && rtcRoomId !== null)writeRoom(rtcRoomId,false,null);
  teardownRTC();go('group');
}
function leaveLiveRoom() { teardownRTC();go('journey-detail'); }
function toggleMedia(kind) {
  if(!rtcLocalStream)return;
  const tracks=kind === 'audio' ? rtcLocalStream.getAudioTracks() : rtcLocalStream.getVideoTracks();
  tracks.forEach(track => { track.enabled=!track.enabled; });
  const button=document.getElementById(`rtc-${kind}-button`);
  if(button)button.classList.toggle('off',tracks.length ? !tracks[0].enabled : true);
}
function liveRoomScreen(host) {
  const t=trips.find(x=>x.id===state.selectedTrip) || trips[0];
  return `<button class="back" onclick="${host ? 'endLiveRoom()' : 'leaveLiveRoom()'}">←</button><h1 class="title">${host ? 'Ruang Live Mutowif' : 'Live bersama Mutowif'}</h1><p class="subtitle">${t.name}</p><div class="video-stage">${host ? '<div id="rtc-remote-grid" class="remote-grid"></div>' : '<video id="rtc-remote" class="remote-video" autoplay playsinline></video>'}<div class="video-placeholder" id="rtc-status">Menunggu peserta terhubung...</div><video id="rtc-local" class="local-video" autoplay playsinline muted></video></div><div class="video-controls"><button id="rtc-audio-button" onclick="toggleMedia('audio')" aria-label="Nyalakan atau matikan mikrofon">🎙</button><button id="rtc-video-button" onclick="toggleMedia('video')" aria-label="Nyalakan atau matikan kamera">▣</button><button class="hangup" onclick="${host ? 'endLiveRoom()' : 'leaveLiveRoom()'}" aria-label="Akhiri sesi">✕</button></div><div class="live-help">${host ? 'Ruang sedang dibuka. Jamaah yang mengikuti program ini dapat bergabung dari detail perjalanan pada tab lain.' : 'Anda terhubung ke ruang Mutowif pada mockup ini.'}<br>Demo WebRTC ini memakai signaling antartab pada perangkat yang sama.</div>`;
}

const baseRenderV3=render;
render=function(){baseRenderV3();attachStreams();};
const baseSetModeV3=setMode;
setMode=function(mode){
  if(rtcRole === 'host' && rtcRoomId !== null)writeRoom(rtcRoomId,false,null);
  if(rtcRole)teardownRTC();
  baseSetModeV3(mode);
};
window.addEventListener('storage',event => {
  if(event.key !== rtcRoomsKey)return;
  if(rtcRole === 'client' && rtcRoomId !== null && !roomIsOpen(rtcRoomId)) {
    leaveLiveRoom();toast('Mutowif mengakhiri sesi');return;
  }
  if(['journey-detail','group'].includes(state.page))renderKeepScroll();
});
window.addEventListener('beforeunload',() => {
  if(rtcRole === 'host' && rtcRoomId !== null)writeRoom(rtcRoomId,false,null);
  teardownRTC();
});
render();
