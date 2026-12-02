// ================= ENGINE =================
const CAT = Object.fromEntries(CATALOGUE.map(m => [m.id, m]));
const SVC = Object.fromEntries(SERVICES.map(x => [x.id, x]));
const model = id => (id && CAT[id]) || null;
const T = t => DEVICE_TYPES[t] || {};
const isEp = t => T(t).cat === 'endpoint';
const isBridge = t => t === 'switch' || t === 'gateway';
let UIDN = 0;
const uid = p => p + (++UIDN).toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- IP maths (plain arithmetic, no bitwise sign traps) ----------
function ipToInt(x) {
  const p = String(x == null ? '' : x).trim().split('.');
  if (p.length !== 4) return null;
  let n = 0;
  for (const q of p) { if (!/^\d{1,3}$/.test(q)) return null; const v = +q; if (v > 255) return null; n = n * 256 + v; }
  return n;
}
function intToIp(n) { return [Math.floor(n / 16777216) % 256, Math.floor(n / 65536) % 256, Math.floor(n / 256) % 256, n % 256].join('.'); }
function parseCidr(x) {
  const m = String(x == null ? '' : x).trim().match(/^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/);
  if (!m) return null;
  const ip = ipToInt(m[1]); const p = +m[2];
  if (ip === null || p > 32) return null;
  const size = 2 ** (32 - p); const net = Math.floor(ip / size) * size;
  return { ip, net, prefix: p, size, bcast: net + size - 1, aligned: ip === net, str: intToIp(net) + '/' + p };
}
const inCidr = (ip, c) => ip >= c.net && ip <= c.bcast;
const overlaps = (a, b) => a.net <= b.bcast && b.net <= a.bcast;
const hostsOf = c => c.prefix >= 31 ? (c.prefix === 32 ? 1 : 2) : c.size - 2;
const maskOf = p => intToIp(2 ** 32 - 2 ** (32 - p));
const RFC1918 = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].map(parseCidr);
const isPrivate = ip => RFC1918.some(c => inCidr(ip, c));
function hash(x) { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function macFor(x) { const a = hash(x), b = hash(x + '#'); return [2, a & 255, (a >>> 8) & 255, (a >>> 16) & 255, b & 255, (b >>> 8) & 255].map(v => v.toString(16).padStart(2, '0')).join(':'); }
const PUBLIC_SERVER = '198.51.100.20', ATTACKER = '192.0.2.66';

// ---------- cleaning designs from files, storage and the cloud ----------
// Free text (names, labels, notes, briefs) is kept as typed, because the interface escapes it whenever it is shown.
// Every other string is an id, an address or a setting, so characters that could break out of HTML or CSS are removed,
// and VLAN colours must be hex. A crafted design file therefore cannot inject markup or load anything from elsewhere.
const FREE_TEXT_KEYS = new Set(['name', 'label', 'desc', 'text', 'note', 'notes', 'item', 'title', 'story', 'sector', 'short', 'isp', 'ticket', 'reqs', 'why', 'grow', 'risks']);
const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const tokenText = v => String(v).replace(/[^\w .:/,+#%()@-]/g, '');
function cleanDesign(x) {
  const walk = (v, key, depth) => {
    if (depth > 16) return null;
    if (typeof v === 'string') {
      if (FREE_TEXT_KEYS.has(key)) return v.slice(0, 4000);
      if (key === 'col') return /^#[0-9a-f]{3,8}$/i.test(v) ? v : '#94a3b8';
      return tokenText(v).slice(0, 300);
    }
    if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
    if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 20000).map(y => walk(y, key, depth + 1));
    if (typeof v === 'object') {
      const o = {};
      for (const k of Object.keys(v)) { if (UNSAFE_KEYS.has(k)) continue; const ck = tokenText(k).slice(0, 120); if (ck && !UNSAFE_KEYS.has(ck)) o[ck] = walk(v[k], ck, depth + 1); }
      return o;
    }
    return null;
  };
  return x && typeof x === 'object' && !Array.isArray(x) ? walk(x, '', 0) : null;
}

// ---------- state ----------
function newState() {
  const s = {
    v: 1,
    meta: { name: 'Untitled design', scenario: null, challenge: null, site: 1, assist: true, stack: 'unifi', created: Date.now(), updated: Date.now() },
    vlans: [], ssids: [], devices: [], links: [],
    firewall: { rules: [], defaultInterVlan: 'allow', defaultOutbound: 'allow', mgmtFrom: 'all', ips: 'off', dnsFilter: false, geo: false },
    routing: { mode: 'gateway', l3Switch: null, statics: [], nat: true, wanMode: 'failover', primaryWan: null, wanDown: [], acls: [], transit: '10.255.255.0/30' },
    checklist: {}, bom: { prices: {}, extras: [] }, hits: {}
  };
  s.vlans.push(mkVlan(1, 'Default', 'default', 1, s));
  return s;
}
function vlanSubnet(id, site) { const o = id >= 1 && id <= 255 ? id : (id % 250) + 1; return `10.${site}.${o}.0/24`; }
function colFor(role, id, s) {
  if (ROLES[role] && role !== 'other') return ROLES[role].col;
  const used = new Set(((s && s.vlans) || []).map(v => v.col));
  return EXTRA_COLS.find(c => !used.has(c)) || EXTRA_COLS[id % EXTRA_COLS.length];
}
function mkVlan(id, name, role, site, s) {
  const sub = id === 1 ? '192.168.1.0/24' : vlanSubnet(id, site);
  const b = sub.split('.').slice(0, 3).join('.');
  return { id, name, role, subnet: sub, gw: b + '.1', dhcp: true, start: b + '.100', end: b + '.250', isolate: role === 'guest', col: colFor(role, id, s) };
}
const dev = (s, id) => s.devices.find(d => d.id === id) || null;
const vlanOf = (s, id) => (id == null ? null : s.vlans.find(v => v.id === +id) || null);
const vlanByRole = (s, r) => s.vlans.find(v => v.role === r) || null;
const linksOf = (s, id) => s.links.filter(l => l.a === id || l.b === id);
const peerOf = (l, id) => (l.a === id ? l.b : l.a);
const gwDev = s => s.devices.find(d => d.type === 'gateway') || null;
const linkById = (s, id) => s.links.find(l => l.id === id) || null;

function nextName(s, type) {
  const base = { gateway: 'Gateway', switch: 'SW', ap: 'AP', isp: 'ISP router', internet: 'Internet', branch: 'Branch site', note: 'Note' }[type] || T(type).label;
  if (type === 'switch' || type === 'ap') { let i = 1; while (s.devices.some(d => d.name === `${base}-${i}`)) i++; return `${base}-${i}`; }
  if (!s.devices.some(d => d.name === base)) return base;
  let i = 2; while (s.devices.some(d => d.name === `${base} ${i}`)) i++;
  return `${base} ${i}`;
}
function defaultModel(s, type) {
  const st = STACKS[s.meta.stack] || STACKS.unifi;
  const vend = st[type === 'gateway' ? 'gw' : type === 'switch' ? 'sw' : 'ap'];
  const list = CATALOGUE.filter(m => m.v === vend && m.cat === type);
  const m = list.find(x => x.def) || list[0];
  return m ? m.id : null;
}
function nextBranchSubnet(s) {
  let n = 2; const used = s.devices.filter(d => d.type === 'branch').map(d => d.subnet);
  while (used.includes(`10.${n}.0.0/16`) || n === s.meta.site) n++;
  return `10.${n}.0.0/16`;
}
function addDevice(s, type, o = {}) {
  const t = T(type);
  const d = { id: uid('d'), type, name: o.name || nextName(s, type), x: o.x == null ? 300 : o.x, y: o.y == null ? 200 : o.y };
  if (t.cat === 'endpoint') { d.qty = o.qty || 1; d.role = o.role || t.role; d.conn = o.conn || t.conn || (t.wired ? 'wired' : 'wireless'); d.ipMode = o.ipMode || (t.fixed ? 'reserved' : 'dhcp'); d.ip = o.ip || ''; }
  if (type === 'gateway' || type === 'switch' || type === 'ap') d.model = o.model || defaultModel(s, type);
  if (type === 'isp') { d.ispMode = o.ispMode || 'router'; d.mbps = o.mbps || 500; d.label = o.label || 'FTTP 500 Mbps'; d.backup = !!o.backup; }
  if (type === 'branch') d.subnet = o.subnet || nextBranchSubnet(s);
  if (type === 'ap') { d.ssids = 'all'; d.qty = Math.max(1, o.qty || 1); }
  if (type === 'switch') d.unusedOff = !!o.unusedOff;
  if (type === 'note') d.text = o.text || 'Double-click to edit this note';
  s.devices.push(d);
  return d;
}
function removeDevice(s, id) {
  s.links = s.links.filter(l => l.a !== id && l.b !== id);
  s.devices = s.devices.filter(d => d.id !== id);
  s.firewall.rules = s.firewall.rules.filter(r => r.src !== 'dev:' + id && r.dst !== 'dev:' + id);
  s.routing.statics = s.routing.statics.filter(r => r.via !== 'vpn:' + id);
  if (s.routing.l3Switch === id) { s.routing.l3Switch = null; s.routing.mode = 'gateway'; }
}

// ---------- ports & PoE ----------
function portSpec(s, d) {
  const m = model(d.model);
  if (d.type === 'switch') return { rj: m ? m.ports : 8, sfp: m ? m.sfp || 0 : 0, poe: m ? m.poePorts || 0 : 0, af: m ? m.afPorts || 0 : 0, budget: m ? m.poeBudget || 0 : 0 };
  if (d.type === 'gateway') return { rj: m ? m.ports : 5, sfp: 0, poe: m ? m.poePorts || 0 : 0, af: m ? m.afPorts || 0 : 0, budget: m ? m.poeBudget || 0 : 0 };
  return null;
}
function usedPorts(s, id) { const u = new Map(); for (const l of s.links) { const ps = l.ports && l.ports[id]; if (ps) for (const p of ps) u.set(p, l); } return u; }
function freePorts(s, d) { const sp = portSpec(s, d); if (!sp) return []; const u = usedPorts(s, d.id); const out = []; for (let p = 1; p <= sp.rj + sp.sfp; p++) if (!u.has(p)) out.push(p); return out; }
function allocPorts(s, d, n, o = {}) {
  const sp = portSpec(s, d); if (!sp) return null;
  const u = o.ignore ? new Map() : usedPorts(s, d.id);
  const rj = []; for (let p = 1; p <= sp.rj; p++) rj.push(p);
  const sf = []; for (let p = sp.rj + 1; p <= sp.rj + sp.sfp; p++) sf.push(p);
  let order;
  if (o.wan) order = rj.slice().reverse();
  else if (o.uplink) order = sf.concat(rj.slice().reverse());
  else if (o.poe) {
    const plus = rj.filter(p => p <= sp.poe && p > sp.af), af = rj.filter(p => p <= sp.af), none = rj.filter(p => p > sp.poe);
    order = o.plus ? plus.concat(af, none) : af.concat(plus, none);
  } else order = rj.filter(p => p > sp.poe).concat(rj.filter(p => p <= sp.poe));
  const free = order.filter(p => !u.has(p) && !(o.taken && o.taken.has(p)));
  if (free.length < n) return null;
  return free.slice(0, n).sort((a, b) => a - b);
}
function portLabel(s, d, p) { const sp = portSpec(s, d); return sp && p > sp.rj ? 'SFP' + (p - sp.rj) : String(p); }
function portsText(s, d, ps) {
  if (!ps || !ps.length) return '';
  const q = ps.slice().sort((a, b) => a - b); const runs = []; let st = q[0], pv = q[0];
  for (let i = 1; i <= q.length; i++) {
    const p = q[i];
    if (p === pv + 1) { pv = p; continue; }
    runs.push(st === pv ? portLabel(s, d, st) : pv === st + 1 ? `${portLabel(s, d, st)}, ${portLabel(s, d, pv)}` : `${portLabel(s, d, st)}-${portLabel(s, d, pv)}`);
    st = p; pv = p;
  }
  return runs.join(', ');
}
function portPoeMax(sp, p) { if (p > sp.rj || p > sp.poe) return 0; if (sp.af && p <= sp.af) return 12.95; return 25.5; }
function poeDraw(s, d) { if (!d) return 0; if (d.type === 'ap') { const m = model(d.model); return m ? m.draw : 13; } return T(d.type).poe || 0; }
function remapPorts(s, sw, newModel) {
  const old = sw.model; sw.model = newModel;
  const ls = linksOf(s, sw.id).filter(l => l.ports && l.ports[sw.id]);
  const rank = l => { const o = dev(s, peerOf(l, sw.id)); if (l.kind === 'wan') return 0; if (!isEp(o.type) && o.type !== 'ap') return 1; return poeDraw(s, o) ? 2 : 3; };
  const taken = new Set(); const plan = new Map();
  for (const l of ls.slice().sort((a, b) => rank(a) - rank(b))) {
    const o = dev(s, peerOf(l, sw.id)); const n = l.ports[sw.id].length; const r = rank(l);
    const p = allocPorts(s, sw, n, { ignore: true, taken, wan: r === 0, uplink: r === 1, poe: r === 2, plus: poeDraw(s, o) > 12.95 });
    if (!p) { sw.model = old; return false; }
    p.forEach(x => taken.add(x)); plan.set(l, p);
  }
  for (const [l, p] of plan) l.ports[sw.id] = p;
  return true;
}
function mkCtx(s, o = {}) {
  const wd = new Set(s.routing.wanDown || []);
  for (const x of o.wanDown || []) { if (x === 'primary') { const w = wanOrder(s)[0]; if (w) wd.add(w.id); } else wd.add(x); }
  return { failed: new Set(o.failed || []), wanDown: wd, c: new Map() };
}
function poeState(s, ctx, sw) {
  const key = 'poe:' + sw.id; if (ctx && ctx.c.has(key)) return ctx.c.get(key);
  const sp = portSpec(s, sw); const cons = [];
  for (const l of linksOf(s, sw.id)) {
    if (l.kind !== 'wired') continue;
    const o = dev(s, peerOf(l, sw.id)); const draw = poeDraw(s, o);
    if (!draw) continue;
    for (const p of (l.ports && l.ports[sw.id]) || []) cons.push({ p, dev: o, link: l, draw });
  }
  cons.sort((a, b) => a.p - b.p);
  let used = 0;
  for (const c of cons) {
    const max = portPoeMax(sp, c.p); const pl = portLabel(s, sw, c.p);
    if (c.link.disabled) { c.ok = false; c.why = `Port ${pl} on ${sw.name} is disabled`; }
    else if (c.link.poe === false) { c.ok = false; c.why = `PoE is turned off on ${sw.name} port ${pl}`; }
    else if (!max) { c.ok = false; c.why = `Port ${pl} on ${sw.name} has no PoE`; }
    else if (c.draw > max) { c.ok = false; c.why = `Needs ${c.draw} W but ${sw.name} port ${pl} only gives ${max} W (PoE+ needed)`; }
    else if (used + c.draw > sp.budget + 1e-9) { c.ok = false; c.why = `${sw.name} has run out of PoE budget (${sp.budget} W)`; }
    else { c.ok = true; used += c.draw; }
  }
  const r = { budget: sp.budget, used: Math.round(used * 10) / 10, demand: Math.round(cons.reduce((a, c) => a + c.draw, 0) * 10) / 10, cons };
  if (ctx) ctx.c.set(key, r);
  return r;
}
function powerOf(s, ctx, d) {
  if (!poeDraw(s, d)) return { need: false };
  const n = d.qty || 1;
  const l = linksOf(s, d.id).find(x => x.kind === 'wired');
  if (!l) return { need: true, ok: 0, of: n, why: 'No cable' };
  const sw = dev(s, peerOf(l, d.id));
  if (!sw || !isBridge(sw.type)) return { need: true, ok: 0, of: n, why: 'Not cabled to a PoE port' };
  if (ctx.failed.has(sw.id)) return { need: true, ok: 0, of: n, why: `${sw.name} has failed` };
  const mine = poeState(s, ctx, sw).cons.filter(c => c.dev.id === d.id);
  const bad = mine.find(c => !c.ok);
  return { need: true, ok: mine.filter(c => c.ok).length, of: mine.length || n, why: bad ? bad.why : '' };
}

// ---------- layer 2 ----------
function attachOf(s, d) {
  const l = linksOf(s, d.id).find(x => x.kind === 'wired' || x.kind === 'wireless');
  if (!l) return null;
  const peer = dev(s, peerOf(l, d.id)); if (!peer) return null;
  if (l.kind === 'wireless') { const ss = s.ssids.find(x => x.id === l.ssid) || null; return { link: l, peer, wireless: true, ssid: ss, vlan: ss ? +ss.vlan : null }; }
  let v = l.mode === 'trunk' ? l.native : l.vlan;
  if (d.type === 'phone' && l.voice != null && l.voice !== '') v = l.voice;
  return { link: l, peer, wireless: false, vlan: v == null || v === '' ? null : +v };
}
function tagList(s, l) { return l.tagged === 'all' ? s.vlans.map(v => v.id).filter(v => v !== +l.native) : (l.tagged || []).map(Number); }
function carries(s, l, v) {
  if (!l || l.disabled || l.kind !== 'wired') return false;
  if (l.mode === 'trunk') return +l.native === v || tagList(s, l).includes(v) || (l.voice != null && l.voice !== '' && +l.voice === v);
  return +l.vlan === v || (l.voice != null && l.voice !== '' && +l.voice === v);
}
function bfs(s, ctx, from, to, pass) {
  if (from === to) return { nodes: [from], links: [] };
  const prev = new Map([[from, null]]); const q = [from];
  while (q.length) {
    const cur = q.shift(); const cd = dev(s, cur);
    if (!cd || (cur !== from && !isBridge(cd.type)) || ctx.failed.has(cur)) continue;
    for (const l of linksOf(s, cur)) {
      if (!pass(l)) continue;
      const nx = peerOf(l, cur);
      if (prev.has(nx) || ctx.failed.has(nx) || !dev(s, nx)) continue;
      prev.set(nx, { from: cur, link: l.id });
      if (nx === to) { q.length = 0; break; }
      q.push(nx);
    }
  }
  if (!prev.has(to)) return null;
  const nodes = [], links = []; let c = to;
  while (c != null) { nodes.unshift(c); const p = prev.get(c); if (!p) break; links.unshift(p.link); c = p.from; }
  return { nodes, links };
}
const l2Path = (s, ctx, a, b, v) => bfs(s, ctx, a, b, l => carries(s, l, v));
const physPath = (s, ctx, a, b) => bfs(s, ctx, a, b, l => l.kind === 'wired' && !l.disabled);
function findBreak(s, ctx, a, b, v) {
  const p = physPath(s, ctx, a, b); if (!p) return null;
  for (const id of p.links) { const l = linkById(s, id); if (!carries(s, l, v)) return l; }
  return null;
}
function routerFor(s) {
  if (s.routing.mode === 'l3') { const sw = dev(s, s.routing.l3Switch); const m = sw && model(sw.model); return m && m.l3 ? sw : null; }
  return gwDev(s);
}
function vlanIssues(s, v) {
  const out = []; const c = parseCidr(v.subnet);
  if (!(v.id >= 1 && v.id <= 4094)) out.push('VLAN ID must be between 1 and 4094');
  if (!c) { out.push('Subnet is not valid CIDR (for example 10.1.20.0/24)'); return out; }
  if (!c.aligned) out.push(`Subnet should start on a network boundary: ${c.str}`);
  if (c.prefix > 30) out.push('Subnet is too small for clients');
  const g = ipToInt(v.gw);
  if (g === null) out.push('Gateway IP is not valid');
  else if (!inCidr(g, c) || g === c.net || g === c.bcast) out.push('Gateway IP must be a host address inside the subnet');
  if (v.dhcp) {
    const a = ipToInt(v.start), b = ipToInt(v.end);
    if (a === null || b === null) out.push('DHCP range is not valid');
    else if (!inCidr(a, c) || !inCidr(b, c) || a > b || a === c.net || b === c.bcast) out.push('DHCP range must sit inside the subnet, start before end');
    else if (g !== null && g >= a && g <= b) out.push('Gateway IP is inside the DHCP range');
  }
  return out;
}
function ssidsOn(s, ap) { return s.ssids.filter(x => ap.ssids === 'all' || (Array.isArray(ap.ssids) && ap.ssids.includes(x.id))); }
function apStatus(s, ctx, ap) {
  const key = 'ap:' + ap.id; if (ctx.c.has(key)) return ctx.c.get(key);
  const r = { up: null, powered: false, online: false, issues: [], ssidIssues: [] }; ctx.c.set(key, r);
  if (ctx.failed.has(ap.id)) { r.issues.push('Failed (simulated outage)'); return r; }
  const up = linksOf(s, ap.id).find(l => l.kind === 'wired'); r.up = up || null;
  if (!up) { r.issues.push('No uplink cable to a switch'); return r; }
  const sw = dev(s, peerOf(up, ap.id));
  if (ctx.failed.has(sw.id)) { r.issues.push(`${sw.name} has failed`); return r; }
  if (up.disabled) { r.issues.push('Uplink port is disabled'); return r; }
  const pw = powerOf(s, ctx, ap); r.powered = pw.ok > 0;
  if (!r.powered) { r.issues.push(pw.why || 'No PoE power'); return r; }
  const rt = routerFor(s); const mv = up.mode === 'trunk' ? +up.native : +up.vlan; r.mgmtVlan = mv;
  if (!rt) { r.issues.push('No gateway to manage it'); return r; }
  if (!vlanOf(s, mv)) { r.issues.push(`Management VLAN ${mv} does not exist`); return r; }
  if (!l2Path(s, ctx, ap.id, rt.id, mv)) { r.issues.push(`Cannot reach ${rt.name} on management VLAN ${mv}, so it cannot be adopted`); return r; }
  for (const x of ssidsOn(s, ap)) {
    if (!vlanOf(s, x.vlan)) r.ssidIssues.push(`SSID ${x.name} points at VLAN ${x.vlan}, which does not exist`);
    else if (!l2Path(s, ctx, ap.id, rt.id, +x.vlan)) r.ssidIssues.push(`SSID ${x.name} uses VLAN ${x.vlan}, which is not carried on ${ap.name}'s uplink path`);
  }
  r.online = true;
  return r;
}
function dhcpPlan(s, ctx) {
  if (ctx.c.has('dhcp')) return ctx.c.get('dhcp');
  const plan = new Map(); const off = {};
  for (const d of s.devices) {
    if (!isEp(d.type) || d.ipMode !== 'dhcp') continue;
    const at = attachOf(s, d); if (!at || at.vlan == null) continue;
    plan.set(d.id, { vlan: at.vlan, offset: off[at.vlan] || 0 });
    off[at.vlan] = (off[at.vlan] || 0) + (d.qty || 1);
  }
  plan.totals = off; ctx.c.set('dhcp', plan);
  return plan;
}
function fixedClash(s, d) {
  const a = ipToInt(d.ip); if (a === null) return null; const qa = d.qty || 1;
  for (const o of s.devices) {
    if (o === d || !isEp(o.type) || (o.ipMode !== 'static' && o.ipMode !== 'reserved')) continue;
    const b = ipToInt(o.ip); if (b === null) continue; const qb = o.qty || 1;
    if (a <= b + qb - 1 && b <= a + qa - 1) return o;
  }
  return null;
}
function ipFor(s, ctx, d, v) {
  const c = parseCidr(v.subnet); if (!c) return { ok: false, why: `VLAN ${v.id} has an invalid subnet` };
  const q = d.qty || 1;
  if (d.ipMode === 'static' || d.ipMode === 'reserved') {
    const ip = ipToInt(d.ip);
    if (ip === null) return { ok: false, why: 'Fixed IP not set: assign one in the inspector' };
    if (!inCidr(ip, c)) return { ok: false, why: `${d.ip} is not in VLAN ${v.id} (${c.str})` };
    if (ip <= c.net || ip + q - 1 >= c.bcast) return { ok: false, why: `${d.ip} is the network or broadcast address, or the range runs past the subnet` };
    const g = ipToInt(v.gw);
    if (g !== null && g >= ip && g <= ip + q - 1) return { ok: false, why: `${d.ip} is the gateway's own address` };
    const cl = fixedClash(s, d); if (cl) return { ok: false, why: `IP conflict with ${cl.name}` };
    let warn = ''; const a = ipToInt(v.start), b = ipToInt(v.end);
    if (d.ipMode === 'static' && v.dhcp && a !== null && b !== null && ip <= b && ip + q - 1 >= a) warn = `Fixed address ${d.ip} sits inside the DHCP pool (${v.start} to ${v.end}): risk of an IP conflict`;
    return { ok: true, ip: d.ip, src: d.ipMode === 'reserved' ? 'DHCP reservation' : 'static', warn };
  }
  if (!v.dhcp) return { ok: false, why: `DHCP is off on VLAN ${v.id}, so the device falls back to 169.254.x.x` };
  const a = ipToInt(v.start), b = ipToInt(v.end);
  if (a === null || b === null || !inCidr(a, c) || !inCidr(b, c) || a > b) return { ok: false, why: `DHCP range on VLAN ${v.id} is invalid` };
  const pl = dhcpPlan(s, ctx).get(d.id); const off = pl ? pl.offset : 0; const pool = b - a + 1;
  if (off >= pool) return { ok: false, why: `DHCP pool on VLAN ${v.id} is exhausted (${pool} addresses)` };
  return { ok: true, ip: intToIp(a + off), src: 'DHCP', warn: off + q > pool ? `Only ${pool - off} of ${q} get an address: VLAN ${v.id} pool is full` : '' };
}
function epStatus(s, ctx, d) {
  const key = 'ep:' + d.id; if (ctx.c.has(key)) return ctx.c.get(key);
  const r = { online: false, issues: [], warns: [], vlan: null, ip: null, attach: null, router: null, gwPath: null };
  ctx.c.set(key, r);
  const at = attachOf(s, d); r.attach = at;
  if (!at) { r.issues.push('Not connected: cable it to a switch or join it to an access point'); return r; }
  if (ctx.failed.has(at.peer.id)) { r.issues.push(`${at.peer.name} has failed`); return r; }
  if (at.wireless) {
    const aps = apStatus(s, ctx, at.peer);
    if (!aps.online) { r.issues.push(`${at.peer.name} is offline: ${aps.issues[0]}`); return r; }
    if (!at.ssid) { r.issues.push('Its SSID no longer exists'); return r; }
    if (!ssidsOn(s, at.peer).includes(at.ssid)) { r.issues.push(`SSID ${at.ssid.name} is not broadcast on ${at.peer.name}`); return r; }
  } else {
    if (at.link.disabled) { r.issues.push(`Port disabled on ${at.peer.name}`); return r; }
    const pw = powerOf(s, ctx, d);
    if (pw.need) {
      if (!pw.ok) { r.issues.push(pw.why || 'No PoE power'); return r; }
      if (pw.ok < pw.of) r.warns.push(`${pw.of - pw.ok} of ${pw.of} have no power: ${pw.why}`);
    }
  }
  r.vlan = at.vlan;
  const v = vlanOf(s, at.vlan);
  if (!v) { r.issues.push(`VLAN ${at.vlan} is not defined`); return r; }
  const rt = routerFor(s); r.router = rt;
  if (!rt) { r.issues.push(s.routing.mode === 'l3' ? 'Routing is set to a Layer 3 switch that is missing or not L3-capable' : 'No firewall or gateway to route this VLAN'); return r; }
  if (ctx.failed.has(rt.id)) { r.issues.push(`${rt.name} has failed`); return r; }
  const vi = vlanIssues(s, v); if (vi.length) { r.issues.push(`VLAN ${v.id}: ${vi[0]}`); return r; }
  const start = at.wireless ? at.peer.id : d.id;
  const p = l2Path(s, ctx, start, rt.id, v.id);
  if (!p) {
    const br = findBreak(s, ctx, start, rt.id, v.id);
    r.breakLink = br ? br.id : null;
    if (br) { const A = dev(s, br.a), B = dev(s, br.b); r.issues.push(`VLAN ${v.id} is not carried on the link ${A.name} to ${B.name}: tag it on that port`); }
    else r.issues.push(`No cable path from ${at.wireless ? at.peer.name : d.name} to ${rt.name}`);
    return r;
  }
  r.gwPath = p;
  const ip = ipFor(s, ctx, d, v);
  if (!ip.ok) { r.issues.push(ip.why); return r; }
  r.ip = ip.ip; r.ipSrc = ip.src; if (ip.warn) r.warns.push(ip.warn);
  r.online = true;
  return r;
}

// ---------- routing ----------
function wanLinks(s) { const g = gwDev(s); if (!g) return []; return s.links.filter(l => l.kind === 'wan' && (l.a === g.id || l.b === g.id)); }
function wanOrder(s) { const w = wanLinks(s); const p = w.find(l => l.id === s.routing.primaryWan); return p ? [p].concat(w.filter(l => l !== p)) : w; }
function wanPeer(s, l) { const g = gwDev(s); return g ? dev(s, peerOf(l, g.id)) : null; }
function wanUp(s, ctx, l) {
  if (!l) return false; const g = gwDev(s); const p = wanPeer(s, l);
  return !l.disabled && !ctx.wanDown.has(l.id) && !(p && ctx.failed.has(p.id)) && !(g && ctx.failed.has(g.id));
}
function activeWan(s, ctx) {
  const ws = wanOrder(s); if (!ws.length) return null;
  if (s.routing.wanMode === 'single') return wanUp(s, ctx, ws[0]) ? ws[0] : null;
  return ws.find(l => wanUp(s, ctx, l)) || null;
}
function wanAddr(s, l) {
  const i = wanOrder(s).indexOf(l); const p = wanPeer(s, l);
  if (p && p.type === 'isp' && p.ispMode === 'router') return { ip: `192.168.${i}.2`, gw: `192.168.${i}.1`, priv: true, n: i + 1 };
  return { ip: `203.0.113.${10 + i * 8}`, gw: `203.0.113.${9 + i * 8}`, priv: false, n: i + 1 };
}
function viaText(s, via) {
  if (!via) return '';
  if (via.startsWith('vpn:')) { const b = dev(s, via.slice(4)); return b ? `VPN tunnel to ${b.name}` : 'Missing VPN tunnel'; }
  if (via === 'core') { const c = parseCidr(s.routing.transit); return c ? `Core switch ${intToIp(c.net + 2)}` : 'Core switch'; }
  if (via === 'wan') return 'WAN (ISP)';
  if (via === 'null') return 'Null route (drop)';
  return via;
}
function routingTable(s) {
  const rt = [];
  const add = r => { const c = parseCidr(r.dest); if (c) rt.push(Object.assign({}, r, { c, dest: c.str })); };
  if (s.routing.mode === 'gateway') { for (const v of s.vlans) if (!vlanIssues(s, v).length) add({ dest: v.subnet, kind: 'connected', via: 'Directly connected', iface: `VLAN ${v.id} ${v.name}`, vlan: v.id, metric: 0 }); }
  else add({ dest: s.routing.transit, kind: 'connected', via: 'Directly connected', iface: 'Transit link to core switch', metric: 0 });
  for (const x of s.routing.statics) add({ dest: x.dest, kind: 'static', via: viaText(s, x.via), target: x.via, id: x.id, desc: x.desc || '', iface: x.via && x.via.startsWith('vpn:') ? 'IPsec tunnel' : x.via === 'core' ? 'Transit' : x.via === 'null' ? 'Null' : 'WAN', metric: 1 });
  wanOrder(s).forEach((l, i) => add({ dest: '0.0.0.0/0', kind: 'default', via: wanAddr(s, l).gw, iface: 'WAN' + (i + 1), wan: l.id, metric: i + 1 }));
  return rt;
}
function coreTable(s) {
  const out = []; const c = parseCidr(s.routing.transit);
  for (const v of s.vlans) { const x = parseCidr(v.subnet); if (x && !vlanIssues(s, v).length) out.push({ dest: x.str, kind: 'connected', via: 'Directly connected', iface: `VLAN ${v.id} ${v.name}` }); }
  if (c) out.push({ dest: '0.0.0.0/0', kind: 'default', via: `Firewall ${intToIp(c.net + 1)}`, iface: 'Transit' });
  return out;
}
function lookup(s, ctx, ip, rt) {
  rt = rt || routingTable(s); let best = null;
  for (const r of rt) {
    if (!inCidr(ip, r.c)) continue;
    if (r.kind === 'default') { if (!wanUp(s, ctx, linkById(s, r.wan))) continue; if (s.routing.wanMode === 'single' && r.metric > 1) continue; }
    if (!best || r.c.prefix > best.c.prefix || (r.c.prefix === best.c.prefix && r.metric < best.metric)) best = r;
  }
  return best;
}

// ---------- firewall policy ----------
function parsePorts(t) {
  const out = [];
  for (const part of String(t || '').split(',')) {
    const m = part.trim().match(/^(\d{1,5})(?:\s*-\s*(\d{1,5}))?$/);
    if (m) { const a = +m[1], b = m[2] ? +m[2] : a; if (a >= 1 && b >= 1 && a <= 65535 && b <= 65535) out.push([Math.min(a, b), Math.max(a, b)]); }
  }
  return out;
}
function normSvc(r) {
  if (r.svc === 'custom') { const proto = r.cproto || 'tcp'; if (proto === 'icmp') return { proto }; return { proto, ranges: parsePorts(r.cports) }; }
  const x = SVC[r.svc] || SVC.any;
  if (x.proto === 'any') return { proto: 'any' };
  if (x.proto === 'icmp') return { proto: 'icmp' };
  return { proto: x.proto, ranges: x.ports };
}
function svcMatch(n, p) {
  if (n.proto === 'any') return true;
  if (n.proto === 'icmp' || p.proto === 'icmp') return n.proto === 'icmp' && p.proto === 'icmp';
  const ok = n.proto === p.proto || n.proto === 'tcpudp';
  return ok && (n.ranges || []).some(([a, b]) => p.port >= a && p.port <= b);
}
function svcCovers(a, b) {
  if (a.proto === 'any') return true;
  if (b.proto === 'any') return false;
  if (a.proto === 'icmp' || b.proto === 'icmp') return a.proto === b.proto;
  if (!(a.proto === b.proto || a.proto === 'tcpudp')) return false;
  const br = b.ranges || [];
  return br.length > 0 && br.every(([x, y]) => (a.ranges || []).some(([p, q]) => x >= p && y <= q));
}
function probeFor(id, custom) {
  if (id === 'custom') { const proto = (custom && custom.proto) || 'tcp'; const port = +(custom && custom.port) || 8080; return { id, proto, port: proto === 'icmp' ? 0 : port, label: proto === 'icmp' ? 'Ping (ICMP)' : `${proto.toUpperCase()} ${port}` }; }
  const x = SVC[id] || SVC.https;
  if (x.proto === 'icmp') return { id, proto: 'icmp', port: 0, label: x.label };
  if (x.proto === 'any') return { id: 'https', proto: 'tcp', port: 443, label: SVC.https.label };
  return { id, proto: x.proto === 'tcpudp' ? 'udp' : x.proto, port: x.ports[0][0], label: x.label };
}
function selMatch(sel, ep) {
  if (sel === 'any') return true;
  if (sel === 'internal') return ep.k === 'vlan' || ep.k === 'vpn';
  if (sel === 'internet') return ep.k === 'internet';
  if (sel === 'gateway') return ep.k === 'gateway';
  if (sel === 'vpn') return ep.k === 'vpn';
  if (sel.startsWith('vlan:')) return ep.k === 'vlan' && ep.vlan === +sel.slice(5);
  if (sel.startsWith('dev:')) return ep.k === 'vlan' && ep.dev === sel.slice(4);
  return false;
}
function selText(s, sel) {
  if (sel === 'any') return 'Any';
  if (sel === 'internal') return 'Private networks';
  if (sel === 'internet') return 'Internet';
  if (sel === 'gateway') return 'Gateway itself';
  if (sel === 'vpn') return 'VPN sites';
  if (sel.startsWith('vlan:')) { const v = vlanOf(s, sel.slice(5)); return v ? `VLAN ${v.id} ${v.name}` : `VLAN ${sel.slice(5)} (missing)`; }
  if (sel.startsWith('dev:')) { const d = dev(s, sel.slice(4)); return d ? d.name : 'Missing device'; }
  return sel;
}
function svcText(r) { if (r.svc === 'custom') return r.cproto === 'icmp' ? 'ICMP' : `${(r.cproto || 'tcp').toUpperCase()} ${r.cports || '?'}`; return (SVC[r.svc] || SVC.any).label; }
const isInfraSvc = p => (p.proto === 'udp' || p.proto === 'tcp') && [53, 67, 68, 123].includes(p.port);
function evalPolicy(s, src, dst, p) {
  const fw = s.firewall;
  for (let i = 0; i < fw.rules.length; i++) {
    const r = fw.rules[i]; if (!r.on) continue;
    if (selMatch(r.src, src) && selMatch(r.dst, dst) && svcMatch(normSvc(r), p)) return { action: r.action === 'allow' ? 'allow' : 'block', by: 'rule', rule: r, idx: i + 1, text: `Rule ${i + 1} "${r.name}" ${r.action === 'allow' ? 'allows' : r.action === 'reject' ? 'rejects' : 'blocks'} it` };
  }
  if (src.k === 'internet') return { action: 'block', by: 'default', text: 'Default WAN policy: unsolicited traffic from the Internet is dropped' };
  if (dst.k === 'gateway') {
    if (isInfraSvc(p)) return { action: 'allow', by: 'system', text: 'System rule: DNS, DHCP and NTP to the gateway are allowed' };
    const ok = fw.mgmtFrom === 'all' || (src.k === 'vlan' && Array.isArray(fw.mgmtFrom) && fw.mgmtFrom.map(Number).includes(src.vlan));
    return ok ? { action: 'allow', by: 'mgmt', text: fw.mgmtFrom === 'all' ? 'Gateway admin is open to every VLAN (not recommended)' : 'Gateway admin allowed from this VLAN' } : { action: 'block', by: 'mgmt', text: 'Gateway admin is restricted to the management VLAN' };
  }
  if (dst.k === 'internet') return fw.defaultOutbound === 'allow' ? { action: 'allow', by: 'default', text: 'Default policy: internal networks may reach the Internet' } : { action: 'block', by: 'default', text: 'Default policy: outbound traffic is blocked' };
  if (src.k === 'vlan' && dst.k === 'vlan' && src.vlan === dst.vlan) return { action: 'allow', by: 'l2', text: 'Same VLAN: switched, not routed' };
  const sv = src.k === 'vlan' ? vlanOf(s, src.vlan) : null, dv = dst.k === 'vlan' ? vlanOf(s, dst.vlan) : null;
  if ((sv && sv.isolate) || (dv && dv.isolate)) return { action: 'block', by: 'isolation', text: `Network isolation on VLAN ${(sv && sv.isolate ? sv : dv).id} blocks it` };
  return fw.defaultInterVlan === 'allow' ? { action: 'allow', by: 'default', text: 'Default inter-VLAN policy allows it (vendor default)' } : { action: 'block', by: 'default', text: 'Default inter-VLAN policy blocks it' };
}
const aclMatch = (sel, ep) => sel === 'any' || (sel.startsWith('vlan:') && ep.k === 'vlan' && ep.vlan === +sel.slice(5));
function decide(s, src, dst, p) {
  if (s.routing.mode === 'l3' && src.k === 'vlan' && dst.k === 'vlan' && src.vlan !== dst.vlan) {
    const acls = s.routing.acls || [];
    for (let i = 0; i < acls.length; i++) { const a = acls[i]; if (aclMatch(a.src, src) && aclMatch(a.dst, dst)) return { action: a.action === 'permit' ? 'allow' : 'block', by: 'acl', idx: i + 1, text: `Core switch ACL ${i + 1} ${a.action === 'permit' ? 'permits' : 'denies'} it` }; }
    return { action: 'allow', by: 'l3', text: 'Routed by the core switch: the firewall never sees it and no ACL matched' };
  }
  return evalPolicy(s, src, dst, p);
}
function selCovers(s, a, b) {
  if (a === 'any' || a === b) return true;
  if (a === 'internal') return b === 'internal' || b === 'vpn' || b.startsWith('vlan:') || b.startsWith('dev:');
  if (a.startsWith('vlan:') && b.startsWith('dev:')) { const d = dev(s, b.slice(4)); const at = d && attachOf(s, d); return !!at && at.vlan === +a.slice(5); }
  return false;
}
function shadows(s) {
  const res = {}; const rs = s.firewall.rules;
  for (let j = 0; j < rs.length; j++) {
    if (!rs[j].on) continue;
    for (let i = 0; i < j; i++) {
      const a = rs[i]; if (!a.on) continue;
      if (selCovers(s, a.src, rs[j].src) && selCovers(s, a.dst, rs[j].dst) && svcCovers(normSvc(a), normSvc(rs[j]))) { res[rs[j].id] = { by: a.id, idx: i + 1, same: a.action === rs[j].action }; break; }
    }
  }
  return res;
}
function zones(s) {
  const z = s.vlans.map(v => ({ k: 'vlan', vlan: v.id, label: `${v.id} ${v.name}`, col: v.col }));
  if (s.devices.some(d => d.type === 'branch')) z.push({ k: 'vpn', label: 'VPN sites' });
  z.push({ k: 'internet', label: 'Internet' });
  return z;
}
function matrix(s) {
  const zs = zones(s); const probes = MATRIX_PROBES.map(id => probeFor(id));
  const rows = zs.map(src => ({ src, cells: zs.map(dst => {
    if (src.k === 'vlan' && dst.k === 'vlan' && src.vlan === dst.vlan) return { st: 'same' };
    if (src.k !== 'vlan' && dst.k !== 'vlan') return { st: 'na' };
    const res = probes.map(p => ({ p, r: decide(s, src, dst, p) }));
    const allow = res.filter(x => x.r.action === 'allow');
    return { st: allow.length === res.length ? 'allow' : allow.length ? 'partial' : 'block', allow: allow.map(x => x.p.label), res };
  }) }));
  return { zones: zs, rows };
}

// ---------- packet trace ----------
function endpointEp(s, d, st) { return { k: 'vlan', vlan: st.vlan, dev: d.id }; }
function hopText(s, path, v) {
  const out = [];
  for (let i = 0; i < path.links.length; i++) {
    const l = linkById(s, path.links[i]); const a = dev(s, path.nodes[i]), b = dev(s, path.nodes[i + 1]);
    const tagged = l.mode === 'trunk' && +l.native !== v;
    out.push(`${a.name} to ${b.name}: ${l.mode === 'trunk' ? (tagged ? `trunk, 802.1Q tag ${v}` : 'trunk, untagged (native)') : 'access port, untagged'}`);
  }
  return out;
}
function trace(s, o) {
  const ctx = o.ctx || mkCtx(s, o);
  const p = probeFor(o.svc || 'https', o.custom);
  const steps = [], nodes = [], links = [];
  const st = x => { steps.push(Object.assign({ s: 'info' }, x)); };
  const push = (ns, ls) => { for (const n of ns || []) if (nodes[nodes.length - 1] !== n) nodes.push(n); for (const l of ls || []) links.push(l); };
  const out = (verdict, why) => ({ verdict, why, steps, nodes, links, probe: p });
  const g = gwDev(s); const rtr = routerFor(s); const l3 = s.routing.mode === 'l3';
  const svcLabel = p.proto === 'icmp' ? 'ICMP echo' : `${p.proto.toUpperCase()} ${p.port}`;
  const inetNode = s.devices.find(d => d.type === 'internet');

  // ---- resolve destination ----
  let dst = null;
  if (o.dst === 'internet') dst = { kind: 'internet', ep: { k: 'internet' }, ip: PUBLIC_SERVER, name: `Public server ${PUBLIC_SERVER}` };
  else if (o.dst === 'gateway') dst = { kind: 'gateway', ep: { k: 'gateway' }, name: 'Gateway admin' };
  else {
    const dd = dev(s, o.dst);
    if (!dd) return out('failed', 'Pick a destination');
    if (dd.type === 'branch') { const c = parseCidr(dd.subnet); dst = { kind: 'vpn', dev: dd, ep: { k: 'vpn', branch: dd.id }, ip: c ? intToIp(c.net + 10) : '?', name: dd.name }; }
    else if (isEp(dd.type)) { const ds = epStatus(s, ctx, dd); dst = { kind: 'lan', dev: dd, st: ds, ep: { k: 'vlan', vlan: ds.vlan, dev: dd.id }, ip: ds.ip, name: dd.name }; }
    else return out('failed', 'Destination must be an end device, the Internet, the gateway or a branch site');
  }

  // ---- delivery to a LAN destination from a routing device ----
  const deliverLan = (fromRouter) => {
    const ds = dst.st; const dd = dst.dev;
    if (!ds.attach) { st({ s: 'fail', t: `${dd.name} is not connected`, d: ds.issues[0], node: dd.id }); return out('failed', `${dd.name} is not connected`); }
    if (!ds.online) { st({ s: 'fail', t: `${dd.name} is offline`, d: ds.issues[0], node: dd.id }); return out('failed', ds.issues[0]); }
    if (l3 && fromRouter === 'fw') {
      const core = rtr; const tl = s.links.find(l => (l.a === g.id && l.b === core.id) || (l.b === g.id && l.a === core.id));
      const rr = lookup(s, ctx, ipToInt(ds.ip));
      if (!rr || rr.kind !== 'static' || rr.target !== 'core') { st({ s: 'fail', t: 'Firewall has no route to the LAN subnet', d: `With routing on the core switch, the firewall needs a static route for ${parseCidr(vlanOf(s, ds.vlan).subnet).str} via the core switch.`, node: g.id }); return out('failed', 'Firewall missing return route'); }
      if (!tl) { st({ s: 'fail', t: 'No transit link between firewall and core switch', node: g.id }); return out('failed', 'No transit link'); }
      push([g.id, core.id], [tl.id]); st({ t: `Routed to ${core.name} over the transit link`, d: `Static route ${rr.dest} via core switch`, node: core.id });
    }
    const back = ds.gwPath; const rev = { nodes: back.nodes.slice().reverse(), links: back.links.slice().reverse() };
    push(rev.nodes, rev.links);
    if (ds.attach.wireless) push([dd.id]);
    st({ t: `Forwarded on VLAN ${ds.vlan} to ${dd.name}`, d: hopText(s, rev, ds.vlan).concat(ds.attach.wireless ? [`${ds.attach.peer.name} to ${dd.name}: Wi-Fi, SSID ${ds.attach.ssid.name}`] : []).join('. '), node: dd.id, pkt: { vlan: ds.vlan, dip: ds.ip, ttl: 63 } });
    st({ s: 'ok', t: `Delivered to ${dd.name} (${ds.ip})`, node: dd.id });
    return out('allowed', 'Delivered');
  };

  // ================= source: Internet (inbound) =================
  if (o.src === 'internet') {
    st({ t: `Inbound ${svcLabel} from ${ATTACKER}`, d: 'An unsolicited connection attempt from the Internet', node: inetNode ? inetNode.id : null, pkt: { sip: ATTACKER, dip: '', proto: svcLabel } });
    if (!g) { st({ s: 'fail', t: 'No firewall', d: 'There is no gateway to receive it.' }); return out('failed', 'No firewall'); }
    const w = activeWan(s, ctx);
    if (!w) { st({ s: 'fail', t: 'No working WAN link', node: g.id }); return out('failed', 'No WAN'); }
    const isp = wanPeer(s, w); push([inetNode && inetNode.id, isp && isp.id, g.id].filter(Boolean), [w.id]);
    const wa = wanAddr(s, w);
    st({ t: `Arrives on WAN${wa.n} (${wa.ip})`, d: wa.priv ? `${isp.name} is in router mode, so it must forward this to the firewall too (double NAT).` : 'Firewall WAN-in policy is checked first.', node: g.id });
    if (dst.kind !== 'lan' && dst.kind !== 'gateway') { st({ s: 'fail', t: 'Pick a LAN device or the gateway as the target' }); return out('failed', 'Bad target'); }
    const dec = evalPolicy(s, { k: 'internet' }, dst.ep, p);
    st({ s: dec.action === 'allow' ? 'warn' : 'ok', t: dec.action === 'allow' ? 'Firewall allows it in' : 'Firewall drops it', d: dec.text, node: g.id, rule: dec.rule && dec.rule.id });
    if (dec.action !== 'allow') return out('blocked', dec.text);
    if (dst.kind === 'gateway') { st({ s: 'warn', t: 'Gateway admin exposed to the Internet', d: 'Never expose management to the WAN. Use a VPN.', node: g.id }); return out('allowed', 'Gateway admin exposed'); }
    const fixed = dst.dev.ipMode === 'static' || dst.dev.ipMode === 'reserved';
    st({ s: fixed ? 'info' : 'warn', t: `Port forward to ${dst.st.ip || 'unknown'}:${p.port}`, d: fixed ? 'Destination NAT rewrites the public address to the internal host.' : 'The target has a DHCP address, so this forward will break when the lease changes.', node: g.id });
    if (RISKY.includes(p.id) || p.id === 'rdp') st({ s: 'warn', t: 'Risky service exposed', d: 'RDP, SMB, SSH and similar must never be published to the Internet. Use a VPN or zero trust access.' });
    return deliverLan('fw');
  }

  // ================= source: branch over VPN =================
  const sdev = dev(s, o.src);
  if (!sdev) return out('failed', 'Pick a source');
  if (sdev.type === 'branch') {
    const tun = s.links.find(l => l.kind === 'vpn' && (l.a === sdev.id || l.b === sdev.id));
    const c = parseCidr(sdev.subnet); const sip = c ? intToIp(c.net + 10) : '?';
    st({ t: `${sdev.name} sends ${svcLabel} from ${sip}`, node: sdev.id, pkt: { sip, proto: svcLabel } });
    if (!g || !tun) { st({ s: 'fail', t: 'No VPN tunnel to head office', d: 'Cable the branch to the firewall to create the site-to-site tunnel.', node: sdev.id }); return out('failed', 'No tunnel'); }
    if (!activeWan(s, ctx)) { st({ s: 'fail', t: 'Tunnel down: head office has no working WAN', node: g.id }); return out('failed', 'No WAN'); }
    push([sdev.id, g.id], [tun.id]);
    st({ t: 'Decrypted at the firewall (IPsec)', node: g.id });
    if (dst.kind !== 'lan') { st({ s: 'fail', t: 'Pick a LAN device as the target' }); return out('failed', 'Bad target'); }
    const dec = decide(s, { k: 'vpn' }, dst.ep, p);
    st({ s: dec.action === 'allow' ? 'ok' : 'fail', t: dec.action === 'allow' ? 'Firewall allows it' : 'Firewall blocks it', d: dec.text, node: g.id, rule: dec.rule && dec.rule.id });
    if (dec.action !== 'allow') return out('blocked', dec.text);
    return deliverLan('fw');
  }
  if (!isEp(sdev.type)) return out('failed', 'Source must be an end device, the Internet or a branch site');

  // ================= source: LAN endpoint =================
  const ss = epStatus(s, ctx, sdev);
  if (!ss.attach) { st({ s: 'fail', t: `${sdev.name} is not connected`, d: 'Cable it to a switch or join it to an access point first.', node: sdev.id }); return out('failed', 'Source not connected'); }
  push([sdev.id]);
  if (ss.attach.wireless) {
    const ap = ss.attach.peer; const sd = ss.attach.ssid;
    st({ t: `Joins Wi-Fi on ${ap.name}`, d: sd ? `SSID ${sd.name}, ${SEC[sd.sec] ? SEC[sd.sec].label : sd.sec}, mapped to VLAN ${sd.vlan}` : 'SSID missing', node: ap.id });
    push([ap.id], [ss.attach.link.id]);
  } else {
    const pr = ss.attach.peer; const l = ss.attach.link;
    st({ t: `Cabled to ${pr.name} port ${portsText(s, pr, l.ports[pr.id])}`, d: l.mode === 'trunk' ? `Trunk port, native VLAN ${l.native}` : `Access port, VLAN ${l.vlan}${l.voice ? `, voice VLAN ${l.voice}` : ''}`, node: pr.id });
  }
  if (!ss.online) { st({ s: 'fail', t: `${sdev.name} has no working connection`, d: ss.issues[0], node: sdev.id, link: ss.breakLink }); if (ss.breakLink) links.push(ss.breakLink); return out('failed', ss.issues[0]); }
  const v = vlanOf(s, ss.vlan); const sc = parseCidr(v.subnet);
  st({ t: ss.ipSrc === 'DHCP' ? 'DHCP: discover, offer, request, ack' : `Fixed address (${ss.ipSrc})`, d: `${ss.ip}/${sc.prefix} on VLAN ${v.id} ${v.name}, gateway ${v.gw}${ss.ipSrc === 'DHCP' ? `, leased by ${rtr.name}` : ''}`, node: sdev.id, pkt: { sip: ss.ip, smac: macFor(sdev.id) } });
  if (ss.warns.length) st({ s: 'warn', t: 'Warning', d: ss.warns[0], node: sdev.id });
  const sEp = endpointEp(s, sdev, ss);

  // same VLAN
  if (dst.kind === 'lan' && dst.st.online && dst.st.vlan === ss.vlan) {
    const ds = dst.st;
    if (ss.attach.wireless && ds.attach.wireless && ss.attach.ssid === ds.attach.ssid && ss.attach.ssid.iso) {
      st({ s: 'ok', t: 'Client isolation blocks it', d: `SSID ${ss.attach.ssid.name} stops wireless clients talking to each other.`, node: ss.attach.peer.id });
      return out('blocked', 'Client isolation');
    }
    const a = ss.attach.wireless ? ss.attach.peer.id : sdev.id, b = ds.attach.wireless ? ds.attach.peer.id : dst.dev.id;
    const path = l2Path(s, ctx, a, b, ss.vlan);
    if (!path) { st({ s: 'fail', t: `No Layer 2 path on VLAN ${ss.vlan}`, node: sdev.id }); return out('failed', 'No L2 path'); }
    push(path.nodes, path.links); if (ds.attach.wireless) push([dst.dev.id]);
    st({ t: `ARP: who has ${ds.ip}?`, d: `Same subnet, so ${sdev.name} talks to ${dst.dev.name} directly using its MAC ${macFor(dst.dev.id)}.`, pkt: { smac: macFor(sdev.id), dmac: macFor(dst.dev.id), vlan: ss.vlan, sip: ss.ip, dip: ds.ip, ttl: 64, proto: svcLabel } });
    st({ t: `Switched within VLAN ${ss.vlan}`, d: hopText(s, path, ss.vlan).join('. ') + '. Same VLAN traffic is switched at Layer 2, so the firewall never inspects it.', node: dst.dev.id });
    st({ s: 'ok', t: `Delivered to ${dst.dev.name} (${ds.ip})`, node: dst.dev.id });
    return out('allowed', 'Same VLAN');
  }

  // up to the router
  const up = ss.gwPath; push(up.nodes, up.links);
  const gwMac = macFor(rtr.id + ':' + v.id);
  st({ t: `ARP for the gateway ${v.gw}`, d: `${rtr.name} answers with ${gwMac}. Destination ${dst.ip || dst.name} is outside ${sc.str}, so the frame goes to the gateway.`, node: rtr.id, pkt: { smac: macFor(sdev.id), dmac: gwMac, vlan: v.id, sip: ss.ip, dip: dst.ip || v.gw, ttl: 64, proto: svcLabel } });
  if (up.links.length) st({ t: `Carried to ${rtr.name} on VLAN ${v.id}`, d: hopText(s, up, v.id).join('. '), node: rtr.id });

  // ---- L3 core switch routing ----
  if (l3) {
    if (dst.kind === 'lan') {
      const dec = decide(s, sEp, dst.ep, p);
      st({ t: `${rtr.name} routes VLAN ${v.id} to VLAN ${dst.st.vlan}`, d: 'Inter-VLAN routing happens on the core switch, so the firewall does not inspect this traffic.', node: rtr.id, pkt: { ttl: 63 } });
      st({ s: dec.action === 'allow' ? (dec.by === 'l3' ? 'warn' : 'ok') : 'fail', t: dec.action === 'allow' ? (dec.by === 'acl' ? 'ACL permits it' : 'No ACL: permitted') : 'ACL denies it', d: dec.text, node: rtr.id });
      if (dec.action !== 'allow') return out('blocked', dec.text);
      return deliverLan('core');
    }
    const tl = g && s.links.find(l => (l.a === g.id && l.b === rtr.id) || (l.b === g.id && l.a === rtr.id));
    if (!tl) { st({ s: 'fail', t: 'No transit link from the core switch to the firewall', node: rtr.id }); return out('failed', 'No transit link'); }
    push([rtr.id, g.id], [tl.id]);
    st({ t: `${rtr.name} default route to the firewall`, d: 'Off-LAN traffic is handed to the firewall over the transit link.', node: g.id, pkt: { ttl: 63 } });
    const back = lookup(s, ctx, ipToInt(ss.ip));
    if (!back || back.kind !== 'static' || back.target !== 'core') { st({ s: 'fail', t: 'Firewall has no return route', d: `The firewall does not know ${sc.str} lives behind the core switch, so replies cannot come back. Add a static route via the core switch.`, node: g.id }); return out('failed', 'Missing return route'); }
  }

  // ---- firewall / gateway ----
  if (!g) { st({ s: 'fail', t: 'No firewall', d: 'Add a firewall or gateway.' }); return out('failed', 'No firewall'); }
  if (dst.kind === 'gateway') {
    const dec = evalPolicy(s, sEp, { k: 'gateway' }, p);
    st({ s: dec.action === 'allow' ? 'ok' : 'fail', t: dec.action === 'allow' ? 'Gateway accepts it' : 'Gateway refuses it', d: dec.text, node: g.id, rule: dec.rule && dec.rule.id });
    if (dec.action !== 'allow') return out('blocked', dec.text);
    st({ s: 'ok', t: `Delivered to the gateway admin interface (${v.gw})`, node: g.id });
    return out('allowed', 'Delivered');
  }
  const dip = dst.kind === 'lan' ? ipToInt(dst.ip) : ipToInt(dst.ip);
  if (dst.kind === 'lan' && !dst.st.online) { st({ s: 'fail', t: `${dst.dev.name} is offline`, d: dst.st.issues[0], node: dst.dev.id }); return out('failed', dst.st.issues[0]); }
  const route = dip == null ? null : lookup(s, ctx, dip);
  if (!route) { st({ s: 'fail', t: 'No route', d: wanLinks(s).length ? 'Every WAN link is down and nothing else matches.' : 'The firewall has no WAN link, so there is no default route.', node: g.id }); return out('failed', 'No route'); }
  st({ t: 'Routing table lookup', d: `${dst.ip} matches ${route.dest} (${route.kind}) via ${route.via}`, node: g.id });

  if (route.kind === 'connected') {
    const dec = decide(s, sEp, dst.ep, p);
    st({ s: dec.action === 'allow' ? 'ok' : 'fail', t: dec.action === 'allow' ? 'Firewall allows it' : 'Firewall blocks it', d: dec.text, node: g.id, rule: dec.rule && dec.rule.id, pkt: { ttl: 63 } });
    if (dec.action !== 'allow') return out('blocked', dec.text);
    return deliverLan('gw');
  }
  if (route.kind === 'static' && route.target === 'null') { st({ s: 'fail', t: 'Null route drops it', node: g.id }); return out('failed', 'Null route'); }
  if (route.kind === 'static' && route.target && route.target.startsWith('vpn:')) {
    const b = dev(s, route.target.slice(4)); const tun = b && s.links.find(l => l.kind === 'vpn' && (l.a === b.id || l.b === b.id));
    if (!b || !tun) { st({ s: 'fail', t: 'Route points at a VPN tunnel that does not exist', node: g.id }); return out('failed', 'No tunnel'); }
    if (!activeWan(s, ctx)) { st({ s: 'fail', t: 'VPN tunnel is down: no working WAN', node: g.id }); return out('failed', 'Tunnel down'); }
    const dec = decide(s, sEp, { k: 'vpn', branch: b.id }, p);
    st({ s: dec.action === 'allow' ? 'ok' : 'fail', t: dec.action === 'allow' ? 'Firewall allows it' : 'Firewall blocks it', d: dec.text, node: g.id, rule: dec.rule && dec.rule.id });
    if (dec.action !== 'allow') return out('blocked', dec.text);
    push([g.id, b.id], [tun.id]);
    st({ t: `Encrypted into the IPsec tunnel to ${b.name}`, d: 'The original private addresses travel inside the encrypted tunnel, so no NAT is applied.', node: b.id });
    if (dst.kind === 'vpn' && dst.dev.id !== b.id) { st({ s: 'fail', t: `Route sends it to ${b.name}, not ${dst.dev.name}`, node: b.id }); return out('failed', 'Wrong tunnel'); }
    st({ s: 'ok', t: `Delivered at ${b.name} (${dst.ip})`, node: b.id });
    return out('allowed', 'Delivered');
  }
  // default route / wan static: towards the Internet
  const dec = decide(s, sEp, dst.kind === 'vpn' ? { k: 'vpn', branch: dst.dev.id } : { k: 'internet' }, p);
  st({ s: dec.action === 'allow' ? 'ok' : 'fail', t: dec.action === 'allow' ? 'Firewall allows it' : 'Firewall blocks it', d: dec.text, node: g.id, rule: dec.rule && dec.rule.id });
  if (dec.action !== 'allow') return out('blocked', dec.text);
  const w = route.kind === 'default' ? linkById(s, route.wan) : activeWan(s, ctx);
  if (!w) { st({ s: 'fail', t: 'No working WAN', node: g.id }); return out('failed', 'No WAN'); }
  const isp = wanPeer(s, w); const wa = wanAddr(s, w);
  const prim = wanOrder(s)[0];
  if (w !== prim) st({ s: 'warn', t: `Failover: using WAN${wa.n} (${isp ? isp.name : 'backup'})`, d: 'The primary WAN is down, so traffic fails over to the backup link.', node: g.id });
  if (dst.kind === 'vpn') {
    push([g.id, isp && isp.id].filter(Boolean), [w.id]);
    st({ s: 'fail', t: `No route to ${dst.dev.name}`, d: `Nothing in the routing table matches ${dst.ip} except the default route, so it is sent to the ISP, which drops private 10.x addresses. Add a static route for ${dst.dev.subnet} via the VPN tunnel.`, node: isp ? isp.id : g.id });
    return out('failed', 'No route to branch');
  }
  if (!s.routing.nat) {
    push([g.id, isp && isp.id].filter(Boolean), [w.id]);
    st({ s: 'fail', t: 'No NAT: dropped by the ISP', d: `The packet leaves with private source ${ss.ip}. Private addresses are not routable on the Internet, so the reply can never come back. Turn on NAT (masquerade).`, node: isp ? isp.id : g.id });
    return out('failed', 'NAT is off');
  }
  st({ t: `Source NAT on WAN${wa.n}`, d: `${ss.ip}:${p.port ? 50000 + (hash(sdev.id) % 9999) : ''} becomes ${wa.ip}. The firewall tracks the session so replies are let back in (stateful).`, node: g.id, pkt: { sip: wa.ip, dip: PUBLIC_SERVER, ttl: 63 } });
  push([g.id, isp && isp.id, inetNode && inetNode.id].filter(Boolean), [w.id].concat(inetNode && isp ? s.links.filter(l => l.kind === 'up' && ((l.a === isp.id && l.b === inetNode.id) || (l.b === isp.id && l.a === inetNode.id))).map(l => l.id) : []));
  if (isp && isp.type === 'isp' && isp.ispMode === 'router') st({ s: 'warn', t: `${isp.name} NATs it again (double NAT)`, d: 'It works for browsing, but breaks inbound port forwards and often VoIP and VPNs. Put the ISP router in modem or bridge mode.', node: isp.id });
  st({ s: 'ok', t: `Delivered to ${PUBLIC_SERVER} on the Internet`, node: inetNode ? inetNode.id : isp ? isp.id : g.id });
  return out('allowed', 'Delivered');
}

// ---------- status of everything (canvas badges) ----------
function statusAll(s, ctx) {
  ctx = ctx || mkCtx(s); const m = new Map();
  for (const d of s.devices) {
    if (isEp(d.type)) {
      const r = epStatus(s, ctx, d);
      m.set(d.id, { lvl: !r.online ? 'bad' : r.warns.length ? 'warn' : 'ok', msg: r.online ? (r.warns[0] || `${r.ip}${(d.qty || 1) > 1 ? ' and up' : ''}, VLAN ${r.vlan}`) : r.issues[0], vlan: r.vlan });
    } else if (d.type === 'ap') {
      const r = apStatus(s, ctx, d);
      m.set(d.id, { lvl: !r.online ? 'bad' : r.ssidIssues.length ? 'warn' : 'ok', msg: !r.online ? r.issues[0] : r.ssidIssues[0] || `Serving ${ssidsOn(s, d).length} SSID(s)` });
    } else if (isBridge(d.type)) {
      const pe = poeState(s, ctx, d); const sp = portSpec(s, d); const used = usedPorts(s, d.id).size;
      const over = pe.cons.some(c => !c.ok);
      let lvl = over ? 'bad' : (pe.budget && pe.used / pe.budget > 0.8) ? 'warn' : 'ok';
      let msg = `${used}/${sp.rj + sp.sfp} ports, PoE ${pe.used}/${pe.budget} W`;
      if (d.type === 'gateway') { const w = activeWan(s, ctx); if (!w) { lvl = 'bad'; msg = 'No working WAN link'; } else msg = `WAN up, ${msg}`; }
      if (over) msg = pe.cons.find(c => !c.ok).why;
      m.set(d.id, { lvl, msg });
    } else if (d.type === 'isp') {
      const l = s.links.find(x => x.kind === 'wan' && (x.a === d.id || x.b === d.id));
      m.set(d.id, { lvl: l ? (d.ispMode === 'router' ? 'warn' : 'ok') : 'idle', msg: l ? (d.ispMode === 'router' ? 'Router mode: double NAT' : 'Bridge mode') : 'Not connected to the firewall' });
    } else if (d.type === 'branch') {
      const l = s.links.find(x => x.kind === 'vpn' && (x.a === d.id || x.b === d.id));
      m.set(d.id, { lvl: l ? 'ok' : 'idle', msg: l ? `Tunnel to ${d.subnet}` : 'No VPN tunnel yet' });
    } else m.set(d.id, { lvl: 'idle', msg: '' });
  }
  return m;
}

// ---------- objectives ----------
function repDevice(s, ctx, sel) {
  const eps = s.devices.filter(d => isEp(d.type));
  const pick = list => list.find(d => epStatus(s, ctx, d).online) || list[0] || null;
  if (sel.startsWith('type:')) return pick(eps.filter(d => d.type === sel.slice(5)));
  return pick(eps.filter(d => { const st = epStatus(s, ctx, d); const v = vlanOf(s, st.vlan); return v && v.role === sel; }));
}
function evalObj(s, o, ctx) {
  ctx = ctx || mkCtx(s);
  const R = (pass, detail) => ({ pass: !!pass, detail: detail || '' });
  switch (o.t) {
    case 'roles': { const miss = o.roles.filter(r => !vlanByRole(s, r)); return R(!miss.length, miss.length ? 'Missing: ' + miss.map(r => ROLES[r].label).join(', ') : 'All in place'); }
    case 'policy': {
      const srcs = s.vlans.filter(v => v.role === o.from);
      if (!srcs.length) return R(false, `No ${ROLES[o.from].label} VLAN yet`);
      let dsts;
      if (o.to === 'internal') dsts = s.vlans.filter(v => !srcs.includes(v)).map(v => ({ k: 'vlan', vlan: v.id, label: `VLAN ${v.id} ${v.name}` })).concat(s.devices.some(d => d.type === 'branch') ? [{ k: 'vpn', label: 'VPN sites' }] : []);
      else if (o.to === 'internet') dsts = [{ k: 'internet', label: 'the Internet' }];
      else dsts = s.vlans.filter(v => v.role === o.to).map(v => ({ k: 'vlan', vlan: v.id, label: `VLAN ${v.id} ${v.name}` }));
      if (!dsts.length) return R(false, `No ${o.to === 'internal' ? 'other' : (ROLES[o.to] || { label: o.to }).label} network to test against`);
      const probes = (o.svc ? [o.svc] : MATRIX_PROBES).map(id => probeFor(id));
      for (const sv of srcs) for (const d of dsts) for (const p of probes) {
        const r = decide(s, { k: 'vlan', vlan: sv.id }, d, p);
        if ((r.action === 'allow') !== (o.expect === 'allow')) return R(false, `${sv.name} to ${d.label} on ${p.label} is ${r.action === 'allow' ? 'allowed' : 'blocked'}: ${r.text}`);
      }
      return R(true, o.expect === 'allow' ? 'Allowed as required' : 'Blocked on every tested service');
    }
    case 'path': {
      let src;
      if (o.from === 'internet') src = 'internet';
      else { const d = repDevice(s, ctx, o.from); if (!d) return R(false, `No device sits in a ${ROLES[o.from] ? ROLES[o.from].label : o.from} VLAN yet`); src = d.id; }
      let dst;
      if (o.to === 'internet' || o.to === 'gateway') dst = o.to;
      else if (o.to === 'vpn') { const b = s.devices.find(d => d.type === 'branch'); if (!b) return R(false, 'No branch site'); dst = b.id; }
      else { const d = repDevice(s, ctx, o.to); if (!d) return R(false, `No device sits in a ${o.to.startsWith('type:') ? T(o.to.slice(5)).label : ROLES[o.to] ? ROLES[o.to].label : o.to} VLAN yet`); dst = d.id; }
      const tctx = o.wanDown ? mkCtx(s, { wanDown: ['primary'] }) : ctx;
      if (o.wanDown && wanLinks(s).length < 2) return R(false, 'Only one WAN link, so there is nothing to fail over to');
      const r = trace(s, { src, dst, svc: o.svc, ctx: tctx });
      const want = o.expect === 'allow' ? 'allowed' : 'blocked';
      if (r.verdict === want) return R(true, r.why);
      return R(false, r.verdict === 'failed' ? `Path fails: ${r.why}` : `It is ${r.verdict}: ${r.why}`);
    }
    case 'guestIso': { const gs = s.ssids.filter(x => (vlanOf(s, x.vlan) || {}).role === 'guest'); if (!gs.length) return R(false, 'No SSID mapped to a Guest VLAN'); const bad = gs.filter(x => !x.iso); return R(!bad.length, bad.length ? `${bad[0].name} has client isolation off` : 'On'); }
    case 'ssidSec': { const xs = s.ssids.filter(x => (vlanOf(s, x.vlan) || {}).role === o.role); if (!xs.length) return R(false, `No SSID mapped to a ${ROLES[o.role].label} VLAN`); const okSec = x => o.min === 'enterprise' ? (x.sec === 'ent2' || x.sec === 'ent3') : (SEC[x.sec] || { rank: 0 }).rank >= 3; const bad = xs.filter(x => !okSec(x)); return R(!bad.length, bad.length ? `${bad[0].name} uses ${SEC[bad[0].sec].label}` : 'Meets the standard'); }
    case 'ssidMax': return R(s.ssids.length <= o.n && s.ssids.length > 0, `${s.ssids.length} SSID(s)`);
    case 'apCount': { const n = apUnits(s); return R(n >= o.n, `${n} AP(s)`); }
    case 'noFinding': { const a = auditFor(s, ctx); const f = a.findings.find(x => x.title.indexOf(o.title) === 0); return R(!f, f ? `${f.title}${f.detail ? ': ' + f.detail : ''}` : 'Clear'); }
    case 'noCrit': { const a = auditFor(s, ctx); const f = a.findings.find(x => x.sev === 'crit'); return R(!f, f ? `${a.crit} critical, starting with: ${f.title}` : 'No critical findings'); }
    case 'dnsFilter': return R(!!s.firewall.dnsFilter, s.firewall.dnsFilter ? 'On' : 'Off');
    case 'poe': { const bad = []; for (const d of s.devices) if (isBridge(d.type)) for (const c of poeState(s, ctx, d).cons) if (!c.ok) bad.push(`${c.dev.name}: ${c.why}`); return R(!bad.length, bad[0] || 'All powered'); }
    case 'online': {
      const bad = [];
      for (const d of s.devices) { if (isEp(d.type)) { const r = epStatus(s, ctx, d); if (!r.online) bad.push(`${d.name}: ${r.issues[0]}`); } else if (d.type === 'ap') { const r = apStatus(s, ctx, d); if (!r.online) bad.push(`${d.name}: ${r.issues[0]}`); } }
      return R(!bad.length, bad.length ? `${bad.length} offline. ${bad[0]}` : 'Everything is online');
    }
    case 'mgmt': { const f = s.firewall.mgmtFrom; const ok = f !== 'all' && Array.isArray(f) && f.length > 0 && f.every(id => (vlanOf(s, id) || {}).role === 'mgmt'); return R(ok, f === 'all' ? 'Open to every VLAN' : ok ? 'Management VLAN only' : 'Includes non-management VLANs'); }
    case 'defaultDeny': return R(s.firewall.defaultInterVlan === 'deny', s.firewall.defaultInterVlan === 'deny' ? 'Block' : 'Allow (vendor default)');
    case 'ips': return R(s.firewall.ips === 'prevent', `IPS: ${s.firewall.ips}`);
    case 'dualWan': return R(wanLinks(s).length >= 2 && s.routing.wanMode !== 'single', `${wanLinks(s).length} WAN link(s), mode ${s.routing.wanMode}`);
    case 'route': {
      const bs = s.devices.filter(d => d.type === 'branch'); if (!bs.length) return R(false, 'No branch site');
      for (const b of bs) { const c = parseCidr(b.subnet); const r = c && lookup(s, ctx, c.net + 10); if (!r || r.kind !== 'static' || r.target !== 'vpn:' + b.id) return R(false, `No route for ${b.subnet} via the VPN`); }
      return R(true, 'Route in place');
    }
    case 'noInbound': { const bad = s.firewall.rules.filter(r => r.on && r.action === 'allow' && (r.src === 'internet' || r.src === 'any') && r.dst !== 'internet' && RISKY.includes(r.svc)); return R(!bad.length, bad.length ? `"${bad[0].name}" allows ${svcText(bad[0])} inbound` : 'None'); }
    case 'fixedIps': {
      for (const d of s.devices) {
        if (!isEp(d.type)) continue;
        const st = epStatus(s, ctx, d);
        if ((d.type === 'server' || d.type === 'nvr') && d.ipMode === 'dhcp') return R(false, `${d.name} uses a dynamic DHCP address`);
        if ((d.ipMode === 'static' || d.ipMode === 'reserved') && !st.online && st.attach) return R(false, `${d.name}: ${st.issues[0]}`);
        if (st.warns.some(w => w.includes('inside the DHCP pool'))) return R(false, st.warns.find(w => w.includes('inside the DHCP pool')));
      }
      return R(true, 'Fixed addresses are clean');
    }
    case 'members': { const ds = s.devices.filter(d => d.type === o.type); if (!ds.length) return R(false, 'None found'); for (const d of ds) { const st = epStatus(s, ctx, d); const v = vlanOf(s, st.vlan); if (!v || v.role !== o.role) return R(false, `${d.name} is on VLAN ${st.vlan == null ? 'none' : st.vlan}${v ? ` (${v.name})` : ''}`); } return R(true, 'All correct'); }
  }
  return R(false, 'Unknown objective');
}
function currentObjectives(s) {
  if (s.meta.challenge) { const c = CHALLENGES.find(x => x.id === s.meta.challenge); return c ? c.checks : []; }
  if (s.meta.scenario === 'custom' && s.meta.custom) return stdObj(s.meta.custom);
  if (s.meta.scenario) { const c = missionById(s.meta.scenario); return c ? c.obj : []; }
  return [];
}
function auditFor(s, ctx) { if (ctx && ctx.c.has('audit')) return ctx.c.get('audit'); const a = audit(s); if (ctx) ctx.c.set('audit', a); return a; }
function apUnits(s) { return s.devices.filter(d => d.type === 'ap').reduce((a, d) => a + (d.qty || 1), 0); }

// ---------- audit ----------
function audit(s) {
  const ctx = mkCtx(s); const F = [];
  const cats = { seg: [0, 0], addr: [0, 0], fw: [0, 0], wifi: [0, 0], sw: [0, 0], rt: [0, 0], ops: [0, 0] };
  const add = (cat, w, pass, sev, title, detail, tab) => { cats[cat][1] += w; if (pass) cats[cat][0] += w; else F.push({ cat, sev, title, detail, tab, w }); };
  const eps = s.devices.filter(d => isEp(d.type));
  const stat = new Map(eps.map(d => [d.id, epStatus(s, ctx, d)]));
  const usedV = new Set(); for (const r of stat.values()) if (r.vlan != null && r.attach) usedV.add(r.vlan);
  const probes = MATRIX_PROBES.map(id => probeFor(id));
  const leaks = (fromV, filter) => {
    const out = [];
    for (const dv of s.vlans) { if (dv.id === fromV.id || (filter && !filter(dv))) continue; const hit = probes.find(p => decide(s, { k: 'vlan', vlan: fromV.id }, { k: 'vlan', vlan: dv.id }, p).action === 'allow'); if (hit) out.push(`${dv.name} (${hit.label})`); }
    if (!filter && s.devices.some(d => d.type === 'branch')) { const hit = probes.find(p => decide(s, { k: 'vlan', vlan: fromV.id }, { k: 'vpn' }, p).action === 'allow'); if (hit) out.push(`VPN sites (${hit.label})`); }
    return out;
  };
  // segmentation
  add('seg', 5, usedV.size >= 3 || eps.length < 3, usedV.size <= 1 ? 'crit' : 'warn', 'Network is not segmented', `Devices sit in ${usedV.size} VLAN${usedV.size === 1 ? '' : 's'}. Split staff, phones, guests and devices into their own VLANs.`, 'vlans');
  {
    const gv = s.vlans.filter(v => v.role === 'guest'); const bad = [];
    for (const d of eps) { const r = stat.get(d.id); const v = vlanOf(s, r.vlan); if (d.type === 'guest' && r.attach && v && v.role !== 'guest') bad.push(`${d.name} sit on VLAN ${v.id} ${v.name}, not a Guest VLAN`); }
    for (const v of gv) { const l = leaks(v); if (l.length) bad.push(`${v.name} can reach ${l.slice(0, 3).join(', ')}`); }
    add('seg', 7, !bad.length, 'crit', 'Guest traffic is not contained', bad.join('. '), 'firewall');
  }
  {
    const pv = s.vlans.filter(v => v.role === 'pos'); const bad = [];
    for (const d of eps) { const r = stat.get(d.id); const v = vlanOf(s, r.vlan); if (d.type === 'pos' && r.attach && v && v.role !== 'pos') bad.push(`${d.name} share VLAN ${v.id} ${v.name} with other devices (PCI DSS scope creep)`); }
    for (const v of pv) { const l = leaks(v); if (l.length) bad.push(`${v.name} can reach ${l.slice(0, 3).join(', ')}`); }
    add('seg', 5, !bad.length, 'crit', 'Payment devices are not isolated', bad.join('. '), 'firewall');
  }
  {
    const bad = []; const sens = v => ['corp', 'servers', 'mgmt', 'voice'].includes(v.role);
    for (const v of s.vlans.filter(x => x.role === 'iot' || x.role === 'cctv')) { const l = leaks(v, sens); if (l.length) bad.push(`${v.name} can reach ${l.slice(0, 3).join(', ')}`); }
    add('seg', 4, !bad.length, 'warn', 'IoT or CCTV can reach business networks', bad.join('. '), 'firewall');
  }
  {
    const bad = [];
    for (const v of s.vlans.filter(x => x.role === 'ot')) {
      const l = leaks(v); if (l.length) bad.push(`${v.name} can reach ${l.slice(0, 3).join(', ')}`);
      const inet = probes.find(p => decide(s, { k: 'vlan', vlan: v.id }, { k: 'internet' }, p).action === 'allow'); if (inet) bad.push(`${v.name} can reach the Internet (${inet.label})`);
    }
    add('seg', 4, !bad.length, 'crit', 'OT network is not isolated', bad.join('. ') + '. Machines should talk only to the systems that manage them.', 'firewall');
  }
  {
    const bad = []; const sens = v => ['corp', 'servers', 'mgmt', 'voice'].includes(v.role);
    for (const v of s.vlans.filter(x => x.role === 'dmz')) { const l = leaks(v, sens); if (l.length) bad.push(`${v.name} can reach ${l.slice(0, 3).join(', ')}`); }
    add('seg', 4, !bad.length, 'crit', 'DMZ can reach internal networks', bad.join('. ') + '. A hacked public server must not be a way into the business.', 'firewall');
  }
  {
    const bad = []; const sens = v => ['corp', 'mgmt', 'voice'].includes(v.role);
    for (const v of s.vlans.filter(x => x.role === 'students' || x.role === 'ops')) { const l = leaks(v, sens); if (l.length) bad.push(`${v.name} can reach ${l.slice(0, 3).join(', ')}`); }
    add('seg', 3, !bad.length, 'warn', 'Student or device networks can reach staff networks', bad.join('. '), 'firewall');
  }
  { const on1 = eps.filter(d => stat.get(d.id).attach && stat.get(d.id).vlan === 1); add('seg', 2, !on1.length, 'warn', 'Devices on the default VLAN 1', `${on1.map(d => d.name).join(', ')} sit on VLAN 1. Move them to a purpose-built VLAN.`, 'vlans'); }
  {
    const mg = vlanByRole(s, 'mgmt');
    const infra = s.links.filter(l => l.kind === 'wired' && !isEp(dev(s, l.a).type) && !isEp(dev(s, l.b).type));
    const off = infra.filter(l => !mg || (l.mode === 'trunk' ? +l.native : +l.vlan) !== mg.id);
    add('seg', 2, infra.length === 0 || (mg && !off.length), 'warn', 'Infrastructure is not managed on a Management VLAN', mg ? `${off.length} uplink(s) use a native VLAN other than ${mg.id}.` : 'Create a Management VLAN and use it as the native VLAN on switch and AP uplinks.', 'vlans');
  }
  // addressing
  {
    const nets = s.vlans.map(v => ({ n: `VLAN ${v.id}`, c: parseCidr(v.subnet) })).concat(s.devices.filter(d => d.type === 'branch').map(d => ({ n: d.name, c: parseCidr(d.subnet) })));
    if (s.routing.mode === 'l3') nets.push({ n: 'Transit', c: parseCidr(s.routing.transit) });
    const bad = []; for (let i = 0; i < nets.length; i++) for (let j = i + 1; j < nets.length; j++) if (nets[i].c && nets[j].c && overlaps(nets[i].c, nets[j].c)) bad.push(`${nets[i].n} and ${nets[j].n} overlap`);
    add('addr', 4, !bad.length, 'crit', 'Overlapping subnets', bad.join('. '), 'vlans');
  }
  { const bad = s.vlans.map(v => ({ v, i: vlanIssues(s, v) })).filter(x => x.i.length); add('addr', 3, !bad.length, 'crit', 'Invalid VLAN addressing', bad.map(x => `VLAN ${x.v.id}: ${x.i[0]}`).join('. '), 'vlans'); }
  {
    const bad = []; for (const d of eps) { const r = stat.get(d.id); for (const w of r.warns) if (/DHCP|pool|conflict/i.test(w)) bad.push(`${d.name}: ${w}`); if (!r.online && /conflict|pool/i.test(r.issues[0] || '')) bad.push(`${d.name}: ${r.issues[0]}`); if ((d.type === 'server' || d.type === 'nvr') && d.ipMode === 'dhcp') bad.push(`${d.name} should have a fixed address or reservation`); }
    add('addr', 2, !bad.length, 'warn', 'DHCP and fixed address problems', bad.slice(0, 3).join('. '), 'topology');
  }
  { const home = ['192.168.0.0/24', '192.168.1.0/24'].map(parseCidr); const bad = s.vlans.filter(v => { const c = parseCidr(v.subnet); return c && usedV.has(v.id) && home.some(h => overlaps(c, h)); }); add('addr', 1, !bad.length, 'info', 'Subnet clashes with home routers', `${bad.map(v => 'VLAN ' + v.id).join(', ')} use 192.168.0.x or 192.168.1.x, which will clash for VPN users at home.`, 'vlans'); }
  // firewall
  add('fw', 6, s.firewall.defaultInterVlan === 'deny' || s.vlans.length < 3, 'warn', 'Inter-VLAN default is allow', 'The vendor default lets every VLAN talk to every other VLAN. Set the default to block and add only the allows you need.', 'firewall');
  { const bad = s.firewall.rules.filter(r => r.on && r.action === 'allow' && ['any', 'internal'].includes(r.src) && ['any', 'internal'].includes(r.dst) && r.svc === 'any'); add('fw', 5, !bad.length, 'crit', 'Allow-everything rule', bad.map(r => `"${r.name}"`).join(', ') + ' allows any traffic between all networks.', 'firewall'); }
  { const bad = s.firewall.rules.filter(r => r.on && r.action === 'allow' && (r.src === 'internet' || r.src === 'any') && r.dst !== 'internet' && RISKY.includes(r.svc)); add('fw', 5, !bad.length, 'crit', 'Risky service open to the Internet', bad.map(r => `"${r.name}" (${svcText(r)})`).join(', ') + '. Publish nothing like this: use a VPN or zero trust access.', 'firewall'); }
  { const sh = shadows(s); const ids = Object.keys(sh); add('fw', 3, !ids.length, 'warn', 'Shadowed or redundant rules', ids.map(id => { const r = s.firewall.rules.find(x => x.id === id); return `"${r.name}" never matches because rule ${sh[id].idx} catches it first`; }).slice(0, 3).join('. '), 'firewall'); }
  add('fw', 3, s.firewall.mgmtFrom !== 'all' && Array.isArray(s.firewall.mgmtFrom) && s.firewall.mgmtFrom.length > 0, 'warn', 'Gateway admin open to every VLAN', 'Restrict the firewall admin page to the Management VLAN.', 'firewall');
  add('fw', 2, s.firewall.ips === 'prevent', s.firewall.ips === 'detect' ? 'info' : 'warn', s.firewall.ips === 'detect' ? 'IPS only detects' : 'IPS is off', 'Run intrusion prevention in prevent mode.', 'firewall');
  add('fw', 1, s.firewall.dnsFilter, 'info', 'No DNS or content filtering', 'Turn on DNS filtering to block malware and phishing domains.', 'firewall');
  // wifi
  {
    const xs = s.ssids.filter(x => ['corp', 'servers', 'mgmt', 'students', 'ops'].includes((vlanOf(s, x.vlan) || {}).role));
    const open = xs.filter(x => x.sec === 'open'), weak = xs.filter(x => (SEC[x.sec] || { rank: 0 }).rank < 3);
    add('wifi', 4, !weak.length, open.length ? 'crit' : 'warn', 'Weak security on business Wi-Fi', weak.map(x => `${x.name} uses ${SEC[x.sec].label}`).join('. ') + '. Use WPA3 or Enterprise (RADIUS).', 'vlans');
  }
  { const bad = s.ssids.filter(x => (vlanOf(s, x.vlan) || {}).role === 'guest' && !x.iso); add('wifi', 3, !bad.length, 'warn', 'Guest SSID without client isolation', bad.map(x => x.name).join(', ') + ' lets guests see each other.', 'vlans'); }
  add('wifi', 2, s.ssids.length <= 4, 'warn', 'Too many SSIDs', `${s.ssids.length} SSIDs waste airtime with beacons. Aim for three or four.`, 'vlans');
  {
    const aps = apUnits(s); const wl = eps.filter(d => stat.get(d.id).attach && stat.get(d.id).attach.wireless).reduce((a, d) => a + (d.qty || 1), 0);
    add('wifi', 2, !wl || (aps && wl / aps <= 35), 'warn', 'Not enough access points', `${wl} wireless clients on ${aps} AP(s) is about ${aps ? Math.round(wl / aps) : wl} each. Plan 25 to 35 active clients per AP.`, 'equipment');
  }
  { const h = s.ssids.filter(x => x.hidden); add('wifi', 1, !h.length, 'info', 'Hidden SSIDs', `${h.map(x => x.name).join(', ')}: hiding an SSID adds no security and slows roaming.`, 'vlans'); }
  // switching and power
  { const bad = []; for (const d of s.devices) if (isBridge(d.type)) for (const c of poeState(s, ctx, d).cons) if (!c.ok) bad.push(`${c.dev.name}: ${c.why}`); add('sw', 5, !bad.length, 'crit', 'PoE problems', bad.slice(0, 3).join('. '), 'vlans'); }
  {
    const bad = []; for (const d of eps) { const r = stat.get(d.id); if (!r.online) bad.push(`${d.name}: ${r.issues[0]}`); }
    for (const d of s.devices.filter(x => x.type === 'ap')) { const r = apStatus(s, ctx, d); if (!r.online) bad.push(`${d.name}: ${r.issues[0]}`); else if (r.ssidIssues.length) bad.push(`${d.name}: ${r.ssidIssues[0]}`); }
    add('sw', 4, !bad.length, 'crit', `${bad.length} device(s) offline or degraded`, bad.slice(0, 3).join('. '), 'topology');
  }
  {
    const bad = []; for (const d of s.devices) if (isBridge(d.type)) { const pe = poeState(s, ctx, d); const sp = portSpec(s, d); const free = freePorts(s, d).length; if (pe.budget && pe.demand / pe.budget > 0.8) bad.push(`${d.name} PoE at ${Math.round(pe.demand / pe.budget * 100)}%`); if (d.type === 'switch' && free / (sp.rj + sp.sfp) < 0.15) bad.push(`${d.name} has ${free} spare port(s)`); }
    add('sw', 2, !bad.length, 'info', 'Little room to grow', bad.join('. ') + '. Keep about 20% headroom for growth.', 'equipment');
  }
  { const bad = s.devices.filter(d => d.type === 'switch' && !d.unusedOff && freePorts(s, d).length); add('sw', 2, !bad.length, 'warn', 'Unused switch ports are live', `${bad.map(d => d.name).join(', ')}: disable unused ports so nobody can plug in.`, 'vlans'); }
  // routing and WAN
  {
    const g = gwDev(s); const w = g && activeWan(s, ctx);
    const why = !g ? 'There is no firewall.' : !wanLinks(s).length ? 'The firewall has no WAN link.' : !w ? 'No WAN link is up.' : !s.routing.nat ? 'NAT is off, so private addresses cannot reach the Internet.' : '';
    add('rt', 4, !why, 'crit', 'No working Internet path', why, 'routing');
  }
  { const bad = s.devices.filter(d => d.type === 'isp' && d.ispMode === 'router' && s.links.some(l => l.kind === 'wan' && (l.a === d.id || l.b === d.id))); add('rt', 2, !bad.length, 'warn', 'Double NAT', `${bad.map(d => d.name).join(', ')} is in router mode. Use modem or bridge mode.`, 'routing'); }
  {
    let ok = true, sev = 'warn', why = '';
    if (s.routing.mode === 'l3') {
      const miss = s.vlans.filter(v => { const c = parseCidr(v.subnet); if (!c || !usedV.has(v.id)) return false; const r = lookup(s, ctx, c.net + 1); return !r || r.kind !== 'static' || r.target !== 'core'; });
      if (miss.length) { ok = false; sev = 'crit'; why = `The firewall has no return route for ${miss.map(v => 'VLAN ' + v.id).join(', ')}.`; }
      else if (!(s.routing.acls || []).some(a => a.action === 'deny')) { ok = false; why = 'Inter-VLAN traffic is routed on the core switch with no deny ACLs, so the firewall never inspects it.'; }
    }
    add('rt', 2, ok, sev, 'Layer 3 switch routing gaps', why, 'routing');
  }
  {
    const g = gwDev(s); const m = g && model(g.model); const w = wanOrder(s)[0]; const isp = w && wanPeer(s, w);
    const slow = m && isp && isp.mbps && s.firewall.ips !== 'off' && m.sec < isp.mbps;
    add('rt', 2, !slow, 'warn', 'Firewall slower than the Internet line', slow ? `${m.code} inspects about ${m.sec} Mbps with security on, but the line is ${isp.mbps} Mbps.` : '', 'equipment');
  }
  // operations
  { const done = CHECKLIST.filter(c => s.checklist[c[0]]).length; cats.ops[1] += 5; cats.ops[0] += 5 * done / CHECKLIST.length; if (done < CHECKLIST.length) F.push({ cat: 'ops', sev: 'info', title: `Implementation checklist ${done} of ${CHECKLIST.length}`, detail: 'Tick off each item as you complete it on the Review tab.', tab: 'review', w: 5 * (1 - done / CHECKLIST.length) }); }
  const got = Object.values(cats).reduce((a, c) => a + c[0], 0), max = Object.values(cats).reduce((a, c) => a + c[1], 0);
  const order = { crit: 0, warn: 1, info: 2 };
  F.sort((a, b) => order[a.sev] - order[b.sev] || b.w - a.w);
  // completeness: a design with nothing online cannot score well just because checks are not applicable yet
  const total = eps.reduce((a, d) => a + (d.qty || 1), 0);
  const on = eps.reduce((a, d) => a + (stat.get(d.id).online ? d.qty || 1 : 0), 0);
  const coverage = total ? on / total : 0;
  const score = Math.round(got / max * 100 * (0.4 + 0.6 * coverage));
  const crit = F.filter(f => f.sev === 'crit').length;
  return { score, raw: Math.round(got / max * 100), coverage, cats, findings: F, crit, ready: score >= 85 && !crit };
}

// ---------- analysis tools ----------
function blast(s, srcId) {
  const ctx = mkCtx(s); const res = [];
  for (const d of s.devices) {
    if (d.id === srcId || !(isEp(d.type) || d.type === 'branch')) continue;
    const ok = MATRIX_PROBES.filter(id => trace(s, { src: srcId, dst: d.id, svc: id, ctx }).verdict === 'allowed');
    if (ok.length) res.push({ dev: d, svcs: ok });
  }
  const gw = ['https', 'ssh'].filter(id => trace(s, { src: srcId, dst: 'gateway', svc: id, ctx }).verdict === 'allowed');
  const inet = trace(s, { src: srcId, dst: 'internet', svc: 'https', ctx }).verdict === 'allowed';
  return { res, gw, inet };
}
function spof(s) {
  const base = mkCtx(s); const eps = s.devices.filter(d => isEp(d.type));
  const on0 = new Set(eps.filter(d => epStatus(s, base, d).online).map(d => d.id)); const inet0 = !!activeWan(s, base);
  return s.devices.filter(d => ['gateway', 'switch', 'ap', 'isp'].includes(d.type) && !(model(d.model) || {}).ha).map(d => {
    const c = mkCtx(s, { failed: [d.id] });
    const lost = eps.filter(e => on0.has(e.id) && !epStatus(s, c, e).online);
    return { dev: d, lost, n: lost.reduce((a, e) => a + (e.qty || 1), 0), inet: inet0 && !activeWan(s, c) };
  }).filter(r => r.n || r.inet).sort((a, b) => b.n - a.n);
}

// ---------- connecting ----------
function addLink(s, l) { l.id = uid('l'); if (l.kind === 'wired') { if (l.poe == null) l.poe = true; l.disabled = false; } s.links.push(l); return { ok: true, link: l }; }
function mgmtId(s) { const m = vlanByRole(s, 'mgmt'); return m ? m.id : 1; }
function apTrunk(s, ap, assist) {
  if (!assist) return { mode: 'trunk', native: 1, tagged: 'all', voice: null };
  const nat = mgmtId(s);
  return { mode: 'trunk', native: nat, tagged: [...new Set(ssidsOn(s, ap).map(x => +x.vlan))].filter(v => v !== nat), voice: null };
}
function syncApTrunks(s) {
  if (!s.meta.assist) return;
  for (const ap of s.devices.filter(d => d.type === 'ap')) {
    const up = linksOf(s, ap.id).find(l => l.kind === 'wired'); if (!up || up.mode !== 'trunk' || up.tagged === 'all') continue;
    const want = [...new Set(ssidsOn(s, ap).map(x => +x.vlan))].filter(v => v !== +up.native);
    up.tagged = [...new Set(up.tagged.map(Number).concat(want))];
  }
}
function pickSsid(s, ep, ap) {
  const on = ssidsOn(s, ap);
  return on.find(x => (vlanOf(s, x.vlan) || {}).role === ep.role) || on[0] || s.ssids[0];
}
function autoFixedOne(s, d) {
  if (!(d.ipMode === 'static' || d.ipMode === 'reserved') || ipToInt(d.ip) !== null) return;
  const at = attachOf(s, d); const v = at && vlanOf(s, at.vlan); const c = v && parseCidr(v.subnet); if (!c) return;
  const q = d.qty || 1;
  for (let ip = c.net + 10; ip + q - 1 < c.net + 50 && ip + q - 1 < c.bcast; ip++) {
    d.ip = intToIp(ip);
    if (!fixedClash(s, d) && ip !== ipToInt(v.gw)) return;
  }
  d.ip = '';
}
function connect(s, aId, bId, o = {}) {
  const fail = m => ({ ok: false, msg: m });
  if (aId === bId) return fail('Pick two different devices.');
  let A = dev(s, aId), B = dev(s, bId);
  if (!A || !B) return fail('Device not found.');
  if (A.type === 'note' || B.type === 'note') return fail('Notes cannot be cabled.');
  if (s.links.some(l => (l.a === aId && l.b === bId) || (l.a === bId && l.b === aId))) return fail(`${A.name} and ${B.name} are already connected.`);
  const assist = o.assist == null ? s.meta.assist : o.assist;
  if (isEp(A.type) && isEp(B.type)) return fail('End devices connect to a switch or an access point, not to each other.');
  if (isEp(B.type)) { const t = A; A = B; B = t; }
  if (isEp(A.type)) {
    const t = T(A.type);
    if (linksOf(s, A.id).length) return fail(`${A.name} is already connected. Delete its cable first.`);
    if (B.type === 'ap') {
      if (!t.wireless) return fail(`${t.label} need a cable: connect them to a switch.`);
      if (!s.ssids.length) return fail('Create an SSID first (VLANs & Wi-Fi tab), then join devices to it.');
      const ss = o.ssid ? s.ssids.find(x => x.id === o.ssid) : pickSsid(s, A, B);
      return addLink(s, { a: B.id, b: A.id, kind: 'wireless', ssid: ss.id });
    }
    if (isBridge(B.type)) {
      if (!t.wired) return fail(`${t.label} are Wi-Fi only: connect them to an access point.`);
      const n = A.qty || 1; const draw = poeDraw(s, A);
      const p = allocPorts(s, B, n, { poe: draw > 0, plus: draw > 12.95 });
      if (!p) return fail(`Not enough free ports on ${B.name}: ${n} needed, ${freePorts(s, B).length} free. Add a switch or choose a bigger model.`);
      const rv = vlanByRole(s, A.role);
      const r = addLink(s, { a: B.id, b: A.id, kind: 'wired', ports: { [B.id]: p }, mode: 'access', vlan: assist && rv ? rv.id : 1, voice: null });
      if (assist) autoFixedOne(s, A);
      return r;
    }
    return fail(`Connect ${t.label.toLowerCase()} to a switch, the firewall's LAN ports, or an access point.`);
  }
  const rank = { internet: 0, branch: 0, isp: 1, gateway: 2, switch: 3, ap: 4 };
  if (rank[A.type] > rank[B.type]) { const t = A; A = B; B = t; }
  const pair = A.type + '-' + B.type;
  if (pair === 'internet-isp') return addLink(s, { a: A.id, b: B.id, kind: 'up' });
  if (pair === 'internet-gateway' || pair === 'isp-gateway') {
    if (A.type === 'isp' && s.links.some(l => l.kind === 'wan' && (l.a === A.id || l.b === A.id))) return fail(`${A.name} already feeds a firewall WAN port.`);
    if (wanLinks(s).length >= 2) return fail('This lab models up to two WAN links.');
    const p = allocPorts(s, B, 1, { wan: true }); if (!p) return fail(`No free port on ${B.name} for a WAN link.`);
    return addLink(s, { a: B.id, b: A.id, kind: 'wan', ports: { [B.id]: p } });
  }
  if (pair === 'branch-gateway') {
    if (s.links.some(l => l.kind === 'vpn' && (l.a === A.id || l.b === A.id))) return fail(`${A.name} already has a VPN tunnel.`);
    return addLink(s, { a: B.id, b: A.id, kind: 'vpn' });
  }
  if (pair === 'gateway-switch' || pair === 'switch-switch') {
    const pa = allocPorts(s, A, 1, { uplink: true }), pb = allocPorts(s, B, 1, { uplink: true });
    if (!pa) return fail(`No free port on ${A.name}.`);
    if (!pb) return fail(`No free port on ${B.name}.`);
    return addLink(s, { a: A.id, b: B.id, kind: 'wired', ports: { [A.id]: pa, [B.id]: pb }, mode: 'trunk', native: assist ? mgmtId(s) : 1, tagged: 'all', voice: null });
  }
  if (pair === 'gateway-ap' || pair === 'switch-ap') {
    if (linksOf(s, B.id).some(l => l.kind === 'wired')) return fail(`${B.name} already has an uplink.`);
    const na = B.qty || 1;
    const pa = allocPorts(s, A, na, { poe: true, plus: poeDraw(s, B) > 12.95 }); if (!pa) return fail(na > 1 ? `Not enough free PoE ports on ${A.name} for ${na} access points.` : `No free port on ${A.name}.`);
    return addLink(s, Object.assign({ a: A.id, b: B.id, kind: 'wired', ports: { [A.id]: pa } }, apTrunk(s, B, assist)));
  }
  if (['internet-switch', 'isp-switch', 'isp-ap', 'internet-ap'].includes(pair)) return fail('Never cable the LAN straight to the ISP: it would bypass the firewall. Connect the ISP router to the firewall WAN port.');
  if (A.type === 'branch') return fail('A branch site connects through a VPN tunnel on the firewall. Connect the branch to the firewall.');
  if (pair === 'ap-ap') return fail('Wireless mesh is not modelled here: cable each AP to a switch.');
  if (pair === 'gateway-gateway') return fail('This lab uses a single firewall.');
  return fail('Those two devices do not connect directly.');
}
function changeVlanId(s, from, to) {
  from = +from; to = +to;
  if (from === to) return { ok: true };
  if (!(to >= 2 && to <= 4094)) return { ok: false, msg: 'VLAN ID must be between 2 and 4094.' };
  if (vlanOf(s, to)) return { ok: false, msg: `VLAN ${to} already exists.` };
  const v = vlanOf(s, from); if (!v || from === 1) return { ok: false, msg: 'The default VLAN keeps ID 1.' };
  v.id = to;
  for (const l of s.links) { if (+l.vlan === from) l.vlan = to; if (+l.native === from) l.native = to; if (+l.voice === from) l.voice = to; if (Array.isArray(l.tagged)) l.tagged = l.tagged.map(x => +x === from ? to : +x); }
  for (const x of s.ssids) if (+x.vlan === from) x.vlan = to;
  for (const r of s.firewall.rules) { if (r.src === 'vlan:' + from) r.src = 'vlan:' + to; if (r.dst === 'vlan:' + from) r.dst = 'vlan:' + to; }
  for (const a of s.routing.acls || []) { if (a.src === 'vlan:' + from) a.src = 'vlan:' + to; if (a.dst === 'vlan:' + from) a.dst = 'vlan:' + to; }
  if (Array.isArray(s.firewall.mgmtFrom)) s.firewall.mgmtFrom = s.firewall.mgmtFrom.map(x => +x === from ? to : +x);
  return { ok: true };
}
function deleteVlan(s, id) {
  id = +id; if (id === 1) return;
  s.vlans = s.vlans.filter(v => v.id !== id);
  for (const l of s.links) { if (+l.vlan === id) l.vlan = 1; if (+l.native === id) l.native = 1; if (+l.voice === id) l.voice = null; if (Array.isArray(l.tagged)) l.tagged = l.tagged.filter(x => +x !== id); }
  for (const x of s.ssids) if (+x.vlan === id) x.vlan = 1;
  s.firewall.rules = s.firewall.rules.filter(r => r.src !== 'vlan:' + id && r.dst !== 'vlan:' + id);
  s.routing.acls = (s.routing.acls || []).filter(a => a.src !== 'vlan:' + id && a.dst !== 'vlan:' + id);
  if (Array.isArray(s.firewall.mgmtFrom)) { s.firewall.mgmtFrom = s.firewall.mgmtFrom.filter(x => +x !== id); if (!s.firewall.mgmtFrom.length) s.firewall.mgmtFrom = 'all'; }
}
function applyScheme(s) {
  const site = +s.meta.site || 1;
  for (const v of s.vlans) {
    const sub = vlanSubnet(v.id, site); const b = sub.split('.').slice(0, 3).join('.');
    v.subnet = sub; v.gw = b + '.1'; v.start = b + '.100'; v.end = b + '.250';
  }
  for (const d of s.devices) if (isEp(d.type) && (d.ipMode === 'static' || d.ipMode === 'reserved')) { d.ip = ''; autoFixedOne(s, d); }
}
function baselineRules(s) {
  const id = r => { const v = vlanByRole(s, r); return v ? 'vlan:' + v.id : null; };
  const R = []; const add = (name, action, src, dst, svc, log) => { if (src && dst) R.push({ id: uid('r'), on: true, name, action, src, dst, svc, log: !!log }); };
  add('Admin access from Management', 'allow', id('mgmt'), 'any', 'any');
  add('Staff to servers (SMB)', 'allow', id('corp'), id('servers'), 'smb');
  add('Staff to servers (HTTPS)', 'allow', id('corp'), id('servers'), 'https');
  add('Staff to CCTV recorder (HTTPS)', 'allow', id('corp'), id('cctv'), 'https');
  add('Staff cast to displays', 'allow', id('corp'), id('iot'), 'airplay');
  add('Block CCTV to Internet', 'block', id('cctv'), 'internet', 'any', true);
  add('Block Payments to private networks', 'block', id('pos'), 'internal', 'any', true);
  add('Block IoT to private networks', 'block', id('iot'), 'internal', 'any', true);
  add('Block Guest to private networks', 'block', id('guest'), 'internal', 'any', true);
  return R;
}

// ---------- layout ----------
function tidy(s) {
  const tierOf = d => {
    if (d.type === 'internet' || d.type === 'branch') return 0;
    if (d.type === 'isp') return 1;
    if (d.type === 'gateway') return 2;
    if (d.type === 'switch') return linksOf(s, d.id).some(l => (dev(s, peerOf(l, d.id)) || {}).type === 'gateway') ? 3 : 4;
    if (d.type === 'ap') return 5;
    if (isEp(d.type)) return 6;
    return -1;
  };
  const tiers = {}; for (const d of s.devices) { const t = tierOf(d); if (t >= 0) (tiers[t] = tiers[t] || []).push(d); }
  const W = 198, H = 106; let y = 60; const placed = new Map();
  for (const t of Object.keys(tiers).map(Number).sort((a, b) => a - b)) {
    const row = tiers[t];
    for (const d of row) { const xs = linksOf(s, d.id).map(l => placed.get(peerOf(l, d.id))).filter(v => v != null); d._k = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 1e9; }
    row.sort((a, b) => a._k - b._k || a.name.localeCompare(b.name));
    const per = t === 6 ? 5 : 6;
    for (let i = 0; i < row.length; i += per) {
      const ch = row.slice(i, i + per); const tot = ch.length * W;
      ch.forEach((d, j) => { d.x = Math.round(640 - tot / 2 + j * W + W / 2); d.y = y; placed.set(d.id, d.x); });
      y += H;
    }
    for (const d of row) delete d._k;
  }
}

// ---------- missions, model answers, challenges ----------
function resolveSel(s, x) {
  if (x.startsWith('role:')) { const v = vlanByRole(s, x.slice(5)); return v ? 'vlan:' + v.id : 'internal'; }
  if (x.startsWith('name:')) { const d = s.devices.find(y => y.name === x.slice(5)); return d ? 'dev:' + d.id : 'internal'; }
  return x;
}
const scnBranches = scn => scn.branches || (scn.branch ? [scn.branch] : []);
function missionState(scn) {
  const s = newState();
  Object.assign(s.meta, { name: scn.title, scenario: scn.id, site: scn.site || 1, stack: scn.ref.stack });
  if (scn.id === 'custom') s.meta.custom = JSON.parse(JSON.stringify(scn));
  const inet = addDevice(s, 'internet');
  const i0 = scn.ref.isps[0];
  const isp = addDevice(s, 'isp', { name: i0.name, label: i0.label, mbps: i0.mbps });
  connect(s, isp.id, inet.id);
  for (const b of scnBranches(scn)) addDevice(s, 'branch', { name: b.name, subnet: b.subnet });
  for (const e of scn.eps) addDevice(s, e[0], { qty: e[1], conn: e[2], role: e[3], name: e[4], ipMode: e[5] || (T(e[0]).fixed ? 'reserved' : 'dhcp') });
  tidy(s);
  return s;
}
// widen a VLAN to a bigger subnet (prefix below 24), keeping the 10.<site>.<vlan>.0 start
function sizeVlan(v, prefix) {
  const c = parseCidr(v.subnet); if (!c || !prefix || prefix >= 24) return;
  const blk = 2 ** (32 - prefix); const n = parseCidr(intToIp(c.net - (c.net % blk)) + '/' + prefix);
  Object.assign(v, { subnet: n.str, gw: intToIp(n.net + 1), start: intToIp(n.net + 100), end: intToIp(n.bcast - 5) });
}
// trunks between switches carry only the VLANs needed further down
function pruneTrunks(s) {
  const infra = d => d && (d.type === 'switch' || d.type === 'gateway');
  const root = gwDev(s); if (!root) return;
  const parent = new Map([[root.id, null]]); const q = [root.id];
  while (q.length) { const cur = q.shift(); for (const l of linksOf(s, cur)) { if (l.kind !== 'wired') continue; const nx = peerOf(l, cur); if (!infra(dev(s, nx)) || parent.has(nx)) continue; parent.set(nx, { from: cur, link: l }); q.push(nx); } }
  const need = new Map(); for (const d of s.devices) if (infra(d)) need.set(d.id, new Set([mgmtId(s)]));
  for (const l of s.links) {
    if (l.kind !== 'wired') continue; const a = dev(s, l.a), b = dev(s, l.b);
    const sw = infra(a) && !infra(b) ? a : infra(b) && !infra(a) ? b : null; if (!sw) continue;
    const set = need.get(sw.id);
    if (l.mode === 'trunk') { set.add(+l.native); tagList(s, l).forEach(v => set.add(+v)); } else { set.add(+l.vlan); if (l.voice != null && l.voice !== '') set.add(+l.voice); }
  }
  for (const id of [...parent.keys()].reverse()) {
    const p = parent.get(id); if (!p) continue;
    const mine = need.get(id); const up = need.get(p.from); mine.forEach(v => up.add(v));
    p.link.tagged = [...mine].filter(v => v !== +p.link.native).sort((a, b) => a - b);
  }
}
function buildReference(scn) {
  const s = missionState(scn); const R = scn.ref; const site = s.meta.site;
  s.meta.name = scn.title + ' (model answer)'; s.meta.assist = true;
  const roles = ['mgmt'].concat([...new Set(scn.eps.map(e => e[3]))]);
  for (const r of roles) if (!vlanByRole(s, r)) s.vlans.push(mkVlan(ROLES[r].id, ROLES[r].label, r, site, s));
  s.vlans.sort((a, b) => a.id - b.id);
  for (const r of Object.keys(R.prefix || {})) { const v = vlanByRole(s, r); if (v) sizeVlan(v, R.prefix[r]); }
  const v1 = vlanOf(s, 1); Object.assign(v1, { subnet: `10.${site}.1.0/24`, gw: `10.${site}.1.1`, start: `10.${site}.1.100`, end: `10.${site}.1.250`, dhcp: false });
  const inet = s.devices.find(d => d.type === 'internet'); const isp0 = s.devices.find(d => d.type === 'isp'); isp0.ispMode = 'bridge';
  const g = addDevice(s, 'gateway', { model: R.gw, name: R.gwName });
  connect(s, g.id, isp0.id);
  for (const i of R.isps.slice(1)) { const x = addDevice(s, 'isp', { name: i.name, label: i.label, mbps: i.mbps, ispMode: 'bridge', backup: !!i.backup }); connect(s, x.id, inet.id); connect(s, g.id, x.id); }
  for (const x of R.ssids) s.ssids.push({ id: uid('s'), name: x.name, vlan: vlanByRole(s, x.role).id, sec: x.sec, iso: !!x.iso, limit: x.limit || 0, bands: 'all', hidden: false });
  const sws = R.sw.map((m, i) => addDevice(s, 'switch', { model: m, unusedOff: true, name: R.swNames && R.swNames[i] }));
  connect(s, sws[0].id, g.id);
  for (const x of sws.slice(1)) connect(s, x.id, sws[0].id);
  const groups = Array.isArray(R.aps) ? R.aps : Array.from({ length: R.aps || 0 }, () => ({ qty: 1 }));
  const aps = groups.map((gp, i) => { const a = addDevice(s, 'ap', { model: R.ap, qty: gp.qty || 1, name: gp.name }); const at = gp.at != null && sws[gp.at] ? gp.at : sws.length - 1 - (i % sws.length); connect(s, a.id, sws[at].id); return a; });
  let wi = 0;
  s.devices.filter(x => isEp(x.type)).forEach((d, i) => {
    const where = scn.eps[i] && scn.eps[i][6] != null ? scn.eps[i][6] : R.place ? R.place[i] : null;
    if (d.conn === 'wireless' && T(d.type).wireless) { const ap = where != null && aps[where] ? aps[where] : aps[wi++ % aps.length]; if (ap) connect(s, d.id, ap.id); return; }
    const order = where != null && sws[where] ? [sws[where]].concat(sws.filter(x => x !== sws[where])) : sws;
    for (const sw of order) { if (connect(s, d.id, sw.id).ok) break; }
  });
  for (const d of s.devices) if (isEp(d.type)) autoFixedOne(s, d);
  Object.assign(s.firewall, { defaultInterVlan: 'deny', mgmtFrom: [vlanByRole(s, 'mgmt').id], ips: 'prevent', dnsFilter: true });
  s.firewall.rules = (R.rules || refRules(scn)).map(([name, action, src, dst, svc, log]) => ({ id: uid('r'), on: true, name, action, src: resolveSel(s, src), dst: resolveSel(s, dst), svc, log: !!log }));
  for (const b of s.devices.filter(d => d.type === 'branch')) { connect(s, g.id, b.id); s.routing.statics.push({ id: uid('st'), dest: b.subnet, via: 'vpn:' + b.id, desc: 'Site-to-site VPN to ' + b.name }); }
  s.routing.wanMode = 'failover';
  if (R.l3 && (model(sws[0].model) || {}).l3) {
    s.routing.mode = 'l3'; s.routing.l3Switch = sws[0].id;
    for (const v of s.vlans) { const c = parseCidr(v.subnet); if (c && v.id !== 1) s.routing.statics.push({ id: uid('st'), dest: c.str, via: 'core', desc: `Return route for VLAN ${v.id}` }); }
    const sel = r => { if (r === 'any') return 'any'; const v = vlanByRole(s, r); return v ? 'vlan:' + v.id : 'any'; };
    s.routing.acls = (R.acls || []).map(([a, b, act]) => ({ src: sel(a), dst: sel(b), action: act }));
  }
  if (R.prune) pruneTrunks(s);
  for (const c of CHECKLIST) s.checklist[c[0]] = true;
  tidy(s);
  return s;
}
const BREAKS = {
  guestLeak(s) { s.firewall.defaultInterVlan = 'allow'; const gv = vlanByRole(s, 'guest'); gv.isolate = false; s.firewall.rules = s.firewall.rules.filter(r => r.src !== 'vlan:' + gv.id); },
  pciRule(s) { const pv = vlanByRole(s, 'pos'); s.firewall.defaultInterVlan = 'allow'; s.firewall.rules.unshift({ id: uid('r'), on: true, name: 'Temp: card terminal support', action: 'allow', src: 'vlan:' + pv.id, dst: 'internal', svc: 'any', log: false }); },
  apTag(s) { const lap = s.devices.find(d => d.name === 'Staff MacBooks'); const ap = attachOf(s, lap).peer; const up = linksOf(s, ap.id).find(l => l.kind === 'wired'); const cv = vlanByRole(s, 'corp').id; up.tagged = tagList(s, up).filter(x => x !== cv); s.meta.assist = false; },
  poePort(s) { const ap = s.devices.find(d => d.type === 'ap'); const up = linksOf(s, ap.id).find(l => l.kind === 'wired'); const sw = dev(s, peerOf(up, ap.id)); const sp = portSpec(s, sw); const u = usedPorts(s, sw.id); let p = sp.rj; while (p > sp.poe && u.has(p)) p--; up.ports[sw.id] = [p]; s.meta.assist = false; },
  noNat(s) { s.routing.nat = false; },
  noRoute(s) { s.routing.statics = []; },
  dhcpClash(s) { const nas = s.devices.find(d => d.name === 'NAS'); const v = vlanOf(s, attachOf(s, nas).vlan); nas.ipMode = 'static'; nas.ip = v.subnet.split('.').slice(0, 3).join('.') + '.120'; },
  phoneVlan(s) { const ph = s.devices.find(d => d.type === 'phone'); const l = linksOf(s, ph.id)[0]; l.vlan = 1; l.voice = null; vlanOf(s, 1).dhcp = true; s.meta.assist = false; }
};
function challengeState(ch) {
  const base = SCENARIOS.find(x => x.id === ch.base);
  const s = buildReference(base);
  BREAKS[ch.brk](s);
  s.meta.name = ch.title; s.meta.challenge = ch.id; s.meta.scenario = null;
  for (const c of CHECKLIST) s.checklist[c[0]] = false;
  return s;
}
function sampleState() {
  // Part-built Bright Smile Dental: realistic mid-way state for first open
  const scn = SCENARIOS[0]; const s = buildReference(scn);
  s.meta.name = 'Bright Smile Dental (sample, part-built)';
  s.firewall.defaultInterVlan = 'allow'; s.firewall.ips = 'detect'; s.firewall.mgmtFrom = 'all';
  s.firewall.rules = s.firewall.rules.filter(r => !/Block card terminals/.test(r.name));
  const gs = s.ssids.find(x => (vlanOf(s, x.vlan) || {}).role === 'guest'); if (gs) gs.iso = false;
  for (const c of CHECKLIST) s.checklist[c[0]] = ['firmware', 'mfa', 'labels'].includes(c[0]);
  return s;
}

// ---------- kit planner and BOM ----------
function planSwitches(sws, ports, poe, poeDevs) {
  let best = null;
  for (const m of sws) for (let n = 1; n <= 4; n++) {
    if (n * m.ports >= ports && n * m.poeBudget >= poe && n * m.poePorts >= poeDevs) {
      const score = n * m.ports * 10 + n * 40 + m.poeBudget / 20;
      if (!best || score < best.score) best = { model: m, n, score };
      break;
    }
  }
  return best;
}
function recommend(inp, stackId) {
  const st = STACKS[stackId] || STACKS.unifi;
  const wifi = Math.ceil(inp.staff * inp.perStaff + inp.guests);
  const aps = Math.max(inp.floors || 1, Math.ceil(inp.area / 120), Math.ceil(wifi / 30));
  const apList = CATALOGUE.filter(m => m.v === st.ap && m.cat === 'ap'); const apModel = apList.find(m => m.def) || apList[0];
  const wired = inp.desks + inp.phones + inp.cameras + inp.printers + inp.servers + inp.other;
  const ports = Math.ceil((wired + aps) * (1 + inp.growth / 100)) + 1;
  const poe = inp.phones * 5 + inp.cameras * 7 + aps * apModel.draw; const poeNeed = Math.ceil(poe * 1.25);
  const gws = CATALOGUE.filter(m => m.v === st.gw && m.cat === 'gateway').sort((a, b) => a.sec - b.sec);
  const users = inp.staff + inp.guests;
  const gw = gws.find(m => m.sec >= inp.isp && (!m.clients || m.clients >= users + wired)) || gws[gws.length - 1];
  const sws = CATALOGUE.filter(m => m.v === st.sw && m.cat === 'switch');
  return { wifi, aps, apModel, wired, ports, poe: Math.round(poe), poeNeed, gw, gwShort: gw.sec < inp.isp, sw: planSwitches(sws, ports, poeNeed, inp.phones + inp.cameras + aps) };
}
function bom(s) {
  const lines = []; const cnt = {}; const units = d => (d.type === 'ap' ? d.qty || 1 : 1);
  for (const d of s.devices) if (d.model) cnt[d.model] = (cnt[d.model] || 0) + units(d);
  for (const id of Object.keys(cnt)) { const m = model(id); if (m) lines.push({ key: id, item: m.name, code: m.code, qty: cnt[id], note: m.lic || '' }); }
  const byV = v => s.devices.filter(d => (model(d.model) || {}).v === v); const nOf = list => list.reduce((a, d) => a + units(d), 0);
  if (byV('meraki').length) lines.push({ key: 'lic-meraki', item: 'Meraki licence (per device)', code: 'LIC', qty: nOf(byV('meraki')), note: 'Required, choose 1, 3, 5 or 10 years' });
  if (byV('fortinet').some(d => d.type === 'gateway')) lines.push({ key: 'lic-forti', item: 'FortiGuard UTP bundle', code: 'FC-UTP', qty: 1, note: 'Per FortiGate, annual' });
  if (byV('sonicwall').length) lines.push({ key: 'lic-sonic', item: 'SonicWall security services suite', code: 'SEC', qty: byV('sonicwall').length, note: 'Per firewall, annual' });
  if (byV('generic').some(d => d.type === 'gateway')) lines.push({ key: 'lic-ngfw', item: 'NGFW security subscription (each unit of the HA pair)', code: 'SEC', qty: 2, note: 'Vendor-specific, annual' });
  const runs = s.devices.reduce((a, d) => { const at = isEp(d.type) && attachOf(s, d); return a + (at && !at.wireless ? d.qty || 1 : 0) + (d.type === 'ap' && linksOf(s, d.id).length ? d.qty || 1 : 0); }, 0);
  const uplinks = s.links.filter(l => l.kind === 'wired' && !isEp(dev(s, l.a).type) && !isEp(dev(s, l.b).type) && dev(s, l.a).type !== 'ap' && dev(s, l.b).type !== 'ap').length;
  if (runs) {
    lines.push({ key: 'cat6', item: 'Cat6 cable runs, terminated and tested', code: 'CAB', qty: runs, note: 'One per wired device and AP' });
    lines.push({ key: 'patch', item: 'Cat6 patch leads', code: 'PL', qty: runs + uplinks, note: 'Colour-code by VLAN if you can' });
    lines.push({ key: 'panel', item: '24-port Cat6 patch panel', code: 'PP24', qty: Math.ceil(runs / 24), note: '' });
  }
  if (s.devices.some(d => isBridge(d.type))) lines.push({ key: 'ups', item: 'Line-interactive UPS for network kit', code: 'UPS', qty: 1, note: 'Size to firewall, switches and PoE load' });
  for (const x of s.bom.extras || []) lines.push({ key: x.key, item: x.item, code: x.code || '', qty: +x.qty || 1, note: x.note || '', extra: true });
  let total = 0;
  for (const l of lines) { const pr = +s.bom.prices[l.key]; l.price = pr > 0 ? pr : null; l.total = l.price ? l.price * l.qty : null; if (l.total) total += l.total; }
  return { lines, total };
}

// ================= GENERATED OBJECTIVES, AUTOMATIC KIT, PLANNER =================
function objKey(o) { return [o.t, o.from, o.to, o.svc, o.role, o.title, o.wanDown ? 'w' : ''].join('|'); }
function mergeObj(first, second) { const seen = new Set(); const out = []; for (const o of first.concat(second)) { const k = objKey(o); if (seen.has(k)) continue; seen.add(k); out.push(o); } return out; }
function stdObj(scn) {
  const has = new Set(scn.eps.map(e => e[3])); const lab = r => (ROLES[r] || { label: r }).label;
  const rules = (scn.ref && scn.ref.rules) || []; const O = [];
  const roles = ['mgmt'].concat([...has].filter(r => r !== 'mgmt'));
  O.push({ t: 'roles', roles, text: `VLANs exist for ${roles.map(lab).join(', ')}` });
  if (has.has('guest')) O.push({ t: 'path', from: 'guest', to: 'internet', svc: 'https', expect: 'allow', text: 'Guest Wi-Fi can browse the web' }, { t: 'policy', from: 'guest', to: 'internal', expect: 'block', text: 'Guest Wi-Fi cannot reach any internal network' }, { t: 'guestIso', text: 'Client isolation is on for the guest SSID' });
  if (has.has('pos')) O.push({ t: 'path', from: 'pos', to: 'internet', svc: 'https', expect: 'allow', text: 'Payment devices reach the payment provider (HTTPS)' }, { t: 'policy', from: 'pos', to: 'internal', expect: 'block', text: 'Payment devices cannot reach other networks' });
  if (has.has('cctv')) O.push({ t: 'policy', from: 'cctv', to: 'internet', expect: 'block', text: 'CCTV has no Internet access' });
  if (has.has('iot') && has.has('corp')) O.push({ t: 'policy', from: 'iot', to: 'corp', expect: 'block', text: 'Smart devices cannot reach staff devices' });
  if (has.has('students') && has.has('corp')) O.push({ t: 'policy', from: 'students', to: 'corp', expect: 'block', text: 'Students cannot reach staff devices' });
  if (has.has('ops') && has.has('corp')) O.push({ t: 'policy', from: 'ops', to: 'corp', expect: 'block', text: 'Operations devices cannot reach staff devices' });
  if (has.has('ot')) { O.push({ t: 'policy', from: 'ot', to: 'internet', expect: 'block', text: 'Machines (OT) have no Internet access' }); if (has.has('corp')) O.push({ t: 'policy', from: 'ot', to: 'corp', expect: 'block', text: 'Machines cannot reach the office network' }); }
  if (has.has('dmz')) { O.push({ t: 'path', from: 'internet', to: 'dmz', svc: 'https', expect: 'allow', text: 'The public service is reachable from the Internet on HTTPS' }); if (has.has('corp')) O.push({ t: 'policy', from: 'dmz', to: 'corp', expect: 'block', text: 'DMZ servers cannot reach staff devices' }); }
  if (has.has('servers') && has.has('corp')) {
    const r = svc => rules.some(x => x[1] === 'allow' && x[2] === 'role:corp' && x[3] === 'role:servers' && x[4] === svc);
    const svc = r('smb') ? 'smb' : r('https') ? 'https' : null;
    if (svc) O.push({ t: 'path', from: 'corp', to: 'servers', svc, expect: 'allow', text: `Staff reach the servers (${svc === 'smb' ? 'SMB' : 'HTTPS'})` });
  }
  const br = scnBranches(scn);
  if (br.length) { O.push({ t: 'route', text: br.length > 1 ? 'A route to every branch through its VPN tunnel' : 'A route to the other site through the VPN tunnel' }); if (has.has('corp') && rules.some(x => x[2] === 'role:corp' && x[3] === 'vpn')) O.push({ t: 'path', from: 'corp', to: 'vpn', svc: 'https', expect: 'allow', text: 'Staff reach the other sites over the VPN' }); }
  if (scn.ref && scn.ref.isps && scn.ref.isps.length > 1) { const who = has.has('pos') ? 'pos' : 'corp'; O.push({ t: 'dualWan', text: 'Two Internet lines with automatic failover' }, { t: 'path', from: who, to: 'internet', svc: 'https', expect: 'allow', wanDown: true, text: who === 'pos' ? 'Card payments keep working when the main line fails' : 'Staff stay online when the main line fails' }); }
  if (scn.eps.some(e => e[3] === 'corp' && e[2] === 'wireless')) O.push({ t: 'ssidSec', role: 'corp', min: 'wpa3', text: 'Staff Wi-Fi uses WPA3 or Enterprise sign-in' });
  O.push({ t: 'mgmt', text: 'Gateway admin is limited to the Management VLAN' }, { t: 'defaultDeny', text: 'Default policy between VLANs is block' });
  if (scn.level && scn.level !== 'Starter') O.push({ t: 'ips', text: 'IPS is in prevent mode' });
  O.push({ t: 'poe', text: 'Every PoE device and access point has power' }, { t: 'online', text: 'Every device is online with a valid IP' });
  return O;
}
function refRules(scn) {
  const has = new Set(scn.eps.map(e => e[3])); const types = new Set(scn.eps.map(e => e[0])); const br = scnBranches(scn).length > 0;
  const R = [['Admin access from Management', 'allow', 'role:mgmt', 'any', 'any']];
  if (has.has('corp') && has.has('servers')) R.push(['Staff to servers (SMB)', 'allow', 'role:corp', 'role:servers', 'smb'], ['Staff to servers (HTTPS)', 'allow', 'role:corp', 'role:servers', 'https']);
  if (has.has('corp') && has.has('cctv')) R.push(['Staff to CCTV recorder (HTTPS)', 'allow', 'role:corp', 'role:cctv', 'https']);
  if (has.has('corp') && has.has('iot') && types.has('display')) R.push(['Staff cast to screens', 'allow', 'role:corp', 'role:iot', 'airplay']);
  if (has.has('ops') && has.has('servers')) R.push(['Operations devices to servers (HTTPS)', 'allow', 'role:ops', 'role:servers', 'https']);
  if (br && has.has('corp')) R.push(['Staff to the other site', 'allow', 'role:corp', 'vpn', 'any']);
  if (br && has.has('servers')) R.push(['Other site to servers (SMB)', 'allow', 'vpn', 'role:servers', 'smb']);
  if (has.has('cctv')) R.push(['Block CCTV to Internet', 'block', 'role:cctv', 'internet', 'any', true]);
  if (has.has('ot')) R.push(['Block machines to the Internet', 'block', 'role:ot', 'internet', 'any', true], ['Block machines to private networks', 'block', 'role:ot', 'internal', 'any', true]);
  if (has.has('pos')) R.push(['Block Payments to private networks', 'block', 'role:pos', 'internal', 'any', true]);
  if (has.has('iot')) R.push(['Block IoT to private networks', 'block', 'role:iot', 'internal', 'any', true]);
  if (has.has('ops')) R.push(['Block operations devices to private networks', 'block', 'role:ops', 'internal', 'any', true]);
  if (has.has('students')) R.push(['Block students to private networks', 'block', 'role:students', 'internal', 'any', true]);
  if (has.has('dmz')) R.push(['Block DMZ to private networks', 'block', 'role:dmz', 'internal', 'any', true]);
  if (has.has('guest')) R.push(['Block Guest to private networks', 'block', 'role:guest', 'internal', 'any', true]);
  return R;
}
// size the kit for a brief the same way the kit planner does, then write a full reference design
function autoRef(scn) {
  const st = STACKS[scn.stack] || STACKS.unifi; const pick = (cat, v) => CATALOGUE.filter(m => m.cat === cat && m.v === v);
  const eps = scn.eps; const sum = f => eps.reduce((a, e) => a + (f(e) ? e[1] : 0), 0);
  const wireless = sum(e => e[2] === 'wireless');
  const apList = pick('ap', st.ap); const apModel = apList.find(m => m.def) || apList[0];
  const apN = Math.max(scn.floors || 1, Math.ceil((scn.area || 100) / 120), Math.ceil(wireless / 30));
  const wiredPorts = sum(e => e[2] !== 'wireless');
  const poe = eps.reduce((a, e) => a + (e[2] !== 'wireless' ? (T(e[0]).poe || 0) * e[1] : 0), 0) + apN * apModel.draw;
  const poeDevs = sum(e => e[2] !== 'wireless' && T(e[0]).poe) + apN;
  const ports = Math.ceil((wiredPorts + apN) * 1.2) + 1; const need = Math.ceil(poe * 1.25);
  const sws = pick('switch', st.sw).filter(m => m.poePorts > 0).sort((a, b) => (a.ports + (a.sfp || 0)) - (b.ports + (b.sfp || 0)) || a.poeBudget - b.poeBudget);
  let swModel = sws.find(m => m.ports >= ports && m.poeBudget >= need && m.poePorts >= poeDevs); let nSw = 1;
  if (!swModel) { swModel = sws.slice().sort((a, b) => (b.ports + b.poeBudget / 10) - (a.ports + a.poeBudget / 10))[0]; nSw = Math.max(2, Math.ceil(ports / swModel.ports), Math.ceil(need / swModel.poeBudget), Math.ceil(poeDevs / swModel.poePorts)); }
  // pack wired groups and access points onto the switches by ports and 80% of the PoE budget
  const cap = Array.from({ length: nSw }, () => ({ p: 0, pp: 0, w: 0 }));
  if (!swModel.sfp) { cap[0].p += nSw; for (let i = 1; i < nSw; i++) cap[i].p += 1; }
  const fitsOn = (c, q, draw) => c.p + q <= swModel.ports && (!draw || (c.pp + q <= swModel.poePorts && c.w + q * draw <= swModel.poeBudget * 0.8));
  const take = (k, q, draw) => { const c = cap[k]; c.p += q; if (draw) { c.pp += q; c.w += q * draw; } };
  const place = eps.map(() => null);
  eps.map((e, i) => ({ i, e, draw: T(e[0]).poe || 0 })).filter(x => x.e[2] !== 'wireless').sort((a, b) => b.draw * b.e[1] - a.draw * a.e[1] || b.e[1] - a.e[1]).forEach(x => {
    let best = -1; for (let k = 0; k < nSw; k++) if (fitsOn(cap[k], x.e[1], x.draw) && (best < 0 || cap[k].p < cap[best].p)) best = k;
    if (best < 0) best = cap.reduce((m, c, k) => (c.p < cap[m].p ? k : m), 0);
    place[x.i] = best; take(best, x.e[1], x.draw);
  });
  const per = cap.map(() => 0);
  for (let a = 0; a < apN; a++) { let best = -1; for (let k = 0; k < nSw; k++) if (fitsOn(cap[k], 1, apModel.draw) && (best < 0 || cap[k].w < cap[best].w)) best = k; if (best < 0) best = cap.reduce((m, c, k) => (c.w < cap[m].w ? k : m), 0); per[best]++; take(best, 1, apModel.draw); }
  const swList = Array(nSw).fill(swModel.id);
  let aps = apN;
  if (nSw > 1 || apN > 3) {
    aps = per.map((q, k) => (q ? { qty: q, at: k, name: nSw > 1 ? `Access points on SW-${k + 1}` : 'Access points' } : null)).filter(Boolean);
    let gi = 0; eps.forEach((e, i) => { if (e[2] === 'wireless') place[i] = gi++ % aps.length; });
  }
  // large vendor-neutral designs: every access switch uplinks to a Layer 3 core switch pair
  let swNames = null;
  if (scn.stack === 'enterprise' && nSw > 1) {
    swList.unshift('core-l3');
    eps.forEach((e, i) => { if (e[2] !== 'wireless' && place[i] != null) place[i] += 1; });
    for (const a of aps) { a.at += 1; a.name = `Access points on access switch ${a.at}`; }
    swNames = ['Core switch pair'].concat(Array.from({ length: nSw }, (_, k) => `Access switch ${k + 1}`));
  }
  const gws = pick('gateway', st.gw).sort((a, b) => a.sec - b.sec);
  const users = (scn.staff || 0) + sum(e => e[3] === 'guest') + wiredPorts;
  const gw = gws.find(m => m.sec >= (scn.mbps || 100) && (!m.clients || m.clients >= users)) || gws[gws.length - 1];
  const word = String(scn.title || 'Office').split(/[\s&]+/)[0].replace(/[^A-Za-z0-9]/g, '') || 'Office';
  const roleW = r => eps.some(e => e[3] === r && e[2] === 'wireless');
  const ssids = [];
  if (roleW('corp')) ssids.push({ name: word + '-Staff', role: 'corp', sec: 'wpa3' });
  if (roleW('students')) ssids.push({ name: word + '-Students', role: 'students', sec: 'wpa3' });
  if (roleW('ops')) ssids.push({ name: word + '-Ops', role: 'ops', sec: 'wpa3' });
  if (roleW('pos')) ssids.push({ name: word + '-Pay', role: 'pos', sec: 'wpa3' });
  if (roleW('iot')) ssids.push({ name: word + '-Devices', role: 'iot', sec: 'wpa2' });
  if (roleW('guest')) ssids.push({ name: word + '-Guest', role: 'guest', sec: 'wpa2-3', iso: true, limit: 10 });
  const prefix = {};
  for (const r of new Set(eps.map(e => e[3]))) {
    const n = sum(e => e[3] === r); if (n <= 140) continue;
    let p = n > 900 ? 21 : n > 400 ? 22 : 23; const id = (ROLES[r] || {}).id || 0;
    while (p < 24 && id % 2 ** (24 - p) !== 0) p++;
    if (p < 24) prefix[r] = p;
  }
  const isps = [{ name: 'Broadband router', label: scn.isp || `${scn.mbps} Mbps line`, mbps: scn.mbps || 100 }];
  if (scn.backup) isps.push({ name: '4G backup', label: '4G backup', mbps: 50, backup: true });
  const out = { stack: scn.stack || 'unifi', gw: gw.id, sw: swList, ap: apModel.id, aps, place, prefix, isps, ssids, rules: refRules(scn) };
  if (swNames) Object.assign(out, { swNames, gwName: gw.ha ? 'Firewall HA pair' : undefined });
  return out;
}
// the startup planner: answers in, a full brief out
function planScenario(p) {
  const n = k => Math.max(0, Math.min(1000, Math.round(+p[k] || 0)));
  const staff = Math.max(1, n('staff')); const type = PLAN_TYPES[p.type] || PLAN_TYPES.office; const out = [];
  const eps = { push(...rows) { for (const r of rows) { const max = r[2] === 'wireless' ? 250 : 40; const parts = Math.ceil(r[1] / max); for (let k = 0; k < parts; k++) { const q = Math.min(max, r[1] - k * max); const row = r.slice(); row[1] = q; if (parts > 1) row[4] = `${r[4]} (part ${k + 1} of ${parts})`; out.push(row); } } }, get length() { return out.length; } };
  const wifi = Math.round(staff * Math.max(0, +p.wifiEach || 0));
  if (wifi) eps.push(['laptop', wifi, 'wireless', 'corp', 'Staff laptops and tablets']);
  if (n('desks')) eps.push(['desktop', n('desks'), 'wired', 'corp', 'Desktop PCs']);
  if (n('phones')) eps.push(['phone', n('phones'), 'wired', 'voice', 'Desk phones']);
  if (n('printers')) eps.push(['printer', n('printers'), 'wired', 'corp', 'Printers', 'reserved']);
  if (n('servers')) eps.push(['server', n('servers'), 'wired', 'servers', 'Servers and NAS', 'static']);
  if (n('tills')) eps.push(['pos', n('tills'), 'wired', 'pos', 'Tills']);
  if (n('cards')) eps.push(['pos', n('cards'), 'wireless', 'pos', 'Card readers']);
  if (n('cameras')) eps.push(['camera', n('cameras'), 'wired', 'cctv', 'CCTV cameras'], ['nvr', 1, 'wired', 'cctv', 'CCTV recorder', 'static']);
  if (n('screens')) eps.push(['display', n('screens'), 'wireless', 'iot', 'Screens and TVs']);
  if (n('smart')) eps.push(['iot', n('smart'), 'wireless', 'iot', 'Smart devices']);
  if (n('pupils')) eps.push(['mobile', n('pupils'), 'wireless', 'students', 'Student devices']);
  if (n('guests')) eps.push(['guest', n('guests'), 'wireless', 'guest', 'Visitors and personal phones']);
  if (!eps.length) eps.push(['laptop', staff, 'wireless', 'corp', 'Staff laptops']);
  const name = String(p.name || '').trim() || 'My business'; const mbps = Math.max(10, n('mbps') || 300);
  const has = r => out.some(e => e[3] === r);
  const reqs = ['Staff devices on their own VLAN, with the firewall admin page limited to a Management VLAN'];
  if (has('guest')) reqs.push('Visitors and personal phones on an isolated guest Wi-Fi with Internet only');
  if (has('pos')) reqs.push('Tills and card readers on a Payments VLAN with Internet only (PCI DSS)');
  if (has('cctv')) reqs.push('Cameras with no Internet access, viewed from the staff network');
  if (has('iot')) reqs.push('Screens and smart devices on an IoT VLAN with Internet only');
  if (has('students')) reqs.push('Student devices kept away from staff devices and servers');
  if (has('servers')) reqs.push('Only staff reach the servers, and nothing is published to the Internet');
  if (p.backup) reqs.push('A backup Internet line that takes over automatically');
  if (p.branch) reqs.push('A site-to-site VPN to a second site on 10.2.0.0/16');
  if (p.remote) reqs.push('Remote staff connect through the firewall VPN with MFA');
  const scn = { id: 'custom', kind: 'design', title: name, level: 'Starter', size: staff < 10 ? 'Micro' : staff < 50 ? 'Small' : staff < 250 ? 'Medium' : 'Large', sector: type.label, staff, area: Math.max(20, n('area') || 100), floors: Math.max(1, n('floors') || 1), mbps, isp: `${mbps} Mbps line${p.backup ? ' + 4G backup' : ''}`, site: 1, stack: STACKS[p.stack] ? p.stack : 'unifi', backup: !!p.backup, eps: out, reqs,
    story: `${name} is a ${type.label.toLowerCase()} with ${staff} staff${n('floors') > 1 ? ` over ${n('floors')} floors` : ''}. This plan was generated from the answers in the startup planner.` };
  if (p.branch) scn.branches = [{ name: 'Second site', subnet: '10.2.0.0/16' }];
  scn.ref = autoRef(scn);
  return scn;
}

// ================= REPAIR MISSIONS: FAULT LIBRARY =================
const roleV = (s, r) => vlanByRole(s, r);
const dropRules = (s, pred) => { s.firewall.rules = s.firewall.rules.filter(r => !pred(r)); };
const fromRole = (s, r) => { const v = roleV(s, r); return v ? 'vlan:' + v.id : '#none'; };
const opens = (s, r) => { s.firewall.defaultInterVlan = 'allow'; dropRules(s, x => x.src === fromRole(s, r) && x.action === 'block'); };
const FAULTS = {
  flat: { title: 'Everything was on one flat network (VLAN 1)', hint: 'Look at the VLAN of each device group: everything sits on VLAN 1. Map each SSID back to its VLAN, set each wired group\'s port VLAN, then press Auto next to any fixed IP.',
    checks: [{ t: 'noFinding', title: 'Network is not segmented', text: 'Devices are split across VLANs again' }, { t: 'noFinding', title: 'Devices on the default VLAN 1', text: 'Nothing is left on VLAN 1' }],
    apply(s) {
      s.meta.assist = false; Object.assign(vlanOf(s, 1), { dhcp: true });
      for (const l of s.links) { if (l.kind !== 'wired') continue; const a = dev(s, l.a), b = dev(s, l.b); if (isEp(a.type) || isEp(b.type)) { l.mode = 'access'; l.vlan = 1; l.voice = null; } else { l.native = 1; l.tagged = 'all'; } }
      for (const x of s.ssids) x.vlan = 1;
      for (const d of s.devices) if (isEp(d.type) && (d.ipMode === 'static' || d.ipMode === 'reserved')) { d.ip = ''; autoFixedOne(s, d); }
    } },
  ispRouter: { title: 'The ISP router was in router mode (double NAT)', hint: 'Select the ISP router on the canvas and set it to modem or bridge mode.',
    checks: [{ t: 'noFinding', title: 'Double NAT', text: 'No double NAT' }],
    apply(s) { const l = wanOrder(s)[0]; const p = l && wanPeer(s, l); if (p) p.ispMode = 'router'; } },
  openWifi: { title: 'The staff Wi-Fi had no password at all', hint: 'On VLANs & Wi-Fi, look at the security of the staff SSID.',
    checks: [{ t: 'ssidSec', role: 'corp', min: 'wpa3', text: 'Staff Wi-Fi uses WPA3 or Enterprise sign-in' }],
    apply(s) { const v = roleV(s, 'corp'); for (const x of s.ssids) if (v && +x.vlan === v.id) x.sec = 'open'; } },
  weakWifi: { title: 'The staff Wi-Fi used a shared WPA2 password', hint: 'On VLANs & Wi-Fi, change the staff SSID to WPA3 or Enterprise.',
    checks: [{ t: 'ssidSec', role: 'corp', min: 'wpa3', text: 'Staff Wi-Fi uses WPA3 or Enterprise sign-in' }],
    apply(s) { const v = roleV(s, 'corp'); for (const x of s.ssids) if (v && +x.vlan === v.id) x.sec = 'wpa2'; } },
  mgmtOpen: { title: 'The firewall admin page was open to every VLAN', hint: 'On the Firewall tab, limit gateway admin to the Management VLAN.',
    checks: [{ t: 'mgmt', text: 'Gateway admin is limited to the Management VLAN' }],
    apply(s) { s.firewall.mgmtFrom = 'all'; } },
  ipsOff: { title: 'Intrusion prevention and DNS filtering were switched off', hint: 'On the Firewall tab, set IPS to Prevent and turn DNS filtering back on.',
    checks: [{ t: 'ips', text: 'IPS is in prevent mode' }, { t: 'dnsFilter', text: 'DNS filtering is on' }],
    apply(s) { s.firewall.ips = 'off'; s.firewall.dnsFilter = false; } },
  guestOpen: { title: 'Guests could reach internal networks', hint: 'Trace from a guest device to a staff device. Check the default between VLANs, the guest isolation settings and the guest block rule.',
    checks: [{ t: 'policy', from: 'guest', to: 'internal', expect: 'block', text: 'Guest Wi-Fi cannot reach any internal network' }, { t: 'guestIso', text: 'Client isolation is on for the guest SSID' }],
    apply(s) { const v = roleV(s, 'guest'); if (!v) return; opens(s, 'guest'); v.isolate = false; for (const x of s.ssids) if (+x.vlan === v.id) x.iso = false; } },
  posLeak: { title: 'A "temporary" rule let card terminals reach the whole network', hint: 'Look for an allow rule at the top of the Firewall tab that matches the Payments VLAN.',
    checks: [{ t: 'policy', from: 'pos', to: 'internal', expect: 'block', text: 'Payment devices cannot reach other networks' }],
    apply(s) { const v = roleV(s, 'pos'); if (!v) return; s.firewall.defaultInterVlan = 'allow'; s.firewall.rules.unshift({ id: uid('r'), on: true, name: 'Temp: card terminal support', action: 'allow', src: 'vlan:' + v.id, dst: 'internal', svc: 'any', log: false }); } },
  cctvInternet: { title: 'The cameras could reach the Internet', hint: 'Trace from a camera to the Internet. The block rule for CCTV is missing.',
    checks: [{ t: 'policy', from: 'cctv', to: 'internet', expect: 'block', text: 'CCTV has no Internet access' }],
    apply(s) { const f = fromRole(s, 'cctv'); dropRules(s, r => r.src === f && r.dst === 'internet'); } },
  rdpOpen: { title: 'Remote Desktop was published to the Internet', hint: 'Look for a rule from the Internet on the Firewall tab, and trace from the Internet with Remote Desktop.',
    checks: [{ t: 'noInbound', text: 'Nothing risky is published to the Internet' }],
    apply(s) { const v = roleV(s, 'servers') || roleV(s, 'corp'); if (v) s.firewall.rules.unshift({ id: uid('r'), on: true, name: 'Remote Desktop for home working', action: 'allow', src: 'internet', dst: 'vlan:' + v.id, svc: 'rdp', log: false }); } },
  anyAny: { title: 'An allow-everything rule sat at the top of the policy', hint: 'Read the rules from the top. One of them allows any source to any destination on any service.',
    checks: [{ t: 'noFinding', title: 'Allow-everything rule', text: 'No allow-everything rules' }],
    apply(s) { s.firewall.rules.unshift({ id: uid('r'), on: true, name: 'Allow all (temporary, do not remove)', action: 'allow', src: 'any', dst: 'any', svc: 'any', log: false }); } },
  unusedLive: { title: 'Unused switch ports were live', hint: 'Select each switch and tick "Disable unused ports".',
    checks: [{ t: 'noFinding', title: 'Unused switch ports are live', text: 'Unused switch ports are disabled' }],
    apply(s) { for (const d of s.devices) if (d.type === 'switch') d.unusedOff = false; } },
  phoneVlan: { title: 'The desk phones were on the default VLAN', hint: 'Select the desk phones and check the VLAN on their switch port.',
    checks: [{ t: 'members', type: 'phone', role: 'voice', text: 'All desk phones are on the Voice VLAN' }],
    apply(s) { for (const ph of s.devices.filter(d => d.type === 'phone')) { const l = linksOf(s, ph.id)[0]; if (l) { l.vlan = 1; l.voice = null; } } vlanOf(s, 1).dhcp = true; s.meta.assist = false; } },
  noRoute: { title: 'The routes to the branches had been deleted', hint: 'On the Routing tab, add a static route for each branch subnet through its VPN tunnel.',
    checks: [{ t: 'route', text: 'A route to every branch through its VPN tunnel' }],
    apply(s) { s.routing.statics = s.routing.statics.filter(r => !String(r.via).startsWith('vpn:')); } },
  iotLeak: { title: 'Smart devices could reach staff and payments', hint: 'Check the default between VLANs, and look for the missing block rule for IoT.',
    checks: [{ t: 'policy', from: 'iot', to: 'corp', expect: 'block', text: 'Smart devices cannot reach staff devices' }, { t: 'noFinding', title: 'IoT or CCTV can reach business networks', text: 'IoT and CCTV cannot reach business networks' }],
    apply(s) { opens(s, 'iot'); } },
  studentsLeak: { title: 'Pupil devices could reach staff networks', hint: 'Trace from a pupil device to the file server, then check the default between VLANs and the pupil block rule.',
    checks: [{ t: 'policy', from: 'students', to: 'internal', expect: 'block', text: 'Pupil devices cannot reach any internal network' }],
    apply(s) { opens(s, 'students'); } },
  opsLeak: { title: 'Scanners could reach the office network', hint: 'Trace from a handheld scanner to an office PC. The scanners\' block rules are missing.',
    checks: [{ t: 'policy', from: 'ops', to: 'corp', expect: 'block', text: 'Scanners cannot reach staff devices' }, { t: 'policy', from: 'ops', to: 'internet', expect: 'block', text: 'Scanners cannot reach the Internet' }],
    apply(s) { const f = fromRole(s, 'ops'); s.firewall.defaultInterVlan = 'allow'; dropRules(s, r => r.src === f && r.action === 'block'); } },
  otLeak: { title: 'The machine network was exposed to the office and the Internet', hint: 'Look for a rule from the Internet to the OT VLAN, and for the missing OT block rules.',
    checks: [{ t: 'noFinding', title: 'OT network is not isolated', text: 'The OT network is isolated again' }, { t: 'policy', from: 'ot', to: 'internet', expect: 'block', text: 'Machines (OT) have no Internet access' }],
    apply(s) { const v = roleV(s, 'ot'); if (!v) return; opens(s, 'ot'); s.firewall.rules.unshift({ id: uid('r'), on: true, name: 'Machine builder remote support', action: 'allow', src: 'internet', dst: 'vlan:' + v.id, svc: 'any', log: false }); } },
  apPoeOff: { title: 'PoE was switched off on an access point\'s port', hint: 'Find the access point that is offline, open its switch port in the port manager and check PoE.',
    checks: [{ t: 'poe', text: 'Every PoE device and access point has power' }],
    apply(s) { const ap = s.devices.find(d => d.type === 'ap' && linksOf(s, d.id).some(l => l.kind === 'wireless')) || s.devices.find(d => d.type === 'ap'); const up = ap && linksOf(s, ap.id).find(l => l.kind === 'wired'); if (up) up.poe = false; s.meta.assist = false; } },
  apTag: { title: 'The staff VLAN was missing from an access point\'s uplink', hint: 'Trace from a staff laptop to the Internet and read where it stops. Then tag the staff VLAN on that AP\'s uplink.',
    checks: [{ t: 'online', text: 'Every device is online with a valid IP' }],
    apply(s) {
      const cv = roleV(s, 'corp'); if (!cv) return; s.meta.assist = false;
      const ss = s.ssids.filter(x => +x.vlan === cv.id).map(x => x.id);
      const wl = s.links.find(l => l.kind === 'wireless' && ss.includes(l.ssid)); if (!wl) return;
      const ap = dev(s, dev(s, wl.a).type === 'ap' ? wl.a : wl.b); const up = linksOf(s, ap.id).find(l => l.kind === 'wired'); if (!up) return;
      up.tagged = tagList(s, up).filter(x => x !== cv.id);
    } },
  dhcpClash: { title: 'A server had a static address inside the DHCP pool', hint: 'Select each server and recorder and compare its address with the DHCP range of its VLAN.',
    checks: [{ t: 'fixedIps', text: 'Fixed addresses sit outside the DHCP pool' }],
    apply(s) { const d = s.devices.find(x => (x.type === 'server' || x.type === 'nvr') && attachOf(s, x)); if (!d) return; const v = vlanOf(s, attachOf(s, d).vlan); const a = ipToInt(v.start); d.ipMode = 'static'; d.ip = intToIp(a + 20); } },
  gwInPool: { title: 'The staff DHCP range included the gateway address', hint: 'On VLANs & Wi-Fi, check the staff VLAN\'s DHCP range against its gateway.',
    checks: [{ t: 'noFinding', title: 'Invalid VLAN addressing', text: 'Every VLAN has valid addressing' }],
    apply(s) { const v = roleV(s, 'corp'); if (v) v.start = v.gw; } },
  wanSingle: { title: 'The backup line was set to "single" mode, so it never took over', hint: 'On the Routing tab, set the WAN mode to failover, then test with the primary line down on Simulate.',
    checks: [{ t: 'dualWan', text: 'Two Internet lines with automatic failover' }],
    apply(s) { s.routing.wanMode = 'single'; } },
  hiddenSsid: { title: 'The staff SSID had been hidden "for security"', hint: 'On VLANs & Wi-Fi, untick Hidden on the staff SSID.',
    checks: [{ t: 'noFinding', title: 'Hidden SSIDs', text: 'No hidden SSIDs' }],
    apply(s) { const v = roleV(s, 'corp'); for (const x of s.ssids) if (v && +x.vlan === v.id) x.hidden = true; } },
  ssidSprawl: { title: 'Extra test SSIDs had been added, one of them open', hint: 'On VLANs & Wi-Fi, delete the SSIDs that are not in the design.',
    checks: [{ t: 'ssidMax', n: 4, text: 'No more than four SSIDs' }, { t: 'noFinding', title: 'Weak security on business Wi-Fi', text: 'No weak business Wi-Fi' }],
    apply(s) { const v = roleV(s, 'corp'); if (!v) return; for (const [name, sec] of [['Printer-Setup', 'open'], ['Test', 'wpa2'], ['Boardroom', 'wpa2']]) s.ssids.push({ id: uid('s'), name, vlan: v.id, sec, iso: false, limit: 0, bands: 'all', hidden: false }); } },
  vlanOverlap: { title: 'The guest VLAN had been given the staff subnet', hint: 'On VLANs & Wi-Fi, look for two VLANs with the same subnet, or press "Apply the 10.<site>.<vlan>.0/24 scheme".',
    checks: [{ t: 'noFinding', title: 'Overlapping subnets', text: 'No overlapping subnets' }],
    apply(s) { const c = roleV(s, 'corp'), g = roleV(s, 'guest') || roleV(s, 'iot'); if (c && g) Object.assign(g, { subnet: c.subnet, gw: c.gw, start: c.start, end: c.end }); } },
  nativeVlan1: { title: 'Switches and APs were managed on VLAN 1', hint: 'Open the port manager and set the native VLAN on the infrastructure trunks back to the Management VLAN.',
    checks: [{ t: 'noFinding', title: 'Infrastructure is not managed on a Management VLAN', text: 'Switches and APs are managed on the Management VLAN' }],
    apply(s) { const m = mgmtId(s); vlanOf(s, 1).dhcp = true; for (const l of s.links) { if (l.kind !== 'wired' || l.mode !== 'trunk') continue; const a = dev(s, l.a), b = dev(s, l.b); if (isEp(a.type) || isEp(b.type)) continue; const t = tagList(s, l); l.native = 1; l.tagged = [...new Set(t.concat([m]))].filter(x => x !== 1); } s.meta.assist = false; } },
  noDefaultDeny: { title: 'The default between VLANs had been set back to allow', hint: 'On the Firewall tab, set the default between VLANs to Block.',
    checks: [{ t: 'defaultDeny', text: 'Default policy between VLANs is block' }],
    apply(s) { s.firewall.defaultInterVlan = 'allow'; } }
};

// ================= MISSION REGISTRY =================
for (const x of SCENARIOS) Object.assign(x, { kind: 'design', caseStudy: true }, CASE_META[x.id] || {});
// a case study can leave out its kit (gw, sw, ap, aps): the kit planner rules size it, and anything given in ref wins
for (const x of CASES) {
  Object.assign(x, { kind: 'design', caseStudy: true });
  if (!x.ref.gw) x.ref = Object.assign(autoRef(Object.assign({}, x, { stack: x.ref.stack })), x.ref);
  x.obj = mergeObj(x.obj || [], stdObj(x));
}
for (const x of STARTERS) { Object.assign(x, { kind: 'design', caseStudy: true, level: 'Starter', size: x.size || (x.staff < 10 ? 'Micro' : 'Small'), site: 1 }); x.ref = autoRef(x); x.obj = stdObj(x); }
const DESIGNS = SCENARIOS.concat(CASES, STARTERS);
const designById = id => DESIGNS.find(x => x.id === id) || null;
for (const r of REPAIRS) {
  const b = designById(r.base);
  Object.assign(r, { kind: 'repair', sector: b.sector, staff: b.staff, area: b.area, floors: b.floors, isp: b.isp, size: b.size, site: b.site || 1, ref: b.ref, reqs: b.reqs, story: r.ticket, eps: b.eps });
  r.hints = r.faults.map(f => FAULTS[f].hint);
  r.obj = mergeObj(r.faults.reduce((a, f) => a.concat(FAULTS[f].checks), []).concat([{ t: 'noCrit', text: 'No critical findings on the Review tab' }]), b.obj);
}
const MISSIONS = DESIGNS.concat(REPAIRS);
const CASE_STUDIES = SCENARIOS.concat(CASES, STARTERS);
function missionById(id) { return MISSIONS.find(x => x.id === id) || null; }
function repairState(m) {
  const base = designById(m.base); const s = buildReference(base);
  for (const f of m.faults) FAULTS[f].apply(s);
  s.meta.name = m.title; s.meta.scenario = m.id; s.meta.challenge = null;
  return s;
}
function startState(m) { return m.kind === 'repair' ? repairState(m) : missionState(m); }
function answerState(m) { return buildReference(m.kind === 'repair' ? designById(m.base) : m); }

// ================= LIVE CHECKS FOR THE BEGINNER GUIDE =================
function guideChecks(s, fl) {
  fl = fl || {};
  const au = audit(s); const ctx = mkCtx(s); const F = t => au.findings.find(f => f.title.indexOf(t) === 0) || null;
  const eps = s.devices.filter(d => isEp(d.type)); const g = gwDev(s); const C = {};
  const add = (id, text, pass, detail) => { C[id] = { id, text, pass: !!pass, detail: detail || '' }; };
  const why = (f, ok) => (f ? f.title : ok);
  add('brief', 'A client brief or plan is loaded', !!(s.meta.scenario || s.meta.challenge), s.meta.scenario ? 'Brief loaded' : 'Open a mission, a case study or the planner');
  add('groups', 'Device groups are on the canvas', eps.length >= 2, `${eps.length} device group(s)`);
  add('roles-set', 'Every device group has an intended network', eps.length > 0 && eps.every(d => ROLES[d.role]), eps.length ? 'Set in the inspector' : 'No devices yet');
  add('wan', 'The firewall has an Internet (WAN) link', !!(g && wanLinks(s).length), !g ? 'No firewall yet' : `${wanLinks(s).length} WAN link(s)`);
  const dn = F('Double NAT'); add('nodoublenat', 'The ISP router is in modem or bridge mode', s.devices.some(d => d.type === 'isp') && !dn, why(dn, 'No double NAT'));
  const ni = F('No working Internet path'); add('inet', 'There is a working Internet path', !!g && !ni, ni ? ni.detail : 'Internet reachable');
  add('gw', 'A firewall or gateway is in the design', !!g, g ? (model(g.model) || {}).code || g.name : 'Add one from the palette or the Kit tab');
  const sl = F('Firewall slower than the Internet line'); add('gwfast', 'The firewall is fast enough with security on', !!g && !sl, sl ? sl.detail : 'Sized for the line');
  add('ips', 'Intrusion prevention is set to Prevent', s.firewall.ips === 'prevent', `IPS: ${s.firewall.ips}`);
  const mg = evalObj(s, { t: 'mgmt' }, ctx); add('mgmt', 'Firewall admin is limited to the Management VLAN', mg.pass, mg.detail);
  const need = [...new Set(eps.map(d => d.role))].filter(r => ROLES[r] && r !== 'default' && r !== 'other'); const miss = need.filter(r => !vlanByRole(s, r));
  add('roles', 'There is a VLAN for every intended network', need.length > 0 && !miss.length, miss.length ? 'Missing: ' + miss.map(r => ROLES[r].label).join(', ') : need.length ? 'All in place' : 'No devices yet');
  add('mgmtvlan', 'There is a Management VLAN', !!vlanByRole(s, 'mgmt'), vlanByRole(s, 'mgmt') ? `VLAN ${vlanByRole(s, 'mgmt').id}` : 'Add the Management preset');
  const ad = F('Overlapping subnets') || F('Invalid VLAN addressing'); add('addr', 'No overlapping or invalid subnets', !ad, ad ? ad.detail : 'Clean');
  const v1 = F('Devices on the default VLAN 1'); add('novlan1', 'No devices left on VLAN 1', eps.length > 0 && !v1, v1 ? v1.detail : eps.length ? 'None on VLAN 1' : 'No devices yet');
  const swUp = !!g && s.links.some(l => l.kind === 'wired' && ((l.a === g.id && (dev(s, l.b) || {}).type === 'switch') || (l.b === g.id && (dev(s, l.a) || {}).type === 'switch')));
  add('swup', 'A switch is cabled to the firewall', swUp, swUp ? 'Trunk in place' : 'Cable a switch to the firewall');
  const wired = eps.filter(d => { const at = attachOf(s, d); return at && !at.wireless; }); const off = wired.filter(d => !epStatus(s, ctx, d).online);
  add('wired', 'Every wired device is online', wired.length > 0 && !off.length, off.length ? `${off[0].name}: ${epStatus(s, ctx, off[0]).issues[0]}` : wired.length ? `${wired.length} group(s) online` : 'Nothing cabled yet');
  const pe = F('PoE problems'); add('poe', 'Every PoE device has power', !pe, pe ? pe.detail : 'All powered');
  const un = F('Unused switch ports are live'); add('unused', 'Unused switch ports are disabled', s.devices.some(d => d.type === 'switch') && !un, un ? un.detail : 'Done');
  const inf = F('Infrastructure is not managed'); add('infra', 'Switches and APs are managed on the Management VLAN', !!vlanByRole(s, 'mgmt') && !inf, inf ? inf.detail : 'Native VLAN is Management');
  const aps = s.devices.filter(d => d.type === 'ap'); const apOn = aps.filter(a => apStatus(s, ctx, a).online);
  add('apon', 'At least one access point is online', apOn.length > 0, aps.length ? `${apOn.length} of ${aps.length} online` : 'No access points yet');
  const ws = F('Weak security on business Wi-Fi'); add('wifisec', 'Business Wi-Fi uses WPA3 or Enterprise', s.ssids.length > 0 && !ws, ws ? ws.detail : s.ssids.length ? 'Strong' : 'No SSIDs yet');
  const gi = F('Guest SSID without client isolation'); const needGuest = eps.some(d => d.role === 'guest');
  add('guestiso', 'Guest Wi-Fi has client isolation', !gi && (!needGuest || s.ssids.some(x => (vlanOf(s, x.vlan) || {}).role === 'guest')), gi ? gi.detail : needGuest ? 'Isolated' : 'No guests in this design');
  add('ssidcount', 'Four SSIDs at most', s.ssids.length > 0 && s.ssids.length <= 4, `${s.ssids.length} SSID(s)`);
  const na = F('Not enough access points'); add('apdensity', 'Enough access points for the wireless devices', aps.length > 0 && !na, na ? na.detail : `${apUnits(s)} AP(s)`);
  add('deny', 'The default between VLANs is Block', s.firewall.defaultInterVlan === 'deny', `Default: ${s.firewall.defaultInterVlan === 'deny' ? 'block' : 'allow'}`);
  const aa = F('Allow-everything rule'); add('noanyany', 'No allow-everything rules', !aa, aa ? aa.detail : 'None');
  const cont = ['Guest traffic is not contained', 'Payment devices are not isolated', 'IoT or CCTV can reach business networks', 'OT network is not isolated', 'DMZ can reach internal networks', 'Student or device networks'].map(F).filter(Boolean);
  add('contained', 'Guests, payments and devices are contained', s.vlans.length > 2 && !cont.length, cont.length ? cont[0].title : s.vlans.length > 2 ? 'Contained' : 'Plan VLANs first');
  const sh = F('Shadowed or redundant rules'); add('noshadow', 'No shadowed or redundant rules', !sh, sh ? sh.detail : 'None');
  const rk = F('Risky service open to the Internet'); add('noinbound', 'Nothing risky is open to the Internet', !rk, rk ? rk.detail : 'Nothing published');
  const bs = s.devices.filter(d => d.type === 'branch'); const brr = bs.length ? evalObj(s, { t: 'route' }, ctx) : { pass: true, detail: 'No branches in this design' };
  add('branchroute', 'Every branch has a route through its VPN', brr.pass, brr.detail);
  const wl = wanLinks(s); add('failover', 'Backup lines are set to fail over', wl.length < 2 || s.routing.wanMode !== 'single', wl.length < 2 ? 'One line in this design' : `Mode: ${s.routing.wanMode}`);
  const l3 = F('Layer 3 switch routing gaps'); add('l3gaps', 'Core switch routing has return routes and deny ACLs', !l3, l3 ? l3.detail : s.routing.mode === 'l3' ? 'In place' : 'The firewall routes every VLAN');
  add('dns', 'DNS filtering is on', !!s.firewall.dnsFilter, s.firewall.dnsFilter ? 'On' : 'Off');
  for (const [k, l] of CHECKLIST) add('ck-' + k, `Checklist: ${l}`, !!s.checklist[k], s.checklist[k] ? 'Ticked' : 'Tick it on Review once done');
  add('traced', 'You ran at least one packet trace', !!fl.traced, fl.traced ? 'Done' : 'Run one on Simulate');
  add('ready', 'Review score of 85 or more, with no critical findings', au.ready, `Score ${au.score}, ${au.crit} critical`);
  add('checklist', 'The implementation checklist is complete', CHECKLIST.every(c => s.checklist[c[0]]), `${CHECKLIST.filter(c => s.checklist[c[0]]).length} of ${CHECKLIST.length} ticked`);
  add('exported', 'You exported the design pack or summary', !!fl.exported, fl.exported ? 'Done' : 'Use Hand over on Review');
  const out = {}; for (const st of GUIDE) out[st.id] = st.checks.map(id => C[id]).filter(Boolean);
  return out;
}

// ================= SUBNETTING DRILL AND GROWTH STAGES =================
// A random private address and prefix, with the full answer and the working. The same seed always gives the same question.
function subnetDrill(seed) {
  let x = (Math.abs(Math.floor(+seed || 0)) % 2147483646) + 1;
  const rnd = n => { x = (x * 48271) % 2147483647; return x % n; };
  const prefix = [22, 23, 24, 25, 26, 27, 27, 28, 28, 29, 30][rnd(11)];
  const first = [[10, rnd(256)], [172, 16 + rnd(16)], [192, 168]][rnd(3)];
  const ip = `${first[0]}.${first[1]}.${rnd(256)}.${1 + rnd(254)}`;
  const c = parseCidr(`${ip}/${prefix}`);
  const pos = prefix >= 24 ? 3 : 2; const block = prefix >= 24 ? c.size : c.size / 256;
  const val = +ip.split('.')[pos]; const start = Math.floor(val / block) * block;
  const working = `A /${prefix} leaves ${32 - prefix} host bits, so each subnet has ${c.size.toLocaleString('en-GB')} addresses: blocks of ${block} in the ${pos === 3 ? 'last' : 'third'} number. ${val} sits in the block from ${start} to ${start + block - 1}, so the network starts at ${intToIp(c.net)}.`;
  return { question: `${ip}/${prefix}`, ip, prefix, network: intToIp(c.net), broadcast: intToIp(c.bcast), first: intToIp(c.net + 1), last: intToIp(c.bcast - 1), hosts: c.size - 2, mask: intToIp(2 ** 32 - c.size), working };
}
// Large and Enterprise businesses share the last growth stage
const growthStageFor = size => GROWTH_STAGES.find(g => g.size === size) || GROWTH_STAGES[size === 'Enterprise' ? GROWTH_STAGES.length - 1 : 0];
const growthStageForStaff = n => GROWTH_STAGES[Math.min(GROWTH_STAGES.length - 1, n < 10 ? 0 : n < 50 ? 1 : n < 250 ? 2 : 3)];
