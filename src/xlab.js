// ================= SHARED ADD-ONS: THIS LAB'S SETTINGS =================
// XV lists the videos, XH the handbook and XT the troubleshooting lab. One product, so no scope switches.
const NET_AREAS = { basics: 'Networking basics', addr: 'Addresses, DHCP and DNS', switching: 'Switching and VLANs', wifi: 'Wi-Fi', fw: 'Firewall and security', routing: 'Routing, NAT and VPN', ops: 'Running the network' };

const XV = {
  areas: NET_AREAS,
  explainers: () => NET_EXPLAINERS,
  walks: () => NET_WALKS,
  walkText: n => n + ' walkthroughs of everyday set-up jobs',
  tickets: () => CHALLENGES.filter(c => NET_TK[c.id]).map(c => { const x = NET_TK[c.id]; return Object.assign({}, c, { area: x.area, evidence: x.evidence, q: x.q, opts: x.opts, a: x.a, why: x.why, fix: { portal: x.portal, cli: '' }, provName: 'a business network', ticket: c.ticket }); }),
  tryWalk: id => { const w = NET_WALKS.find(x => x.id === id); go(w && w.tab ? w.tab : 'start'); },
  openTicket: id => { if (!CHALLENGES.some(c => c.id === id)) return; go('brief'); ACT.startChallenge({ dataset: { id } }); },
  openModule: m => { if (m && MODULES.some(x => x.id === m)) UI.module = m; go('academy'); }
};

const XH = {
  checked: '23 December 2026',
  secs: () => NET_HB,
  title: () => 'Network handbook',
  sub: () => 'The reference to keep open on shift: subnets, the VLAN plan, ports, commands, Wi-Fi settings, firewall rule patterns, error messages, limits, playbooks and the jargon buster.',
  docTitle: () => '8/24 Elite Network Lab: the network handbook',
  file: () => 'network-handbook.md',
  placeholder: 'Search: an error, a port, a command, a term...',
  related: q => {
    const parts = String(q || '').toLowerCase().trim().split(/\s+/).filter(Boolean); const hit = txt => { const t = String(txt).toLowerCase(); return parts.every(p => t.includes(p)); };
    return [
      { h: 'Fault-finding tickets', items: CHALLENGES.filter(c => hit([c.title, c.ticket, (c.hints || []).join(' '), (NET_TK[c.id] || {}).why].join(' '))).map(c => ({ small: 'Ticket, ' + c.level, title: c.title, text: c.ticket, a: 'vTicket', data: { t: c.id }, btn: 'Open the ticket' })) },
      { h: 'Troubleshooting cases', items: NET_CASES.filter(x => hit([x.title, x.ticket, x.brief, x.why, x.learn].join(' '))).map(x => ({ small: (NET_AREAS[x.prov] || '') + ', ' + x.level, title: x.title, text: x.ticket, a: 'trOpen', data: { c: x.id }, btn: 'Open the case' })) }
    ];
  }
};

const XT = {
  scope: () => 'net',
  setScope: () => {},
  name: () => 'network',
  guideTitle: () => 'How to troubleshoot a network',
  caseOn: () => 'a business network',
  areaName: k => NET_AREAS[k] || k,
  levels: ['Starter', 'Intermediate', 'Advanced'],
  intro: () => 'Work real network faults the way you would on shift: read the firewall, DHCP, switch and Wi-Fi logs, the settings, the cabling, who has access and the command output, find the evidence, name the cause and fix it. Nothing connects to a real network.',
  env: NET_TRB_ENV, logs: NET_TRB_LOGS, fill: NET_TRB_FILL, def: NET_TRB_DEF, where: NET_TRB_WHERE, first: NET_FIRST,
  cases: NET_CASES,
  module: id => { const m = MODULES.find(x => x.id === id); return m ? { id: m.id, title: m.title } : null; },
  openModule: m => XV.openModule(m),
  vidArea: x => x.prov,
  cliTitle: 'At the command line'
};
