// ================= SHARED ADD-ONS: TROUBLESHOOTING CASES =================
// Six faults on the Kestrel estate. A case has the ticket, the evidence, the cause and the fixes to choose from.
// Settings and table rows end with '!' when they explain the fault; in command output a line that starts with ! does.
// Fixes are [what, need | ok | no, what happens, where, the message when a needed fix is missing].
const NET_CASES = [
  { id: 'nt1', track: 'net', level: 'Starter', prov: 'addr', title: 'New starters get no network at all', codes: ['169.254'],
    who: 'Priya Shah', dept: 'Office manager', first: 'dhcp',
    ticket: '"Our five new starters plugged their laptops in this morning and get no network at all. Everyone else is fine. IT set the laptops up last week and they worked then."',
    brief: 'Kestrel has about 60 staff on VLAN 20 Corporate, 10.1.20.0/24. Last month the studio let staff join their personal phones and tablets to the staff Wi-Fi, so they could use the printer. DHCP leases last 8 days.',
    hint: 'What address did a new laptop get? Then look at the DHCP pool: how many addresses does it have, and who holds them?',
    logs: { dhcp: `08:41:12|e!|Corporate (VLAN 20): DHCPDISCOVER from KST-LT-0231: no free leases in pool 10.1.20.100 to 10.1.20.200.
08:41:15|e|Corporate (VLAN 20): DHCPDISCOVER from KST-LT-0232: no free leases in pool.
08:52:40||Corporate (VLAN 20): lease renewed for 10.1.20.143 (Sams-iPhone), 8 days.
09:03:02|w!|Corporate (VLAN 20): 101 of 101 addresses leased. 58 leases belong to phones and tablets.`,
      wifi: 'Mon 09:12:00|w|Kestrel-Staff (VLAN 20): 61 phones and tablets joined this week, up from 4 last month.' },
    res: { t: 'VLAN 20 Corporate', ty: 'Network and DHCP', path: 'Settings > Networks > Corporate', rows: [
      ['Network', 'Subnet', '10.1.20.0/24, gateway 10.1.20.1'],
      ['DHCP', 'Pool', '10.1.20.100 to 10.1.20.200: 101 addresses', '!'],
      ['DHCP', 'Lease time', '8 days'],
      ['DHCP', 'In use', '101 of 101: 43 laptops and PCs, 58 phones and tablets', '!'],
      ['Wi-Fi', 'SSIDs on this VLAN', 'Kestrel-Staff']] },
    shell: [{ cmd: 'ipconfig', out: `Ethernet adapter Ethernet:
!   Autoconfiguration IPv4 Address. . : 169.254.71.18
   Subnet Mask . . . . . . . . . . . : 255.255.0.0
   Default Gateway . . . . . . . . . :` }],
    q: 'Why do the new laptops get no network?',
    o: ['The DHCP pool is full: 101 addresses held for 8 days, and personal phones on the staff Wi-Fi have more than half of them', 'The new laptops\' network cards are faulty', 'The new desks\' switch ports are in the wrong VLAN', 'The firewall blocks new devices for a week'], a: 0,
    why: 'The laptops asked for an address and the DHCP server had none left, so Windows gave each one a 169.254 address, which reaches nothing. The pool has 101 addresses and leases last 8 days. Since phones were allowed on the staff Wi-Fi, 58 of them hold leases, and every visit renews them.',
    fix: [['Widen the pool to 10.1.20.20 to 10.1.20.250, and shorten the lease to 1 day', 'need', 'The new laptops get addresses at once, and old leases clear within a day.', 'DHCP', 'The pool is still full today: widen it.'],
      ['Move personal phones and tablets to the guest Wi-Fi, with a rule that lets them reach the printer only', 'need', 'The staff VLAN is for staff devices again, and the pool stops filling up.', 'Wi-Fi', 'Phones will fill the bigger pool too: move them to the guest Wi-Fi.'],
      ['Give the five laptops fixed addresses', 'no', 'It hides the problem, and fixed addresses inside the pool cause conflicts later.', 'Laptops'],
      ['Restart the firewall to clear the leases', 'no', 'The phones ask again within seconds and take the addresses back.', 'Firewall'],
      ['Plan a move to a bigger /23 subnet if the studio keeps growing', 'ok', 'Optional: every device needs the new mask, so plan it.', 'Network']],
    done: { logs: { dhcp: '10:15:02||Corporate (VLAN 20): DHCPACK 10.1.20.231 to KST-LT-0231, 1 day.' },
      res: { 1: '10.1.20.20 to 10.1.20.250: 231 addresses', 2: '1 day', 3: '48 of 231: laptops and PCs, once the phones\' leases end' },
      shell: { 0: `Ethernet adapter Ethernet:
   IPv4 Address. . . . . . . . . . . : 10.1.20.231
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 10.1.20.1` } },
    learn: 'A 169.254 address means DHCP did not answer. Size pools for every device that will join, phones included, keep personal devices on the guest network, and keep leases short where devices come and go.',
    sol: ['The new laptops have 169.254 addresses: DHCP did not answer.', 'The DHCP log says the Corporate pool is full: 101 of 101, 58 of them phones.', 'Widen the pool and shorten the lease.', 'Move personal devices to the guest Wi-Fi.'],
    cli: 'ipconfig /release\nipconfig /renew\nipconfig', mods: ['m2'] },

  { id: 'nt2', track: 'net', level: 'Intermediate', prov: 'switching', title: 'Everything stopped at five past two',
    who: 'Tom Reid', dept: 'Studio', first: 'sw',
    ticket: '"At about five past two everything went slow, then stopped: Wi-Fi, phones, the lot. The lights on the little switch in the meeting room are flashing like mad."',
    brief: 'The meeting room has a small desk switch under the table for the screen, with spare ports. Spanning tree is turned off on the core switch: someone turned it off last year to make ports come up faster.',
    hint: 'A sudden total slowdown with flashing lights points at a loop. Which ports does the switch log blame, and what was plugged in at 14:05?',
    logs: { sw: `14:05:12|!|Core switch: port 15 (meeting room socket B) link up, 1 Gbps.
14:05:13|e!|Core switch: MAC address 7c:2e:0d:11:92:aa moving between port 14 and port 15. Broadcast storm suspected.
14:05:20|e|Core switch: CPU 100%. Port 14: 410,000 broadcast packets per second.
14:06:02|e|Core switch: MAC address flapping on 62 addresses between ports 14 and 15.`,
      wifi: '14:05:40|e|AP-Floor1: 38 clients disconnected: no reply from the gateway.',
      fw: '14:05:30|w|VLAN 20: 52,000 ARP requests per second.' },
    res: { t: 'Core switch', ty: 'Switch', path: 'Devices > Core switch > Ports', rows: [
      ['Ports 14 and 15', 'Connected to', 'Both lead to the meeting room desk switch', '!'],
      ['Spanning tree', 'Status', 'Off, since last year', '!'],
      ['Port 14', 'Traffic', '410,000 broadcast packets per second'],
      ['Storm control', 'Status', 'Off'],
      ['Desk ports', 'BPDU guard or loop protection', 'Off']] },
    net: [{ t: 'Meeting room cabling', cols: ['From', 'To', 'Note'], rows: [
      ['Core switch port 14', 'Meeting room socket A', 'Desk switch port 1'],
      ['Core switch port 15', 'Meeting room socket B', 'Desk switch port 5: plugged in at 14:05 by a visitor looking for a free socket', '!']] }],
    shell: [{ cmd: 'ping 10.1.20.1 -n 4', out: `Request timed out.
!Request timed out.
Reply from 10.1.20.1: bytes=32 time=1890ms TTL=64
Request timed out.` }],
    q: 'Why did the whole network stop at 14:05?',
    o: ['A second cable from the meeting room desk switch made a loop, and with spanning tree off nothing stopped the broadcast storm', 'The Internet line went down', 'A virus on a laptop flooded the network', 'The access points crashed'], a: 0,
    why: 'At 14:05 a second cable joined the desk switch to the core switch again, so there were two paths between them. Broadcasts then went round the loop forever, multiplying until they used all the bandwidth and the switch\'s processor. Spanning tree exists to block the second path, but it was turned off.',
    fix: [['Unplug the second cable from the meeting room desk switch', 'need', 'The storm stops at once and the network comes back.', 'Meeting room', 'The loop is still there, so the storm carries on.'],
      ['Turn spanning tree (RSTP) back on, with BPDU guard or loop protection on desk ports', 'need', 'The next loop is blocked in a second instead of taking the office down.', 'Core switch', 'The network is back, but the next loop will take it down again.'],
      ['Reboot the core switch', 'no', 'The storm starts again as soon as the switch is up, while the loop is there.', 'Core switch'],
      ['Turn on storm control on the desk ports', 'ok', 'Optional, and a good second line of defence.', 'Core switch'],
      ['Block VLAN 20 on the firewall to stop the ARP flood', 'no', 'The firewall is a victim, not the cause.', 'Firewall']],
    done: { logs: { sw: `14:31:40||Core switch: port 15 link down. MAC addresses stable.
14:33:02||Core switch: spanning tree (RSTP) on. BPDU guard on desk ports.` },
      res: { 0: 'Port 14 only: port 15 unplugged and labelled', 1: 'On: RSTP, with BPDU guard on desk ports', 2: '120 broadcast packets per second: normal' },
      net: [{ t: 'Meeting room cabling', cols: ['From', 'To', 'Note'], rows: [['Core switch port 14', 'Meeting room socket A', 'Desk switch port 1'], ['Core switch port 15', 'Meeting room socket B', 'Unplugged and labelled: spare']] }],
      shell: { 0: `Reply from 10.1.20.1: bytes=32 time=1ms TTL=64
Reply from 10.1.20.1: bytes=32 time=1ms TTL=64
Reply from 10.1.20.1: bytes=32 time=1ms TTL=64
Reply from 10.1.20.1: bytes=32 time=1ms TTL=64` } },
    learn: 'A sudden total slowdown with flashing lights is usually a loop. Keep spanning tree on, with BPDU guard or loop protection on ports where people plug things in, and label spare sockets.',
    sol: ['The switch log shows MAC addresses flapping between ports 14 and 15 from 14:05.', 'Both ports lead to the same desk switch: a second cable made a loop.', 'Unplug it: the storm stops.', 'Turn spanning tree back on, with BPDU guard on desk ports.'],
    cli: '# Look for the loop: on the switch, the ports with the most broadcasts and flapping MAC addresses\nping 10.1.20.1 -n 4', mods: ['m3'] },

  { id: 'nt3', track: 'net', level: 'Intermediate', prov: 'addr', title: 'Websites will not open, but calls keep working', codes: ['DNS_PROBE_FINISHED_NXDOMAIN'],
    who: 'Ana Costa', dept: 'Finance', first: 'dhcp',
    ticket: '"Since this morning no websites open: Chrome says DNS_PROBE_FINISHED_NXDOMAIN. Oddly, a Teams call that was already running carried on."',
    brief: 'Last night IT replaced the old server DC01 (10.1.70.5) with a new one, DC02 (10.1.70.6), and switched DC01 off at 18:30. DC01 used to answer DNS for the office.',
    hint: 'Can the laptop reach the Internet by address? If it can and names fail, look at which DNS servers it was given.',
    logs: { dhcp: '08:31:10|!|Corporate (VLAN 20): DHCPACK 10.1.20.118 to KST-LT-0142. Options: gateway 10.1.20.1, DNS servers 10.1.70.5, lease 1 day.',
      fw: `08:31:40|w!|Allowed: 10.1.20.118 to 10.1.70.5 port 53 (DNS). No reply: host unreachable.
08:31:41||Allowed: 10.1.20.118 to the Teams media relays, UDP 3478, already established.` },
    res: { t: 'VLAN 20 Corporate', ty: 'Network and DHCP', path: 'Settings > Networks > Corporate > DHCP', rows: [
      ['DHCP', 'Gateway', '10.1.20.1'],
      ['DHCP', 'DNS servers', '10.1.70.5 only', '!'],
      ['DHCP', 'Lease time', '1 day'],
      ['Servers', 'DC01, 10.1.70.5', 'Switched off last night at 18:30'],
      ['Servers', 'DC02, 10.1.70.6', 'Running, DNS working']] },
    shell: [{ cmd: 'ping 1.1.1.1 -n 2', out: `Reply from 1.1.1.1: bytes=32 time=9ms TTL=57
Reply from 1.1.1.1: bytes=32 time=9ms TTL=57` },
    { cmd: 'nslookup www.example.com', out: `DNS request timed out.
    timeout was 2 seconds.
Server:  UnKnown
!Address:  10.1.70.5` },
    { cmd: 'nslookup www.example.com 10.1.70.6', out: `Server:  dc02.kestrel.local
Address:  10.1.70.6

Non-authoritative answer:
Name:    www.example.com` }],
    q: 'Why will no websites open?',
    o: ['DHCP still gives out DC01 as the only DNS server, and DC01 was switched off last night', 'The Internet line is down', 'The firewall has blocked web traffic since last night', 'Chrome needs an update'], a: 0,
    why: 'The laptop reaches the Internet by address, so the line, routing and NAT are fine. Names fail because the only DNS server DHCP hands out is 10.1.70.5, DC01, which was switched off last night. The call that was already running carried on because it needed no new lookups.',
    fix: [['Change the DHCP DNS servers to DC02, 10.1.70.6, with the firewall\'s DNS forwarder as a second server', 'need', 'New leases get DNS servers that answer.', 'DHCP', 'DHCP still hands out the switched-off server.'],
      ['Renew addresses now with ipconfig /renew, or a restart, rather than waiting for the leases', 'need', 'Laptops pick up the new DNS servers this morning, not tomorrow.', 'Laptops', 'DHCP is fixed, but laptops keep the old DNS server until their lease renews.'],
      ['Switch DC01 back on for good', 'no', 'It hides the fault: the server was retired for a reason.', 'Servers'],
      ['Type 1.1.1.1 as the DNS server by hand on every laptop', 'no', 'Internal names such as the file server would stop resolving, and hand settings are never cleaned up.', 'Laptops'],
      ['Add a step to the server checklist: find what points at a DNS server before retiring it', 'ok', 'Optional, and it stops this repeating.', 'Process']],
    done: { logs: { dhcp: '10:02:11||Corporate (VLAN 20): DHCPACK 10.1.20.118 to KST-LT-0142. Options: DNS servers 10.1.70.6, 10.1.20.1.' },
      res: { 1: '10.1.70.6, then 10.1.20.1, the firewall\'s DNS forwarder' },
      shell: { 1: `Server:  dc02.kestrel.local
Address:  10.1.70.6

Non-authoritative answer:
Name:    www.example.com` } },
    learn: 'If addresses work but names fail, it is DNS. Before you retire a server, find what points at it: DHCP options, fixed settings and forwarders.',
    sol: ['Ping by address works, so the line and NAT are fine.', 'nslookup times out against 10.1.70.5, the server switched off last night.', 'DHCP hands out only that server: change it to DC02 and a backup.', 'Renew the addresses: names work again.'],
    cli: 'ipconfig /all\nnslookup www.example.com\nipconfig /renew', mods: ['m2'] },

  { id: 'nt4', track: 'net', level: 'Intermediate', prov: 'wifi', title: 'Wi-Fi keeps dropping in the big meeting room',
    who: 'Helen Brooks', dept: 'Client services', first: 'wifi',
    ticket: '"In the big meeting room the Wi-Fi drops every few minutes, always in the middle of a client presentation. Everywhere else in the office it is fine."',
    brief: 'The meeting room has its own access point, AP-Meeting, added in the summer by a contractor who set it up by hand. The other access points use the controller\'s automatic settings.',
    hint: 'Compare AP-Meeting\'s radio settings with the other access points, and look at which band the laptops use in that room.',
    logs: { wifi: `10:02:11|w|AP-Meeting: 2.4 GHz channel 3, 40 MHz wide: channel busy 87%, retries 34%.
10:02:40|e!|AP-Meeting: KST-LT-0177 disconnected: too many retries. Signal -58 dBm, on 2.4 GHz.
10:03:05|w!|AP-Meeting: neighbouring networks on channels 1 and 6 overlap channel 3.
10:04:10||AP-Floor2: 5 GHz channel 44, channel busy 22%, 31 clients.` },
    res: { t: 'AP-Meeting', ty: 'Access point', path: 'Devices > AP-Meeting > Radios', rows: [
      ['2.4 GHz', 'Channel', '3, set by hand', '!'],
      ['2.4 GHz', 'Channel width', '40 MHz', '!'],
      ['5 GHz', 'Radio', 'Off', '!'],
      ['Band steering', 'Status', 'Off'],
      ['The other access points', 'Settings', 'Automatic channels, 2.4 GHz at 20 MHz, 5 GHz on, band steering on']] },
    shell: [{ cmd: 'netsh wlan show interfaces', out: `    SSID                   : Kestrel-Staff
!    Band                   : 2.4 GHz
!    Channel                : 3
    Receive rate (Mbps)    : 72
    Signal                 : 81%` }],
    q: 'Why does the Wi-Fi drop in the meeting room?',
    o: ['AP-Meeting runs only 2.4 GHz, on channel 3 at 40 MHz, so it overlaps the neighbours on 1 and 6 and drowns in retries', 'The room is too far from the other access points', 'The laptops need new Wi-Fi drivers', 'Too many visitors use the guest Wi-Fi'], a: 0,
    why: 'The contractor set AP-Meeting by hand: 2.4 GHz only, channel 3, 40 MHz wide. Channel 3 overlaps channels 1 and 6, which the neighbours use, and 40 MHz on 2.4 GHz makes it worse, so frames collide, retries pile up and laptops give up and reconnect. The signal is strong: airtime is the problem.',
    fix: [['Turn on AP-Meeting\'s 5 GHz radio and band steering', 'need', 'Laptops move to 5 GHz, where there is room.', 'Access point', 'Laptops are still squeezed onto 2.4 GHz.'],
      ['Set 2.4 GHz to 20 MHz on channel 1, 6 or 11, or back to automatic like the others', 'need', 'What stays on 2.4 GHz stops colliding with the neighbours.', 'Access point', '2.4 GHz still overlaps the neighbours on 1 and 6.'],
      ['Turn the 2.4 GHz power up to maximum', 'no', 'Louder makes the interference worse for everyone and adds no airtime.', 'Access point'],
      ['Add a second access point in the room on channel 3', 'no', 'Two access points on an overlapping channel fight each other.', 'Access point'],
      ['Put AP-Meeting back on the controller\'s standard profile', 'ok', 'Optional, and it stops one-off settings creeping back in.', 'Controller']],
    done: { logs: { wifi: '10:40:02||AP-Meeting: 5 GHz channel 36, 40 MHz: 24 clients, retries 3%. 2.4 GHz channel 11, 20 MHz: 4 clients.' },
      res: { 0: '11', 1: '20 MHz', 2: 'On: channel 36, 40 MHz', 3: 'On' },
      shell: { 0: `    SSID                   : Kestrel-Staff
    Band                   : 5 GHz
    Channel                : 36
    Receive rate (Mbps)    : 400
    Signal                 : 88%` } },
    learn: 'Wi-Fi problems are usually airtime, not signal. Put capable devices on 5 GHz, keep 2.4 GHz at 20 MHz on 1, 6 or 11, and avoid one-off settings on a single access point.',
    sol: ['Only AP-Meeting\'s clients drop, with heavy retries on 2.4 GHz.', 'It was set by hand: channel 3, 40 MHz, 5 GHz off.', 'Turn on 5 GHz and band steering.', 'Set 2.4 GHz to 20 MHz on 1, 6 or 11.'],
    cli: 'netsh wlan show interfaces', mods: ['m4'] },

  { id: 'nt5', track: 'net', level: 'Advanced', prov: 'routing', title: 'The branch VPN is up, but big copies hang', codes: ['fragmented'],
    who: 'Raj Patel', dept: 'Bristol branch', first: 'fw',
    ticket: '"From Bristol we can open folders on the head office file server, but copying any big file hangs at 0%, and some intranet pages never finish loading. Small things work."',
    brief: 'Bristol (10.2.0.0/16) connects to head office (10.1.0.0/16) over an IPsec VPN. Bristol\'s fibre line uses PPPoE, so its MTU is 1,492. On Friday the head office firewall got a hardening change.',
    hint: 'Small packets work and big ones vanish, so think about packet size. How does a sender learn that a packet is too big, and can that message get through?',
    logs: { fw: `Fri 17:20:11|!|Rule added at the top: Block all ICMP, VPN to LAN. User: it-admin.
09:14:02||Allowed: 10.2.20.31 to 10.1.70.10 port 445 (SMB). Session started.
09:14:05|e!|Blocked: ICMP type 3 code 4 (fragmentation needed) from 10.2.0.1 to 10.1.70.10. Rule: Block all ICMP, VPN to LAN.
09:14:35|w|Session 10.2.20.31 to 10.1.70.10 port 445: no data for 30 seconds.` },
    res: { t: 'Site-to-site VPN: Bristol', ty: 'IPsec VPN', path: 'Settings > VPN > Site-to-site > Bristol', rows: [
      ['Tunnel', 'Status', 'Up: IKEv2, AES-256-GCM'],
      ['Routes', 'Remote network', '10.2.0.0/16, through the tunnel'],
      ['Packet size', 'MSS clamping', 'Off', '!'],
      ['Bristol line', 'MTU', '1,492 (PPPoE)'],
      ['Firewall', 'Top rule for the VPN', 'Block all ICMP, VPN to LAN, added on Friday', '!']] },
    shell: [{ cmd: 'ping 10.1.70.10 -f -l 1472', out: `Pinging 10.1.70.10 with 1472 bytes of data:
!Packet needs to be fragmented but DF set.
Packet needs to be fragmented but DF set.` },
    { cmd: 'ping 10.1.70.10 -f -l 1372', out: `Reply from 10.1.70.10: bytes=1372 time=14ms TTL=126
Reply from 10.1.70.10: bytes=1372 time=14ms TTL=126` }],
    q: 'Why do big transfers hang while small ones work?',
    o: ['Full-size packets no longer fit the tunnel over PPPoE, and Friday\'s Block all ICMP rule stops the "fragmentation needed" messages that would tell the server to send smaller ones', 'The VPN tunnel keeps dropping', 'SMB is blocked between the offices', 'The file server is overloaded'], a: 0,
    why: 'IPsec adds headers, and Bristol\'s PPPoE line already takes 8 bytes, so a full 1,500-byte packet no longer fits. Normally the router that cannot forward it sends back an ICMP "fragmentation needed" message and the sender uses smaller packets. Friday\'s rule blocks all ICMP from the VPN, so the server never hears and keeps resending packets that vanish: a black hole. Small requests fit, so opening folders works.',
    fix: [['Allow ICMP "fragmentation needed" (type 3 code 4) from the VPN, above the block rule', 'need', 'Senders learn the real path size again.', 'Firewall', 'The fragmentation needed messages are still blocked.'],
      ['Clamp the TCP MSS on the tunnel, for example to 1,350', 'need', 'Connections agree a size that fits from the start.', 'VPN', 'Better, but connections still start with packets that are too big: clamp the MSS on the tunnel.'],
      ['Drop the VPN and copy files over the Internet', 'no', 'It removes the encryption, and the files are confidential.', 'VPN'],
      ['Raise the MTU on the Bristol line to 1,500', 'no', 'PPPoE takes 8 bytes of every frame, and even at 1,500 the tunnel overhead would still not fit.', 'Bristol router'],
      ['Test hardening changes with a trace before they go live', 'ok', 'Optional, and it would have caught this on Friday.', 'Process']],
    done: { logs: { fw: `10:12:40||Rule added above it: Allow ICMP fragmentation needed and echo, VPN to LAN. User: lab.
10:15:20||Session 10.2.20.31 to 10.1.70.10 port 445: 1.2 GB copied.` },
      res: { 2: 'On: 1,350 bytes', 4: 'Allow ICMP fragmentation needed and echo from the VPN, then the block' } },
    learn: 'When small things work and big ones hang, think packet size. Never block all ICMP: "fragmentation needed" must get through, and clamp the MSS on tunnels.',
    sol: ['Small requests work, big copies stall: a packet size problem.', 'ping with -f shows 1,472 bytes does not fit, 1,372 does.', 'Friday\'s rule blocks the ICMP "fragmentation needed" messages.', 'Allow them above the block, and clamp the MSS on the tunnel.'],
    cli: 'ping 10.1.70.10 -f -l 1472\nping 10.1.70.10 -f -l 1372', mods: ['m6'] },

  { id: 'nt6', track: 'net', level: 'Advanced', prov: 'fw', title: 'The Macs cannot find the printers any more',
    who: 'Lucy Ward', dept: 'Design team', first: 'fw',
    ticket: '"Since Monday none of the Macs can see the printers: the print dialog just says no printers found. The Windows PCs still print fine."',
    brief: 'On Monday the printers moved from VLAN 20 Corporate to VLAN 70 Servers, to tidy the network. The Windows PCs get the printers by address from a policy. The Macs use AirPrint, which finds printers with Bonjour (mDNS).',
    hint: 'Windows prints by address; the Macs look the printers up first. How does that lookup travel, and can it leave a VLAN? Then check what the firewall lets through to the printers.',
    logs: { fw: `Mon 16:05:20||Printers moved to VLAN 70 Servers: 10.1.70.30 and 10.1.70.31. User: it-admin.
09:22:10||Allowed: 10.1.20.55 (Windows PC) to 10.1.70.30 port 9100 (raw printing). Rule: Corporate to printers, 9100.
09:24:02|e!|Blocked: 10.1.20.81 (Mac) to 10.1.70.30 port 631 (IPP). Rule: Inter-VLAN default, block.`,
      wifi: '09:23:40|w!|mDNS gateway: off. Bonjour lookups from VLAN 20 are not passed to other VLANs.' },
    res: { t: 'Printers and discovery', ty: 'Network services', path: 'Settings > Services > mDNS', rows: [
      ['mDNS gateway (Bonjour across VLANs)', 'Status', 'Off', '!'],
      ['Printers', 'Where', 'VLAN 70 Servers since Monday'],
      ['Firewall', 'Corporate to the printers', 'Port 9100 only', '!'],
      ['Windows PCs', 'How they find printers', 'By address, from a policy'],
      ['Macs', 'How they find printers', 'AirPrint: a Bonjour lookup, then printing over IPP on port 631']] },
    shell: [{ cmd: '# On a Mac: look for AirPrint printers\ndns-sd -B _ipp._tcp local.', out: `Browsing for _ipp._tcp.local.
!Timestamp     A/R    Flags  if Domain   Service Type   Instance Name` },
    { cmd: 'nc -vz 10.1.70.30 631', out: '!nc: connectx to 10.1.70.30 port 631 (tcp) failed: Operation timed out' }],
    q: 'Why can the Macs no longer find the printers?',
    o: ['Bonjour lookups stay inside one VLAN, so with the mDNS gateway off the Macs cannot see printers on VLAN 70, and the firewall allows only port 9100, not IPP on 631', 'The printers need new drivers for macOS', 'The Macs are on the guest Wi-Fi', 'The printers are switched off'], a: 0,
    why: 'AirPrint finds printers with mDNS, which only travels inside one VLAN. While the printers sat in VLAN 20 with the Macs, that worked. In VLAN 70 the lookups need an mDNS gateway to pass them across, and printing needs a firewall rule for IPP on port 631. The Windows PCs carried on because they print by address on port 9100, which is allowed.',
    fix: [['Turn on the mDNS gateway between VLAN 20 Corporate and VLAN 70 Servers only', 'need', 'The Macs see the printers again.', 'Controller', 'The Macs still cannot see the printers.'],
      ['Allow Corporate to the printers on IPP, port 631', 'need', 'AirPrint jobs reach the printers.', 'Firewall', 'The Macs see the printers now, but jobs to port 631 are still blocked.'],
      ['Turn on the mDNS gateway for every VLAN, Guest included', 'no', 'Visitors would see, and could print to, the office printers.', 'Controller'],
      ['Set the inter-VLAN default to Allow', 'no', 'Every VLAN could then reach every other: far more than printing needs.', 'Firewall'],
      ['Move the printers back to VLAN 20', 'no', 'It undoes the tidy-up to avoid two settings you can simply fix.', 'Network']],
    done: { logs: { fw: '10:31:04||Allowed: 10.1.20.81 (Mac) to 10.1.70.30 port 631 (IPP). Rule: Corporate to printers, IPP.', wifi: '10:30:12||mDNS gateway: on, between VLAN 20 and VLAN 70 only.' },
      res: { 0: 'On: VLAN 20 and VLAN 70 only', 2: 'Ports 9100 and 631' },
      shell: { 0: `Browsing for _ipp._tcp.local.
Timestamp     A/R    Flags  if Domain   Service Type   Instance Name
10:31:20.115  Add        3  14 local.   _ipp._tcp.     Studio MFP
10:31:20.115  Add        2  14 local.   _ipp._tcp.     Plans plotter`, 1: 'Connection to 10.1.70.30 port 631 [tcp/ipp] succeeded!' } },
    learn: 'Discovery protocols such as Bonjour stay inside a VLAN. When you move devices between VLANs, check how people find them as well as how they reach them, and open only the services needed.',
    sol: ['Only the Macs fail: they find printers with Bonjour, Windows prints by address.', 'Bonjour stays in VLAN 20, and the mDNS gateway is off.', 'The firewall allows 9100 but blocks IPP on 631.', 'Turn on the mDNS gateway for VLANs 20 and 70, and allow 631.'],
    cli: 'dns-sd -B _ipp._tcp local.\nnc -vz 10.1.70.30 631', mods: ['m5'] }
];

// The eight fault-finding tickets, written up for their fix-it videos: the evidence, the cause and the fix.
const NET_TK = {
  'c-guest': { area: 'fw', evidence: 'Trace: Patient devices to the Practice server on SMB: allowed\nAllowed by: the inter-VLAN default, which is Allow\nGuest VLAN client isolation: off\nFirewall rules for Guest: none',
    q: 'Why can patients see the server?', opts: ['The inter-VLAN default is Allow and nothing blocks Guest, so the waiting room Wi-Fi can reach the practice network', 'The server is on the guest Wi-Fi', 'Patients guessed the staff Wi-Fi password', 'The shared folder has no password'], a: 0,
    why: 'With the inter-VLAN default set to Allow, any VLAN reaches any other unless a rule blocks it, and the Guest rules have gone. Isolation is off too, so guests can also see each other. A guest network should reach the Internet and nothing private.',
    portal: 'Firewall: set the inter-VLAN default to Block, and add a rule that blocks Guest to private networks. VLANs & Wi-Fi: turn Guest client isolation back on. Then trace a patient device to the server again: it should be blocked.' },
  'c-pci': { area: 'fw', evidence: 'Trace: Card terminals to the Practice server: allowed\nAllowed by: rule 1, "Temp: card terminal support", Payments to any internal network, any service\nThe block rules for Payments sit below rule 1',
    q: 'Why did the PCI scan fail?', opts: ['A temporary allow rule at the top matches Payments first, so the block rules below it never apply', 'The card terminals need new firmware', 'The scan was wrong', 'Payments has no VLAN'], a: 0,
    why: 'Firewall rules are read from the top and the first match wins. The "temporary" rule allows Payments to every internal network and sits above the blocks, so it matches first and the blocks never run.',
    portal: 'Firewall: delete or switch off the temporary rule, and set the inter-VLAN default to Block. Check Payments now reaches only the Internet. Trace Payments to the servers again: it should be blocked.' },
  'c-ap': { area: 'switching', evidence: 'Trace: Staff MacBooks to the Internet: stops at the new access point, no address\nSSID Northline: VLAN 20 Corporate\nNew AP uplink: trunk, Corporate is not tagged',
    q: 'Why do staff get "No Internet" upstairs?', opts: ['The staff SSID uses the Corporate VLAN, but the new access point\'s uplink does not carry it, so staff devices get no address', 'The access point is too far from the desks', 'The staff Wi-Fi password changed', 'The Internet line is full'], a: 0,
    why: 'An access point needs every VLAN its SSIDs use tagged on its uplink. The new access point\'s port carries Guest but not Corporate, so staff traffic never reaches DHCP or the gateway. Visitors are fine because the Guest VLAN is tagged.',
    portal: 'VLANs & Wi-Fi: open the switch, select the access point\'s uplink port and tag the Corporate VLAN, with every other VLAN an SSID uses. Then trace a staff laptop to the Internet.' },
  'c-poe': { area: 'switching', evidence: 'Access point: no power, no lights\nIts cable is now in a port above 16 on the switch\nPorts 1 to 16 give PoE; ports 17 to 24 do not',
    q: 'Why is the access point dead?', opts: ['The cable was moved to a port that gives no power over Ethernet', 'The access point has failed', 'The Wi-Fi password changed', 'The firewall blocks the access point'], a: 0,
    why: 'An access point takes its power from the switch port. On this switch only ports 1 to 16 give PoE, and the contractor moved the cable to a port without it, so the access point has no power at all.',
    portal: 'VLANs & Wi-Fi: open the switch faceplate and move the access point to a free PoE port between 1 and 16, with the same trunk settings. Label the PoE ports so it does not happen again.' },
  'c-nat': { area: 'routing', evidence: 'Every device: a valid address, gateway and DNS server\nTrace: Tills to the Internet: leaves the firewall with source address 10.x, no reply\nRouting: NAT (masquerade) is off',
    q: 'Why does nothing load?', opts: ['NAT is off, so packets leave with private 10.x addresses that the Internet cannot reply to', 'The ISP line is down', 'DHCP is broken', 'DNS is wrong on every device'], a: 0,
    why: 'Private addresses are not routed on the Internet. NAT swaps them for the line\'s public address on the way out and back again on the way in. With NAT off, every packet leaves with a 10.x source address, so no reply can ever come back, even though everything inside looks connected.',
    portal: 'Routing: turn NAT (masquerade) back on for the Internet line. Then trace the tills and the back office to the Internet.' },
  'c-branch': { area: 'routing', evidence: 'VPN tunnel to Harrogate: up\nTrace: Staff laptops to the branch, 10.2.0.0/16: follows the default route to the Internet, dropped\nStatic routes: none',
    q: 'Why is Harrogate unreachable when the tunnel is up?', opts: ['The static route for 10.2.0.0/16 was removed, so branch traffic follows the default route to the Internet', 'The tunnel\'s encryption does not match', 'The branch firewall is switched off', 'The branch uses the same addresses as head office'], a: 0,
    why: 'A tunnel that is up only carries the traffic that is routed into it. The tidy-up removed the static route for the branch\'s 10.2.0.0/16, so traffic for the branch follows the default route out to the Internet, where private addresses are dropped.',
    portal: 'Routing: add a static route for 10.2.0.0/16 through the VPN tunnel. Then trace a staff laptop to the branch.' },
  'c-dhcp': { area: 'addr', evidence: 'NAS: fixed address .120 on the Servers VLAN\nServers VLAN DHCP pool: includes .120\nA laptop: "IP address conflict" warning',
    q: 'Why does the NAS keep dropping off?', opts: ['Its fixed address sits inside the DHCP pool, so DHCP sometimes hands the same address to another device', 'The NAS disk is failing', 'The NAS cable is faulty', 'The NAS is on the guest network'], a: 0,
    why: 'DHCP does not know a device has taken an address by hand. When it gives .120 to a laptop, two devices answer for the same address and the NAS seems to vanish. Fixed addresses belong outside the pool, or as a DHCP reservation.',
    portal: 'Select the NAS and give it an address outside the pool, such as .10, or make its address a DHCP reservation. Check every other fixed device the same way.' },
  'c-voice': { area: 'switching', evidence: 'Desk phones: on VLAN 1 Default, no voice VLAN on their ports\nVoice VLAN 30: QoS priority for calls\nNightly backups run on the same links',
    q: 'Why are calls choppy during backups?', opts: ['The phones\' ports were reset to the default VLAN, so calls lose the voice VLAN\'s priority when the backup fills the links', 'The phone supplier\'s servers are slow', 'The backup is too big', 'The phones need new firmware'], a: 0,
    why: 'Phones belong on the Voice VLAN so the network can put their calls first. The ports were reset to VLAN 1, so calls compete equally with the backup traffic, and when the links fill up the audio breaks up.',
    portal: 'Select the desk phones\' switch ports and set the Voice VLAN, or make Voice the port\'s voice VLAN. Then check every phone is on Voice and online.' }
};
