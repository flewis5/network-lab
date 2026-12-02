// ================= VIEWS =================
const VIEWS = {}, AFTER = {}, ACT = {}, CHG = {}, INP = {}, MODALS = {};
const opt = (v, l, cur) => `<option value="${esc(v)}"${String(v) === String(cur) ? ' selected' : ''}>${esc(l)}</option>`;
const selectH = (id, attrs, list, cur) => `<select id="${id}" ${attrs}>${list.map(x => opt(x[0], x[1], cur)).join('')}</select>`;
const field = (label, ctrl, help) => `<label class="f"><span>${label}</span>${ctrl}${help ? `<small>${help}</small>` : ''}</label>`;
const icon = (name, size) => `<svg class="ic" viewBox="0 0 24 24" width="${size || 20}" height="${size || 20}" aria-hidden="true"><path d="${ICONS[name] || ''}"/></svg>`;
const pill = (lvl, text) => `<span class="pill ${lvl}">${esc(text)}</span>`;
const vlanOpts = () => S.vlans.map(v => [v.id, `${v.id} ${v.name}`]);
const vchip = id => { const v = vlanOf(S, id); return v ? `<span class="vchip"><i style="background:${v.col}"></i>${v.id} ${esc(v.name)}</span>` : `<span class="vchip miss">VLAN ${esc(id)} missing</span>`; };
const sevLabel = { crit: 'Critical', warn: 'Warning', info: 'Advice' };
const qtyOf = d => d.qty || 1;
function meter(used, max, warnAt) { const p = max ? Math.min(100, used / max * 100) : 0; return `<span class="meter ${p > 100 * (warnAt || 0.8) ? 'hi' : ''}"><i style="width:${p}%"></i></span>`; }

// ---------- TOPOLOGY ----------
function legendHTML() {
  return `<div class="legend" aria-hidden="true"><span><i class="ln acc"></i>Access</span><span><i class="ln trunk"></i>Trunk</span><span><i class="ln wifi"></i>Wi-Fi</span><span><i class="ln wan"></i>WAN</span><span><i class="ln vpn"></i>VPN</span><span><i class="dot ok"></i>OK</span><span><i class="dot warn"></i>Warning</span><span><i class="dot bad"></i>Fault</span></div>`;
}
VIEWS.topology = () => {
  const pal = list => list.map(t => `<button class="palb" draggable="true" data-pal="${t}" data-a="pal" data-t="${t}" title="Add ${esc(T(t).label)}">${icon(T(t).icon)}<span>${esc(T(t).label)}</span></button>`).join('');
  const hint = UI.tool === 'cable' ? (UI.cableFrom ? `Now click the device to connect ${esc(dev(S, UI.cableFrom) ? dev(S, UI.cableFrom).name : '')} to` : 'Cable mode: click the first device') : 'Drag the + handle onto another device to cable it';
  return `<div class="topo">
<aside class="palette" id="palScroll" data-scroll>
  <h3>Network kit</h3><div class="palgrid">${pal(PALETTE.infra)}</div>
  <h3>End devices</h3><div class="palgrid">${pal(PALETTE.endpoints)}</div>
  <p class="tip">Click to add, or drag onto the canvas. Double-click a device to edit it. Delete removes the selection.</p>
  <label class="chk"><input type="checkbox" id="assistT" data-b="meta.assist" ${S.meta.assist ? 'checked' : ''}> Guided auto-config</label>
  <p class="tip">${S.meta.assist ? 'New cables get sensible port profiles from each device\'s intended network.' : 'Exam mode: new cables use vendor defaults (everything on VLAN 1). You configure every port.'}</p>
</aside>
<section class="stage">
  <div class="bar">
    <div class="seg" role="group" aria-label="Tool"><button data-a="tool" data-v="select" class="${UI.tool === 'select' ? 'on' : ''}">Select</button><button data-a="tool" data-v="cable" class="${UI.tool === 'cable' ? 'on' : ''}">Cable</button></div>
    <div class="seg" role="group" aria-label="View"><button data-a="topoMode" data-v="diagram" class="${UI.topoMode === 'diagram' ? 'on' : ''}">Diagram</button><button data-a="topoMode" data-v="matrix" class="${UI.topoMode === 'matrix' ? 'on' : ''}">Matrix</button></div>
    ${UI.topoMode === 'diagram' ? `<button data-a="tidy">Tidy</button><button data-a="fit">Fit</button><button data-a="zoom" data-v="0.8" aria-label="Zoom out">−</button><button data-a="zoom" data-v="1.25" aria-label="Zoom in">+</button><label class="chk"><input type="checkbox" id="lblT" data-c="labels" ${UI.labels ? 'checked' : ''}> All labels</label>` : ''}
    ${UI.trace ? `<button data-a="clearTrace" class="ghost">Clear trace</button>` : ''}
    <span class="hint">${hint}</span>
  </div>
  ${UI.topoMode === 'matrix' ? `<div class="matrixWrap" id="mxScroll" data-scroll>${matrixHTML()}</div>` : `<div class="canvas" id="canvasWrap"><svg id="topo" role="img" aria-label="Network topology: ${S.devices.length} devices and ${S.links.length} links"></svg>${legendHTML()}</div>`}
</section>
<aside class="inspector" id="inspector" data-scroll>${inspectorHTML()}</aside>
</div>`;
};
AFTER.topology = () => { if (UI.topoMode === 'diagram') mountTopo(); };
function renderInspectorOnly() { const el = $('#inspector'); if (el) el.innerHTML = inspectorHTML(); }
function inspectorHTML() {
  if (UI.sel && UI.sel.k === 'dev') { const d = dev(S, UI.sel.id); if (d) return deviceHTML(d); }
  if (UI.sel && UI.sel.k === 'link') { const l = linkById(S, UI.sel.id); if (l) return linkHTML(l); }
  return summaryHTML();
}
function nextStep() {
  const g = gwDev(S); const eps = S.devices.filter(d => isEp(d.type)); const ctx = mkCtx(S);
  if (!g) return 'Add a firewall from the palette (or pick one on the Kit tab), then cable the ISP router to it for WAN1.';
  if (!wanLinks(S).length) return 'Cable the ISP router to the firewall. That becomes WAN1 and gives you a default route.';
  if (!S.devices.some(d => d.type === 'switch')) return 'Add a switch and cable it to the firewall. The uplink becomes a trunk.';
  if (S.vlans.length < 3 && eps.length > 2) return 'Plan your VLANs on the VLANs & Wi-Fi tab. The presets follow the 10.<site>.<vlan>.0/24 standard.';
  if (eps.some(d => T(d.type).wireless && d.conn === 'wireless') && !S.ssids.length) return 'Create SSIDs on the VLANs & Wi-Fi tab and map each one to a VLAN.';
  const un = eps.find(d => !attachOf(S, d)); if (un) return `Cable ${esc(un.name)} to a switch${T(un.type).wireless ? ' or join them to an access point' : ''}.`;
  const off = eps.find(d => !epStatus(S, ctx, d).online); if (off) return `${esc(off.name)}: ${esc(epStatus(S, ctx, off).issues[0])}`;
  const mis = eps.find(d => { const at = attachOf(S, d); const vv = vlanByRole(S, d.role); return at && vv && at.vlan !== vv.id; });
  if (mis) return `${esc(mis.name)} sit on VLAN ${attachOf(S, mis).vlan} but are meant for ${esc(ROLES[mis.role] ? ROLES[mis.role].label : mis.role)}. Use "Set every port from intended networks" on VLANs & Wi-Fi, or change the port VLAN.`;
  const au = getAudit(); if (au.findings.length) return `${esc(au.findings[0].title)}. ${esc(au.findings[0].detail)}`;
  return 'Everything checks out. Prove it with traces on the Simulate tab, then hand over from Review.';
}
function summaryHTML() {
  const au = getAudit(); const objs = getObjs(); const eps = S.devices.filter(d => isEp(d.type)); const ctx = mkCtx(S);
  const n = eps.reduce((a, d) => a + qtyOf(d), 0); const on = eps.filter(d => epStatus(S, ctx, d).online).reduce((a, d) => a + qtyOf(d), 0);
  return `<div class="ins"><h2>Design summary</h2>
<dl class="stats"><div><dt>End devices</dt><dd>${on}/${n}</dd><small>online</small></div><div><dt>VLANs</dt><dd>${S.vlans.length}</dd></div><div><dt>SSIDs</dt><dd>${S.ssids.length}</dd></div><div><dt>Rules</dt><dd>${S.firewall.rules.length}</dd></div></dl>
<h3>Next step</h3><p class="next">${nextStep()}</p>
${objs.length ? `<h3>Objectives ${objs.filter(x => x.r.pass).length} of ${objs.length}</h3><ul class="objs">${objs.map(x => `<li class="${x.r.pass ? 'ok' : 'no'}"><b>${esc(x.o.text)}</b>${x.r.pass ? '' : `<small>${esc(x.r.detail)}</small>`}</li>`).join('')}</ul>` : ''}
${au.findings.length ? `<h3>Top findings</h3><ul class="finds">${au.findings.slice(0, 4).map(f => `<li>${pill(f.sev, sevLabel[f.sev])} ${esc(f.title)}</li>`).join('')}</ul><button data-a="tab" data-t="review">Open the full review</button>` : ''}
</div>`;
}
function roleOpts() { return Object.keys(ROLES).filter(r => r !== 'default').map(r => [r, ROLES[r].label]); }
function deviceHTML(d) {
  const t = T(d.type); const st = getStatus().get(d.id) || {};
  let h = `<div class="ins"><div class="ihead"><span class="ibox${isEp(d.type) ? '' : ' infra'}">${icon(t.icon, 22)}</span><div><small>${esc(t.label)}</small><h2>${esc(d.name)}</h2></div></div>`;
  if (st.msg) h += `<p class="status ${st.lvl}">${esc(st.msg)}</p>`;
  if (d.type === 'note') return h + field('Note', `<textarea id="insNote" rows="5" data-b="devices.@${d.id}.text">${esc(d.text)}</textarea>`) + `<button data-a="delDev" data-id="${d.id}" class="danger">Delete note</button></div>`;
  h += field('Name', `<input id="insName" data-b="devices.@${d.id}.name" value="${esc(d.name)}" maxlength="40">`);
  if (isEp(d.type)) h += epFields(d);
  else if (d.type === 'gateway' || d.type === 'switch' || d.type === 'ap') h += kitFields(d);
  else if (d.type === 'isp') h += `${field('Service', `<input id="insIspL" data-b="devices.@${d.id}.label" value="${esc(d.label)}">`)}${field('Download speed (Mbps)', `<input id="insIspM" type="number" min="1" max="100000" data-ty="num" data-b="devices.@${d.id}.mbps" value="${d.mbps}">`)}${field('Mode', selectH('insIspMode', `data-b="devices.@${d.id}.ispMode"`, [['bridge', 'Modem / bridge mode (recommended)'], ['router', 'Router mode (double NAT)']], d.ispMode), 'Bridge mode hands the public IP to your firewall.')}`;
  else if (d.type === 'branch') h += field('Branch subnet', `<input id="insBranch" data-b="devices.@${d.id}.subnet" value="${esc(d.subnet)}">`, 'Must not overlap any head office VLAN. Needs a static route via the tunnel.');
  else if (d.type === 'internet') h += `<p class="muted">The public Internet. Cable it to ISP routers; the firewall reaches it through its WAN links.</p>`;
  h += connectHTML(d);
  h += `<div class="row gap">${isEp(d.type) ? `<button data-a="traceFrom" data-id="${d.id}">Trace from here</button><button data-a="blastFrom" data-id="${d.id}">Blast radius</button>` : ''}<button data-a="delDev" data-id="${d.id}" class="danger">Delete</button></div></div>`;
  return h;
}
function epFields(d) {
  const t = T(d.type); const at = attachOf(S, d); const ctx = mkCtx(S); const st = epStatus(S, ctx, d);
  let h = `<div class="two">${field('Quantity', `<input id="insQty" type="number" min="1" max="250" value="${qtyOf(d)}" data-c="qty" data-id="${d.id}">`)}${field('Intended network', selectH('insRole', `data-c="epRole" data-id="${d.id}"`, roleOpts(), d.role))}</div>`;
  if (t.poe) h += `<p class="muted">PoE device, about ${t.poe} W each (typical).</p>`;
  if (!at) h += `<p class="muted">Not connected yet. ${t.wired ? 'Cable it to a switch' : ''}${t.wired && t.wireless ? ' or ' : ''}${t.wireless ? 'join it to an access point' : ''}.</p>`;
  else if (at.wireless) h += field(`Wi-Fi on ${esc(at.peer.name)}`, selectH('insSsid', `data-c="epSsid" data-id="${at.link.id}"`, S.ssids.map(x => [x.id, `${x.name} (VLAN ${x.vlan})`]), at.link.ssid), 'The SSID decides the VLAN.');
  else {
    const l = at.link;
    h += `<p class="muted">On ${esc(at.peer.name)} port ${esc(portsText(S, at.peer, l.ports[at.peer.id]))}. The VLAN is set on the switch port, not on the device.</p>`;
    h += field('Port VLAN', selectH('insPortV', `data-c="epVlan" data-id="${l.id}"`, vlanOpts(), l.mode === 'trunk' ? l.native : l.vlan));
    if (d.type === 'phone') h += field('Voice VLAN (LLDP-MED)', selectH('insVoice', `data-c="epVoice" data-id="${l.id}"`, [['', 'None']].concat(vlanOpts()), l.voice == null ? '' : l.voice), 'Phones tag their traffic with the voice VLAN; a PC behind the phone stays on the port VLAN.');
  }
  h += `<div class="two">${field('Addressing', selectH('insIpm', `data-b="devices.@${d.id}.ipMode"`, [['dhcp', 'DHCP'], ['reserved', 'DHCP reservation'], ['static', 'Static']], d.ipMode))}${d.ipMode !== 'dhcp' ? field(qtyOf(d) > 1 ? 'First fixed IP' : 'Fixed IP', `<span class="inl"><input id="insIp" class="mono" data-b="devices.@${d.id}.ip" value="${esc(d.ip)}" placeholder="10.1.70.10"><button data-a="autoIp" data-id="${d.id}" title="Pick a free address from .10 to .49">Auto</button></span>`) : ''}</div>`;
  if (st.online) h += `<p class="kv"><span>Address</span><b class="mono">${esc(st.ip)}${qtyOf(d) > 1 ? ' and up' : ''}</b><span>Source</span><b>${esc(st.ipSrc)}</b></p>`;
  for (const w of st.warns) h += `<p class="status warn">${esc(w)}</p>`;
  return h;
}
function kitFields(d) {
  const list = CATALOGUE.filter(m => m.cat === d.type);
  const vendors = [...new Set(list.map(m => m.v))];
  const m = model(d.model);
  const vlab = v => (v === 'generic' ? 'Enterprise reference' : STACKS[v] ? STACKS[v].label.replace(' + UniFi', '') : v);
  let h = `<label class="f"><span>Model</span><select id="insModel" data-c="model" data-id="${d.id}">${vendors.map(v => `<optgroup label="${esc(vlab(v))}">${list.filter(x => x.v === v).map(x => opt(x.id, `${x.code}`, d.model)).join('')}</optgroup>`).join('')}</select></label>`;
  if (m) h += `<p class="spec">${esc(m.name)}. ${esc(specLine(m))}${m.lic ? `. Licence: ${esc(m.lic)}` : ''}</p>`;
  const ctx = mkCtx(S);
  if (isBridge(d.type)) {
    const sp = portSpec(S, d); const pe = poeState(S, ctx, d); const used = usedPorts(S, d.id).size;
    h += `<p class="kv"><span>Ports used</span><b>${used} of ${sp.rj + sp.sfp}</b>${meter(used, sp.rj + sp.sfp, 0.85)}<span>PoE</span><b>${pe.used} of ${pe.budget} W</b>${meter(pe.demand, pe.budget)}</p>`;
    h += `<button data-a="openPorts" data-id="${d.id}">Open the port manager</button>`;
    if (d.type === 'switch') h += `<label class="chk"><input type="checkbox" id="insUnused" data-b="devices.@${d.id}.unusedOff" ${d.unusedOff ? 'checked' : ''}> Disable unused ports</label>`;
    if (d.type === 'gateway') { const w = wanOrder(S); h += `<p class="kv"><span>WAN links</span><b>${w.length}</b><span>Routing</span><b>${S.routing.mode === 'gateway' ? 'Routes all VLANs' : 'Internet edge only'}</b></p><button data-a="tab" data-t="routing">Routing and WAN settings</button>`; }
    if (d.type === 'switch' && m && m.l3) h += `<p class="muted">Layer 3 capable: it can route between VLANs (Routing tab).</p>`;
  }
  if (d.type === 'ap') {
    const r = apStatus(S, ctx, d);
    h += field('Access points in this group', `<input id="insApQty" type="number" min="1" max="48" value="${qtyOf(d)}" data-c="qty" data-id="${d.id}">`, 'One node can stand for several identical APs, each on its own PoE port.');
    h += `<h3>SSIDs broadcast here</h3>${S.ssids.length ? S.ssids.map(x => `<label class="chk"><input type="checkbox" id="apss-${x.id}" data-c="apSsid" data-id="${d.id}" data-s="${x.id}" ${ssidsOn(S, d).includes(x) ? 'checked' : ''}> ${esc(x.name)} <small>VLAN ${x.vlan}</small></label>`).join('') : '<p class="muted">No SSIDs yet: add them on VLANs & Wi-Fi.</p>'}`;
    for (const w of r.ssidIssues) h += `<p class="status warn">${esc(w)}</p>`;
    const cl = linksOf(S, d.id).filter(l => l.kind === 'wireless').reduce((a, l) => a + qtyOf(dev(S, peerOf(l, d.id))), 0);
    h += `<p class="kv"><span>Clients joined</span><b>${cl}</b><span>Max draw</span><b>${m ? m.draw : '?'} W</b></p>`;
  }
  return h;
}
function specLine(m) {
  if (m.cat === 'gateway') return `${m.portText}. ${m.secText}${m.fwText ? `, ${m.fwText}` : ''}${m.clientText ? `. ${m.clientText}` : ''}`;
  if (m.cat === 'switch') return `${m.ports} ports${m.sfp ? ` + ${m.sfp} SFP` : ''}, ${m.poePorts} PoE, ${m.poeBudget} W budget${m.l3 ? ', Layer 3' : ''}`;
  return `${m.wifi}, ${m.bands}, ${m.uplink} uplink, up to ${m.draw} W (${m.draw > 12.95 ? 'PoE+' : 'PoE'})`;
}
function connectHTML(d) {
  if (d.type === 'note') return '';
  const others = S.devices.filter(x => x.id !== d.id && x.type !== 'note' && !S.links.some(l => (l.a === d.id && l.b === x.id) || (l.b === d.id && l.a === x.id)));
  const ls = linksOf(S, d.id);
  return `<h3>Cables</h3>${ls.length ? `<ul class="cables">${ls.map(l => { const o = dev(S, peerOf(l, d.id)); return `<li><button class="linkish" data-a="selLink" data-id="${l.id}">${esc(o ? o.name : '?')}</button><small>${esc(linkLabel(S, l))}</small></li>`; }).join('')}</ul>` : '<p class="muted">No cables yet.</p>'}
<div class="inl">${selectH('insConn', '', [['', 'Connect to…']].concat(others.map(x => [x.id, x.name])), '')}<button data-a="connectTo" data-id="${d.id}">Connect</button></div>`;
}
function tagEditor(l, pre) {
  const all = l.tagged === 'all';
  return `<div class="tags"><label class="chk"><input type="checkbox" id="${pre}all" data-c="tagAll" data-id="${l.id}" ${all ? 'checked' : ''}> All VLANs (vendor default)</label>${S.vlans.filter(v => v.id !== +l.native).map(v => `<label class="chk"><input type="checkbox" id="${pre}t${v.id}" data-c="tag" data-id="${l.id}" data-v="${v.id}" ${all || (l.tagged || []).map(Number).includes(v.id) ? 'checked' : ''} ${all ? 'disabled' : ''}> <i class="sw" style="background:${v.col}"></i>${v.id} ${esc(v.name)}</label>`).join('')}</div>`;
}
function profileFields(l, pre) {
  const A = dev(S, l.a), B = dev(S, l.b); const ep = isEp(A.type) ? A : isEp(B.type) ? B : null;
  let h = field('Port mode', selectH(pre + 'mode', `data-c="mode" data-id="${l.id}"`, [['access', 'Access (one untagged VLAN)'], ['trunk', 'Trunk (802.1Q tagged)']], l.mode));
  if (l.mode === 'access') h += field('Access VLAN', selectH(pre + 'vl', `data-c="lvlan" data-id="${l.id}"`, vlanOpts(), l.vlan));
  else { h += field('Native VLAN (untagged)', selectH(pre + 'nat', `data-c="native" data-id="${l.id}"`, vlanOpts(), l.native)); h += `<span class="f"><span>Tagged VLANs</span>${tagEditor(l, pre)}</span>`; }
  if (ep && ep.type === 'phone') h += field('Voice VLAN', selectH(pre + 'vo', `data-c="voice" data-id="${l.id}"`, [['', 'None']].concat(vlanOpts()), l.voice == null ? '' : l.voice));
  const pd = poeDraw(S, A) || poeDraw(S, B);
  h += `<div class="row">${pd ? `<label class="chk"><input type="checkbox" id="${pre}poe" data-c="poe" data-id="${l.id}" ${l.poe !== false ? 'checked' : ''}> PoE on</label>` : ''}<label class="chk"><input type="checkbox" id="${pre}dis" data-c="disabled" data-id="${l.id}" ${l.disabled ? 'checked' : ''}> Port disabled</label></div>`;
  return h;
}
function linkHTML(l) {
  const A = dev(S, l.a), B = dev(S, l.b);
  const kind = { wired: 'Ethernet cable', wireless: 'Wi-Fi association', wan: 'WAN link', vpn: 'Site-to-site VPN', up: 'ISP uplink' }[l.kind];
  let h = `<div class="ins"><div class="ihead"><span class="ibox">${icon(l.kind === 'wireless' ? 'ap' : l.kind === 'vpn' ? 'branch' : 'switch', 22)}</span><div><small>${kind}</small><h2>${esc(A.name)} to ${esc(B.name)}</h2></div></div>`;
  if (l.kind === 'wired') {
    for (const X of [A, B]) if (l.ports && l.ports[X.id]) {
      const cur = l.ports[X.id]; const free = freePorts(S, X);
      h += `<p class="kv"><span>${esc(X.name)}</span><b>port ${esc(portsText(S, X, cur))}</b></p>`;
      if (cur.length === 1) h += field(`Move to another port on ${esc(X.name)}`, selectH('mv' + X.id, `data-c="movePort" data-id="${l.id}" data-d="${X.id}"`, [['', 'Keep port ' + portLabel(S, X, cur[0])]].concat(free.map(p => [p, 'Port ' + portLabel(S, X, p) + (portPoeMax(portSpec(S, X), p) ? ' (PoE)' : '')])), ''));
    }
    h += profileFields(l, 'lp');
  } else if (l.kind === 'wireless') h += field('SSID', selectH('lpSsid', `data-c="epSsid" data-id="${l.id}"`, S.ssids.map(x => [x.id, `${x.name} (VLAN ${x.vlan})`]), l.ssid));
  else if (l.kind === 'wan') {
    const i = wanOrder(S).indexOf(l); const wa = wanAddr(S, l);
    h += `<p class="kv"><span>Role</span><b>WAN${i + 1}${i === 0 ? ' (primary)' : ' (backup)'}</b><span>Address</span><b class="mono">${wa.ip}</b></p>`;
    if (i > 0) h += `<button data-a="primaryWan" data-id="${l.id}">Make this the primary WAN</button>`;
    h += `<label class="chk"><input type="checkbox" id="wdown${l.id}" data-c="wanDown" data-id="${l.id}" ${S.routing.wanDown.includes(l.id) ? 'checked' : ''}> Simulate an outage on this link</label>`;
  } else if (l.kind === 'vpn') {
    const b = A.type === 'branch' ? A : B; const has = S.routing.statics.some(r => r.via === 'vpn:' + b.id);
    h += `<p class="muted">IPsec tunnel over the WAN to ${esc(b.name)} (${esc(b.subnet)}).</p>${has ? '<p class="status ok">Static route in place</p>' : `<p class="status warn">No route yet: traffic for ${esc(b.subnet)} would follow the default route.</p><button data-a="addVpnRoute" data-id="${b.id}">Add the static route</button>`}`;
  }
  h += `<div class="row gap"><button data-a="delLink" data-id="${l.id}" class="danger">Delete ${l.kind === 'wireless' ? 'association' : 'cable'}</button></div></div>`;
  return h;
}

// ---------- MATRIX (shared) ----------
function matrixHTML() {
  const mx = memo('matrix', () => matrix(S));
  const sym = { allow: 'Allow', block: 'Block', partial: 'Some', same: 'Same', na: '' };
  const sel = UI.pop;
  let h = `<div class="scroll"><table class="mx"><thead><tr><th class="corner">From \\ To</th>${mx.zones.map(z => `<th scope="col"><span class="zl"><i style="background:${z.col || 'var(--mute)'}"></i>${esc(z.label)}</span></th>`).join('')}</tr></thead><tbody>`;
  mx.rows.forEach((r, i) => {
    h += `<tr><th scope="row"><span class="zl"><i style="background:${r.src.col || 'var(--mute)'}"></i>${esc(r.src.label)}</span></th>${r.cells.map((c, j) => c.st === 'na' ? '<td class="na"></td>' : `<td><button class="mc ${c.st}${sel && sel.i === i && sel.j === j ? ' on' : ''}" data-a="mcell" data-i="${i}" data-j="${j}" ${c.st === 'same' ? 'disabled' : ''} aria-label="${esc(r.src.label)} to ${esc(mx.zones[j].label)}: ${sym[c.st]}">${sym[c.st]}</button></td>`).join('')}</tr>`;
  });
  h += '</tbody></table></div>';
  if (sel && mx.rows[sel.i]) {
    const r = mx.rows[sel.i], c = r.cells[sel.j], z = mx.zones[sel.j];
    if (c && c.res) {
      h += `<div class="mxd"><h3>${esc(r.src.label)} to ${esc(z.label)}</h3><ul class="probe">${c.res.map(x => `<li class="${x.r.action}"><b>${esc(x.p.label)}</b><span>${esc(x.r.text)}</span></li>`).join('')}</ul>`;
      const canRule = r.src.k !== 'internet' || z.k === 'vlan';
      if (canRule) h += `<div class="row gap"><button data-a="mxRule" data-v="allow">Allow everything</button><button data-a="mxRule" data-v="block">Block everything</button>${selectH('mxSvc', '', SERVICES.filter(x => x.id !== 'any' && x.id !== 'custom').map(x => [x.id, x.label]), 'https')}<button data-a="mxRule" data-v="allowSvc">Allow this service</button><button data-a="mxRule" data-v="clear" class="ghost">Remove rules for this pair</button></div><p class="muted">New rules go to the top of the list, so they win over anything below.</p>`;
      h += '</div>';
    }
  } else h += '<p class="muted mxnote">Each cell tests ten common services between two zones through your VLAN, routing and firewall settings. Click a cell for the detail and quick rules.</p>';
  return h;
}

// ---------- BRIEF ----------
VIEWS.brief = () => {
  const scn = curMission();
  const ch = S.meta.challenge && CHALLENGES.find(x => x.id === S.meta.challenge);
  const objs = getObjs(); const passed = objs.filter(x => x.r.pass).length;
  let cur = '';
  if (scn || ch) {
    const base = ch ? SCENARIOS.find(x => x.id === ch.base) : scn; const rep = scn && scn.kind === 'repair';
    const hints = ch ? ch.hints : rep ? scn.hints : [];
    const kind = ch ? `Fault-finding ticket, ${ch.level}` : scn.id === 'custom' ? 'Your startup plan' : rep ? `Repair mission, ${scn.level}: ${scn.faults.length} faults to find` : `Design mission, ${scn.level}`;
    const solved = objs.length && passed === objs.length;
    cur = `<section class="panel mission"><div class="mhead"><div><small>${esc(kind)}</small><h1>${esc(ch ? ch.title : scn.title)}</h1><p class="lede">${esc(ch ? ch.ticket : scn.story)}</p></div>
<dl class="facts"><div><dt>Client</dt><dd>${esc(rep ? designById(scn.base).title : base.title)}</dd></div><div><dt>Sector</dt><dd>${esc(base.sector)}</dd></div><div><dt>Staff</dt><dd>${base.staff}</dd></div><div><dt>Space</dt><dd>${Number(base.area).toLocaleString('en-GB')} m², ${base.floors} floor${base.floors > 1 ? 's' : ''}</dd></div><div><dt>Internet</dt><dd>${esc(base.isp)}</dd></div><div><dt>Reference kit</dt><dd>${esc((STACKS[base.ref.stack] || {}).label || base.ref.stack)}</dd></div></dl></div>
<div class="mgrid">${ch ? '' : `<div><h3>${rep ? 'What the network should do' : 'Client requirements'}</h3><ul class="reqs">${scn.reqs.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>`}
<div><h3>Objectives ${passed} of ${objs.length}</h3><ul class="objs">${objs.map(x => `<li class="${x.r.pass ? 'ok' : 'no'}"><b>${esc(x.o.text)}</b><small>${esc(x.r.detail)}</small></li>`).join('')}</ul></div>
${hints.length ? `<div><h3>Hints</h3>${hints.slice(0, UI.hints).map((x, i) => `<p class="hintp"><b>Hint ${i + 1}.</b> ${esc(x)}</p>`).join('')}${UI.hints < hints.length ? `<button data-a="hint">Show hint ${UI.hints + 1} of ${hints.length}</button>` : ''}
${rep && solved ? `<div class="debrief"><h3>What was wrong</h3><ul class="points">${scn.faults.map(f => `<li>${esc(FAULTS[f].title)}</li>`).join('')}</ul></div>` : ''}</div>` : ''}</div>
<div class="row gap wrap">${scn && scn.id === 'custom' ? `<button data-a="gview" data-v="plan" class="ghost">Back to the planner</button>` : `<button data-a="${ch ? 'startChallenge' : 'startMission'}" data-id="${ch ? ch.id : scn.id}" class="ghost">Restart</button>`}${scn && scn.id !== 'custom' ? `<button data-a="modelAnswer" data-id="${scn.id}" class="ghost">Load the model answer</button>` : ''}${scn && scn.caseStudy ? `<button data-a="caseOpen" data-id="${scn.id}" class="ghost">Read the case study</button>` : ''}<button data-a="tab" data-t="topology" class="primary">Go to the topology</button></div></section>`;
  }
  const q = UI.mSearch.trim().toLowerCase();
  const list = MISSIONS.filter(m => (UI.mType === 'all' || m.kind === UI.mType) && (UI.mLevel === 'all' || m.level === UI.mLevel) && (!q || [m.title, m.sector, m.story, m.level, m.size].join(' ').toLowerCase().includes(q)));
  const lv = { Starter: 0, Intermediate: 1, Advanced: 2 };
  list.sort((a, b) => lv[a.level] - lv[b.level] || (a.kind === b.kind ? 0 : a.kind === 'design' ? -1 : 1));
  const card = m => {
    const done = P.missions[m.id]; const rep = m.kind === 'repair';
    return `<article class="card mcard ${rep ? 'rep' : ''}"><div class="chead"><small>${esc(m.level)} · ${rep ? 'Repair' : 'Design'}</small>${done ? pill('ok', `Best ${done.best}`) : ''}</div><h3>${esc(m.title)}</h3><p class="msector">${esc(m.sector)}${m.staff ? `, ${m.staff} staff` : ''}</p><p class="clamp">${esc(rep ? m.ticket : m.short || m.story)}</p><div class="row gap"><button class="primary" data-a="startMission" data-id="${m.id}">${rep ? 'Repair it' : 'Start'}</button><button data-a="modelAnswer" data-id="${m.id}" class="ghost">Model answer</button></div></article>`;
  };
  const doneN = MISSIONS.filter(m => P.missions[m.id]).length;
  const segBtn = (key, val, label) => `<button data-a="mfilter" data-k="${key}" data-v="${val}" class="${UI[key] === val ? 'on' : ''}" aria-pressed="${UI[key] === val}">${label}</button>`;
  const ticket = x => `<article class="card"><div class="chead"><small>${esc(x.level)}</small>${P.challenges[x.id] ? pill('ok', 'Solved') : ''}</div><h3>${esc(x.title)}</h3><p>${esc(x.ticket)}</p><div class="row gap"><button class="primary" data-a="startChallenge" data-id="${x.id}">Take the ticket</button></div></article>`;
  return `<div class="page">${cur}
<section class="block"><div class="bhead"><h2>${MISSIONS.length} client missions</h2><span class="muted">${doneN} of ${MISSIONS.length} completed</span></div>
<p class="sub">${DESIGNS.length} design missions, where you build a network from a client brief, and ${REPAIRS.length} repair missions, where you inherit a badly set up network and fix it. The lab scores every mission against real traffic tests. New to this? Pick a Starter mission, or follow the guide on Start here.</p>
<div class="mfilters"><div class="seg" role="group" aria-label="Mission type">${segBtn('mType', 'all', 'All')}${segBtn('mType', 'design', 'Design')}${segBtn('mType', 'repair', 'Repair')}</div><div class="seg" role="group" aria-label="Level">${segBtn('mLevel', 'all', 'All levels')}${segBtn('mLevel', 'Starter', 'Starter')}${segBtn('mLevel', 'Intermediate', 'Intermediate')}${segBtn('mLevel', 'Advanced', 'Advanced')}</div><input id="mSearch" type="search" placeholder="Search by business or sector" value="${esc(UI.mSearch)}" data-i="msearch" aria-label="Search missions"></div>
<p class="muted">${list.length} shown</p><div class="cards mcards">${list.map(card).join('') || '<p class="muted">No missions match. Clear the search or choose another level.</p>'}</div></section>
<section class="block"><h2>Fault-finding tickets</h2><p class="sub">Quick practice: a working network with one fault. Read the ticket, trace it, fix it.</p><div class="cards">${CHALLENGES.map(ticket).join('')}</div></section>
<section class="block two-col"><div class="panel"><h2>Sandbox</h2><p class="sub">A blank design for your own client. Pick the default kit vendor and the site number used in the 10.&lt;site&gt;.&lt;vlan&gt;.0/24 scheme.</p>
<div class="two">${field('Vendor stack', selectH('sbStack', '', Object.keys(STACKS).map(k => [k, STACKS[k].label]), S.meta.stack))}${field('Site number', '<input id="sbSite" type="number" min="1" max="250" value="1">')}</div><button class="primary" data-a="newSandbox">Start a blank design</button></div>
<div class="panel"><h2>Saved designs</h2><div class="inl">${'<input id="saveName" placeholder="Name this version" maxlength="60">'}<button data-a="saveDesign" class="primary">Save</button></div><ul class="saved" id="savedList"><li class="muted">Loading…</li></ul><p class="muted">${Cloud.ready ? 'Saved to your account, so they follow you to any device.' : 'Saved in this browser.'}</p></div></section></div>`;
};
AFTER.brief = () => {
  listDesigns().then(list => {
    const el = $('#savedList'); if (!el) return;
    if (!list.length) { el.innerHTML = '<li class="muted">Nothing saved yet.</li>'; return; }
    el.innerHTML = list.map(x => `<li><span><b></b><small>${new Date(x.saved || 0).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</small></span><span class="row gap"><button data-a="openDesign" data-id="${esc(x.id)}">Open</button><button data-a="delDesign" data-id="${esc(x.id)}" class="ghost">Delete</button></span></li>`).join('');
    $$('#savedList li b').forEach((b, i) => { b.textContent = list[i].name || 'Untitled'; });
  });
};

// ---------- KIT ----------
VIEWS.equipment = () => {
  const st = S.meta.stack; const k = UI.kit; const rec = recommend(k, st);
  const numIn = (key, label, min, max, unit) => field(label, `<span class="inl"><input id="kit-${key}" type="number" min="${min}" max="${max}" value="${k[key]}" data-c="kit" data-k="${key}">${unit ? `<em>${unit}</em>` : ''}</span>`);
  const stacks = Object.keys(STACKS).map(id => { const x = STACKS[id]; return `<label class="stack${st === id ? ' on' : ''}"><input type="radio" name="stack" id="st-${id}" value="${id}" data-c="stack" ${st === id ? 'checked' : ''}><b>${esc(x.label)}</b><span>${esc(x.cost)}</span><small>Good for: ${esc(x.good)}</small><small>Watch: ${esc(x.watch)}</small></label>`; }).join('');
  const cats = [['gateway', 'Firewalls and gateways'], ['switch', 'Switches'], ['ap', 'Access points']];
  const vend = c => { const sx = STACKS[st]; return c === 'gateway' ? sx.gw : c === 'switch' ? sx.sw : sx.ap; };
  const inDesign = id => S.devices.filter(d => d.model === id).length;
  const cards = cats.map(([c, label]) => `<div class="catcol"><h3>${label}</h3>${CATALOGUE.filter(m => m.cat === c && (UI.catFilter === 'all' || m.v === vend(c))).map(m => `<article class="prod"><div class="phead"><b>${esc(m.code)}</b>${inDesign(m.id) ? pill('ok', `${inDesign(m.id)} in design`) : ''}</div><p class="pname">${esc(m.name)}</p><p class="pspec">${esc(specLine(m))}</p>${m.lic ? `<p class="plic">${esc(m.lic)}</p>` : ''}${m.note ? `<p class="pnote">${esc(m.note)}</p>` : ''}<button data-a="addModel" data-id="${m.id}">${c === 'gateway' && gwDev(S) ? 'Use this firewall' : 'Add to design'}</button></article>`).join('')}</div>`).join('');
  const b = bom(S);
  return `<div class="page">
<section class="block"><h2>Vendor stack</h2><p class="sub">Sets the default kit for new devices and the kit planner. You can still mix vendors device by device.</p><div class="stacks">${stacks}</div></section>
<section class="block panel planner"><h2>Kit planner</h2><p class="sub">Rules of thumb: 25 to 35 active clients or about 120 m² per AP, budget PoE on maximum draw plus 25%, 20% spare ports. Always confirm Wi-Fi with a site survey.</p>
<div class="pl"><div class="plin">${numIn('staff', 'Staff', 1, 500)}${numIn('perStaff', 'Wi-Fi devices each', 0, 5)}${numIn('guests', 'Guests at peak', 0, 500)}${numIn('area', 'Floor area', 10, 10000, 'm²')}${numIn('floors', 'Floors', 1, 20)}${numIn('desks', 'Wired desks', 0, 500)}${numIn('phones', 'Desk phones', 0, 500)}${numIn('cameras', 'CCTV cameras', 0, 200)}${numIn('printers', 'Printers', 0, 50)}${numIn('servers', 'Servers / NAS', 0, 50)}${numIn('other', 'Other wired', 0, 200)}${numIn('isp', 'Internet speed', 10, 10000, 'Mbps')}${numIn('growth', 'Growth allowance', 0, 100, '%')}</div>
<div class="plout"><dl class="bigdl"><div><dt>Access points</dt><dd>${rec.aps}</dd><small>${rec.apModel.code}, ${rec.wifi} Wi-Fi clients</small></div><div><dt>Switch ports</dt><dd>${rec.ports}</dd><small>incl. growth and uplink</small></div><div><dt>PoE budget</dt><dd>${rec.poeNeed} W</dd><small>${rec.poe} W max draw + 25%</small></div></dl>
<ul class="reclist"><li><b>Firewall:</b> ${esc(rec.gw.name)} (${esc(rec.gw.secText)})${rec.gwShort ? ` <span class="pill warn">slower than the ${k.isp} Mbps line with security on</span>` : ''}</li><li><b>Switching:</b> ${rec.sw ? `${rec.sw.n} x ${esc(rec.sw.model.name)}` : 'No single model fits: split the load across more switches'}</li><li><b>Wi-Fi:</b> ${rec.aps} x ${esc(rec.apModel.name)}</li></ul>
<button class="primary" data-a="addKit">Add this kit to the design</button></div></div></section>
<section class="block"><div class="bhead"><h2>Catalogue</h2><div class="seg"><button data-a="catFilter" data-v="stack" class="${UI.catFilter === 'stack' ? 'on' : ''}">This stack</button><button data-a="catFilter" data-v="all" class="${UI.catFilter === 'all' ? 'on' : ''}">All vendors</button></div></div><p class="sub">Key specs from vendor datasheets (December 2026). Confirm current models, specs and distributor pricing before you quote.</p><div class="catalogue">${cards}</div></section>
<section class="block panel"><div class="bhead"><h2>Bill of materials</h2><div class="row gap"><button data-a="bomCsv">Copy as CSV</button><button data-a="bomDl" data-needs-dl ${Cloud.dl ? '' : 'hidden'}>Download CSV</button></div></div><p class="sub">Built from the design. Add your distributor or sell prices to get a quote total (ex VAT).</p>
<div class="scroll"><table class="bom"><thead><tr><th>Item</th><th>Code</th><th class="n">Qty</th><th class="n">Unit £</th><th class="n">Line £</th><th>Notes</th><th></th></tr></thead><tbody>${b.lines.map(l => `<tr><td>${esc(l.item)}</td><td class="mono">${esc(l.code)}</td><td class="n">${l.qty}</td><td class="n"><input id="pr-${esc(l.key)}" class="price" type="number" min="0" step="0.01" value="${l.price == null ? '' : l.price}" data-c="price" data-k="${esc(l.key)}" aria-label="Unit price for ${esc(l.item)}"></td><td class="n">${l.total == null ? '' : l.total.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td><td>${esc(l.note)}</td><td>${l.extra ? `<button class="ghost" data-a="delExtra" data-k="${esc(l.key)}" aria-label="Remove">Remove</button>` : ''}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="4">Total (ex VAT)</td><td class="n"><b>${b.total ? '£' + b.total.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : 'Add prices'}</b></td><td colspan="2"></td></tr></tfoot></table></div>
<div class="inl addx"><input id="exItem" placeholder="Extra line, for example: Installation labour (days)" maxlength="80"><input id="exQty" type="number" min="1" value="1" aria-label="Quantity"><button data-a="addExtra">Add line</button></div></section></div>`;
};

// ---------- VLANS & WI-FI ----------
VIEWS.vlans = () => {
  const ctx = mkCtx(S); const plan = dhcpPlan(S, ctx);
  const clients = {}; for (const d of S.devices) if (isEp(d.type)) { const at = attachOf(S, d); if (at && at.vlan != null) clients[at.vlan] = (clients[at.vlan] || 0) + qtyOf(d); }
  const free = Object.keys(ROLES).filter(r => r !== 'default' && r !== 'other' && !vlanByRole(S, r));
  const rows = S.vlans.map(v => {
    const iss = vlanIssues(S, v); const a = ipToInt(v.start), b = ipToInt(v.end); const pool = v.dhcp && a !== null && b !== null && b >= a ? b - a + 1 : 0; const leases = (plan.totals || {})[v.id] || 0;
    const p = `vlans.@${v.id}`;
    return `<tr class="${iss.length ? 'bad' : ''}"><td><input type="color" id="vc${v.id}" value="${v.col}" data-b="${p}.col" aria-label="Colour"></td>
<td><input id="vi${v.id}" class="vid mono" type="number" min="1" max="4094" value="${v.id}" data-c="vlanId" data-id="${v.id}" ${v.id === 1 ? 'disabled' : ''} aria-label="VLAN ID"></td>
<td><input id="vn${v.id}" class="vname" value="${esc(v.name)}" data-b="${p}.name" maxlength="30" aria-label="Name"></td>
<td>${v.id === 1 ? '<span class="muted">Default</span>' : selectH('vr' + v.id, `class="vrole" data-c="vlanRole" data-id="${v.id}" aria-label="Purpose"`, roleOpts(), v.role)}</td>
<td><input id="vs${v.id}" class="mono" value="${esc(v.subnet)}" data-b="${p}.subnet" aria-label="Subnet"></td>
<td><input id="vg${v.id}" class="mono" value="${esc(v.gw)}" data-b="${p}.gw" aria-label="Gateway"></td>
<td><input type="checkbox" id="vd${v.id}" data-b="${p}.dhcp" ${v.dhcp ? 'checked' : ''} aria-label="DHCP"></td>
<td><div class="rng"><input id="va${v.id}" class="mono" value="${esc(v.start)}" data-b="${p}.start" ${v.dhcp ? '' : 'disabled'} aria-label="DHCP start"><input id="vb${v.id}" class="mono" value="${esc(v.end)}" data-b="${p}.end" ${v.dhcp ? '' : 'disabled'} aria-label="DHCP end"></div></td>
<td><input type="checkbox" id="vx${v.id}" data-b="${p}.isolate" ${v.isolate ? 'checked' : ''} aria-label="Isolate"></td>
<td class="n">${clients[v.id] || 0}${v.dhcp && pool ? `<small>${leases}/${pool} leased</small>${meter(leases, pool, 0.8)}` : ''}</td>
<td>${v.id === 1 ? '' : `<button class="ghost" data-a="delVlan" data-id="${v.id}" aria-label="Delete VLAN ${v.id}">Delete</button>`}</td></tr>${iss.length ? `<tr class="issue"><td colspan="11">${iss.map(esc).join('. ')}</td></tr>` : ''}`;
  }).join('');
  // port manager
  const sws = S.devices.filter(d => isBridge(d.type));
  if (!UI.swSel || !dev(S, UI.swSel)) UI.swSel = sws.length ? (sws.find(d => d.type === 'switch') || sws[0]).id : null;
  let pm = '<p class="muted">Add a switch or firewall to manage ports.</p>';
  if (UI.swSel) {
    const sw = dev(S, UI.swSel); const sp = portSpec(S, sw); const used = usedPorts(S, sw.id); const pe = poeState(S, ctx, sw);
    const cons = new Map(pe.cons.map(c => [c.p, c]));
    const pbtn = p => {
      const l = used.get(p); const c = cons.get(p); const on = UI.portSel && UI.portSel.sw === sw.id && UI.portSel.p === p;
      let style = '', cls = 'pt';
      if (l) {
        if (l.disabled) cls += ' off';
        else if (l.kind === 'wan') cls += ' wan';
        else if (l.mode === 'trunk') { const v = vlanOf(S, l.native); style = `--pc:${v ? v.col : 'var(--mute)'}`; cls += ' trunk'; }
        else { const v = vlanOf(S, l.vlan); style = `--pc:${v ? v.col : 'var(--mute)'}`; cls += ' acc'; }
      } else cls += sw.unusedOff ? ' unused off' : ' unused';
      if (portPoeMax(sp, p)) cls += ' poe'; if (c && !c.ok) cls += ' nopwr';
      if (on) cls += ' on';
      return `<button class="${cls}" style="${style}" data-a="port" data-sw="${sw.id}" data-p="${p}" aria-label="Port ${portLabel(S, sw, p)}${l ? ', in use' : ', unused'}">${portLabel(S, sw, p)}</button>`;
    };
    const rj = []; for (let p = 1; p <= sp.rj; p++) rj.push(p);
    const top = rj.filter(p => p % 2 === 1), bot = rj.filter(p => p % 2 === 0);
    const sf = []; for (let p = sp.rj + 1; p <= sp.rj + sp.sfp; p++) sf.push(p);
    let detail = '<p class="muted">Select a port to see or change its profile.</p>';
    if (UI.portSel && UI.portSel.sw === sw.id) {
      const p = UI.portSel.p; const l = used.get(p);
      if (l) { const o = dev(S, peerOf(l, sw.id)); const c = cons.get(p); detail = `<h3>Port ${portLabel(S, sw, p)}: ${esc(o.name)}</h3>${c ? `<p class="status ${c.ok ? 'ok' : 'bad'}">${c.ok ? `PoE: ${c.draw} W` : esc(c.why)}</p>` : ''}${l.kind === 'wan' ? '<p class="muted">WAN port: routed, no VLANs.</p>' : l.kind === 'wired' ? profileFields(l, 'pp') + (l.ports[sw.id].length === 1 ? field('Move this cable to', selectH('ppMove', `data-c="movePort" data-id="${l.id}" data-d="${sw.id}"`, [['', 'Keep port ' + portLabel(S, sw, p)]].concat(freePorts(S, sw).map(x => [x, 'Port ' + portLabel(S, sw, x) + (portPoeMax(sp, x) ? ' (PoE)' : '')])), '')) : `<p class="muted">This group uses ports ${esc(portsText(S, sw, l.ports[sw.id]))}; the profile applies to all of them.</p>`) : ''}`; }
      else detail = `<h3>Port ${portLabel(S, sw, p)}: unused</h3><p class="muted">${sw.unusedOff ? 'Disabled, as unused ports should be.' : 'Live and on the default VLAN: anyone could plug in here.'}</p>${sw.type === 'switch' ? `<label class="chk"><input type="checkbox" id="ppUnused" data-b="devices.@${sw.id}.unusedOff" ${sw.unusedOff ? 'checked' : ''}> Disable all unused ports on ${esc(sw.name)}</label>` : ''}`;
    }
    pm = `<div class="swtabs">${sws.map(d => `<button data-a="swSel" data-id="${d.id}" class="${d.id === sw.id ? 'on' : ''}">${esc(d.name)} <small>${esc((model(d.model) || {}).code || '')}</small></button>`).join('')}</div>
<div class="pmgrid"><div><div class="face" style="--cols:${Math.ceil(sp.rj / 2)}"><div class="prow">${top.map(pbtn).join('')}</div><div class="prow">${bot.map(pbtn).join('')}</div>${sf.length ? `<div class="sfp">${sf.map(pbtn).join('')}</div>` : ''}</div>
<div class="plegend"><span><i class="pt acc" style="--pc:var(--brand)"></i>Access</span><span><i class="pt trunk" style="--pc:var(--brand)"></i>Trunk (stripe = native)</span><span><i class="pt unused"></i>Unused</span><span><i class="pt off"></i>Disabled</span><span><i class="pt poe unused"></i>PoE capable</span></div>
<p class="kv"><span>PoE</span><b>${pe.used} of ${pe.budget} W in use</b>${meter(pe.demand, pe.budget)}<span>Demand</span><b>${pe.demand} W</b></p></div><div class="pdetail" id="pdScroll">${detail}</div></div>`;
  }
  const ssRows = S.ssids.map(x => `<tr><td><input id="sn${x.id}" value="${esc(x.name)}" data-b="ssids.@${x.id}.name" maxlength="32" aria-label="SSID name"></td><td>${selectH('sv' + x.id, `data-b="ssids.@${x.id}.vlan" data-ty="int" aria-label="VLAN"`, vlanOpts(), x.vlan)}</td><td>${selectH('ss' + x.id, `data-b="ssids.@${x.id}.sec" aria-label="Security"`, Object.keys(SEC).map(k => [k, SEC[k].label]), x.sec)}</td><td><input type="checkbox" id="si${x.id}" data-b="ssids.@${x.id}.iso" ${x.iso ? 'checked' : ''} aria-label="Client isolation"></td><td><input id="sl${x.id}" class="num" type="number" min="0" max="10000" value="${x.limit || 0}" data-b="ssids.@${x.id}.limit" data-ty="num" aria-label="Rate limit"></td><td><input type="checkbox" id="sh${x.id}" data-b="ssids.@${x.id}.hidden" ${x.hidden ? 'checked' : ''} aria-label="Hidden"></td><td class="n">${S.devices.filter(d => d.type === 'ap' && ssidsOn(S, d).includes(x)).length}</td><td><button class="ghost" data-a="delSsid" data-id="${x.id}">Delete</button></td></tr>`).join('');
  return `<div class="page">
<section class="block panel"><div class="bhead"><h2>VLANs and addressing</h2><div class="inl">${field('Site', `<input id="siteNo" class="num" type="number" min="1" max="250" value="${S.meta.site}" data-b="meta.site" data-ty="int">`)}<button data-a="scheme">Apply 10.${S.meta.site}.&lt;vlan&gt;.0/24 to all</button></div></div>
<p class="sub">The firewall holds each VLAN's gateway (.1) and DHCP. Keep .2 to .49 for fixed devices and hand out .100 to .250. Isolation blocks a VLAN from every other local network.</p>
<div class="chips">${free.map(r => `<button data-a="addVlan" data-r="${r}"><i class="sw" style="background:${ROLES[r].col}"></i>+ ${ROLES[r].label} (${ROLES[r].id})</button>`).join('')}<button data-a="addVlan" data-r="other">+ Custom VLAN</button><button data-a="assignPorts" class="ghost">Set every port from intended networks</button></div>
<div class="scroll"><table class="vt"><thead><tr><th></th><th>ID</th><th>Name</th><th>Purpose</th><th>Subnet</th><th>Gateway</th><th>DHCP</th><th>DHCP range</th><th>Isolate</th><th class="n">Clients</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></section>
<section class="block panel"><h2>Switch ports</h2><p class="sub">Access ports carry one untagged VLAN for end devices. Trunks carry several tagged VLANs plus one native VLAN, between switches, to the firewall and to APs.</p>${pm}</section>
<section class="block panel"><div class="bhead"><h2>Wi-Fi networks</h2><button data-a="addSsid" class="primary">Add SSID</button></div><p class="sub">Each SSID maps to one VLAN. The AP uplink must tag every SSID's VLAN. Keep to three or four SSIDs.${S.ssids.length > 4 ? ` <span class="pill warn">${S.ssids.length} SSIDs</span>` : ''}</p>
${S.ssids.length ? `<div class="scroll"><table class="vt"><thead><tr><th>SSID</th><th>VLAN</th><th>Security</th><th>Client isolation</th><th>Limit (Mbps)</th><th>Hidden</th><th class="n">APs</th><th></th></tr></thead><tbody>${ssRows}</tbody></table></div>` : '<p class="muted">No SSIDs yet.</p>'}</section></div>`;
};

// ---------- ROUTING ----------
VIEWS.routing = () => {
  const ctx = mkCtx(S); const rt = routingTable(S); const l3s = S.devices.filter(d => d.type === 'switch' && (model(d.model) || {}).l3);
  const ws = wanOrder(S);
  const lk = (() => { const ip = ipToInt(UI.sub.lookup); if (ip === null) return '<span class="muted">Enter an IPv4 address</span>'; const r = lookup(S, ctx, ip, rt); return r ? `<b class="mono">${esc(UI.sub.lookup)}</b> matches <b class="mono">${esc(r.dest)}</b> (${r.kind}) via ${esc(r.via)}` : 'No matching route: the packet is dropped'; })();
  const branches = S.devices.filter(d => d.type === 'branch');
  const via = [['wan', 'WAN (ISP)'], ['null', 'Null route (drop)']].concat(branches.map(b => ['vpn:' + b.id, 'VPN tunnel to ' + b.name])).concat(S.routing.mode === 'l3' ? [['core', 'Core switch (transit)']] : []);
  return `<div class="page">
<section class="block panel"><h2>Where routing happens</h2><p class="sub">Every VLAN needs one gateway. Whichever device holds the gateways routes between VLANs.</p>
<div class="choice"><label class="opt${S.routing.mode === 'gateway' ? ' on' : ''}"><input type="radio" name="rmode" id="rm1" value="gateway" data-c="rmode" ${S.routing.mode === 'gateway' ? 'checked' : ''}><b>Firewall routes all VLANs</b><span>Recommended for SMEs. Router-on-a-stick: one trunk to the core switch, every inter-VLAN packet is inspected by the firewall.</span></label>
<label class="opt${S.routing.mode === 'l3' ? ' on' : ''}"><input type="radio" name="rmode" id="rm2" value="l3" data-c="rmode" ${S.routing.mode === 'l3' ? 'checked' : ''} ${l3s.length ? '' : 'disabled'}><b>Layer 3 core switch routes VLANs</b><span>${l3s.length ? 'Faster for heavy east-west traffic, but the firewall never sees it. You need switch ACLs and return routes on the firewall.' : 'Needs a Layer 3 switch in the design.'}</span></label></div>
${S.routing.mode === 'l3' ? `<div class="two">${field('Core switch', selectH('rl3', 'data-b="routing.l3Switch"', l3s.map(d => [d.id, d.name]), S.routing.l3Switch))}${field('Transit subnet', `<input id="rtr" class="mono" value="${esc(S.routing.transit)}" data-b="routing.transit">`, 'Firewall .1, core switch .2')}</div>
<div class="row gap"><button data-a="returnRoutes">Add return routes for every VLAN</button></div>
<h3>Core switch ACLs</h3><p class="muted">Evaluated top to bottom. No match means permit.</p>${(S.routing.acls || []).map((a, i) => `<div class="inl acl"><span>${i + 1}</span>${selectH('as' + i, `data-b="routing.acls.${i}.src"`, [['any', 'Any VLAN']].concat(S.vlans.map(v => ['vlan:' + v.id, `${v.id} ${v.name}`])), a.src)}<span>to</span>${selectH('ad' + i, `data-b="routing.acls.${i}.dst"`, [['any', 'Any VLAN']].concat(S.vlans.map(v => ['vlan:' + v.id, `${v.id} ${v.name}`])), a.dst)}${selectH('aa' + i, `data-b="routing.acls.${i}.action"`, [['deny', 'Deny'], ['permit', 'Permit']], a.action)}<button class="ghost" data-a="delAcl" data-i="${i}">Remove</button></div>`).join('')}<button data-a="addAcl">Add ACL entry</button>` : ''}</section>
<section class="block panel"><h2>Internet (WAN)</h2>
${ws.length ? `<div class="scroll"><table class="vt"><thead><tr><th>Link</th><th>Provider</th><th>Mode</th><th class="n">Speed</th><th>WAN address</th><th>Status</th><th></th></tr></thead><tbody>${ws.map((l, i) => { const p = wanPeer(S, l); const wa = wanAddr(S, l); const up = wanUp(S, ctx, l); return `<tr><td><b>WAN${i + 1}</b>${i === 0 ? ' <small>primary</small>' : ''}</td><td>${esc(p ? p.name : '?')} <small>${esc(p && p.label || '')}</small></td><td>${p && p.type === 'isp' ? selectH('wm' + l.id, `data-b="devices.@${p.id}.ispMode"`, [['bridge', 'Bridge'], ['router', 'Router (double NAT)']], p.ispMode) : 'Direct'}</td><td class="n">${p && p.mbps ? p.mbps + ' Mbps' : ''}</td><td class="mono">${wa.ip}</td><td>${up ? pill('ok', 'Up') : pill('bad', 'Down')}</td><td><label class="chk"><input type="checkbox" id="wo${l.id}" data-c="wanDown" data-id="${l.id}" ${S.routing.wanDown.includes(l.id) ? 'checked' : ''}> Simulate outage</label>${i > 0 ? ` <button data-a="primaryWan" data-id="${l.id}">Make primary</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>` : '<p class="status warn">No WAN yet: cable an ISP router to the firewall on the Topology tab.</p>'}
<div class="two">${field('With two WAN links', selectH('wmode', 'data-b="routing.wanMode"', [['failover', 'Failover (backup takes over)'], ['balance', 'Load balance'], ['single', 'Use WAN1 only']], S.routing.wanMode))}<label class="chk strong"><input type="checkbox" id="natT" data-b="routing.nat" ${S.routing.nat ? 'checked' : ''}> NAT (masquerade) private addresses on the WAN</label></div></section>
<section class="block panel"><h2>Routing table</h2><p class="sub">Most specific (longest prefix) wins; the default route catches everything else.</p>
<div class="scroll"><table class="vt rtab"><thead><tr><th>Destination</th><th>Type</th><th>Next hop</th><th>Interface</th><th></th></tr></thead><tbody>${rt.map(r => `<tr><td class="mono">${esc(r.dest)}</td><td>${pill(r.kind === 'connected' ? 'idle' : r.kind === 'static' ? 'info' : 'ok', r.kind)}</td><td>${esc(r.via)}${r.desc ? `<small>${esc(r.desc)}</small>` : ''}</td><td>${esc(r.iface)}</td><td>${r.kind === 'static' ? `<button class="ghost" data-a="delStatic" data-id="${r.id}">Delete</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
<div class="inl addx"><input id="stDest" class="mono" placeholder="10.2.0.0/16" aria-label="Destination">${selectH('stVia', 'aria-label="Next hop"', via, branches.length ? 'vpn:' + branches[0].id : 'wan')}<input id="stDesc" placeholder="Description" maxlength="60"><button data-a="addStatic">Add static route</button></div>
${S.routing.mode === 'l3' ? `<h3>Core switch table</h3><div class="scroll"><table class="vt"><tbody>${coreTable(S).map(r => `<tr><td class="mono">${esc(r.dest)}</td><td>${r.kind}</td><td>${esc(r.via)}</td><td>${esc(r.iface)}</td></tr>`).join('')}</tbody></table></div>` : ''}
<h3>Route lookup</h3><div class="inl"><input id="lkIp" class="mono" value="${esc(UI.sub.lookup)}" data-i="lookup" aria-label="IP address to look up"><span id="lkOut">${lk}</span></div></section></div>`;
};

// ---------- FIREWALL ----------
VIEWS.firewall = () => {
  const fw = S.firewall; const sh = shadows(S); const mf = fw.mgmtFrom;
  const rows = fw.rules.map((r, i) => {
    const s = sh[r.id];
    return `<tr class="${r.on ? '' : 'disabled'}${s ? ' shadow' : ''}"><td class="n">${i + 1}</td><td><input type="checkbox" id="ron${r.id}" data-b="firewall.rules.@${r.id}.on" ${r.on ? 'checked' : ''} aria-label="Enabled"></td>
<td><b>${esc(r.name)}</b>${s ? `<small class="warnt">${s.same ? 'Redundant' : 'Never matches'}: rule ${s.idx} catches this traffic first</small>` : ''}</td>
<td>${pill(r.action === 'allow' ? 'ok' : 'bad', r.action === 'allow' ? 'Allow' : r.action === 'reject' ? 'Reject' : 'Block')}</td><td>${esc(selText(S, r.src))}</td><td>${esc(selText(S, r.dst))}</td><td>${esc(svcText(r))}</td><td>${r.log ? 'Log' : ''}</td><td class="n">${S.hits[r.id] || ''}</td>
<td class="acts"><button class="ghost" data-a="ruleMove" data-id="${r.id}" data-v="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">Up</button><button class="ghost" data-a="ruleMove" data-id="${r.id}" data-v="1" ${i === fw.rules.length - 1 ? 'disabled' : ''} aria-label="Move down">Down</button><button class="ghost" data-a="ruleEdit" data-id="${r.id}">Edit</button><button class="ghost" data-a="ruleDel" data-id="${r.id}">Delete</button></td></tr>`;
  }).join('');
  return `<div class="page">
<section class="block two-col"><div class="panel"><h2>Default policies</h2>
${field('Internal networks to the Internet', selectH('dOut', 'data-b="firewall.defaultOutbound"', [['allow', 'Allow'], ['block', 'Block']], fw.defaultOutbound))}
${field('Between VLANs (inter-VLAN)', selectH('dInter', 'data-b="firewall.defaultInterVlan"', [['allow', 'Allow (vendor default)'], ['deny', 'Block (recommended)']], fw.defaultInterVlan), 'Block by default, then allow only what each team needs.')}
<p class="kv"><span>Internet to internal</span><b>Always blocked unless a rule allows it</b></p></div>
<div class="panel"><h2>Security services</h2>
${field('Intrusion prevention (IPS)', selectH('ips', 'data-b="firewall.ips"', [['off', 'Off'], ['detect', 'Detect and alert'], ['prevent', 'Prevent (block)']], fw.ips))}
<label class="chk"><input type="checkbox" id="dnsF" data-b="firewall.dnsFilter" ${fw.dnsFilter ? 'checked' : ''}> DNS and content filtering</label>
<label class="chk"><input type="checkbox" id="geoF" data-b="firewall.geo" ${fw.geo ? 'checked' : ''}> Geo-IP blocking on inbound traffic</label>
<span class="f"><span>Gateway admin allowed from</span><span class="tags"><label class="chk"><input type="checkbox" id="mfAll" data-c="mgmtAll" ${mf === 'all' ? 'checked' : ''}> Every VLAN</label>${S.vlans.map(v => `<label class="chk"><input type="checkbox" id="mf${v.id}" data-c="mgmtV" data-v="${v.id}" ${mf !== 'all' && mf.map(Number).includes(v.id) ? 'checked' : ''} ${mf === 'all' ? 'disabled' : ''}> <i class="sw" style="background:${v.col}"></i>${v.id} ${esc(v.name)}</label>`).join('')}</span></span></div></section>
<section class="block panel"><h2>Policy matrix</h2><p class="sub">What can reach what, with every rule, default, isolation setting${S.routing.mode === 'l3' ? ' and core switch ACL' : ''} applied.</p>${matrixHTML()}</section>
<section class="block panel"><div class="bhead"><h2>Rules</h2><div class="row gap"><button data-a="ruleNew" class="primary">Add rule</button><button data-a="baseline">Add best-practice baseline</button>${fw.rules.length ? '<button data-a="rulesClear" class="ghost">Clear all</button>' : ''}</div></div>
<p class="sub">Read top to bottom: the first match wins. Hits count how many of your traces each rule decided.</p>
${fw.rules.length ? `<div class="scroll"><table class="vt rules"><thead><tr><th class="n">#</th><th>On</th><th>Name</th><th>Action</th><th>Source</th><th>Destination</th><th>Service</th><th>Log</th><th class="n">Hits</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p class="muted">No custom rules. Everything follows the default policies below.</p>'}
<h3>System rules (after your rules)</h3><ol class="sys"><li>Established and related return traffic is allowed (stateful firewall).</li><li>DNS, DHCP and NTP from any VLAN to the gateway are allowed.</li><li>Network isolation: ${S.vlans.filter(v => v.isolate).map(v => `VLAN ${v.id}`).join(', ') || 'none'} blocked from other local networks.</li><li>Gateway admin: ${mf === 'all' ? 'every VLAN' : mf.map(x => 'VLAN ' + x).join(', ')}.</li><li>Default inter-VLAN: ${fw.defaultInterVlan === 'deny' ? 'block' : 'allow'}. Default outbound: ${fw.defaultOutbound}. Inbound from the Internet: block.</li></ol></section></div>`;
};
function selOpts(forDst) {
  const list = [['any', 'Any'], ['internal', 'Private networks (RFC1918, all VLANs and VPN sites)'], ['internet', 'Internet']];
  if (S.devices.some(d => d.type === 'branch')) list.push(['vpn', 'VPN sites']);
  if (forDst) list.push(['gateway', 'Gateway itself (admin)']);
  for (const v of S.vlans) list.push(['vlan:' + v.id, `VLAN ${v.id} ${v.name}`]);
  for (const d of S.devices.filter(x => isEp(x.type))) list.push(['dev:' + d.id, `Device: ${d.name}`]);
  return list;
}
MODALS.rule = m => {
  const r = m.rule;
  return `<h2 id="dlgTitle">${m.isNew ? 'Add rule' : 'Edit rule'}</h2>
${field('Name', `<input id="rName" value="${esc(r.name)}" maxlength="60" placeholder="Staff to file server (SMB)">`, 'Say what it is for, not just what it does.')}
<div class="two">${field('Action', selectH('rAct', '', [['allow', 'Allow'], ['block', 'Block (drop silently)'], ['reject', 'Reject (send refusal)']], r.action))}${field('Service', selectH('rSvc', 'data-c="rSvc"', SERVICES.map(x => [x.id, x.label]), r.svc))}</div>
<div class="two" id="rCustom" ${r.svc === 'custom' ? '' : 'hidden'}>${field('Protocol', selectH('rProto', '', [['tcp', 'TCP'], ['udp', 'UDP'], ['tcpudp', 'TCP and UDP'], ['icmp', 'ICMP']], r.cproto || 'tcp'))}${field('Ports', `<input id="rPorts" class="mono" value="${esc(r.cports || '')}" placeholder="8080 or 8000-8100, 9000">`)}</div>
${field('Source', selectH('rSrc', '', selOpts(false), r.src))}${field('Destination', selectH('rDst', '', selOpts(true), r.dst))}
<div class="two">${m.isNew ? field('Position', selectH('rPos', '', [['top', 'Top of the list'], ['bottom', 'Bottom of the list']], 'top')) : '<span></span>'}<label class="chk"><input type="checkbox" id="rLog" ${r.log ? 'checked' : ''}> Log matches</label></div>
<div class="row gap end"><button data-a="modalClose" class="ghost">Cancel</button><button data-a="ruleSave" class="primary">${m.isNew ? 'Add rule' : 'Save rule'}</button></div>`;
};

// ---------- SIMULATE ----------
VIEWS.simulate = () => {
  const eps = S.devices.filter(d => isEp(d.type)); const brs = S.devices.filter(d => d.type === 'branch');
  if (!UI.tf.src || (!dev(S, UI.tf.src) && UI.tf.src !== 'internet')) UI.tf.src = eps[0] ? eps[0].id : 'internet';
  const srcOpts = eps.map(d => [d.id, d.name]).concat([['internet', 'Internet (inbound attacker)']]).concat(brs.map(b => [b.id, b.name + ' (via VPN)']));
  const dstOpts = [['internet', 'Internet (public website)'], ['gateway', 'Gateway admin page']].concat(eps.map(d => [d.id, d.name])).concat(brs.map(b => [b.id, b.name + ' (via VPN)']));
  const t = UI.trace; const objs = getObjs().filter(x => x.o.t === 'path');
  const vtxt = { allowed: 'Allowed', blocked: 'Blocked', failed: 'Failed' };
  const steps = t ? t.res.steps.map((x, i) => `<li class="${x.s}"><span class="n">${i + 1}</span><div><b>${esc(x.t)}</b>${x.d ? `<p>${esc(x.d)}</p>` : ''}${x.pkt ? `<div class="pkt">${Object.entries(x.pkt).filter(e => e[1] !== '' && e[1] != null).map(([k, v]) => `<code>${{ smac: 'src MAC', dmac: 'dst MAC', vlan: '802.1Q', sip: 'src IP', dip: 'dst IP', ttl: 'TTL', proto: 'proto' }[k]} ${esc(v)}</code>`).join('')}</div>` : ''}</div></li>`).join('') : '';
  // failure drill
  const fails = UI.simFail.filter(id => dev(S, id));
  let drill = '';
  if (fails.length || UI.simWan) {
    const c = mkCtx(S, { failed: fails, wanDown: UI.simWan ? ['primary'] : [] }); const base = mkCtx(S);
    const lost = eps.filter(d => epStatus(S, base, d).online && !epStatus(S, c, d).online);
    const inet = !!activeWan(S, c);
    drill = `<p class="status ${lost.length || !inet ? 'bad' : 'ok'}">${lost.reduce((a, d) => a + qtyOf(d), 0)} device(s) lose their connection. Internet: ${inet ? 'still up' : 'down'}.</p>${lost.length ? `<ul class="mini">${lost.map(d => `<li>${esc(d.name)} <small>${esc(epStatus(S, c, d).issues[0])}</small></li>`).join('')}</ul>` : ''}`;
  }
  const infra = S.devices.filter(d => ['gateway', 'switch', 'ap', 'isp'].includes(d.type));
  const b = UI.blast;
  return `<div class="page sim">
<section class="panel simform"><h2>Packet tracer</h2>
${field('From', selectH('tfSrc', 'data-c="tf" data-k="src"', srcOpts, UI.tf.src))}
${field('To', selectH('tfDst', 'data-c="tf" data-k="dst"', dstOpts, UI.tf.dst))}
${field('Service', selectH('tfSvc', 'data-c="tf" data-k="svc"', SERVICES.filter(x => x.id !== 'any' && x.id !== 'web').map(x => [x.id, x.label]), UI.tf.svc))}
${UI.tf.svc === 'custom' ? `<div class="two">${field('Protocol', selectH('tfProto', 'data-c="tf" data-k="proto"', [['tcp', 'TCP'], ['udp', 'UDP'], ['icmp', 'ICMP']], UI.tf.proto))}${field('Port', `<input id="tfPort" type="number" min="1" max="65535" value="${UI.tf.port}" data-c="tf" data-k="port">`)}</div>` : ''}
<button class="primary wide" data-a="runTrace">Send the packet</button>
${objs.length ? `<h3>Mission path tests</h3><div class="chips">${objs.map((x, i) => `<button data-a="runObj" data-i="${i}" class="${x.r.pass ? 'okc' : 'noc'}">${esc(x.o.text)}</button>`).join('')}</div>` : ''}
<h3>Blast radius</h3><p class="muted">If this device were compromised, what could it reach?</p>
<div class="inl">${selectH('blSrc', '', eps.map(d => [d.id, d.name]), UI.blastSrc)}<button data-a="runBlast">Check</button></div>
${b && dev(S, b.src) ? `<div class="blast"><p><b>${esc(dev(S, b.src).name)}</b> can reach ${b.r.res.length} other device group(s)${b.r.inet ? ', the Internet' : ''}${b.r.gw.length ? ', and the gateway admin page' : ''}.</p><ul class="mini">${b.r.res.map(x => `<li>${esc(x.dev.name)} <small>${x.svcs.map(id => SVC[id].label.split(' (')[0]).join(', ')}</small></li>`).join('') || '<li>Nothing internal. Well contained.</li>'}</ul></div>` : ''}
<h3>Failure drill</h3><p class="muted">Pull the plug on kit and see who loses service.</p>
<div class="tags">${infra.map(d => `<label class="chk"><input type="checkbox" id="fd${d.id}" data-c="simFail" data-id="${d.id}" ${fails.includes(d.id) ? 'checked' : ''}> ${esc(d.name)}</label>`).join('')}<label class="chk"><input type="checkbox" id="fdWan" data-c="simWan" ${UI.simWan ? 'checked' : ''}> Primary WAN outage</label></div>${drill}
</section>
<section class="panel simview">${t ? `<div class="verdict ${t.res.verdict}"><b>${vtxt[t.res.verdict]}</b><span>${esc(t.label)}</span><small>${esc(t.res.why)}</small></div>` : '<div class="verdict idle"><b>Ready</b><span>Pick a source, a destination and a service, then send the packet.</span></div>'}
<div class="fig"><svg id="simSvg" role="img" aria-label="Topology with the traced path highlighted"></svg></div>
${t ? `<ol class="steps">${steps}</ol>` : `<p class="muted">The tracer walks the packet hop by hop: Wi-Fi or switch port, VLAN tagging on each trunk, DHCP and ARP, the routing table, every firewall rule in order, NAT, and delivery. Matching rules get a hit counter.</p>`}</section></div>`;
};
AFTER.simulate = () => { mountSim(); if (UI.trace && UI.trace.fresh) { UI.trace.fresh = false; animatePacket('simSvg'); } };

// ---------- REVIEW ----------
VIEWS.review = () => {
  const au = getAudit(); const objs = getObjs(); const sp = memo('spof', () => spof(S));
  const catNames = { seg: 'Segmentation', addr: 'Addressing', fw: 'Firewall', wifi: 'Wi-Fi', sw: 'Switching and power', rt: 'Routing and WAN', ops: 'Operations' };
  const verdict = au.ready ? 'Ready to deploy' : au.crit ? 'Not ready: critical issues' : 'Nearly there';
  const F = au.findings.filter(f => UI.ffilter === 'all' || f.sev === UI.ffilter);
  return `<div class="page">
<section class="hero panel"><div class="ring big" style="--p:${au.score}" data-lvl="${au.ready ? 'ok' : au.crit ? 'bad' : 'warn'}"><span>${au.score}</span></div>
<div class="hcopy"><h1>${verdict}</h1><p>${au.crit} critical, ${au.findings.filter(f => f.sev === 'warn').length} warnings, ${au.findings.filter(f => f.sev === 'info').length} advice. ${Math.round(au.coverage * 100)}% of end devices online${au.coverage < 1 ? ', and the score is scaled down until everything is connected' : ''}.</p>
<div class="cats">${Object.keys(au.cats).map(k => { const c = au.cats[k]; const p = c[1] ? Math.round(c[0] / c[1] * 100) : 100; return `<div class="cat"><span>${catNames[k]}</span><span class="cbar"><i style="width:${p}%" class="${p >= 85 ? 'ok' : p >= 60 ? 'warn' : 'bad'}"></i></span><b>${p}%</b></div>`; }).join('')}</div></div></section>
${objs.length ? `<section class="block panel"><h2>Objectives ${objs.filter(x => x.r.pass).length} of ${objs.length}</h2><ul class="objs wide">${objs.map(x => `<li class="${x.r.pass ? 'ok' : 'no'}"><b>${esc(x.o.text)}</b><small>${esc(x.r.detail)}</small></li>`).join('')}</ul></section>` : ''}
<section class="block panel"><div class="bhead"><h2>Findings</h2><div class="seg">${[['all', 'All'], ['crit', 'Critical'], ['warn', 'Warnings'], ['info', 'Advice']].map(([k, l]) => `<button data-a="ffilter" data-v="${k}" class="${UI.ffilter === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
${F.length ? `<ul class="findings">${F.map(f => `<li class="${f.sev}">${pill(f.sev, sevLabel[f.sev])}<div><b>${esc(f.title)}</b><p>${esc(f.detail)}</p></div><button data-a="tab" data-t="${f.tab}">Fix</button></li>`).join('')}</ul>` : '<p class="status ok">Nothing to report here.</p>'}</section>
<section class="block two-col"><div class="panel"><h2>Single points of failure</h2>${sp.length ? `<div class="scroll"><table class="vt"><thead><tr><th>If this fails</th><th class="n">Devices offline</th><th>Internet</th></tr></thead><tbody>${sp.map(r => `<tr><td>${esc(r.dev.name)} <small>${esc(T(r.dev.type).label)}</small></td><td class="n">${r.n}</td><td>${r.inet ? pill('bad', 'Lost') : pill('ok', 'Up')}</td></tr>`).join('')}</tbody></table></div><p class="muted">Tell the client which failures take what down, and what spares or support cover each one.</p>` : '<p class="muted">Nothing is online yet.</p>'}</div>
<div class="panel"><h2>Implementation checklist</h2>${CHECKLIST.map(([k, l]) => `<label class="chk row"><input type="checkbox" id="ck-${k}" data-b="checklist.${k}" ${S.checklist[k] ? 'checked' : ''}> ${esc(l)}</label>`).join('')}</div></section>
<section class="block panel"><h2>Hand over</h2><p class="sub">Give the client and your team the as-built pack: diagram, IPAM, VLANs and SSIDs, port map, rules with reasons, routing, kit list and open findings.</p>
<div class="row gap wrap"><button class="primary" data-a="packDl" data-needs-dl ${Cloud.dl ? '' : 'hidden'}>Download design pack (HTML)</button><button data-a="packCopy">Copy summary (Markdown)</button><button data-a="svgDl" data-needs-dl ${Cloud.dl ? '' : 'hidden'}>Download diagram (SVG)</button><button data-a="jsonDl">Export design file (JSON)</button><button data-a="importOpen" class="ghost">Import a design</button></div></section></div>`;
};

// ---------- ACADEMY ----------
VIEWS.academy = () => {
  const passed = MODULES.filter(m => P.modules[m.id] && P.modules[m.id].score === P.modules[m.id].total).length;
  const mods = MODULES.map((m, i) => { const pr = P.modules[m.id]; const st = !pr ? 'Not started' : pr.score === pr.total ? 'Passed' : `${pr.score} of ${pr.total}`; return `<button class="mod${UI.module === m.id ? ' on' : ''}" data-a="openMod" data-id="${m.id}"><span class="mn">${i + 1}</span><span><b>${esc(m.title)}</b><small>${m.mins} min, ${st}</small></span>${pr && pr.score === pr.total ? pill('ok', 'Passed') : ''}</button>`; }).join('');
  let reader = '';
  const m = MODULES.find(x => x.id === UI.module);
  if (m) {
    const q = UI.quiz[m.id] || { a: {}, done: false };
    reader = `<section class="block panel reader"><small>Module ${MODULES.indexOf(m) + 1} of ${MODULES.length}</small><h2>${esc(m.title)}</h2><p class="lede">${esc(m.intro)}</p><ul class="points">${m.points.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
<h3>Check your understanding</h3>${m.quiz.map((x, qi) => `<fieldset class="quiz"><legend>${qi + 1}. ${esc(x.q)}</legend>${x.o.map((o, oi) => { const chosen = q.a[qi] === oi; const cls = q.done ? (oi === x.a ? 'right' : chosen ? 'wrong' : '') : chosen ? 'chosen' : ''; return `<button class="qo ${cls}" data-a="qa" data-m="${m.id}" data-q="${qi}" data-o="${oi}" ${q.done ? 'disabled' : ''} aria-pressed="${chosen}">${esc(o)}</button>`; }).join('')}${q.done ? `<p class="why">${esc(x.why)}</p>` : ''}</fieldset>`).join('')}
<div class="row gap">${q.done ? `<p class="status ${q.score === m.quiz.length ? 'ok' : 'warn'}">You scored ${q.score} of ${m.quiz.length}.</p><button data-a="qretry" data-m="${m.id}">Try again</button>${MODULES.indexOf(m) < MODULES.length - 1 ? `<button class="primary" data-a="openMod" data-id="${MODULES[MODULES.indexOf(m) + 1].id}">Next module</button>` : ''}` : `<button class="primary" data-a="qsubmit" data-m="${m.id}" ${Object.keys(q.a).length < m.quiz.length ? 'disabled' : ''}>Check answers</button>`}</div></section>`;
  }
  const sc = (() => { const c = parseCidr(UI.sub.calc); if (!c) return '<p class="muted">Enter a subnet like 10.1.20.0/24</p>'; return `<dl class="calc"><div><dt>Network</dt><dd class="mono">${intToIp(c.net)}/${c.prefix}</dd></div><div><dt>Mask</dt><dd class="mono">${maskOf(c.prefix)}</dd></div><div><dt>Usable hosts</dt><dd>${hostsOf(c).toLocaleString('en-GB')}</dd></div><div><dt>First host</dt><dd class="mono">${c.prefix >= 31 ? intToIp(c.net) : intToIp(c.net + 1)}</dd></div><div><dt>Last host</dt><dd class="mono">${c.prefix >= 31 ? intToIp(c.bcast) : intToIp(c.bcast - 1)}</dd></div><div><dt>Broadcast</dt><dd class="mono">${intToIp(c.bcast)}</dd></div></dl>${c.aligned ? '' : `<p class="status warn">${esc(UI.sub.calc)} is not on a network boundary; the network is ${c.str}.</p>`}`; })();
  const missionsDone = Object.keys(P.missions).length, chDone = Object.keys(P.challenges).length;
  let team = '';
  if (Cloud.ready) {
    const rows = Cloud.team.slice().sort((a, b) => (b.modules || []).length - (a.modules || []).length);
    team = `<p class="muted">${Cloud.teamState === 'slow' ? 'The team board cannot be reached yet.' : Cloud.teamState === 'error' ? 'The team board is unavailable right now.' : `Everyone who opens this lab and works through it appears here.${Cloud.teamWrite ? '' : ' Your own progress cannot post because you have view-only access.'}`}</p>${rows.length ? `<div class="scroll"><table class="vt team"><thead><tr><th>Engineer</th><th>Modules</th><th>Missions</th><th class="n">Challenges</th><th>Ready</th></tr></thead><tbody>${rows.map(r => { const mods = (r.modules || []).length; const ms = r.missions || {}; const done = Object.keys(ms).filter(k => missionById(k)); const reps = done.filter(k => missionById(k).kind === 'repair').length; const best = done.length ? `${done.length} of ${MISSIONS.length} (${reps} repair${reps === 1 ? '' : 's'}), best ${Math.max(...done.map(k => ms[k] || 0))}` : ''; const ready = mods === MODULES.length && done.length >= 5 && reps >= 1 && (r.challenges || []).length >= 3; return `<tr><td class="who" data-uid="${esc(r.id)}">Someone</td><td>${mods} of ${MODULES.length} ${meter(mods, MODULES.length, 2)}</td><td>${esc(best) || '<span class="muted">None yet</span>'}</td><td class="n">${(r.challenges || []).length}</td><td>${ready ? pill('ok', 'Ready') : pill('idle', 'Training')}</td></tr>`; }).join('')}</tbody></table></div><p class="muted">Ready means all modules passed, five missions completed (at least one repair) and three fault-finding tickets solved.</p>` : `<p class="muted">${Cloud.teamState === 'loading' ? 'Loading…' : 'Nobody has posted progress yet.'}</p>`}`;
  } else team = `<p class="muted">${Cloud.standalone ? 'The shared team board needs the hosted version of the lab, published as a Claude artifact that colleagues open while signed in. In this copy, progress is saved in this browser.' : 'The shared team board lights up when this lab is opened as a published artifact by signed-in colleagues. Progress below is saved in this browser.'}</p>`;
  return `<div class="page acad">
<section class="block panel"><div class="bhead"><h2>Training path</h2><span class="muted">${passed} of ${MODULES.length} modules passed, ${missionsDone} missions completed, ${chDone} challenges solved</span></div>${meter(passed, MODULES.length, 2)}
<div class="mods">${mods}</div></section>${reader}
<section class="block two-col"><div class="panel"><h2>Subnet calculator</h2>${field('Subnet (CIDR)', `<input id="subCalc" class="mono" value="${esc(UI.sub.calc)}" data-i="subcalc">`)}<div id="calcOut">${sc}</div>
<h3>Cheat sheet</h3><div class="scroll"><table class="vt"><thead><tr><th>Prefix</th><th>Mask</th><th class="n">Hosts</th></tr></thead><tbody>${[22, 23, 24, 25, 26, 27, 28, 29, 30].map(p => `<tr><td class="mono">/${p}</td><td class="mono">${maskOf(p)}</td><td class="n">${(2 ** (32 - p) - 2).toLocaleString('en-GB')}</td></tr>`).join('')}</tbody></table></div></div>
<div class="panel"><h2>Common ports</h2><div class="scroll"><table class="vt"><tbody>${SERVICES.filter(x => x.ports).map(x => `<tr><td>${esc(x.label.split(' (')[0].split(', ')[x.label.indexOf(',') > -1 ? 1 : 0])}</td><td class="mono">${x.proto === 'tcpudp' ? 'TCP/UDP' : x.proto.toUpperCase()} ${x.ports.map(p => p[0] === p[1] ? p[0] : p[0] + '-' + p[1]).join(', ')}</td></tr>`).join('')}</tbody></table></div>
<h3>PoE at a glance</h3><div class="scroll"><table class="vt"><thead><tr><th>Standard</th><th class="n">At the port</th><th class="n">At the device</th></tr></thead><tbody><tr><td>PoE, 802.3af</td><td class="n">15.4 W</td><td class="n">12.95 W</td></tr><tr><td>PoE+, 802.3at</td><td class="n">30 W</td><td class="n">25.5 W</td></tr><tr><td>PoE++ Type 3, 802.3bt</td><td class="n">60 W</td><td class="n">51 W</td></tr><tr><td>PoE++ Type 4, 802.3bt</td><td class="n">90 to 100 W</td><td class="n">71 W</td></tr></tbody></table></div></div></section>
<section class="block panel"><h2>Team readiness</h2>${team}</section></div>`;
};
AFTER.academy = () => {
  if (!Cloud.user || !Cloud.team.length) return;
  const ids = Cloud.team.map(r => r.id);
  Cloud.user.profiles(ids).then(ps => { for (const td of $$('td.who')) { const p = ps[td.dataset.uid]; td.textContent = (p && p.name) || 'Someone'; if (p && p.isMe) td.textContent += ' (you)'; } }).catch(() => {});
};
AFTER.equipment = () => {}; AFTER.vlans = () => {}; AFTER.routing = () => {}; AFTER.firewall = () => {}; AFTER.review = () => {};

// ---------- MODALS ----------
MODALS.confirm = m => `<h2 id="dlgTitle">${esc(m.title)}</h2><p>${esc(m.text)}</p><div class="row gap end"><button data-a="modalClose" class="ghost">Cancel</button><button data-a="modalOk" class="${m.danger ? 'danger' : 'primary'}">${esc(m.ok)}</button></div>`;
MODALS.text = m => `<h2 id="dlgTitle">${esc(m.title)}</h2>${m.note ? `<p class="muted">${esc(m.note)}</p>` : ''}<textarea id="mText" class="mono" rows="14" readonly>${esc(m.text)}</textarea><div class="row gap end"><button data-a="modalClose" class="ghost">Close</button><button data-a="mCopy" class="primary">Copy</button></div>`;
MODALS.import = () => `<h2 id="dlgTitle">Import a design</h2><p class="muted">Choose a Network Lab .json file, or paste its contents.</p><input type="file" id="impFile" accept=".json,application/json" data-c="impFile"><textarea id="impText" class="mono" rows="10" placeholder="Paste design JSON here"></textarea><div class="row gap end"><button data-a="modalClose" class="ghost">Cancel</button><button data-a="impLoad" class="primary">Load design</button></div>`;

// ---------- export builders ----------
const LIGHT = { bg: '#ffffff', bg3: '#e6eff1', card: '#ffffff', line: '#c9d8db', ink: '#0b1f22', mute: '#5b6f73', brand: '#0f7c8b', acc: '#ff5c39', ok: '#15803d', warn: '#b45309', bad: '#dc2626', trunk: '#5b6f73', wan: '#c2410c', vpn: '#7c3aed', note: '#fff3b0', noteedge: '#e5c94a' };
function exportSVG() {
  const bb = bbox(S); const pad = 30;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${bb.x - pad} ${bb.y - pad} ${bb.w + pad * 2} ${bb.h + pad * 2}" width="${Math.round(bb.w + pad * 2)}" height="${Math.round(bb.h + pad * 2)}" font-family="Inter, Arial, sans-serif"><style>.tnm{font-size:13px;font-weight:600}.tsub{font-size:11.5px}.llab,.plab{font-size:10.5px;paint-order:stroke;stroke-width:4px}.ntext{font-size:12px}</style><rect x="${bb.x - pad}" y="${bb.y - pad}" width="${bb.w + pad * 2}" height="${bb.h + pad * 2}" fill="#ffffff"/>${topoSVG(S, { pal: LIGHT, status: getStatus(), labels: true, readonly: true }).replace(/<line id="cableTemp"[^>]*\/>/, '')}</svg>`;
}
function designMarkdown() {
  const au = getAudit(); const rows = (h, list) => `| ${h.join(' | ')} |\n| ${h.map(() => '---').join(' | ')} |\n` + list.map(r => `| ${r.join(' | ')} |`).join('\n');
  const ctx = mkCtx(S);
  return `# ${S.meta.name}\n\nScore ${au.score}/100, ${au.ready ? 'ready to deploy' : `${au.crit} critical issue(s) open`}.\n\n## VLANs\n\n${rows(['VLAN', 'Name', 'Subnet', 'Gateway', 'DHCP'], S.vlans.map(v => [v.id, v.name, v.subnet, v.gw, v.dhcp ? `${v.start} to ${v.end}` : 'off']))}\n\n## Wi-Fi\n\n${rows(['SSID', 'VLAN', 'Security', 'Isolation'], S.ssids.map(x => [x.name, x.vlan, SEC[x.sec].label, x.iso ? 'on' : 'off']))}\n\n## Devices\n\n${rows(['Device', 'Qty', 'Connected to', 'VLAN', 'Address'], S.devices.filter(d => isEp(d.type)).map(d => { const st = epStatus(S, ctx, d); const at = st.attach; return [d.name, qtyOf(d), at ? at.peer.name + (at.wireless ? ' (Wi-Fi)' : ' port ' + portsText(S, at.peer, at.link.ports[at.peer.id])) : 'not connected', st.vlan == null ? '' : st.vlan, st.ip || '']; }))}\n\n## Firewall rules\n\n${rows(['#', 'Name', 'Action', 'Source', 'Destination', 'Service'], S.firewall.rules.map((r, i) => [i + 1, r.name, r.action, selText(S, r.src), selText(S, r.dst), svcText(r)]))}\n\nDefault inter-VLAN: ${S.firewall.defaultInterVlan}. IPS: ${S.firewall.ips}. Admin from: ${S.firewall.mgmtFrom === 'all' ? 'every VLAN' : S.firewall.mgmtFrom.join(', ')}.\n\n## Routing\n\n${rows(['Destination', 'Type', 'Via'], routingTable(S).map(r => [r.dest, r.kind, r.via]))}\n\n## Open findings\n\n${au.findings.map(f => `- **${sevLabel[f.sev]}:** ${f.title}. ${f.detail}`).join('\n') || 'None'}\n`;
}
function designPack() {
  const au = getAudit(); const ctx = mkCtx(S); const b = bom(S);
  const t = (h, list) => `<table><thead><tr>${h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${list.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const ports = S.devices.filter(d => isBridge(d.type)).map(sw => `<h3>${esc(sw.name)} (${esc((model(sw.model) || {}).code || '')})</h3>` + t(['Port', 'Connected to', 'Profile'], linksOf(S, sw.id).filter(l => l.ports && l.ports[sw.id]).sort((a, c) => a.ports[sw.id][0] - c.ports[sw.id][0]).map(l => [portsText(S, sw, l.ports[sw.id]), dev(S, peerOf(l, sw.id)).name, l.kind === 'wan' ? 'WAN' : linkLabel(S, l)]))).join('');
  return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(S.meta.name)} design pack</title><style>body{font:15px/1.5 Inter,Arial,sans-serif;color:#0b1f22;margin:0;padding:32px;max-width:1100px}h1{font-size:30px;margin:0 0 4px}h2{font-size:20px;margin:32px 0 8px;border-bottom:2px solid #0f7c8b;padding-bottom:4px}h3{font-size:16px;margin:18px 0 6px}table{border-collapse:collapse;width:100%;margin:6px 0 14px;font-size:13.5px}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #d7e3e5;vertical-align:top}th{background:#eef5f6}.sub{color:#506569}.fig{border:1px solid #d7e3e5;border-radius:8px;padding:8px;overflow:auto}.fig svg{max-width:100%;height:auto}@media print{body{padding:0}}</style></head><body>
<h1>${esc(S.meta.name)}</h1><p class="sub">Design pack from the 8/24 Elite Network Lab, ${new Date().toLocaleDateString('en-GB', { dateStyle: 'long' })}. Score ${au.score}/100, ${au.ready ? 'ready to deploy' : `${au.crit} critical issue(s) open`}.</p>
<h2>Topology</h2><div class="fig">${exportSVG()}</div>
<h2>VLANs and addressing</h2>${t(['VLAN', 'Name', 'Purpose', 'Subnet', 'Gateway', 'DHCP range', 'Isolated'], S.vlans.map(v => [v.id, v.name, (ROLES[v.role] || {}).label || v.role, v.subnet, v.gw, v.dhcp ? `${v.start} to ${v.end}` : 'off', v.isolate ? 'yes' : 'no']))}
<h2>Wi-Fi</h2>${t(['SSID', 'VLAN', 'Security', 'Client isolation', 'Rate limit'], S.ssids.map(x => [x.name, x.vlan, SEC[x.sec].label, x.iso ? 'on' : 'off', x.limit ? x.limit + ' Mbps' : 'none']))}
<h2>IPAM: end devices</h2>${t(['Device', 'Qty', 'Connected to', 'VLAN', 'Address', 'Type'], S.devices.filter(d => isEp(d.type)).map(d => { const st = epStatus(S, ctx, d); const at = st.attach; return [d.name, qtyOf(d), at ? at.peer.name + (at.wireless ? ' (Wi-Fi)' : ' port ' + portsText(S, at.peer, at.link.ports[at.peer.id])) : 'not connected', st.vlan == null ? '' : st.vlan, st.ip ? st.ip + (qtyOf(d) > 1 ? ' and up' : '') : '', st.ipSrc || d.ipMode]; }))}
<h2>Switch port map</h2>${ports}
<h2>Firewall</h2><p>Default inter-VLAN: ${esc(S.firewall.defaultInterVlan)}. Outbound: ${esc(S.firewall.defaultOutbound)}. IPS: ${esc(S.firewall.ips)}. DNS filtering: ${S.firewall.dnsFilter ? 'on' : 'off'}. Gateway admin from: ${esc(S.firewall.mgmtFrom === 'all' ? 'every VLAN' : S.firewall.mgmtFrom.join(', '))}.</p>${t(['#', 'Name', 'Action', 'Source', 'Destination', 'Service', 'Log'], S.firewall.rules.map((r, i) => [i + 1, r.name, r.action, selText(S, r.src), selText(S, r.dst), svcText(r), r.log ? 'yes' : '']))}
<h2>Routing and WAN</h2>${t(['Destination', 'Type', 'Via', 'Interface'], routingTable(S).map(r => [r.dest, r.kind, r.via, r.iface]))}<p>NAT: ${S.routing.nat ? 'on' : 'off'}. WAN mode: ${esc(S.routing.wanMode)}. Inter-VLAN routing on: ${S.routing.mode === 'gateway' ? 'the firewall' : 'the core switch'}.</p>
<h2>Bill of materials</h2>${t(['Item', 'Code', 'Qty', 'Unit £', 'Line £', 'Notes'], b.lines.map(l => [l.item, l.code, l.qty, l.price == null ? '' : l.price.toFixed(2), l.total == null ? '' : l.total.toFixed(2), l.note]))}${b.total ? `<p><b>Total ex VAT: £${b.total.toFixed(2)}</b></p>` : ''}
<h2>Open findings</h2>${au.findings.length ? t(['Severity', 'Finding', 'Detail'], au.findings.map(f => [sevLabel[f.sev], f.title, f.detail])) : '<p>None.</p>'}
<h2>Implementation checklist</h2>${t(['Item', 'Done'], CHECKLIST.map(([k, l]) => [l, S.checklist[k] ? 'yes' : 'no']))}
</body></html>`;
}

// ---------- ACTIONS ----------
const fname = ext => `${(S.meta.name || 'network-design').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'network-design'}.${ext}`;
Object.assign(ACT, {
  tab(el) { UI.tab = el.dataset.t; UI.pop = null; UI.menu = false; if (location.hash.slice(1) !== UI.tab) location.hash = UI.tab; render(); },
  undo() { undo(); }, redo() { redo(); },
  menu() { UI.menu = !UI.menu; renderTop(); },
  pal(el) { addFromPalette(el.dataset.t); },
  tool(el) { UI.tool = el.dataset.v; UI.cableFrom = null; render(); },
  topoMode(el) { UI.topoMode = el.dataset.v; UI.pop = null; render(); },
  tidy() { mut(s => tidy(s)); UI.fitted = false; render(); },
  fit() { const svg = $('#topo'); if (svg) { UI.view = fitBox(svg, S); applyView(svg, UI.view); } },
  zoom(el) { zoomBy(+el.dataset.v); },
  clearTrace() { UI.trace = null; render(); },
  selLink(el) { UI.sel = { k: 'link', id: el.dataset.id }; render(); },
  delSel() { if (!UI.sel) return; if (UI.sel.k === 'dev') ACT.delDev({ dataset: { id: UI.sel.id } }); else ACT.delLink({ dataset: { id: UI.sel.id } }); },
  delDev(el) { const d = dev(S, el.dataset.id); if (!d) return; mut(s => removeDevice(s, d.id)); UI.sel = null; UI.trace = null; render(); toast(`${d.name} deleted. Undo with Ctrl+Z.`); },
  delLink(el) { mut(s => { s.links = s.links.filter(l => l.id !== el.dataset.id); s.routing.wanDown = s.routing.wanDown.filter(x => x !== el.dataset.id); }); UI.sel = null; UI.trace = null; render(); },
  connectTo(el) { const t = $('#insConn'); if (!t || !t.value) { toast('Pick a device to connect to', 'warn'); return; } doConnect(el.dataset.id, t.value); },
  autoIp(el) { mut(s => { const d = dev(s, el.dataset.id); d.ip = ''; autoFixedOne(s, d); if (!d.ip) return false; }); },
  traceFrom(el) { UI.tf.src = el.dataset.id; UI.tab = 'simulate'; location.hash = 'simulate'; render(); },
  blastFrom(el) { UI.blastSrc = el.dataset.id; UI.blast = { src: el.dataset.id, r: blast(S, el.dataset.id) }; UI.tab = 'simulate'; location.hash = 'simulate'; render(); },
  openPorts(el) { UI.swSel = el.dataset.id; UI.portSel = null; UI.tab = 'vlans'; location.hash = 'vlans'; render(); },
  primaryWan(el) { mut(s => { s.routing.primaryWan = el.dataset.id; }); },
  addVpnRoute(el) { mut(s => { const b = dev(s, el.dataset.id); s.routing.statics.push({ id: uid('st'), dest: b.subnet, via: 'vpn:' + b.id, desc: 'Site-to-site VPN to ' + b.name }); }); toast('Static route added'); },
  mcell(el) { const i = +el.dataset.i, j = +el.dataset.j; UI.pop = UI.pop && UI.pop.i === i && UI.pop.j === j ? null : { i, j }; render(); },
  mxRule(el) {
    const mx = memo('matrix', () => matrix(S)); const p = UI.pop; if (!p) return;
    const src = mx.rows[p.i].src, dst = mx.zones[p.j]; const sel = z => z.k === 'vlan' ? 'vlan:' + z.vlan : z.k;
    const sname = src.label.replace(/^\d+ /, ''), dname = dst.label.replace(/^\d+ /, '');
    const v = el.dataset.v; const svcEl = $('#mxSvc');
    mut(s => {
      if (v === 'clear') { const before = s.firewall.rules.length; s.firewall.rules = s.firewall.rules.filter(r => !(r.src === sel(src) && r.dst === sel(dst))); if (s.firewall.rules.length === before) return false; return; }
      const svc = v === 'allowSvc' ? svcEl.value : 'any';
      s.firewall.rules.unshift({ id: uid('r'), on: true, name: `${v === 'block' ? 'Block' : 'Allow'} ${sname} to ${dname}${svc !== 'any' ? ` (${SVC[svc].label.split(' (')[0]})` : ''}`, action: v === 'block' ? 'block' : 'allow', src: sel(src), dst: sel(dst), svc, log: v === 'block' });
    });
  },
  startMission(el) { const m = missionById(el.dataset.id); if (!m) return; const rep = m.kind === 'repair'; confirmBox(`${rep ? 'Take on' : 'Start'} ${m.title}?`, `This replaces the current design. Save it first on the Missions tab if you want to keep it. You can still undo.${rep ? ' You will get a working network that someone has broken in several ways.' : ''}`, rep ? 'Start the repair' : 'Start mission', () => { loadState(startState(m), `${rep ? 'Repair mission' : 'Mission'} started: ${m.title}`); UI.hints = 0; UI.tab = 'brief'; location.hash = 'brief'; render(); }); },
  modelAnswer(el) { const m = missionById(el.dataset.id); if (!m) return; confirmBox(`Load the ${m.title} model answer?`, 'This replaces the current design with a complete reference build. You can undo.', 'Load model answer', () => { loadState(answerState(m), 'Model answer loaded'); UI.tab = 'topology'; location.hash = 'topology'; render(); }); },
  startChallenge(el) { const ch = CHALLENGES.find(x => x.id === el.dataset.id); confirmBox(`Take the ticket: ${ch.title}?`, 'This replaces the current design with a working network that has one fault. You can undo.', 'Take the ticket', () => { loadState(challengeState(ch), 'Ticket opened. Read it on the Brief tab.'); UI.hints = 0; UI.tab = 'brief'; render(); }); },
  hint() { UI.hints++; render(); },
  newSandbox() { const st = $('#sbStack').value, site = clamp(parseInt($('#sbSite').value, 10) || 1, 1, 250); confirmBox('Start a blank design?', 'This replaces the current design. You can undo.', 'Start blank', () => { const s = newState(); s.meta.stack = st; s.meta.site = site; s.meta.name = 'New client design'; const i = addDevice(s, 'internet', { x: 640, y: 60 }); const p = addDevice(s, 'isp', { x: 640, y: 180 }); connect(s, p.id, i.id); loadState(s, 'Blank design ready'); UI.tab = 'topology'; render(); }); },
  async saveDesign() { const n = ($('#saveName') || {}).value; await saveDesign((n || '').trim() || S.meta.name); render(); },
  openDesign(el) { confirmBox('Open this saved design?', 'It replaces the current design. You can undo.', 'Open', () => openDesign(el.dataset.id)); },
  delDesign(el) { confirmBox('Delete this saved design?', 'This cannot be undone.', 'Delete', async () => { await removeDesign(el.dataset.id); render(); }, true); },
  addModel(el) {
    const m = model(el.dataset.id); const g = gwDev(S);
    if (m.cat === 'gateway' && g) { let ok = true; mut(s => { ok = remapPorts(s, gwDev(s), m.id); if (!ok) return false; }); toast(ok ? `Firewall changed to ${m.code}` : `${m.code} has too few ports for what is cabled`, ok ? 'ok' : 'bad'); return; }
    let d; mut(s => { d = addDevice(s, m.cat, { model: m.id, x: 640, y: m.cat === 'gateway' ? 300 : m.cat === 'switch' ? 420 : 540 }); });
    UI.sel = { k: 'dev', id: d.id }; UI.tab = 'topology'; location.hash = 'topology'; render(); toast(`${d.name} (${m.code}) added`);
  },
  addKit() {
    const rec = recommend(UI.kit, S.meta.stack);
    mut(s => {
      let g = gwDev(s); const c = { x: 640, y: 300 };
      if (!g) { g = addDevice(s, 'gateway', { model: rec.gw.id, x: c.x, y: c.y }); const isp = s.devices.find(d => d.type === 'isp' && !s.links.some(l => l.kind === 'wan' && (l.a === d.id || l.b === d.id))); if (isp) connect(s, g.id, isp.id); }
      const sws = []; if (rec.sw) for (let i = 0; i < rec.sw.n; i++) { const sw = addDevice(s, 'switch', { model: rec.sw.model.id, x: c.x - 120 + i * 200, y: c.y + 120 }); sws.push(sw); connect(s, sw.id, i === 0 ? g.id : sws[0].id); }
      for (let i = 0; i < rec.aps; i++) { const a = addDevice(s, 'ap', { model: rec.apModel.id, x: c.x - 300 + i * 190, y: c.y + 240 }); if (sws.length) connect(s, a.id, sws[i % sws.length].id); }
      syncApTrunks(s); tidy(s);
    });
    UI.fitted = false; UI.tab = 'topology'; location.hash = 'topology'; render(); toast('Kit added and cabled. Now plan your VLANs and SSIDs.');
  },
  catFilter(el) { UI.catFilter = el.dataset.v; render(); },
  bomCsv() { copyText(bomCsv()); },
  bomDl() { offerFile(fname('csv').replace('.csv', '-bom.csv'), bomCsv()); },
  addExtra() { const it = ($('#exItem').value || '').trim(); const q = parseInt($('#exQty').value, 10) || 1; if (!it) { toast('Describe the extra line first', 'warn'); return; } mut(s => { s.bom.extras.push({ key: uid('x'), item: it, qty: q }); }); },
  delExtra(el) { mut(s => { s.bom.extras = s.bom.extras.filter(x => x.key !== el.dataset.k); delete s.bom.prices[el.dataset.k]; }); },
  addVlan(el) {
    const r = el.dataset.r;
    mut(s => { let id = r === 'other' ? 90 : ROLES[r].id; while (vlanOf(s, id)) id++; s.vlans.push(mkVlan(id, r === 'other' ? 'Custom ' + id : ROLES[r].label, r, s.meta.site, s)); s.vlans.sort((a, b) => a.id - b.id); if (r === 'mgmt' && s.meta.assist) for (const l of s.links) if (l.kind === 'wired' && l.mode === 'trunk' && +l.native === 1 && !isEp(dev(s, l.a).type) && !isEp(dev(s, l.b).type)) l.native = id; });
  },
  delVlan(el) { const v = vlanOf(S, el.dataset.id); confirmBox(`Delete VLAN ${v.id} ${v.name}?`, 'Ports and SSIDs on it fall back to VLAN 1, and rules that use it are removed.', 'Delete VLAN', () => mut(s => deleteVlan(s, v.id)), true); },
  scheme() { confirmBox(`Apply 10.${S.meta.site}.<vlan>.0/24 to every VLAN?`, 'Every subnet, gateway and DHCP range is rewritten, and fixed addresses are re-picked from .10 upwards.', 'Apply scheme', () => mut(s => applyScheme(s))); },
  assignPorts() {
    let n = 0;
    mut(s => { for (const d of s.devices.filter(x => isEp(x.type))) { const at = attachOf(s, d); const v = vlanByRole(s, d.role); if (!at || !v) continue; if (at.wireless) { const ss = s.ssids.find(x => +x.vlan === v.id); if (ss && at.link.ssid !== ss.id) { at.link.ssid = ss.id; n++; } } else if (at.link.mode === 'access' && +at.link.vlan !== v.id) { at.link.vlan = v.id; n++; } } if (!n) return false; syncApTrunks(s); });
    toast(n ? `${n} port or SSID assignment(s) updated` : 'Every port already matches its intended network');
  },
  swSel(el) { UI.swSel = el.dataset.id; UI.portSel = null; render(); },
  port(el) { const p = +el.dataset.p; UI.portSel = UI.portSel && UI.portSel.sw === el.dataset.sw && UI.portSel.p === p ? null : { sw: el.dataset.sw, p }; render(); },
  addSsid() { mut(s => { const v = vlanByRole(s, 'corp') || s.vlans[0]; let n = 1; while (s.ssids.some(x => x.name === 'NewSSID' + (n > 1 ? n : ''))) n++; s.ssids.push({ id: uid('s'), name: 'NewSSID' + (n > 1 ? n : ''), vlan: v.id, sec: 'wpa3', iso: false, limit: 0, bands: 'all', hidden: false }); syncApTrunks(s); }); },
  delSsid(el) { const x = S.ssids.find(y => y.id === el.dataset.id); const users = S.links.filter(l => l.kind === 'wireless' && l.ssid === x.id).length; confirmBox(`Delete SSID ${x.name}?`, users ? `${users} device group(s) are joined to it and will lose Wi-Fi.` : 'Nothing is joined to it.', 'Delete SSID', () => mut(s => { s.ssids = s.ssids.filter(y => y.id !== x.id); s.links = s.links.filter(l => !(l.kind === 'wireless' && l.ssid === x.id)); for (const d of s.devices) if (d.type === 'ap' && Array.isArray(d.ssids)) d.ssids = d.ssids.filter(y => y !== x.id); }), true); },
  returnRoutes() { let n = 0; mut(s => { for (const v of s.vlans) { const c = parseCidr(v.subnet); if (!c) continue; if (!s.routing.statics.some(r => r.dest === c.str && r.via === 'core')) { s.routing.statics.push({ id: uid('st'), dest: c.str, via: 'core', desc: `Return route for VLAN ${v.id}` }); n++; } } if (!n) return false; }); toast(n ? `${n} return route(s) added` : 'Return routes already in place'); },
  addAcl() { mut(s => { s.routing.acls = s.routing.acls || []; s.routing.acls.push({ src: 'any', dst: 'any', action: 'deny' }); }); },
  delAcl(el) { mut(s => { s.routing.acls.splice(+el.dataset.i, 1); }); },
  addStatic() {
    const d = ($('#stDest').value || '').trim(); const c = parseCidr(d);
    if (!c) { toast('Destination must be CIDR, for example 10.2.0.0/16', 'bad'); return; }
    mut(s => { s.routing.statics.push({ id: uid('st'), dest: c.str, via: $('#stVia').value, desc: ($('#stDesc').value || '').trim() }); });
    if (!c.aligned) toast(`Saved as ${c.str} (network boundary)`, 'warn');
  },
  delStatic(el) { mut(s => { s.routing.statics = s.routing.statics.filter(r => r.id !== el.dataset.id); }); },
  ruleNew() { UI.modal = { kind: 'rule', isNew: true, rule: { name: '', action: 'allow', src: 'any', dst: 'any', svc: 'https', log: false } }; renderModal(); },
  ruleEdit(el) { const r = S.firewall.rules.find(x => x.id === el.dataset.id); UI.modal = { kind: 'rule', isNew: false, id: r.id, rule: JSON.parse(JSON.stringify(r)) }; renderModal(); },
  ruleSave() {
    const m = UI.modal; const name = ($('#rName').value || '').trim();
    if (!name) { toast('Give the rule a name that says what it is for', 'warn'); $('#rName').focus(); return; }
    const r = { name, action: $('#rAct').value, src: $('#rSrc').value, dst: $('#rDst').value, svc: $('#rSvc').value, log: $('#rLog').checked };
    if (r.svc === 'custom') { r.cproto = $('#rProto').value; r.cports = ($('#rPorts').value || '').trim(); if (r.cproto !== 'icmp' && !parsePorts(r.cports).length) { toast('Enter ports such as 8080 or 8000-8100', 'warn'); return; } }
    if (r.src === r.dst && r.src.indexOf('vlan:') === 0) toast('Same-VLAN traffic is switched and never reaches the firewall, so this rule will not match it', 'warn');
    mut(s => { if (m.isNew) { r.id = uid('r'); r.on = true; if ($('#rPos').value === 'bottom') s.firewall.rules.push(r); else s.firewall.rules.unshift(r); } else { const x = s.firewall.rules.find(y => y.id === m.id); Object.assign(x, r); if (r.svc !== 'custom') { delete x.cproto; delete x.cports; } } });
    closeModal();
  },
  ruleMove(el) { mut(s => { const rs = s.firewall.rules; const i = rs.findIndex(r => r.id === el.dataset.id); const j = i + +el.dataset.v; if (j < 0 || j >= rs.length) return false; const t = rs[i]; rs[i] = rs[j]; rs[j] = t; }); },
  ruleDel(el) { mut(s => { s.firewall.rules = s.firewall.rules.filter(r => r.id !== el.dataset.id); delete s.hits[el.dataset.id]; }); },
  baseline() { const add = baselineRules(S); if (!add.length) { toast('Create VLANs first: the baseline is built from VLAN purposes', 'warn'); return; } mut(s => { const names = new Set(s.firewall.rules.map(r => r.name)); for (const r of baselineRules(s)) if (!names.has(r.name)) s.firewall.rules.push(r); s.firewall.defaultInterVlan = 'deny'; }); toast('Baseline added and inter-VLAN default set to block. Review the order.'); },
  rulesClear() { confirmBox('Clear every custom rule?', 'Traffic will follow the default policies only. You can undo.', 'Clear rules', () => mut(s => { s.firewall.rules = []; s.hits = {}; }), true); },
  runTrace() { runTrace({ src: UI.tf.src, dst: UI.tf.dst, svc: UI.tf.svc, custom: { proto: UI.tf.proto, port: UI.tf.port } }); },
  runObj(el) {
    const x = getObjs().filter(y => y.o.t === 'path')[+el.dataset.i]; if (!x) return; const o = x.o; const ctx = mkCtx(S);
    let src = o.from === 'internet' ? 'internet' : (repDevice(S, ctx, o.from) || {}).id; let dst = o.to === 'internet' || o.to === 'gateway' ? o.to : o.to === 'vpn' ? (S.devices.find(d => d.type === 'branch') || {}).id : (repDevice(S, ctx, o.to) || {}).id;
    if (!src || !dst) { toast(x.r.detail, 'warn'); return; }
    UI.tf.src = src; UI.tf.dst = dst; UI.tf.svc = o.svc;
    runTrace({ src, dst, svc: o.svc, wanDown: o.wanDown ? ['primary'] : [] });
  },
  runBlast() { const id = $('#blSrc').value; if (!id) return; UI.blastSrc = id; UI.blast = { src: id, r: blast(S, id) }; render(); },
  ffilter(el) { UI.ffilter = el.dataset.v; render(); },
  packDl() { markFlag('exported'); offerFile(fname('html').replace('.html', '-design-pack.html'), designPack()); },
  packCopy() { markFlag('exported'); copyText(designMarkdown()); },
  svgDl() { markFlag('exported'); offerFile(fname('svg'), exportSVG()); },
  jsonDl() { const j = JSON.stringify(S, null, 1); if (Cloud.dl) offerFile(fname('json'), j); else { UI.modal = { kind: 'text', title: 'Design file (JSON)', text: j, note: 'Copy this and save it as a .json file to share or archive the design.' }; renderModal(); } },
  importOpen() { UI.modal = { kind: 'import' }; renderModal(); UI.menu = false; renderTop(); },
  impLoad() { const t = ($('#impText').value || '').trim(); if (!t) { toast('Choose a file or paste the JSON', 'warn'); return; } try { const x = JSON.parse(t); if (loadState(x, 'Design imported')) closeModal(); } catch (e) { toast('That is not valid JSON', 'bad'); } },
  openMod(el) { UI.module = UI.module === el.dataset.id && !el.closest('.reader') ? null : el.dataset.id; render(); const r = $('.reader'); if (r && UI.module) r.scrollIntoView({ block: 'start', behavior: REDUCED ? 'auto' : 'smooth' }); },
  qa(el) { const m = el.dataset.m; const q = UI.quiz[m] || (UI.quiz[m] = { a: {}, done: false }); if (q.done) return; q.a[+el.dataset.q] = +el.dataset.o; render(); },
  qsubmit(el) { const m = MODULES.find(x => x.id === el.dataset.m); const q = UI.quiz[m.id]; q.done = true; q.score = m.quiz.filter((x, i) => q.a[i] === x.a).length; const prev = P.modules[m.id]; if (!prev || q.score >= prev.score) { P.modules[m.id] = { score: q.score, total: m.quiz.length, at: Date.now() }; saveProgress(); } render(); if (q.score === m.quiz.length) toast(`Module passed: ${m.title}`); },
  qretry(el) { UI.quiz[el.dataset.m] = { a: {}, done: false }; render(); },
  modalClose() { closeModal(); },
  modalOk() { const f = MODAL_OK; closeModal(); if (f) f(); },
  mCopy() { const t = $('#mText'); copyText(t ? t.value : ''); },
  newDesign() { UI.menu = false; UI.tab = 'brief'; location.hash = 'brief'; render(); },
  sample() { UI.menu = false; confirmBox('Load the sample design?', 'This replaces the current design. You can undo.', 'Load sample', () => loadState(sampleState(), 'Sample design loaded')); },
  exportMenu() { UI.menu = false; renderTop(); ACT.jsonDl(); }
});
function runTrace(o) {
  markFlag('traced');
  const res = trace(S, Object.assign({}, o));
  const src = o.src === 'internet' ? 'Internet' : (dev(S, o.src) || {}).name; const dst = o.dst === 'internet' ? 'Internet' : o.dst === 'gateway' ? 'Gateway admin' : (dev(S, o.dst) || {}).name;
  UI.trace = { res, fresh: true, label: `${src} to ${dst}, ${res.probe.label}${o.wanDown && o.wanDown.length ? ', with the primary WAN down' : ''}` };
  const hit = res.steps.map(x => x.rule).filter(Boolean);
  if (hit.length) { for (const id of hit) S.hits[id] = (S.hits[id] || 0) + 1; saveAll(); }
  if (UI.tab !== 'simulate' && UI.tab !== 'topology') { UI.tab = 'simulate'; location.hash = 'simulate'; }
  render();
  if (UI.tab === 'simulate' && window.innerWidth < 900) { const vd = $('.verdict'); if (vd) vd.scrollIntoView({ block: 'start', behavior: REDUCED ? 'auto' : 'smooth' }); }
}
function bomCsv() { const b = bom(S); const q = x => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`; return ['Item,Code,Qty,Unit price (GBP),Line total (GBP),Notes'].concat(b.lines.map(l => [l.item, l.code, l.qty, l.price == null ? '' : l.price, l.total == null ? '' : l.total.toFixed(2), l.note].map(q).join(','))).concat([`,,,,${b.total.toFixed(2)},Total ex VAT`]).join('\n'); }

// ---------- CHANGE handlers ----------
Object.assign(CHG, {
  labels(el) { UI.labels = el.checked; drawTopo(); },
  qty(el) {
    const n = clamp(parseInt(el.value, 10) || 1, 1, 250); let msg = '';
    mut(s => {
      const d = dev(s, el.dataset.id); const old = d.qty || 1; if (n === old) return false;
      const l = linksOf(s, d.id).find(x => x.kind === 'wired'); d.qty = n;
      if (l) {
        const sw = dev(s, peerOf(l, d.id)); const cur = l.ports[sw.id];
        if (n < cur.length) l.ports[sw.id] = cur.slice(0, n);
        else { const more = allocPorts(s, sw, n - cur.length, { poe: poeDraw(s, d) > 0, plus: poeDraw(s, d) > 12.95 }); if (!more) { msg = `Not enough free ports on ${sw.name} for ${n}`; d.qty = old; return false; } l.ports[sw.id] = cur.concat(more).sort((a, b) => a - b); }
      }
    });
    if (msg) toast(msg, 'bad');
  },
  epRole(el) {
    let moved = '';
    mut(s => {
      const d = dev(s, el.dataset.id); d.role = el.value;
      const at = attachOf(s, d); const vv = vlanByRole(s, d.role);
      if (!s.meta.assist || !at || !vv) return;
      if (at.wireless) { const ss = s.ssids.find(x => +x.vlan === vv.id); if (ss) { at.link.ssid = ss.id; moved = `joined to ${ss.name}`; syncApTrunks(s); } }
      else if (at.link.mode === 'access') { at.link.vlan = vv.id; moved = `port set to VLAN ${vv.id}`; }
    });
    if (moved) toast(`Guided auto-config: ${moved}`);
  },
  epVlan(el) { mut(s => { const l = linkById(s, el.dataset.id); if (l.mode === 'trunk') l.native = +el.value; else l.vlan = +el.value; }); },
  epVoice(el) { mut(s => { const l = linkById(s, el.dataset.id); l.voice = el.value === '' ? null : +el.value; }); },
  epSsid(el) { mut(s => { linkById(s, el.dataset.id).ssid = el.value; syncApTrunks(s); }); },
  model(el) {
    let ok = true; const id = el.dataset.id;
    mut(s => { const d = dev(s, id); if (isBridge(d.type)) { ok = remapPorts(s, d, el.value); if (!ok) return false; } else d.model = el.value; if (s.routing.l3Switch === id && !(model(d.model) || {}).l3) { s.routing.mode = 'gateway'; s.routing.l3Switch = null; } });
    if (!ok) toast('That model has too few ports for what is already cabled', 'bad');
  },
  apSsid(el) { mut(s => { const ap = dev(s, el.dataset.id); let list = ap.ssids === 'all' ? s.ssids.map(x => x.id) : (ap.ssids || []).slice(); if (el.checked) { if (!list.includes(el.dataset.s)) list.push(el.dataset.s); } else list = list.filter(x => x !== el.dataset.s); ap.ssids = list.length === s.ssids.length ? 'all' : list; syncApTrunks(s); }); },
  mode(el) { mut(s => { const l = linkById(s, el.dataset.id); if (el.value === 'trunk') { l.native = l.mode === 'access' ? +l.vlan : l.native; l.tagged = l.tagged || []; } else { l.vlan = +(l.mode === 'trunk' ? l.native : l.vlan) || 1; } l.mode = el.value; if (l.native == null) l.native = 1; }); },
  lvlan(el) { mut(s => { linkById(s, el.dataset.id).vlan = +el.value; }); },
  native(el) { mut(s => { const l = linkById(s, el.dataset.id); l.native = +el.value; if (Array.isArray(l.tagged)) l.tagged = l.tagged.filter(x => +x !== +el.value); }); },
  voice(el) { mut(s => { linkById(s, el.dataset.id).voice = el.value === '' ? null : +el.value; }); },
  tagAll(el) { mut(s => { const l = linkById(s, el.dataset.id); l.tagged = el.checked ? 'all' : tagList(s, l); }); },
  tag(el) { mut(s => { const l = linkById(s, el.dataset.id); let t = tagList(s, l); const v = +el.dataset.v; t = el.checked ? [...new Set(t.concat([v]))] : t.filter(x => x !== v); l.tagged = t.sort((a, b) => a - b); }); },
  poe(el) { mut(s => { linkById(s, el.dataset.id).poe = el.checked; }); },
  disabled(el) { mut(s => { linkById(s, el.dataset.id).disabled = el.checked; }); },
  movePort(el) { if (!el.value) return; mut(s => { const l = linkById(s, el.dataset.id); l.ports[el.dataset.d] = [+el.value]; }); if (UI.portSel && UI.portSel.sw === el.dataset.d) UI.portSel.p = +el.value; render(); },
  wanDown(el) { mut(s => { const id = el.dataset.id; s.routing.wanDown = el.checked ? [...new Set(s.routing.wanDown.concat([id]))] : s.routing.wanDown.filter(x => x !== id); }); },
  vlanId(el) { const from = +el.dataset.id, to = parseInt(el.value, 10); let r = null; mut(s => { r = changeVlanId(s, from, to); if (!r.ok) return false; s.vlans.sort((a, b) => a.id - b.id); }); if (r && !r.ok) toast(r.msg, 'bad'); },
  vlanRole(el) { mut(s => { const v = vlanOf(s, el.dataset.id); v.role = el.value; v.col = colFor(el.value, v.id, s); if (el.value === 'guest') v.isolate = true; }); },
  stack(el) { mut(s => { s.meta.stack = el.value; }); },
  kit(el) { const v = parseFloat(el.value); if (isFinite(v)) { UI.kit[el.dataset.k] = Math.max(0, v); render(); } },
  price(el) { const v = parseFloat(el.value); mut(s => { if (isFinite(v) && v > 0) s.bom.prices[el.dataset.k] = Math.round(v * 100) / 100; else delete s.bom.prices[el.dataset.k]; }); },
  rmode(el) { mut(s => { s.routing.mode = el.value; if (el.value === 'l3' && !s.routing.l3Switch) { const sw = s.devices.find(d => d.type === 'switch' && (model(d.model) || {}).l3); s.routing.l3Switch = sw ? sw.id : null; } }); },
  mgmtAll(el) { mut(s => { if (el.checked) s.firewall.mgmtFrom = 'all'; else { const m = vlanByRole(s, 'mgmt'); s.firewall.mgmtFrom = [m ? m.id : 1]; } }); },
  mgmtV(el) { mut(s => { let l = s.firewall.mgmtFrom === 'all' ? [] : s.firewall.mgmtFrom.map(Number); const v = +el.dataset.v; l = el.checked ? [...new Set(l.concat([v]))] : l.filter(x => x !== v); s.firewall.mgmtFrom = l.length ? l : 'all'; }); },
  rSvc(el) { const c = $('#rCustom'); if (c) c.hidden = el.value !== 'custom'; },
  tf(el) { const k = el.dataset.k; UI.tf[k] = k === 'port' ? clamp(parseInt(el.value, 10) || 1, 1, 65535) : el.value; if (k === 'svc') render(); },
  simFail(el) { const id = el.dataset.id; UI.simFail = el.checked ? [...new Set(UI.simFail.concat([id]))] : UI.simFail.filter(x => x !== id); render(); },
  simWan(el) { UI.simWan = el.checked; render(); },
  impFile(el) { const f = el.files && el.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { const t = $('#impText'); if (t) t.value = String(rd.result || ''); }; rd.readAsText(f); }
});
Object.assign(INP, {
  subcalc(el) { UI.sub.calc = el.value; const o = $('#calcOut'); if (o) { const keep = el.value; render(); const i = $('#subCalc'); if (i) { i.value = keep; i.focus(); i.setSelectionRange(keep.length, keep.length); } } },
  lookup(el) { UI.sub.lookup = el.value; const o = $('#lkOut'); if (!o) return; const ip = ipToInt(el.value); if (ip === null) { o.innerHTML = '<span class="muted">Enter an IPv4 address</span>'; return; } const r = lookup(S, mkCtx(S), ip); o.innerHTML = r ? `<b class="mono">${esc(el.value)}</b> matches <b class="mono">${esc(r.dest)}</b> (${r.kind}) via ${esc(r.via)}` : 'No matching route: the packet is dropped'; }
});
