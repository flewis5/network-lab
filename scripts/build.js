#!/usr/bin/env node
// Builds dist/index.html (one self-contained file) and the Markdown docs in docs/.
// Usage: node scripts/build.js        build the app and the docs
//        node scripts/build.js --check  fail if dist/ or docs/ are out of date, or a Markdown file uses en or em dashes
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8');
const JS = ['data.js', 'cases.js', 'guide-data.js', 'learn-data.js', 'growth-data.js', 'engine.js', 'docs.js', 'ui-core.js', 'ui-views.js', 'ui-guide.js', 'ui-learn.js', 'xglue.js', 'xexplain.js', 'xhb.js', 'xtrb.js', 'xcases.js', 'xwalks.js', 'xlab.js', 'xvideos.js', 'xhandbook.js', 'xtrouble.js', 'boot.js'];
const ENGINE = ['data.js', 'cases.js', 'guide-data.js', 'learn-data.js', 'growth-data.js', 'engine.js', 'docs.js'];
const check = process.argv.includes('--check');

// ---------- ownership watermark ----------
// The built file carries several ownership markers, in different parts of the page, plus a
// cryptographic ID: the SHA-256 of a private secret the owner keeps. Anyone can read the markers,
// but only the owner can produce a secret that hashes to the ID, which is how a copy is proven to be
// theirs. Everything is derived from src/watermark.json, so the build stays reproducible and the
// markers are identical every time (npm run check still passes). Keeping the repository private is
// what stops a copier from reading this file and finding every marker to strip.
const wm = JSON.parse(src('watermark.json'));
const b64 = s => Buffer.from(s, 'utf8').toString('base64');
function watermark(doc, w) {
  const id = w.id, firm = w.owner.split(',')[0];
  const header = `<!--\n  ${w.project}\n  Copyright ${w.year} ${w.owner}\n  ${w.notice}\n  Ownership ID (SHA-256 of a private key held by the owner): ${id}\n-->`;
  const banner = `<script>try{console.log("%c${w.project}","font:600 14px Inter,sans-serif;color:#0ea5a3");console.log("Copyright ${w.year} ${firm}. ${w.notice} Build ref ${id.slice(0, 16)}.");}catch(e){}</script>`;
  return doc
    .replace('<html lang="en-GB">', `<html lang="en-GB" data-rev="${b64(id + '|' + w.owner)}">\n${header}`)
    .replace('</style>', `:root{--build-ref:"${id.slice(0, 12)}"}\n</style>`)
    .replace('<body>', `<body>\n${banner}`)
    .replace('</body>', `<!-- b:${b64(id.split('').reverse().join(''))} -->\n</body>`);
}

// ---------- the app ----------
const js = JS.map(f => `// ---- ${f} ----\n${src(f)}`).join('\n');
if (/<\/script/i.test(js)) throw new Error('A source file contains "</script", which would break the page.');
const css = ['style.css', 'xstyles.css', 'xnet.css'].map(src).join('\n');
const html = watermark(src('shell.html').replace('/*CSS*/', () => css).replace('/*JS*/', () => js), wm);
const dashes = (html.match(/[\u2013\u2014]/g) || []).length;
if (dashes) throw new Error(`Found ${dashes} en or em dash(es): the house style uses colons and commas instead.`);
if (check) {
  const cur = fs.existsSync(path.join(root, 'dist', 'index.html')) ? fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8') : '';
  if (cur !== html) { console.error('dist/index.html is out of date: run npm run build'); process.exitCode = 1; }
} else {
  fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
  fs.writeFileSync(path.join(root, 'dist', 'index.html'), html);
  console.log(`dist/index.html  ${(Buffer.byteLength(html) / 1024).toFixed(0)} KB`);
}

// ---------- the docs, generated from the same data the app uses ----------
const ctx = { console, Math, Date, JSON, Object, Array, String, Number, Set, Map, Error };
vm.createContext(ctx);
vm.runInContext(ENGINE.map(src).join('\n') + '\n;this.__docs = { guideMarkdown, securityMarkdown, casesMarkdown, missionsMarkdown, glossaryMarkdown, basicsMarkdown, interviewMarkdown, growthMarkdown };', ctx);
const D = ctx.__docs;
const docs = {
  'beginners-guide.md': D.guideMarkdown(),
  'security-by-step.md': D.securityMarkdown(),
  'case-studies.md': D.casesMarkdown(),
  'missions.md': D.missionsMarkdown(),
  'glossary.md': D.glossaryMarkdown(),
  'networking-basics.md': D.basicsMarkdown(),
  'interview-questions.md': D.interviewMarkdown(),
  'growing-your-network.md': D.growthMarkdown()
};
let stale = 0;
for (const [name, text] of Object.entries(docs)) {
  if (/[\u2013\u2014]/.test(text)) throw new Error(`docs/${name} contains an en or em dash.`);
  const file = path.join(root, 'docs', name);
  if (check) { const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : ''; if (cur !== text) { stale++; console.error(`docs/${name} is out of date: run npm run build`); } continue; }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  console.log(`docs/${name.padEnd(26)} ${(Buffer.byteLength(text) / 1024).toFixed(0)} KB`);
}
if (check && stale) process.exitCode = 1;
if (check) {
  for (const name of ['README.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'SECURITY.md']) {
    const file = path.join(root, name);
    if (fs.existsSync(file) && /[–—]/.test(fs.readFileSync(file, 'utf8'))) { console.error(`${name} contains an en or em dash: use a colon or a comma.`); process.exitCode = 1; }
  }
}
if (check && !process.exitCode) console.log('dist/index.html and the docs are up to date.');
