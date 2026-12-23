# Working on the Network Lab

This guide is for the 8/24 Elite team: how to change the lab, add missions and case studies, and keep everything checked.

## Set up

- **Node.js 18 or later.** There are no packages to install: the build and the engine tests use only Node itself.
- **For the browser tests (optional on your own computer, always run on GitHub):** Python 3.9 or later, then:

  ```bash
  pip install -r test/requirements.txt
  python -m playwright install chromium
  ```

## The everyday loop

1. Change files in `src/`. Never edit `dist/index.html` or the Markdown files in `docs/` by hand: the build writes them.
2. `npm run build` writes `dist/index.html` (the whole lab in one file) and the Markdown docs.
3. `npm test` checks every mission, case study, repair, planner combination and guide step.
4. Open `dist/index.html` in your browser, or run `npm start` and go to http://localhost:8080, and try your change.
5. `npm run test:ui` runs the four browser suites (set `PYTHON` if your Python command is not `python3`).
6. Commit `src/`, `dist/` and `docs/` together. GitHub runs `npm run check`, which fails if the built files do not match the source.

## House style

- **UK English and plain words.** Write for someone who has never set up a network. Explain jargon the first time it appears, and add new terms to `GLOSSARY` in `src/guide-data.js`.
- **No en or em dashes.** Use colons, commas or "to". The build stops if it finds one in the app or the docs.
- **Real examples need a source.** Any real incident, statistic or rule must have an entry in `SOURCES` in `src/guide-data.js`. Do not invent numbers.
- **Kit facts come from datasheets.** Note the month you checked them, and keep prices out of the lab.
- **Fictional clients only.** No real client names, addresses, IP plans or passwords.

## Where things live

| File | What it holds |
| --- | --- |
| `src/data.js` | Network roles and VLAN numbers, device types, services and ports, vendor stacks, the kit catalogue, the original four missions, fault-finding tickets and academy modules |
| `src/cases.js` | Case studies (`CASES`), Starter briefs (`STARTERS`) and repair missions (`REPAIRS`) |
| `src/guide-data.js` | The 10 guide steps with their security risks, the glossary, planner business types and sources |
| `src/learn-data.js` | Networking basics chapters (`BASICS`), the interview question bank (`INTERVIEW`) and interview tips |
| `src/growth-data.js` | Growth stages (`GROWTH_STAGES`), the moments that change a network (`GROWTH_MOMENTS`) and growth principles |
| `src/engine.js` | The simulator: addressing, routing, firewall, packet traces, the audit, model answers, the planner, the repair faults (`FAULTS`) and the subnetting drill |
| `src/docs.js` | Writes the Markdown versions of the guide, basics, interview questions, growth advice, security risks, case studies, missions and glossary |
| `src/ui-core.js`, `src/ui-views.js`, `src/ui-guide.js`, `src/ui-learn.js` | The interface (`ui-learn.js` holds Networking basics, Interview prep and As you grow) |
| `src/style.css`, `src/shell.html` | Styles and the page shell |
| `src/xvideos.js`, `src/xhandbook.js`, `src/xtrouble.js`, `src/xstyles.css` | The video player, handbook and troubleshooting lab shared by the 8/24 Elite labs. Change them in every lab at once |
| `src/xglue.js`, `src/xlab.js`, `src/xnet.css` | Connect the shared add-ons to this lab, which keeps their progress in the browser apart from the design |
| `src/xexplain.js`, `src/xwalks.js`, `src/xhb.js`, `src/xtrb.js`, `src/xcases.js` | Explainer and walkthrough videos, the handbook, the simulated network and the troubleshooting cases, with the write-ups for the fault-finding tickets' videos |
| `scripts/build.js` | Joins everything into `dist/index.html` and writes `docs/` |
| `test/` | Engine tests (Node) and browser tests (Python and Playwright) |

## Add a design mission or case study

Add an object to `CASES` in `src/cases.js`. Every design mission is also a case study, and its model answer is built from `ref`.

```js
{ id: 'opticians', title: 'Clearview Opticians', level: 'Starter', size: 'Micro',
  sector: 'High street opticians', staff: 6, area: 120, floors: 1,
  isp: 'FTTP 300 Mbps', mbps: 300, site: 1,
  short: 'One line for the case study card.',
  story: 'The client brief, as the client would tell it.',
  reqs: ['What the network must do', 'One requirement per line'],
  eps: [['desktop', 3, 'wired', 'corp', 'Practice PCs'], ['laptop', 2, 'wireless', 'corp', 'Optometrist laptops'], ['pos', 1, 'wired', 'pos', 'Till'], ['guest', 10, 'wireless', 'guest', 'Customers']],
  ref: { stack: 'unifi', gw: 'ucg-max', sw: ['usw-lite-16-poe'], ap: 'u7-pro', aps: 1,
    isps: [{ name: 'FTTP router', label: 'FTTP 300 Mbps', mbps: 300 }],
    ssids: [{ name: 'Clearview', role: 'corp', sec: 'wpa3' }, { name: 'Clearview-Guest', role: 'guest', sec: 'wpa2-3', iso: true, limit: 10 }],
    rules: [['Admin access from Management', 'allow', 'role:mgmt', 'any', 'any'], ['Block Payments to private networks', 'block', 'role:pos', 'internal', 'any', true], ['Block Guest to private networks', 'block', 'role:guest', 'internal', 'any', true]] },
  why: ['Why the design looks the way it does, one reason per line'],
  risks: [['A risk for this kind of business', 'How the design handles it']],
  grow: 'What to change as the business grows.' }
```

- **Device groups (`eps`)** are `[type, quantity, connection, network, name, ip mode, where]`. The last two are optional. IP mode is `dhcp`, `reserved` or `static`. `where` is the switch index for wired groups or the access point group index for wireless ones.
- **Types:** `laptop`, `desktop`, `phone`, `printer`, `server`, `camera`, `nvr`, `display`, `iot`, `pos`, `mobile`, `door`, `guest`.
- **Networks (roles):** `corp`, `voice`, `guest`, `iot`, `cctv`, `servers`, `pos`, `dmz`, `ot`, `ops`, `students` and `mgmt`. Each has a fixed VLAN number in `ROLES` in `src/data.js`.
- **Kit:** `gw`, `sw` and `ap` are model ids from `CATALOGUE` in `src/data.js`. The first switch connects to the firewall and the rest connect to it. You can leave out `gw`, `sw`, `ap` and `aps`: the kit planner rules then size the kit for the brief, and large vendor-neutral designs (`stack: 'enterprise'`) get a core switch pair automatically. Anything you do give in `ref` wins.
- **Options in `ref`:** `aps` can be a number or a list of groups such as `[{ qty: 4, at: 2, name: 'Floor 1 APs' }]`; `prefix: { corp: 22 }` makes a VLAN bigger than a /24; `prune: true` trims VLANs on trunks; `l3: true` with `acls` routes between VLANs on the core switch; `swNames` and `gwName` rename devices; extra `isps` add backup lines.
- **Other options:** `branches: [{ name: 'Leeds branch', subnet: '10.2.0.0/16' }]` adds sites over VPN, and `obj` adds objectives on top of the ones the engine writes from the brief.
- **Firewall rules** are `[name, action, from, to, service, log]`. From and to can be a network (`role:corp`), a device group (`name:NAS`), `internal`, `internet`, `vpn` or `any`. Services are listed in `SERVICES` in `src/data.js`.

This example passes the tests as written, so it is a safe starting point to copy.

`npm test` then builds your model answer and fails unless it meets every objective, scores 95 or more on the review with no critical findings, and a fresh copy of the mission does not already pass.

## Add a Starter brief

Starter briefs in `STARTERS` need only the client details, `stack`, `story`, `reqs` and `eps`. The kit planner sizes the model answer automatically, so they are the quickest way to add a mission.

## Add a repair mission

Add an object to `REPAIRS` in `src/cases.js`:

```js
{ id: 'r-opticians-guest', base: 'opticians', level: 'Starter', title: 'Customers can see the practice PCs',
  faults: ['guestOpen', 'mgmtOpen'],
  ticket: 'What the client says is wrong, in their words.' }
```

`base` is the id of any design mission, and `faults` are keys of `FAULTS` in `src/engine.js`. The tests check that the mission starts broken, that every fault is detectable, and that the model answer passes.

## Add a fault type

Add an entry to `FAULTS` in `src/engine.js` with a `title`, a `hint`, the `checks` that prove it is fixed, and `apply(s)`, which breaks a working design. A check must fail after `apply` runs and pass on the model answer, otherwise the tests fail.

## Change the guide

Steps live in `GUIDE` in `src/guide-data.js`. Each security risk has a `name`, a severity (`High`, `Medium` or `Low`), `what` could go wrong, a real-world `example` and a `fix`. Every step needs at least four risks, and every term in `terms` must exist in `GLOSSARY`.

## Add kit

Add a model to `CATALOGUE` in `src/data.js` using the vendor's datasheet: ports, PoE budget, firewall and IPS throughput, Wi-Fi standard and power draw. `def: true` marks a vendor's default model in its category.

## Add a chapter or an interview question

Chapters live in `BASICS` in `src/learn-data.js`: an `id`, a `title`, the minutes it takes, an `intro`, `parts` (a heading and a paragraph each), an optional `table`, a `remember` list, `lab` links (a sentence and a tab id, or `start:interview`, `start:grow` or `start:plan`) and glossary `terms`.

Questions live in `INTERVIEW`: an `id`, a `level` (`service`, `support` or `engineer`), a `topic`, the question `q`, a model answer `a` short enough to say out loud, the chapter `ch` that explains it and an optional `tip`. The tests check that every chapter has at least one question, every term is in the glossary and every link goes somewhere real.

## Change the growth advice

`GROWTH_STAGES` in `src/growth-data.js` has one entry per size (micro, small, medium, and large and multi-site), each with what the network looks like (`here`), the `signs` it is time to move on, what to do `next` (an area and an action) and what to `avoid`. Case studies show the first three `next` items for their size, so put the most important first. `GROWTH_MOMENTS` and `GROWTH_PRINCIPLES` hold the advice that applies at any size.

## Report a problem or suggest a mission

Use the issue templates on GitHub. For security problems with the lab itself, see [SECURITY.md](SECURITY.md).
