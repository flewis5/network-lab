# Changelog

All notable changes to the Network Lab are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the version numbers follow [Semantic Versioning](https://semver.org/).

## [2.2.0] - 2026-12-23

### Added

- A troubleshooting lab: six faults on a simulated small business network, with logs, settings, cabling, access and command output to investigate, a diagnosis and fixes that the network then proves.
- Video tutorials that play in the page: seven explainers, three walkthroughs of everyday set-up jobs, and a fix-it video for every fault-finding ticket and troubleshooting case, with chapters, captions, a transcript and an optional voice-over.
- A searchable handbook: subnetting, the VLAN plan, ports, commands, Wi-Fi settings, firewall rule patterns, error messages, limits, playbooks and the jargon buster, to copy or download as Markdown.
- Three new cards on Start here for the troubleshooting lab, the videos and the handbook.

### Changed

- Two messages about saving and the team board no longer mention where the lab is hosted.

## [2.1.1] - 2026-12-02

### Added

- An ownership watermark in the built app: a copyright notice, a console notice shown when the page opens, and markers through the file, backed by an ownership ID that only the owner can prove they created. The owner keeps the private key outside the repository.

## [2.1.0] - 2026-12-02

### Added

- **50 case studies**, up from 20: 20 new businesses (a self-storage site, a community centre, a phone repair shop, a nursery, a building contractor with site cabins, a golf club, a fuel station, a biotech lab, a post-production studio, a radio station, a care home, a car dealership, a contact centre, a museum, a theatre, a private hospital, a secondary academy, a conference centre, a resort hotel and a borough council), and write-ups for the ten Starter briefs so they are case studies too. Every new design is also a design mission, so there are now 70 client missions.
- **Networking basics**: 13 chapters on why networking matters and how it works, from packets and layers to subnetting, routing, Wi-Fi, security, troubleshooting and modern networks, with tables to learn, links into the lab and 20 new glossary terms.
- **Interview prep**: 63 interview questions with model answers by level (service desk, support engineer, network engineer) and topic, a practice mode, progress marks that are saved, and a subnetting drill that generates questions and shows the working.
- **As you grow**: what the network looks like at each size of business, the signs it is time for the next step, what to do next and what to avoid, eight moments that change a network, and principles for building for growth. Every case study and the planner show the next steps for their size.
- Markdown versions: `docs/networking-basics.md`, `docs/interview-questions.md` and `docs/growing-your-network.md`.
- A fourth browser test suite for the new views, and engine tests that check every chapter, question, growth stage and 600 subnetting drill questions.

### Changed

- Case studies can leave out their kit: the kit planner rules size it, and large vendor-neutral designs get a core switch pair automatically.
- In designs where machines report to a server, the server now polls the machines, so machines never start connections.

## [2.0.0] - 2026-12-01

### Added

- **Start here**: a beginner's guide in 10 steps, from "what does this business need?" to a tested handover. Each step has plain-English explanations, tasks, 42 live checks in total that tick off as you build, and 46 security risks with a real-world example and how to prevent each one.
- **Startup planner**: answer a few questions about a business (seven business types, from an office to a warehouse) and get a sized design with kit, VLANs, Wi-Fi, firewall rules and priorities, ready to load onto the canvas or download as a plan.
- **20 case studies**, from a home office to a university campus, each with the brief, the recommended design, why it is designed that way, the security risks for that kind of business and how it should grow.
- **50 client missions**: 30 design missions (15 at Starter level) and 20 repair missions (8 at Starter level), where a working network has been broken in realistic ways and you find and fix the faults. The Missions tab now has filters and search.
- 28 fault types for repair missions, from a flat network and double NAT to an any-to-any rule, open Remote Desktop and machines left reachable on a factory network.
- Large-network features: access point groups, bigger subnets for large VLANs, VLAN pruning on trunks, Layer 3 core routing with ACLs and return routes, a DMZ for public servers, OT (machine) segmentation with Modbus and OPC UA, high-availability firewall and core pairs, and new networks for students and operations devices.
- Vendor-neutral enterprise reference kit (firewall and core pairs, data centre, access switches and Wi-Fi 7 access points) for the large designs.
- Security map and jargon buster in the app, plus Markdown versions of the guide, security risks, case studies, missions and glossary in `docs/`, generated from the same data as the app.
- Standalone mode: outside Claude the lab saves to browser storage and downloads files directly, so it runs from GitHub Pages or straight from the file.
- GitHub packaging: build script, engine tests, browser tests, GitHub Actions for tests and GitHub Pages, and this documentation.

### Changed

- The lab opens on Start here for new visitors, and a guide bar on every tab shows the current step and what to do next.
- Missions and case studies share one model-answer engine, so every published design is checked automatically.

### Fixed

- Phone layout: the guide steps, case study filters and planner fields now fit small screens.
- The Markdown guide names each step's tab as it appears in the lab (for example Missions rather than brief).

### Security

- Designs loaded from a file, browser storage or the cloud are cleaned first, so a crafted design file cannot inject markup or load content from another site.

## [1.0.0] - 2026-12-01

### Added

- The network simulator: topology canvas, VLANs and Wi-Fi, routing and WAN, firewall rules and policy matrix, packet tracer, review score with findings, single points of failure and a bill of materials.
- Kit catalogue with current models from Ubiquiti UniFi, SonicWall, Cisco Meraki, Fortinet and TP-Link Omada.
- Four client missions with model answers.
- Academy: seven training modules with quizzes, eight fault-finding tickets and a team readiness board.
- Exports: design file (JSON), design pack (HTML, or Markdown to copy), network diagram (SVG) and bill of materials (CSV).
