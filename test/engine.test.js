// Node harness: loads data.js + engine.js into one sandbox and checks model answers, challenges and traces.
const fs = require('fs'); const vm = require('vm'); const path = require('path');
const src = ['data.js', 'cases.js', 'guide-data.js', 'learn-data.js', 'growth-data.js', 'engine.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n');
const ctx = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map };
vm.createContext(ctx);
vm.runInContext(src + '\n;this.API={SCENARIOS,CHALLENGES,buildReference,missionState,challengeState,sampleState,evalObj,mkCtx,audit,trace,matrix,shadows,routingTable,bom,recommend,spof,blast,epStatus,statusAll,newState,addDevice,connect,parseCidr,ipToInt,intToIp,lookup,currentObjectives,BREAKS,MISSIONS,DESIGNS,REPAIRS,CASE_STUDIES,FAULTS,GUIDE,GLOSSARY,PLAN_TYPES,STACKS,repairState,answerState,startState,planScenario,guideChecks,stdObj,cleanDesign,BASICS,INTERVIEW,INTERVIEW_LEVELS,INTERVIEW_TIPS,GROWTH_STAGES,GROWTH_MOMENTS,GROWTH_PRINCIPLES,subnetDrill,growthStageFor,growthStageForStaff,parseCidr,intToIp};', ctx);
const A = ctx.API; let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('  FAIL', m); } };
for (const scn of A.SCENARIOS) {
  const s = A.buildReference(scn);
  const c = A.mkCtx(s);
  const res = scn.obj.map(o => ({ o, r: A.evalObj(s, o, c) }));
  const bad = res.filter(x => !x.r.pass);
  const au = A.audit(s);
  console.log(`${scn.id}: objectives ${res.length - bad.length}/${res.length}, audit ${au.score} (crit ${au.crit}), ready ${au.ready}, devices ${s.devices.length}, links ${s.links.length}`);
  bad.forEach(x => console.log('   objective FAIL:', x.o.text, '->', x.r.detail));
  au.findings.forEach(f => console.log(`   finding [${f.sev}] ${f.title}: ${f.detail}`));
  ok(!bad.length, scn.id + ' objectives'); ok(au.crit === 0, scn.id + ' no crit');
  // mission start must not pass
  const m = A.missionState(scn); const mc = A.mkCtx(m);
  const mp = scn.obj.filter(o => A.evalObj(m, o, mc).pass).length;
  console.log(`   fresh mission passes ${mp}/${scn.obj.length} (should be low), audit ${A.audit(m).score}`);
  const j = JSON.stringify(s); ok(j.length < 200000, 'size ' + j.length);
  const b = A.bom(s); ok(b.lines.length > 3, 'bom');
  const sp = A.spof(s); console.log('   SPOF:', sp.slice(0, 3).map(r => `${r.dev.name}:${r.n}${r.inet ? '+inet' : ''}`).join(', '));
}
for (const ch of A.CHALLENGES) {
  const s = A.challengeState(ch); const c = A.mkCtx(s);
  const res = ch.checks.map(o => A.evalObj(s, o, c));
  const passing = res.filter(r => r.pass).length;
  console.log(`${ch.id}: broken state passes ${passing}/${res.length}: ${res.map(r => r.detail).join(' | ')}`);
  ok(passing < res.length, ch.id + ' should start broken');
}
// traces
{
  const s = A.buildReference(A.SCENARIOS[0]);
  const by = n => s.devices.find(d => d.name === n);
  const show = (a, b, svc) => { const r = A.trace(s, { src: a, dst: b, svc }); console.log(`trace ${a === 'internet' ? 'internet' : by.n || a} -> ${b} ${svc}: ${r.verdict} (${r.why})`); return r; };
  const r1 = A.trace(s, { src: by('Patient devices').id, dst: by('Practice server').id, svc: 'smb' }); console.log('guest->server smb', r1.verdict, r1.why); ok(r1.verdict === 'blocked', 'guest blocked');
  const r2 = A.trace(s, { src: by('Surgery PCs').id, dst: by('Practice server').id, svc: 'smb' }); console.log('surgery->server smb', r2.verdict, r2.why); ok(r2.verdict === 'allowed', 'staff allowed');
  r2.steps.forEach(x => console.log('    -', x.s, x.t, '|', x.d || ''));
  const r3 = A.trace(s, { src: by('Staff laptops').id, dst: 'internet', svc: 'https' }); console.log('laptop->internet', r3.verdict); ok(r3.verdict === 'allowed', 'internet');
  r3.steps.forEach(x => console.log('    -', x.s, x.t, '|', x.d || ''));
  const r4 = A.trace(s, { src: 'internet', dst: by('Practice server').id, svc: 'rdp' }); console.log('inet->server rdp', r4.verdict); ok(r4.verdict === 'blocked', 'inbound blocked');
  const r5 = A.trace(s, { src: by('Reception PCs').id, dst: 'gateway', svc: 'https' }); console.log('corp->gw admin', r5.verdict, r5.why); ok(r5.verdict === 'blocked', 'mgmt restricted');
  const r6 = A.trace(s, { src: by('Reception PCs').id, dst: by('Surgery PCs').id, svc: 'smb' }); console.log('corp->corp', r6.verdict, r6.why); ok(r6.verdict === 'allowed', 'same vlan');
  const mx = A.matrix(s); console.log('matrix rows', mx.rows.length, mx.rows.map(r => r.src.label + ':' + r.cells.map(c => c.st[0]).join('')).join(' '));
  console.log('routing', A.routingTable(s).map(r => r.dest + '>' + r.via).join(', '));
  const bl = A.blast(s, by('Patient devices').id); console.log('blast guest:', bl.res.length, 'targets, inet', bl.inet, 'gw', bl.gw.join(','));
}
{
  const scn = A.SCENARIOS[3]; const s = A.buildReference(scn); const by = n => s.devices.find(d => d.name === n);
  const b = s.devices.find(d => d.type === 'branch');
  const r = A.trace(s, { src: by('Staff laptops').id, dst: b.id, svc: 'https' }); console.log('acc laptop->branch', r.verdict, r.why); r.steps.forEach(x => console.log('    -', x.s, x.t, '|', x.d || ''));
  const r2 = A.trace(s, { src: b.id, dst: by('File and practice servers').id, svc: 'smb' }); console.log('branch->server smb', r2.verdict, r2.why);
}
{
  const scn = A.SCENARIOS[2]; const s = A.buildReference(scn); const by = n => s.devices.find(d => d.name === n);
  const r = A.trace(s, { src: by('Staff MacBooks').id, dst: 'internet', svc: 'https', wanDown: ['primary'] }); console.log('agency failover', r.verdict); r.steps.filter(x => x.s !== 'info').forEach(x => console.log('    -', x.s, x.t, '|', x.d || ''));
}
{ // sample state + kit recommender
  const s = A.sampleState(); const au = A.audit(s); console.log('sample audit', au.score, 'crit', au.crit, au.findings.map(f => f.title).join(' / '));
  const rec = A.recommend({ staff: 20, perStaff: 2, guests: 10, area: 250, floors: 1, desks: 6, phones: 20, cameras: 4, printers: 2, servers: 1, other: 0, isp: 500, growth: 20 }, 'unifi');
  console.log('recommend', rec.gw.code, rec.aps, rec.apModel.code, rec.sw && rec.sw.n + 'x' + rec.sw.model.code, rec.ports, rec.poeNeed);
  for (const st of ['meraki', 'fortinet', 'omada', 'sonicwall']) { const r = A.recommend({ staff: 20, perStaff: 2, guests: 10, area: 250, floors: 1, desks: 6, phones: 20, cameras: 4, printers: 2, servers: 1, other: 0, isp: 500, growth: 20 }, st); console.log('  ', st, r.gw.code, r.gwShort ? '(short)' : '', r.sw ? r.sw.n + 'x' + r.sw.model.code : 'none', r.aps + 'x' + r.apModel.code); }
}
{ // building from scratch, assist off
  const s = A.newState(); s.meta.assist = false;
  const g = A.addDevice(s, 'gateway'); const sw = A.addDevice(s, 'switch'); const lap = A.addDevice(s, 'desktop', { qty: 3 });
  const isp = A.addDevice(s, 'isp'); console.log('c1', A.connect(s, g.id, isp.id).ok, A.connect(s, sw.id, g.id).ok, A.connect(s, lap.id, sw.id).ok, A.connect(s, sw.id, isp.id).msg);
  const r = A.trace(s, { src: lap.id, dst: 'internet', svc: 'https' }); console.log('scratch trace', r.verdict, r.why);
  ok(r.verdict === 'allowed', 'scratch works on VLAN 1');
}

// ---------- every design mission: the model answer meets its brief ----------
for (const m of A.DESIGNS) {
  const s = A.buildReference(m); const c = A.mkCtx(s);
  const bad = m.obj.filter(o => !A.evalObj(s, o, c).pass); const au = A.audit(s);
  ok(!bad.length, `${m.id} model answer objectives: ${bad.map(o => o.text).join('; ')}`);
  ok(au.crit === 0 && au.score >= 95, `${m.id} model answer audit ${au.score}, crit ${au.crit}`);
  const fresh = A.startState(m); const fc = A.mkCtx(fresh);
  ok(m.obj.filter(o => A.evalObj(fresh, o, fc).pass).length < m.obj.length, `${m.id} fresh mission should not already pass`);
}
console.log(`designs checked: ${A.DESIGNS.length}`);
// ---------- every repair mission starts broken, each fault is detectable, the fix passes ----------
for (const r of A.REPAIRS) {
  const s = A.repairState(r); const c = A.mkCtx(s);
  ok(r.obj.some(o => !A.evalObj(s, o, c).pass), `${r.id} should start broken`);
  for (const f of r.faults) ok(A.FAULTS[f].checks.some(o => !A.evalObj(s, o, c).pass), `${r.id}: fault ${f} is not detectable`);
  const fixed = A.answerState(r); const fc = A.mkCtx(fixed);
  ok(r.obj.every(o => A.evalObj(fixed, o, fc).pass), `${r.id}: the repaired design should pass`);
}
console.log(`repairs checked: ${A.REPAIRS.length}`);
ok(A.MISSIONS.length >= 50, 'there should be at least 50 client missions'); ok(A.CASE_STUDIES.length >= 20, 'there should be at least 20 case studies');
ok(new Set(A.MISSIONS.map(m => m.id)).size === A.MISSIONS.length, 'mission ids must be unique');
// ---------- the startup planner works for every business type and vendor stack ----------
{
  let n = 0;
  for (const t of Object.keys(A.PLAN_TYPES)) for (const st of Object.keys(A.STACKS)) for (const extra of [{}, { backup: true, branch: true, remote: true }]) {
    const scn = A.planScenario(Object.assign({ name: 'Plan ' + t, type: t, stack: st, mbps: 300 }, A.PLAN_TYPES[t], extra));
    const s = A.buildReference(scn); const c = A.mkCtx(s); const au = A.audit(s);
    const bad = A.currentObjectives(s).filter(o => !A.evalObj(s, o, c).pass);
    ok(!bad.length && au.crit === 0, `planner ${t}/${st}: ${bad.map(o => o.text).join('; ')} crit ${au.crit}`); n++;
  }
  console.log(`planner combinations checked: ${n}`);
}
// ---------- guide: every step has content and its checks resolve ----------
{
  const m = A.DESIGNS.find(x => x.id === 'startup');
  const g0 = A.guideChecks(A.startState(m), {}), g1 = A.guideChecks(A.buildReference(m), { traced: true, exported: true });
  for (const st of A.GUIDE) {
    ok(st.vulns.length >= 4 && st.terms.every(k => A.GLOSSARY[k]), `guide step ${st.id} content`);
    ok(g0[st.id].length === st.checks.length, `guide step ${st.id}: every check resolves`);
    ok(g1[st.id].every(x => x.pass), `guide step ${st.id}: model answer passes ${g1[st.id].filter(x => !x.pass).map(x => x.text).join('; ')}`);
  }
  console.log('guide steps checked:', A.GUIDE.length, 'fresh:', A.GUIDE.map(st => g0[st.id].filter(x => x.pass).length + '/' + g0[st.id].length).join(' '));
}
// ---------- design files are cleaned: real designs pass through unchanged, crafted ones lose their markup ----------
{
  const all = [];
  for (const d of A.DESIGNS) all.push(A.buildReference(d), A.startState(d));
  for (const r of A.REPAIRS) all.push(A.repairState(r), A.answerState(r));
  for (const t of Object.keys(A.PLAN_TYPES)) all.push(A.buildReference(A.planScenario(Object.assign({ name: "O'Brien & Sons Café", type: t, stack: 'unifi', mbps: 300 }, A.PLAN_TYPES[t]))));
  const changed = all.filter(s => { const j = JSON.parse(JSON.stringify(s)); return JSON.stringify(A.cleanDesign(j)) !== JSON.stringify(j); });
  ok(!changed.length, `cleanDesign changed ${changed.length} real designs`);
  const evil = JSON.parse(JSON.stringify(A.buildReference(A.DESIGNS[0])));
  evil.vlans[1].col = 'red;background:url(https://example.com/x)'; evil.vlans[1].id = '<img src=x onerror=alert(1)>';
  evil.devices[3].type = 'laptop" onmouseover="alert(1)'; evil.firewall.rules[0].action = 'allow"><svg onload=alert(1)>';
  evil.checklist = JSON.parse('{"__proto__": {"polluted": 1}, "ok": true}');
  const c = A.cleanDesign(evil);
  const vals = [c.vlans[1].col, String(c.vlans[1].id), c.devices[3].type, c.firewall.rules[0].action];
  ok(vals.every(v => !/[<>"'`;]/.test(v) && !/url\(/i.test(v)), 'cleanDesign strips markup from settings: ' + vals.join(' | '));
  ok(c.vlans[1].col === '#94a3b8' && ({}).polluted === undefined && A.cleanDesign('nope') === null, 'cleanDesign colours, prototype and bad input');
  console.log('design cleaning checked on', all.length, 'designs');
}
// ---------- networking basics, interview prep and growth content ----------
{
  const TABS = ['start', 'brief', 'cases', 'equipment', 'topology', 'vlans', 'routing', 'firewall', 'simulate', 'review', 'academy'];
  const VIEWS = ['steps', 'basics', 'interview', 'plan', 'grow', 'security', 'words'];
  const chapters = new Set(A.BASICS.map(b => b.id));
  ok(chapters.size === A.BASICS.length, 'chapter ids are unique');
  for (const b of A.BASICS) {
    ok(b.parts.length >= 4 && b.remember.length >= 3 && b.intro && b.mins > 0, `chapter ${b.id} has content`);
    ok(b.terms.every(k => A.GLOSSARY[k]), `chapter ${b.id}: every term is in the glossary`);
    ok(b.lab.every(l => TABS.includes(l[1]) || (l[1].startsWith('start:') && VIEWS.includes(l[1].slice(6)))), `chapter ${b.id}: lab links point somewhere real`);
    ok(A.INTERVIEW.some(q => q.ch === b.id), `chapter ${b.id} has at least one interview question`);
    if (b.table) ok(b.table.rows.every(r => r.length === b.table.head.length), `chapter ${b.id}: table rows match the header`);
  }
  const levels = new Set(A.INTERVIEW_LEVELS.map(l => l[0])); const ids = A.INTERVIEW.map(q => q.id);
  ok(new Set(ids).size === ids.length, 'interview question ids are unique');
  for (const q of A.INTERVIEW) ok(levels.has(q.level) && chapters.has(q.ch) && /[?.]$/.test(q.q) && q.a.length > 60, `interview question ${q.id} is complete`);
  ok(A.INTERVIEW.length >= 60 && A.INTERVIEW_TIPS.length >= 5, 'interview bank has at least 60 questions and the tips');
  // the subnetting drill must always be right: check it against an independent calculation
  const toInt = ip => ip.split('.').reduce((a, o) => a * 256 + +o, 0);
  let drills = 0;
  for (let seed = 1; seed <= 600; seed++) {
    const d = A.subnetDrill(seed); const size = 2 ** (32 - d.prefix); const ip = toInt(d.ip); const net = Math.floor(ip / size) * size;
    const good = toInt(d.network) === net && toInt(d.broadcast) === net + size - 1 && toInt(d.first) === net + 1 && toInt(d.last) === net + size - 2 && d.hosts === size - 2 && toInt(d.mask) === 2 ** 32 - size && d.question === `${d.ip}/${d.prefix}`;
    ok(good, `subnet drill seed ${seed}: ${d.question}`); if (good) drills++;
  }
  ok(A.subnetDrill(42).question === A.subnetDrill(42).question, 'the same seed gives the same drill question');
  ok(A.GROWTH_STAGES.length === 4 && A.GROWTH_STAGES.every(g => g.signs.length >= 3 && g.next.length >= 4 && g.avoid.length >= 2 && g.here), 'growth stages are complete');
  ok(A.GROWTH_MOMENTS.length >= 6 && A.GROWTH_MOMENTS.every(m => m.do.length >= 3) && A.GROWTH_PRINCIPLES.length >= 5, 'growth moments and principles are complete');
  ok(A.CASE_STUDIES.every(c => A.growthStageFor(c.size) && (A.growthStageFor(c.size).size === c.size || c.size === 'Enterprise')), 'every case study size has a growth stage');
  ok(A.growthStageForStaff(5).id === 'micro' && A.growthStageForStaff(30).id === 'small' && A.growthStageForStaff(120).id === 'medium' && A.growthStageForStaff(900).id === 'large', 'planner staff numbers map to growth stages');
  console.log(`learning content checked: ${A.BASICS.length} chapters, ${A.INTERVIEW.length} questions, ${drills} subnet drills, ${A.GROWTH_STAGES.length} growth stages`);
}
console.log(fails ? `\n${fails} FAILURES` : '\nALL OK');
process.exitCode = fails ? 1 : 0;
