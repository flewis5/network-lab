# Networking interview questions

63 questions that come up in IT and network interviews, with model answers you can say out loud in a minute or two. Each is marked with the level it usually comes up at, from service desk to network engineer, and links to the chapter of [Networking basics](networking-basics.md) that explains it.

## How to answer

- Think out loud. Interviewers score your method as much as your answer.
- Use a structure: for troubleshooting, scope the problem and work up the layers; for design, start with the requirements, then security, then how it will be run.
- Give examples from real work, a home lab or the missions here, and put numbers on the results where you can.
- Know the basics cold: the OSI layers, TCP and UDP, DHCP, DNS, subnetting and the common ports.
- If you do not know, say how you would find out.
- Read the job description and revise the kit and platforms the company is likely to use, such as Meraki, Fortinet, Microsoft 365 or Azure.
- Prepare questions for them: how the network is managed, which tools they use and what a good first three months looks like.

## Contents

- [Fundamentals](#fundamentals) (8)
- [Addressing](#addressing) (9)
- [Services](#services) (5)
- [Switching](#switching) (7)
- [Routing](#routing) (7)
- [Wi-Fi](#wi-fi) (5)
- [Security](#security) (9)
- [Troubleshooting](#troubleshooting) (6)
- [Design](#design) (4)
- [Behaviour](#behaviour) (3)

## Fundamentals

### What is the difference between a LAN and a WAN?

*Service desk (1st line).*

A LAN (local area network) connects devices in one building or site, such as the office switches and Wi-Fi. A WAN (wide area network) connects sites over long distances, such as the Internet or the links between a head office and its branches. A LAN is usually owned and run by the business; a WAN usually uses a provider's lines.

> **Tip:** Give a real example of each from somewhere you have worked.

Learn more: [Why networking matters](networking-basics.md#1-why-networking-matters)

### Explain the OSI model.

*Service desk (1st line).*

It describes networking in seven layers: Physical (cables and signals), Data link (Ethernet frames, MAC addresses and switches), Network (IP addresses and routing), Transport (TCP, UDP and ports), Session, Presentation (formats and encryption) and Application (HTTP, DNS and email). It gives engineers a common language and a troubleshooting order: start at the bottom and work up.

> **Tip:** Name the layers in order, give an example for layers 1 to 4 and 7, and mention using it to troubleshoot.

Learn more: [How data travels: packets and layers](networking-basics.md#2-how-data-travels-packets-and-layers)

### How does the TCP/IP model map to the OSI model?

*Support engineer (2nd line).*

TCP/IP has four layers. Its Link layer covers OSI layers 1 and 2, Internet covers layer 3 (IP), Transport covers layer 4 (TCP and UDP), and Application covers OSI layers 5 to 7.

> **Tip:** Add that TCP/IP is the model the Internet actually uses.

Learn more: [How data travels: packets and layers](networking-basics.md#2-how-data-travels-packets-and-layers)

### What is the difference between a hub, a switch and a router?

*Service desk (1st line).*

A hub repeats every signal out of every port, so all devices share the bandwidth and see each other's traffic; hubs are obsolete. A switch learns MAC addresses and sends each frame only to the port where the destination is, within one network (layer 2). A router connects different networks and forwards packets by IP address (layer 3), for example between the office and the Internet.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### What is the difference between TCP and UDP? Give examples of each.

*Service desk (1st line).*

TCP sets up a connection with a three-way handshake, numbers and acknowledges data, resends anything lost and delivers it in order, so it suits web browsing, email, file transfers and remote desktop. UDP has no connection and no resends, which makes it faster and suits real-time traffic such as voice and video calls, live streams and online games, plus short exchanges such as DNS and DHCP.

Learn more: [TCP, UDP and everyday protocols](networking-basics.md#8-tcp-udp-and-everyday-protocols)

### Describe the TCP three-way handshake.

*Support engineer (2nd line).*

The client sends a SYN with its starting sequence number. The server replies with a SYN-ACK, acknowledging the client's number and sending its own. The client sends an ACK, and the connection is open. Connections close with FIN and ACK messages, or abruptly with a RST.

> **Tip:** Bonus points: a server that is not listening replies with a RST, and a firewall that drops the SYN makes the connection time out.

Learn more: [TCP, UDP and everyday protocols](networking-basics.md#8-tcp-udp-and-everyday-protocols)

### What happens when you type a web address into a browser and press Enter?

*Service desk (1st line).*

The browser checks its cache, then asks DNS to turn the name into an IP address. The device sees the address is not local, so it sends the traffic to its default gateway, using ARP to find the gateway's MAC address. A TCP connection opens with the three-way handshake (or QUIC over UDP for HTTP/3), TLS sets up encryption and checks the certificate, then the browser sends an HTTP request and renders the response. On the way out, the firewall applies its rules and NAT swaps the private address for a public one.

> **Tip:** A favourite question. Cover DNS, the gateway, TCP, TLS and HTTP in order; adding NAT and the firewall makes you stand out.

Learn more: [TCP, UDP and everyday protocols](networking-basics.md#8-tcp-udp-and-everyday-protocols)

### What is the difference between bandwidth, latency and jitter?

*Service desk (1st line).*

Bandwidth is how much data can be sent each second, such as 500 Mbps. Latency is how long data takes to get from one end to the other, in milliseconds. Jitter is how much the latency varies from packet to packet. Calls and video suffer from high latency and jitter even when there is plenty of bandwidth.

Learn more: [Keeping it running](networking-basics.md#11-keeping-it-running)

## Addressing

### What is the difference between a MAC address and an IP address?

*Service desk (1st line).*

A MAC address is the 48-bit hardware address of a network interface, which switches use to deliver frames on the local network. An IP address is a logical address, set by configuration or DHCP, which routers use to move packets between networks. The IP addresses stay the same from end to end, while the MAC addresses change at every router hop.

Learn more: [Addresses: MAC, IP and ports](networking-basics.md#3-addresses-mac-ip-and-ports)

### What are the private IPv4 address ranges?

*Service desk (1st line).*

10.0.0.0/8 (10.0.0.0 to 10.255.255.255), 172.16.0.0/12 (172.16.0.0 to 172.31.255.255) and 192.168.0.0/16 (192.168.0.0 to 192.168.255.255), defined in RFC 1918. They are not routed on the Internet, so NAT is used to reach it.

Learn more: [Addresses: MAC, IP and ports](networking-basics.md#3-addresses-mac-ip-and-ports)

### A user's PC has an address starting 169.254. What does that tell you?

*Service desk (1st line).*

The PC asked for an address by DHCP and got no reply, so it gave itself an automatic private (APIPA) address and can only talk to other 169.254 devices. Check the cable or Wi-Fi connection, that the switch port or SSID is on the right VLAN, that the DHCP server is running with free addresses in its scope, and that any DHCP relay is set up.

Learn more: [DHCP and DNS](networking-basics.md#5-dhcp-and-dns)

### How many usable hosts are there in a /26? And in a /28?

*Support engineer (2nd line).*

A /26 leaves 6 host bits: 2 to the power 6 is 64 addresses, minus the network and broadcast addresses, so 62 usable hosts. A /28 leaves 4 host bits: 16 addresses, so 14 usable hosts.

> **Tip:** Show the formula: 2^(32 minus the prefix) minus 2.

Learn more: [Subnets and CIDR](networking-basics.md#4-subnets-and-cidr)

### For 192.168.10.77/27, what are the network address, the broadcast address and the usable range?

*Support engineer (2nd line).*

A /27 means blocks of 32 addresses. 77 falls in the block that starts at 64, so the network address is 192.168.10.64, the broadcast address is 192.168.10.95, and the usable hosts are 192.168.10.65 to 192.168.10.94 (30 hosts). The mask is 255.255.255.224.

> **Tip:** Practise more of these with the subnetting drill.

Learn more: [Subnets and CIDR](networking-basics.md#4-subnets-and-cidr)

### What subnet would you use for a VLAN that needs 200 devices, and why?

*Support engineer (2nd line).*

A /24 (255.255.255.0) gives 254 usable addresses, which fits 200 devices but leaves little room for growth, reservations and fixed devices. If the number will grow, or part of the range is kept for fixed addresses, use a /23 (255.255.254.0), which gives 510 usable addresses.

> **Tip:** Talk about growth and about keeping part of the range for fixed addresses.

Learn more: [Subnets and CIDR](networking-basics.md#4-subnets-and-cidr)

### What is a default gateway, and what happens if it is wrong?

*Support engineer (2nd line).*

The default gateway is the router or firewall address a device sends traffic to when the destination is outside its own subnet. If it is wrong or missing, the device can still talk to devices on its own subnet, such as a local printer, but cannot reach other VLANs or the Internet.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### What are the main differences between IPv4 and IPv6?

*Network engineer.*

IPv4 addresses are 32-bit (about 4.3 billion), written as four decimal numbers, and private ranges with NAT stretch them out. IPv6 addresses are 128-bit, written as eight hexadecimal groups with zeros shortened (2001:db8::25), so every device can have a globally unique address and NAT is not needed. IPv6 has no broadcast (it uses multicast), can configure devices with SLAAC as well as DHCPv6, and usually runs alongside IPv4 as dual stack.

Learn more: [Modern networks: cloud, SD-WAN, IPv6 and zero trust](networking-basics.md#13-modern-networks-cloud-sd-wan-ipv6-and-zero-trust)

### What is ARP, and what problems can it cause?

*Support engineer (2nd line).*

ARP finds the MAC address for an IP address on the local network: a device broadcasts "who has 10.1.20.1?" and the owner replies. ARP has no authentication, so an attacker can send fake replies (ARP spoofing) to sit in the middle of traffic; switch features such as dynamic ARP inspection prevent it. Duplicate IP addresses also show up as ARP conflicts.

Learn more: [Addresses: MAC, IP and ports](networking-basics.md#3-addresses-mac-ip-and-ports)

## Services

### Explain how DHCP works.

*Service desk (1st line).*

A new device broadcasts a DHCP Discover; a server replies with an Offer; the device sends a Request for that address; and the server confirms with an Acknowledgement (DORA). The lease includes the IP address, subnet mask, default gateway, DNS servers and lease time, and the device renews it before it runs out.

Learn more: [DHCP and DNS](networking-basics.md#5-dhcp-and-dns)

### What is a DHCP relay, and when do you need one?

*Support engineer (2nd line).*

A DHCP Discover is a broadcast, and routers do not forward broadcasts. When the DHCP server is on a different subnet or VLAN from the clients, the router or Layer 3 switch is set up as a DHCP relay (an IP helper address) so it forwards requests to the server and the replies back.

Learn more: [DHCP and DNS](networking-basics.md#5-dhcp-and-dns)

### What is DNS, and how would you tell whether a problem is DNS?

*Service desk (1st line).*

DNS turns names such as www.example.com into IP addresses. If a user can reach the Internet by IP address (for example, ping 8.8.8.8 works) but names do not resolve, or nslookup fails or returns the wrong address, it is DNS. Check the DNS servers the device was given, whether they respond, and whether a filter is blocking the name.

Learn more: [DHCP and DNS](networking-basics.md#5-dhcp-and-dns)

### Name the common DNS record types and what they do.

*Support engineer (2nd line).*

A maps a name to an IPv4 address and AAAA to an IPv6 address. CNAME makes one name an alias of another. MX lists the mail servers for a domain. TXT holds text, including the SPF, DKIM and DMARC records that protect email. PTR maps an address back to a name, and NS lists the name servers for a zone.

Learn more: [DHCP and DNS](networking-basics.md#5-dhcp-and-dns)

### What is the difference between a static IP address and a DHCP reservation?

*Support engineer (2nd line).*

A static address is typed into the device itself and must sit outside the DHCP pool to avoid clashes. A reservation is set on the DHCP server: the device still uses DHCP, but the server always gives its MAC address the same IP. Reservations are easier to manage in one place, while static addresses suit core kit such as servers and the gateway itself.

Learn more: [DHCP and DNS](networking-basics.md#5-dhcp-and-dns)

## Switching

### What is a VLAN, and why would a business use them?

*Service desk (1st line).*

A VLAN splits one physical network into separate logical networks, each its own broadcast domain and subnet. Businesses use them to keep different kinds of device apart, such as staff PCs, phones, guests, card machines and cameras, so a problem or an attacker on one cannot reach the others without going through a firewall. They also cut broadcast traffic and make the network easier to manage.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### What is the difference between an access port and a trunk port?

*Support engineer (2nd line).*

An access port belongs to one VLAN and sends frames untagged, which suits end devices such as PCs and printers. A trunk carries several VLANs between switches, access points and firewalls, tagging each frame with its VLAN using 802.1Q. The native VLAN travels untagged on a trunk and must match at both ends.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### What is a voice VLAN?

*Support engineer (2nd line).*

A voice VLAN lets a desk phone and the PC plugged into it share one switch port: the phone tags its traffic into the voice VLAN, while the PC uses the untagged data VLAN. It keeps call traffic separate, so it can be prioritised with QoS and secured on its own.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### What is Spanning Tree Protocol, and why is it needed?

*Network engineer.*

Redundant links between switches create loops, and broadcasts would circulate forever, causing a broadcast storm that takes the network down. STP elects a root bridge, works out the best path to it and blocks the redundant ports until a link fails. Rapid STP (RSTP) recovers in a few seconds, against up to about 50 seconds for classic STP. BPDU guard on user ports stops someone plugging in a switch and creating a loop.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### How does a switch learn MAC addresses, and what happens with an unknown destination?

*Network engineer.*

For every frame, the switch records the source MAC address against the port it arrived on in its MAC address (CAM) table, with an ageing timer. It forwards frames for known destinations out of the one matching port. For an unknown unicast destination, or a broadcast, it floods the frame out of every port in the same VLAN except the one it came in on.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### What is PoE, and what do you check before adding access points or cameras?

*Support engineer (2nd line).*

Power over Ethernet delivers power and data over one cable. 802.3af supplies up to 15.4 W per port, 802.3at (PoE+) up to 30 W and 802.3bt up to 60 or 90 W. Check that each port supports the standard the device needs, and that the switch's total PoE budget covers every powered device at once, with headroom.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### What is link aggregation?

*Network engineer.*

Link aggregation bundles several physical links between two devices into one logical link, adding bandwidth and keeping the link up if one cable fails. LACP (IEEE 802.3ad, now 802.1AX) negotiates the bundle. Traffic is shared out per flow, so a single transfer still uses one physical link.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

## Routing

### What is the difference between static and dynamic routing?

*Support engineer (2nd line).*

Static routes are typed in by an engineer: simple, predictable and fine for small networks, but they do not adapt to failures. Dynamic routing protocols such as OSPF and BGP share routes between routers automatically and route around failures, which suits larger networks with several paths.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### How does a router choose between routes?

*Network engineer.*

First, the longest prefix match: the most specific route wins, so 10.2.0.0/16 beats 0.0.0.0/0 for 10.2.3.4. If different sources offer the same prefix, the lower administrative distance wins (on Cisco, for example, connected is 0, static 1 and OSPF 110). Within one protocol, the lowest metric wins, and equal-cost paths can share the load.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### Compare OSPF and BGP.

*Network engineer.*

OSPF is a link-state interior gateway protocol used inside one organisation: every router learns the map of its area and calculates the shortest paths, so it reacts quickly to failures. BGP is a path-vector exterior gateway protocol that connects autonomous systems across the Internet, choosing routes by policy and attributes such as the AS path rather than speed. Businesses meet BGP when they have two Internet providers and their own address space, and in some SD-WAN and cloud connections.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### What is NAT, and what is the difference between NAT and PAT?

*Support engineer (2nd line).*

NAT rewrites addresses as packets pass through a router or firewall, usually turning private addresses into a public one on the way out. One-to-one NAT maps one private address to one public address. PAT (port address translation, or NAT overload) lets many devices share a single public address by tracking each connection's port numbers, which is what almost every office does.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### What is double NAT, and why is it a problem?

*Support engineer (2nd line).*

Double NAT happens when two devices both translate addresses, typically an ISP router in router mode in front of the business firewall. Browsing still works, but inbound connections, port forwards, some VPNs and VoIP often break, and troubleshooting gets harder. The fix is to put the ISP router in modem or bridge mode so the firewall holds the public address.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### How would you route between VLANs, and what are the trade-offs?

*Network engineer.*

In a small site the firewall routes between VLANs, often as a router on a stick with one sub-interface per VLAN on a trunk, so every flow between VLANs is inspected, but the firewall can become a bottleneck. In a larger site a Layer 3 core switch routes between VLANs at full speed, with ACLs controlling what may talk to what, while the firewall protects the Internet edge and the most sensitive zones. The trade-off is speed against depth of inspection.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### What are VRRP and HSRP?

*Network engineer.*

They are first hop redundancy protocols. Two routers or Layer 3 switches share a virtual IP address (and MAC address) that devices use as their default gateway. One is active, and the other takes over within seconds if it fails, so end devices never need changing. HSRP is Cisco's protocol; VRRP is the open standard.

Learn more: [Keeping it running](networking-basics.md#11-keeping-it-running)

## Wi-Fi

### What is the difference between 2.4 GHz and 5 GHz Wi-Fi?

*Service desk (1st line).*

2.4 GHz travels further and through walls better, but it is slower, crowded and has only three channels that do not overlap (1, 6 and 11). 5 GHz is faster, with many more channels and less interference, but a shorter range. Business networks usually steer capable devices to 5 GHz (and 6 GHz where supported) and keep 2.4 GHz for older and IoT devices.

Learn more: [Wi-Fi](networking-basics.md#9-wi-fi)

### What is the difference between WPA2-Personal, WPA3-Personal and WPA2/WPA3-Enterprise?

*Support engineer (2nd line).*

Personal modes use one shared password. WPA3-Personal uses SAE, which resists offline password guessing far better than WPA2's pre-shared key. Enterprise modes use 802.1X: each user or device signs in with its own credentials or certificate through a RADIUS server, so access is individual, logged and removed when an account is disabled. Businesses should use Enterprise for staff where they can, and WPA3 at the very least.

Learn more: [Wi-Fi](networking-basics.md#9-wi-fi)

### A user says the Wi-Fi is slow in one meeting room. How would you approach it?

*Support engineer (2nd line).*

Find out when and for whom: everyone in the room or one device, all day or only during meetings. Check the signal strength and the band the device is on, the access point's channel and how busy it is, interference from neighbouring networks, how many clients connect at the busy time, and whether the access point's uplink or PoE is limited. Fixes range from moving the device to 5 GHz, to changing channels or power, to adding an access point for capacity.

Learn more: [Wi-Fi](networking-basics.md#9-wi-fi)

### What is client isolation, and when should you use it?

*Support engineer (2nd line).*

Client isolation stops devices on the same SSID from talking to each other, so they can only reach the gateway and the Internet. It should always be on for guest networks, so one visitor's infected laptop cannot attack another visitor's phone.

Learn more: [Wi-Fi](networking-basics.md#9-wi-fi)

### How would you design Wi-Fi for a 300-seat auditorium?

*Network engineer.*

Design for capacity rather than coverage: estimate the devices per person and what they will use, then plan several access points with ceiling or directional mounting, narrower channels on 5 and 6 GHz, lower transmit power so each cell stays small, and as few SSIDs as possible. Steer devices to 5 and 6 GHz, set per-client speed limits, size the DHCP pool and leases for the crowd, and check it with a site survey and a load test.

Learn more: [Wi-Fi](networking-basics.md#9-wi-fi)

## Security

### What does a firewall do?

*Service desk (1st line).*

A firewall controls which traffic may pass between networks, using ordered rules that match the source, the destination and the service, where the first match wins. A stateful firewall tracks connections so replies are allowed automatically. Next-generation firewalls also identify applications, block intrusions (IPS), filter web and DNS traffic and terminate VPNs.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### What is a DMZ?

*Support engineer (2nd line).*

A DMZ is a separate network for servers the Internet must reach, such as a public website. The firewall lets the Internet reach them only on the ports they need, and lets them reach only what they strictly need inside, such as one database. If a DMZ server is compromised, the attacker is still outside the private networks.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### What is the difference between a site-to-site VPN and a remote access VPN?

*Service desk (1st line).*

A site-to-site VPN permanently joins two networks, such as a head office and a branch, with an encrypted tunnel between their firewalls, so users do not have to do anything. A remote access VPN connects one user's device to the office network on demand, using a client app. Both usually use IPsec or TLS for encryption.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### Why segment a network, and how would you segment a small office?

*Support engineer (2nd line).*

Segmentation limits how far an attacker or a fault can spread, reduces compliance scope (for example, PCI DSS for card machines) and makes rules easier to reason about. For a small office: a management VLAN for the network kit, then staff, voice, guest, payments, CCTV and IoT VLANs, with a default deny between them and explicit allows such as staff to the printer and to the CCTV recorder.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### What is 802.1X?

*Support engineer (2nd line).*

An IEEE standard for port-based network access control. Before a device can use a switch port or Wi-Fi, it must authenticate: the device (the supplicant) talks to the switch or access point (the authenticator), which checks its credentials or certificate with a RADIUS server. It can also put each user or device on the right VLAN automatically.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### What does zero trust mean in networking terms?

*Network engineer.*

Zero trust assumes no user, device or network is trusted just because of where it is. Every request is checked against identity, the device's health and the context, access is granted to specific applications rather than whole networks, and everything is logged. In practice that means MFA, managed devices, micro-segmentation, and zero trust network access (ZTNA) replacing broad VPN access.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### Name some common network attacks and how you would defend against them.

*Support engineer (2nd line).*

Phishing that steals credentials (MFA, filtering and training); exposed services such as RDP being brute-forced (publish nothing risky, and use a VPN or ZTNA); unpatched firewalls and VPNs being exploited (patch edge devices quickly); rogue DHCP servers and ARP spoofing on the LAN (DHCP snooping and dynamic ARP inspection); evil twin Wi-Fi (Enterprise sign-in with certificate checks); and DDoS against public services (protection from the provider upstream).

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### What is Cyber Essentials, and how does it relate to the network?

*Service desk (1st line).*

Cyber Essentials is the UK government-backed certification for basic cyber security, overseen by the National Cyber Security Centre (NCSC). Its five controls are firewalls, secure configuration, security update management, user access control and malware protection. On the network side it asks about boundary firewalls, admin access to routers and firewalls, changing default passwords, blocking unauthenticated inbound connections and keeping firmware up to date.

Learn more: [Why networking matters](networking-basics.md#1-why-networking-matters)

### Why should guest Wi-Fi and card payment devices be kept off the staff network?

*Support engineer (2nd line).*

Guests are untrusted: an infected visitor laptop on the staff network could attack PCs and servers. Card machines handle card data, and PCI DSS scope covers every system that can connect to them, so a Payments VLAN with Internet-only access shrinks the scope and protects the tills. Both belong on their own VLANs, blocked from private networks.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

## Troubleshooting

### A user says "the Internet is down". What do you do?

*Service desk (1st line).*

Scope it: just them or everyone, cable or Wi-Fi, one site or all of them? Check the device: the link or Wi-Fi connection, the IP address (169.254 means no DHCP), the gateway and DNS. Ping the gateway, then an Internet address such as 8.8.8.8, then a name. If IP works but names fail, it is DNS; if the gateway fails, it is local; if everyone is affected, check the firewall and the Internet line. Keep the user informed and record the fix.

> **Tip:** Show a method, not a guess. Interviewers want to hear you scope the problem first and then work up the layers.

Learn more: [Troubleshooting step by step](networking-basics.md#12-troubleshooting-step-by-step)

### What do ping and traceroute tell you, and how do they work?

*Service desk (1st line).*

Ping sends ICMP echo requests and shows whether replies come back and how long they take. Traceroute shows each router on the path: it sends packets with a time-to-live of 1, then 2, and so on, and each router that drops one at zero reports back. Some devices block ICMP, so no reply does not always mean a host is down.

Learn more: [TCP, UDP and everyday protocols](networking-basics.md#8-tcp-udp-and-everyday-protocols)

### A user can reach local file shares but not the Internet. Where would you look?

*Support engineer (2nd line).*

The local network and DHCP are working, so look further out: the default gateway setting, the DNS servers, the firewall's outbound rules or web filter, NAT, and the Internet line itself (the WAN status and the ISP router). Ping the gateway, ping 8.8.8.8 and run nslookup to separate a routing problem from a DNS one.

Learn more: [Troubleshooting step by step](networking-basics.md#12-troubleshooting-step-by-step)

### A new desk phone gets no address, but a PC on the same port works. Why?

*Support engineer (2nd line).*

The phone probably expects the voice VLAN, which is not set on that port or not allowed on the uplink trunk, or the voice VLAN has no DHCP scope. Check the port's voice VLAN setting, the LLDP-MED or DHCP options that tell the phone its VLAN, the trunk's allowed VLAN list and the voice VLAN's DHCP scope.

Learn more: [Switching and VLANs](networking-basics.md#6-switching-and-vlans)

### Users report that the network is slow and erratic across a whole floor. How would you investigate?

*Network engineer.*

Start with monitoring: utilisation and errors on the floor switch and its uplink (CRC errors and duplex mismatches point to cabling or port faults), spanning tree changes or a broadcast storm (a loop), PoE or power events, and the access points' channel utilisation. Ask what changed recently, and use flow data to see whether one device or application is saturating the uplink. Fix the cause, then add alerts so you hear about it before the users do.

Learn more: [Troubleshooting step by step](networking-basics.md#12-troubleshooting-step-by-step)

### Which commands would you use to troubleshoot network connectivity on Windows?

*Support engineer (2nd line).*

ipconfig /all for the address, gateway and DNS; ipconfig /release and /renew to retry DHCP; ipconfig /flushdns to clear the DNS cache; ping and tracert for reachability and the path; nslookup for DNS; arp -a for the local MAC table; netstat -ano for connections; and Test-NetConnection with -Port in PowerShell to test a specific TCP port.

Learn more: [Troubleshooting step by step](networking-basics.md#12-troubleshooting-step-by-step)

## Design

### How would you design the network for a new 20-person office?

*Support engineer (2nd line).*

Start with the business: who and what connects, what must never stop, and the plans for growth. Then: a business-grade firewall with the ISP router in bridge mode, PoE switches with spare ports, enough access points for capacity, and VLANs for management, staff, voice, guests and any payments, CCTV or IoT. Use WPA3 or Enterprise Wi-Fi for staff and isolated guest Wi-Fi, a default deny between VLANs with explicit allows, admin access only from the management VLAN, a backup Internet line if phones or payments matter, a UPS, documentation and monitoring.

> **Tip:** Structure beats detail: requirements first, then the design, then security, then running it.

Learn more: [Network security basics](networking-basics.md#10-network-security-basics)

### How do you connect a new branch office to head office?

*Network engineer.*

Plan a subnet for the branch that does not overlap any other (for example 10.2.0.0/16), install a firewall there and build a site-to-site IPsec VPN, or add the branch to SD-WAN. Add routes on both sides, allow only the flows the branch needs, such as the file servers and printers, and test them. Then consider a backup line, monitoring, and how users will work if the tunnel is down.

Learn more: [Routing and NAT](networking-basics.md#7-routing-and-nat)

### What would you put in the network documentation for a client?

*Support engineer (2nd line).*

A topology diagram; the IP and VLAN plan; a device inventory with models, serial numbers, firmware and warranty dates; switch port maps; the Wi-Fi SSIDs and their security; the firewall rules with the reason for each; Internet line details and provider contacts; admin credentials in a password vault; where the backups are; and a change log.

Learn more: [Keeping it running](networking-basics.md#11-keeping-it-running)

### How would you roll out a firmware update to a client's firewall safely?

*Support engineer (2nd line).*

Read the release notes and known issues, check the supported upgrade path, back up the configuration and download the firmware, agree a maintenance window with the client, and have a rollback plan and console access ready. After updating, test the Internet, VPNs, remote access and key applications before closing the change. For a high-availability pair, update one unit at a time.

Learn more: [Keeping it running](networking-basics.md#11-keeping-it-running)

## Behaviour

### Tell me about a time you solved a difficult technical problem.

*Service desk (1st line).*

Use the STAR method: the Situation and the Task in a sentence or two, then most of your time on the Actions you took (how you narrowed it down, the tools you used, who you involved), and the Result, ideally with a number such as the downtime avoided. Finish with what you learned or changed afterwards.

> **Tip:** Prepare three stories in advance: a technical fix, a difficult customer and a mistake you owned.

Learn more: [Troubleshooting step by step](networking-basics.md#12-troubleshooting-step-by-step)

### What do you do when you do not know the answer?

*Service desk (1st line).*

Say so honestly, explain how you would find out (the documentation, the vendor knowledge base, logs, a test, or a colleague), and follow up. Interviewers prefer "I am not sure, but here is how I would work it out" to a confident wrong answer.

Learn more: [Troubleshooting step by step](networking-basics.md#12-troubleshooting-step-by-step)

### How do you keep your networking skills up to date?

*Support engineer (2nd line).*

Mention concrete things: a home lab or a simulator such as this one, vendor training and certifications such as CompTIA Network+ or Cisco CCNA, following vendor security advisories and NCSC guidance, and using what you learn at work, for example by documenting a network or automating configuration backups.

Learn more: [Modern networks: cloud, SD-WAN, IPv6 and zero trust](networking-basics.md#13-modern-networks-cloud-sd-wan-ipv6-and-zero-trust)

## Practise subnetting

The lab has a subnetting drill under Start here, Interview prep: it picks a random address and prefix, and shows the network address, broadcast address, usable range, host count, mask and the working.
