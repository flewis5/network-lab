// ================= SHARED ADD-ONS: GLUE =================
// The videos, the handbook and the troubleshooting lab (xvideos.js, xhandbook.js, xtrouble.js) are shared by the
// 8/24 Elite labs. In this lab S is the network design, so the add-ons keep their own state here, saved in this
// browser, and this file gives them the few helpers they expect from a lab.
const XLSK = 'nl824.addons.v1';
const XSTORE = (() => { const x = lsGet(XLSK); const o = x && typeof x === 'object' ? x : {}; if (!o.done || typeof o.done !== 'object') o.done = {}; return o; })();
function XSTATE() { return XSTORE; }
function XTAB() { return UI.tab; }
function save() { lsSet(XLSK, XSTORE); }
const after = [];
const ON_CHANGE = [], ON_INPUT = [], ON_KEY = [];
const CTRY = () => ({ key: 'uk', label: 'United Kingdom' });
const loc = s => s;
function go(tab) { UI.tab = tab; UI.pop = null; UI.menu = false; try { if (location.hash.slice(1) !== tab) history.replaceState(null, '', '#' + tab); } catch (e) { } render(); }
// After each of these tabs is drawn: run the add-ons' hooks, then keep their progress in this browser.
['videos', 'handbook', 'trouble'].forEach(t => { AFTER[t] = () => { while (after.length) { try { after.shift()(); } catch (e) { console.error(e); } } save(); }; });

Object.entries({
  globe: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',
  dns: 'M4 5h16v5H4zM4 14h16v5H4zM7 7.5h.5M7 16.5h.5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  route: 'M5 19a2 2 0 1 0 0-.1M19 5a2 2 0 1 0 0-.1M5 17V9a3 3 0 0 1 3-3h6M19 7v8a3 3 0 0 1-3 3h-6',
  wifi: 'M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0M12 19.5v.5',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.5',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  layers: 'M12 3l9 4.5-9 4.5-9-4.5zM3 12l9 4.5 9-4.5M3 16.5l9 4.5 9-4.5',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  tunnel: 'M3 18V11a9 9 0 0 1 18 0v7M7 18v-7a5 5 0 0 1 10 0v7',
  people: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7zM2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14c2.4.8 4 2.9 4 6',
  academy: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5'
}).forEach(([k, d]) => { if (!ICONS[k]) ICONS[k] = d; });
Object.entries({
  trouble: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  videos: 'M3 5h18v14H3zM10 9l5 3-5 3z',
  handbook: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11'
}).forEach(([k, d]) => { if (!GICONS[k]) GICONS[k] = d; });

// A walkthrough built from a list of fields: each field has its default and the safe answer, and a check that says
// what is wrong with a value. The video engine turns it into the screen, step by step.
function netWalk(d) {
  const clone = x => JSON.parse(JSON.stringify(x == null ? null : x));
  const def = {}, rec = {}; d.fields.forEach(x => { def[x.k] = clone(x.def); rec[x.k] = clone(x.rec); });
  const desc = (x, v) => {
    if (x.type === 'chk') return { type: 'chk', on: !!v, l: x.l || x.label };
    if (x.type === 'radio' || x.type === 'multi') return { type: x.type, opts: x.opts.map(o => [o[1], x.type === 'multi' ? (v || []).includes(o[0]) : String(v) === String(o[0])]) };
    if (x.type === 'sel') return { type: 'sel', text: (x.opts.find(o => String(o[0]) === String(v)) || ['', ''])[1] };
    return { type: 'text', text: v == null ? '' : String(v) };
  };
  const say = (x, v) => {
    const D = desc(x, v);
    if (D.type === 'chk') return (D.on ? 'Tick ' : 'Untick ') + D.l + '.';
    if (D.type === 'radio') { const o = D.opts.find(y => y[1]); return 'Choose ' + (o ? o[0] : 'the right option') + '.'; }
    if (D.type === 'multi') { const on = D.opts.filter(y => y[1]).map(y => y[0]); return on.length ? 'Tick ' + vList(on) + '.' : 'Untick every option.'; }
    if (D.type === 'sel') return 'Choose ' + D.text + '.';
    return D.text !== '' ? 'Type ' + D.text + '.' : 'Leave it empty.';
  };
  const issues = f => { const o = {}; d.fields.forEach(x => { const r = x.chk && x.chk(f); if (r) o[x.k] = { lvl: r[0], msg: r[1] }; }); return o; };
  return {
    id: d.id, area: d.area, level: d.level, dot: 'brand', title: d.title, desc: d.desc, brief: d.brief, tab: d.tab,
    portal: { name: '8/24 Elite Network Lab', url: '', short: 'Network Lab' }, verb: d.verb || 'Save', done: d.done || 'Saved',
    ruleTitle: d.ruleTitle || 'Checks', crumb: d.crumb, secs: d.secs, def, rec, endCap: d.endCap,
    fields: (sec, f) => { const iss = issues(f); return d.fields.filter(x => x.sec === sec).map(x => Object.assign(desc(x, f[x.k]), { k: x.k, label: x.label, issue: iss[x.k] || null })); },
    steps: () => {
      const out = []; const f = clone(def);
      d.secs.forEach(([sec]) => d.fields.filter(x => x.sec === sec).forEach(x => {
        if (JSON.stringify(f[x.k]) === JSON.stringify(rec[x.k])) return;
        const iss = issues(f)[x.k]; const set = say(x, rec[x.k]);
        out.push({ k: x.k, sec, label: x.label, keys: [x.k], set: iss ? set : x.label + ': ' + set.replace(/^./, c => c.toLowerCase()), why: x.why || '', issue: iss ? iss.msg : '' });
        f[x.k] = clone(rec[x.k]);
      }));
      return out;
    },
    review: f => d.rule(f), created: f => d.created(f), tests: f => (d.tests ? d.tests(f) : [])
  };
}
