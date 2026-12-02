// ================= START HERE: NETWORKING BASICS, INTERVIEW PREP AND AS YOU GROW =================
const ivLevelLabel = id => (INTERVIEW_LEVELS.find(l => l[0] === id) || [id, id])[1];
const IV_TOPICS = [...new Set(INTERVIEW.map(q => q.topic))];
const learnTarget = to => to.indexOf('start:') === 0 ? ({ interview: 'Open Interview prep', grow: 'Open As you grow', plan: 'Open the planner' }[to.slice(6)] || 'Open') : `Open ${tabName(to)}`;
const newSeed = () => Math.floor(Math.random() * 2147483000) + 1;
const stageOfDesign = () => { const m = curMission(); return growthStageFor(m && m.size ? m.size : 'Small'); };

// ---------- networking basics ----------
function basicsView() {
  const i = Math.max(0, BASICS.findIndex(b => b.id === UI.lch)); const ch = BASICS[i];
  const read = BASICS.filter(b => P.learn[b.id]).length; const qs = INTERVIEW.filter(q => q.ch === ch.id);
  const list = BASICS.map((b, k) => `<button data-a="lch" data-id="${b.id}" class="gs${b.id === ch.id ? ' on' : ''}${P.learn[b.id] ? ' done' : ''}"${b.id === ch.id ? ' aria-current="page"' : ''}><span class="gn">${P.learn[b.id] ? '&#10003;' : k + 1}</span><span class="gt"><b>${esc(b.title)}</b><small>${b.mins} min${P.learn[b.id] ? ', read' : ''}</small></span></button>`).join('');
  return `<div class="gwrap"><div class="gside"><nav class="gsteps" aria-label="Chapters">${list}</nav>
<div class="gpractice"><small>Your progress</small><b>${read} of ${BASICS.length} chapters read</b><span class="muted">Then test yourself with the interview questions.</span><button data-a="gview" data-v="interview">Interview prep</button></div></div>
<article class="panel gstep learn" aria-labelledby="lTitle"><small class="eyebrow">Chapter ${i + 1} of ${BASICS.length}, about ${ch.mins} minutes</small><h2 id="lTitle">${esc(ch.title)}</h2>
<p class="lede">${esc(ch.intro)}</p>
${ch.parts.map(([h, t]) => `<h3>${esc(h)}</h3><p>${esc(t)}</p>`).join('')}
${ch.table ? `<h3>${esc(ch.table.caption)}</h3><div class="scroll"><table class="vt ltable"><thead><tr>${ch.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${ch.table.rows.map(r => `<tr>${r.map((c, k) => `<td${k ? '' : ' class="mono"'}>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}
<div class="remember"><b>Remember</b><ul>${ch.remember.map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
<h3>Try it in the lab</h3><ol class="gtasks">${ch.lab.map(([t, to]) => `<li><span>${esc(t)}</span><button data-a="lgo" data-t="${esc(to)}">${esc(learnTarget(to))}</button></li>`).join('')}</ol>
<h3>Words to know</h3><dl class="terms">${ch.terms.map(k => `<div><dt>${esc(GLOSSARY[k][0])}</dt><dd>${esc(GLOSSARY[k][1])}</dd></div>`).join('')}</dl>
${qs.length ? `<h3>Interview questions on this topic</h3><ul class="qlinks">${qs.map(q => `<li><button class="linkish" data-a="ivOpenQ" data-id="${q.id}">${esc(q.q)}</button> ${pill('info', ivLevelLabel(q.level))}</li>`).join('')}</ul>` : ''}
<div class="gfoot row gap wrap">${i ? `<button data-a="lch" data-id="${BASICS[i - 1].id}">Previous chapter</button>` : ''}<button class="primary" data-a="lread">${i < BASICS.length - 1 ? 'Mark as read, next chapter' : 'Mark as read and finish'}</button></div></article></div>`;
}

// ---------- interview prep ----------
function ivList() {
  const q = UI.ivSearch.trim().toLowerCase();
  return INTERVIEW.filter(x => (UI.ivLevel === 'all' || x.level === UI.ivLevel) && (UI.ivTopic === 'all' || x.topic === UI.ivTopic) && (!UI.ivRevise || P.iv[x.id] === 'revise') && (!q || `${x.q} ${x.a} ${x.topic}`.toLowerCase().includes(q)));
}
function ivPick() {
  const list = ivList(); const fresh = list.filter(x => P.iv[x.id] !== 'know' && x.id !== UI.ivq);
  const pool = fresh.length ? fresh : list.filter(x => x.id !== UI.ivq).length ? list.filter(x => x.id !== UI.ivq) : list;
  return pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null;
}
function ivCard(x) {
  const open = !!UI.ivOpen[x.id]; const ch = BASICS.find(b => b.id === x.ch) || BASICS[0]; const mark = P.iv[x.id];
  return `<article class="card ivq${mark ? ' ' + mark : ''}" id="iv-${x.id}"><div class="chead">${pill('info', ivLevelLabel(x.level))}<small>${esc(x.topic)}${mark === 'know' ? ', you know this' : mark === 'revise' ? ', to revise' : ''}</small></div><h3>${esc(x.q)}</h3>
${open ? `<p>${esc(x.a)}</p>${x.tip ? `<p class="tip"><b>Tip.</b> ${esc(x.tip)}</p>` : ''}<p class="muted">Learn it: <button class="linkish" data-a="lch" data-id="${ch.id}">${esc(ch.title)}</button></p>` : ''}
<div class="row gap wrap"><button data-a="ivToggle" data-id="${x.id}" aria-expanded="${open}">${open ? 'Hide the answer' : 'Show the answer'}</button>${open ? `<button class="${mark === 'know' ? 'primary' : ''}" data-a="ivMark" data-id="${x.id}" data-v="know" aria-pressed="${mark === 'know'}">I knew this</button><button class="${mark === 'revise' ? 'primary' : ''}" data-a="ivMark" data-id="${x.id}" data-v="revise" aria-pressed="${mark === 'revise'}">Revise later</button>` : ''}</div></article>`;
}
function interviewView() {
  const known = INTERVIEW.filter(x => P.iv[x.id] === 'know').length; const rev = INTERVIEW.filter(x => P.iv[x.id] === 'revise').length;
  const list = ivList(); const pq = UI.ivq && INTERVIEW.find(x => x.id === UI.ivq); const sd = subnetDrill(UI.sd);
  const practice = pq ? `<section class="panel ivpractice" aria-live="polite"><div class="chead"><small class="eyebrow">Practice question</small>${pill('info', ivLevelLabel(pq.level))}</div><h3>${esc(pq.q)}</h3>
${UI.ivShow ? `<p>${esc(pq.a)}</p>${pq.tip ? `<p class="tip"><b>Tip.</b> ${esc(pq.tip)}</p>` : ''}` : '<p class="muted">Say your answer out loud first, then check it.</p>'}
<div class="row gap wrap">${UI.ivShow ? '<button class="primary" data-a="ivPq" data-v="know">I knew this, next</button><button data-a="ivPq" data-v="revise">Revise later, next</button>' : '<button class="primary" data-a="ivReveal">Show the answer</button>'}<button class="ghost" data-a="ivPq" data-v="skip">Skip</button><button class="ghost" data-a="ivStop">Stop practising</button></div></section>` : '';
  const row = (k, v) => `<tr><th>${k}</th><td class="mono">${esc(v)}</td></tr>`;
  return `<div class="ivwrap">
<section class="panel"><div class="bhead"><div><h2>Questions and model answers</h2><p class="sub">${INTERVIEW.length} questions that come up in IT and network interviews, with model answers you can say out loud in a minute or two. You know ${known} of ${INTERVIEW.length}${rev ? `, with ${rev} marked to revise` : ''}.</p></div><div class="row gap wrap"><button class="primary" data-a="ivPractice">Practise a random question</button><button class="ghost" data-a="ivCopy">Copy all as Markdown</button></div></div>
<details class="ivtips"><summary>How to answer well</summary><ul class="points">${INTERVIEW_TIPS.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details></section>
${practice}
<section class="panel sdrill" aria-live="polite"><h3>Subnetting drill</h3><p>Work out the network address, broadcast address, usable range, number of usable hosts and subnet mask for <b class="mono" id="sdQ">${esc(sd.question)}</b>.</p>
${UI.sdShow ? `<table class="vt sdt"><tbody>${row('Network address', sd.network)}${row('Broadcast address', sd.broadcast)}${row('Usable range', `${sd.first} to ${sd.last}`)}${row('Usable hosts', sd.hosts.toLocaleString('en-GB'))}${row('Subnet mask', sd.mask)}</tbody></table><p class="muted">${esc(sd.working)}</p>` : ''}
<div class="row gap wrap"><button class="${UI.sdShow ? '' : 'primary'}" data-a="sdShow">${UI.sdShow ? 'Hide the answer' : 'Show the answer'}</button><button class="ghost" data-a="sdNew">New question</button><button class="ghost" data-a="lch" data-id="subnetting">Read: Subnets and CIDR</button></div></section>
<div class="mfilters"><div class="seg" role="group" aria-label="Level">${[['all', 'All levels']].concat(INTERVIEW_LEVELS).map(([k, l]) => `<button data-a="ivLevel" data-v="${k}" class="${UI.ivLevel === k ? 'on' : ''}" aria-pressed="${UI.ivLevel === k}">${esc(l)}</button>`).join('')}</div>
<label class="f inline"><span>Topic</span><select id="ivTopic" data-c="ivTopic">${[['all', 'All topics']].concat(IV_TOPICS.map(t => [t, t])).map(([k, l]) => `<option value="${esc(k)}"${UI.ivTopic === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
<input id="ivSearch" type="search" placeholder="Search, for example DHCP or VLAN" value="${esc(UI.ivSearch)}" data-i="ivsearch" aria-label="Search the interview questions">
<label class="chk"><input type="checkbox" id="ivRevise" data-c="ivRevise"${UI.ivRevise ? ' checked' : ''}> Only questions to revise</label></div>
<p class="muted" id="ivCount">${list.length} question${list.length === 1 ? '' : 's'}</p>
<div class="cards ivcards">${list.map(ivCard).join('') || '<p class="muted">No questions match. Clear the filters to see them all.</p>'}</div></div>`;
}

// ---------- as you grow ----------
function nextList(stage, n) { return `<div class="nexts">${stage.next.slice(0, n || stage.next.length).map(([a, t]) => `<div class="next"><b>${esc(a)}</b><p>${esc(t)}</p></div>`).join('')}</div>`; }
function growthView() {
  const g = GROWTH_STAGES.find(x => x.id === UI.gstage) || stageOfDesign();
  const cs = CASE_STUDIES.filter(c => (g.id === 'large' ? c.size === 'Large' || c.size === 'Enterprise' : c.size === g.size));
  return `<div class="growwrap">
<section class="panel"><div class="bhead"><div><h2>Pick the size of the business</h2><p class="sub">A network that suits five people will not suit fifty. Pick a size to see what the network usually looks like, the signs it is time for the next step, and what to do next.</p></div><button class="ghost" data-a="growCopy">Copy as Markdown</button></div>
<div class="seg" role="group" aria-label="Business size">${GROWTH_STAGES.map(x => `<button data-a="gstage" data-v="${x.id}" class="${x.id === g.id ? 'on' : ''}" aria-pressed="${x.id === g.id}">${esc(x.title)}</button>`).join('')}</div></section>
<section class="panel gstage" aria-labelledby="gsTitle"><small class="eyebrow">${esc(g.people)}</small><h2 id="gsTitle">${esc(g.title)}</h2><p class="lede">${esc(g.here)}</p>
<div class="gcols"><div><h3>Signs it is time for the next step</h3><ul class="points">${g.signs.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div><div><h3>Avoid</h3><ul class="points">${g.avoid.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<h3>What to do next</h3>${nextList(g)}
<h3>Case studies at this size</h3><div class="row gap wrap">${cs.map(c => `<button class="ghost" data-a="caseOpen" data-id="${c.id}">${esc(c.title)}</button>`).join('')}</div></section>
<section class="panel"><h2>Moments that change the network</h2><p class="sub">Whatever the size of the business, these are the moments to look at the design again.</p><div class="moments">${GROWTH_MOMENTS.map(m => `<article class="card moment"><h3>${esc(m.title)}</h3><ul class="points">${m.do.map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('')}</div></section>
<section class="panel"><h2>Build for growth from day one</h2><ul class="points">${GROWTH_PRINCIPLES.map(x => `<li>${esc(x)}</li>`).join('')}</ul><div class="row gap wrap"><button class="primary" data-a="gview" data-v="plan">Plan a network for your business</button><button data-a="tab" data-t="cases">Browse the case studies</button></div></section></div>`;
}
// the growth section shown on every case study and in the planner
function growthPanel(stage, own) {
  return `${own ? `<p>${esc(own)}</p>` : ''}<h3>The usual next steps at this size (${esc(stage.people)})</h3>${nextList(stage, 3)}<p><button class="linkish" data-a="growOpen" data-v="${stage.id}">Read As you grow</button> for the signs it is time, what to avoid, and the moments that change a network.</p>`;
}

// ---------- actions ----------
AFTER.start = () => {
  if (!UI.ivScroll) return;
  const id = UI.ivScroll; UI.ivScroll = null;
  setTimeout(() => { const el = document.getElementById('iv-' + id); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'start' }); }, 0);
};
Object.assign(ACT, {
  lch(el) { UI.lch = el.dataset.id; UI.gv = 'basics'; goTab('start'); render(); viewTop(); },
  lread() {
    const i = Math.max(0, BASICS.findIndex(b => b.id === UI.lch)); P.learn[BASICS[i].id] = Date.now(); saveProgress();
    if (i < BASICS.length - 1) UI.lch = BASICS[i + 1].id; else toast('All chapters read. Test yourself in Interview prep.');
    render(); viewTop();
  },
  lgo(el) { const t = el.dataset.t; if (t.indexOf('start:') === 0) { UI.gv = t.slice(6); goTab('start'); } else goTab(t); render(); viewTop(); },
  ivOpenQ(el) { const id = el.dataset.id; Object.assign(UI, { gv: 'interview', ivLevel: 'all', ivTopic: 'all', ivSearch: '', ivRevise: false, ivScroll: id }); UI.ivOpen[id] = true; goTab('start'); render(); },
  ivToggle(el) { const id = el.dataset.id; UI.ivOpen[id] = !UI.ivOpen[id]; render(); },
  ivMark(el) { const id = el.dataset.id, v = el.dataset.v; if (P.iv[id] === v) delete P.iv[id]; else P.iv[id] = v; saveProgress(); render(); },
  ivPractice() { UI.ivq = ivPick(); UI.ivShow = false; if (!UI.ivq) toast('No questions match the filters', 'warn'); render(); viewTop(); },
  ivReveal() { UI.ivShow = true; render(); },
  ivPq(el) { const v = el.dataset.v; if (UI.ivq && v !== 'skip') { P.iv[UI.ivq] = v; saveProgress(); } UI.ivq = ivPick(); UI.ivShow = false; render(); },
  ivStop() { UI.ivq = null; UI.ivShow = false; render(); },
  ivLevel(el) { UI.ivLevel = el.dataset.v; render(); },
  ivCopy() { copyText(interviewMarkdown()); },
  sdShow() { UI.sdShow = !UI.sdShow; render(); },
  sdNew() { UI.sd = newSeed(); UI.sdShow = false; render(); },
  gstage(el) { UI.gstage = el.dataset.v; render(); },
  growOpen(el) { UI.gstage = el.dataset.v; UI.gv = 'grow'; goTab('start'); render(); viewTop(); },
  growCopy() { copyText(growthMarkdown()); }
});
Object.assign(CHG, {
  ivTopic(el) { UI.ivTopic = el.value; render(); },
  ivRevise(el) { UI.ivRevise = el.checked; render(); }
});
Object.assign(INP, {
  ivsearch(el) { UI.ivSearch = el.value; render(); }
});
