// ================= SHARED ADD-ONS: THE TROUBLESHOOTING ESTATE =================
// Kestrel Design Studio: about 60 staff over two floors at head office (site 1, 10.1.0.0/16) and a branch in
// Bristol (site 2, 10.2.0.0/16). Log lines are "time|flags|text": e is an error, w a warning, ! marks a line that
// explains the fault.
const NET_TRB_ENV = {
  net: { res: 'Firewall and controller', host: '10.1.10.1', dot: 'brand', shell: 'Command prompt', prompt: 'C:\\>', net: 'Network', acc: 'Access', scope: 'Kestrel Design Studio, head office', who: 'Signed in as the network admin for this ticket.', icon: 'switch' }
};
const NET_TRB_LOGS = {
  net: [['fw', 'Firewall log', 'Traffic allowed and blocked, with the rule that decided'], ['dhcp', 'DHCP server log', 'Addresses offered, renewed and refused'], ['sw', 'Switch log', 'Ports up and down, PoE, spanning tree'], ['wifi', 'Controller log', 'Wi-Fi clients, radios and network services']]
};
const NET_TRB_FILL = {
  net: { fw: `08:59:12||Allowed: 10.1.20.37 to 10.1.70.10 port 445 (SMB). Rule: Corporate to Servers, files.
09:01:40||Blocked: 10.1.40.23 to 10.1.70.10 port 445. Rule: Block Guest to private networks.`,
    dhcp: `08:47:03||Corporate (VLAN 20): DHCPACK 10.1.20.37 to KST-LT-0118, 1 day.
08:52:11||Guest (VLAN 40): DHCPACK 10.1.40.23 to a visitor's phone, 2 hours.`,
    sw: `07:58:20||Core switch: port 9 (AP-Floor1) PoE on, 11.2 W.
08:02:41||Core switch: port 3 link up, 1 Gbps.`,
    wifi: `08:30:10||AP-Floor1: 5 GHz channel 36, 18 clients, retries 4%.
08:31:02||AP-Floor2: 5 GHz channel 44, 22 clients, retries 3%.` }
};
const NET_TRB_DEF = {
  net: { net: [{ t: 'VLANs and subnets, head office', cols: ['VLAN', 'Name', 'Subnet', 'DHCP pool'], rows: [['10', 'Management', '10.1.10.0/24', 'None: fixed addresses'], ['20', 'Corporate', '10.1.20.0/24', '.100 to .200'], ['30', 'Voice', '10.1.30.0/24', '.100 to .200'], ['40', 'Guest', '10.1.40.0/24', '.20 to .250'], ['70', 'Servers', '10.1.70.0/24', 'None: fixed addresses']] }],
    acc: [{ t: 'Who can change the network', cols: ['Who', 'Access', 'Where'], rows: [['it-admin (the IT manager)', 'Full admin', 'Firewall, controller and switches'], ['Network support partner', 'Full admin, with approval', 'Firewall and controller'], ['Office manager', 'Read only, guest Wi-Fi password', 'Controller']] }],
    shell: [{ cmd: 'ipconfig', out: `Ethernet adapter Ethernet:
   IPv4 Address. . . . . . . . . . . : 10.1.20.37
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 10.1.20.1` }] }
};
const NET_TRB_WHERE = {
  net: [['No address, or a 169.254 one?', 'DHCP server log, then the VLAN on the port or SSID'], ['Blocked, or allowed and no reply?', 'Firewall log: the rule that decided'], ['Ports dropping, lights flashing?', 'Switch log'], ['Wi-Fi drops or is slow?', 'Controller log: band, channel, retries'], ['Addresses work but names fail?', 'nslookup, then the DNS servers DHCP hands out'], ['Small things work, big ones hang?', 'Packet size: ping with -f -l, then MSS and ICMP rules']]
};
const NET_FIRST = ['Read the symptom closely: who, where, since when, and what still works.', 'Start at the bottom: power and link lights, then the VLAN, then the address and gateway, then DNS, then the firewall.', 'Find the log line that explains the failure, not only the one that says it failed.', 'Compare what is set with what should be set: the port, the VLAN, the pool, the rule or the route.', 'Change one thing, then prove it worked with the same test that showed the fault.'];
