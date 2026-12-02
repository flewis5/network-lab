# As you grow: what to change as the business grows

A network that suits five people will not suit fifty. This guide shows what the network usually looks like at each size, the signs it is time for the next step, what to do next and what to avoid. It ends with the moments that change a network at any size.

## Build for growth from day one

- Pick an address plan that scales: 10.<site>.<vlan>.0/24 leaves room for hundreds of sites and VLANs.
- Buy switches with about 20% spare ports and PoE budget, and kit that is managed from one platform.
- Prefer cloud-managed kit, so adding a site or a switch does not need a specialist visit.
- Put identity first: one account per person with MFA, so access follows people rather than devices or desks.
- Document as you go: a diagram, an IP plan and the passwords in a vault.
- Track each device's end-of-support date and replace it before then. Never run a firewall that no longer gets security updates.
- Review the network every year, or every 10 to 20 new starters, whichever comes first.

## Micro business

*1 to 9 people.*

Often the ISP's router and its Wi-Fi, a few laptops, a printer and everything in the cloud. It works, but it is usually flat: guests, card machines and staff share one network, and nobody knows the router's admin password. The micro case studies show the better version: a small business firewall, one PoE switch and a VLAN for each kind of device.

**Signs it is time for the next step**

- You are heading past 10 people
- You take card payments, or have cameras or smart devices
- Visitors or customers ask for Wi-Fi
- A customer, insurer or contract asks about Cyber Essentials
- The Wi-Fi does not reach every room, or slows when everyone is in

**What to do next**

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.
- **Accounts:** Turn on MFA for every account, including the network dashboard, and change every default password.
- **Records:** Write down the Internet line details, the admin logins (in a password manager) and a simple diagram.

**Avoid**

- Leaving the ISP router as the firewall and Wi-Fi for everything
- Port forwards for cameras or remote desktop
- Sharing the staff Wi-Fi password with visitors

**Case studies at this size:** [The Corner Store](case-studies.md#the-corner-store), [The Home Office](case-studies.md#the-home-office), [Launchpad Labs](case-studies.md#launchpad-labs), [Bean & Gone Café](case-studies.md#bean-and-gone-caf), [Keepsafe Self Storage](case-studies.md#keepsafe-self-storage), [St Luke's Community Centre](case-studies.md#st-luke-s-community-centre), [FixIt Phone Repairs](case-studies.md#fixit-phone-repairs), [Glow Hair & Beauty](case-studies.md#glow-hair-and-beauty), [Petal & Stem](case-studies.md#petal-and-stem), [Bright Minds Tutoring](case-studies.md#bright-minds-tutoring), [Active Physio Clinic](case-studies.md#active-physio-clinic), [Northside Motors](case-studies.md#northside-motors), [Village Pharmacy](case-studies.md#village-pharmacy), [Wok This Way](case-studies.md#wok-this-way), [Spoke & Chain Cycles](case-studies.md#spoke-and-chain-cycles).

## Small business

*10 to 49 people.*

A business firewall, one or two PoE switches, a few access points, phones, printers and perhaps a NAS, usually looked after by an MSP. Most of the case studies are this size.

**Signs it is time for the next step**

- Calls break up or the Wi-Fi slows at busy times
- You are running out of switch ports or PoE budget
- A second site, a warehouse or remote staff appear
- Customers send security questionnaires, or ask for Cyber Essentials Plus or ISO 27001
- An hour of downtime now costs real money in lost sales or idle staff

**What to do next**

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.
- **Operations:** Manage everything from one cloud dashboard, turn on alerts, back up configurations and keep an asset list with warranty dates.
- **Remote work:** Give remote staff zero trust access or a VPN with MFA, instead of publishing anything to the Internet.

**Avoid**

- Buying switches with no spare ports or PoE budget
- Mixing consumer kit into the business network
- One shared admin account for everyone

**Case studies at this size:** [Bright Smile Dental](case-studies.md#bright-smile-dental), [Northline Creative](case-studies.md#northline-creative), [Hartley & Co Accountants](case-studies.md#hartley-and-co-accountants), [Ashworth Legal LLP](case-studies.md#ashworth-legal-llp), [Kingsley Estates](case-studies.md#kingsley-estates), [Iron Works Gym](case-studies.md#iron-works-gym), [The Lantern Kitchen & Bar](case-studies.md#the-lantern-kitchen-and-bar), [Harbourside Boutique Hotel](case-studies.md#harbourside-boutique-hotel), [Riverside Veterinary Hospital](case-studies.md#riverside-veterinary-hospital), [Little Acorns Day Nursery](case-studies.md#little-acorns-day-nursery), [Castlegate Construction](case-studies.md#castlegate-construction), [Westmoor Golf Club](case-studies.md#westmoor-golf-club), [Moorside Service Station](case-studies.md#moorside-service-station), [Helix Biolabs](case-studies.md#helix-biolabs), [Frame & Grade Post](case-studies.md#frame-and-grade-post), [Wave 104 Community Radio](case-studies.md#wave-104-community-radio), [Hope Street Charity](case-studies.md#hope-street-charity), [Linea Architects](case-studies.md#linea-architects).

## Medium business

*50 to 249 people.*

Several switches on each floor, dozens of access points, a server room or cloud servers, voice, CCTV and door access, with in-house IT working alongside an MSP.

**Signs it is time for the next step**

- One failed firewall or switch would stop the business
- The firewall is becoming the bottleneck between VLANs
- Address pools are filling up, and a /24 for staff is no longer enough
- Audits or contracts ask for logging, incident response and change control
- You are opening branches or depots

**What to do next**

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.
- **Security:** Add 802.1X on cable and Wi-Fi, central logging (a SIEM or a managed detection service) and regular vulnerability scans.
- **Process:** Introduce change control, maintenance windows, monitoring with on-call alerts and a yearly network review.

**Avoid**

- Growing by daisy-chaining one switch off another
- Flat /24s that run out of addresses
- Firewall rules nobody understands or dares to remove

**Case studies at this size:** [Skyline Software](case-studies.md#skyline-software), [Oakfield Primary School](case-studies.md#oakfield-primary-school), [Swift Logistics DC](case-studies.md#swift-logistics-dc), [Precision Parts Ltd](case-studies.md#precision-parts-ltd), [Willow Court Care Home](case-studies.md#willow-court-care-home), [Ashby Motor Company](case-studies.md#ashby-motor-company), [ClearLine Contact Centre](case-studies.md#clearline-contact-centre), [Riverbank Museum and Gallery](case-studies.md#riverbank-museum-and-gallery), [The Lyric Playhouse](case-studies.md#the-lyric-playhouse).

## Large and multi-site

*250 people or more, or many sites.*

Several floors, buildings or sites, a core switch pair, hundreds of access points, data centre or cloud workloads and a dedicated network team. The hospital, academy, conference centre, council and university case studies are this size.

**Signs it is time for the next step**

- Sites run different kit with no common standard
- Cloud services now carry most of the traffic
- Regulators, auditors or cyber insurers expect formal frameworks
- Manual changes are slow and cause outages

**What to do next**

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.
- **Resilience:** Plan for losing a whole site or data centre: a second core in another building, disaster recovery and tested recovery plans.
- **Automation:** Manage configuration as code, automate backups and compliance checks, and monitor with flow data.

**Avoid**

- Every site designed differently
- Security bolted on after the network is built
- Relying on one engineer's memory

**Case studies at this size:** [Meridian Insurance head office](case-studies.md#meridian-insurance-head-office), [Harbour & Co store template](case-studies.md#harbour-and-co-store-template), [Northgate University](case-studies.md#northgate-university), [St Aldhelm's Private Hospital](case-studies.md#st-aldhelm-s-private-hospital), [Fairfield Academy](case-studies.md#fairfield-academy), [Harbourside Conference Centre](case-studies.md#harbourside-conference-centre), [Glenmore Hotel and Spa](case-studies.md#glenmore-hotel-and-spa), [Brackenford Borough Council](case-studies.md#brackenford-borough-council).

## Moments that change the network

### Opening a second site

- Give the new site its own subnet that never overlaps (10.2.0.0/16 for site 2 in the lab plan).
- Install a firewall from the same vendor and build a site-to-site VPN, or join it to SD-WAN.
- Allow only the flows the site needs, such as the file servers and printers.
- Copy the VLAN plan and the SSIDs, so staff and devices behave the same everywhere.
- Decide what happens when the link between the sites fails.

### Hiring quickly

- Check free switch ports, the PoE budget and the DHCP pool sizes before new starters arrive.
- Add access points for capacity where people sit, not just for coverage.
- Make joining automatic: managed devices, Enterprise Wi-Fi sign-in and MFA from the first day.
- Order kit early, because switches and firewalls can take weeks to arrive.

### Going hybrid or remote

- Replace port forwards with zero trust access or a VPN with MFA.
- Move file shares to the cloud and turn on conditional access.
- Plan for fewer desks and more meeting rooms: Wi-Fi capacity and screens for video calls.
- Protect laptops wherever they are, with endpoint security and DNS filtering.

### Starting to take card payments

- Put every payment device on a Payments VLAN with Internet-only access.
- Ask the payment provider which PCI DSS self-assessment applies and whether scans are needed.
- Consider terminals that keep card data out of your systems entirely, such as validated P2PE solutions.
- Never let payment devices share Wi-Fi with staff or guests.

### Winning a contract that asks for certification

- Start with Cyber Essentials, then Cyber Essentials Plus, which adds independent technical testing.
- Close the network gaps it asks about: firewall rules, admin access, default passwords, unsupported devices and patching.
- For ISO 27001, add documented risk assessments, change control and supplier management.
- Keep the evidence: diagrams, rule reviews and patch records.

### Adding cameras, smart devices or machines

- Give them their own VLAN with no route to staff devices.
- Block CCTV and machines from the Internet unless the vendor's cloud service is essential.
- Check the PoE budget and the free switch ports before you order.
- Change the default passwords and keep their firmware up to date.

### Moving servers to the cloud

- The Internet line becomes critical: add a second line and monitor both.
- Connect to cloud networks with a site-to-site VPN or a private link, and plan cloud subnets that do not overlap the offices.
- Retire the Servers VLAN and the firewall rules that went with it.
- Turn on conditional access and logging in the cloud platform.

### Moving office

- Survey the new building for Wi-Fi and cabling before you sign, if you can.
- Order the Internet line early: new connections, especially leased lines, can take weeks or months.
- Use the move to fix the design: VLANs, a cabling standard and labelling.
- Run the old and the new sites in parallel for a day if you can.
