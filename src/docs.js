// ================= MARKDOWN WRITERS (used by Copy buttons in the app and by the docs build) =================
const mdCell = x => String(x == null ? '' : x).replace(/\|/g, '/').replace(/\n/g, ' ');
const mdTable = (head, rows) => [`| ${head.map(mdCell).join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`].concat(rows.map(r => `| ${r.map(mdCell).join(' | ')} |`)).join('\n');
const SEC_LABEL = { open: 'Open (no password)', wpa2: 'WPA2-Personal', 'wpa2-3': 'WPA2/WPA3-Personal', wpa3: 'WPA3-Personal', ent2: 'WPA2-Enterprise (802.1X)', ent3: 'WPA3-Enterprise (802.1X)' };
const TAB_LABEL = { start: 'Start here', brief: 'Missions', cases: 'Case studies', equipment: 'Kit', topology: 'Topology', vlans: 'VLANs & Wi-Fi', routing: 'Routing', firewall: 'Firewall', simulate: 'Simulate', review: 'Review', trouble: 'Troubleshooting', videos: 'Videos', handbook: 'Handbook', academy: 'Academy' };
const slug = t => String(t).toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// A plain summary of a design state, shared by the case study view and its Markdown
function designFacts(s) {
  const ctx = mkCtx(s); const eps = s.devices.filter(d => isEp(d.type));
  const onVlan = {}; for (const d of eps) { const st = epStatus(s, ctx, d); if (st.vlan == null) continue; (onVlan[st.vlan] = onVlan[st.vlan] || []).push(`${d.name}${(d.qty || 1) > 1 ? ` (${d.qty})` : ''}`); }
  const vlans = s.vlans.filter(v => v.id !== 1 || onVlan[1]).map(v => ({ id: v.id, name: v.name, subnet: v.subnet, gw: v.gw, dhcp: v.dhcp ? `${v.start} to ${v.end}` : 'Off', on: (onVlan[v.id] || []).join(', ') || (v.role === 'mgmt' ? 'Firewall, switches and access points' : '') }));
  const ssids = s.ssids.map(x => { const v = vlanOf(s, x.vlan); return { name: x.name, vlan: v ? `${v.id} ${v.name}` : x.vlan, sec: SEC_LABEL[x.sec] || x.sec, iso: x.iso ? 'On' : 'Off', limit: x.limit ? `${x.limit} Mbps per device` : 'None' }; });
  const rules = s.firewall.rules.filter(r => r.on).map((r, i) => ({ n: i + 1, action: r.action === 'allow' ? 'Allow' : 'Block', from: selText(s, r.src), to: selText(s, r.dst), svc: svcText(r), name: r.name }));
  const wans = wanOrder(s).map((l, i) => { const p = wanPeer(s, l); return `${i === 0 ? 'Primary' : 'Backup'}: ${p ? p.label || p.name : 'line'}`; });
  const branches = s.devices.filter(d => d.type === 'branch').map(b => `${b.name} (${b.subnet}) over a site-to-site VPN, with a static route through the tunnel`);
  const g = gwDev(s); const gm = g && model(g.model); const core = s.routing.mode === 'l3' ? dev(s, s.routing.l3Switch) : null;
  const routing = core ? `${core.name} routes between VLANs, with ${s.routing.acls.length} ACL entries; the firewall handles the Internet edge and the VPNs, with return routes to every VLAN` : 'The firewall routes between every VLAN, so all traffic between networks is inspected';
  const kit = bom(s).lines.filter(l => !['cat6', 'patch', 'panel'].includes(l.key)).map(l => ({ item: l.item, code: l.code, qty: l.qty, note: l.note }));
  const runs = bom(s).lines.find(l => l.key === 'cat6');
  return { vlans, ssids, rules, wans, branches, routing, kit, runs: runs ? runs.qty : 0, firewall: gm ? gm.name : 'Firewall',
    defaults: `Default between VLANs: ${s.firewall.defaultInterVlan === 'deny' ? 'block' : 'allow'}. Firewall admin: ${s.firewall.mgmtFrom === 'all' ? 'every VLAN' : 'Management VLAN only'}. IPS: ${s.firewall.ips}. DNS filtering: ${s.firewall.dnsFilter ? 'on' : 'off'}. Anything not allowed above is blocked.`,
    wanMode: wanLinks(s).length > 1 ? `Automatic ${s.routing.wanMode === 'balance' ? 'load balancing' : 'failover'} between the lines` : 'Single line' };
}

function caseMarkdown(cs, s) {
  s = s || buildReference(cs); const f = designFacts(s); const st = STACKS[cs.ref.stack] || {};
  const out = [`## ${cs.title}`, '', `*${cs.size} business: ${cs.sector}. ${cs.staff} staff, ${Number(cs.area).toLocaleString('en-GB')} m² over ${cs.floors} floor${cs.floors > 1 ? 's' : ''}. Internet: ${cs.isp}. Kit: ${st.label || cs.ref.stack}. Mission level: ${cs.level}.*`, '', cs.story, '',
    '### What the client needs', '', cs.reqs.map(r => `- ${r}`).join('\n'), '',
    '### Why this design', '', (cs.why || []).map(r => `- ${r}`).join('\n'), '',
    '### Recommended kit', '', mdTable(['Item', 'Code', 'Qty', 'Notes'], f.kit.map(k => [k.item, k.code, k.qty, k.note])), '', `Plus about ${f.runs} Cat6 cable runs, patch leads and a UPS.`, '',
    '### Networks (VLANs) and addressing', '', mdTable(['VLAN', 'Name', 'Subnet', 'Gateway', 'DHCP range', 'What is on it'], f.vlans.map(v => [v.id, v.name, v.subnet, v.gw, v.dhcp, v.on])), '',
    '### Wi-Fi', '', mdTable(['SSID', 'VLAN', 'Security', 'Client isolation', 'Speed limit'], f.ssids.map(x => [x.name, x.vlan, x.sec, x.iso, x.limit])), '',
    '### Internet, routing and other sites', '', [`- ${f.wans.join('. ')}. ${f.wanMode}.`, `- ${f.routing}.`].concat(f.branches.map(b => `- ${b}.`)).join('\n'), '',
    '### Firewall rules (read from the top, first match wins)', '', mdTable(['#', 'Action', 'From', 'To', 'Service', 'Rule'], f.rules.map(r => [r.n, r.action, r.from, r.to, r.svc, r.name])), '', f.defaults, '',
    '### Security risks and how this design handles them', '', mdTable(['Risk', 'How this design handles it'], (cs.risks || []).map(r => [r[0], r[1]])), ''];
  const gs = growthStageFor(cs.size);
  out.push('### As the business grows', '', cs.grow || '', '', `The usual next steps for a business of this size (${gs.people}):`, '', gs.next.slice(0, 3).map(n => `- **${n[0]}:** ${n[1]}`).join('\n'), '', `More in [As you grow](growing-your-network.md#${slug(gs.title)}).`, '');
  return out.join('\n');
}

function guideMarkdown() {
  const labels = guideChecks(newState(), {});
  const out = ['# Beginner\'s guide: design and build a business network', '', 'Ten steps that take you from "what does this business need?" to a tested, secure network. Each step explains the idea in plain English, says what to do in the lab, lists the checks the lab runs, and shows the security risks to watch for at that step. No networking experience is needed.', ''];
  GUIDE.forEach((st, i) => {
    out.push(`## Step ${i + 1}: ${st.title}`, '', `*About ${st.mins} minutes. Main tab: ${TAB_LABEL[st.tab] || st.tab}.*`, '', st.plain, '', `**Think of it like this:** ${st.like}`, '', `**Why it matters:** ${st.why}`, '', '**Do it in the lab**', '', st.tasks.map((t, k) => `${k + 1}. ${t[0]}`).join('\n'), '', '**Checks the lab runs for you**', '', (labels[st.id] || []).map(c => `- ${c.text}`).join('\n'), '', '**Security risks at this step**', '');
    for (const v of st.vulns) out.push(`- **${v.name}** (${v.sev} risk). ${v.what} *Example:* ${v.example} *How to prevent it:* ${v.fix}`);
    out.push('', '**Words to know**', '', st.terms.map(k => `- **${GLOSSARY[k][0]}:** ${GLOSSARY[k][1]}`).join('\n'), '');
  });
  out.push('## Sources', '', SOURCES.map(s => `- [${s[0]}](${s[1]})`).join('\n'), '');
  return out.join('\n');
}

function securityMarkdown() {
  const out = ['# Security risks at every step', '', 'Every stage of designing and installing a network has its own weak spots. This table lists them in the order you meet them, with the fix and where to check it in the lab.', ''];
  GUIDE.forEach((st, i) => { out.push(`## Step ${i + 1}: ${st.title}`, '', mdTable(['Risk', 'Severity', 'What could go wrong', 'How to prevent it', 'Lab tab'], st.vulns.map(v => [v.name, v.sev, v.what, v.fix, v.tab])), ''); });
  out.push('## Sources', '', SOURCES.map(s => `- [${s[0]}](${s[1]})`).join('\n'), '');
  return out.join('\n');
}

function missionsMarkdown() {
  const out = ['# Client missions', '', `There are ${MISSIONS.length} client missions: ${DESIGNS.length} where you design a network from a brief, and ${REPAIRS.length} where you inherit a badly set up network and repair it. Each one is scored by the lab against real traffic tests, not just settings. There are also ${CHALLENGES.length} short single-fault tickets.`, '', '## Design missions', '',
    mdTable(['Mission', 'Level', 'Size', 'Sector', 'Brief'], DESIGNS.map(m => [m.title, m.level, m.size, m.sector, m.short || m.story])), '', '## Repair missions', '',
    mdTable(['Mission', 'Level', 'Based on', 'Faults to find', 'Ticket'], REPAIRS.map(r => [r.title, r.level, designById(r.base).title, r.faults.length, r.ticket])), '', '## Fault-finding tickets', '',
    mdTable(['Ticket', 'Level', 'What the client says'], CHALLENGES.map(c => [c.title, c.level, c.ticket])), ''];
  return out.join('\n');
}

function glossaryMarkdown() {
  return ['# Jargon buster', '', 'Plain-English meanings of the networking words used in the lab.', ''].concat(Object.values(GLOSSARY).sort((a, b) => a[0].localeCompare(b[0])).map(g => `- **${g[0]}:** ${g[1]}`)).join('\n') + '\n';
}

function casesMarkdown() {
  const out = [`# ${CASE_STUDIES.length} case studies: the best network for each business`, '', 'Each case study gives the brief, the recommended design (kit, VLANs, Wi-Fi, firewall rules, Internet and sites), why it is designed that way, and how it handles the security risks for that kind of business. Every design here is built and checked by the lab\'s own engine, so the tables match what you see when you open it.', '', 'Kit for the large case studies uses vendor-neutral reference classes. Swap each one for a real model, and check current datasheets and prices before you quote.', '', '## Contents', ''];
  for (const size of ['Micro', 'Small', 'Medium', 'Large', 'Enterprise']) { const list = CASE_STUDIES.filter(c => c.size === size); if (list.length) out.push(`- **${size}:** ${list.map(c => `[${c.title}](#${slug(c.title)})`).join(', ')}`); }
  out.push('');
  for (const cs of CASE_STUDIES.slice().sort((a, b) => ['Micro', 'Small', 'Medium', 'Large', 'Enterprise'].indexOf(a.size) - ['Micro', 'Small', 'Medium', 'Large', 'Enterprise'].indexOf(b.size))) out.push(caseMarkdown(cs));
  out.push('## Sources', '', SOURCES.map(s => `- [${s[0]}](${s[1]})`).join('\n'), '');
  return out.join('\n');
}

function planMarkdown(scn) {
  const s = buildReference(scn); const f = designFacts(s);
  return [`# Network plan: ${scn.title}`, '', scn.story, '', '## Requirements', '', scn.reqs.map(r => `- ${r}`).join('\n'), '', '## Kit', '', mdTable(['Item', 'Code', 'Qty', 'Notes'], f.kit.map(k => [k.item, k.code, k.qty, k.note])), '',
    '## VLANs', '', mdTable(['VLAN', 'Name', 'Subnet', 'Gateway', 'DHCP range', 'What is on it'], f.vlans.map(v => [v.id, v.name, v.subnet, v.gw, v.dhcp, v.on])), '',
    '## Wi-Fi', '', mdTable(['SSID', 'VLAN', 'Security', 'Client isolation'], f.ssids.map(x => [x.name, x.vlan, x.sec, x.iso])), '',
    '## Firewall rules', '', mdTable(['#', 'Action', 'From', 'To', 'Service'], f.rules.map(r => [r.n, r.action, r.from, r.to, r.svc])), '', f.defaults, '', `## As you grow (${growthStageForStaff(scn.staff).people})`, '', `Signs it is time for the next step: ${growthStageForStaff(scn.staff).signs.join('; ')}.`, '', growthStageForStaff(scn.staff).next.map(n => `- **${n[0]}:** ${n[1]}`).join('\n'), '', 'Generated by the 8/24 Elite Network Lab. Check current datasheets and prices before ordering.', ''].join('\n');
}

// ---------- networking basics, interview prep and growth ----------
const levelLabel = id => (INTERVIEW_LEVELS.find(l => l[0] === id) || [id, id])[1];
function basicsMarkdown() {
  const out = ['# Networking basics', '', `Why networking matters and how it works, in ${BASICS.length} short chapters written for people with no networking background. Each chapter ends with what to remember, where to try it in the lab, and the interview questions on that topic. The same chapters are in the lab under Start here, Networking basics.`, '', '## Contents', '', BASICS.map((b, i) => `${i + 1}. [${b.title}](#${slug(`${i + 1} ${b.title}`)})`).join('\n'), ''];
  BASICS.forEach((b, i) => {
    out.push(`## ${i + 1}. ${b.title}`, '', `*About ${b.mins} minutes.*`, '', b.intro, '');
    for (const [h, t] of b.parts) out.push(`### ${h}`, '', t, '');
    if (b.table) out.push(`**${b.table.caption}**`, '', mdTable(b.table.head, b.table.rows), '');
    out.push('**Remember**', '', b.remember.map(r => `- ${r}`).join('\n'), '');
    out.push('**Try it in the lab**', '', b.lab.map(l => `- ${l[0]}`).join('\n'), '');
    out.push('**Words to know**', '', b.terms.map(k => `- **${GLOSSARY[k][0]}:** ${GLOSSARY[k][1]}`).join('\n'), '');
    const qs = INTERVIEW.filter(q => q.ch === b.id);
    if (qs.length) out.push('**Interview questions on this topic**', '', qs.map(q => `- [${q.q}](interview-questions.md#${slug(q.q)})`).join('\n'), '');
  });
  return out.join('\n');
}
function interviewMarkdown() {
  const topics = [...new Set(INTERVIEW.map(q => q.topic))];
  const out = ['# Networking interview questions', '', `${INTERVIEW.length} questions that come up in IT and network interviews, with model answers you can say out loud in a minute or two. Each is marked with the level it usually comes up at, from service desk to network engineer, and links to the chapter of [Networking basics](networking-basics.md) that explains it.`, '',
    '## How to answer', '', INTERVIEW_TIPS.map(t => `- ${t}`).join('\n'), '', '## Contents', '', topics.map(t => `- [${t}](#${slug(t)}) (${INTERVIEW.filter(q => q.topic === t).length})`).join('\n'), ''];
  for (const t of topics) {
    out.push(`## ${t}`, '');
    for (const q of INTERVIEW.filter(x => x.topic === t)) {
      const ch = BASICS.find(b => b.id === q.ch); const n = BASICS.indexOf(ch) + 1;
      out.push(`### ${q.q}`, '', `*${levelLabel(q.level)}.*`, '', q.a, '');
      if (q.tip) out.push(`> **Tip:** ${q.tip}`, '');
      out.push(`Learn more: [${ch.title}](networking-basics.md#${slug(`${n} ${ch.title}`)})`, '');
    }
  }
  out.push('## Practise subnetting', '', 'The lab has a subnetting drill under Start here, Interview prep: it picks a random address and prefix, and shows the network address, broadcast address, usable range, host count, mask and the working.', '');
  return out.join('\n');
}
function growthMarkdown() {
  const out = ['# As you grow: what to change as the business grows', '', 'A network that suits five people will not suit fifty. This guide shows what the network usually looks like at each size, the signs it is time for the next step, what to do next and what to avoid. It ends with the moments that change a network at any size.', '',
    '## Build for growth from day one', '', GROWTH_PRINCIPLES.map(t => `- ${t}`).join('\n'), ''];
  for (const g of GROWTH_STAGES) {
    const cs = CASE_STUDIES.filter(c => g.id === 'large' ? c.size === 'Large' || c.size === 'Enterprise' : c.size === g.size);
    out.push(`## ${g.title}`, '', `*${g.people}.*`, '', g.here, '', '**Signs it is time for the next step**', '', g.signs.map(x => `- ${x}`).join('\n'), '',
      '**What to do next**', '', g.next.map(n => `- **${n[0]}:** ${n[1]}`).join('\n'), '', '**Avoid**', '', g.avoid.map(x => `- ${x}`).join('\n'), '',
      `**Case studies at this size:** ${cs.map(c => `[${c.title}](case-studies.md#${slug(c.title)})`).join(', ')}.`, '');
  }
  out.push('## Moments that change the network', '');
  for (const m of GROWTH_MOMENTS) out.push(`### ${m.title}`, '', m.do.map(x => `- ${x}`).join('\n'), '');
  return out.join('\n');
}
