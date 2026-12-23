# 8/24 Elite Network Lab

Learn to design, build and secure business networks in your browser, from a phone repair shop to a hospital and a council. No networking experience needed, and nothing to install.

The lab is a network simulator, a beginner's guide, a networking course with interview practice and a training programme in one page. Draw the network, set up the VLANs, Wi-Fi and firewall, send test traffic through it, and get a score with plain-English findings. Built by 8/24 Elite IT Services to train its engineers, and written so that a business owner can follow it too.

![Start here: the 10-step guide, the planner, networking basics, growth advice, case studies and client missions](docs/screenshots/start-here.png)

## What is inside

| | |
| --- | --- |
| **A 10-step beginner's guide** | From "what does this business need?" to a tested handover. Each step explains the idea in plain English, gives you tasks in the lab and ticks off 42 live checks as you build. |
| **Security risks at every step** | 46 risks across the 10 steps, each with what could go wrong, a real-world example and how to prevent it. |
| **Networking basics** | 13 short chapters on why networking matters and how it works: packets and layers, addressing, subnetting, DHCP and DNS, switching and VLANs, routing and NAT, TCP and UDP, Wi-Fi, security, reliability, troubleshooting and modern networks. Each chapter links to the lab and to the interview questions on that topic. |
| **Interview prep** | 63 common networking interview questions with model answers, for service desk, support engineer and network engineer roles, plus a practice mode and a subnetting drill that never runs out of questions. |
| **As you grow** | What to change as a business grows from a few people to several sites: the signs it is time, what to do next, what to avoid, and the moments that change a network, such as opening a second site. Every case study and the planner point to the right stage. |
| **A startup planner** | Answer a few questions about a business (office, shop, café, clinic, studio, training centre or warehouse) and get a sized design: kit, VLANs, Wi-Fi, firewall rules and priorities. Build it in one click, or build it yourself with the guide checking your work. |
| **50 case studies** | The best network for each business, from micro to enterprise: a self-storage site, a café, a nursery, a fuel station, a care home, a theatre, a contact centre, a hospital, a school, a council and more. Each one explains why it is designed that way and how it should grow. |
| **70 client missions** | 50 design missions from a client brief and 20 repair missions where a working network has been broken in realistic ways. 27 are Starter level. |
| **A full simulator** | Topology canvas, VLANs and Wi-Fi, routing and VPNs, firewall rules with a policy matrix, a packet tracer, single points of failure and a bill of materials. |
| **A troubleshooting lab** | Six real faults on a small business network: a full DHCP pool, a loop with spanning tree off, DNS pointing at a retired server, a meeting room access point on the wrong channel, a VPN black hole from a block-all-ICMP rule, and AirPrint lost when the printers moved VLAN. Read the firewall, DHCP, switch and Wi-Fi logs, the settings, the cabling and the command output, pin the evidence, name the cause, then choose the fixes and watch the network prove them. |
| **Video tutorials** | Videos that play inside the page, with chapters, captions, a transcript and an optional voice-over read by your device: seven explainers (how a web page reaches you, addresses and DHCP, VLANs, Wi-Fi, firewall rules, routing and VPNs, troubleshooting from the bottom up), three walkthroughs of everyday set-up jobs, and a fix-it video for every fault-finding ticket and troubleshooting case. |
| **A handbook** | A searchable reference: subnetting, the VLAN plan, ports, commands, Wi-Fi settings, firewall rule patterns, error messages, limits, playbooks and the jargon buster. One search also finds the matching tickets and cases. Copy it or download it as Markdown. |
| **An academy** | Seven training modules with quizzes and eight fault-finding tickets. |
| **Real kit** | 34 current models from Ubiquiti UniFi, SonicWall, Cisco Meraki, Fortinet and TP-Link Omada, plus vendor-neutral classes for large networks. |

## Screenshots

| | |
| --- | --- |
| ![A guide step with its security risks](docs/screenshots/guide-security-risks.png) | ![The startup planner](docs/screenshots/startup-planner.png) |
| Every guide step lists its security risks | The startup planner sizes a network from a few answers |
| ![Networking basics: the subnetting chapter](docs/screenshots/networking-basics.png) | ![Interview prep with a practice question](docs/screenshots/interview-prep.png) |
| Networking basics explains each concept, with tables to learn | Interview prep: model answers, a practice mode and a subnetting drill |
| ![As you grow](docs/screenshots/as-you-grow.png) | ![A case study](docs/screenshots/case-study.png) |
| As you grow: the signs it is time and what to do next | Case studies explain the recommended design |
| ![A design on the topology canvas](docs/screenshots/topology.png) | ![The packet tracer blocking a guest](docs/screenshots/packet-trace.png) |
| Any design opens on the canvas to explore | The packet tracer shows each hop and the rule that decided it |
| ![A repair mission](docs/screenshots/repair-mission.png) | <img src="docs/screenshots/phone-dark.png" width="260" alt="The case studies on a phone in dark mode"> |
| Repair missions start broken: find the faults and fix them | It works on phones and in dark mode |


## Use it

- **Online:** once you have switched on GitHub Pages (see below), the lab is at `https://YOUR-USERNAME.github.io/network-lab/`.
- **On your computer:** download the repository and open `dist/index.html` in Chrome, Edge, Firefox or Safari. It is one self-contained file, so you can also copy it onto a laptop or a USB stick.
- **With a local web server:** if you have Node.js 18 or later, run `npm start` and go to http://localhost:8080.

Your designs and progress are saved in your browser on that device. Use **File > Export this design (JSON)** to keep a copy or pass a design to someone else.

## Read it on GitHub

The guide and the examples are also here as documents, generated from the same data as the lab:

- [Beginner's guide](docs/beginners-guide.md): the 10 steps in full
- [Networking basics](docs/networking-basics.md): why networking matters and how it works, in 13 chapters
- [Interview questions](docs/interview-questions.md): 63 questions with model answers, by topic and level
- [As you grow](docs/growing-your-network.md): what to change at each size of business, and the moments that change a network
- [Security risks at every step](docs/security-by-step.md): one table per step
- [50 case studies](docs/case-studies.md): brief, kit, VLANs, Wi-Fi, firewall rules, reasoning and growth for each
- [70 client missions](docs/missions.md): every design and repair mission
- [Jargon buster](docs/glossary.md): 85 networking terms in plain English

## Put it on GitHub

Create the repository with whichever of these suits you. The examples assume you call it `network-lab`.

### GitHub Desktop (easiest)

1. Unzip the download, then install and sign in to [GitHub Desktop](https://desktop.github.com/).
2. Choose **File > Add local repository** and pick the `network-lab` folder. GitHub Desktop says it is not a Git repository yet and offers to create one. Accept, and leave the README, Git ignore and licence options switched off, because the folder already has them.
3. If the files appear under **Changes**, commit them with a message such as "Network Lab 2.0".
4. Click **Publish repository**. Untick **Keep this code private** if you want the free GitHub Pages website (see below).

### Command line

Create an empty repository called `network-lab` on github.com first, without a README or licence, then:

```bash
cd network-lab
git init -b main
git add .
git commit -m "Network Lab 2.0"
git remote add origin https://github.com/YOUR-USERNAME/network-lab.git
git push -u origin main
```

With the GitHub CLI you can create and push in one step instead: `gh repo create network-lab --public --source=. --push` (run it after the commit).

### Uploading in the browser

**Add file > Upload files** works, but hidden folders (names that start with a dot, such as `.github`) are easy to miss when you drag and drop. Without `.github`, the automatic tests and the website publishing do not run. If that happens, add the files with GitHub Desktop instead.

### Switch on the website (GitHub Pages)

1. In the repository, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab, choose **Deploy to GitHub Pages** and click **Run workflow**. From then on it publishes every time `main` changes.

The site appears at `https://YOUR-USERNAME.github.io/network-lab/`. On a free GitHub plan, Pages needs a public repository. Either way, GitHub says a Pages site is publicly available on the internet even if its repository is private. GitHub's guide: [configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## For developers

The lab is plain JavaScript with no frameworks and no dependencies. The build joins the source files into one HTML page and writes the Markdown docs from the same data.

```bash
npm run build    # write dist/index.html and docs/*.md
npm test         # engine tests: every mission, case study, repair, planner type, guide step, chapter and question
npm run check    # fail if dist/ or docs/ do not match the source
npm start        # serve dist/ on http://localhost:8080
npm run test:ui  # browser tests (needs Python 3 and Playwright: see test/requirements.txt)
```

```text
src/
  data.js         roles, device types, services, vendor stacks, kit catalogue, original missions, academy
  cases.js        case studies, Starter briefs and repair missions
  guide-data.js   the 10 guide steps and their security risks, glossary, planner types, sources
  learn-data.js   networking basics chapters and the interview question bank
  growth-data.js  growth stages, the moments that change a network, and growth principles
  engine.js       the simulator: addressing, routing, firewall, traces, audit, model answers, planner, faults, subnet drill
  docs.js         Markdown writers for the app's Copy buttons and the docs/ folder
  ui-*.js         the interface (ui-learn.js holds basics, interview prep and As you grow)
  style.css, shell.html
  xvideos.js, xhandbook.js, xtrouble.js, xstyles.css   the shared engines for the videos, handbook and troubleshooting lab
  xglue.js, xlab.js, xnet.css   connect them to this lab
  xexplain.js, xwalks.js, xhb.js, xtrb.js, xcases.js   the videos, the handbook, the simulated network and the six cases
scripts/          build, local server, browser test runner, README screenshots
test/             engine tests (Node) and browser tests (Python and Playwright)
dist/index.html   the built lab: one file, committed so it can be opened straight from a download
docs/             generated documents and screenshots
```

Every model answer is built by the engine and checked by the tests, so the case studies and missions cannot quietly drift out of date. The subnetting drill is checked against an independent calculation for hundreds of questions. GitHub Actions runs the engine tests, the build check and the browser tests on every push, and publishes `dist/` to GitHub Pages. To add a case study, mission, repair fault or guide content, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Accuracy and limits

- **The lab models networks logically:** addressing and DHCP, VLANs and trunks, routing tables and VPN routes, firewall rule order, NAT and port forwards, Wi-Fi security settings, switch ports and PoE budgets.
- **It does not model** radio coverage, speeds, latency or QoS, spanning tree and switching loops, dynamic routing protocols such as OSPF and BGP, IPv6, or vendor configuration commands. The Networking basics chapters still explain all of these, because they come up at work and in interviews.
- **Wi-Fi sizing is a rule of thumb:** at least one access point per floor, per 120 m² or per 30 wireless devices. Always confirm with a site survey.
- **Kit specs** come from vendor datasheets checked in December 2026. Models and specs change, and the lab holds no prices: you add your own in the bill of materials.
- **Compliance references** (Cyber Essentials, PCI DSS, the schools filtering and monitoring standards) explain why the designs look the way they do. They are not a compliance assessment.
- **Real-world examples** are summarised from the sources below.

## Privacy

The version published from this repository runs entirely in the browser: no server, no sign-up and no tracking. Designs and progress stay in the browser's storage on your device, and the only outside requests are for fonts from Google Fonts. Published as a Claude artifact, it saves to the signed-in person's storage and adds a team readiness board. See [SECURITY.md](SECURITY.md) for details and how to report a problem.

## Licence and trademarks

Copyright 2026 Pitch & Create Limited, trading as 8/24 Elite IT Services. All rights reserved: you may read the code and use the published lab, but not copy, rebrand or redistribute it without permission. See [LICENSE](LICENSE). To make the project open source instead, replace `LICENSE` with an open licence such as MIT.

UniFi, SonicWall, Meraki, Fortinet, FortiGate, Omada and other product names are trademarks of their owners. They are used only to describe real equipment, and their use does not imply endorsement.

## Sources

The security examples and rules in the guide draw on these sources:

- [NCSC: Cyber Essentials requirements for IT infrastructure v3.3 (April 2026)](https://www.ncsc.gov.uk/files/cyber-essentials-requirements-for-it-infrastructure-v3-3.pdf)
- [Verizon: 2026 Data Breach Investigations Report announcement](https://www.verizon.com/about/news/breach%2Dindustry%2Dwide%2Ddbir%2Dfinds)
- [SecurityWeek: Verizon DBIR flags major patch delays on VPNs and edge appliances (2025)](https://www.securityweek.com/verizon-dbir-flags-major-patch-delays-on-vpns-edge-appliances/)
- [BleepingComputer: Fog and Akira ransomware breach SonicWall VPN accounts (CVE-2024-40766)](https://www.bleepingcomputer.com/news/security/fog-ransomware-targets-sonicwall-vpns-to-breach-corporate-networks/)
- [Dark Reading: Colonial Pipeline attack started through a legacy VPN account](https://www.darkreading.com/attacks-breaches/colonial-pipeline-ceo-ransomware-attack-started-via-pilfered-legacy-vpn-account/d/d-id/1341237)
- [US Department of Justice: Volt Typhoon KV botnet disrupted](https://justice.gov/usao-sdtx/pr/us-government-disrupts-botnet-peoples-republic-china-used-conceal-hacking-critical)
- [US Senate Commerce Committee: kill chain analysis of the 2013 Target breach](https://commerce.senate.gov/services/files/6E528123-41FC-4C22-A696-A224BBADB6B5)
- [The Register: Verkada breach exposes 150,000 cameras (2021)](https://www.theregister.com/2021/03/10/150k_cctv_cameras_verkada_breach/)
- [Krebs on Security: hacked cameras and DVRs powered the Dyn attack (Mirai, 2016)](https://krebsonsecurity.com/2016/10/hacked-cameras-dvrs-powered-todays-massive-internet-outage/)
- [GOV.UK: consumer connectable product security regime (PSTI)](https://www.gov.uk/guidance/regulations-consumer-connectable-product-security)
- [GOV.UK: moving landlines to digital technologies (PSTN switch-off)](https://www.gov.uk/guidance/moving-landlines-to-digital-technologies)
- [PCI Security Standards Council: how do I reduce the scope of a PCI DSS assessment?](https://www.pcisecuritystandards.org/faqs/1178)
- [GOV.UK: filtering and monitoring standards for schools and colleges](https://www.gov.uk/guidance/meeting-digital-and-technology-standards-in-schools-and-colleges/filtering-and-monitoring-standards-for-schools-and-colleges)

Kit specifications come from each vendor's own datasheets and product pages.
