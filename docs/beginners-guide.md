# Beginner's guide: design and build a business network

Ten steps that take you from "what does this business need?" to a tested, secure network. Each step explains the idea in plain English, says what to do in the lab, lists the checks the lab runs, and shows the security risks to watch for at that step. No networking experience is needed.

## Step 1: Find out what the business needs

*About 8 minutes. Main tab: Missions.*

Before you buy anything, list who and what will connect: staff laptops, desk phones, printers, card machines, cameras, smart devices, servers and visitors. Note how big the space is, how many floors there are, how fast the Internet line is, and what must keep working if something breaks.

**Think of it like this:** Like an architect walking the site before drawing plans: you design the network around the business, not the other way round.

**Why it matters:** Most install-day problems come from something nobody counted: a card machine that only works on Wi-Fi, a camera that needs power over its cable, or 60 guests arriving at once.

**Do it in the lab**

1. Read a client brief on the Missions tab, or fill in the planner for your own business.
2. Count every type of device and decide which group it belongs to: staff, phones, guests, payments, cameras, smart devices or servers.
3. Write down what must never stop (card payments, phones) and what needs protecting (client files, card data, CCTV footage).

**Checks the lab runs for you**

- A client brief or plan is loaded
- Device groups are on the canvas
- Every device group has an intended network

**Security risks at this step**

- **Devices nobody knows about** (Medium risk). A forgotten NAS, a smart TV or an old router is never updated, so it becomes the easy way in. *Example:* Cyber Essentials stresses keeping an accurate list of devices, because you cannot secure what you do not know is there. *How to prevent it:* Keep an inventory from day one: every device, its owner, where it connects and who supports it.
- **Card payments in the wrong place** (High risk). If card terminals share a network with everything else, malware on any PC can reach the tills, and the whole network can fall into PCI DSS scope. *Example:* In the 2013 Target breach, attackers got in with a heating and ventilation supplier's login and reached the tills because the network was not properly segmented. Around 40 million card accounts were exposed. *How to prevent it:* Find every payment device early and plan a Payments VLAN that reaches the Internet only.
- **Supplier remote access** (Medium risk). Alarm companies, CCTV installers and machine builders often ask for remote access, and unmanaged supplier logins are a classic way in. *Example:* The Target attack also shows the risk: the first foothold came through a supplier account, not Target's own staff. *How to prevent it:* List every supplier that needs access and plan how: a managed remote access tool with MFA, never an open port.
- **No plan for outages** (Low risk). One broadband line, one switch and no UPS means a single fault stops the business. *Example:* A fibre cut on a busy night turns a restaurant into a cash-only business. *How to prevent it:* Agree which services must survive a fault, then plan backup lines, spare kit and a UPS to match.

**Words to know**

- **LAN (local area network):** The network inside a building: the cables, switches and Wi-Fi that connect your devices to each other.
- **WAN (wide area network):** The connection out of the building, usually to the Internet or to other offices.
- **VLAN (virtual LAN):** A separate network that shares the same switches and cables, numbered from 1 to 4094.
- **PCI DSS:** The card industry's security standard. Keeping payment devices on their own network reduces how much of the network it covers.
- **IoT (Internet of Things):** Smart devices such as TVs, speakers, sensors and door controllers. Useful, often poorly secured, so they get their own VLAN.
- **Asset inventory:** A list of every device, who owns it and who supports it. You cannot protect what you do not know about.

## Step 2: Connect to the Internet safely

*About 8 minutes. Main tab: Topology.*

The Internet arrives from your provider (the ISP) at a router or fibre box. Put your own firewall straight behind it, and set the ISP router to modem or bridge mode, so your firewall gets the public address and is the only device making security decisions.

**Think of it like this:** The ISP line is the road to your building and the firewall is the front door with a lock. You want one front door, not two.

**Why it matters:** Two routers in a row (double NAT) break VPNs and phones, and leave a second device with its own passwords and settings for someone to forget about.

**Do it in the lab**

1. Add the Internet and an ISP router from the palette on the Topology tab.
2. Cable the ISP router to the firewall. That link becomes WAN1.
3. Select the ISP router and set it to modem or bridge mode in the inspector.
4. If the business cannot go offline, add a second line (4G, 5G or another provider) as WAN2.

**Checks the lab runs for you**

- The firewall has an Internet (WAN) link
- The ISP router is in modem or bridge mode
- There is a working Internet path

**Security risks at this step**

- **ISP router left on default settings** (High risk). Remote management, UPnP and default admin passwords on the ISP's router let attackers open ports or change settings without you knowing. *Example:* Cyber Essentials requires default firewall and router admin passwords to be changed, or remote administration turned off entirely. *How to prevent it:* Put the ISP router in modem or bridge mode. If it must route, change its password and turn off UPnP and remote management.
- **Routers that no longer get updates** (High risk). End-of-life routers never receive security fixes, so known holes stay open for good. *Example:* In January 2024 the FBI disrupted the KV botnet, which China-backed Volt Typhoon hackers had built mostly from end-of-life Cisco and Netgear small-office routers. *How to prevent it:* Replace edge devices that are out of support, and record each device's support end date.
- **Ports opened to the Internet** (High risk). A port forward for CCTV, Remote Desktop or a NAS puts that device directly on the Internet, where automated scanners find it quickly. *Example:* The 2026 Verizon Data Breach Investigations Report found that exploiting vulnerabilities was the most common way attackers got in, at 31% of breaches. *How to prevent it:* Publish nothing except genuine public services, and put those in a DMZ. Use a VPN with MFA for remote access.
- **One line, one point of failure** (Medium risk). With a single Internet line, a fault or a digger stops card payments, phones and cloud apps. *Example:* Card terminals, cloud tills and VoIP phones all stop when the only line goes down. *How to prevent it:* Add a 4G/5G or second-provider line with automatic failover wherever downtime costs money.
- **Copper phone lines closing** (Medium risk). The UK's analogue phone network (PSTN) closes on 31 January 2027. Alarms, lift phones, card terminals and old copper broadband may stop working. *Example:* Openreach has said the 31 January 2027 date will not be postponed. *How to prevent it:* List everything that uses a phone line and move it to IP or 4G before the switch-off.

**Words to know**

- **ISP (Internet service provider):** The company that supplies your Internet line.
- **ONT or ISP router:** The box where the Internet line arrives. With full fibre (FTTP) it is an optical network terminal, often with a router from the ISP.
- **Bridge or modem mode:** A setting on the ISP router that turns off its routing and firewall, so your own firewall gets the public address.
- **NAT (network address translation):** The firewall swaps your private 10.x addresses for its single public address on the way out, and swaps them back for the replies.
- **Double NAT:** Two routers in a row both translating addresses. Browsing works, but VPNs, phones and port forwards often break.
- **Public IP address:** The Internet-facing address your provider gives you. Every device inside shares it through NAT.
- **Dual WAN:** Two Internet lines. If the main line fails, traffic moves to the backup automatically.

## Step 3: Put a firewall at the front door

*About 10 minutes. Main tab: Kit.*

The firewall (also called a gateway) sits between your network and the Internet. It blocks unwanted traffic coming in, controls what goes out, and in small sites routes traffic between your internal networks. Choose one that is fast enough for your line with its security features switched on.

**Think of it like this:** A firewall is the receptionist and the security guard in one: it checks who comes in, who goes out, and which floors each visitor may reach.

**Why it matters:** Firewalls and VPN appliances are now among the most attacked devices on the Internet, so choosing, patching and locking down the firewall matters more than almost anything else.

**Do it in the lab**

1. Pick a vendor stack on the Kit tab, then use the kit planner to size the firewall.
2. Check its threat-protection speed is at least your Internet speed.
3. On the Firewall tab, set intrusion prevention (IPS) to Prevent and turn on DNS filtering.
4. Restrict the firewall admin page to the Management VLAN.

**Checks the lab runs for you**

- A firewall or gateway is in the design
- The firewall is fast enough with security on
- Intrusion prevention is set to Prevent
- Firewall admin is limited to the Management VLAN

**Security risks at this step**

- **Unpatched firewall or VPN** (High risk). Firewalls and VPNs face the Internet, so a known hole is found and used fast. *Example:* Edge devices and VPNs were 22% of vulnerability exploitation targets in the 2025 Verizon DBIR, up from 3% the year before. In 2024 and 2025, Akira and Fog ransomware affiliates got into SonicWall SSL VPNs through CVE-2024-40766 where firmware was out of date and MFA was off. *How to prevent it:* Patch high and critical vulnerabilities within 14 days, as Cyber Essentials requires, and subscribe to your vendor's security advisories.
- **Admin page on the Internet** (High risk). If the firewall's management page is reachable from the Internet, attackers can guess passwords or exploit it directly. *Example:* Cyber Essentials does not allow firewall admin interfaces on the Internet unless there is a documented business need and they are protected by MFA or an IP allow list. *How to prevent it:* Manage the firewall from the Management VLAN only, with MFA on admin and cloud controller accounts.
- **Default or shared admin passwords** (High risk). Default passwords are published online, and shared passwords are never changed when people leave. *Example:* Cyber Essentials requires default administrative passwords on firewalls to be changed to strong, unique ones. *How to prevent it:* Give each engineer their own admin account with MFA, and keep the break-glass password in a password manager.
- **Too slow with security switched on** (Medium risk). Firewalls quote a big headline speed with security off. With IPS on they may be slower than the line, and someone turns security off to "fix" slow Internet. *Example:* A firewall that routes at several gigabits may inspect only a few hundred megabits with every security feature on. *How to prevent it:* Size on threat-protection throughput, not the headline figure. The kit planner does this for you.
- **Security subscriptions left to lapse** (Medium risk). IPS, web filtering and some cloud-managed kit stop updating, or stop working, when the licence expires. *Example:* Some cloud-managed platforms stop passing traffic altogether when the licence lapses. *How to prevent it:* Track renewal dates in your RMM or PSA and renew in good time.

**Words to know**

- **Firewall or gateway:** The device between your network and the Internet that allows or blocks traffic by rules. In small sites it also routes between VLANs.
- **NGFW (next-generation firewall):** A firewall that also inspects applications and content, with intrusion prevention, web filtering and malware scanning.
- **IPS (intrusion prevention):** Looks inside traffic for known attacks and blocks them. In detect mode it only raises an alert.
- **DNS filtering:** Blocks lookups of known malicious, phishing or unsuitable websites before a connection is even made.
- **Management VLAN:** A separate network used only to manage the firewall, switches and access points.
- **MFA (multi-factor authentication):** Signing in with a password plus something you have, such as an app or a security key. It stops most stolen-password attacks.
- **Patching:** Installing vendor updates that fix security holes. Cyber Essentials expects high and critical fixes within 14 days.

## Step 4: Plan your addresses and VLANs

*About 12 minutes. Main tab: VLANs & Wi-Fi.*

A VLAN is a separate network running over the same cables and switches. Give each group of devices its own VLAN (staff, phones, guests, payments, cameras, smart devices, servers) and its own range of addresses, called a subnet. This lab uses 10.<site>.<VLAN>.0/24, so VLAN 20 at site 1 is 10.1.20.0/24.

**Think of it like this:** VLANs are like separate corridors in one building: everyone shares the lifts and stairs (the cables), but each corridor has a locked door at the end.

**Why it matters:** On a flat network, one infected device can reach everything. Splitting the network up is the single most effective way to limit damage.

**Do it in the lab**

1. On VLANs & Wi-Fi, add a VLAN for each group of devices from the presets.
2. Add a Management VLAN for the network kit itself.
3. Check that no subnets overlap and that nothing is left on VLAN 1.
4. Give servers, printers and recorders fixed addresses or DHCP reservations outside the DHCP pool.

**Checks the lab runs for you**

- There is a VLAN for every intended network
- There is a Management VLAN
- No overlapping or invalid subnets
- No devices left on VLAN 1

**Security risks at this step**

- **Flat network** (High risk). If everything shares one network, ransomware on one laptop can reach every server, camera and till. *Example:* The 2017 NotPetya outbreak spread across flat corporate networks within hours; the shipping firm Maersk had to rebuild thousands of servers and PCs. *How to prevent it:* Give each group its own VLAN and let the firewall decide what may cross between them.
- **Everything left on VLAN 1** (Medium risk). VLAN 1 is every switch's default. Devices left there mix with management traffic and with anything someone plugs in. *Example:* Most switches put every port in VLAN 1 out of the box, so an unplanned device lands there. *How to prevent it:* Use purpose-built VLANs and leave VLAN 1 unused.
- **Overlapping or home-style subnets** (Medium risk). If the office uses 192.168.1.0/24, staff whose home router uses the same range cannot reach the office over VPN, and overlapping ranges between sites break routing. *Example:* Many home routers use 192.168.0.x or 192.168.1.x, so an office on those ranges clashes with VPN users at home. *How to prevent it:* Use a planned 10.x scheme with one /16 per site, and avoid 192.168.0.x and 192.168.1.x.
- **Fixed addresses inside the DHCP pool** (Low risk). A server with a static address inside the DHCP range will one day clash with a laptop and drop off the network. *Example:* The "NAS keeps dropping off" fault ticket in this lab is exactly this. *How to prevent it:* Keep fixed addresses below .100 and DHCP from .100 up, or use reservations.

**Words to know**

- **VLAN (virtual LAN):** A separate network that shares the same switches and cables, numbered from 1 to 4094.
- **Subnet:** A range of IP addresses for one network, such as 10.1.20.0/24, which runs from 10.1.20.1 to 10.1.20.254.
- **CIDR notation (/24):** The number after the slash sets the size of the range. Smaller numbers mean bigger ranges: a /24 has 254 usable addresses, a /23 has 510.
- **DHCP:** The service that gives each device an IP address automatically when it joins.
- **DHCP reservation:** DHCP always gives one particular device the same address, so printers and servers stay put without static settings.
- **Default gateway:** The address a device sends traffic to when the destination is not on its own network. Usually .1 on the VLAN.
- **VLAN 1:** The default VLAN on almost every switch. Leave it unused, so unplanned devices do not mix with real traffic.

## Step 5: Cable the switches and power devices

*About 12 minutes. Main tab: VLANs & Wi-Fi.*

Switches connect wired devices. A port that carries one VLAN to a device is an access port. A link that carries several VLANs between switches, the firewall and access points is a trunk. Power over Ethernet (PoE) powers phones, cameras and access points through the network cable.

**Think of it like this:** Access ports are the front doors to single flats; trunks are the corridors that carry everyone to the right flat.

**Why it matters:** Most "it works for some people" faults are a VLAN missing from a trunk, or a PoE port without enough power.

**Do it in the lab**

1. Cable a switch to the firewall: the link becomes a trunk.
2. Cable devices to the switch, then use "Set every port from intended networks".
3. Open the port manager and check PoE: stay under 80% of the budget and use PoE+ ports for Wi-Fi 6 and 7 access points.
4. Disable unused ports on every switch.

**Checks the lab runs for you**

- A switch is cabled to the firewall
- Every wired device is online
- Every PoE device has power
- Unused switch ports are disabled
- Switches and APs are managed on the Management VLAN

**Security risks at this step**

- **Live ports anyone can plug into** (Medium risk). An active but unused port in a meeting room or reception lets anyone plug in a laptop or a rogue device and land on your network. *Example:* Penetration testers routinely gain a foothold by plugging into a spare wall port. *How to prevent it:* Disable unused ports or put them in an empty VLAN. On larger sites, use 802.1X port authentication.
- **VLAN hopping** (Medium risk). If switch ports negotiate trunks automatically, or a trunk's native VLAN is also a user VLAN, an attacker can push traffic into VLANs they should not reach. *Example:* Switch spoofing and double tagging are well-known VLAN hopping techniques. *How to prevent it:* Hard-set access ports, turn off automatic trunk negotiation, and use the Management VLAN or an unused VLAN as the native VLAN.
- **Rogue DHCP servers and loops** (Medium risk). A home router plugged in by mistake can hand out wrong addresses, and a cable looped back into the same switch can take the whole network down. *Example:* A visitor's travel router or a misplaced patch lead can stop a whole office. *How to prevent it:* Turn on DHCP snooping, BPDU guard and loop protection where your switches support them.
- **Network kit managed on the user network** (Medium risk). If switches and access points are managed on the staff VLAN, anyone on that VLAN can try their admin pages. *Example:* The "Infrastructure is not managed on a Management VLAN" finding in this lab flags exactly this. *How to prevent it:* Use the Management VLAN as the native VLAN on infrastructure trunks, and restrict admin access to it.
- **Not enough PoE** (Low risk). When a switch runs out of PoE budget, cameras and access points reboot or stay dark, and people "fix" it by moving devices to the wrong ports. *Example:* The "new AP is dead" fault ticket in this lab is a PoE fault. *How to prevent it:* Keep PoE demand under 80% of the budget and plan PoE+ for modern access points.

**Words to know**

- **Switch:** Connects wired devices together and keeps VLANs apart.
- **Access port:** A switch port that carries one VLAN, untagged, to one device.
- **Trunk:** A link that carries many VLANs between switches, firewalls and access points, with each frame tagged with its VLAN number (802.1Q).
- **Native VLAN:** The one VLAN on a trunk that travels without a tag. Use the Management VLAN or an unused VLAN, never a user VLAN.
- **PoE and PoE+:** Power over Ethernet: the switch powers phones, cameras and access points through the network cable. PoE+ (802.3at) gives up to 25.5 W at the device.

## Step 6: Set up the Wi-Fi

*About 10 minutes. Main tab: VLANs & Wi-Fi.*

Access points (APs) provide the Wi-Fi. Each Wi-Fi network name (SSID) maps to one VLAN. Keep it to three or four SSIDs: staff, guests, devices and perhaps payments. Use WPA3 for small sites, or Enterprise sign-in for staff, where each person logs in with their own account.

**Think of it like this:** SSIDs are different entrances to the building: the staff entrance needs a badge, and the guest entrance leads only to the café.

**Why it matters:** Wi-Fi reaches the car park. Anyone nearby can try to join, capture traffic or set up a fake network with the same name.

**Do it in the lab**

1. Add SSIDs on VLANs & Wi-Fi and map each one to a VLAN.
2. Use WPA3 or Enterprise for staff, and WPA2/WPA3 with client isolation for guests.
3. Place enough APs: about 25 to 35 active devices, or about 120 m², for each one.
4. Join each wireless device group to the right SSID.

**Checks the lab runs for you**

- At least one access point is online
- Business Wi-Fi uses WPA3 or Enterprise
- Guest Wi-Fi has client isolation
- Four SSIDs at most
- Enough access points for the wireless devices

**Security risks at this step**

- **Shared Wi-Fi passwords cracked or leaked** (High risk). With WPA2-Personal, anyone who captures a sign-in can try to guess the password offline, and a password written on the wall never changes when staff leave. *Example:* Capturing a WPA2 handshake and guessing the password offline is a standard technique in freely available tools. *How to prevent it:* Use WPA3, or Enterprise (RADIUS) sign-in for staff so each person has their own login.
- **Guest Wi-Fi that can see the business** (High risk). If guests land on the staff VLAN, or can see each other, one visitor can attack staff devices or other guests. *Example:* The "Patients can see the server" fault ticket in this lab starts with guest isolation turned off. *How to prevent it:* Put the guest SSID on a Guest VLAN with client isolation, Internet only and a speed limit.
- **Fake access points (evil twins)** (Medium risk). An attacker can broadcast your network name from a cheap device and trick people into joining it. *Example:* Evil-twin hotspots are a common attack in cafés, hotels and airports. *How to prevent it:* Use Enterprise sign-in with certificate checks, and turn on rogue AP detection.
- **Old security modes and too many SSIDs** (Low risk). WEP, WPA with TKIP and WPS are broken, and every extra SSID adds airtime overhead that slows everyone down. *Example:* The 2017 KRACK research showed weaknesses in WPA2 itself that needed device updates: one more reason to keep access points patched. *How to prevent it:* Turn off WPS and legacy security modes, keep to three or four SSIDs, and update access points.
- **Hidden SSIDs** (Low risk). Hiding an SSID adds no security, because it still shows up to anyone listening, and it makes phones search for it everywhere they go. *Example:* Wi-Fi scanning tools reveal hidden network names within seconds. *How to prevent it:* Leave SSIDs visible and secure them properly.

**Words to know**

- **Access point (AP):** A device that provides Wi-Fi and connects wireless devices to the wired network.
- **SSID:** The Wi-Fi network name. Each SSID maps to one VLAN.
- **WPA2 and WPA3:** Wi-Fi security standards. WPA3 resists offline password guessing far better. Personal mode uses one shared password; Enterprise gives each person their own login.
- **Enterprise sign-in (802.1X, RADIUS):** Each person or device signs in with its own account, checked by a RADIUS server, instead of a shared password.
- **Client isolation:** Stops devices on the same Wi-Fi network from talking to each other. Essential on guest networks.
- **Evil twin:** A fake access point broadcasting a real network name to trick people into connecting.
- **Captive portal:** A sign-in or terms page shown before guests get Internet access.

## Step 7: Write the firewall rules

*About 14 minutes. Main tab: Firewall.*

Firewall rules decide which VLAN can talk to which, and on which service (port). Start from "block everything between VLANs", then add only the allows the business needs, such as "Staff to file server on SMB". Rules are read from the top, and the first match wins.

**Think of it like this:** Default deny is a building where every door is locked. You hand out keys for particular doors, instead of unlocking the building and locking a few doors.

**Why it matters:** Attackers spread sideways once they are in. Good rules turn one infected laptop into a contained incident instead of a company-wide outage.

**Do it in the lab**

1. Set the inter-VLAN default to Block on the Firewall tab.
2. Add the allows from the brief, or press "Add baseline rules" and adjust them.
3. Check the policy matrix: guests, payments, cameras and smart devices should be red towards staff and servers.
4. Fix any rule marked as shadowed, and never publish RDP, SMB or SSH to the Internet.

**Checks the lab runs for you**

- The default between VLANs is Block
- No allow-everything rules
- Guests, payments and devices are contained
- No shadowed or redundant rules
- Nothing risky is open to the Internet

**Security risks at this step**

- **Allow-everything rules** (High risk). An "any to any" rule added to fix a problem undoes all your segmentation, and is rarely removed. *Example:* Several repair missions in this lab start with a "temporary" rule that has been there for years. *How to prevent it:* Never use any-to-any allows. Give every rule a reason, an owner and a review date.
- **Remote Desktop or file sharing on the Internet** (High risk). Publishing Remote Desktop, SMB or SSH lets attackers guess passwords or exploit the service from anywhere in the world. *Example:* Exposed Remote Desktop has long been one of ransomware gangs' favourite ways in. *How to prevent it:* Publish nothing risky. Use a VPN or zero trust access with MFA.
- **Rules in the wrong order** (Medium risk). Because the first match wins, a broad allow above a block makes the block useless (a shadowed rule). *Example:* The "PCI scan failed" fault ticket hides a broad allow above the blocks. *How to prevent it:* Put specific rules first and broad blocks after them, and act on the lab's shadowed-rule warnings.
- **Payments, cameras and smart devices able to roam** (High risk). If tills, cameras or smart devices can start connections to staff or servers, they become a bridge for attackers. *Example:* Darktrace has described a casino where attackers got in through an Internet-connected fish tank thermometer. *How to prevent it:* Block Payments, IoT and CCTV from every private network, then allow only what each one needs.
- **No logging** (Low risk). Without logs on blocked traffic and admin changes, nobody can spot an attack in progress or explain an incident afterwards. *Example:* PCI DSS and cyber insurers expect firewall logs to be kept and reviewed. *How to prevent it:* Log blocks between VLANs and send logs to your RMM or a SIEM.

**Words to know**

- **Firewall rule:** An instruction such as "allow Staff to File server on SMB". Rules are read from the top and the first match wins.
- **Default deny:** Anything not explicitly allowed is blocked. The safe starting point for traffic between VLANs.
- **Port (service):** A number that identifies a service: 443 for HTTPS, 445 for file sharing (SMB), 3389 for Remote Desktop.
- **Shadowed rule:** A rule that can never match, because a broader rule above it catches the traffic first.
- **Stateful firewall:** Remembers the connections it allowed out, so the replies come back in without an extra rule.
- **Lateral movement:** An attacker moving from the first device they compromise to others inside the network.
- **Least privilege:** Give each person, device and network only the access it needs, and nothing more.

## Step 8: Route between sites and keep it running

*About 10 minutes. Main tab: Routing.*

Routing decides where traffic goes next. In small sites the firewall routes everything. Bigger sites may route on a Layer 3 core switch. Branch offices connect with a site-to-site VPN, and each branch needs its own subnet that does not overlap, plus a route through the tunnel.

**Think of it like this:** Routes are road signs. Every packet needs a sign at each junction, or it follows the main road to the Internet and gets lost.

**Why it matters:** Remote access and site links are prime targets for attackers, and routing mistakes are what make a VPN "up but not working".

**Do it in the lab**

1. Add a branch site and connect it to the firewall to create a VPN tunnel.
2. Add a static route for the branch subnet through the tunnel.
3. If you have two lines, set the WAN mode to failover, then test it on Simulate.
4. If a core switch routes your VLANs, add return routes and deny ACLs.

**Checks the lab runs for you**

- There is a working Internet path
- Every branch has a route through its VPN
- Backup lines are set to fail over
- Core switch routing has return routes and deny ACLs

**Security risks at this step**

- **VPN accounts without MFA** (High risk). A stolen or guessed VPN password gives an attacker a doorway straight inside. *Example:* The 2021 Colonial Pipeline ransomware attack started with the password for an old VPN account that had no multi-factor authentication. *How to prevent it:* MFA on every VPN account, remove unused accounts and profiles, and alert on new VPN sign-ins.
- **Branches with full access to head office** (Medium risk). A tunnel that allows everything means one compromised branch PC can reach every head office system. *Example:* The Kingsley Estates case study limits its branches to the file server only. *How to prevent it:* Allow branches only the services they need, such as the file server on SMB.
- **Overlapping subnets between sites** (Medium risk). If two sites use the same addresses, routing breaks and people reach for risky workarounds such as broad rules or NAT tricks. *Example:* Two offices both on 192.168.1.0/24 cannot be joined by a simple VPN. *How to prevent it:* Plan one /16 per site centrally, before the first site goes live.
- **Core switch routing with no checks** (Medium risk). When a Layer 3 switch routes between VLANs, that traffic never passes the firewall, so without ACLs every VLAN can reach every other. *Example:* The audit flags "Layer 3 switch routing gaps" when there are no deny ACLs. *How to prevent it:* Add deny ACLs for untrusted VLANs, or keep untrusted VLANs routed on the firewall.
- **Failover that was never tested** (Low risk). A backup line left in "single" mode, or with an expired SIM, does nothing on the day. *Example:* The restaurant repair mission starts with exactly this fault. *How to prevent it:* Test failover at handover and every quarter, and monitor both lines.

**Words to know**

- **Route:** An instruction telling a router where to send traffic for a destination network.
- **Static route:** A route you add by hand, such as "send 10.2.0.0/16 through the VPN tunnel to Ripon".
- **Remote access VPN:** An encrypted tunnel from a laptop to the office. Always protect it with MFA.
- **Site-to-site VPN:** A permanent encrypted tunnel between two offices' firewalls.
- **Layer 3 switch:** A switch that can also route between VLANs. Faster for heavy internal traffic, but it bypasses the firewall unless you add ACLs.
- **ACL (access control list):** Simple allow or deny entries on a switch or router, checked in order.
- **Failover:** Moving traffic to a backup path automatically when the main one fails.

## Step 9: Lock down management

*About 8 minutes. Main tab: Firewall.*

The network kit needs protecting too: the firewall, switches, access points, the cloud controller account and your RMM. Manage everything only from the Management VLAN, use MFA everywhere, keep firmware up to date, and back up every configuration.

**Think of it like this:** If someone gets the master key, every lock you fitted is useless. Management access is the master key.

**Why it matters:** An attacker who controls the network kit can quietly switch off every protection, and cloud management accounts are now targets in their own right.

**Do it in the lab**

1. Restrict gateway admin to the Management VLAN on the Firewall tab.
2. Turn on DNS filtering.
3. Once done, tick firmware, MFA and backups on the Review checklist.
4. Use a separate admin account for each engineer, and keep encrypted configuration backups.

**Checks the lab runs for you**

- Firewall admin is limited to the Management VLAN
- DNS filtering is on
- Checklist: Firmware updated during pre-staging
- Checklist: Admin accounts use MFA, default passwords changed
- Checklist: Config backups scheduled and exported

**Security risks at this step**

- **Cloud controller or super-admin account taken over** (High risk). Cloud-managed kit is run from one online account. If that account falls, every site falls with it. *Example:* In 2021 attackers found a "super admin" login for camera maker Verkada exposed online, and viewed live feeds from around 150,000 customer cameras. *How to prevent it:* MFA on every controller and RMM account, a separate admin account per engineer, and alerts on new sign-ins.
- **Default passwords on devices** (High risk). Cameras, printers and smart devices often ship with published default passwords. *Example:* In 2016 the Mirai botnet took over cameras and video recorders using lists of factory-default logins, then used them to knock major websites offline. The UK has banned universal default passwords on new consumer smart products since 29 April 2024, but business kit and older devices may still have them. *How to prevent it:* Change every default password at install and store it in the password manager.
- **Insecure management protocols** (Medium risk). Telnet, plain HTTP and SNMP v1/v2c send passwords in clear text, and SNMP community strings are often left as "public". *Example:* Anyone on the same network can read clear-text admin logins with a packet capture. *How to prevent it:* Use SSH, HTTPS and SNMPv3, and switch the others off.
- **No configuration backups** (Medium risk). Without backups, a failed or compromised device is rebuilt from memory, and the security settings are often the bits that get missed. *Example:* Rebuilding a firewall by hand after a failure can take a day and miss rules. *How to prevent it:* Take automatic, encrypted configuration backups after every change and store them off the device.

**Words to know**

- **Management VLAN:** A separate network used only to manage the firewall, switches and access points.
- **MFA (multi-factor authentication):** Signing in with a password plus something you have, such as an app or a security key. It stops most stolen-password attacks.
- **Firmware:** The software inside network kit. It needs updating just like Windows or macOS.
- **RMM:** Remote monitoring and management software, such as NinjaOne, that MSPs use to monitor, patch and support devices.
- **SNMP:** A protocol for monitoring network kit. Use SNMPv3: older versions send their password (the community string) in clear text.
- **Default password:** The password a device ships with. Change it at install, every time.

## Step 10: Test it and hand it over

*About 12 minutes. Main tab: Simulate.*

Prove the design works before anyone relies on it. Trace real journeys, such as a guest device to the server (blocked) and a till to the Internet (allowed). Fail a switch or the main line to see what breaks. Then hand over clear documentation, labels and monitoring.

**Think of it like this:** Like a fire drill: you find out what goes wrong while it is still safe to.

**Why it matters:** Most bad setups were never tested against the brief. A trace takes seconds and catches mistakes that an attacker or an auditor would otherwise find first.

**Do it in the lab**

1. On Simulate, trace a guest device to a server (should be blocked) and a staff device to the Internet (should be allowed).
2. Run the failure drill on the main switch and on the primary Internet line.
3. Clear every critical finding on Review and aim for a score of 85 or more.
4. Download the design pack, then agree monitoring and change control with the client.

**Checks the lab runs for you**

- You ran at least one packet trace
- Review score of 85 or more, with no critical findings
- The implementation checklist is complete
- You exported the design pack or summary

**Security risks at this step**

- **Untested rules** (Medium risk). Rules that look right on paper can be undone by their order, the defaults or the isolation settings. *Example:* Every repair mission in this lab looked fine to whoever set it up. *How to prevent it:* Trace every important journey and keep the results with the handover pack.
- **Nobody watching** (High risk). Without monitoring and alerts, an attack or a failed line can go unnoticed for days. *Example:* A US Senate committee report on the 2013 Target breach found that alerts from its own intrusion detection software were missed. *How to prevent it:* Send firewall, switch and access point alerts to your RMM, and review them every day.
- **Undocumented changes** (Medium risk). Undocumented quick fixes pile up into exactly the kind of bad setups you meet in the repair missions. *Example:* Temporary rules, extra SSIDs and opened ports are the most common findings when an MSP takes over a network. *How to prevent it:* Use change control: every change gets a ticket, a reason, a rollback plan and an updated diagram.
- **Single points of failure nobody agreed to** (Low risk). If the client does not know that one switch or one line can take them offline, they cannot plan for it. *Example:* The Review tab lists every single point of failure and what it takes down. *How to prevent it:* Share the single points of failure table, then agree spares, support hours and backup lines.

**Words to know**

- **Packet trace:** Following one connection hop by hop to see which device, VLAN and rule allowed or blocked it.
- **Single point of failure:** One device or line that takes services down when it fails.
- **Monitoring:** Watching devices and lines and raising an alert when something fails or looks wrong.
- **Change control:** A simple routine: every change has a reason, an approval, a rollback plan and updated documentation.
- **Penetration test:** An authorised, simulated attack that proves whether controls such as segmentation really work.

## Sources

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
