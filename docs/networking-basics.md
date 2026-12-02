# Networking basics

Why networking matters and how it works, in 13 short chapters written for people with no networking background. Each chapter ends with what to remember, where to try it in the lab, and the interview questions on that topic. The same chapters are in the lab under Start here, Networking basics.

## Contents

1. [Why networking matters](#1-why-networking-matters)
2. [How data travels: packets and layers](#2-how-data-travels-packets-and-layers)
3. [Addresses: MAC, IP and ports](#3-addresses-mac-ip-and-ports)
4. [Subnets and CIDR](#4-subnets-and-cidr)
5. [DHCP and DNS](#5-dhcp-and-dns)
6. [Switching and VLANs](#6-switching-and-vlans)
7. [Routing and NAT](#7-routing-and-nat)
8. [TCP, UDP and everyday protocols](#8-tcp-udp-and-everyday-protocols)
9. [Wi-Fi](#9-wi-fi)
10. [Network security basics](#10-network-security-basics)
11. [Keeping it running](#11-keeping-it-running)
12. [Troubleshooting step by step](#12-troubleshooting-step-by-step)
13. [Modern networks: cloud, SD-WAN, IPv6 and zero trust](#13-modern-networks-cloud-sd-wan-ipv6-and-zero-trust)

## 1. Why networking matters

*About 6 minutes.*

Almost everything a business does now travels over its network: email, phone calls, card payments, CCTV, cloud apps and the files people share. When the network is slow, insecure or down, the business is too. This chapter explains why the network deserves a plan, and why networking skills open doors in every IT career.

### It carries the whole business

A modern office rarely has a separate phone system, alarm line or till network any more: it all runs over the same cables and Wi-Fi. Cloud apps such as Microsoft 365 and Google Workspace mean the Internet connection is now as important as the electricity. A design that plans for this keeps working when one part fails.

### Downtime costs money

If the network stops, staff stop. A café that cannot take cards on a Saturday, a dental practice that cannot open patient records, or a warehouse whose scanners drop out all lose money by the minute. Good design removes single points of failure where it matters: a backup Internet line, spare switch ports, a UPS.

### Most attacks travel over the network

Ransomware, data theft and fraud usually start with one compromised device: a phished laptop, a camera left on its default password or a remote desktop port open to the Internet. A well-designed network limits how far an attacker can move from that first device. Segmentation, firewall rules and secure Wi-Fi turn one bad click into a contained incident rather than a business-ending one.

### Rules and customers expect it

Card payments bring PCI DSS. Personal data brings UK GDPR. Many customers and insurers ask for Cyber Essentials. Each of these asks network questions: is the payment network separate, is admin access locked down, are unused ports switched off?

### Why it matters for your career

Every IT role touches the network. Service desk staff diagnose "the Internet is down", support engineers set up Wi-Fi and VPNs, and cloud and security engineers design virtual networks and firewall policies. Networking questions come up in almost every IT interview, because they show whether you understand how things actually connect.

**Remember**

- The network carries phones, payments, cameras and cloud apps, so it deserves a design, not just the router the ISP sent.
- Segmentation limits the damage from the first compromised device.
- Compliance schemes such as PCI DSS and Cyber Essentials ask network questions.
- Networking basics come up in nearly every IT interview.

**Try it in the lab**

- Open any case study and press "Open this design in the lab" to see a complete network.
- Trace a guest phone to a server on the Simulate tab and watch the firewall block it.

**Words to know**

- **LAN (local area network):** The network inside a building: the cables, switches and Wi-Fi that connect your devices to each other.
- **WAN (wide area network):** The connection out of the building, usually to the Internet or to other offices.
- **Firewall or gateway:** The device between your network and the Internet that allows or blocks traffic by rules. In small sites it also routes between VLANs.
- **VLAN (virtual LAN):** A separate network that shares the same switches and cables, numbered from 1 to 4094.
- **PCI DSS:** The card industry's security standard. Keeping payment devices on their own network reduces how much of the network it covers.

**Interview questions on this topic**

- [What is the difference between a LAN and a WAN?](interview-questions.md#what-is-the-difference-between-a-lan-and-a-wan)
- [What is Cyber Essentials, and how does it relate to the network?](interview-questions.md#what-is-cyber-essentials-and-how-does-it-relate-to-the-network)

## 2. How data travels: packets and layers

*About 8 minutes.*

Networks break everything into small packets and pass them between devices using agreed rules called protocols. Engineers describe this with layered models, so they can talk about one part of the problem at a time.

### Packets

A file, a web page or a phone call is split into packets, each with addresses on the front saying where it came from and where it is going. Packets can take different paths and arrive out of order, and the receiving device puts them back together. If one is lost, a protocol such as TCP asks for it again.

### The OSI model

The OSI model has seven layers: 1 Physical (cables, radio and signals), 2 Data link (Ethernet frames, MAC addresses and switches), 3 Network (IP addresses and routers), 4 Transport (TCP, UDP and ports), 5 Session, 6 Presentation (formats and encryption) and 7 Application (HTTP, DNS and email). Real protocols do not fit perfectly, but the model gives everyone a shared vocabulary: "that is a layer 2 problem" means look at switches and VLANs, not routing.

### The TCP/IP model

The model the Internet actually uses has four layers: Link (OSI layers 1 and 2), Internet (IP, layer 3), Transport (TCP and UDP, layer 4) and Application (layers 5 to 7). Interviewers often ask you to map one model to the other.

### Encapsulation

As data goes down the layers, each one adds its own header: the application data becomes a TCP segment, which becomes an IP packet, which becomes an Ethernet frame, which becomes bits on the wire. The receiver strips the headers off in reverse. Knowing the names (segment, packet, frame, bits) helps when you read packet captures.

### Troubleshooting by layer

Layers give you a method: start at the bottom. Is the cable plugged in and the link light on (layer 1)? Is the device on the right VLAN (layer 2)? Does it have a valid IP address and gateway (layer 3)? Is the port open (layer 4)? Only then blame the application.

**Remember**

- OSI has seven layers: Physical, Data link, Network, Transport, Session, Presentation, Application. A common memory aid is "Please Do Not Throw Sausage Pizza Away".
- Switches work at layer 2 with MAC addresses; routers work at layer 3 with IP addresses.
- Encapsulation: segment (layer 4), packet (layer 3), frame (layer 2), bits (layer 1).
- Troubleshoot from the bottom layer up.

**Try it in the lab**

- Send a packet on the Simulate tab and read each step: Wi-Fi, DHCP, ARP, routing, firewall and NAT.

**Words to know**

- **OSI model:** A seven-layer way of describing how networks work, from cables (layer 1) up to applications (layer 7). Engineers use it to say where a problem is.
- **Packet:** A small chunk of data with addresses on the front. Files, web pages and calls are split into packets to cross a network.
- **MAC address:** The hardware address of a network interface, such as 3C:22:FB:1A:09:7E. Switches use it to deliver frames on the local network.
- **Switch:** Connects wired devices together and keeps VLANs apart.
- **Route:** An instruction telling a router where to send traffic for a destination network.

**Interview questions on this topic**

- [Explain the OSI model.](interview-questions.md#explain-the-osi-model)
- [How does the TCP/IP model map to the OSI model?](interview-questions.md#how-does-the-tcp-ip-model-map-to-the-osi-model)

## 3. Addresses: MAC, IP and ports

*About 8 minutes.*

Every conversation on a network needs three kinds of address: a MAC address to reach the next device on the same network, an IP address to reach the right device anywhere, and a port number to reach the right program on that device.

### MAC addresses

A MAC address is a 48-bit hardware address written as six pairs of hexadecimal digits, such as 3C:22:FB:1A:09:7E. The first half identifies the manufacturer. MAC addresses only matter on the local network: switches use them to decide which port to send a frame out of, and they change at every router hop.

### IPv4 addresses

An IPv4 address is 32 bits, written as four numbers from 0 to 255, such as 10.1.20.15. Part of it identifies the network and part identifies the device, and the subnet mask says where the split is. IP addresses get packets across networks and stay the same from end to end, unless NAT changes them.

### Public and private addresses

Three ranges are reserved for private use inside organisations: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16 (RFC 1918). They are not routed on the Internet, so a firewall or router uses NAT to share a public address. 127.0.0.1 is the loopback address (the device itself), and an address starting 169.254 means the device asked for an address and nobody answered.

### ARP: linking IP to MAC

To send a packet to 10.1.20.1 on the same network, a device must learn its MAC address. It broadcasts an ARP request ("who has 10.1.20.1?") and the owner replies. Devices cache the answers. If the destination is on another network, the device looks up its default gateway instead.

### Ports

Port numbers (0 to 65535) identify the service on a device: 443 for HTTPS, 53 for DNS, 22 for SSH, 3389 for Remote Desktop and 445 for file sharing (SMB). An IP address plus a port, such as 10.1.70.10:445, is called a socket. Firewall rules are written in terms of addresses and ports.

**Remember**

- MAC addresses are 48-bit, local and used by switches; IPv4 addresses are 32-bit, end to end and used by routers.
- Private ranges: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16.
- 169.254.x.x means DHCP failed; 127.0.0.1 is the device itself.
- ARP finds the MAC address for an IP address on the local network.

**Try it in the lab**

- Open the VLANs & Wi-Fi tab and read the IPAM table: every device group has an address, a VLAN and a gateway.
- Open Common ports on the Firewall tab.

**Words to know**

- **MAC address:** The hardware address of a network interface, such as 3C:22:FB:1A:09:7E. Switches use it to deliver frames on the local network.
- **ARP:** Address Resolution Protocol: how a device finds the MAC address that belongs to an IP address on its own network.
- **IP address:** The address that gets a packet to the right device across networks, such as 10.1.20.15 (IPv4) or 2001:db8::25 (IPv6).
- **Private IP ranges:** 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16: addresses for use inside organisations, which are not routed on the Internet (RFC 1918).
- **Port (service):** A number that identifies a service: 443 for HTTPS, 445 for file sharing (SMB), 3389 for Remote Desktop.

**Interview questions on this topic**

- [What is the difference between a MAC address and an IP address?](interview-questions.md#what-is-the-difference-between-a-mac-address-and-an-ip-address)
- [What are the private IPv4 address ranges?](interview-questions.md#what-are-the-private-ipv4-address-ranges)
- [What is ARP, and what problems can it cause?](interview-questions.md#what-is-arp-and-what-problems-can-it-cause)

## 4. Subnets and CIDR

*About 10 minutes.*

Subnetting splits a big address range into smaller networks. It is the most common technical interview topic for network roles, and it gets easy with practice.

### Masks and prefixes

A subnet mask marks which bits of an address are the network part. 255.255.255.0 means the first 24 bits are the network, so it is written /24 in CIDR notation. Devices with the same network part are on the same subnet and talk directly; anything else goes through a router.

### Counting hosts

The bits left over are for hosts. A /24 leaves 8 bits, and 2 to the power 8 is 256 addresses. Two are reserved: the network address (all host bits 0) and the broadcast address (all host bits 1). So a /24 has 254 usable hosts. In general, usable hosts = 2 to the power (32 minus the prefix), minus 2.

### A worked example

Take 192.168.10.77/27. A /27 has 5 host bits, so each subnet has 32 addresses, starting at .0, .32, .64, .96 and so on. 77 falls in the block that starts at 64. So the network address is 192.168.10.64, the broadcast is 192.168.10.95, the usable range is .65 to .94 (30 hosts), and the mask is 255.255.255.224.

### The quick table

Learn the table below and most subnetting questions become arithmetic. The block size is 256 minus the last number of the mask that is not 255: for 255.255.255.192, 256 minus 192 = 64, so the subnets start at .0, .64, .128 and .192.

### Planning subnets for a business

Give every VLAN its own subnet and leave room to grow. If 200 devices need addresses, a /24 is tight once you keep part of the range for fixed devices, so use a /23. A pattern such as 10.<site>.<vlan>.0/24 makes addresses easy to read: 10.2.40.25 is site 2, VLAN 40. Never use the same subnet at two sites you plan to join with a VPN.

**Prefixes you will meet most**

| Prefix | Mask | Addresses | Usable hosts |
| --- | --- | --- | --- |
| /21 | 255.255.248.0 | 2,048 | 2,046 |
| /22 | 255.255.252.0 | 1,024 | 1,022 |
| /23 | 255.255.254.0 | 512 | 510 |
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /29 | 255.255.255.248 | 8 | 6 |
| /30 | 255.255.255.252 | 4 | 2 |

**Remember**

- Usable hosts = 2^(32 minus the prefix) minus 2.
- Block size = 256 minus the last number of the mask that is not 255.
- /24 = 254 hosts, /26 = 62, /27 = 30, /28 = 14, /30 = 2, /23 = 510.
- Plan a subnet per VLAN with room to grow, and never overlap sites.

**Try it in the lab**

- Check your answers with the subnet calculator on the VLANs & Wi-Fi tab.
- Practise with the subnetting drill in Interview prep.

**Words to know**

- **Subnet:** A range of IP addresses for one network, such as 10.1.20.0/24, which runs from 10.1.20.1 to 10.1.20.254.
- **CIDR notation (/24):** The number after the slash sets the size of the range. Smaller numbers mean bigger ranges: a /24 has 254 usable addresses, a /23 has 510.
- **Broadcast:** A message sent to every device on the local network or VLAN. A broadcast domain is the set of devices that hear each other's broadcasts.
- **Default gateway:** The address a device sends traffic to when the destination is not on its own network. Usually .1 on the VLAN.

**Interview questions on this topic**

- [How many usable hosts are there in a /26? And in a /28?](interview-questions.md#how-many-usable-hosts-are-there-in-a-26-and-in-a-28)
- [For 192.168.10.77/27, what are the network address, the broadcast address and the usable range?](interview-questions.md#for-192-168-10-77-27-what-are-the-network-address-the-broadcast-address-and-the-usable-range)
- [What subnet would you use for a VLAN that needs 200 devices, and why?](interview-questions.md#what-subnet-would-you-use-for-a-vlan-that-needs-200-devices-and-why)

## 5. DHCP and DNS

*About 8 minutes.*

Two services make networks usable: DHCP hands out addresses automatically, and DNS turns names into addresses. When either fails, users say "the Internet is down", so they are worth knowing well.

### DHCP: DORA

When a device joins a network it broadcasts a DHCP Discover. A DHCP server answers with an Offer, the device sends a Request, and the server confirms with an Acknowledgement: Discover, Offer, Request, Acknowledge, or DORA. The lease gives the device an IP address, a subnet mask, a default gateway and DNS servers for a set time.

### Scopes, reservations and relays

Each VLAN has a DHCP scope, a pool of addresses. Printers, cameras and servers should keep the same address, so give them a reservation (the server always offers the same address to that MAC address) or a static address outside the pool. A DHCP Discover is a broadcast, so when the server sits on another subnet, the router or switch forwards it with a DHCP relay (an IP helper address).

### When DHCP fails

A Windows or Mac device that gets no answer gives itself a 169.254.x.x address (APIPA). That is a big clue: the device cannot reach a DHCP server, so check the cable, the VLAN on the switch port, the SSID-to-VLAN mapping and whether the scope is full.

### DNS: names to addresses

DNS turns names such as www.example.com into IP addresses. Your device asks its configured resolver. If the resolver does not have the answer cached, it asks the root servers, then the .com servers, then the domain's own name servers. Each answer has a TTL that says how long it may be cached.

### Common DNS records

A maps a name to an IPv4 address and AAAA to an IPv6 address. CNAME is an alias for another name, MX names the mail servers for a domain, TXT holds text such as the SPF and DMARC records that protect email, and PTR maps an address back to a name (reverse DNS). DNS filtering services block lookups for known malicious or unsuitable sites, which is a cheap and effective layer of protection.

**Remember**

- DHCP is DORA: Discover, Offer, Request, Acknowledge.
- 169.254.x.x means the device got no DHCP answer.
- Use reservations for printers, cameras and servers.
- Know the A, AAAA, CNAME, MX, TXT and PTR records.
- If you can reach 8.8.8.8 but not google.com, suspect DNS.

**Try it in the lab**

- Check each VLAN's DHCP range and the fixed addresses on the VLANs & Wi-Fi tab.
- Trace a laptop on the Simulate tab and read the DHCP step.

**Words to know**

- **DHCP:** The service that gives each device an IP address automatically when it joins.
- **DHCP reservation:** DHCP always gives one particular device the same address, so printers and servers stay put without static settings.
- **169.254 address (APIPA):** An address a device gives itself when no DHCP server answers. It usually points to a VLAN, cable or DHCP problem.
- **DNS:** The Domain Name System, which turns names such as www.example.com into IP addresses.
- **DNS filtering:** Blocks lookups of known malicious, phishing or unsuitable websites before a connection is even made.

**Interview questions on this topic**

- [A user's PC has an address starting 169.254. What does that tell you?](interview-questions.md#a-user-s-pc-has-an-address-starting-169-254-what-does-that-tell-you)
- [Explain how DHCP works.](interview-questions.md#explain-how-dhcp-works)
- [What is a DHCP relay, and when do you need one?](interview-questions.md#what-is-a-dhcp-relay-and-when-do-you-need-one)
- [What is DNS, and how would you tell whether a problem is DNS?](interview-questions.md#what-is-dns-and-how-would-you-tell-whether-a-problem-is-dns)
- [Name the common DNS record types and what they do.](interview-questions.md#name-the-common-dns-record-types-and-what-they-do)
- [What is the difference between a static IP address and a DHCP reservation?](interview-questions.md#what-is-the-difference-between-a-static-ip-address-and-a-dhcp-reservation)

## 6. Switching and VLANs

*About 10 minutes.*

Switches connect the devices in a building. VLANs let one set of switches carry several separate networks, which is the foundation of a secure design.

### How a switch learns

A switch reads the source MAC address of every frame and records which port it came in on, building its MAC address table (also called the CAM table). To forward a frame, it looks up the destination MAC address: if it knows the port, it sends the frame only there; if not, it floods the frame out of every port in that VLAN. Broadcasts always go to every port in the VLAN.

### Broadcast domains and VLANs

All the devices that receive each other's broadcasts form a broadcast domain. A VLAN splits one physical switch into several separate broadcast domains, so the guest Wi-Fi, the tills and the staff PCs can share switches but cannot talk directly. Traffic between VLANs has to go through a router or firewall, where it can be inspected and controlled.

### Access ports and trunks

An access port carries one VLAN untagged, which is right for a PC, a printer or a camera. A trunk carries many VLANs between switches, access points and the firewall, adding an 802.1Q tag to each frame to say which VLAN it belongs to. The native VLAN is the one that travels untagged on a trunk: move it away from VLAN 1 and make sure both ends agree. Desk phones often use a voice VLAN on the same port as the PC behind them.

### Loops and spanning tree

If two switches are connected twice, broadcasts can loop forever and bring the network down in seconds (a broadcast storm). Spanning Tree Protocol (STP, or the faster Rapid STP) finds loops and blocks the extra link until it is needed. Never turn it off, and protect user ports so nobody can create a loop with a cheap desktop switch.

### Link aggregation and PoE

Link aggregation (LACP) bundles two or more cables into one logical link for more bandwidth and resilience. Power over Ethernet sends power down the same cable to access points, phones and cameras: 802.3af gives up to 15.4 W per port, 802.3at (PoE+) up to 30 W, and 802.3bt up to 60 or 90 W, all within the switch's total PoE budget.

**Remember**

- Switches forward frames by MAC address and flood unknown destinations.
- A VLAN is a separate broadcast domain; traffic between VLANs needs a router or firewall.
- Access port = one untagged VLAN; trunk = many tagged VLANs (802.1Q).
- STP stops switching loops, so never disable it.
- Check the PoE budget as well as the port count.

**Try it in the lab**

- Select a switch on the Topology tab and open its port map: access, trunk, native and voice VLANs.
- Plan VLANs on the VLANs & Wi-Fi tab.

**Words to know**

- **Switch:** Connects wired devices together and keeps VLANs apart.
- **VLAN (virtual LAN):** A separate network that shares the same switches and cables, numbered from 1 to 4094.
- **Access port:** A switch port that carries one VLAN, untagged, to one device.
- **Trunk:** A link that carries many VLANs between switches, firewalls and access points, with each frame tagged with its VLAN number (802.1Q).
- **Native VLAN:** The one VLAN on a trunk that travels without a tag. Use the Management VLAN or an unused VLAN, never a user VLAN.
- **Spanning Tree (STP):** A switch protocol that finds loops between switches and blocks the extra links, preventing broadcast storms.
- **PoE and PoE+:** Power over Ethernet: the switch powers phones, cameras and access points through the network cable. PoE+ (802.3at) gives up to 25.5 W at the device.

**Interview questions on this topic**

- [What is the difference between a hub, a switch and a router?](interview-questions.md#what-is-the-difference-between-a-hub-a-switch-and-a-router)
- [What is a VLAN, and why would a business use them?](interview-questions.md#what-is-a-vlan-and-why-would-a-business-use-them)
- [What is the difference between an access port and a trunk port?](interview-questions.md#what-is-the-difference-between-an-access-port-and-a-trunk-port)
- [What is a voice VLAN?](interview-questions.md#what-is-a-voice-vlan)
- [What is Spanning Tree Protocol, and why is it needed?](interview-questions.md#what-is-spanning-tree-protocol-and-why-is-it-needed)
- [How does a switch learn MAC addresses, and what happens with an unknown destination?](interview-questions.md#how-does-a-switch-learn-mac-addresses-and-what-happens-with-an-unknown-destination)
- [What is PoE, and what do you check before adding access points or cameras?](interview-questions.md#what-is-poe-and-what-do-you-check-before-adding-access-points-or-cameras)
- [What is link aggregation?](interview-questions.md#what-is-link-aggregation)
- [A new desk phone gets no address, but a PC on the same port works. Why?](interview-questions.md#a-new-desk-phone-gets-no-address-but-a-pc-on-the-same-port-works-why)

## 7. Routing and NAT

*About 10 minutes.*

Routers move packets between networks, choosing the next hop from a routing table. NAT lets a whole office share one public address. Together they get your traffic to the Internet and to other sites.

### The default gateway

A device sends anything outside its own subnet to its default gateway, usually the firewall or router at .1 on that VLAN. A wrong or missing gateway is a classic cause of "I can reach the printer but not the Internet".

### Routing tables

A router keeps a table of networks and where to send packets for each: networks it is directly connected to, static routes typed in by an engineer, and routes learned from routing protocols. It always picks the most specific match (the longest prefix): a route to 10.2.0.0/16 beats the default route 0.0.0.0/0 for 10.2.3.4. When two sources offer the same route, the administrative distance decides which one is trusted.

### Static and dynamic routing

Small networks use static routes: a default route to the Internet and a route to each branch over its VPN. Larger networks use dynamic routing protocols, which share routes automatically and work around failures. OSPF is a link-state protocol common inside organisations, and BGP is the protocol that connects networks across the Internet.

### Routing between VLANs

Something must route between VLANs. In small sites the firewall does it, so every flow between VLANs is inspected ("router on a stick" uses one trunk with a sub-interface per VLAN). In big sites a Layer 3 core switch routes between VLANs at full speed, with ACLs controlling who may talk to whom, and the firewall guards the Internet edge.

### NAT and PAT

Private addresses are not routed on the Internet, so the firewall rewrites them to its public address on the way out and keeps a table to send the replies back. Sharing one address between many devices by using different port numbers is called PAT (or NAT overload). Port forwarding (destination NAT) does the reverse for a server that must be reachable from outside, which is why it should be rare and tightly limited. Two routers doing NAT in a row (double NAT) breaks inbound connections and often VoIP.

**Remember**

- Anything off the local subnet goes to the default gateway.
- Routers choose the longest prefix match; 0.0.0.0/0 is the default route.
- OSPF inside organisations, BGP between them.
- Small sites route on the firewall; big sites route on a Layer 3 core with ACLs.
- PAT lets many devices share one public address; avoid double NAT.

**Try it in the lab**

- Look up an address in the routing table on the Routing tab, and switch between firewall and Layer 3 core routing.
- Trace a packet to the Internet on the Simulate tab and watch the NAT step.

**Words to know**

- **Default gateway:** The address a device sends traffic to when the destination is not on its own network. Usually .1 on the VLAN.
- **Route:** An instruction telling a router where to send traffic for a destination network.
- **Static route:** A route you add by hand, such as "send 10.2.0.0/16 through the VPN tunnel to Ripon".
- **Dynamic routing (OSPF and BGP):** Routers sharing routes automatically. OSPF is common inside organisations; BGP connects networks across the Internet.
- **Layer 3 switch:** A switch that can also route between VLANs. Faster for heavy internal traffic, but it bypasses the firewall unless you add ACLs.
- **NAT (network address translation):** The firewall swaps your private 10.x addresses for its single public address on the way out, and swaps them back for the replies.
- **Double NAT:** Two routers in a row both translating addresses. Browsing works, but VPNs, phones and port forwards often break.

**Interview questions on this topic**

- [What is a default gateway, and what happens if it is wrong?](interview-questions.md#what-is-a-default-gateway-and-what-happens-if-it-is-wrong)
- [What is the difference between static and dynamic routing?](interview-questions.md#what-is-the-difference-between-static-and-dynamic-routing)
- [How does a router choose between routes?](interview-questions.md#how-does-a-router-choose-between-routes)
- [Compare OSPF and BGP.](interview-questions.md#compare-ospf-and-bgp)
- [What is NAT, and what is the difference between NAT and PAT?](interview-questions.md#what-is-nat-and-what-is-the-difference-between-nat-and-pat)
- [What is double NAT, and why is it a problem?](interview-questions.md#what-is-double-nat-and-why-is-it-a-problem)
- [How would you route between VLANs, and what are the trade-offs?](interview-questions.md#how-would-you-route-between-vlans-and-what-are-the-trade-offs)
- [How do you connect a new branch office to head office?](interview-questions.md#how-do-you-connect-a-new-branch-office-to-head-office)

## 8. TCP, UDP and everyday protocols

*About 8 minutes.*

The transport layer decides how data is delivered: reliably and in order with TCP, or quickly with no guarantees with UDP. Knowing which applications use which, and on which ports, is daily work for any engineer.

### TCP

TCP sets up a connection with a three-way handshake (SYN, SYN-ACK, ACK), numbers every byte, acknowledges what arrives and resends what is lost. It also slows down when the network is congested. Web browsing, email, file sharing and remote desktop use TCP because every byte matters.

### UDP

UDP just sends datagrams, with no handshake and no resending. That suits real-time traffic, where a late packet is useless anyway: voice and video calls, live streams and online games. DNS lookups and DHCP also use UDP because they are short. Newer protocols such as QUIC, used by HTTP/3, build reliability on top of UDP.

### Ports you should know

The table below lists the ports that come up most at work and in interviews. Telnet (23) sends everything, passwords included, without encryption, so use SSH (22) instead.

### HTTPS and TLS

HTTPS is HTTP inside TLS encryption. During the TLS handshake the server presents a certificate signed by a trusted authority, the client checks the name and the dates, and both sides agree on keys. Expired or mismatched certificates cause browser warnings and break apps, so they are a common support ticket.

### ICMP, ping and traceroute

ICMP carries network control messages. Ping sends echo requests and measures the round trip. Traceroute sends packets with a rising time-to-live (TTL): each router that drops one at zero sends back a message, revealing the path hop by hop. Some firewalls block ICMP, so a failed ping does not always mean a device is down.

**Common ports**

| Service | Port | Transport |
| --- | --- | --- |
| HTTP (web) | 80 | TCP |
| HTTPS (secure web) | 443 | TCP, and UDP for HTTP/3 |
| DNS | 53 | UDP, and TCP for large answers |
| DHCP | 67 and 68 | UDP |
| SSH | 22 | TCP |
| Telnet (avoid) | 23 | TCP |
| SMTP (email) | 25, and 587 for sending | TCP |
| IMAP (email) | 143, and 993 encrypted | TCP |
| SMB (file sharing) | 445 | TCP |
| RDP (remote desktop) | 3389 | TCP and UDP |
| SNMP (monitoring) | 161 | UDP |
| NTP (time) | 123 | UDP |
| SIP (VoIP signalling) | 5060, and 5061 with TLS | UDP or TCP |
| LDAP (directory) | 389, and 636 with TLS | TCP |

**Remember**

- TCP: connection, three-way handshake, reliable and ordered. UDP: no connection, fast, no resends.
- Voice, video, DNS and DHCP use UDP; web, email, SMB and RDP use TCP.
- Know 22, 25, 53, 67 and 68, 80, 123, 161, 443, 445 and 3389 by heart.
- Traceroute works by raising the TTL one hop at a time.

**Try it in the lab**

- Open Common ports on the Firewall tab and match each service to TCP or UDP.
- Change the service in the packet tracer on the Simulate tab and see which rule decides.

**Words to know**

- **TCP:** A transport protocol that sets up a connection and makes sure every byte arrives, in order. Used by the web, email and file sharing.
- **UDP:** A transport protocol that sends data without a connection or resends. Used for voice, video, DNS and DHCP.
- **Port (service):** A number that identifies a service: 443 for HTTPS, 445 for file sharing (SMB), 3389 for Remote Desktop.
- **TLS and certificates:** The encryption behind HTTPS. A certificate proves that a server is who it says it is.
- **Packet trace:** Following one connection hop by hop to see which device, VLAN and rule allowed or blocked it.

**Interview questions on this topic**

- [What is the difference between TCP and UDP? Give examples of each.](interview-questions.md#what-is-the-difference-between-tcp-and-udp-give-examples-of-each)
- [Describe the TCP three-way handshake.](interview-questions.md#describe-the-tcp-three-way-handshake)
- [What happens when you type a web address into a browser and press Enter?](interview-questions.md#what-happens-when-you-type-a-web-address-into-a-browser-and-press-enter)
- [What do ping and traceroute tell you, and how do they work?](interview-questions.md#what-do-ping-and-traceroute-tell-you-and-how-do-they-work)

## 9. Wi-Fi

*About 8 minutes.*

Wi-Fi is how most people connect, so it is where most complaints start. Good Wi-Fi is about capacity, placement and security as much as signal strength.

### Bands and channels

Wi-Fi uses three bands. 2.4 GHz travels furthest but has only three channels that do not overlap (1, 6 and 11) and plenty of interference. 5 GHz has many more channels and more speed but a shorter range. 6 GHz (Wi-Fi 6E and Wi-Fi 7) is the newest and cleanest but needs newer devices and shorter distances. Neighbouring access points should use different channels.

### Standards

Wi-Fi 5 is 802.11ac, Wi-Fi 6 and 6E are 802.11ax, and Wi-Fi 7 is 802.11be. Each generation mainly improves how many devices an access point can serve at once, which matters more than the headline speed in a busy office.

### Coverage versus capacity

One access point can cover a large area but can only serve a limited number of active devices well. Plan for the busiest moment: a full meeting room, a classroom or a theatre interval. A site survey measures real coverage, because walls, glass, metal and water all absorb signal.

### Security

WPA2-Personal and WPA3-Personal use one shared password, and WPA3 resists password guessing far better. WPA2/WPA3-Enterprise uses 802.1X: each person signs in with their own account through a RADIUS server, so a leaver loses access when their account is disabled. Open networks and WEP are not acceptable for business use.

### SSIDs, VLANs and guests

Each SSID maps to a VLAN: staff to the staff VLAN, guests to the guest VLAN. Keep to about four SSIDs, because every one adds overhead on the air. Guest networks need client isolation, so guests cannot reach each other, plus a speed limit and filtering. Hiding an SSID does not make it secure.

**Remember**

- 2.4 GHz gives range but only channels 1, 6 and 11; 5 and 6 GHz give speed and capacity.
- Plan for capacity at the busiest time, and survey the site.
- WPA3 for shared passwords; Enterprise (802.1X) for named sign-in.
- One SSID per purpose, mapped to a VLAN, and about four SSIDs at most.
- Guest Wi-Fi needs isolation, a speed limit and filtering.

**Try it in the lab**

- Check each SSID's VLAN, security and isolation on the VLANs & Wi-Fi tab.
- See how many access points the kit planner suggests for a floor area on the Kit tab.

**Words to know**

- **Access point (AP):** A device that provides Wi-Fi and connects wireless devices to the wired network.
- **SSID:** The Wi-Fi network name. Each SSID maps to one VLAN.
- **WPA2 and WPA3:** Wi-Fi security standards. WPA3 resists offline password guessing far better. Personal mode uses one shared password; Enterprise gives each person their own login.
- **Enterprise sign-in (802.1X, RADIUS):** Each person or device signs in with its own account, checked by a RADIUS server, instead of a shared password.
- **Client isolation:** Stops devices on the same Wi-Fi network from talking to each other. Essential on guest networks.
- **Evil twin:** A fake access point broadcasting a real network name to trick people into connecting.

**Interview questions on this topic**

- [What is the difference between 2.4 GHz and 5 GHz Wi-Fi?](interview-questions.md#what-is-the-difference-between-2-4-ghz-and-5-ghz-wi-fi)
- [What is the difference between WPA2-Personal, WPA3-Personal and WPA2/WPA3-Enterprise?](interview-questions.md#what-is-the-difference-between-wpa2-personal-wpa3-personal-and-wpa2-wpa3-enterprise)
- [A user says the Wi-Fi is slow in one meeting room. How would you approach it?](interview-questions.md#a-user-says-the-wi-fi-is-slow-in-one-meeting-room-how-would-you-approach-it)
- [What is client isolation, and when should you use it?](interview-questions.md#what-is-client-isolation-and-when-should-you-use-it)
- [How would you design Wi-Fi for a 300-seat auditorium?](interview-questions.md#how-would-you-design-wi-fi-for-a-300-seat-auditorium)

## 10. Network security basics

*About 10 minutes.*

Network security is about making the first compromised device the last one: limiting what can talk to what, watching the edge and making sign-in hard to abuse.

### Firewalls

A firewall decides which traffic may pass, reading rules from the top, and the first match wins. A stateful firewall remembers outgoing connections and lets the replies back in automatically. Next-generation firewalls add application awareness, intrusion prevention (IPS), web and DNS filtering and VPNs. The default between internal networks should be deny, with explicit allows for what the business needs.

### Segmentation and least privilege

Put each type of device on its own VLAN and allow only the flows it needs: tills to the payment provider, staff to the file server, cameras to nothing. This is least privilege applied to the network, and it stops attackers moving sideways (lateral movement) from a phished laptop to the servers.

### The DMZ

Anything the Internet must reach, such as a web server, goes in a DMZ: a separate network that the Internet can reach on specific ports, and that can reach only what it strictly needs inside. If it is compromised, the attacker is still outside your private networks.

### VPNs and zero trust

A site-to-site VPN joins two offices over the Internet with an encrypted tunnel, usually IPsec. A remote access VPN connects one person's laptop to the office. Zero trust goes further: no device or network is trusted by default, every request is checked against the user, the device's health and the app, and access is granted to apps rather than whole networks (ZTNA).

### Common attacks and defences

Phishing steals passwords, so use MFA everywhere. Exposed services such as Remote Desktop get brute-forced, so publish nothing you do not have to. Rogue DHCP servers and ARP spoofing redirect traffic on a LAN, which switch features such as DHCP snooping and dynamic ARP inspection prevent. 802.1X on switch ports stops unknown devices joining at all. And patch quickly: firewalls and VPNs at the edge are a favourite target.

**Remember**

- Rules are read from the top and the first match wins; default deny between VLANs.
- Segment by device type and allow only what each needs.
- Public-facing servers go in a DMZ.
- MFA, patching and publishing nothing risky stop most attacks.
- Zero trust: check every request and grant access to apps, not networks.

**Try it in the lab**

- Write rules on the Firewall tab and watch the policy matrix change.
- Use Blast radius on the Simulate tab to see what one compromised device could reach.

**Words to know**

- **Stateful firewall:** Remembers the connections it allowed out, so the replies come back in without an extra rule.
- **Default deny:** Anything not explicitly allowed is blocked. The safe starting point for traffic between VLANs.
- **Least privilege:** Give each person, device and network only the access it needs, and nothing more.
- **Lateral movement:** An attacker moving from the first device they compromise to others inside the network.
- **DMZ:** A separate network for servers the public can reach, such as a web portal, kept away from internal networks.
- **Site-to-site VPN:** A permanent encrypted tunnel between two offices' firewalls.
- **Zero trust access (ZTNA):** Remote access that checks the user and device for each application, instead of putting them on the whole network.
- **MFA (multi-factor authentication):** Signing in with a password plus something you have, such as an app or a security key. It stops most stolen-password attacks.

**Interview questions on this topic**

- [What does a firewall do?](interview-questions.md#what-does-a-firewall-do)
- [What is a DMZ?](interview-questions.md#what-is-a-dmz)
- [What is the difference between a site-to-site VPN and a remote access VPN?](interview-questions.md#what-is-the-difference-between-a-site-to-site-vpn-and-a-remote-access-vpn)
- [Why segment a network, and how would you segment a small office?](interview-questions.md#why-segment-a-network-and-how-would-you-segment-a-small-office)
- [What is 802.1X?](interview-questions.md#what-is-802-1x)
- [What does zero trust mean in networking terms?](interview-questions.md#what-does-zero-trust-mean-in-networking-terms)
- [Name some common network attacks and how you would defend against them.](interview-questions.md#name-some-common-network-attacks-and-how-you-would-defend-against-them)
- [Why should guest Wi-Fi and card payment devices be kept off the staff network?](interview-questions.md#why-should-guest-wi-fi-and-card-payment-devices-be-kept-off-the-staff-network)
- [How would you design the network for a new 20-person office?](interview-questions.md#how-would-you-design-the-network-for-a-new-20-person-office)

## 11. Keeping it running

*About 8 minutes.*

A secure network that keeps falling over is still a bad network. Reliability comes from removing single points of failure where they matter, prioritising the traffic that cannot wait, and watching everything.

### Single points of failure

List what would stop the business if it failed: the Internet line, the firewall, the core switch, the power. Then decide what is worth doubling: a 4G or second fibre line with automatic failover, a firewall pair, two core switches, a UPS. Small businesses rarely need everything doubled, but card payments and phones usually justify a backup line.

### Redundant gateways

When two routers or firewalls share a default gateway, a first hop redundancy protocol such as VRRP (or Cisco's HSRP) gives them one virtual IP address, so devices never notice which one is active. High-availability firewall pairs do the same and keep each other's connection tables in step.

### Quality of service

Voice and video suffer from delay and jitter long before they run short of bandwidth. QoS marks real-time traffic (DSCP EF for voice) and lets it jump the queue when links are busy, and a Voice VLAN makes those flows easy to identify. Bandwidth is how much you can send; latency is how long it takes; jitter is how much that delay varies.

### Monitoring

You cannot fix what you cannot see. SNMP and the vendor's cloud dashboard report device health and interface errors, syslog collects events, and flow data (NetFlow or IPFIX) shows who is talking to whom. An RMM platform alerts the MSP before users call. Back up every configuration automatically.

### Change control and documentation

Most outages are caused by changes. Plan them, test them, schedule them out of hours and know how to roll back. Keep an up-to-date diagram, IP plan, VLAN list and password vault: the next engineer, or you at 2am, will need them.

**Remember**

- Find the single points of failure and fix the ones that matter.
- VRRP and HSRP give two routers one virtual gateway.
- Voice needs low latency and jitter: QoS and a Voice VLAN.
- Monitor, alert and back up configurations automatically.
- Most outages come from changes: plan them and keep a rollback.

**Try it in the lab**

- Check Single points of failure on the Review tab.
- Run a failure drill on the Simulate tab: pull the plug on the Internet line and see what still works.

**Words to know**

- **Single point of failure:** One device or line that takes services down when it fails.
- **Failover:** Moving traffic to a backup path automatically when the main one fails.
- **Dual WAN:** Two Internet lines. If the main line fails, traffic moves to the backup automatically.
- **QoS (quality of service):** Marking and prioritising traffic such as voice so it goes first when links are busy.
- **Latency, jitter and bandwidth:** Latency is how long data takes to arrive, jitter is how much that varies, and bandwidth is how much can be sent each second.
- **Monitoring:** Watching devices and lines and raising an alert when something fails or looks wrong.
- **Change control:** A simple routine: every change has a reason, an approval, a rollback plan and updated documentation.

**Interview questions on this topic**

- [What is the difference between bandwidth, latency and jitter?](interview-questions.md#what-is-the-difference-between-bandwidth-latency-and-jitter)
- [What are VRRP and HSRP?](interview-questions.md#what-are-vrrp-and-hsrp)
- [What would you put in the network documentation for a client?](interview-questions.md#what-would-you-put-in-the-network-documentation-for-a-client)
- [How would you roll out a firmware update to a client's firewall safely?](interview-questions.md#how-would-you-roll-out-a-firmware-update-to-a-client-s-firewall-safely)

## 12. Troubleshooting step by step

*About 10 minutes.*

Interviewers care less about whether you know the answer than about how you would find it. A calm, structured method beats guessing, and it is exactly what the best engineers do on real tickets.

### Ask good questions first

Who is affected: one person, one room, one site or everyone? What changed recently? When did it start? Does it happen on cable and on Wi-Fi? Can they reach anything at all? The answers usually point at a layer and a place before you touch anything.

### Work up the layers

Physical: cable, link lights, power and Wi-Fi signal. Data link: the right VLAN and SSID, the switch port up and no errors. Network: a valid IP address, mask, gateway and DNS (ipconfig /all or ip addr), and can you ping the gateway? Transport and above: is the service listening, and is a firewall rule in the way (Test-NetConnection, or nc to the port)? Then the application.

### The everyday tools

ipconfig /all or ip addr shows the address details. ping tests reachability. tracert or traceroute shows the path. nslookup or dig tests DNS. arp -a shows the MAC addresses a device has learned. netstat or ss shows open connections and listening ports. On Windows, Test-NetConnection tests a specific TCP port, and a packet capture with Wireshark settles arguments.

### Classic symptoms

169.254.x.x: no DHCP answer, so check the VLAN, the SSID mapping and the scope. Can ping 8.8.8.8 but cannot open websites: DNS. Can reach local devices but not the Internet: the gateway, NAT or the Internet line. Works on a cable but not on Wi-Fi: the SSID, VLAN or sign-in. Slow and erratic: a duplex mismatch, CRC errors, interference or a saturated link. Everything stopped at once: power, a loop or the Internet line.

### Fix, verify, document

Make one change at a time, check the fix with the user, and write down the cause and the fix in the ticket. If the same problem keeps coming back, find the root cause rather than repeating the quick fix.

**Remember**

- Scope it first: who, what, when, and what changed.
- Work from the physical layer up.
- ipconfig, ping, tracert, nslookup, arp, netstat and Test-NetConnection cover most tickets.
- 169.254 means a DHCP problem; IP works but names do not means DNS.
- One change at a time, verify with the user, document the fix.

**Try it in the lab**

- Try a fault-finding ticket in the Academy: each one is a broken network to diagnose.
- Take on a repair mission from the Missions tab.

**Words to know**

- **Packet trace:** Following one connection hop by hop to see which device, VLAN and rule allowed or blocked it.
- **169.254 address (APIPA):** An address a device gives itself when no DHCP server answers. It usually points to a VLAN, cable or DHCP problem.
- **DHCP:** The service that gives each device an IP address automatically when it joins.
- **DNS:** The Domain Name System, which turns names such as www.example.com into IP addresses.

**Interview questions on this topic**

- [A user says "the Internet is down". What do you do?](interview-questions.md#a-user-says-the-internet-is-down-what-do-you-do)
- [A user can reach local file shares but not the Internet. Where would you look?](interview-questions.md#a-user-can-reach-local-file-shares-but-not-the-internet-where-would-you-look)
- [Users report that the network is slow and erratic across a whole floor. How would you investigate?](interview-questions.md#users-report-that-the-network-is-slow-and-erratic-across-a-whole-floor-how-would-you-investigate)
- [Which commands would you use to troubleshoot network connectivity on Windows?](interview-questions.md#which-commands-would-you-use-to-troubleshoot-network-connectivity-on-windows)
- [Tell me about a time you solved a difficult technical problem.](interview-questions.md#tell-me-about-a-time-you-solved-a-difficult-technical-problem)
- [What do you do when you do not know the answer?](interview-questions.md#what-do-you-do-when-you-do-not-know-the-answer)

## 13. Modern networks: cloud, SD-WAN, IPv6 and zero trust

*About 8 minutes.*

Networks are changing quickly: apps live in the cloud, staff work anywhere and IPv6 keeps growing. You do not need to be an expert in all of it for most roles, but you should be able to explain it.

### Cloud networking

Cloud platforms give each customer a virtual network (a VPC in AWS and Google Cloud, a VNet in Azure) with subnets, route tables and security groups that act like firewalls. Offices connect to them through site-to-site VPNs or private links. The same principles apply: segment, allow only what is needed and log everything.

### SD-WAN

SD-WAN connects many sites over ordinary Internet lines, choosing the best path for each application in real time, managed from one central console. It has largely replaced expensive private circuits for multi-site businesses.

### SASE and zero trust access

With people working everywhere, security is moving from the office firewall to the cloud. SASE (secure access service edge) combines SD-WAN with security delivered from the cloud, such as secure web gateways and zero trust network access, so a laptop gets the same protection at home, in a café or in the office.

### IPv6

IPv6 addresses are 128 bits, written as hexadecimal groups such as 2001:db8:10:20::25, with leading zeros and runs of zero groups shortened. There are enough addresses for every device to have a public one, so NAT is not needed, and a firewall still controls what is allowed in. Devices can configure themselves with SLAAC or use DHCPv6, and most networks run IPv4 and IPv6 side by side (dual stack).

### Automation

Engineers increasingly manage networks through code and APIs: templates in cloud dashboards, scripts in Python or PowerShell, and infrastructure as code. Even simple automation, such as backing up every configuration each night, saves hours and prevents mistakes.

**Remember**

- A VPC or VNet is a virtual network with subnets, routes and security groups.
- SD-WAN picks the best path across ordinary Internet lines.
- SASE and ZTNA move security to the cloud and grant access to apps, not networks.
- IPv6 is 128-bit, needs no NAT and usually runs alongside IPv4.
- Automate the boring, risky jobs first, such as configuration backups.

**Try it in the lab**

- Read the large case studies (the hospital, the council and the university) to see where SD-WAN and the cloud fit as they grow.
- Read "As you grow" for what changes at each size of business.

**Words to know**

- **SD-WAN:** Centrally managed site links that choose the best Internet line for each application and build VPN tunnels automatically.
- **SASE:** Secure access service edge: networking and security delivered from the cloud, so people are protected wherever they work.
- **Zero trust access (ZTNA):** Remote access that checks the user and device for each application, instead of putting them on the whole network.
- **IPv6:** The newer Internet addressing system, with 128-bit addresses such as 2001:db8::25. It usually runs alongside IPv4.
- **VPC or VNet:** A private virtual network in a cloud platform, with its own subnets, routes and security groups.

**Interview questions on this topic**

- [What are the main differences between IPv4 and IPv6?](interview-questions.md#what-are-the-main-differences-between-ipv4-and-ipv6)
- [How do you keep your networking skills up to date?](interview-questions.md#how-do-you-keep-your-networking-skills-up-to-date)
