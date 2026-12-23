// ================= UI CORE =================
const $ = (q, el) => (el || document).querySelector(q);
const $$ = (q, el) => Array.from((el || document).querySelectorAll(q));
const esc = x => String(x == null ? '' : x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const trunc = (x, n) => { x = String(x == null ? '' : x); return x.length > n ? x.slice(0, n - 1) + '…' : x; };
const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const LSK = { lab: 'nl824.lab.v1', prog: 'nl824.prog.v1', designs: 'nl824.designs.v1', ui: 'nl824.ui.v1' };
const lsGet = k => { try { const t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const TABS = [['start', 'Start here'], ['brief', 'Missions'], ['cases', 'Case studies'], ['equipment', 'Kit'], ['topology', 'Topology'], ['vlans', 'VLANs & Wi-Fi'], ['routing', 'Routing'], ['firewall', 'Firewall'], ['simulate', 'Simulate'], ['review', 'Review'], ['trouble', 'Troubleshooting'], ['videos', 'Videos'], ['handbook', 'Handbook'], ['academy', 'Academy']];

let S = null;
const freshProgress = () => ({ modules: {}, missions: {}, challenges: {}, guide: { active: false, step: 'discover', done: {}, flags: {} }, plan: null, learn: {}, iv: {} });
let P = freshProgress();
const UI = {
  tab: 'start', gv: 'steps', gstep: null, gsearch: '', caseSel: null, caseSize: 'all', mType: 'all', mLevel: 'all', mSearch: '', plan: null,
  lch: 'why', ivLevel: 'all', ivTopic: 'all', ivSearch: '', ivRevise: false, ivOpen: {}, ivq: null, ivShow: false, ivScroll: null, sd: Math.floor(Math.random() * 2147483000) + 1, sdShow: false, gstage: null, sel: null, tool: 'select', cableFrom: null, view: { x: 0, y: 0, k: 1 }, fitted: false, labels: false, topoMode: 'diagram',
  trace: null, tf: { src: '', dst: 'internet', svc: 'https', proto: 'tcp', port: 8080 }, simFail: [], simWan: false, blastSrc: '', blast: null,
  module: null, quiz: {}, swSel: null, portSel: null, modal: null, toast: null, menu: false, pop: null, ffilter: 'all', hints: 0,
  kit: { staff: 20, perStaff: 2, guests: 10, area: 250, floors: 1, desks: 6, phones: 20, cameras: 0, printers: 2, servers: 1, other: 0, isp: 500, growth: 20 },
  sub: { calc: '10.1.20.0/24', lookup: '10.1.70.10' }, catFilter: 'stack'
};
const HIST = { undo: [], redo: [] };
let VER = 0; const MEMO = new Map();
function memo(k, fn) { const key = k + '@' + VER; if (!MEMO.has(key)) { if (MEMO.size > 60) MEMO.clear(); MEMO.set(key, fn()); } return MEMO.get(key); }
const getAudit = () => memo('audit', () => audit(S));
const getStatus = () => memo('status', () => statusAll(S));
const getObjs = () => memo('objs', () => { const c = mkCtx(S); return currentObjectives(S).map(o => ({ o, r: evalObj(S, o, c) })); });
const getGuide = () => memo('guide' + JSON.stringify(P.guide.flags || {}), () => guideChecks(S, P.guide.flags || {}));
const curMission = () => (S.meta.scenario === 'custom' ? S.meta.custom : S.meta.scenario ? missionById(S.meta.scenario) : null);
function markFlag(k) { if (P.guide.flags[k]) return; P.guide.flags[k] = true; saveProgress(); }

function normalize(x) {
  x = cleanDesign(x);
  const d = newState();
  if (!x || typeof x !== 'object' || !Array.isArray(x.devices) || !Array.isArray(x.links) || !Array.isArray(x.vlans)) return null;
  const s = Object.assign({}, d, x);
  s.meta = Object.assign({}, d.meta, x.meta || {});
  s.firewall = Object.assign({}, d.firewall, x.firewall || {});
  s.routing = Object.assign({}, d.routing, x.routing || {});
  s.bom = Object.assign({}, d.bom, x.bom || {});
  s.checklist = x.checklist || {}; s.hits = x.hits || {}; s.ssids = x.ssids || [];
  if (!s.vlans.some(v => v.id === 1)) s.vlans.unshift(mkVlan(1, 'Default', 'default', 1, s));
  return s;
}
function loadState(x, msg) {
  const s = normalize(x); if (!s) { toast('That file is not a Network Lab design.', 'bad'); return false; }
  if (S) { HIST.undo.push(JSON.stringify(S)); HIST.redo.length = 0; }
  S = s; VER++; lastTab = null; UI.sel = null; UI.trace = null; UI.cableFrom = null; UI.portSel = null; UI.swSel = null; UI.fitted = false; UI.blast = null; UI.hints = 0;
  saveAll(); if (msg) toast(msg);
  render(); return true;
}
function mut(fn, o) {
  o = o || {};
  const before = JSON.stringify(S);
  const r = fn(S);
  if (r === false) { if (!o.quiet) render(); return r; }
  if (JSON.stringify(S) !== before) { HIST.undo.push(before); if (HIST.undo.length > 80) HIST.undo.shift(); HIST.redo.length = 0; S.meta.updated = Date.now(); VER++; saveAll(); }
  if (!o.norender) render();
  return r;
}
function undo() { if (!HIST.undo.length) return; HIST.redo.push(JSON.stringify(S)); S = JSON.parse(HIST.undo.pop()); VER++; UI.trace = null; validateSel(); saveAll(); render(); }
function redo() { if (!HIST.redo.length) return; HIST.undo.push(JSON.stringify(S)); S = JSON.parse(HIST.redo.pop()); VER++; UI.trace = null; validateSel(); saveAll(); render(); }
function validateSel() { if (UI.sel && ((UI.sel.k === 'dev' && !dev(S, UI.sel.id)) || (UI.sel.k === 'link' && !linkById(S, UI.sel.id)))) UI.sel = null; }
function step(o, seg) { return seg.charAt(0) === '@' ? o.find(x => String(x.id) === seg.slice(1)) : o[seg]; }
function setPath(obj, path, val) { const segs = path.split('.'); let o = obj; for (let i = 0; i < segs.length - 1; i++) { o = step(o, segs[i]); if (o == null) return; } o[segs[segs.length - 1]] = val; }
function getPath(obj, path) { let o = obj; for (const seg of path.split('.')) { if (o == null) return undefined; o = step(o, seg); } return o; }

// ---------- toast and modal ----------
let toastTimer = null;
function toast(text, kind) { UI.toast = { text, kind: kind || 'ok' }; renderToast(); clearTimeout(toastTimer); toastTimer = setTimeout(() => { UI.toast = null; renderToast(); }, 4200); }
function renderToast() { const t = $('#toast'); if (!t) return; t.className = UI.toast ? 'toast show ' + UI.toast.kind : 'toast'; t.textContent = UI.toast ? UI.toast.text : ''; }
let MODAL_OK = null;
function confirmBox(title, text, okLabel, fn, danger) { MODAL_OK = fn; UI.modal = { kind: 'confirm', title, text, ok: okLabel || 'OK', danger: !!danger }; renderModal(); }
function closeModal() { UI.modal = null; MODAL_OK = null; renderModal(); }

// ---------- persistence ----------
let saveTimer = null;
function saveAll() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => { lsSet(LSK.lab, S); queueCloud(); renderSync(); }, 400);
}
function saveProgress() { lsSet(LSK.prog, P); queueProgCloud(); }
const Cloud = { db: null, user: null, dl: null, uid: null, ready: false, status: 'local', team: [], teamState: 'off', labBusy: false, labAgain: false, lastLab: '', progBusy: false, progAgain: false, lastProg: '', teamWrite: true, timers: {} };
function renderSync() {
  const el = $('#sync'); if (!el) return;
  const m = { local: 'Saved in this browser', cloud: 'Saved to your account', saving: 'Saving…', readonly: 'View only: changes stay in this browser', big: 'Too big for cloud save', error: 'Cloud save failed: kept in this browser' };
  el.textContent = m[Cloud.status] || m.local; el.dataset.s = Cloud.status;
}
async function initCloud() {
  try {
    if (!window.claude || typeof window.claude.use !== 'function') { Cloud.dl = localDownloads(); Cloud.standalone = true; render(); return; }
    const [db, user, dl] = await Promise.all([window.claude.use('db'), window.claude.use('user'), window.claude.use('downloads')]);
    Cloud.dl = dl || null; Cloud.user = user || null;
    if (dl) render();
    if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    Cloud.db = db; Cloud.uid = id;
    const lab = await db.doc(`data/users/${id}/lab`).get();
    if (lab.exists) { const d = lab.data(); if (d && d.state && (+d.updated || 0) > (S.meta.updated || 0)) { const s = normalize(d.state); if (s) { S = s; VER++; lsSet(LSK.lab, S); toast('Loaded your lab from your account'); } } Cloud.lastLab = JSON.stringify(d && d.state); }
    const pr = await db.doc(`data/users/${id}/progress`).get();
    if (pr.exists) { const d = pr.data() || {}; for (const k of ['modules', 'missions', 'challenges', 'learn', 'iv']) P[k] = Object.assign({}, d[k] || {}, P[k] || {}); if (d.guide && d.guide.done) { P.guide.done = Object.assign({}, d.guide.done, P.guide.done); P.guide.flags = Object.assign({}, d.guide.flags || {}, P.guide.flags); } for (const k of Object.keys(d.modules || {})) if ((d.modules[k].score || 0) > ((P.modules[k] || {}).score || 0)) P.modules[k] = d.modules[k]; for (const k of Object.keys(d.missions || {})) if ((d.missions[k].best || 0) > ((P.missions[k] || {}).best || 0)) P.missions[k] = d.missions[k]; lsSet(LSK.prog, P); }
    Cloud.ready = true; Cloud.status = 'cloud';
    subscribeTeam(); queueCloud(); queueProgCloud(); render();
  } catch (e) { Cloud.status = 'local'; renderSync(); }
}
function queueCloud() { if (!Cloud.ready) return; clearTimeout(Cloud.timers.lab); Cloud.timers.lab = setTimeout(flushLab, 2500); }
async function flushLab() {
  if (!Cloud.ready) return;
  if (Cloud.labBusy) { Cloud.labAgain = true; return; }
  const body = JSON.stringify(S); if (body === Cloud.lastLab) return;
  if (body.length > 240000) { Cloud.status = 'big'; renderSync(); return; }
  Cloud.labBusy = true; Cloud.status = 'saving'; renderSync();
  try { await Cloud.db.doc(`data/users/${Cloud.uid}/lab`).set({ state: JSON.parse(body), updated: S.meta.updated || Date.now() }); Cloud.lastLab = body; Cloud.status = 'cloud'; }
  catch (e) { Cloud.status = e && e.code === 'invalid_argument' ? 'readonly' : 'error'; }
  Cloud.labBusy = false; renderSync();
  if (Cloud.labAgain) { Cloud.labAgain = false; queueCloud(); }
}
function queueProgCloud() { if (!Cloud.ready) return; clearTimeout(Cloud.timers.prog); Cloud.timers.prog = setTimeout(flushProg, 1500); }
async function flushProg() {
  if (!Cloud.ready) return;
  if (Cloud.progBusy) { Cloud.progAgain = true; return; }
  const body = JSON.stringify(P); if (body === Cloud.lastProg) return;
  Cloud.progBusy = true;
  try {
    await Cloud.db.doc(`data/users/${Cloud.uid}/progress`).set(JSON.parse(body));
    Cloud.lastProg = body;
    if (Cloud.teamWrite) {
      const passed = MODULES.filter(m => P.modules[m.id] && P.modules[m.id].score === P.modules[m.id].total).map(m => m.id);
      const missions = {}; for (const k of Object.keys(P.missions)) missions[k] = P.missions[k].best || 0;
      try { await Cloud.db.doc(`team/${Cloud.uid}`).set({ modules: passed, missions, challenges: Object.keys(P.challenges), updated: Date.now() }); }
      catch (e) { if (e && e.code === 'invalid_argument') Cloud.teamWrite = false; }
    }
  } catch (e) { /* keep local copy */ }
  Cloud.progBusy = false;
  if (Cloud.progAgain) { Cloud.progAgain = false; queueProgCloud(); }
}
function subscribeTeam() {
  if (!Cloud.db || Cloud.unsubTeam) return;
  Cloud.teamState = 'loading';
  const timer = setTimeout(() => { if (Cloud.teamState === 'loading') { Cloud.teamState = 'slow'; if (UI.tab === 'academy') render(); } }, 10000);
  Cloud.unsubTeam = Cloud.db.collection('team').onSnapshot(snap => {
    clearTimeout(timer);
    Cloud.team = snap.docs.map(d => Object.assign({ id: d.id }, d.data() || {}));
    if (!snap.metadata.fromCache) Cloud.teamState = 'live'; else if (Cloud.teamState !== 'live') Cloud.teamState = 'cache';
    if (UI.tab === 'academy') render();
  }, () => { clearTimeout(timer); Cloud.teamState = 'error'; if (UI.tab === 'academy') render(); });
}
// saved designs: one document each in the viewer's private area, else local
async function listDesigns() {
  if (Cloud.ready) { try { const q = await Cloud.db.collection(`data/users/${Cloud.uid}`).get(); return q.docs.filter(d => d.id.indexOf('design-') === 0).map(d => { const x = d.data() || {}; return { id: d.id, name: x.name, saved: x.saved, where: 'account' }; }).sort((a, b) => (b.saved || 0) - (a.saved || 0)); } catch (e) { /* fall through */ } }
  return (lsGet(LSK.designs) || []).map(x => ({ id: x.id, name: x.name, saved: x.saved, where: 'browser' }));
}
async function saveDesign(name) {
  const rec = { id: 'design-' + uid('x'), name: name || S.meta.name, saved: Date.now(), state: JSON.parse(JSON.stringify(S)) };
  if (Cloud.ready) { try { await Cloud.db.doc(`data/users/${Cloud.uid}/${rec.id}`).set(rec); toast('Saved to your account'); return; } catch (e) { /* local fallback */ } }
  const list = lsGet(LSK.designs) || []; list.unshift(rec);
  if (!lsSet(LSK.designs, list.slice(0, 12))) toast('Could not save: browser storage is full or blocked', 'bad'); else toast('Saved in this browser');
}
async function openDesign(id) {
  if (Cloud.ready && id.indexOf('design-') === 0) { try { const d = await Cloud.db.doc(`data/users/${Cloud.uid}/${id}`).get(); if (d.exists) { loadState(d.data().state, 'Design loaded'); return; } } catch (e) { /* local */ } }
  const x = (lsGet(LSK.designs) || []).find(r => r.id === id); if (x) loadState(x.state, 'Design loaded');
}
async function removeDesign(id) {
  if (Cloud.ready) { try { await Cloud.db.doc(`data/users/${Cloud.uid}/${id}`).delete(); } catch (e) { /* ignore */ } }
  lsSet(LSK.designs, (lsGet(LSK.designs) || []).filter(r => r.id !== id));
}
// Outside the hosted app (GitHub Pages or a local file) the browser can save files directly.
function localDownloads() {
  return { async save({ filename, data }) {
    const type = /\.json$/.test(filename) ? 'application/json' : /\.svg$/.test(filename) ? 'image/svg+xml' : /\.html?$/.test(filename) ? 'text/html' : /\.csv$/.test(filename) ? 'text/csv' : 'text/plain';
    const blob = data instanceof Blob ? data : new Blob([data], { type: type + ';charset=utf-8' });
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1500);
  } };
}
async function offerFile(filename, data, fallbackText) {
  if (Cloud.dl) {
    try { await Cloud.dl.save({ filename, data }); return; }
    catch (e) { if (e && e.code === 'declined') { toast('Download cancelled', 'warn'); return; } if (e && e.code === 'rate_limited') { toast('A download prompt is already open', 'warn'); return; } }
  }
  UI.modal = { kind: 'text', title: filename, text: typeof data === 'string' ? data : (fallbackText || ''), note: 'Downloads are not available here, so copy the content instead.' };
  renderModal();
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied to the clipboard'); }
  catch (e) { UI.modal = { kind: 'text', title: 'Copy this text', text, note: 'Clipboard access was blocked. Select all and copy.' }; renderModal(); }
}

// ---------- progress tracking ----------
let lastSolvedKey = '';
function trackProgress() {
  if (!S.meta.scenario && !S.meta.challenge) return;
  const objs = getObjs(); if (!objs.length) return;
  const allPass = objs.every(x => x.r.pass);
  if (S.meta.challenge && allPass) {
    if (!P.challenges[S.meta.challenge]) { P.challenges[S.meta.challenge] = { at: Date.now() }; saveProgress(); toast('Challenge solved. Nice fault-finding.'); }
  }
  if (S.meta.scenario && S.meta.scenario !== 'custom' && allPass && !/model answer/.test(S.meta.name)) {
    const a = getAudit(); const key = S.meta.scenario + ':' + a.score;
    const prev = P.missions[S.meta.scenario];
    if (a.crit === 0 && (!prev || a.score > prev.best) && key !== lastSolvedKey) { lastSolvedKey = key; P.missions[S.meta.scenario] = { best: a.score, at: Date.now() }; saveProgress(); if (!prev) toast(`${(missionById(S.meta.scenario) || {}).kind === 'repair' ? 'Network repaired' : 'Mission complete'} with a score of ${a.score}.`); }
  }
}

// ---------- rendering shell ----------
function captureFocus() {
  const a = document.activeElement; const keep = {};
  for (const el of $$('[data-scroll]')) keep[el.id] = el.scrollTop;
  const v = $('#view'); keep.__view = v ? v.scrollTop : 0;
  if (!a || !a.id || a === document.body) return { keep };
  return { id: a.id, s: a.selectionStart, e: a.selectionEnd, keep };
}
function restoreFocus(f) {
  for (const id of Object.keys(f.keep)) { if (id === '__view') continue; const el = document.getElementById(id); if (el) el.scrollTop = f.keep[id]; }
  const v = $('#view'); if (v) v.scrollTop = f.keep.__view || 0;
  if (!f.id) return;
  const el = document.getElementById(f.id); if (!el || el === document.activeElement) return;
  try { el.focus({ preventScroll: true }); if (f.s != null && el.setSelectionRange && /text|search|number/.test(el.type || 'text')) el.setSelectionRange(f.s, f.e); } catch (e) { /* ignore */ }
}
let lastTab = null;
let RENDERING = false, PENDING = false, PTR = false, CHANGING = false;
function render() {
  if (!S) return;
  if (RENDERING || (PTR && CHANGING)) { PENDING = true; return; }
  RENDERING = true;
  try { renderNow(); } finally { RENDERING = false; }
  if (PENDING && !PTR) { PENDING = false; render(); }
}
function renderNow() {
  const f = captureFocus();
  renderTop();
  const tabs = $('#tabs');
  const au = getAudit();
  const gd = GUIDE.filter(st => P.guide.done[st.id]).length;
  tabs.innerHTML = TABS.map(([id, label]) => `<button role="tab" id="tab-${id}" aria-selected="${UI.tab === id}" data-a="tab" data-t="${id}" class="${UI.tab === id ? 'on' : ''}">${label}${id === 'review' && au.crit ? `<em class="badge bad">${au.crit}</em>` : ''}${id === 'brief' && (S.meta.scenario || S.meta.challenge) ? `<em class="badge">${getObjs().filter(x => x.r.pass).length}/${getObjs().length}</em>` : ''}${id === 'start' && gd ? `<em class="badge">${gd}/${GUIDE.length}</em>` : ''}</button>`).join('');
  renderGuidebar();
  const v = $('#view');
  if (lastTab !== UI.tab) { f.keep.__view = 0; lastTab = UI.tab; }
  v.dataset.tab = UI.tab;
  v.innerHTML = (VIEWS[UI.tab] || VIEWS.topology)();
  if (AFTER[UI.tab]) AFTER[UI.tab]();
  renderModal(); renderToast(); renderSync();
  restoreFocus(f);
  trackProgress();
}
function renderTop() {
  const nm = $('#designName'); if (nm && document.activeElement !== nm) nm.value = S.meta.name;
  const chip = $('#missionChip');
  if (chip) {
    const scn = curMission(); const ch = S.meta.challenge && CHALLENGES.find(x => x.id === S.meta.challenge);
    chip.textContent = ch ? `Ticket, ${ch.level}` : scn ? (scn.id === 'custom' ? 'Your plan' : `${scn.kind === 'repair' ? 'Repair' : 'Mission'}, ${scn.level}`) : 'Sandbox';
  }
  const au = getAudit(); const sc = $('#scoreNum'); if (sc) sc.textContent = au.score;
  const ring = $('#scoreBtn'); if (ring) { ring.style.setProperty('--p', au.score); ring.dataset.lvl = au.ready ? 'ok' : au.crit ? 'bad' : 'warn'; }
  const sb = $('#scoreBtn'); if (sb) sb.setAttribute('aria-label', `Design score ${au.score} out of 100, open the review`);
  const u = $('#bUndo'), r = $('#bRedo'); if (u) u.disabled = !HIST.undo.length; if (r) r.disabled = !HIST.redo.length;
  const menu = $('#fileMenu'); if (menu) menu.hidden = !UI.menu;
  const dl = $$('[data-needs-dl]'); for (const el of dl) el.hidden = !Cloud.dl;
}
function renderModal() {
  const m = $('#modal'); if (!m) return;
  if (!UI.modal) { m.hidden = true; m.innerHTML = ''; return; }
  m.hidden = false;
  m.innerHTML = `<div class="scrim" data-a="modalClose"></div><div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dlgTitle">${MODALS[UI.modal.kind] ? MODALS[UI.modal.kind](UI.modal) : ''}</div>`;
  const first = $('.dialog input, .dialog select, .dialog textarea, .dialog button.primary', m); if (first && !m.contains(document.activeElement)) first.focus();
}

// ---------- topology drawing ----------
const NW = 172, NH = 54;
function nodeSub(s, d, st) {
  if (isEp(d.type)) { const n = d.qty || 1; return `${n > 1 ? n + ' devices' : '1 device'}${st && st.vlan != null ? `, VLAN ${st.vlan}` : ''}`; }
  if (d.model) return `${d.type === 'ap' && (d.qty || 1) > 1 ? d.qty + ' x ' : ''}${(model(d.model) || {}).code || ''}`;
  if (d.type === 'isp') return `${d.label || ''}${d.ispMode === 'bridge' ? ', bridge' : ''}`;
  if (d.type === 'branch') return d.subnet || '';
  if (d.type === 'internet') return 'Public Internet';
  return '';
}
function linkColour(s, l, C) {
  if (l.disabled) return C('mute');
  if (l.kind === 'wan' || l.kind === 'up') return C('wan');
  if (l.kind === 'vpn') return C('vpn');
  if (l.kind === 'wireless') { const ss = s.ssids.find(x => x.id === l.ssid); const v = ss && vlanOf(s, ss.vlan); return v ? v.col : C('mute'); }
  const A = dev(s, l.a), B = dev(s, l.b);
  if (isEp(A.type) || isEp(B.type)) { const v = vlanOf(s, l.mode === 'trunk' ? l.native : l.vlan); return v ? v.col : C('mute'); }
  return C('trunk');
}
function linkLabel(s, l) {
  if (l.kind === 'wan') { const i = wanOrder(s).indexOf(l); return 'WAN' + (i + 1); }
  if (l.kind === 'vpn') return 'IPsec VPN';
  if (l.kind === 'up') return '';
  if (l.kind === 'wireless') { const ss = s.ssids.find(x => x.id === l.ssid); return ss ? ss.name : 'SSID?'; }
  if (l.disabled) return 'disabled';
  if (l.mode === 'trunk') { const t = l.tagged === 'all' ? 'all' : (l.tagged || []).join(','); return `T ${l.native}u ${t ? '+' + t : ''}`.trim(); }
  return `VLAN ${l.vlan}${l.voice ? ' + voice ' + l.voice : ''}`;
}
function topoSVG(s, o) {
  o = o || {};
  const C = k => (o.pal ? o.pal[k] : `var(--${k})`);
  const st = o.status || new Map(); const hotN = o.hotNodes || new Set(), hotL = o.hotLinks || new Set();
  let L = '', N = '', lab = '';
  for (const l of s.links) {
    const A = dev(s, l.a), B = dev(s, l.b); if (!A || !B) continue;
    const col = linkColour(s, l, C);
    const w = l.kind === 'wired' && !(isEp(A.type) || isEp(B.type)) ? 4 : l.kind === 'wan' ? 3 : 2.4;
    const dash = l.kind === 'wireless' ? '6 5' : l.kind === 'vpn' ? '9 5' : l.kind === 'up' ? '3 4' : l.disabled ? '2 4' : '';
    const sel = o.sel && o.sel.k === 'link' && o.sel.id === l.id;
    if (!o.readonly) L += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="transparent" stroke-width="16" data-link="${l.id}" class="hit"/>`;
    if (sel) L += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${C('acc')}" stroke-opacity=".35" stroke-width="${w + 8}" stroke-linecap="round"/>`;
    L += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''} stroke-linecap="round" pointer-events="none"/>`;
    if (hotL.has(l.id)) L += `<line x1="${A.x}" y1="${A.y}" x2="${B.x}" y2="${B.y}" stroke="${C('acc')}" stroke-width="${w + 3}" stroke-linecap="round" pointer-events="none" class="hotline"/>`;
    if ((o.labels || (o.focus && o.focus.has(l.id))) && !o.readonly) {
      const text = linkLabel(s, l);
      if (text) { const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2; lab += `<text x="${mx}" y="${my - 5}" class="llab" text-anchor="middle" fill="${C('mute')}" stroke="${C('bg')}">${esc(trunc(text, 24))}</text>`; }
      for (const [X, Y] of [[A, B], [B, A]]) {
        const ps = l.ports && l.ports[X.id];
        if (ps && ps.length) { const pt = portsText(s, X, ps); const px = X.x + (Y.x - X.x) * 0.3, py = X.y + (Y.y - X.y) * 0.3 + 14; lab += `<text x="${px}" y="${py}" class="plab" text-anchor="middle" fill="${C('ink')}" stroke="${C('bg')}">${esc(pt.length > 9 ? ps.length + ' ports' : 'p' + pt)}</text>`; }
      }
    }
  }
  for (const d of s.devices) {
    const x = d.x - NW / 2, y = d.y - NH / 2;
    const sel = o.sel && o.sel.k === 'dev' && o.sel.id === d.id; const cf = o.cableFrom === d.id;
    if (d.type === 'note') {
      const lines = []; let cur = '';
      for (const w of String(d.text || '').split(/\s+/)) { if ((cur + ' ' + w).trim().length > 24) { lines.push(cur.trim()); cur = w; } else cur += ' ' + w; }
      if (cur.trim()) lines.push(cur.trim());
      const h = Math.max(NH, 18 + lines.slice(0, 6).length * 16);
      N += `<g class="node note${sel ? ' sel' : ''}" data-node="${d.id}" transform="translate(${x},${d.y - h / 2})"><rect width="${NW}" height="${h}" rx="4" fill="${C('note')}" stroke="${sel ? C('acc') : C('noteedge')}" stroke-width="${sel ? 2 : 1}"/>${lines.slice(0, 6).map((t, i) => `<text x="10" y="${20 + i * 16}" class="ntext" fill="#3b3000">${esc(t)}</text>`).join('')}</g>`;
      continue;
    }
    const ss = st.get(d.id) || { lvl: 'idle' };
    const lvl = { ok: C('ok'), warn: C('warn'), bad: C('bad'), idle: C('mute') }[ss.lvl] || C('mute');
    const infra = !isEp(d.type);
    const icoBg = infra ? C('brand') : C('bg3'); const icoFg = infra ? '#ffffff' : C('ink');
    const vcol = isEp(d.type) && ss.vlan != null && vlanOf(s, ss.vlan) ? vlanOf(s, ss.vlan).col : null;
    N += `<g class="node${sel ? ' sel' : ''}${hotN.has(d.id) ? ' hot' : ''}${cf ? ' cf' : ''}" data-node="${d.id}" transform="translate(${x},${y})">
<rect class="card" width="${NW}" height="${NH}" rx="10" fill="${C('card')}" stroke="${sel || cf ? C('acc') : hotN.has(d.id) ? C('acc') : C('line')}" stroke-width="${sel || cf || hotN.has(d.id) ? 2.5 : 1}"/>
${vcol ? `<rect x="10" y="${NH - 5}" width="${NW - 20}" height="4" rx="2" fill="${vcol}"/>` : ''}
<rect x="8" y="8" width="38" height="38" rx="9" fill="${icoBg}"/>
<path d="${ICONS[T(d.type).icon] || ''}" transform="translate(15 15)" fill="none" stroke="${icoFg}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
<text x="54" y="25" class="tnm" fill="${C('ink')}">${esc(trunc(d.name, 15))}</text>
<text x="54" y="42" class="tsub" fill="${C('mute')}">${esc(trunc(nodeSub(s, d, ss), 19))}</text>
<circle cx="${NW - 11}" cy="11" r="4.5" fill="${lvl}"><title>${esc(ss.msg || '')}</title></circle>
${o.readonly ? '' : `<g class="handle" data-handle="${d.id}" transform="translate(${NW} ${NH / 2})"><circle r="10" fill="${C('brand')}" stroke="${C('card')}" stroke-width="2"/><path d="M-4.5 0h9M0 -4.5v9" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`}
</g>`;
  }
  return `<g class="links">${L}</g><g class="labels">${lab}</g><g class="nodes">${N}</g><line id="cableTemp" x1="0" y1="0" x2="0" y2="0" stroke="${C('acc')}" stroke-width="2.5" stroke-dasharray="6 4" visibility="hidden" pointer-events="none"/>`;
}
function bbox(s) {
  if (!s.devices.length) return { x: 0, y: 0, w: 800, h: 500 };
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const n of s.devices) { a = Math.min(a, n.x - NW / 2); b = Math.min(b, n.y - NH / 2 - 10); c = Math.max(c, n.x + NW / 2 + 12); d = Math.max(d, n.y + NH / 2 + 18); }
  return { x: a, y: b, w: c - a, h: d - b };
}
function fitBox(svg, s, pad, minK) {
  pad = pad == null ? 40 : pad;
  const w = svg.clientWidth || 800, h = svg.clientHeight || 500; const bb = bbox(s);
  const nat = Math.min(w / (bb.w + pad * 2), h / (bb.h + pad * 2));
  const k = clamp(nat, minK || 0.25, 1.3);
  if (k > nat + 1e-6) return { x: bb.x + bb.w / 2 - w / k / 2, y: bb.y - pad, k };
  return { x: bb.x - pad - (w / k - bb.w - pad * 2) / 2, y: bb.y - pad - (h / k - bb.h - pad * 2) / 2, k };
}
function applyView(svg, v) { const w = svg.clientWidth || 800, h = svg.clientHeight || 500; svg.setAttribute('viewBox', `${v.x} ${v.y} ${w / v.k} ${h / v.k}`); }
function toWorld(svg, cx, cy) { const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy; const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; const r = pt.matrixTransform(m.inverse()); return { x: r.x, y: r.y }; }
function traceSets() { const t = UI.trace; return t ? { hotNodes: new Set(t.res.nodes), hotLinks: new Set(t.res.links) } : {}; }
function focusLinks() {
  const f = new Set(); if (!UI.sel) return f;
  if (UI.sel.k === 'link') f.add(UI.sel.id); else for (const l of linksOf(S, UI.sel.id)) f.add(l.id);
  return f;
}
function drawTopo() {
  const svg = $('#topo'); if (!svg) return;
  svg.innerHTML = topoSVG(S, Object.assign({ status: getStatus(), sel: UI.sel, labels: UI.labels, focus: focusLinks(), cableFrom: UI.cableFrom }, traceSets()));
  applyView(svg, UI.view);
}
let topoRO = null;
function mountTopo() {
  const svg = $('#topo'); if (!svg) return;
  if (!UI.fitted) { UI.view = fitBox(svg, S, 40, 0.62); UI.fitted = true; }
  drawTopo();
  if (topoRO) topoRO.disconnect();
  topoRO = new ResizeObserver(() => { const el = $('#topo'); if (el) applyView(el, UI.view); });
  topoRO.observe(svg);
}
let simRO = null;
function mountSim() {
  const svg = $('#simSvg'); if (!svg) return;
  const draw = () => { const el = $('#simSvg'); if (!el) return; el.innerHTML = topoSVG(S, Object.assign({ status: getStatus(), readonly: true }, traceSets())); applyView(el, fitBox(el, S, 24)); };
  draw();
  if (simRO) simRO.disconnect();
  simRO = new ResizeObserver(draw); simRO.observe(svg);
}
let animRun = 0;
function animatePacket(svgId) {
  const svg = $('#' + svgId); const t = UI.trace; if (!svg || !t || REDUCED) return;
  const pts = t.res.nodes.map(id => dev(S, id)).filter(Boolean).map(d => [d.x, d.y]);
  if (pts.length < 2) return;
  const run = ++animRun; const per = 420; const total = per * (pts.length - 1); let t0 = null;
  const ns = 'http://www.w3.org/2000/svg'; const dot = document.createElementNS(ns, 'circle');
  dot.setAttribute('r', '8'); dot.setAttribute('class', 'packet'); svg.appendChild(dot);
  const tick = ts => {
    if (run !== animRun || !dot.isConnected) { dot.remove(); return; }
    if (t0 == null) t0 = ts; const e = Math.min(1, (ts - t0) / total); const f = e * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(f)); const r = f - i;
    dot.setAttribute('cx', pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r); dot.setAttribute('cy', pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r);
    if (e < 1) requestAnimationFrame(tick); else { dot.setAttribute('class', 'packet done ' + t.res.verdict); setTimeout(() => dot.remove(), 900); }
  };
  requestAnimationFrame(tick);
}

// ---------- canvas interaction ----------
let DRAG = null; let rafPending = false;
function canvasDown(e) {
  const svg = $('#topo'); if (!svg || e.button > 0) return;
  const w = toWorld(svg, e.clientX, e.clientY);
  const h = e.target.closest('[data-handle]');
  if (h) { e.preventDefault(); DRAG = { kind: 'cable', from: h.dataset.handle, moved: false }; svg.setPointerCapture && svg.setPointerCapture(e.pointerId); return; }
  const n = e.target.closest('[data-node]');
  if (n) {
    const id = n.dataset.node;
    if (UI.tool === 'cable') {
      if (!UI.cableFrom) { UI.cableFrom = id; UI.sel = { k: 'dev', id }; render(); }
      else if (UI.cableFrom === id) { UI.cableFrom = null; render(); }
      else { const from = UI.cableFrom; UI.cableFrom = null; doConnect(from, id); }
      return;
    }
    const d = dev(S, id); e.preventDefault();
    DRAG = { kind: 'node', id, sx: w.x, sy: w.y, ox: d.x, oy: d.y, moved: false, before: JSON.stringify(S) };
    if (!UI.sel || UI.sel.id !== id) { UI.sel = { k: 'dev', id }; renderInspectorOnly(); drawTopo(); }
    return;
  }
  const lk = e.target.closest('[data-link]');
  if (lk) { UI.sel = { k: 'link', id: lk.dataset.link }; render(); return; }
  DRAG = { kind: 'pan', cx: e.clientX, cy: e.clientY, vx: UI.view.x, vy: UI.view.y, moved: false };
}
function canvasMove(e) {
  if (!DRAG) return; const svg = $('#topo'); if (!svg) { DRAG = null; return; }
  if (DRAG.kind === 'pan') {
    const dx = (e.clientX - DRAG.cx) / UI.view.k, dy = (e.clientY - DRAG.cy) / UI.view.k;
    if (Math.abs(dx) + Math.abs(dy) > 2) DRAG.moved = true;
    UI.view.x = DRAG.vx - dx; UI.view.y = DRAG.vy - dy; applyView(svg, UI.view); return;
  }
  const w = toWorld(svg, e.clientX, e.clientY);
  if (DRAG.kind === 'node') {
    const d = dev(S, DRAG.id); if (!d) { DRAG = null; return; }
    const nx = Math.round((DRAG.ox + w.x - DRAG.sx) / 2) * 2, ny = Math.round((DRAG.oy + w.y - DRAG.sy) / 2) * 2;
    if (Math.abs(nx - DRAG.ox) + Math.abs(ny - DRAG.oy) > 3) DRAG.moved = true;
    if (!DRAG.moved) return;
    d.x = nx; d.y = ny;
    if (!rafPending) { rafPending = true; requestAnimationFrame(() => { rafPending = false; drawTopo(); }); }
    return;
  }
  if (DRAG.kind === 'cable') {
    DRAG.moved = true; const d = dev(S, DRAG.from); const ln = $('#cableTemp'); if (!d || !ln) return;
    ln.setAttribute('x1', d.x + NW / 2); ln.setAttribute('y1', d.y); ln.setAttribute('x2', w.x); ln.setAttribute('y2', w.y); ln.setAttribute('visibility', 'visible');
  }
}
function canvasUp(e) {
  if (!DRAG) return; const D = DRAG; DRAG = null;
  if (D.kind === 'pan') { if (!D.moved && (UI.sel || UI.cableFrom)) { UI.sel = null; UI.cableFrom = null; render(); } return; }
  if (D.kind === 'node') { if (D.moved) { HIST.undo.push(D.before); HIST.redo.length = 0; S.meta.updated = Date.now(); VER++; saveAll(); renderTop(); } return; }
  if (D.kind === 'cable') {
    const ln = $('#cableTemp'); if (ln) ln.setAttribute('visibility', 'hidden');
    const el = document.elementFromPoint(e.clientX, e.clientY); const n = el && el.closest && el.closest('[data-node]');
    if (n && n.dataset.node !== D.from) doConnect(D.from, n.dataset.node);
    else if (!D.moved) { UI.tool = 'cable'; UI.cableFrom = D.from; UI.sel = { k: 'dev', id: D.from }; render(); toast('Now click the device to connect to'); }
  }
}
function doConnect(a, b) {
  let res = null;
  mut(s => { res = connect(s, a, b); if (!res.ok) return false; syncApTrunks(s); });
  if (res && !res.ok) toast(res.msg, 'bad');
  else if (res) { UI.sel = { k: 'link', id: res.link.id }; const A = dev(S, a), B = dev(S, b); toast(`Connected ${A.name} to ${B.name}`); render(); }
}
function canvasWheel(e) {
  const svg = $('#topo'); if (!svg) return; e.preventDefault();
  const w = toWorld(svg, e.clientX, e.clientY); const f = Math.exp(-e.deltaY * 0.0015);
  const k = clamp(UI.view.k * f, 0.25, 2.5); const r = UI.view.k / k;
  UI.view.x = w.x - (w.x - UI.view.x) * r; UI.view.y = w.y - (w.y - UI.view.y) * r; UI.view.k = k; applyView(svg, UI.view);
}
function zoomBy(f) { const svg = $('#topo'); if (!svg) return; const w = svg.clientWidth / UI.view.k, h = svg.clientHeight / UI.view.k; const cx = UI.view.x + w / 2, cy = UI.view.y + h / 2; const k = clamp(UI.view.k * f, 0.25, 2.5); UI.view = { x: cx - svg.clientWidth / k / 2, y: cy - svg.clientHeight / k / 2, k }; applyView(svg, UI.view); }
function viewCentre() { const svg = $('#topo'); if (!svg) return { x: 640, y: 400 }; const w = svg.clientWidth / UI.view.k, h = svg.clientHeight / UI.view.k; return { x: UI.view.x + w / 2, y: UI.view.y + h / 2 }; }
function freeSpot(x, y) {
  const clash = (px, py) => S.devices.some(d => Math.abs(d.x - px) < NW + 8 && Math.abs(d.y - py) < NH + 16);
  if (!clash(x, y)) return { x, y };
  for (let r = 1; r < 9; r++) for (let i = -r; i <= r; i++) for (const [dx, dy] of [[i, -r], [i, r], [-r, i], [r, i]]) { const px = x + dx * (NW + 16), py = y + dy * (NH + 28); if (!clash(px, py)) return { x: px, y: py }; }
  return { x, y };
}
function addFromPalette(type, at) {
  if (type === 'gateway' && gwDev(S)) { toast('This design already has a firewall. Select it to change the model.', 'warn'); return; }
  const c0 = at || viewCentre(); const c = at ? c0 : freeSpot(Math.round(c0.x), Math.round(c0.y));
  let d = null;
  mut(s => { d = addDevice(s, type, { x: Math.round(c.x), y: Math.round(c.y) }); });
  UI.sel = { k: 'dev', id: d.id }; render();
  toast(`${d.name} added. Drag its + handle onto another device to cable it.`);
}

// ---------- events ----------
function bindEvents() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) { if (UI.menu && !e.target.closest('#fileMenu')) { UI.menu = false; renderTop(); } if (UI.pop && !e.target.closest('.pop')) { UI.pop = null; render(); } return; }
    const fn = ACT[el.dataset.a]; if (fn) { e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('pointerdown', () => { PTR = true; }, true);
  const release = () => setTimeout(() => { PTR = false; if (PENDING) { PENDING = false; render(); } }, 0);
  document.addEventListener('pointerup', release, true); document.addEventListener('pointercancel', release, true);
  document.addEventListener('change', e => { CHANGING = true; try { onChange(e); } finally { CHANGING = false; } });
  function onChange(e) {
    const el = e.target;
    if (ON_CHANGE.some(f => f(el, e))) return;
    if (el.dataset.b) {
      const t = el.dataset.ty; let val = el.type === 'checkbox' ? el.checked : el.value;
      if (t === 'num') { val = parseFloat(val); if (!isFinite(val)) { render(); return; } if (el.min !== '' && val < +el.min) val = +el.min; if (el.max !== '' && val > +el.max) val = +el.max; }
      if (t === 'int') { val = parseInt(val, 10); if (!isFinite(val)) { render(); return; } }
      const path = el.dataset.b;
      mut(s => { setPath(s, path, val); if (path.indexOf('ssids') === 0 || path.indexOf('devices') === 0) syncApTrunks(s); });
      return;
    }
    if (el.dataset.c && CHG[el.dataset.c]) CHG[el.dataset.c](el, e);
  }
  document.addEventListener('input', e => { const el = e.target; if (ON_INPUT.some(f => f(el, e))) return; if (el.dataset.i && INP[el.dataset.i]) INP[el.dataset.i](el, e); });
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('#topo')) canvasDown(e); });
  window.addEventListener('pointermove', canvasMove);
  window.addEventListener('pointerup', canvasUp);
  window.addEventListener('pointercancel', () => { DRAG = null; });
  document.addEventListener('wheel', e => { if (e.target.closest && e.target.closest('#topo')) canvasWheel(e); }, { passive: false });
  document.addEventListener('dblclick', e => {
    const n = e.target.closest && e.target.closest('#topo [data-node]'); if (!n) return;
    UI.sel = { k: 'dev', id: n.dataset.node }; render();
    const f = $('#insName') || $('#insNote'); if (f) { f.focus(); f.select && f.select(); }
  });
  document.addEventListener('dragstart', e => { const b = e.target.closest && e.target.closest('[data-pal]'); if (b) { e.dataTransfer.setData('text/plain', b.dataset.pal); e.dataTransfer.effectAllowed = 'copy'; } });
  document.addEventListener('dragover', e => { if (e.target.closest && e.target.closest('#canvasWrap')) e.preventDefault(); });
  document.addEventListener('drop', e => {
    const wrap = e.target.closest && e.target.closest('#canvasWrap'); if (!wrap) return; e.preventDefault();
    const type = e.dataTransfer.getData('text/plain'); if (!DEVICE_TYPES[type]) return;
    const svg = $('#topo'); addFromPalette(type, toWorld(svg, e.clientX, e.clientY));
  });
  document.addEventListener('keydown', e => {
    if (ON_KEY.some(f => f(e))) return;
    const tag = (e.target.tagName || '').toLowerCase(); const typing = ['input', 'textarea', 'select'].includes(tag) || e.target.isContentEditable;
    if (e.key === 'Escape') { if (UI.modal) { closeModal(); return; } if (UI.pop) { UI.pop = null; render(); return; } if (UI.cableFrom || UI.tool === 'cable') { UI.cableFrom = null; UI.tool = 'select'; render(); return; } if (UI.menu) { UI.menu = false; renderTop(); return; } }
    if (typing) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if ((e.key === 'Delete' || e.key === 'Backspace') && UI.sel && UI.tab === 'topology') { e.preventDefault(); ACT.delSel(); }
  });
  window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (TABS.some(t => t[0] === h) && h !== UI.tab) { UI.tab = h; UI.pop = null; render(); } });
}

// ---------- boot ----------
function start(hot) {
  const fromHot = hot && hot.S ? normalize(hot.S) : null;
  const saved = fromHot || normalize(lsGet(LSK.lab));
  S = saved || sampleState();
  const pg = (hot && hot.P) || lsGet(LSK.prog); if (pg && typeof pg === 'object') { P = Object.assign(freshProgress(), pg); P.guide = Object.assign(freshProgress().guide, pg.guide || {}); P.guide.done = P.guide.done || {}; P.guide.flags = P.guide.flags || {}; for (const k of ['learn', 'iv']) if (!P[k] || typeof P[k] !== 'object' || Array.isArray(P[k])) P[k] = {}; }
  UI.plan = Object.assign({ name: '', type: 'office', stack: 'unifi', mbps: 300, backup: false, branch: false, remote: false }, PLAN_TYPES.office, P.plan || {});
  UI.gstep = P.guide.step || 'discover';
  const h = location.hash.slice(1); if (TABS.some(t => t[0] === h)) UI.tab = h; else if (hot && hot.tab) UI.tab = hot.tab;
  bindEvents();
  render();
  if (!saved) toast('Welcome. New to networking? Start with step 1 of the guide.');
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => ({ S, P, tab: UI.tab }));
  initCloud();
  window.__netlab = { state: () => JSON.parse(JSON.stringify(S)), audit: () => getAudit(), objs: () => getObjs().map(x => [x.o.text, x.r.pass, x.r.detail]), progress: () => JSON.parse(JSON.stringify(P)), guide: () => getGuide() };
}
