// ================= START HERE (GUIDE, PLANNER, SECURITY MAP, JARGON BUSTER) AND CASE STUDIES =================
const STEP_CATS = { discover: [], internet: ['rt'], firewall: ['fw'], vlans: ['addr', 'seg'], switching: ['sw'], wifi: ['wifi'], rules: ['fw', 'seg'], routing: ['rt'], harden: ['ops'], test: [] };
const SEV_CLASS = { High: 'bad', Medium: 'warn', Low: 'info' };
const SIZES = ['Micro', 'Small', 'Medium', 'Large', 'Enterprise'];
const GICONS = {
  steps: 'M4 5h16M4 12h16M4 19h10M18 17l2 2 3-4',
  plan: 'M3 21V8l9-5 9 5v13M9 21v-6h6v6M3 10h18',
  cases: 'M4 4h11l5 5v11a1 1 0 0 1-1 1H4zM15 4v5h5M8 13h8M8 17h6',
  missions: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  learn: 'M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2zM22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8z',
  grow: 'M3 17l6-6 4 4 8-8M15 7h6v6'
};
const gicon = k => `<svg class="ic" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${GICONS[k]}"/></svg>`;
const tabName = id => (TABS.find(t => t[0] === id) || [id, id])[1];
const stepIdx = id => Math.max(0, GUIDE.findIndex(x => x.id === id));
const stepState = id => { const g = getGuide()[id] || []; return { n: g.filter(x => x.pass).length, of: g.length, list: g }; };
function viewTop() { const v = $('#view'); if (v) v.scrollTop = 0; const d = document.scrollingElement || document.documentElement; if (d) d.scrollTop = 0; }
function goTab(t) { UI.tab = t; if (location.hash.slice(1) !== t) location.hash = t; }

// ---------- the guide bar shown on every other tab while the guide is active ----------
function renderGuidebar() {
  const el = $('#guidebar'); if (!el) return;
  if (!P.guide.active || UI.tab === 'start') { el.hidden = true; el.innerHTML = ''; return; }
  const i = stepIdx(UI.gstep); const st = GUIDE[i]; const ss = stepState(st.id); const next = ss.list.find(x => !x.pass);
  el.hidden = false;
  el.innerHTML = `<span class="gbn">Guide step ${i + 1} of ${GUIDE.length}</span><b class="gbt">${esc(st.title)}</b><span class="gbc ${ss.n === ss.of ? 'ok' : ''}">${ss.n} of ${ss.of} checks</span><span class="gbnext">${next ? `Next: ${esc(next.text)}` : 'Every check passes for this step'}</span><span class="gbb"><button data-a="tab" data-t="start">Show the step</button><button class="primary" data-a="gnext">${i < GUIDE.length - 1 ? 'Next step' : 'Finish'}</button><button class="ghost" data-a="gclose">Hide</button></span>`;
}

// ---------- Start here ----------
VIEWS.start = () => {
  const done = GUIDE.filter(st => P.guide.done[st.id]).length; const i = stepIdx(UI.gstep); const st = GUIDE[i];
  const mins = Math.round(GUIDE.reduce((a, x) => a + x.mins, 0) / 5) * 5;
  const card = (k, title, text, act, v) => `<button class="pcard" data-a="${act}" ${act === 'tab' ? `data-t="${v}"` : `data-v="${v}"`}><span class="pic">${gicon(k)}</span><b>${title}</b><span>${text}</span></button>`;
  const nav = [['steps', 'The 10 steps'], ['basics', 'Networking basics'], ['interview', 'Interview prep'], ['plan', 'Plan my network'], ['grow', 'As you grow'], ['security', 'Security risks by step'], ['words', 'Jargon buster']];
  const views = { plan: planView, security: securityView, words: wordsView, basics: basicsView, interview: interviewView, grow: growthView };
  const body = views[UI.gv] ? views[UI.gv]() : stepsView(st, i);
  const compact = P.guide.active || UI.gv !== 'steps';
  const heads = { steps: '10-step guide to designing a business network', plan: 'Plan a network for your business', security: 'Security risks by step', words: 'Jargon buster', basics: 'Networking basics', interview: 'Interview prep', grow: 'As you grow' };
  const mini = `<section class="ghero compact"><div><small class="eyebrow">Start here</small><h1>${heads[UI.gv] || heads.steps}</h1></div><div class="gpw"><div class="gprog" role="progressbar" aria-label="Guide progress" aria-valuemin="0" aria-valuemax="${GUIDE.length}" aria-valuenow="${done}"><span style="width:${(done / GUIDE.length) * 100}%"></span></div><span class="muted">${done} of ${GUIDE.length} steps done</span></div><div class="qlinks"><button data-a="tab" data-t="cases">${CASE_STUDIES.length} case studies</button><button data-a="tab" data-t="brief">${MISSIONS.length} client missions</button></div></section>`;
  return `<div class="page start">${compact ? mini : `
<section class="ghero"><div class="gintro"><small class="eyebrow">Start here</small><h1>Learn to design a business network, one step at a time</h1>
<p class="lede">No networking experience needed. Ten short steps take you from "what does this business need?" to a tested, secure network, and you build it in the lab as you go. Every step shows the security risks to watch for at that stage.</p>
<div class="gprog" role="progressbar" aria-label="Guide progress" aria-valuemin="0" aria-valuemax="${GUIDE.length}" aria-valuenow="${done}"><span style="width:${(done / GUIDE.length) * 100}%"></span></div>
<p class="muted">${done} of ${GUIDE.length} steps done</p>
<div class="row gap wrap"><button class="primary" data-a="gstep" data-id="${st.id}">${done ? 'Continue' : 'Begin'} with step ${i + 1}: ${esc(st.title)}</button><button data-a="gview" data-v="plan">Plan my own network</button></div></div>
<div class="paths">${card('steps', 'Learn step by step', `10 steps, about ${mins} minutes in all. A practice client gives every step something to build.`, 'gview', 'steps')}${card('plan', 'Plan a startup network', 'Answer a few questions and get a complete design: kit, VLANs, Wi-Fi and firewall rules.', 'gview', 'plan')}${card('learn', 'Networking basics and interviews', `${BASICS.length} short chapters on how networks work, then ${INTERVIEW.length} interview questions with model answers.`, 'gview', 'basics')}${card('grow', 'As you grow', 'What to change as a business grows from a few people to several sites, and the signs it is time.', 'gview', 'grow')}${card('cases', `${CASE_STUDIES.length} case studies`, 'From a phone repair shop to a hospital and a council: the best design for each business, and why.', 'tab', 'cases')}${card('missions', `${MISSIONS.length} client missions`, `${DESIGNS.length} designs and ${REPAIRS.length} broken networks to repair, from Starter to Advanced.`, 'tab', 'brief')}${card('trouble', 'Troubleshoot real faults', `${NET_CASES.length} cases on a small business network: read the logs, find the cause, fix it.`, 'tab', 'trouble')}${card('videos', 'Watch the videos', 'Explainers, walkthroughs of everyday set-up jobs, and a fix-it video for every ticket and case.', 'tab', 'videos')}${card('handbook', 'Keep the handbook open', 'Subnets, ports, commands, Wi-Fi settings, error messages and playbooks, all searchable.', 'tab', 'handbook')}</div></section>`}
<div class="seg gnav" role="group" aria-label="Start here sections">${nav.map(([k, l]) => `<button data-a="gview" data-v="${k}" class="${UI.gv === k ? 'on' : ''}" aria-pressed="${UI.gv === k}">${l}</button>`).join('')}</div>
${body}</div>`;
};
AFTER.start = () => {};

function stepsView(st, i) {
  const scn = curMission();
  const list = GUIDE.map((x, k) => { const ss = stepState(x.id); const d = P.guide.done[x.id]; return `<button data-a="gstep" data-id="${x.id}" class="gs${x.id === st.id ? ' on' : ''}${d ? ' done' : ''}"${x.id === st.id ? ' aria-current="step"' : ''}><span class="gn">${d ? '&#10003;' : k + 1}</span><span class="gt"><b>${esc(x.title)}</b><small>${ss.n} of ${ss.of} checks, ${x.mins} min</small></span></button>`; }).join('');
  return `<div class="gwrap"><div class="gside"><nav class="gsteps" aria-label="Guide steps">${list}</nav>
<div class="gpractice"><small>Practising on</small><b>${esc(S.meta.name)}</b><span class="muted">${scn ? 'Checks run against this design as you build.' : 'Load a client so every step has something to build.'}</span><button data-a="gpractice">Use the practice client</button><button data-a="gview" data-v="plan" class="ghost">Use my own plan</button></div></div>
${stepHTML(st, i, scn)}</div>`;
}

function stepHTML(st, i, scn) {
  const ss = stepState(st.id); const live = getAudit().findings.filter(f => (STEP_CATS[st.id] || []).includes(f.cat));
  const vuln = v => `<article class="vuln ${SEV_CLASS[v.sev]}"><header>${pill(SEV_CLASS[v.sev], v.sev + ' risk')}<b>${esc(v.name)}</b></header><p><b>What could go wrong.</b> ${esc(v.what)}</p><p class="ex"><b>Real-world example.</b> ${esc(v.example)}</p><p><b>How to prevent it.</b> ${esc(v.fix)}</p><button class="ghost" data-a="gtab" data-t="${v.tab}">Check it on ${esc(tabName(v.tab))}</button></article>`;
  return `<article class="panel gstep" aria-labelledby="gTitle"><small class="eyebrow">Step ${i + 1} of ${GUIDE.length}, about ${st.mins} minutes</small><h2 id="gTitle">${esc(st.title)}</h2>
<p class="lede">${esc(st.plain)}</p><p class="like"><b>Think of it like this.</b> ${esc(st.like)}</p>
<h3>Why it matters</h3><p>${esc(st.why)}</p>
<h3>Do it in the lab</h3><ol class="gtasks">${st.tasks.map(t => `<li><span>${esc(t[0])}</span><button data-a="gtab" data-t="${t[1]}">Open ${esc(tabName(t[1]))}</button></li>`).join('')}</ol>
<h3>Check your work <span class="muted">${ss.n} of ${ss.of}</span></h3><ul class="objs">${ss.list.map(c => `<li class="${c.pass ? 'ok' : 'no'}"><b>${esc(c.text)}</b><small>${esc(c.detail)}</small></li>`).join('')}</ul>
${scn && scn.id !== 'custom' && ss.n < ss.of ? `<p class="muted gstuck">Stuck? <button class="linkish" data-a="modelAnswer" data-id="${scn.id}">Load the model answer for ${esc(scn.title)}</button> and compare.</p>` : ''}
<h3>Security risks at this step</h3><div class="vulns">${st.vulns.map(vuln).join('')}</div>
${live.length ? `<h3>Found in your design right now</h3><ul class="objs">${live.map(f => `<li class="no"><b>${esc(f.title)}</b><small>${esc(f.detail)}</small></li>`).join('')}</ul>` : ''}
<h3>Words to know</h3><dl class="terms">${st.terms.map(k => `<div><dt>${esc(GLOSSARY[k][0])}</dt><dd>${esc(GLOSSARY[k][1])}</dd></div>`).join('')}</dl>
<div class="gfoot row gap wrap">${i ? `<button data-a="gstep" data-id="${GUIDE[i - 1].id}">Previous step</button>` : ''}<button class="primary" data-a="gnext">${i < GUIDE.length - 1 ? 'Mark done, next step' : 'Mark done and finish'}</button><button class="ghost" data-a="gmodule" data-id="${st.module}">Read more in the Academy</button></div></article>`;
}

// ---------- startup planner ----------
function planPriorities(scn) {
  const has = r => scn.eps.some(e => e[3] === r); const P2 = ['Change every default password, turn on MFA for the firewall and Wi-Fi controller accounts, and patch high and critical issues within 14 days (Cyber Essentials).'];
  if (has('pos')) P2.push('Keep card payments on their own VLAN with Internet only. It keeps most of the network out of PCI DSS scope.');
  if (has('guest')) P2.push('Guest Wi-Fi gets client isolation and a speed limit, and never touches the staff network.');
  if (has('cctv')) P2.push('Block cameras from the Internet, change their default passwords, and view footage from the staff network.');
  if (has('iot')) P2.push('Smart devices and screens get Internet only. Staff may cast to screens; screens may not start connections to staff.');
  if (has('servers')) P2.push('Never publish Remote Desktop or file shares to the Internet. Remote staff use the firewall VPN with MFA.');
  if (has('students')) P2.push('Student devices get filtered Internet (DNS filtering on), with no route to staff or servers.');
  if (UI.plan.backup) P2.push('Test failover at handover and every quarter, and keep credit on the backup SIM.');
  if (UI.plan.branch) P2.push('Give each site its own /16 and allow only the services the other site needs over the VPN.');
  if (UI.plan.remote) P2.push('VPNs are among the most attacked devices: patch the firewall promptly and require MFA on every VPN account.');
  return P2;
}
function planView() {
  const p = UI.plan; const key = JSON.stringify(p);
  const scn = memo('plan' + key, () => planScenario(p)); const s = memo('planS' + key, () => buildReference(scn)); const f = memo('planF' + key, () => designFacts(s)); const au = memo('planA' + key, () => audit(s));
  const num = (k, label, help, step) => field(label, `<input type="number" min="0" max="1000" step="${step || 1}" value="${esc(p[k])}" data-c="plan" data-k="${k}">`, help);
  const chk = (k, label) => `<label class="chk"><input type="checkbox" data-c="plan" data-k="${k}" ${p[k] ? 'checked' : ''}><span>${label}</span></label>`;
  return `<section class="panel splan"><div class="bhead"><div><h2>Plan a network for your startup or small business</h2><p class="sub">Answer what you know; rough numbers are fine. The plan updates as you type, using the same sizing rules as the kit planner and the same best practice as the missions.</p></div></div>
<div class="sp"><div class="spin">
${field('Business name', `<input type="text" maxlength="60" value="${esc(p.name)}" placeholder="My business" data-c="plan" data-k="name">`)}
<div class="two">${field('Type of business', `<select data-c="plan" data-k="type">${Object.keys(PLAN_TYPES).map(k => opt(k, PLAN_TYPES[k].label, p.type)).join('')}</select>`, 'Changing this fills in typical numbers')}${field('Kit vendor', `<select data-c="plan" data-k="stack">${Object.keys(STACKS).map(k => opt(k, STACKS[k].label, p.stack)).join('')}</select>`)}</div>
<h3>People and devices</h3>
<div class="two">${num('staff', 'Staff')}${num('wifiEach', 'Laptops or tablets per person', 'On Wi-Fi', 0.5)}${num('desks', 'Desktop PCs', 'Wired')}${num('phones', 'Desk phones', 'VoIP, powered over the cable')}${num('printers', 'Printers')}${num('servers', 'Servers or NAS')}${num('tills', 'Tills', 'Wired')}${num('cards', 'Card readers', 'On Wi-Fi')}${num('cameras', 'CCTV cameras')}${num('screens', 'Screens and TVs')}${num('smart', 'Other smart devices', 'Speakers, sensors, door controllers')}${num('pupils', 'Student or pupil devices')}${num('guests', 'Visitors and personal phones at peak')}</div>
<h3>Building and Internet</h3>
<div class="two">${num('area', 'Floor area (m²)')}${num('floors', 'Floors')}${num('mbps', 'Internet speed (Mbps)')}</div>
<div class="chks">${chk('backup', 'Backup Internet line (4G or 5G)')}${chk('branch', 'A second site to connect')}${chk('remote', 'Staff work remotely')}</div>
<button class="ghost" data-a="planReset">Reset to typical numbers</button></div>
<div class="spout"><h3>Your recommended design</h3><p class="muted">Design score ${au.score}${au.crit ? `, ${au.crit} critical` : ', no critical findings'}. ${esc(STACKS[scn.ref.stack].label)}.</p>
<div class="scroll"><table class="vt"><thead><tr><th>Kit</th><th class="n">Qty</th></tr></thead><tbody>${f.kit.map(k => `<tr><td>${esc(k.item)}<small>${esc(k.code)}</small></td><td class="n">${k.qty}</td></tr>`).join('')}</tbody></table></div>
<h3>Networks (VLANs)</h3><div class="scroll"><table class="vt"><thead><tr><th>VLAN</th><th>Subnet</th><th>What is on it</th></tr></thead><tbody>${f.vlans.map(v => `<tr><td><b>${v.id}</b> ${esc(v.name)}</td><td class="mono">${esc(v.subnet)}</td><td>${esc(v.on)}</td></tr>`).join('')}</tbody></table></div>
<h3>Wi-Fi</h3><ul class="plist">${f.ssids.map(x => `<li><b>${esc(x.name)}</b> on VLAN ${esc(x.vlan)}, ${esc(x.sec)}${x.iso === 'On' ? ', client isolation on' : ''}</li>`).join('') || '<li class="muted">No Wi-Fi devices yet</li>'}</ul>
<h3>Firewall rules</h3><p class="muted">${f.rules.length} rules, read from the top. ${esc(f.defaults)}</p>
<h3>Security priorities for this business</h3><ul class="points">${planPriorities(scn).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
<div class="pgrow">${growthPanel(growthStageForStaff(scn.staff))}</div>
<div class="row gap wrap"><button class="primary" data-a="planBuild">Build it for me</button><button data-a="planGuide">Build it myself with the guide</button><button class="ghost" data-a="planCopy">Copy the plan</button>${Cloud.dl ? '<button class="ghost" data-a="planDl">Download the plan</button>' : ''}</div>
<p class="muted">Kit sizes follow vendor datasheets as of December 2026. Check current models and prices before you order.</p></div></div></section>`;
}

// ---------- security map and jargon buster ----------
function securityView() {
  return `<section class="panel"><div class="bhead"><div><h2>Security risks at every step</h2><p class="sub">Each stage of designing and installing a network has its own weak spots. Here they are in the order you meet them, with the fix. Real-world examples are on each step's page.</p></div><button data-a="secCopy">Copy as Markdown</button></div>
${GUIDE.map((st, i) => `<h3>Step ${i + 1}: ${esc(st.title)}</h3><div class="scroll"><table class="vt sect"><thead><tr><th>Risk</th><th>Severity</th><th>What could go wrong</th><th>How to prevent it</th></tr></thead><tbody>${st.vulns.map(v => `<tr><td><b>${esc(v.name)}</b></td><td>${pill(SEV_CLASS[v.sev], v.sev)}</td><td>${esc(v.what)}</td><td>${esc(v.fix)}</td></tr>`).join('')}</tbody></table></div>`).join('')}
<h3>Sources</h3><ul class="src">${SOURCES.map(x => `<li><a href="${esc(x[1])}" target="_blank" rel="noopener noreferrer">${esc(x[0])}</a></li>`).join('')}</ul></section>`;
}
function wordsView() {
  const q = UI.gsearch.trim().toLowerCase();
  const list = Object.values(GLOSSARY).filter(g => !q || (g[0] + ' ' + g[1]).toLowerCase().includes(q)).sort((a, b) => a[0].localeCompare(b[0]));
  return `<section class="panel"><div class="bhead"><div><h2>Jargon buster</h2><p class="sub">${Object.keys(GLOSSARY).length} networking words in plain English.</p></div><input id="gSearch" type="search" placeholder="Search, for example VLAN or PoE" value="${esc(UI.gsearch)}" data-i="gsearch" aria-label="Search the jargon buster"></div>
<dl class="terms wide">${list.map(g => `<div><dt>${esc(g[0])}</dt><dd>${esc(g[1])}</dd></div>`).join('') || '<p class="muted">No matches.</p>'}</dl></section>`;
}

// ---------- case studies ----------
const CASE_CACHE = new Map();
function caseRef(cs) { if (!CASE_CACHE.has(cs.id)) { const s = buildReference(cs); CASE_CACHE.set(cs.id, { s, f: designFacts(s) }); } return CASE_CACHE.get(cs.id); }
VIEWS.cases = () => {
  const cs = UI.caseSel && CASE_STUDIES.find(x => x.id === UI.caseSel);
  if (cs) return caseDetail(cs);
  const list = CASE_STUDIES.filter(c => UI.caseSize === 'all' || c.size === UI.caseSize).sort((a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size));
  const card = c => `<article class="card ccard"><div class="chead">${pill('info', c.size)}<small>${esc(c.level)} mission${P.missions[c.id] ? `, best ${P.missions[c.id].best}` : ''}</small></div><h3>${esc(c.title)}</h3><p class="msector">${esc(c.sector)}</p><p>${esc(c.short)}</p><p class="meta">${c.staff} staff, ${esc((STACKS[c.ref.stack] || {}).label || c.ref.stack)}</p><div class="row gap"><button class="primary" data-a="caseOpen" data-id="${c.id}">Read the case study</button><button class="ghost" data-a="caseLoad" data-id="${c.id}">Open in the lab</button></div></article>`;
  return `<div class="page"><section class="block"><small class="eyebrow">Case studies</small><h1>The best network for ${CASE_STUDIES.length} kinds of business</h1>
<p class="sub">From a home office to a university campus. Each case study gives the client's needs, the recommended design (kit, VLANs, Wi-Fi, firewall rules, Internet and other sites), why it is designed that way, and how it handles that sector's security risks. Open any design in the lab to trace its traffic, or build it yourself as a mission.</p>
<div class="seg" role="group" aria-label="Business size">${['all'].concat(SIZES).map(z => `<button data-a="caseSize" data-v="${z}" class="${UI.caseSize === z ? 'on' : ''}" aria-pressed="${UI.caseSize === z}">${z === 'all' ? 'All sizes' : z}</button>`).join('')}</div>
<div class="cards ccards">${list.map(card).join('')}</div></section></div>`;
};
AFTER.cases = () => {};
function caseDetail(cs) {
  const { f } = caseRef(cs); const st = STACKS[cs.ref.stack] || {};
  const tbl = (head, rows) => `<div class="scroll"><table class="vt"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
  return `<div class="page cs"><button class="ghost" data-a="caseBack">All case studies</button>
<section class="panel mission"><div class="mhead"><div><small>Case study: ${esc(cs.size)} business</small><h1>${esc(cs.title)}</h1><p class="lede">${esc(cs.story)}</p></div>
<dl class="facts"><div><dt>Sector</dt><dd>${esc(cs.sector)}</dd></div><div><dt>Staff</dt><dd>${cs.staff}</dd></div><div><dt>Space</dt><dd>${Number(cs.area).toLocaleString('en-GB')} m², ${cs.floors} floor${cs.floors > 1 ? 's' : ''}</dd></div><div><dt>Internet</dt><dd>${esc(cs.isp)}</dd></div><div><dt>Kit</dt><dd>${esc(st.label || cs.ref.stack)}</dd></div><div><dt>Mission level</dt><dd>${esc(cs.level)}</dd></div></dl></div>
<div class="row gap wrap"><button class="primary" data-a="caseLoad" data-id="${cs.id}">Open this design in the lab</button><button data-a="startMission" data-id="${cs.id}">Build it yourself as a mission</button><button class="ghost" data-a="caseCopy" data-id="${cs.id}">Copy as Markdown</button></div></section>
<section class="block two-col"><div class="panel"><h2>What the client needs</h2><ul class="reqs">${cs.reqs.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div><div class="panel"><h2>Why this design</h2><ul class="points">${(cs.why || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul></div></section>
<section class="block panel"><h2>Recommended kit</h2>${tbl(['Item', 'Code', 'Qty', 'Notes'], f.kit.map(k => `<tr><td>${esc(k.item)}</td><td class="mono">${esc(k.code)}</td><td class="n">${k.qty}</td><td>${esc(k.note)}</td></tr>`))}<p class="muted">Plus about ${f.runs} Cat6 cable runs, patch leads and a UPS.${cs.ref.stack === 'enterprise' ? ' The large designs use vendor-neutral reference classes: swap each for a real model and check its datasheet before quoting.' : ''}</p></section>
<section class="block panel"><h2>Networks (VLANs) and addressing</h2>${tbl(['VLAN', 'Name', 'Subnet', 'Gateway', 'DHCP range', 'What is on it'], f.vlans.map(v => `<tr><td class="n"><b>${v.id}</b></td><td>${esc(v.name)}</td><td class="mono">${esc(v.subnet)}</td><td class="mono">${esc(v.gw)}</td><td class="mono">${esc(v.dhcp)}</td><td>${esc(v.on)}</td></tr>`))}</section>
<section class="block two-col"><div class="panel"><h2>Wi-Fi</h2>${tbl(['SSID', 'VLAN', 'Security', 'Isolation'], f.ssids.map(x => `<tr><td><b>${esc(x.name)}</b></td><td>${esc(x.vlan)}</td><td>${esc(x.sec)}</td><td>${esc(x.iso)}</td></tr>`))}</div>
<div class="panel"><h2>Internet, routing and other sites</h2><ul class="points"><li>${esc(f.wans.join('. '))}. ${esc(f.wanMode)}.</li><li>${esc(f.routing)}.</li>${f.branches.map(b => `<li>${esc(b)}.</li>`).join('')}</ul></div></section>
<section class="block panel"><h2>Firewall rules</h2><p class="sub">Read from the top; the first match wins. ${esc(f.defaults)}</p>${tbl(['#', 'Action', 'From', 'To', 'Service', 'Rule'], f.rules.map(r => `<tr><td class="n">${r.n}</td><td>${pill(r.action === 'Allow' ? 'ok' : 'bad', r.action)}</td><td>${esc(r.from)}</td><td>${esc(r.to)}</td><td>${esc(r.svc)}</td><td>${esc(r.name)}</td></tr>`))}</section>
<section class="block panel"><h2>Security risks and how this design handles them</h2>${tbl(['Risk', 'How this design handles it'], (cs.risks || []).map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td></tr>`))}</section>
<section class="block panel cgrow"><h2>As the business grows</h2>${growthPanel(growthStageFor(cs.size), cs.grow)}</section></div>`;
}

// ---------- actions ----------
Object.assign(ACT, {
  gview(el) { UI.gv = el.dataset.v; goTab('start'); render(); viewTop(); },
  gstep(el) { UI.gstep = P.guide.step = el.dataset.id; P.guide.active = true; UI.gv = 'steps'; saveProgress(); goTab('start'); render(); viewTop(); },
  gnext() {
    const i = stepIdx(UI.gstep); P.guide.done[GUIDE[i].id] = true; P.guide.active = true;
    if (i < GUIDE.length - 1) UI.gstep = P.guide.step = GUIDE[i + 1].id; else toast('Guide complete. Try a repair mission or a case study next.');
    UI.gv = 'steps'; saveProgress(); goTab('start'); render(); viewTop();
  },
  gtab(el) { P.guide.active = true; saveProgress(); goTab(el.dataset.t); render(); viewTop(); },
  gclose() { P.guide.active = false; saveProgress(); render(); toast('Guide bar hidden. Open Start here to carry on.'); },
  gmodule(el) { UI.module = el.dataset.id; goTab('academy'); render(); const r = $('.reader'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'start' }); else viewTop(); },
  gpractice() {
    const m = missionById('startup');
    confirmBox('Load the practice client?', 'Launchpad Labs is a five-person start-up moving into its first office. Its brief gives every step of the guide something to build. This replaces the current design; you can undo.', 'Load the practice client', () => { loadState(startState(m), 'Practice client loaded: Launchpad Labs'); P.guide.active = true; saveProgress(); goTab('start'); render(); });
  },
  mfilter(el) { UI[el.dataset.k] = el.dataset.v; render(); },
  caseOpen(el) { UI.caseSel = el.dataset.id; goTab('cases'); render(); viewTop(); },
  caseBack() { UI.caseSel = null; render(); viewTop(); },
  caseSize(el) { UI.caseSize = el.dataset.v; render(); },
  caseLoad(el) { const cs = missionById(el.dataset.id); confirmBox(`Open ${cs.title} in the lab?`, 'This loads the recommended design so you can explore it, trace traffic and change it. It replaces the current design; you can undo.', 'Open the design', () => { loadState(answerState(cs), `${cs.title} loaded`); goTab('topology'); render(); }); },
  caseCopy(el) { const cs = missionById(el.dataset.id); copyText(caseMarkdown(cs, caseRef(cs).s)); },
  planBuild() { const scn = planScenario(UI.plan); confirmBox(`Build the plan for ${scn.title}?`, 'This replaces the current design with your complete recommended network. You can undo.', 'Build it', () => { loadState(buildReference(scn), `${scn.title}: network built`); goTab('topology'); render(); }); },
  planGuide() { const scn = planScenario(UI.plan); confirmBox(`Build ${scn.title} yourself?`, 'This loads your devices onto an empty design, then the guide walks you through each step, with checks against your own plan. You can undo.', 'Start building', () => { loadState(missionState(scn), `${scn.title}: ready to build`); P.guide.active = true; UI.gstep = P.guide.step = 'discover'; UI.gv = 'steps'; saveProgress(); goTab('start'); render(); viewTop(); }); },
  planCopy() { copyText(planMarkdown(planScenario(UI.plan))); },
  planDl() { const scn = planScenario(UI.plan); offerFile(`${slug(scn.title) || 'my-business'}-network-plan.md`, planMarkdown(scn)); },
  planReset() { UI.plan = Object.assign({}, UI.plan, PLAN_TYPES[UI.plan.type] || PLAN_TYPES.office); P.plan = UI.plan; saveProgress(); render(); },
  secCopy() { copyText(securityMarkdown()); }
});
Object.assign(CHG, {
  plan(el) {
    const k = el.dataset.k; const v = el.type === 'checkbox' ? el.checked : el.type === 'number' ? Math.max(0, +el.value || 0) : el.value;
    UI.plan[k] = v; if (k === 'type') Object.assign(UI.plan, PLAN_TYPES[v] || {});
    P.plan = UI.plan; saveProgress(); render();
  }
});
Object.assign(INP, {
  msearch(el) { UI.mSearch = el.value; render(); },
  gsearch(el) { UI.gsearch = el.value; render(); }
});
