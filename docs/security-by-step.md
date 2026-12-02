# Security risks at every step

Every stage of designing and installing a network has its own weak spots. This table lists them in the order you meet them, with the fix and where to check it in the lab.

## Step 1: Find out what the business needs

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Devices nobody knows about | Medium | A forgotten NAS, a smart TV or an old router is never updated, so it becomes the easy way in. | Keep an inventory from day one: every device, its owner, where it connects and who supports it. | review |
| Card payments in the wrong place | High | If card terminals share a network with everything else, malware on any PC can reach the tills, and the whole network can fall into PCI DSS scope. | Find every payment device early and plan a Payments VLAN that reaches the Internet only. | vlans |
| Supplier remote access | Medium | Alarm companies, CCTV installers and machine builders often ask for remote access, and unmanaged supplier logins are a classic way in. | List every supplier that needs access and plan how: a managed remote access tool with MFA, never an open port. | firewall |
| No plan for outages | Low | One broadband line, one switch and no UPS means a single fault stops the business. | Agree which services must survive a fault, then plan backup lines, spare kit and a UPS to match. | review |

## Step 2: Connect to the Internet safely

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| ISP router left on default settings | High | Remote management, UPnP and default admin passwords on the ISP's router let attackers open ports or change settings without you knowing. | Put the ISP router in modem or bridge mode. If it must route, change its password and turn off UPnP and remote management. | topology |
| Routers that no longer get updates | High | End-of-life routers never receive security fixes, so known holes stay open for good. | Replace edge devices that are out of support, and record each device's support end date. | equipment |
| Ports opened to the Internet | High | A port forward for CCTV, Remote Desktop or a NAS puts that device directly on the Internet, where automated scanners find it quickly. | Publish nothing except genuine public services, and put those in a DMZ. Use a VPN with MFA for remote access. | firewall |
| One line, one point of failure | Medium | With a single Internet line, a fault or a digger stops card payments, phones and cloud apps. | Add a 4G/5G or second-provider line with automatic failover wherever downtime costs money. | routing |
| Copper phone lines closing | Medium | The UK's analogue phone network (PSTN) closes on 31 January 2027. Alarms, lift phones, card terminals and old copper broadband may stop working. | List everything that uses a phone line and move it to IP or 4G before the switch-off. | brief |

## Step 3: Put a firewall at the front door

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Unpatched firewall or VPN | High | Firewalls and VPNs face the Internet, so a known hole is found and used fast. | Patch high and critical vulnerabilities within 14 days, as Cyber Essentials requires, and subscribe to your vendor's security advisories. | review |
| Admin page on the Internet | High | If the firewall's management page is reachable from the Internet, attackers can guess passwords or exploit it directly. | Manage the firewall from the Management VLAN only, with MFA on admin and cloud controller accounts. | firewall |
| Default or shared admin passwords | High | Default passwords are published online, and shared passwords are never changed when people leave. | Give each engineer their own admin account with MFA, and keep the break-glass password in a password manager. | review |
| Too slow with security switched on | Medium | Firewalls quote a big headline speed with security off. With IPS on they may be slower than the line, and someone turns security off to "fix" slow Internet. | Size on threat-protection throughput, not the headline figure. The kit planner does this for you. | equipment |
| Security subscriptions left to lapse | Medium | IPS, web filtering and some cloud-managed kit stop updating, or stop working, when the licence expires. | Track renewal dates in your RMM or PSA and renew in good time. | equipment |

## Step 4: Plan your addresses and VLANs

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Flat network | High | If everything shares one network, ransomware on one laptop can reach every server, camera and till. | Give each group its own VLAN and let the firewall decide what may cross between them. | vlans |
| Everything left on VLAN 1 | Medium | VLAN 1 is every switch's default. Devices left there mix with management traffic and with anything someone plugs in. | Use purpose-built VLANs and leave VLAN 1 unused. | vlans |
| Overlapping or home-style subnets | Medium | If the office uses 192.168.1.0/24, staff whose home router uses the same range cannot reach the office over VPN, and overlapping ranges between sites break routing. | Use a planned 10.x scheme with one /16 per site, and avoid 192.168.0.x and 192.168.1.x. | vlans |
| Fixed addresses inside the DHCP pool | Low | A server with a static address inside the DHCP range will one day clash with a laptop and drop off the network. | Keep fixed addresses below .100 and DHCP from .100 up, or use reservations. | topology |

## Step 5: Cable the switches and power devices

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Live ports anyone can plug into | Medium | An active but unused port in a meeting room or reception lets anyone plug in a laptop or a rogue device and land on your network. | Disable unused ports or put them in an empty VLAN. On larger sites, use 802.1X port authentication. | vlans |
| VLAN hopping | Medium | If switch ports negotiate trunks automatically, or a trunk's native VLAN is also a user VLAN, an attacker can push traffic into VLANs they should not reach. | Hard-set access ports, turn off automatic trunk negotiation, and use the Management VLAN or an unused VLAN as the native VLAN. | vlans |
| Rogue DHCP servers and loops | Medium | A home router plugged in by mistake can hand out wrong addresses, and a cable looped back into the same switch can take the whole network down. | Turn on DHCP snooping, BPDU guard and loop protection where your switches support them. | vlans |
| Network kit managed on the user network | Medium | If switches and access points are managed on the staff VLAN, anyone on that VLAN can try their admin pages. | Use the Management VLAN as the native VLAN on infrastructure trunks, and restrict admin access to it. | vlans |
| Not enough PoE | Low | When a switch runs out of PoE budget, cameras and access points reboot or stay dark, and people "fix" it by moving devices to the wrong ports. | Keep PoE demand under 80% of the budget and plan PoE+ for modern access points. | vlans |

## Step 6: Set up the Wi-Fi

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Shared Wi-Fi passwords cracked or leaked | High | With WPA2-Personal, anyone who captures a sign-in can try to guess the password offline, and a password written on the wall never changes when staff leave. | Use WPA3, or Enterprise (RADIUS) sign-in for staff so each person has their own login. | vlans |
| Guest Wi-Fi that can see the business | High | If guests land on the staff VLAN, or can see each other, one visitor can attack staff devices or other guests. | Put the guest SSID on a Guest VLAN with client isolation, Internet only and a speed limit. | vlans |
| Fake access points (evil twins) | Medium | An attacker can broadcast your network name from a cheap device and trick people into joining it. | Use Enterprise sign-in with certificate checks, and turn on rogue AP detection. | vlans |
| Old security modes and too many SSIDs | Low | WEP, WPA with TKIP and WPS are broken, and every extra SSID adds airtime overhead that slows everyone down. | Turn off WPS and legacy security modes, keep to three or four SSIDs, and update access points. | vlans |
| Hidden SSIDs | Low | Hiding an SSID adds no security, because it still shows up to anyone listening, and it makes phones search for it everywhere they go. | Leave SSIDs visible and secure them properly. | vlans |

## Step 7: Write the firewall rules

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Allow-everything rules | High | An "any to any" rule added to fix a problem undoes all your segmentation, and is rarely removed. | Never use any-to-any allows. Give every rule a reason, an owner and a review date. | firewall |
| Remote Desktop or file sharing on the Internet | High | Publishing Remote Desktop, SMB or SSH lets attackers guess passwords or exploit the service from anywhere in the world. | Publish nothing risky. Use a VPN or zero trust access with MFA. | firewall |
| Rules in the wrong order | Medium | Because the first match wins, a broad allow above a block makes the block useless (a shadowed rule). | Put specific rules first and broad blocks after them, and act on the lab's shadowed-rule warnings. | firewall |
| Payments, cameras and smart devices able to roam | High | If tills, cameras or smart devices can start connections to staff or servers, they become a bridge for attackers. | Block Payments, IoT and CCTV from every private network, then allow only what each one needs. | firewall |
| No logging | Low | Without logs on blocked traffic and admin changes, nobody can spot an attack in progress or explain an incident afterwards. | Log blocks between VLANs and send logs to your RMM or a SIEM. | firewall |

## Step 8: Route between sites and keep it running

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| VPN accounts without MFA | High | A stolen or guessed VPN password gives an attacker a doorway straight inside. | MFA on every VPN account, remove unused accounts and profiles, and alert on new VPN sign-ins. | routing |
| Branches with full access to head office | Medium | A tunnel that allows everything means one compromised branch PC can reach every head office system. | Allow branches only the services they need, such as the file server on SMB. | firewall |
| Overlapping subnets between sites | Medium | If two sites use the same addresses, routing breaks and people reach for risky workarounds such as broad rules or NAT tricks. | Plan one /16 per site centrally, before the first site goes live. | vlans |
| Core switch routing with no checks | Medium | When a Layer 3 switch routes between VLANs, that traffic never passes the firewall, so without ACLs every VLAN can reach every other. | Add deny ACLs for untrusted VLANs, or keep untrusted VLANs routed on the firewall. | routing |
| Failover that was never tested | Low | A backup line left in "single" mode, or with an expired SIM, does nothing on the day. | Test failover at handover and every quarter, and monitor both lines. | simulate |

## Step 9: Lock down management

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Cloud controller or super-admin account taken over | High | Cloud-managed kit is run from one online account. If that account falls, every site falls with it. | MFA on every controller and RMM account, a separate admin account per engineer, and alerts on new sign-ins. | review |
| Default passwords on devices | High | Cameras, printers and smart devices often ship with published default passwords. | Change every default password at install and store it in the password manager. | review |
| Insecure management protocols | Medium | Telnet, plain HTTP and SNMP v1/v2c send passwords in clear text, and SNMP community strings are often left as "public". | Use SSH, HTTPS and SNMPv3, and switch the others off. | firewall |
| No configuration backups | Medium | Without backups, a failed or compromised device is rebuilt from memory, and the security settings are often the bits that get missed. | Take automatic, encrypted configuration backups after every change and store them off the device. | review |

## Step 10: Test it and hand it over

| Risk | Severity | What could go wrong | How to prevent it | Lab tab |
| --- | --- | --- | --- | --- |
| Untested rules | Medium | Rules that look right on paper can be undone by their order, the defaults or the isolation settings. | Trace every important journey and keep the results with the handover pack. | simulate |
| Nobody watching | High | Without monitoring and alerts, an attack or a failed line can go unnoticed for days. | Send firewall, switch and access point alerts to your RMM, and review them every day. | review |
| Undocumented changes | Medium | Undocumented quick fixes pile up into exactly the kind of bad setups you meet in the repair missions. | Use change control: every change gets a ticket, a reason, a rollback plan and an updated diagram. | review |
| Single points of failure nobody agreed to | Low | If the client does not know that one switch or one line can take them offline, they cannot plan for it. | Share the single points of failure table, then agree spares, support hours and backup lines. | review |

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
