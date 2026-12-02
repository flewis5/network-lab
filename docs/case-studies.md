# 50 case studies: the best network for each business

Each case study gives the brief, the recommended design (kit, VLANs, Wi-Fi, firewall rules, Internet and sites), why it is designed that way, and how it handles the security risks for that kind of business. Every design here is built and checked by the lab's own engine, so the tables match what you see when you open it.

Kit for the large case studies uses vendor-neutral reference classes. Swap each one for a real model, and check current datasheets and prices before you quote.

## Contents

- **Micro:** [The Corner Store](#the-corner-store), [The Home Office](#the-home-office), [Launchpad Labs](#launchpad-labs), [Bean & Gone Café](#bean-and-gone-caf), [Keepsafe Self Storage](#keepsafe-self-storage), [St Luke's Community Centre](#st-luke-s-community-centre), [FixIt Phone Repairs](#fixit-phone-repairs), [Glow Hair & Beauty](#glow-hair-and-beauty), [Petal & Stem](#petal-and-stem), [Bright Minds Tutoring](#bright-minds-tutoring), [Active Physio Clinic](#active-physio-clinic), [Northside Motors](#northside-motors), [Village Pharmacy](#village-pharmacy), [Wok This Way](#wok-this-way), [Spoke & Chain Cycles](#spoke-and-chain-cycles)
- **Small:** [Bright Smile Dental](#bright-smile-dental), [Northline Creative](#northline-creative), [Hartley & Co Accountants](#hartley-and-co-accountants), [Ashworth Legal LLP](#ashworth-legal-llp), [Kingsley Estates](#kingsley-estates), [Iron Works Gym](#iron-works-gym), [The Lantern Kitchen & Bar](#the-lantern-kitchen-and-bar), [Harbourside Boutique Hotel](#harbourside-boutique-hotel), [Riverside Veterinary Hospital](#riverside-veterinary-hospital), [Little Acorns Day Nursery](#little-acorns-day-nursery), [Castlegate Construction](#castlegate-construction), [Westmoor Golf Club](#westmoor-golf-club), [Moorside Service Station](#moorside-service-station), [Helix Biolabs](#helix-biolabs), [Frame & Grade Post](#frame-and-grade-post), [Wave 104 Community Radio](#wave-104-community-radio), [Hope Street Charity](#hope-street-charity), [Linea Architects](#linea-architects)
- **Medium:** [Skyline Software](#skyline-software), [Oakfield Primary School](#oakfield-primary-school), [Swift Logistics DC](#swift-logistics-dc), [Precision Parts Ltd](#precision-parts-ltd), [Willow Court Care Home](#willow-court-care-home), [Ashby Motor Company](#ashby-motor-company), [ClearLine Contact Centre](#clearline-contact-centre), [Riverbank Museum and Gallery](#riverbank-museum-and-gallery), [The Lyric Playhouse](#the-lyric-playhouse)
- **Large:** [Meridian Insurance head office](#meridian-insurance-head-office), [Harbour & Co store template](#harbour-and-co-store-template), [St Aldhelm's Private Hospital](#st-aldhelm-s-private-hospital), [Fairfield Academy](#fairfield-academy), [Harbourside Conference Centre](#harbourside-conference-centre), [Glenmore Hotel and Spa](#glenmore-hotel-and-spa)
- **Enterprise:** [Northgate University](#northgate-university), [Brackenford Borough Council](#brackenford-borough-council)

## The Corner Store

*Micro business: Retail. 6 staff, 120 m² over 1 floor. Internet: FTTP 150 Mbps. Kit: TP-Link Omada. Mission level: Starter.*

An independent convenience store with a stockroom office. Tills and card readers must pass the PCI DSS self-assessment, the CCTV must never be reachable from the Internet, and customers want free Wi-Fi.

### What the client needs

- Tills and card readers on their own Payments VLAN, Internet only
- CCTV cameras and the NVR on a CCTV VLAN with no Internet access
- Staff can view the NVR from the back office over HTTPS
- Customer Wi-Fi with client isolation
- The music system cannot reach staff devices
- All cameras powered by PoE

### Why this design

- Tills and card readers sit on their own Payments VLAN that only reaches the Internet, which keeps the rest of the shop out of PCI DSS scope.
- CCTV has no Internet access at all, so a camera with a weak password cannot be reached from outside or used to call home.
- Omada keeps the hardware cost low with no licences, which suits a small independent shop.
- One 24-port switch with 16 PoE ports powers every camera and the access point, with room to add more.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG2428P | SG2428P | 1 |  |
| Omada EAP650 | EAP650 | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 12 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Back office PC, Manager laptop |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customer devices (15) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Music system |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (6), NVR |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Tills (3), Card readers (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Corner-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Corner-Pay | 80 Payments | WPA3-Personal | Off | None |
| Corner-IoT | 50 IoT / AV | WPA2-Personal | Off | None |
| Corner-Free-WiFi | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 150 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Back office to NVR (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | Camera streams, RTSP (554) | Back office to NVR (RTSP) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Card data stolen by malware on a shared network | Payments VLAN blocked from every private network |
| Cameras recruited into a botnet through default passwords | CCTV VLAN blocked from the Internet, recorder reached only from the back office |
| Customers attacking each other on free Wi-Fi | Client isolation on the customer SSID |
| Music system used as a way in | IoT VLAN blocked from staff devices |

### As the business grows

A second shop would copy this design with a different site number, and a site-to-site VPN if the shops share a back office system.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## The Home Office

*Micro business: Freelance consultant working from home. 1 staff, 90 m² over 2 floors. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

Sam is a freelance finance consultant who works from a spare room. Client files live on two work laptops and a small backup NAS. The same broadband serves the family's phones and tablets and a dozen smart plugs, bulbs and speakers. Sam wants work kept completely separate, and video calls that never stutter.

### What the client needs

- Work devices on their own network that family and smart devices cannot reach
- The backup NAS reachable only from work devices
- Family devices on a separate network with Internet only
- Smart home gadgets on their own network with Internet only
- Work Wi-Fi uses WPA3
- The ISP router in modem mode, so there is only one firewall

### Why this design

- A small cloud gateway replaces the ISP router's firewall, and the ISP router goes into modem mode so there is one firewall and no double NAT.
- Three networks: Work, Family and Smart home. Work can reach the NAS; nothing else can reach work.
- Smart gadgets are the most likely thing to be hacked, so they get Internet only and no route to anything else.
- One Wi-Fi 7 access point covers a two-storey house; add a second if the signal upstairs is weak.
- The NAS is never opened to the Internet. Remote access, if needed, goes through the gateway's VPN.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch Lite 8 PoE | USW-Lite-8-PoE | 1 |  |
| UniFi U7 Lite | U7-Lite | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 3 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Work laptops (2), Printer |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Family phones and tablets (6) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Smart home gadgets (12) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Backup NAS |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Work | 20 Corporate | WPA3-Personal | Off | None |
| Family | 40 Guest | WPA2/WPA3-Personal | On | None |
| SmartHome | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Work devices to backup NAS (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Work devices to backup NAS (HTTPS) |
| 4 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block smart gadgets to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block family devices to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A smart plug with a default password is taken over, as the Mirai botnet did to cameras and recorders in 2016 | Smart home VLAN with Internet only, blocked from work and family networks |
| A family member installs malware that hunts for file shares | Family network blocked from Work and the NAS |
| NAS exposed to the Internet for remote access | No port forwards; remote access through the gateway VPN |
| ISP router left with remote management and UPnP on | ISP router in modem mode, gateway admin from the Management VLAN only |

### As the business grows

If Sam takes on staff, move to a small office design such as Launchpad Labs and add Enterprise Wi-Fi.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Launchpad Labs

*Micro business: Tech start-up, first office. 5 staff, 80 m² over 1 floor. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

Launchpad Labs has outgrown its co-working desk. Two founders and three new hires are moving into a small office of their own. Everything runs in the cloud: email, files and code. They need fast Wi-Fi, a meeting room screen, a printer, and somewhere for investors and visitors to get online. Their first enterprise customer has sent a security questionnaire that asks about Cyber Essentials.

### What the client needs

- Staff laptops on a WPA3 network
- Personal phones and visitors on an isolated guest network
- Staff can cast to the meeting room screen, but the screen cannot reach laptops
- Gateway admin only from the Management VLAN
- Room to grow to 15 staff without replacing kit

### Why this design

- Cloud-first means no server on site, so the network's job is fast, safe Internet and keeping devices apart.
- One cloud gateway does firewall, routing and Wi-Fi management with no licences, which suits a start-up budget.
- The real perimeter is identity: MFA on every account and managed laptops matter as much as the firewall.
- The 8-port switch and a single Wi-Fi 7 AP leave room for 15 staff before anything needs replacing.
- Cyber Essentials basics are built in: default passwords changed, admin page not on the Internet, unauthenticated inbound blocked.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch Lite 8 PoE | USW-Lite-8-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 2 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff laptops (5), Printer |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Staff phones (BYOD) (5), Visitors (8) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Meeting room screen |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Launchpad | 20 Corporate | WPA3-Personal | Off | None |
| Launchpad-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |
| Launchpad-Screens | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to the meeting room screen |
| 3 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block screens to private networks |
| 4 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Phishing steals a founder's cloud login | MFA on every account (a policy item, not a network setting); the network limits what a stolen laptop can reach |
| Investors and visitors on the staff network | Isolated guest SSID with a speed limit |
| Meeting room screen used to reach laptops | Screens blocked from private networks; staff allowed to them for casting only |
| Gateway left on the default password with remote admin | Admin from the Management VLAN only and MFA on the controller account |

### As the business grows

At 15 to 20 staff, add a second access point and move staff Wi-Fi to WPA3-Enterprise tied to the identity provider.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Bean & Gone Café

*Micro business: Independent café. 8 staff, 110 m² over 1 floor. Internet: FTTP 150 Mbps. Kit: TP-Link Omada. Mission level: Starter.*

Bean & Gone is a busy independent café. Two tills and two card readers take payments, a ticket printer sends orders to the kitchen, music plays all day and four cameras cover the counter and the door. Customers stay for hours on the free Wi-Fi. The owner wants card payments kept safe and the Wi-Fi to stop slowing the tills at lunchtime.

### What the client needs

- Tills, card readers and the kitchen printer on a Payments VLAN with Internet only
- Free Wi-Fi isolated, with a speed limit per customer
- CCTV has no Internet access and is viewed from the owner's laptop
- The music system cannot reach anything else
- No more than four SSIDs

### Why this design

- Tills, card readers and the kitchen printer share a Payments VLAN, so orders still print while the whole payments area stays out of reach.
- Customer Wi-Fi gets a 5 Mbps limit per device and client isolation, so one laptop downloading updates cannot slow the tills.
- CCTV has no Internet access; the owner views it from the back office laptop instead of through a cloud app.
- Omada keeps costs low, and the 24-port switch has 16 PoE ports for cameras and the access point.
- Four SSIDs is the sensible maximum: each extra network adds beacon traffic that slows everyone down.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG2428P | SG2428P | 1 |  |
| Omada EAP650 | EAP650 | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 9 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Owner laptop |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers (25) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Music system |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (4), NVR |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Tills (2), Card readers (2), Kitchen ticket printer |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| BeanStaff | 20 Corporate | WPA3-Personal | Off | None |
| BeanPay | 80 Payments | WPA3-Personal | Off | None |
| BeanMusic | 50 IoT / AV | WPA2-Personal | Off | None |
| Bean-Free-WiFi | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 150 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Owner to NVR (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Card data stolen by point-of-sale malware, as in the 2013 Target breach where attackers moved from a supplier login to the tills | Payments VLAN blocked from every private network |
| Customers attacking each other or the tills on free Wi-Fi | Client isolation and a separate guest VLAN |
| Cameras exposed through default passwords and cloud P2P features | CCTV VLAN blocked from the Internet |
| Card terminals or the alarm still on an analogue line when the UK PSTN closes on 31 January 2027 | Check every terminal and alarm uses IP or 4G before the switch-off |

### As the business grows

A second café copies the design with its own site number. If card payments must never stop, add a 4G backup line.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Keepsafe Self Storage

*Micro business: Self-storage site. 3 staff, 300 m² over 1 floor. Internet: FTTC 80 Mbps with 4G backup. Kit: TP-Link Omada. Mission level: Starter.*

Keepsafe runs a self-storage site on an industrial estate. Customers let themselves in with a keypad code at the gate and at each building door, and 16 cameras cover the yard and corridors. Two staff work in the reception office during the day, and a self-service kiosk rents units and takes card payments out of hours. The owner worries about two things: the gates failing when the broadband drops, and someone getting in through the camera system.

### What the client needs

- Gate and door controllers on their own network, managed only from the office
- Cameras with no Internet access, viewed from the office
- The rental kiosk on a Payments VLAN with Internet only
- A 4G backup line so the gates and the kiosk keep working when the broadband fails
- Customers in reception get isolated Wi-Fi

### Why this design

- The site runs itself most of the day and all night, so the design is about gates, cameras and payments working unattended.
- Gate and door controllers get their own Operations VLAN: the office manages them over HTTPS, and they cannot reach anything else.
- Sixteen cameras record to a local recorder with no Internet access, and the office views them on site.
- A 4G backup line takes over automatically, so customers are not locked out when the broadband fails.
- Cameras and door controllers draw power all day, so the switches are chosen for their PoE budget as much as their port count.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG3428MP | SG3428MP | 2 |  |
| Omada EAP650 | EAP650 | 3 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 29 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office PC, Staff laptops (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Office phone |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers in reception (5) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Alarm panel |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Yard and corridor cameras (16), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Rental kiosk |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Gate and door controllers (5) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Keepsafe-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Keepsafe-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTC 80 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Office to access control (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 110 Operations devices | Private networks | Any service | Block access control to private networks |
| 6 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block alarm panel to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Cameras or the recorder taken over from the Internet | CCTV blocked from the Internet, no port forwards, firmware kept current |
| A door controller used as a way into the office | Access control on its own VLAN, blocked from private networks |
| Customers locked out by a broadband fault | 4G backup with automatic failover, and controllers that keep working offline |
| Card data taken from the kiosk | Kiosk on a Payments VLAN with Internet-only access |

### As the business grows

A second site copies the same VLAN plan with its own gateway and a site-to-site VPN, so one office can watch both sites.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## St Luke's Community Centre

*Micro business: Church and community centre. 4 staff, 450 m² over 2 floors. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

St Luke's is a church and community centre with two paid staff, two part-time administrators and dozens of volunteers. The main hall hosts services, toddler groups, exercise classes and private hire, and Sunday services are livestreamed. A small café runs on weekdays. The office keeps member and donor records in the cloud. Hall hirers keep asking for the Wi-Fi password, and the volunteer who set up the livestream left last year.

### What the client needs

- Hall hirers and visitors on isolated, filtered Wi-Fi with a speed limit
- The livestream PC, cameras and hall screens on their own AV network
- Security cameras kept separate from the livestream cameras, with no Internet access
- The café card reader on a Payments VLAN
- Coverage on both floors and in the main hall for 60 people at once

### Why this design

- Hall hirers and visitors are the largest group of users, so their Wi-Fi is isolated, filtered and speed-limited, and never touches the office.
- The livestream PC, cameras and hall screens share an AV VLAN: they reach the Internet to stream services but cannot reach the office PCs.
- Security cameras are separate from the livestream cameras and have no Internet access at all.
- The café card reader gets its own Payments VLAN.
- A cloud gateway managed from one app suits a centre that relies on volunteers, and the design is simple enough to hand over.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch Pro Max 24 PoE | USW-Pro-Max-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 4 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 17 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office PCs (2), Staff laptops (3), Office printer |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Hall hirers and visitors (60) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Livestream and sound desk PC, Livestream cameras (2), Hall screens (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Security cameras (4), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Café card reader |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| StLukes-Staff | 20 Corporate | WPA3-Personal | Off | None |
| StLukes-Pay | 80 Payments | WPA3-Personal | Off | None |
| StLukes-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to hall screens |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 6 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block AV network to private networks |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Inappropriate content on the hall Wi-Fi during children's groups | DNS filtering on the guest network and a clear acceptable use notice |
| The office password shared with volunteers | Staff Wi-Fi uses WPA3; volunteers use the guest network |
| The livestream account hijacked | MFA on the streaming account; the AV network cannot reach the office |
| Member and donor records exposed | Office devices on their own VLAN and MFA on the cloud systems |

### As the business grows

Regular conferences or weddings in the hall justify a higher guest speed limit for each event and a faster line; the AV VLAN stays as it is.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## FixIt Phone Repairs

*Micro business: Phone and laptop repair shop. 3 staff, 50 m² over 1 floor. Internet: FTTC 80 Mbps. Kit: TP-Link Omada. Mission level: Starter.*

FixIt repairs phones, tablets and laptops on a busy high street. Customers hand over devices that may be full of malware, and the technicians need to connect them to the Internet to restore backups and download updates. The shop also has a till, a card reader, three cameras and customers waiting for quick repairs. The owner once found a customer's laptop on the same Wi-Fi as the shop PC and wants that never to happen again.

### What the client needs

- Customer devices on a quarantined repair bench network with Internet only
- Technicians reach the bench devices; bench devices reach nothing inside
- Till and card reader on a Payments VLAN
- Cameras with no Internet access
- Isolated Wi-Fi for customers who are waiting

### Why this design

- Customer devices are untrusted, so they join a repair bench VLAN that reaches the Internet for updates and backups, and nothing else.
- Technicians reach the bench devices over HTTPS from the staff network, but a bench device can never start a connection back.
- The bench SSID uses WPA2/WPA3 transition mode, because older customer devices cannot join a WPA3-only network. The review flags this as a warning, and that is the trade-off: the bench network is treated as untrusted anyway.
- Payments and CCTV each get their own VLAN.
- Four SSIDs is the sensible limit, and this design uses exactly four: staff, bench, payments and customers.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG2428P | SG2428P | 1 |  |
| Omada EAP650 | EAP650 | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 7 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Shop PC, Technician laptop |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers waiting (6) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Shop cameras (3), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Till, Card reader |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Customer devices on the repair bench (6) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| FixIt-Staff | 20 Corporate | WPA3-Personal | Off | None |
| FixIt-Bench | 110 Operations devices | WPA2/WPA3-Personal | Off | None |
| FixIt-Pay | 80 Payments | WPA3-Personal | Off | None |
| FixIt-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTC 80 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Technicians to the repair bench (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Shop PC to CCTV recorder (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 110 Operations devices | Private networks | Any service | Block repair bench to private networks |
| 6 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Malware on a customer device spreading to the shop | Repair bench VLAN blocked from private networks |
| Customer data exposed during a repair | A clear data handling policy, with the bench network keeping devices apart from the shop PC |
| Card terminals reached from an infected device | Payments VLAN blocked from private networks |
| Cameras exposed online | CCTV blocked from the Internet |

### As the business grows

A second shop copies the design; a busy workshop can add a wired bench switch on the same repair VLAN for laptops.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Glow Hair & Beauty

*Micro business: Hair and beauty salon. 7 staff, 95 m² over 1 floor. Internet: FTTP 300 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

A six-chair salon with a reception PC, two booking tablets, two card readers, smart speakers and three cameras. Clients want Wi-Fi during long appointments, and the owner runs everything from her phone.

### What the client needs

- Card readers on a Payments VLAN with Internet only
- Client Wi-Fi isolated
- Cameras with no Internet access
- Smart speakers kept away from the reception PC

### Why this design

- Staff devices, card readers, smart speakers and client Wi-Fi each get their own VLAN.
- Card readers sit on a Payments VLAN that reaches only the Internet, which helps keep the rest of the salon out of PCI DSS scope.
- Cameras record to a local recorder with no Internet access, instead of relying on the camera maker's cloud.
- A cloud gateway managed from an app suits an owner who runs the business from her phone and has no IT staff.
- One Wi-Fi 7 access point covers the 95 m² salon with room to spare on a busy Saturday.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 6 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Reception PC, Booking tablets (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Client devices (12) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Smart speakers (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (3), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Card readers (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Glow-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Glow-Pay | 80 Payments | WPA3-Personal | Off | None |
| Glow-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Glow-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Client devices snooping on the booking tablets | Isolated client Wi-Fi on its own VLAN |
| Camera app logins from abroad | Cameras blocked from the Internet, with remote viewing through a VPN rather than the camera cloud |
| Smart speakers used as a way in | Speakers on the IoT VLAN, blocked from private networks |
| The staff Wi-Fi password shared with clients | WPA3 staff network with a password that changes when staff leave; clients have their own network |

### As the business grows

A second salon gets its own gateway and a site-to-site VPN, with the same VLAN plan so the owner manages both from one app.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Petal & Stem

*Micro business: Florist with an online shop. 4 staff, 70 m² over 1 floor. Internet: FTTC 80 Mbps. Kit: TP-Link Omada. Mission level: Starter.*

A florist that takes most orders online. The shop PC runs the web shop and prints delivery notes, a till and a card reader take walk-in sales, and two cameras watch the shop. Customers waiting for bouquets ask for Wi-Fi.

### What the client needs

- Till and card reader on a Payments VLAN
- Customer Wi-Fi isolated
- Cameras with no Internet access
- The shop PC reaches the recorder

### Why this design

- The shop PC runs the web shop's back office, so it stays on the staff network, away from customer Wi-Fi.
- The till and card reader share a Payments VLAN that reaches only the Internet.
- Two cameras record locally, and only staff devices can open the recorder.
- Omada needs no licences, which keeps running costs low for a four-person business.
- One access point covers the 70 m² shop.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG2428P | SG2428P | 1 |  |
| Omada EAP650 | EAP650 | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 7 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Shop PC, Printer |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers (5) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (2), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Till, Card reader |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Petal-Pay | 80 Payments | WPA3-Personal | Off | None |
| Petal-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTC 80 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| The web shop admin login stolen by phishing | MFA on the shop platform, with the PC on a separate network from anything customers use |
| Card data exposed by a compromised PC | Payments VLAN with Internet-only access |
| Cameras exposed by a default port forward | No port forwards, and CCTV blocked from the Internet |

### As the business grows

Delivery drivers with tablets join the staff network with WPA3; a second shop gets the same plan and a site-to-site VPN.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Bright Minds Tutoring

*Micro business: Tutoring centre. 4 staff, 140 m² over 1 floor. Internet: FTTP 300 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

An after-school tutoring centre with three classrooms. Tutors use laptops and cast to classroom screens; students use 20 centre-owned tablets. Parents wait in reception and want Wi-Fi.

### What the client needs

- Student tablets on their own VLAN with Internet only
- Tutors cast to classroom screens
- Students cannot reach tutor laptops
- Parents on an isolated guest network
- Web filtering on

### Why this design

- Student tablets get their own VLAN with web filtering, so they reach the Internet but never the tutors' laptops.
- Tutors cast to classroom screens through one firewall rule, and the screens cannot start connections to anyone.
- Parents use an isolated guest network with a speed limit.
- Two Wi-Fi 7 access points cover three classrooms and reception, with room for 20 tablets in one room.
- Children's safety comes first: filtering and supervision follow the same principles as the schools' filtering and monitoring standards.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 3 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Tutor laptops (4), Printer |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Parents waiting (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Classroom screens (3) |
| 120 | Students / pupils | 10.1.120.0/24 | 10.1.120.1 | 10.1.120.100 to 10.1.120.250 | Student tablets (20) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Bright-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Bright-Students | 120 Students / pupils | WPA3-Personal | Off | None |
| Bright-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Bright-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to screens |
| 3 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 4 | Block | VLAN 120 Students / pupils | Private networks | Any service | Block students to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Students reaching harmful content | DNS filtering on the students VLAN, with the filter reports reviewed weekly |
| A student tablet attacking a tutor's laptop | Students blocked from private networks |
| Screens used to reach staff devices | Screens on the IoT VLAN: staff can cast to them, not the other way round |
| Tablets lost or taken home | Managed tablets that can be wiped, with the Wi-Fi password set by the management tool |

### As the business grows

With more rooms, add an access point for every two classrooms and consider per-student sign-in (WPA3-Enterprise) so activity is linked to a person.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Active Physio Clinic

*Micro business: Physiotherapy clinic. 6 staff, 150 m² over 1 floor. Internet: FTTP 300 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

A physiotherapy clinic with four treatment rooms. Clinicians write notes on treatment room PCs and laptops, patients pay by card, and a waiting room screen shows exercise videos.

### What the client needs

- Patient notes devices on a staff VLAN
- Card readers on a Payments VLAN
- Waiting room screen with Internet only
- Patient Wi-Fi isolated

### Why this design

- Patient notes are health data, so treatment room PCs and clinician laptops stay on the staff network, away from patients' devices.
- Card readers have their own Payments VLAN with Internet-only access.
- The waiting room screen is on the IoT VLAN: staff can cast to it, but it cannot reach any PC.
- Desk phones on a Voice VLAN keep booking calls clear.
- Two access points cover 150 m² of treatment rooms and gym space.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 9 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Treatment room PCs (3), Clinician laptops (2), Printer |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (3) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Patients (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Waiting room screen |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Card readers (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Active-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Active-Pay | 80 Payments | WPA3-Personal | Off | None |
| Active-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Active-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to screens |
| 3 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 4 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Patients' devices reaching clinical PCs | Isolated patient Wi-Fi |
| Health records exposed by a lost laptop | Managed, encrypted laptops and MFA on the clinic system |
| Card terminals compromised | Payments VLAN blocked from private networks |

### As the business grows

A second clinic gets its own gateway and a site-to-site VPN, or simply the same cloud-managed design if every system is in the cloud.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Northside Motors

*Micro business: Car repair garage. 6 staff, 300 m² over 1 floor. Internet: FTTP 150 Mbps. Kit: TP-Link Omada. Mission level: Starter.*

An independent garage with a workshop, two diagnostic laptops, a reception PC, a till and card reader, and six cameras covering the yard. Customers wait in a small waiting room.

### What the client needs

- Till and card reader on a Payments VLAN
- Yard cameras with no Internet access
- Waiting room Wi-Fi isolated
- Diagnostic laptops on the staff network

### Why this design

- Diagnostic laptops connect to manufacturers' portals, so they sit on the staff network with WPA3 Wi-Fi across the workshop.
- Six cameras watch the yard and record locally with no Internet access.
- The till and card reader are on a Payments VLAN that reaches only the Internet.
- Three access points cover the 300 m² workshop and yard, where metal and vehicles weaken Wi-Fi.
- Customers in the waiting room get isolated Wi-Fi.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG2428P | SG2428P | 1 |  |
| Omada EAP650 | EAP650 | 3 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 13 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Reception and workshop PCs (2), Diagnostic laptops (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Waiting room (10) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Yard cameras (6), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Till, Card reader |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Northside-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Northside-Pay | 80 Payments | WPA3-Personal | Off | None |
| Northside-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 150 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Diagnostic software from unofficial sources carrying malware | Managed, patched laptops, with the staff network separate from payments and CCTV |
| Yard cameras viewed by someone else | Cameras blocked from the Internet, viewed on site or over a VPN |
| Customers' devices reaching the workshop PCs | Isolated guest Wi-Fi |

### As the business grows

An MOT bay adds a testing PC on the staff network; a second site joins over a site-to-site VPN.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Village Pharmacy

*Micro business: Community pharmacy. 8 staff, 120 m² over 1 floor. Internet: FTTP 150 Mbps. Kit: SonicWall + UniFi. Mission level: Starter.*

A community pharmacy with dispensary PCs, label printers, two tills, a card reader and six cameras. Patients waiting for prescriptions use the free Wi-Fi.

### What the client needs

- Dispensary PCs and label printers on the staff network
- Tills and card reader on a Payments VLAN
- Cameras with no Internet access
- Patient Wi-Fi isolated

### Why this design

- Dispensary PCs run the patient medication record system and use NHS smartcards, so they stay wired on the staff network.
- Tills and the card reader have their own Payments VLAN with Internet-only access.
- Six cameras record locally with no Internet access, and the dispensary PCs can open the recorder.
- The SonicWall firewall's threat prevention adds protection for a business that handles health data.
- Patients waiting for prescriptions get isolated guest Wi-Fi.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ280 (Gen 8) | TZ280 | 1 | Security services suite (annual) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 1 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 17 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Dispensary PCs (3), Label printers (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Patients (6) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (6), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Tills (2), Card reader |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Village-Pay | 80 Payments | WPA3-Personal | Off | None |
| Village-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 150 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Patient records exposed through a shared login | Personal logins with smartcards, and screens that lock when unattended |
| Card payments compromised by malware on a dispensary PC | Payments VLAN blocked from private networks |
| Cameras streamed to the Internet | CCTV blocked from the Internet |
| One broadband line stopping prescriptions | Add a 4G backup line if the pharmacy cannot work offline |

### As the business grows

Add a 4G backup line so prescriptions keep flowing during a broadband fault, and a second access point if a consultation room is added.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Wok This Way

*Micro business: Takeaway. 5 staff, 60 m² over 1 floor. Internet: FTTC 80 Mbps. Kit: TP-Link Omada. Mission level: Starter.*

A busy takeaway with a till, a card reader, a kitchen printer and two delivery platform tablets. Three cameras cover the counter and the back door, and customers waiting for orders want Wi-Fi.

### What the client needs

- Till, card reader and kitchen printer on a Payments VLAN
- Delivery tablets with Internet only
- Cameras with no Internet access
- Customer Wi-Fi isolated

### Why this design

- The till, card reader and kitchen ticket printer share a Payments VLAN that reaches only the Internet.
- Delivery platform tablets sit on the IoT VLAN: they reach their apps on the Internet but nothing inside.
- Three cameras record locally with no Internet access.
- Customers waiting for collection use isolated guest Wi-Fi with a speed limit, so orders are never slowed.
- One Omada access point covers the 60 m² shop and kitchen.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Omada ER707-M2 | ER707-M2 | 1 | None (controller needed) |
| Omada SG2428P | SG2428P | 1 |  |
| Omada EAP650 | EAP650 | 1 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 7 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Owner laptop |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers (8) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Delivery platform tablets (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (3), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Till, Card reader, Kitchen printer |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Wok-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Wok-Pay | 80 Payments | WPA3-Personal | Off | None |
| Wok-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Wok-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTC 80 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A delivery tablet used to browse and download malware | Tablets locked to the delivery apps and blocked from private networks |
| Customer Wi-Fi slowing orders at peak time | A per-device speed limit on the guest network |
| Card data stolen through the owner's laptop | Owner laptop on the staff network, separate from payments |

### As the business grows

Add a 4G backup line: when the broadband fails on a Friday night, delivery orders keep arriving.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Spoke & Chain Cycles

*Micro business: Bike shop and workshop. 5 staff, 200 m² over 1 floor. Internet: FTTP 150 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

A bike shop with a workshop at the back. A till and card reader take payments, the workshop laptop books repairs, four cameras cover the stock, and a demo smart trainer needs Internet. Customers browse on the free Wi-Fi.

### What the client needs

- Till and card reader on a Payments VLAN
- Smart trainer on an IoT VLAN with Internet only
- Cameras with no Internet access
- Customer Wi-Fi isolated

### Why this design

- Payments get their own VLAN with Internet-only access.
- The demo smart trainer is on the IoT VLAN, away from the shop laptops.
- Four cameras cover the shop floor and workshop and record locally with no Internet access.
- Two access points cover 200 m² of shop and workshop.
- Customers get isolated Wi-Fi while they wait for repairs.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 8 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Shop and workshop laptops (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers (8) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Demo smart trainer |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (4), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Till, Card reader |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Spoke-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Spoke-Pay | 80 Payments | WPA3-Personal | Off | None |
| Spoke-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Spoke-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 150 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A smart device with weak security used as a stepping stone | IoT VLAN blocked from private networks |
| Cameras hijacked to watch the shop | No Internet access for CCTV, strong passwords and updated firmware |
| Stock and customer data lost with a stolen laptop | Managed laptops with MFA on the shop system |

### As the business grows

A bike-fit studio or a café corner adds devices on the IoT and Payments VLANs without changing the design.

The usual next steps for a business of this size (1 to 9 people):

- **Internet:** Put the ISP router in bridge or modem mode behind a business-grade firewall, or use a business router that supports VLANs.
- **Segmentation:** Give staff, guests and any payments or cameras their own VLANs and SSIDs.
- **Wi-Fi:** Replace the ISP Wi-Fi with managed access points: WPA3 for staff and an isolated guest network.

More in [As you grow](growing-your-network.md#micro-business).

## Bright Smile Dental

*Small business: Dental practice. 12 staff, 180 m² over 1 floor. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

A two-surgery dental practice is moving into a refurbished unit. They want dependable desk phones, a separate patient Wi-Fi, and their card terminals kept well away from patient records.

### What the client needs

- Separate VLANs for staff, phones, patient Wi-Fi, the practice server and the card terminals
- Patient Wi-Fi gets the Internet only, with client isolation
- Card terminals reach the Internet only (PCI DSS segmentation)
- Staff PCs reach the practice server over SMB and HTTPS
- Desk phones are powered by PoE
- Gateway admin only from the Management VLAN

### Why this design

- Separate VLANs for staff, phones, patients, the server and card terminals, so each group only reaches what it needs.
- Patient Wi-Fi is Internet-only with client isolation, so patients never see practice systems or each other.
- Card terminals reach the payment provider and nothing else, which keeps PCI DSS scope small.
- A Layer 3 capable 24-port PoE switch powers the phones and access points with plenty of headroom.
- Staff Wi-Fi uses WPA3-Enterprise, so access is tied to each person and can be revoked when they leave.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Max | UCG-Max | 1 | None (optional CyberSecure) |
| UniFi Switch Pro Max 24 PoE | USW-Pro-Max-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 21 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Reception PCs (2), Surgery PCs (4), Staff laptops (4), Printers (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (8) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Patient devices (20) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Practice server |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Card terminals (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| BrightSmile-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| BrightSmile-Patients | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to practice server (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to practice server (HTTPS) |
| 4 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |
| 5 | Block | VLAN 80 Payments | Private networks | Any service | Block card terminals to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Patients reaching patient records | Guest VLAN blocked from every private network, plus client isolation |
| Ransomware spreading from a reception PC to the server | Only SMB and HTTPS from staff to the server, everything else blocked by default |
| Firewall admin page reachable from any PC | Gateway admin limited to the Management VLAN |
| Shared Wi-Fi password never changed after staff leave | Enterprise Wi-Fi with individual sign-in |

### As the business grows

A third surgery adds a PC and a phone per room: the 24-port switch still has room, and a second access point covers a bigger floor plan.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Northline Creative

*Small business: Creative agency. 35 staff, 460 m² over 2 floors. Internet: FTTP 1 Gbps + 5G backup. Kit: Cisco Meraki. Mission level: Intermediate.*

A 35-person design agency over two floors. Big files move to the NAS all day, the meeting rooms use screen casting, and a half-day outage last year cost them a pitch. They want resilience and fast Wi-Fi.

### What the client needs

- At least four Wi-Fi 6E or Wi-Fi 7 APs across two floors
- Dual WAN: fibre primary with 5G failover
- Staff reach the NAS over SMB
- Staff can cast to meeting room displays, but displays cannot reach staff devices
- Staff phones and visitors on Guest Wi-Fi with isolation
- CCTV has no Internet access
- Corporate Wi-Fi uses WPA3 or Enterprise authentication, no more than four SSIDs
- Default deny between VLANs and IPS in prevent mode

### Why this design

- Dual WAN with a 5G backup keeps the agency online when the fibre fails, which is what cost them a pitch last year.
- Four Wi-Fi 7 access points across two floors keep about 20 to 30 clients per AP for heavy video and file work.
- Meeting room displays sit on their own VLAN: staff can cast to them, but a display can never start a connection to a laptop.
- Personal phones go on the guest network, so unmanaged devices never touch the NAS.
- Meraki gives zero-touch replacement and one dashboard, which suits a client without in-house IT.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX75 | MX75 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-24P | MS130-24P | 2 | Meraki licence required |
| Meraki CW9172I | CW9172I | 4 | Meraki licence required |
| Meraki licence (per device) | LIC | 7 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 17 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff MacBooks (30), Edit workstations (5), MFPs (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Staff phones (BYOD) (35), Visitors (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Meeting room displays (4) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (4), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | NAS |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Northline | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Northline-Displays | 50 IoT / AV | WPA2-Personal | Off | None |
| Northline-Guest | 40 Guest | WPA2/WPA3-Personal | On | 25 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Backup: 5G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to NAS (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to NAS (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to displays |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to NVR (HTTPS) |
| 6 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A single fibre line taking the business offline | Automatic failover to a 5G line |
| Screen-casting devices used as a stepping stone | Displays blocked from staff networks, staff allowed to them for casting only |
| Unmanaged personal phones on the business network | Personal phones on the isolated guest SSID |
| Meraki licence lapsing | Licence renewal date tracked as part of the support contract |

### As the business grows

At 60 or more staff, add a third switch, move to a larger MX and consider routing on a Layer 3 core switch for heavy file traffic.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Hartley & Co Accountants

*Small business: Accountancy (Cyber Essentials Plus). 25 staff, 300 m² over 1 floor. Internet: Leased line 500 Mbps. Kit: SonicWall + UniFi. Mission level: Advanced.*

A 25-person accountancy firm with a small branch office in Harrogate on 10.2.0.0/16, linked by site-to-site VPN. They are going for Cyber Essentials Plus, the file and practice servers stay on site, and RDP has been exposed to the Internet in the past.

### What the client needs

- Management, Corporate, Voice, Guest and Servers VLANs
- Staff reach the Harrogate branch over the VPN
- Guest Wi-Fi cannot reach anything internal, including the branch
- Nothing inbound from the Internet, especially RDP
- Only Corporate reaches the servers; phones cannot
- Corporate Wi-Fi uses WPA2/WPA3-Enterprise (RADIUS)
- Default deny between VLANs, IPS in prevent mode, admin from Management only
- Servers on fixed addresses

### Why this design

- A dedicated SonicWall NGFW with intrusion prevention, plus UniFi switching and Wi-Fi to keep costs sensible.
- Nothing is published to the Internet: the old exposed Remote Desktop is gone, and remote staff use a VPN with MFA instead.
- A site-to-site VPN and a static route reach the Harrogate branch, whose subnet does not overlap head office.
- Servers have fixed addresses outside the DHCP pool, so they never clash with laptops.
- Phones cannot reach the servers, which limits the damage if a phone is ever compromised.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ380 (Gen 8) | TZ380 | 1 | Security services suite (annual) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 3 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 37 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff laptops (25), Partner desktops (4), MFPs (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (25) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Client visitors (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Door access controller |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | File and practice servers (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Hartley | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Hartley-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.
- Harrogate branch (10.2.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to servers (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to servers (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 70 Servers | SQL Server (1433) | Staff to practice database |
| 5 | Allow | VLAN 20 Corporate | VPN sites | Any service | Staff to Harrogate branch |
| 6 | Allow | VPN sites | VLAN 70 Servers | File sharing, SMB (445) | Harrogate to servers (SMB) |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Remote Desktop exposed to the Internet, a common ransomware entry point | No inbound allow rules at all, remote access through VPN with MFA |
| Flat network letting an infected laptop reach the servers | Default deny between VLANs, only SMB, HTTPS and SQL from staff to servers |
| Unpatched VPN or firewall firmware | Firmware checklist item and a 14-day patch target, as Cyber Essentials requires |
| Guests reaching the branch over the VPN | Guest VLAN blocked from every private network, including VPN sites |

### As the business grows

More branches each get their own /16 and a route over their tunnel. At five or more sites, consider an SD-WAN platform for central management.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Ashworth Legal LLP

*Small business: Law firm. 20 staff, 300 m² over 1 floor. Internet: FTTP 500 Mbps. Kit: SonicWall + UniFi. Mission level: Intermediate.*

Ashworth Legal is a 20-person firm. Fee earners work on laptops, secretaries on desktops, and everyone has a desk phone. Client documents sit on an on-site document server that is also backed up to the cloud. Clients visit for meetings and expect Wi-Fi. The partners want Cyber Essentials Plus, and their insurer has asked whether anything is exposed to the Internet.

### What the client needs

- Staff Wi-Fi uses WPA2/WPA3-Enterprise (RADIUS)
- Only staff reach the document server, over SMB and HTTPS
- Nothing is published to the Internet
- Desk phones on a Voice VLAN with PoE
- Clients and personal phones on an isolated guest network
- Default deny between VLANs, IPS in prevent mode

### Why this design

- A dedicated NGFW gives intrusion prevention and content filtering that a basic router cannot.
- Enterprise Wi-Fi ties access to each person's account, so a leaver's access ends when their account is disabled.
- Only staff reach the document server, and only over the two services they need.
- Nothing is published inbound; remote working uses the firewall VPN with MFA, which is what Cyber Essentials expects.
- A 48-port PoE switch takes all 20 phones, the PCs and both access points with spare ports.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ280 (Gen 8) | TZ280 | 1 | Security services suite (annual) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 29 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Fee earner laptops (20), Secretarial PCs (4), MFPs (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (20) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Staff phones (BYOD) (20), Clients and visitors (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Meeting room screens (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Document server |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Ashworth | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Ashworth-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |
| Ashworth-Screens | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to document server (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to document server (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to meeting room screens |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block screens to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Ransomware through an exposed remote access service: the 2026 Verizon DBIR found exploited vulnerabilities were the top way into breached networks | No inbound rules; VPN with MFA, patched within 14 days |
| A leaver still knows the Wi-Fi password | WPA3-Enterprise with individual sign-in |
| An infected laptop spreads to the document server | Default deny between VLANs; only SMB and HTTPS allowed |
| Firewall admin interface on the Internet | Admin from the Management VLAN only, as the Cyber Essentials firewall requirements set out |

### As the business grows

A second office joins over a site-to-site VPN; at that point move file storage to the cloud or a replicated pair of servers.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Kingsley Estates

*Small business: Estate agents with two branches. 12 staff, 160 m² over 1 floor. Internet: FTTP 300 Mbps. Kit: Cisco Meraki. Mission level: Intermediate.*

Kingsley Estates runs its head office in Northallerton with branches in Ripon and Thirsk. Negotiators use desktops, valuers carry laptops, and window display screens show listings 24 hours a day. The file server at head office holds every contract and ID document, and both branches need it. Buyers and sellers wait in reception and ask for Wi-Fi.

### What the client needs

- Site-to-site VPNs to Ripon (10.2.0.0/16) and Thirsk (10.3.0.0/16)
- Head office staff reach both branches
- Branches reach the file server over SMB and HTTPS
- Window displays on their own VLAN with Internet only
- Guest Wi-Fi isolated from everything, including the branches

### Why this design

- Each branch has its own /16, so the subnets never overlap and the routes stay simple.
- Meraki Auto VPN builds the tunnels from the dashboard, which suits sites with no IT staff.
- Branches reach only the file server, not every device at head office.
- Window screens run all night facing the street, so they are treated as untrusted and get Internet only.
- Guest Wi-Fi is blocked from private networks, which includes the VPN sites.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX67 | MX67 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-24P | MS130-24P | 1 | Meraki licence required |
| Meraki CW9172I | CW9172I | 1 | Meraki licence required |
| Meraki licence (per device) | LIC | 3 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 20 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Negotiator PCs (6), Valuer laptops (8), MFPs (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (6) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Buyers and sellers (8) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Window display screens (4) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | File server |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Kingsley | 20 Corporate | WPA3-Personal | Off | None |
| Kingsley-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.
- Ripon branch (10.2.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Thirsk branch (10.3.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to file server (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to file server (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VPN sites | Any service | Staff to branches |
| 5 | Allow | VPN sites | VLAN 70 Servers | File sharing, SMB (445) | Branches to file server (SMB) |
| 6 | Allow | VPN sites | VLAN 70 Servers | HTTPS (443) | Branches to file server (HTTPS) |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block displays to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A compromised branch PC spreading to head office | Branches limited to SMB and HTTPS on the file server |
| Overlapping subnets breaking the VPN | A /16 per site, planned up front |
| Window display hijacked to show other content | Display VLAN with Internet only and no route to staff |
| Client ID documents leaking through guest Wi-Fi | Guest VLAN isolated from every private network and VPN site |

### As the business grows

At five or more branches, use the platform's SD-WAN templates so every branch is configured the same way.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Iron Works Gym

*Small business: Gym and fitness studio. 12 staff, 900 m² over 2 floors. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Intermediate.*

Iron Works is a two-floor gym with a studio upstairs. At peak, 150 members are on the Wi-Fi streaming music and workouts. Door and turnstile controllers check memberships, connected treadmills report to the manufacturer's cloud, eight screens show classes and offers, and ten cameras cover the floor and the entrance. Reception takes payments at the till and by card reader.

### What the client needs

- Members' Wi-Fi isolated, with a speed limit per device
- Door controllers, cardio kit and screens on an IoT VLAN with Internet only
- Payments on their own VLAN with Internet only
- CCTV with no Internet access, viewed by staff
- Enough access points for 150 members at peak
- No more than four SSIDs

### Why this design

- Five Wi-Fi 7 access points keep about 34 clients per AP at peak, the practical upper limit.
- Members get a 10 Mbps limit and client isolation, so nobody can see anyone else's phone.
- Door controllers, cardio kit and screens all live on an IoT VLAN with Internet only. Staff can manage them; they cannot reach staff.
- The till and card readers stay on a Payments VLAN, out of reach of 150 unknown devices.
- A 48-port switch with a 600 W PoE budget powers doors, cameras, phones and APs at about a third of its budget.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Max | UCG-Max | 1 | None (optional CyberSecure) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 5 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 33 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Reception PCs (2), Manager laptops (3) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Reception phones (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Members' devices (150) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Door and turnstile controllers (4), Connected cardio machines (12), Gym floor screens (8), Music and PA (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (10), NVR |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Till, Card readers (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| IronWorks-Members | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |
| IronWorks-Staff | 20 Corporate | WPA3-Personal | Off | None |
| IronWorks-Pay | 80 Payments | WPA3-Personal | Off | None |
| IronWorks-Kit | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to NVR (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | HTTPS (443) | Staff manage gym kit (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 6 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A member's infected phone scanning the network | Client isolation and a separate guest VLAN |
| Door controllers hacked to unlock the building | IoT VLAN with no route to or from the guest network; manufacturer access through its cloud only |
| Connected equipment used as a foothold | IoT VLAN blocked from staff, payments and CCTV |
| Camera footage of members leaking | CCTV VLAN with no Internet access, recorder reached by staff only |

### As the business grows

A second site copies the design; a captive portal on the members' SSID can collect consent for marketing.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## The Lantern Kitchen & Bar

*Small business: Restaurant and bar. 25 staff, 320 m² over 1 floor. Internet: FTTP 300 Mbps + 4G backup. Kit: Ubiquiti UniFi. Mission level: Intermediate.*

The Lantern seats 90 and runs on its point-of-sale system: tills at the bar, handheld order pads on the floor, kitchen display screens and ticket printers. A fibre cut on a Saturday night last year meant cash only and a lot of lost tips. Diners expect Wi-Fi, the music runs from a streaming box, and eight cameras cover the floor, bar and back door.

### What the client needs

- Dual WAN: fibre with a 4G backup that takes over automatically
- Card payments keep working when the fibre fails
- Tills, order pads, kitchen screens and printers on a Payments VLAN
- Diners on an isolated guest network with a speed limit
- CCTV with no Internet access

### Why this design

- A 4G line takes over within seconds when the fibre fails, so card payments never stop on a busy night.
- Everything that touches an order sits on one Payments VLAN: tills, pads, kitchen screens and printers can talk to each other, and nothing else can reach them.
- Three access points keep the order pads connected in every corner, even with 60 diners online.
- Diners get 5 Mbps each and client isolation, which protects both them and the tills.
- The 4G backup is sized for payments and orders, not for diners streaming video, so the guest speed limit matters.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Max | UCG-Max | 1 | None (optional CyberSecure) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 3 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 23 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office PC, Manager laptop |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Diners (60) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Music and AV (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (8), NVR |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Tills (3), Kitchen display screens (3), Kitchen printers (2), Handheld order pads (6), Card readers (6) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Lantern-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Lantern-POS | 80 Payments | WPA3-Personal | Off | None |
| Lantern-AV | 50 IoT / AV | WPA2-Personal | Off | None |
| Lantern-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to NVR (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A fibre cut stopping card payments | Automatic failover to 4G |
| Order pads joining the wrong network and exposing card data | Dedicated WPA3 Payments SSID mapped to the Payments VLAN |
| A diner's laptop reaching the tills | Guest VLAN blocked from every private network |
| Back-door camera left on a cloud P2P service | CCTV VLAN has no Internet access |

### As the business grows

A group of restaurants would add central management and a template per site, as in the Harbour & Co store template.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Harbourside Boutique Hotel

*Small business: Boutique hotel (30 rooms). 20 staff, 1,800 m² over 4 floors. Internet: FTTP 900 Mbps + 4G backup. Kit: Cisco Meraki. Mission level: Intermediate.*

Harbourside is a 30-room boutique hotel over four floors, with a small restaurant and a meeting room. Guests expect Wi-Fi that works in every room, the rooms have smart TVs and phones, and the door locks report to gateways on each floor. Reception runs the property management system, the restaurant has two tills and card readers, and sixteen cameras cover the public areas.

### What the client needs

- Strong Wi-Fi in every room, with guests isolated from each other
- Room TVs and door lock gateways on an IoT VLAN with Internet only
- Room and staff phones on a Voice VLAN
- Restaurant payments on their own VLAN
- Staff Wi-Fi uses Enterprise sign-in
- Dual WAN so check-in and payments survive a fibre fault

### Why this design

- Hotels are designed for coverage, not just capacity: walls and bathrooms block Wi-Fi, so there is roughly one access point per two rooms.
- Guests are isolated from each other and from every hotel system.
- Room TVs and door lock gateways sit on an IoT VLAN with Internet only, because a guest can physically touch both.
- Three 48-port PoE switches split the load: one for the back office and cameras, one for APs and locks, one for the 40 phones.
- A 4G backup keeps check-in and payments running during a fibre fault.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX75 | MX75 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-48P | MS130-48P | 3 | Meraki licence required |
| Meraki CW9172I | CW9172I | 18 | Meraki licence required |
| Meraki licence (per device) | LIC | 22 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 89 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Reception PCs (3), Housekeeping tablets (8), Office laptops (6) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Room and staff phones (40) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Hotel guests (130) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Door lock gateways (8), Room smart TVs (30) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (16), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Property management interface server |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Restaurant tills (2), Card readers (3) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Harbourside-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |
| Harbourside-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Harbourside-Pay | 80 Payments | WPA3-Personal | Off | None |
| Harbourside-Rooms | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: FTTP 900 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to property management server (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to NVR (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 6 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A guest attacking other guests' devices | Client isolation on the guest SSID |
| A guest unplugging a room TV and plugging a laptop into its network | TVs and lock gateways on the IoT VLAN with no route to staff or payments; disable unused ports |
| Door lock system compromised | Lock gateways reachable only from their own VLAN and the vendor cloud |
| Restaurant card data exposed to the guest network | Payments VLAN blocked from every private network |

### As the business grows

A conference wing adds a high-density AP group and a separate event SSID with its own speed limit.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Riverside Veterinary Hospital

*Small business: Veterinary hospital (24/7). 30 staff, 600 m² over 1 floor. Internet: FTTP 500 Mbps + 5G backup. Kit: SonicWall + UniFi. Mission level: Intermediate.*

Riverside is a 24-hour veterinary hospital. Vets use consult room PCs and laptops, nurses carry tablets, and digital X-ray and ultrasound images go to an on-site imaging (PACS) server. Lab analysers send results to the cloud practice system. Kennel cameras let staff check on patients overnight, and pet owners wait in reception with their phones.

### What the client needs

- Imaging workstations send scans to the PACS server (DICOM)
- Lab analysers on an IoT VLAN with Internet only
- Clinical Wi-Fi uses Enterprise sign-in
- Card readers on a Payments VLAN
- Dual WAN, because the hospital never closes
- Pet owners on an isolated guest network

### Why this design

- Clinical systems run on a separate switch in the clinical area, so imaging traffic stays local and fast.
- Only DICOM and HTTPS reach the imaging server, the two services the clinicians use.
- Lab analysers often run old embedded software, so they get Internet only for the cloud practice system.
- A 5G backup keeps the cloud practice system reachable at 3am when the fibre drops.
- Kennel cameras stay off the Internet; overnight staff view them on site.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ380 (Gen 8) | TZ380 | 1 | Security services suite (annual) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi Switch Pro Max 24 PoE | USW-Pro-Max-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 4 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 48 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Reception PCs (3), Consult room PCs (8), Imaging workstations (2), Vet laptops (10), Nursing tablets (6), Printers (3) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (15) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Pet owners (30) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Lab analysers (3) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Kennel and CCTV cameras (8), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Imaging server (PACS) |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Card readers (4) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Riverside-Clinical | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Riverside-Pay | 80 Payments | WPA3-Personal | Off | None |
| Riverside-Owners | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Backup: 5G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | Medical imaging, DICOM (104, 11112) | Clinicians to imaging server (DICOM) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Clinicians to imaging server (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to NVR (HTTPS) |
| 5 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 6 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| An unpatched analyser running old software being compromised | IoT VLAN with Internet only, blocked from clinical PCs |
| Imaging server encrypted by ransomware from a reception PC | Only DICOM and HTTPS from staff, default deny for everything else |
| Practice system unreachable during an outage | Dual WAN with automatic failover |
| Pet owners reaching clinical systems | Guest VLAN blocked from every private network |

### As the business grows

A second hospital connects over a site-to-site VPN and reads images from the PACS server over DICOM.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Little Acorns Day Nursery

*Small business: Day nursery for 60 children. 22 staff, 400 m² over 1 floor. Internet: FTTP 300 Mbps. Kit: Cisco Meraki. Mission level: Starter.*

Little Acorns cares for up to 60 children aged under five, with 22 staff. Practitioners use nursery-owned tablets to record learning journals and share photos with parents through an app. Cameras cover the entrances and the outdoor play area, and a door entry system with an intercom controls who comes in. Parents wait in reception at pick-up, and the manager works from an office PC. The nursery's insurer has asked how photos of children are protected.

### What the client needs

- Room tablets on a secure staff network, with only nursery-owned devices allowed
- Cameras with no Internet access, viewed from the office
- Door entry on its own network, managed from the office
- Parents and visitors on isolated Wi-Fi
- Room speakers and sensors kept away from staff devices

### Why this design

- Photos of children are the most sensitive data here, so the room tablets sit on the WPA3 staff network and only nursery-owned devices join it.
- Cameras cover the entrances and outdoor play area, record locally and have no Internet access.
- Door entry and the intercom get their own VLAN, managed from the office.
- Parents waiting at pick-up use isolated guest Wi-Fi.
- Meraki's cloud dashboard lets an MSP manage the setting remotely, with alerts if an access point or switch port drops.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX67 | MX67 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-24P | MS130-24P | 1 | Meraki licence required |
| Meraki CW9172I | CW9172I | 4 | Meraki licence required |
| Meraki licence (per device) | LIC | 6 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 19 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office laptops (4), Room tablets for learning journals (12), Manager PC, Office printer |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Office phones (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Parents and visitors (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Room speakers and air quality sensors (4), Entrance screen |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Entrance and play area cameras (8), Recorder |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Door entry and intercom (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Acorns-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Acorns-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Acorns-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Office to door entry (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 110 Operations devices | Private networks | Any service | Block door entry to private networks |
| 6 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 7 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Photos of children leaving the setting on personal phones | Policy plus design: personal devices only on the guest network, and photos taken on managed tablets |
| Camera footage of children exposed online | No Internet access for CCTV and no port forwards |
| Door entry system tampered with | Door controllers on their own VLAN, with admin only from the office |
| Smart speakers in rooms listening in | IoT VLAN blocked from private networks; review whether each device is needed |

### As the business grows

A second nursery joins over Meraki Auto VPN with its own subnet, sharing the same policies from the dashboard.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Castlegate Construction

*Small business: Building contractor with site cabins. 30 staff, 450 m² over 2 floors. Internet: FTTP 500 Mbps. Kit: Fortinet Security Fabric. Mission level: Intermediate.*

Castlegate is a regional building contractor with 30 staff at head office and three live sites, each with a site cabin. Estimators and CAD staff work on large drawings stored on a file server. Site managers in the cabins need drawings and timesheets from head office, and the cabins move every few months as projects finish. Subcontractors visit the office for meetings, and the yard holds expensive plant and materials.

### What the client needs

- Three site cabins connect to head office over site-to-site VPN from 4G routers
- Site teams reach the file server over SMB, and nothing else at head office
- Office staff reach the cabins for printers and cameras
- Subcontractors use isolated guest Wi-Fi
- Yard cameras with no Internet access

### Why this design

- Each site cabin gets its own /16 and a VPN tunnel from a 4G router, so drawings and timesheets reach head office securely from the first day of a project.
- Site teams reach only the file server, not every device at head office.
- A FortiGate at head office ends the tunnels, and the cabin routers move on to the next project when a site closes.
- Subcontractors use isolated guest Wi-Fi, never the office network.
- Yard cameras watch the plant and materials, recording locally with no Internet access.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| FortiGate 50G | FG-50G | 1 | FortiGuard bundle (UTP or Enterprise) |
| FortiSwitch 124F-FPOE | FS-124F-FPOE | 2 | Managed by FortiGate (FortiLink) |
| FortiAP 231G | FAP-231G | 4 | Managed by FortiGate |
| FortiGuard UTP bundle | FC-UTP | 1 | Per FortiGate, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 26 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office laptops (18), Estimating and CAD PCs (6), Plotter and MFP (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (8) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Subcontractors and visitors (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Meeting room screens (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Yard cameras (4), Recorder |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | File server |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Castlegate | 20 Corporate | WPA3-Personal | Off | None |
| Castlegate-Screens | 50 IoT / AV | WPA2-Personal | Off | None |
| Castlegate-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.
- Site cabin: Riverside flats (10.2.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Site cabin: Mill Lane school (10.3.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Site cabin: Station Road depot (10.4.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to file server (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to file server (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to meeting room screens |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to yard cameras (HTTPS) |
| 6 | Allow | VLAN 20 Corporate | VPN sites | Any service | Office to site cabins |
| 7 | Allow | VPN sites | VLAN 70 Servers | File sharing, SMB (445) | Site cabins to file server (SMB) |
| 8 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 9 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block screens to private networks |
| 10 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A stolen cabin router used to get into head office | Cabins limited to the file server over SMB; revoke the tunnel when a site closes |
| Subcontractor laptops bringing in malware | Isolated guest Wi-Fi |
| Payment diversion fraud through a compromised mailbox | MFA on email and DNS filtering, and bank detail changes checked by phone |
| Plant stolen from the yard | Cameras on a CCTV VLAN with local recording and no Internet exposure |

### As the business grows

With more than five live sites at once, an SD-WAN service with central templates saves configuring each cabin by hand.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Westmoor Golf Club

*Small business: Golf club with clubhouse and pro shop. 25 staff, 900 m² over 2 floors. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Intermediate.*

Westmoor is a members' golf club with a two-floor clubhouse, a bar and restaurant, function rooms, a pro shop and a greenkeepers' shed. The bar, restaurant and pro shop all take cards. Members expect Wi-Fi in the clubhouse and on the terrace, the club hosts weddings and society days, and the greenkeepers control the irrigation system from a PC. Buggies and equipment have been stolen twice this year.

### What the client needs

- Every till, card reader and kitchen printer on one Payments VLAN
- Members' Wi-Fi that never slows the tills on a competition day
- The irrigation controller and weather station with no Internet access, reachable only by staff
- Cameras on the car park, clubhouse and buggy store
- No more than four SSIDs

### Why this design

- The bar, restaurant and pro shop all take cards, so every till, card reader and kitchen printer shares one Payments VLAN with Internet-only access.
- Members' Wi-Fi covers the clubhouse, terrace and function rooms, with client isolation and a per-device speed limit so it never slows the tills.
- The irrigation controller and weather station are treated as machines: no Internet access, and only staff devices can reach them.
- Ten cameras cover the car park, clubhouse and buggy store, recording locally.
- One UniFi gateway, PoE switching and enough access points for two floors and the function rooms are managed from one app.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 8 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 35 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office and pro shop PCs (4), Manager and events laptops (4) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (4) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Members and visitors (40) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Clubhouse TVs and tee sheet screen (4) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Car park, clubhouse and buggy store cameras (10), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Bar, restaurant and pro shop tills (4), Card readers (4), Kitchen printers (2) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Irrigation controller and weather station (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Westmoor-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Westmoor-Pay | 80 Payments | WPA3-Personal | Off | None |
| Westmoor-Screens | 50 IoT / AV | WPA2-Personal | Off | None |
| Westmoor-Members | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to clubhouse TVs |
| 4 | Allow | VLAN 20 Corporate | VLAN 100 OT / machines | HTTPS (443) | Greenkeepers to irrigation (HTTPS) |
| 5 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 6 | Block | VLAN 100 OT / machines | Internet | Any service | Block machines to the Internet |
| 7 | Block | VLAN 100 OT / machines | Private networks | Any service | Block machines to private networks |
| 8 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 9 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block screens to private networks |
| 10 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Card data stolen through a bar till | Payments VLAN blocked from private networks |
| Members' devices reaching the office | Isolated members' Wi-Fi with DNS filtering |
| The irrigation system tampered with | Machine VLAN with no Internet access, reachable only from staff devices |
| Buggies stolen at night | Cameras on a CCTV VLAN with local recording and no cloud exposure |

### As the business grows

The greenkeepers' shed can join over a point-to-point wireless bridge or fibre, carrying the CCTV and machine VLANs as a trunk.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Moorside Service Station

*Small business: Fuel station with a convenience shop. 14 staff, 250 m² over 1 floor. Internet: FTTC 80 Mbps with 4G backup. Kit: SonicWall + UniFi. Mission level: Intermediate.*

Moorside is an independent fuel station with a convenience shop, six pumps with pay-at-pump terminals and a car wash. The forecourt controller links the pumps to the tills, and an automatic tank gauge tracks fuel levels. Twelve cameras cover the forecourt and shop, mainly for drive-offs. When the broadband failed last winter, the pumps stopped taking cards for two hours.

### What the client needs

- Tills, card readers, pay-at-pump terminals and the forecourt controller on one Payments VLAN
- The tank gauge and car wash controller with no Internet access
- A 4G backup line so card payments keep working
- Cameras recorded locally with no Internet access
- Customers get isolated Wi-Fi

### Why this design

- Everything that touches card payments, from the shop tills to the pay-at-pump terminals and the forecourt controller, sits on one Payments VLAN with Internet-only access.
- The tank gauge and car wash controller are machines: no Internet access, and only the back office can reach them.
- A 4G backup line takes over automatically, so pumps and tills keep taking cards when the broadband fails.
- Twelve cameras cover the forecourt and shop, recording locally as evidence for drive-offs.
- The cash machine is not on this network at all: its provider supplies its own connection.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ280 (Gen 8) | TZ280 | 1 | Security services suite (annual) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 3 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 30 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Back office PC, Manager laptop |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Shop phone |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers (5) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Forecourt and shop cameras (12), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Shop tills (3), Card readers (2), Pay-at-pump terminals (6), Forecourt controller |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Tank gauge and car wash controller (2) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Moorside-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Moorside-Pay | 80 Payments | WPA3-Personal | Off | None |
| Moorside-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTC 80 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Back office to CCTV recorder (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 100 OT / machines | HTTPS (443) | Back office to tank gauge (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 100 OT / machines | Internet | Any service | Block machines to the Internet |
| 6 | Block | VLAN 100 OT / machines | Private networks | Any service | Block machines to private networks |
| 7 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Malware on the payment network | Payments VLAN blocked from every private network, with quarterly scans |
| The tank gauge reachable from the Internet | Machine VLAN with no Internet access |
| A broadband fault stopping all card sales | 4G backup with automatic failover |
| Drive-offs with no usable footage | Forecourt cameras recording locally with enough retention |

### As the business grows

EV chargers join on their own VLAN, reaching only the charge point operator's cloud service.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Helix Biolabs

*Small business: Biotech research laboratory. 30 staff, 800 m² over 2 floors. Internet: FTTP 1 Gbps. Kit: Cisco Meraki. Mission level: Advanced.*

Helix Biolabs is a 30-person biotech start-up with two floors of labs and offices. Its instruments (sequencers, plate readers and microscopes) are controlled by PCs that the manufacturers only support on older versions of Windows. Results go to a lab data server. Freezers and incubators hold years of samples and have monitors that send alarms. An investor's due diligence report named the instrument PCs as the company's biggest cyber risk.

### What the client needs

- Instrument PCs isolated, with no Internet access and no route to staff devices
- The lab data server collects results from the instrument PCs over SMB
- Freezer and incubator monitors send alarms out but cannot reach lab systems
- Staff Wi-Fi with WPA3-Enterprise sign-in
- Lab door access on its own network

### Why this design

- Instrument PCs often run versions of Windows that cannot be updated without breaking the instrument, so they sit on an isolated instruments VLAN with no Internet access.
- The lab data server collects results from the instrument PCs over SMB, so the instruments never need to start a connection to anything.
- Freezer and incubator monitors send alarms out over the Internet but cannot reach any lab system.
- Staff Wi-Fi uses WPA3-Enterprise sign-in, so a leaver loses access as soon as their account is disabled.
- Meraki's dashboard gives the MSP and the lab manager one place to see every device.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX75 | MX75 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-48P | MS130-48P | 1 | Meraki licence required |
| Meraki CW9172I | CW9172I | 7 | Meraki licence required |
| Meraki licence (per device) | LIC | 9 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 38 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Scientist and office laptops (30), Analysis workstations (6), Printers (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Lab phones (4) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Visitors and contractors (15) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Freezer and incubator monitors (6), Meeting room screens (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Lab data server |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Instrument PCs (older Windows) (8) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Lab door access (4) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Helix | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Helix-Screens | 50 IoT / AV | WPA2-Personal | Off | None |
| Helix-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to lab data server (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to lab data server (HTTPS) |
| 4 | Allow | VLAN 70 Servers | VLAN 100 OT / machines | File sharing, SMB (445) | Data server collects instrument results (SMB) |
| 5 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to meeting room screens |
| 6 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Office to door access (HTTPS) |
| 7 | Block | VLAN 100 OT / machines | Internet | Any service | Block instruments to the Internet |
| 8 | Block | VLAN 100 OT / machines | Private networks | Any service | Block instruments to private networks |
| 9 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block monitors and screens to private networks |
| 10 | Block | VLAN 110 Operations devices | Private networks | Any service | Block door access to private networks |
| 11 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Ransomware reaching unpatchable instrument PCs | Instruments VLAN with no Internet access and no route from the office network |
| Research data stolen | Data server reachable only from staff and instruments, with MFA and file access logging |
| A freezer alarm missed during an outage | Monitors on their own VLAN with Internet access for alerts, and a UPS on the network kit |
| Contractors plugging into lab ports | Unused ports disabled and contractors on guest Wi-Fi |

### As the business grows

When a new instrument arrives, add it to the instruments VLAN and allow only the data flows its manufacturer documents.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Frame & Grade Post

*Small business: Film and TV post-production studio. 20 staff, 500 m² over 1 floor. Internet: Leased line 1 Gbps. Kit: Ubiquiti UniFi. Mission level: Intermediate.*

Frame & Grade edits and colour grades TV series and adverts. Ten edit and grading suites work directly from shared storage, and a single project can run to tens of terabytes. Producers move between suites on laptops, clients sit in on review sessions, and freelancers come and go. A broadcaster client has asked for a content security review before it sends its next series.

### What the client needs

- Edit suites and shared storage on 10 Gbps links
- Shared storage and the render server reachable only by staff
- Clients review cuts on screens without joining the edit network
- Freelancers and clients on isolated guest Wi-Fi
- A 1 Gbps leased line for sending and receiving footage

### Why this design

- Edit suites and shared storage connect to a 10 Gbps switch, because every suite reads footage live from the storage and 1 Gbps links would be the bottleneck.
- Shared storage and the render server sit on a Servers VLAN that only staff devices can reach.
- Clients watch cuts on review screens through casting, never by joining the edit network.
- Film and TV clients may ask for an audit against content security frameworks such as the Trusted Partner Network, so access is kept narrow and logged.
- A gateway with 10 Gbps SFP+ ports links the leased line and the media switch without a bottleneck.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Dream Machine SE | UDM-SE | 1 | None (optional CyberSecure) |
| Server and data centre switch (10G class) | DC-10G | 1 |  |
| UniFi Switch Pro Max 24 PoE | USW-Pro-Max-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 3 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 26 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Edit and grading suites (10), Producer laptops (12), Printer |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (4) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Clients and freelancers (12) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Client review screens (3) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (4), Recorder |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Shared media storage (2), Render server |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| FrameGrade | 20 Corporate | WPA3-Personal | Off | None |
| FrameGrade-Review | 50 IoT / AV | WPA2-Personal | Off | None |
| FrameGrade-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 1 Gbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Editors to media storage (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Editors to media storage (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to review screens |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 6 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block review screens to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Pre-release footage leaked | Storage on its own VLAN with staff-only access and logging, and personal devices kept off the edit network |
| Ransomware encrypting the shared storage | Snapshots plus an offline or off-site backup copy |
| A client's laptop joining the edit network | Clients on isolated guest Wi-Fi, with reviews by casting only |

### As the business grows

Remote editors connect through a VPN or a cloud workflow; heavy remote work justifies a second leased line and storage that syncs to the cloud.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Wave 104 Community Radio

*Small business: Community radio station. 15 staff, 350 m² over 1 floor. Internet: FTTP 1 Gbps + a second line from another provider. Kit: Ubiquiti UniFi. Mission level: Intermediate.*

Wave 104 broadcasts 24 hours a day from two studios, with a playout system for automated shows and live presenters for the rest. Audio moves between studio consoles and stage boxes over an audio-over-IP network, and encoders send the station's stream to its streaming provider. Volunteers and studio guests bring their own phones and laptops. Last year a broadband fault took the online stream off air for an evening.

### What the client needs

- The audio-over-IP network on its own switch and VLAN, with no Internet access
- Only the playout servers reach the audio network
- Streaming encoders reach the Internet but nothing inside
- Two Internet lines from different providers
- Guests and volunteers on isolated Wi-Fi

### Why this design

- Audio-over-IP consoles and stage boxes get a dedicated switch and VLAN with no Internet access, because audio timing traffic does not tolerate congestion.
- Only the playout servers feed the audio network.
- Streaming encoders send the stream to the streaming provider over the Internet but cannot reach the studios.
- Two lines from different providers keep the stream on air if one fails.
- Studio guests and volunteers use isolated guest Wi-Fi.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Max | UCG-Max | 1 | None (optional CyberSecure) |
| UniFi Switch Pro Max 24 PoE | USW-Pro-Max-24-PoE | 1 |  |
| UniFi Switch Lite 16 PoE | USW-Lite-16-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 23 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Studio and newsroom PCs (4), Presenter and staff laptops (8) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phone-in system and phones (4) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Studio guests and volunteers (10) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Streaming encoders (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (2), Recorder |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Playout and archive servers (2) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Audio-over-IP consoles and stage boxes (6) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Wave-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Wave-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Backup: FTTP 500 Mbps (second provider). Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to playout servers (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to the archive (SMB) |
| 4 | Allow | VLAN 70 Servers | VLAN 100 OT / machines | Any service | Playout servers to the audio network |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 6 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 7 | Block | VLAN 100 OT / machines | Internet | Any service | Block audio network to the Internet |
| 8 | Block | VLAN 100 OT / machines | Private networks | Any service | Block audio network to private networks |
| 9 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block encoders to private networks |
| 10 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| The online stream going off air during an Internet outage | Dual WAN from two providers with automatic failover |
| The broadcast hijacked through a compromised PC | Audio network reachable only from the playout servers, and MFA on the streaming account |
| Audio drop-outs caused by office traffic | A dedicated audio switch and VLAN |
| Volunteer laptops bringing malware | Isolated guest Wi-Fi |

### As the business grows

An outside broadcast kit or a second studio can join over a site-to-site VPN or a bonded 4G and 5G link.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Hope Street Charity

*Small business: Charity office. 12 staff, 180 m² over 1 floor. Internet: FTTP 300 Mbps. Kit: SonicWall + UniFi. Mission level: Starter.*

A charity office with 12 staff and a steady flow of volunteers. Donor records sit on a small file server, staff have desk phones, and volunteers bring their own laptops.

### What the client needs

- Volunteers on an isolated guest network, never on the staff network
- Only staff reach the file server
- Desk phones on a Voice VLAN
- Nothing published to the Internet

### Why this design

- Donor records are personal data under UK GDPR, so only staff reach the file server, over SMB and HTTPS.
- Volunteers bring their own laptops, so they use the isolated guest network and never the staff one.
- Desk phones sit on a Voice VLAN so calls stay clear when the office is busy.
- The SonicWall firewall adds threat prevention and content filtering through one annual security subscription.
- UniFi switching and Wi-Fi keep day-to-day management simple for a part-time IT volunteer or an MSP.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ280 (Gen 8) | TZ280 | 1 | Security services suite (annual) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 12 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff laptops (10), Office PCs (2), MFP |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (6) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Volunteers and visitors (15) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | File server |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Hope-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Hope-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to servers (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to servers (HTTPS) |
| 4 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A volunteer's infected laptop spreading ransomware | Volunteers on the guest network, blocked from private networks |
| Donor data leaving on a stolen laptop | Encrypted, managed laptops, with the file server reachable only from the staff VLAN |
| Phishing aimed at finance staff | MFA everywhere, DNS filtering and IPS on the firewall |
| Calls breaking up during big file transfers | Phones on a Voice VLAN with priority for call traffic |

### As the business grows

Moving the file server to cloud storage removes the most valuable target from the office, and the Servers VLAN can then be retired.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Linea Architects

*Small business: Architecture studio. 10 staff, 160 m² over 1 floor. Internet: FTTP 500 Mbps. Kit: Ubiquiti UniFi. Mission level: Starter.*

A small architecture studio with CAD workstations, laptops, a NAS full of drawings and a plotter. Clients come in to review designs on a big screen.

### What the client needs

- Staff reach the NAS over SMB
- Clients on an isolated guest network
- Review screen reachable for casting only
- Workstations wired for big file transfers

### Why this design

- Large drawing files live on a NAS on its own Servers VLAN, reached by staff over SMB and HTTPS only.
- The CAD workstations are wired, because large models open far faster over a cable than over Wi-Fi.
- Review screens in the meeting area sit on the IoT VLAN for casting.
- Clients visiting the studio use the guest Wi-Fi, never the network that holds the drawings.
- One 24-port PoE switch leaves spare ports for the next hires.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Cloud Gateway Ultra | UCG-Ultra | 1 | None (optional CyberSecure) |
| UniFi Switch 24 PoE | USW-24-PoE | 1 |  |
| UniFi U7 Pro | U7-Pro | 2 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 9 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff laptops (8), CAD workstations (4), Plotter and printer (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Clients (6) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Review screens (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | NAS |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Linea-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Linea-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Linea-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to servers (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to servers (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to screens |
| 5 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 6 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Ransomware encrypting every project on the NAS | Only staff reach the NAS, with versioned snapshots and an off-site backup |
| Client drawings leaking through a shared link | Expiring links from the document system, and the NAS kept off the Internet |
| A visitor plugging into a spare wall port | Unused switch ports disabled |

### As the business grows

At 20 staff, give the NAS and CAD workstations faster 2.5 or 10 Gbps links, and keep the drawings backed up off site.

The usual next steps for a business of this size (10 to 49 people):

- **Resilience:** Add a backup Internet line (4G, 5G or a second fibre line from another provider) with automatic failover, and a UPS for the network kit.
- **Identity:** Move staff Wi-Fi to WPA2/WPA3-Enterprise tied to your identity provider, such as Microsoft Entra ID or Google, so leavers lose access automatically.
- **Segmentation:** Add Voice, Servers, CCTV and IoT VLANs as those devices arrive, with a default deny between VLANs.

More in [As you grow](growing-your-network.md#small-business).

## Skyline Software

*Medium business: Software scale-up. 60 staff, 900 m² over 2 floors. Internet: FTTP 1 Gbps + 5G backup. Kit: Fortinet Security Fabric. Mission level: Advanced.*

Skyline Software has grown to 60 engineers and product staff across two floors. Everyone works on laptops, build and test servers run in a small comms room, and the test team has a lab of phones, tablets and development boards. Meeting rooms are busy all day with video calls, and customers visit often. A customer audit asked how the test lab is kept away from production systems.

### What the client needs

- Staff Wi-Fi uses Enterprise sign-in tied to the identity provider
- Engineers reach the build servers over HTTPS and SSH, and the NAS over SMB
- Test devices and meeting screens on an IoT VLAN that cannot reach staff
- Dual WAN with automatic failover
- Default deny between VLANs, IPS in prevent mode

### Why this design

- Fortinet's FortiGate manages the FortiSwitches and FortiAPs, so one policy engine covers wired and wireless.
- The test lab is treated like IoT: staff can reach test devices, but test devices can never start a connection to staff or servers.
- Six access points over two floors keep about 27 clients each, with headroom for video calls.
- A 5G backup keeps cloud development tools available when the fibre fails.
- Enterprise Wi-Fi tied to the identity provider means a leaver loses network access when their account is disabled.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| FortiGate 70G | FG-70G | 1 | FortiGuard bundle (UTP or Enterprise) |
| FortiSwitch 124F-FPOE | FS-124F-FPOE | 2 | Managed by FortiGate (FortiLink) |
| FortiAP 231G | FAP-231G | 6 | Managed by FortiGate |
| FortiGuard UTP bundle | FC-UTP | 1 | Per FortiGate, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 29 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff laptops (60), Workstations (8), Printers (2) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Staff phones (BYOD) (60), Visitors (15) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Meeting room screens (6), Test devices and dev boards (20), Door controllers (2) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (6), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Build and test servers (3), NAS |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Skyline | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Skyline-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Skyline-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Backup: 5G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Engineers to build servers (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | SSH (22) | Engineers to build servers (SSH) |
| 4 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to NAS (SMB) |
| 5 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Any service | Staff to test devices and screens |
| 6 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to NVR (HTTPS) |
| 7 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 8 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 9 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A rooted test phone or dev board used to attack the company | Test devices on the IoT VLAN, blocked from every private network |
| Build servers reachable from guest phones | Guest VLAN isolated, servers reachable only from staff over HTTPS, SSH and SMB |
| Source code exfiltrated through an unmonitored line | IPS and DNS filtering on both WAN links |
| Firewall VPN exploited before patching: edge devices and VPNs were 22% of exploitation targets in the 2025 Verizon DBIR | Patch the FortiGate within 14 days and require MFA for VPN users |

### As the business grows

Past about 100 staff, add a Layer 3 core or a larger FortiGate and move build servers to the cloud or a colocation rack.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Oakfield Primary School

*Medium business: Primary school (420 pupils). 60 staff, 2,800 m² over 2 floors. Internet: FTTP 1 Gbps. Kit: SonicWall + UniFi. Mission level: Advanced.*

Oakfield is a 420-pupil primary school with 14 classrooms over two floors. Staff use laptops and office PCs, pupils share 240 Chromebooks and iPads, and every classroom has a display that teachers cast to. The school office runs the management information system in the cloud and keeps a file server on site. Door entry controllers and twelve cameras protect the site. Governors must show that filtering and monitoring meet the Department for Education standards.

### What the client needs

- Pupil devices on their own VLAN, blocked from staff networks and servers
- Staff Wi-Fi and pupil Wi-Fi both use Enterprise sign-in
- Web filtering on for every network
- One access point per classroom
- Visitors and supply staff on an isolated guest network
- CCTV and door entry protected from pupils and the Internet

### Why this design

- Pupils get their own VLAN with Internet only, filtered at the firewall; they cannot reach staff, servers, CCTV or the door system.
- Both staff and pupil Wi-Fi use Enterprise sign-in, so the school knows which account each device belongs to, which helps with monitoring.
- One Wi-Fi 7 access point per classroom handles a full class of devices at once.
- The pupil VLAN is a /23 because 240 devices would not fit a /24 DHCP pool with room to grow.
- Door entry controllers and cameras are site security, so they are treated as critical IoT and kept off the Internet where possible.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| SonicWall TZ480 (Gen 8) | TZ480 | 1 | Security services suite (annual) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 2 |  |
| UniFi U7 Pro | U7-Pro | 16 |  |
| SonicWall security services suite | SEC | 1 | Per firewall, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 63 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff laptops (60), Office PCs (10), Printers (4) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (15) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Visitors and supply staff (20) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Classroom displays (14), Door entry controllers (4) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (12), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | File server |
| 120 | Students / pupils | 10.1.120.0/23 | 10.1.120.1 | 10.1.120.100 to 10.1.121.250 | Pupil Chromebooks and iPads (240) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Oakfield-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Oakfield-Pupils | 120 Students / pupils | WPA3-Enterprise (802.1X) | Off | None |
| Oakfield-Displays | 50 IoT / AV | WPA2-Personal | Off | None |
| Oakfield-Visitors | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to file server (SMB) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to file server (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to classroom displays |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to NVR (HTTPS) |
| 6 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 8 | Block | VLAN 120 Students / pupils | Private networks | Any service | Block pupils to private networks |
| 9 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Pupils reaching staff files or the management information system | Pupil VLAN blocked from every private network |
| Harmful content reaching pupils | DNS and web filtering on every network, to meet the DfE filtering and monitoring standards |
| Door entry system tampered with | IoT VLAN blocked from pupils and guests, controllers on reserved addresses |
| A shared Wi-Fi password spreading among pupils | Enterprise sign-in on both staff and pupil Wi-Fi |

### As the business grows

A multi-academy trust would centralise filtering and connect schools to a shared core, with each school on its own site number.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Swift Logistics DC

*Medium business: Warehouse and distribution centre. 80 staff, 6,400 m² over 1 floor. Internet: FTTP 500 Mbps + 4G backup. Kit: Cisco Meraki. Mission level: Intermediate.*

Swift Logistics runs a 6,000 m² distribution centre with a small office. Pickers use 60 handheld scanners and 12 forklift terminals that talk to the warehouse management system (WMS) on site. Label printers print at the packing benches, dock doors are controlled from the office, and 30 cameras cover the warehouse and the yard. Drivers wait in the canteen and want Wi-Fi. If scanning stops, lorries stop.

### What the client needs

- Scanners and forklift terminals on an Operations VLAN that reaches only the WMS
- The WMS can print to label printers on the Operations VLAN
- Wi-Fi coverage across the whole warehouse floor
- Dock door controllers on an IoT VLAN
- Drivers on an isolated guest network
- Dual WAN with automatic failover

### Why this design

- Warehouse Wi-Fi is designed for coverage at height: twelve access points across the floor, mounted for the racking layout after a site survey.
- Scanners and forklift terminals reach the WMS and nothing else, not even the Internet, so a lost scanner is not a way in.
- The WMS is allowed to print to the label printers, a good example of a narrow rule in the other direction.
- Two warehouse switches keep PoE for 30 cameras and 12 APs at about 60% of budget.
- A 4G backup keeps the WMS cloud integrations and courier label services running during a fibre cut.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX75 | MX75 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-48P | MS130-48P | 3 | Meraki licence required |
| Meraki CW9172I | CW9172I | 15 | Meraki licence required |
| Meraki licence (per device) | LIC | 19 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 100 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office PCs (20), Staff laptops (25), Office printers (3) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (10) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Drivers and visitors (30) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Dock door controllers (8) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Warehouse cameras (20), Yard cameras (10), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | WMS server |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Handheld scanners (60), Forklift terminals (12), Label printers (12) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Swift-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Swift-Scan | 110 Operations devices | WPA2-Enterprise (802.1X) | Off | None |
| Swift-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to WMS (HTTPS) |
| 3 | Allow | VLAN 110 Operations devices | VLAN 70 Servers | HTTPS (443) | Scanners and forklifts to WMS (HTTPS) |
| 4 | Allow | VLAN 70 Servers | VLAN 110 Operations devices | Printing (9100, 631) | WMS to label printers |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Staff to NVR (HTTPS) |
| 6 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 7 | Block | VLAN 110 Operations devices | Internet | Any service | Block scanners to the Internet |
| 8 | Block | VLAN 110 Operations devices | Private networks | Any service | Block scanners to private networks |
| 9 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 10 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A lost or stolen scanner used to get onto the network | Operations VLAN reaches only the WMS; WPA2-Enterprise lets the device be revoked |
| Yard cameras exposed to the Internet | CCTV VLAN blocked from the Internet |
| Dock door controllers opened remotely | IoT VLAN blocked from every private network, managed from the office only |
| Drivers' devices reaching the WMS | Guest VLAN isolated from every private network |

### As the business grows

A second site would run its own WMS client over a site-to-site VPN or SD-WAN to a central WMS.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Precision Parts Ltd

*Medium business: Manufacturer (IT and OT). 150 staff, 4,500 m² over 2 floors. Internet: FTTP 1 Gbps. Kit: Fortinet Security Fabric. Mission level: Advanced.*

Precision Parts machines components for the aerospace supply chain. The factory floor has 16 PLCs and HMIs and four robot cells, which must keep running whatever happens to the office. Shop floor terminals show jobs from the manufacturing execution system (MES), and a historian collects machine data. Engineers program the PLCs through a jump host. A machine builder has asked for remote access to its robots, and a customer wants proof that the OT network is segmented.

### What the client needs

- PLCs and robot cells on an OT VLAN with no Internet access
- Only the MES, historian and jump host reach the machines, and only on industrial ports
- Office PCs cannot reach the machines directly; engineers go through the jump host
- Shop floor terminals reach the MES only
- Trunks carry only the VLANs each switch needs
- Nothing industrial is ever published to the Internet

### Why this design

- OT follows the Purdue model idea: machines at the bottom, the MES and historian above them, and the firewall in between. Nothing on the office side talks to a PLC directly.
- Engineers reach the PLCs only through a jump host that is patched, logged and protected by MFA.
- The OT cell switch carries only the OT and management VLANs, so a mistake elsewhere cannot leak onto the machine network.
- Machine builder access uses a vendor remote access tool through the jump host, never a port forward to a PLC.
- OT devices keep fixed addresses, because PLC programs and HMIs refer to them by IP.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| FortiGate 70G | FG-70G | 1 | FortiGuard bundle (UTP or Enterprise) |
| FortiSwitch 124F-FPOE | FS-124F-FPOE | 3 | Managed by FortiGate (FortiLink) |
| FortiSwitch 124F-POE | FS-124F-POE | 1 | Managed by FortiGate (FortiLink) |
| FortiAP 231G | FAP-231G | 5 | Managed by FortiGate |
| FortiGuard UTP bundle | FC-UTP | 1 | Per FortiGate, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 77 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office PCs (16), Staff laptops (30), Printers (2) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (12) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Visitors and contractors (20) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | CCTV cameras (8), NVR |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | MES and historian servers (2), OT jump host |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | PLCs and HMIs (16), Robot cell controllers (4) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Shop floor terminals (10) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Precision | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Precision-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to MES (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | OT jump host | Remote Desktop (3389) | Engineers to the OT jump host (RDP) |
| 4 | Allow | VLAN 70 Servers | VLAN 100 OT / machines | Industrial data, OPC UA (4840) | MES, historian and jump host to machines (OPC UA) |
| 5 | Allow | OT jump host | VLAN 100 OT / machines | Industrial control, Modbus/TCP (502) | Jump host to PLCs (Modbus) |
| 6 | Allow | VLAN 110 Operations devices | VLAN 70 Servers | HTTPS (443) | Shop floor terminals to MES (HTTPS) |
| 7 | Block | VLAN 100 OT / machines | Internet | Any service | Block machines to the Internet |
| 8 | Block | VLAN 100 OT / machines | Private networks | Any service | Block machines to private networks |
| 9 | Block | VLAN 110 Operations devices | Private networks | Any service | Block shop floor terminals to private networks |
| 10 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 11 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Ransomware from the office stopping production | OT VLAN blocked from every private network; only the MES, historian and jump host reach it on OPC UA and Modbus |
| A PLC exposed to the Internet for a machine builder | No inbound rules; vendor access through the jump host with MFA |
| Unpatchable machine software being exploited | OT VLAN has no Internet access and no route from the office |
| A contractor plugging a laptop into the machine network | Unused ports disabled, trunks pruned to the VLANs each switch needs |

### As the business grows

Larger plants add an industrial DMZ with its own firewall between IT and OT, and monitor OT traffic with a passive OT security sensor.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Willow Court Care Home

*Medium business: Residential care home for 60 residents. 80 staff, 3,000 m² over 3 floors. Internet: FTTP 500 Mbps with 4G backup. Kit: Cisco Meraki. Mission level: Intermediate.*

Willow Court is a three-floor care home for 60 residents with 80 staff working in shifts. Carers record care notes on handsets as they work, and the nurse call system and door access must never fail. Residents treat the Wi-Fi as their home broadband, video-calling family and streaming TV in their rooms. Medication fridges have temperature sensors, and the lounges have smart TVs.

### What the client needs

- Care handsets on a secure staff network with coverage on every floor
- Nurse call and door access on their own network, reachable from staff devices only
- Residents and visitors on isolated, filtered Wi-Fi
- Medication fridge sensors and lounge TVs kept away from care records
- A 4G backup line for care records and calls

### Why this design

- Carers use handsets for digital care records all day, so the staff network needs strong coverage on every floor and WPA3 security.
- Nurse call and door access get their own Operations VLAN: staff handsets and the office can reach them, but they cannot reach anything else.
- Residents treat the Wi-Fi as their home broadband, so it is isolated, filtered and given a generous speed limit.
- Medication fridge sensors and lounge TVs sit on the IoT VLAN, away from care records.
- A 4G backup line keeps care records and calls working when the broadband fails.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX75 | MX75 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-48P | MS130-48P | 2 | Meraki licence required |
| Meraki CW9172I | CW9172I | 25 | Meraki licence required |
| Meraki licence (per device) | LIC | 28 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 75 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Care handsets for digital care records (30), Office and nurse station laptops (8), Office PCs (6), Printers (3) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones and DECT bases (10) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Residents and visitors (60) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Lounge TVs (6), Medication fridge and room sensors (8) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Entrance and communal area cameras (12), Recorder |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Nurse call controllers and panels (12), Door access controllers (6) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Willow-Care | 20 Corporate | WPA3-Personal | Off | None |
| Willow-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Willow-Residents | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 500 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Care handsets to nurse call (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to lounge TVs |
| 5 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 6 | Block | VLAN 110 Operations devices | Private networks | Any service | Block nurse call and doors to private networks |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block residents' Wi-Fi to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Care records exposed through a lost handset | Managed handsets with PINs and remote wipe, on WPA3 staff Wi-Fi |
| Nurse call disrupted by a network fault | Nurse call on its own VLAN with UPS-backed switches, keeping the system's own fallback alarms |
| Residents' or visitors' devices reaching care systems | Isolated residents' Wi-Fi with DNS filtering |
| Privacy breached by cameras in communal areas | Cameras only where the privacy policy allows, recorded locally with no Internet access |

### As the business grows

Video calls with GP practices and families keep growing, so plan for a faster line and a second line from a different provider.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Ashby Motor Company

*Medium business: Franchised car dealership with workshop. 65 staff, 1,800 m² over 2 floors. Internet: FTTP 1 Gbps. Kit: Fortinet Security Fabric. Mission level: Intermediate.*

Ashby is a franchised dealership with a two-floor showroom, offices and a 12-bay workshop. Sales staff handle finance applications and copies of customers' driving licences. Technicians use tablets and the manufacturer's diagnostic stations, which connect to the manufacturer's portal. Customers wait in a lounge while their cars are serviced, and showroom screens play the manufacturer's video loops.

### What the client needs

- Workshop tablets and diagnostic stations on their own network with Internet access
- Sales and admin systems separate from the workshop and guests
- Service desk tills and card readers on a Payments VLAN
- Cameras on the forecourt, showroom and workshop
- No more than four SSIDs

### Why this design

- Diagnostic stations and technician tablets get their own workshop VLAN that reaches the manufacturer's portal but not the sales systems.
- Sales staff handle finance applications and identity documents, so their network is separate from the guest Wi-Fi and the workshop.
- Service desk tills and card readers are on a Payments VLAN.
- Showroom screens are wired, which keeps the SSID count to four.
- FortiGate, FortiSwitch and FortiAP are managed from one place, which suits a group that may add more dealerships.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| FortiGate 50G | FG-50G | 1 | FortiGuard bundle (UTP or Enterprise) |
| FortiSwitch 124F-FPOE | FS-124F-FPOE | 5 | Managed by FortiGate (FortiLink) |
| FortiAP 231G | FAP-231G | 15 | Managed by FortiGate |
| FortiGuard UTP bundle | FC-UTP | 1 | Per FortiGate, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 97 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Sales and admin PCs (20), Sales executive laptops (15), Printers (4) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Desk phones (20) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Customers in the showroom and lounge (40) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Showroom screens (8) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Forecourt, showroom and workshop cameras (20), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Service desk tills (3), Card readers (3) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Workshop technician tablets (10), Manufacturer diagnostic stations (6) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Ashby-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Ashby-Workshop | 110 Operations devices | WPA3-Personal | Off | None |
| Ashby-Pay | 80 Payments | WPA3-Personal | Off | None |
| Ashby-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Single line.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to showroom screens |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 6 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block showroom screens to private networks |
| 7 | Block | VLAN 110 Operations devices | Private networks | Any service | Block workshop devices to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Customer identity and finance data stolen | Sales network separate from guests and the workshop, and MFA on the dealer management system |
| A workshop tablet infected through a download | Workshop VLAN blocked from private networks |
| Customers' devices in the lounge reaching office PCs | Isolated guest Wi-Fi with a speed limit |
| Cars stolen from the forecourt at night | Cameras on a CCTV VLAN recording locally with no Internet exposure |

### As the business grows

A dealer group connects each site to head office over SD-WAN, with the same VLAN plan at every dealership.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## ClearLine Contact Centre

*Medium business: Outsourced customer contact centre. 230 staff, 2,000 m² over 2 floors. Internet: Leased line 1 Gbps + FTTP backup. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

ClearLine answers calls and chats for utility and retail clients from a two-floor contact centre with 200 agent desks. Agents use softphones with headsets, a cloud contact centre platform and their clients' CRM systems. Supervisors walk the floor with laptops and watch live queues on wallboards. Some calls involve card payments, and every lost minute costs the business money under its client contracts.

### What the client needs

- Every agent desk wired, with voice prioritised
- Room in the addressing for 200 agents plus printers and laptops
- Card payments taken by phone kept away from agent PCs and call recordings
- A firewall pair and two Internet lines so no single failure stops the centre
- Supervisor Wi-Fi with Enterprise sign-in

### Why this design

- Every agent is wired: a contact centre cannot afford Wi-Fi drop-outs in the middle of a call.
- Two hundred agent PCs need a /23 staff network, because a /24 leaves too few addresses once printers and laptops are added.
- Voice from the softphones is marked and prioritised across the network, and the 20 desk phones keep their own Voice VLAN.
- Card payments use the telephony provider's DTMF masking, so card numbers never reach agent PCs or call recordings, which greatly reduces PCI DSS scope.
- A firewall pair, a core switch pair and two Internet lines mean no single failure stops the centre.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (mid-range class) | NGFW-HA-M | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 7 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 17 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 258 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/23 | 10.1.20.1 | 10.1.20.100 to 10.1.21.250 | Agent PCs, floor 1 bank A (40), Agent PCs, floor 1 bank B (40), Agent PCs, floor 1 bank C (20), Agent PCs, floor 2 bank A (40), Agent PCs, floor 2 bank B (40), Agent PCs, floor 2 bank C (20), Printers (2), Supervisor and manager laptops (15) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Supervisor and reception phones (20) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Visitors and staff phones (20) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Wallboards (8) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (10), Recorder |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| ClearLine | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| ClearLine-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 1 Gbps. Backup: FTTP 900 Mbps backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Security office to recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block wallboards to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Card numbers captured in call recordings | DTMF masking from the telephony provider, so agents never hear or type card numbers |
| A single failure taking 200 agents offline | HA firewall pair, core switch pair, two lines and a UPS on every switch |
| Agents browsing to malicious sites | DNS filtering and IPS, and locked-down agent PCs |
| Wallboards used as a way in | Wallboards on the IoT VLAN, blocked from private networks |

### As the business grows

A second site for resilience joins over SD-WAN, with agents able to log in at either site and the contact centre platform in the cloud.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Riverbank Museum and Gallery

*Medium business: Museum and art gallery. 90 staff, 3,600 m² over 3 floors. Internet: FTTP 1 Gbps with 4G backup. Kit: Ubiquiti UniFi. Mission level: Intermediate.*

Riverbank Museum is a three-floor museum and gallery with 90 staff, a shop and a café. Its collections need steady temperature and humidity, so a monitoring server collects readings from 24 environmental monitors. Interactive exhibits run on touchscreens, 40 cameras watch the galleries, and up to 200 visitors are online at once on a busy day. Touring exhibitions arrive with their own equipment several times a year.

### What the client needs

- Environmental monitors isolated from the Internet and from staff devices
- Interactive exhibits that cannot reach anything that matters
- Visitor Wi-Fi for 200 devices at once, isolated and filtered
- Tickets, the shop and the café on one Payments VLAN
- Forty cameras recorded locally

### Why this design

- Collections come first: temperature and humidity monitors are treated as building systems, cut off from the Internet and from staff devices, and only the monitoring server can poll them.
- Interactive exhibits run on the IoT VLAN, so a visitor tampering with a touchscreen cannot reach anything that matters.
- Visitor Wi-Fi is sized for 200 people at once with a /23, isolated and filtered.
- Tickets, the shop and the café share a Payments VLAN with Internet-only access.
- Forty cameras cover the galleries and entrances, recording to two local recorders.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| UniFi Dream Machine SE | UDM-SE | 1 | None (optional CyberSecure) |
| UniFi Switch Pro 48 PoE | USW-Pro-48-PoE | 5 |  |
| UniFi U7 Pro | U7-Pro | 30 |  |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 177 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff PCs (30), Staff laptops (30), Printers (4) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (20) |
| 40 | Guest | 10.1.40.0/23 | 10.1.40.1 | 10.1.40.100 to 10.1.41.250 | Visitors (200) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Interactive exhibits (20) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Entrance and ground floor cameras (20), Gallery cameras (20), Recorders (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Collections and monitoring server |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Ticket desk, shop and café tills (6), Card readers (6) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Environmental monitors (temperature and humidity) (24) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Riverbank-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Riverbank-Pay | 80 Payments | WPA3-Personal | Off | None |
| Riverbank-Visitors | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to collections server (HTTPS) |
| 3 | Allow | VLAN 70 Servers | VLAN 100 OT / machines | HTTPS (443) | Monitoring server polls the monitors (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Security office to recorders (HTTPS) |
| 5 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 6 | Block | VLAN 100 OT / machines | Internet | Any service | Block monitors to the Internet |
| 7 | Block | VLAN 100 OT / machines | Private networks | Any service | Block monitors to private networks |
| 8 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 9 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block exhibits to private networks |
| 10 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Theft from the galleries | CCTV on its own VLAN, recorded locally with no Internet exposure |
| A visitor breaking out of an exhibit's kiosk mode | Exhibits locked down and blocked from private networks |
| Collections and loan records stolen | Database reachable only from staff over HTTPS, with MFA on remote access |
| An environmental alarm missed | Monitors on a dedicated VLAN polled by the monitoring server, which sends the alerts |

### As the business grows

Touring exhibitions bring their own kit: give each one a temporary VLAN blocked from private networks, then remove it when the show leaves.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## The Lyric Playhouse

*Medium business: Theatre with a box office and bars. 70 staff, 3,000 m² over 4 floors. Internet: FTTP 1 Gbps with 4G backup. Kit: Fortinet Security Fabric. Mission level: Intermediate.*

The Lyric is a 700-seat theatre with a box office, three bars, offices and backstage areas across four floors. Lighting and sound are controlled over a stage network, and touring companies bring their own desks. Up to 250 audience members join the Wi-Fi at the interval, when the bars are busiest. The box office sells tickets online and in person.

### What the client needs

- Lighting and sound control on a stage network with no Internet access and no route to the office
- Audience Wi-Fi for 250 devices at the interval, isolated and filtered
- The box office and every bar till on one Payments VLAN
- Cameras in the foyers, bars and stage door
- A 4G backup line for ticket sales

### Why this design

- Lighting and sound control run on a stage network with no Internet access and no route to the office: a show must not stop because of an office problem.
- Up to 250 people join the Wi-Fi at the interval, so the audience network is isolated, filtered, speed-limited and sized with a /23.
- The box office and every bar till take cards on one Payments VLAN.
- Twenty-four cameras cover the foyers, bars and stage door.
- A 4G backup line keeps the box office selling when the broadband fails.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| FortiGate 50G | FG-50G | 1 | FortiGuard bundle (UTP or Enterprise) |
| FortiSwitch 124F-FPOE | FS-124F-FPOE | 6 | Managed by FortiGate (FortiLink) |
| FortiAP 231G | FAP-231G | 25 | Managed by FortiGate |
| FortiGuard UTP bundle | FC-UTP | 1 | Per FortiGate, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 116 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Office and box office PCs (20), Staff laptops (15), Printers (3) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (15) |
| 40 | Guest | 10.1.40.0/23 | 10.1.40.1 | 10.1.40.100 to 10.1.41.250 | Audience (250) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Foyer and backstage screens (10) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Foyer and bar cameras (12), Stage door and backstage cameras (12), Recorder |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Box office and bar tills (6), Bar card readers (8) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Lighting and sound control (stage network) (12) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Lyric-Staff | 20 Corporate | WPA3-Personal | Off | None |
| Lyric-Pay | 80 Payments | WPA3-Personal | Off | None |
| Lyric-Audience | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 1 Gbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Office to CCTV recorder (HTTPS) |
| 3 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 4 | Block | VLAN 100 OT / machines | Internet | Any service | Block stage network to the Internet |
| 5 | Block | VLAN 100 OT / machines | Private networks | Any service | Block stage network to private networks |
| 6 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block screens to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| A show stopped by a fault on the office network | Stage network on its own VLAN; many theatres also give it separate switches |
| Bar card readers compromised | Payments VLAN blocked from private networks |
| Audience devices attacking each other or the theatre | Client isolation and DNS filtering on the audience network |
| Touring kit plugged into the house network | An agreed connection process, with visiting companies on their own VLAN for the run |

### As the business grows

Touring companies bring their own lighting and sound desks: plan a visiting company VLAN they can use without touching the house stage network.

The usual next steps for a business of this size (50 to 249 people):

- **Architecture:** Move to a core and access design: a core switch pair with an uplink from every floor switch, and consider routing between VLANs on a Layer 3 core with ACLs.
- **High availability:** Use a firewall pair, two Internet lines from different providers and redundant uplinks to the core.
- **Addressing:** Resize busy VLANs (a /23 or /22 for staff and guests) and keep a written IP plan for every site.

More in [As you grow](growing-your-network.md#medium-business).

## Meridian Insurance head office

*Large business: Insurer head office (240 staff). 240 staff, 2,400 m² over 3 floors. Internet: Two diverse 1 Gbps leased lines. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

Meridian Insurance runs a three-floor head office with 240 staff, a server room, and regional offices in Leeds and Bristol. Customers file claims through a web portal hosted in the server room. The regulator expects strong controls, the board wants no single point of failure at the Internet edge, and staff move between floors and meeting rooms all day.

### What the client needs

- A high-availability firewall pair and two diverse leased lines
- The customer portal in a DMZ: reachable from the Internet on HTTPS only, and able to reach only its database
- Regional offices over site-to-site VPN
- Staff Wi-Fi uses 802.1X Enterprise sign-in
- Larger subnets for 240 staff and their devices
- Trunks carry only the VLANs each switch needs

### Why this design

- A pair of next-generation firewalls in active-passive HA, fed by two leased lines on diverse routes, removes the single point of failure at the edge.
- The firewall routes every VLAN, acting as an internal segmentation firewall, so all east-west traffic is inspected. That is affordable because the NGFW class handles several gigabits with threat protection on.
- The customer portal sits in a DMZ: the Internet reaches it on HTTPS only, and it reaches only its database on SQL. A hacked web server cannot touch staff or file shares.
- A Layer 3 core pair aggregates three floor switches and a server switch over 10G fibre; floor trunks carry only the VLANs each floor needs.
- The staff VLAN is a /22 and the guest VLAN a /23, because 240 people with laptops and phones would not fit /24 pools.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (mid-range class) | NGFW-HA-M | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| Server and data centre switch (10G class) | DC-10G | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 3 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 12 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 119 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/22 | 10.1.20.1 | 10.1.20.100 to 10.1.23.250 | Floor 1 PCs (10), Floor 1 printers (2), Floor 2 PCs (10), Floor 2 printers (2), Floor 3 PCs (10), Floor 3 printers (2), Floor 1 laptops (75), Floor 2 laptops (75), Floor 3 laptops (75) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Floor 1 desk phones (16), Floor 2 desk phones (16), Floor 3 desk phones (16) |
| 40 | Guest | 10.1.40.0/23 | 10.1.40.1 | 10.1.40.100 to 10.1.41.250 | Floor 1 phones and visitors (45), Floor 2 phones and visitors (45), Floor 3 phones and visitors (45) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Door access controllers (3), Floor 1 meeting rooms (4), Floor 2 meeting rooms (4), Floor 3 meeting rooms (4) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | NVR, Floor 1 cameras (4), Floor 2 cameras (4), Floor 3 cameras (4) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Application and database servers (6) |
| 90 | DMZ (public servers) | 10.1.90.0/24 | 10.1.90.1 | 10.1.90.100 to 10.1.90.250 | Customer portal web server |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Meridian | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Meridian-Guest | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |
| Meridian-Rooms | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: Leased line 1 Gbps. Backup: Diverse leased line 1 Gbps. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.
- Leeds regional office (10.2.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Bristol regional office (10.3.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to application servers (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to file shares (SMB) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to meeting rooms |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Security team to NVR (HTTPS) |
| 6 | Allow | Internet | VLAN 90 DMZ (public servers) | HTTPS (443) | Internet to customer portal (HTTPS) |
| 7 | Allow | VLAN 90 DMZ (public servers) | VLAN 70 Servers | SQL Server (1433) | Customer portal to its database (SQL) |
| 8 | Allow | VLAN 20 Corporate | VPN sites | Any service | Staff to regional offices |
| 9 | Allow | VPN sites | VLAN 70 Servers | HTTPS (443) | Regional offices to application servers (HTTPS) |
| 10 | Allow | VPN sites | VLAN 70 Servers | File sharing, SMB (445) | Regional offices to file shares (SMB) |
| 11 | Block | VLAN 90 DMZ (public servers) | Private networks | Any service | Block DMZ to private networks |
| 12 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 13 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 14 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Web portal hacked and used to reach internal systems | DMZ blocked from every private network except the database on SQL |
| A failed firewall or leased line taking down head office and both regional offices | HA firewall pair and diverse leased lines |
| VPN appliance exploited before patching, as attackers did with SonicWall SSL VPNs (CVE-2024-40766) in 2024 and 2025 | Patch within 14 days, MFA on every VPN account, and no unused VPN profiles |
| Ransomware spreading across 240 devices | Default deny between VLANs, IPS in prevent mode, only the services each group needs |

### As the business grows

At several thousand users, the design becomes the campus model in Northgate University: routing moves to the core, with ACLs and firewalls at the edges.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## Harbour & Co store template

*Large business: Retail chain (25 stores). 18 staff, 600 m² over 1 floor. Internet: FTTP 300 Mbps + 4G backup. Kit: Cisco Meraki. Mission level: Advanced.*

Harbour & Co is a 25-store homeware chain. Head office wants one standard network design for every store, managed centrally, so a store can be opened or replaced from a template. This is store 14, used as the template. Tills and mobile card readers must pass PCI DSS, digital signage and music are managed by a marketing agency, the store keeps its own NVR, and customers get free Wi-Fi. Head office and the data centre are reached over SD-WAN.

### What the client needs

- One template that works for every store, using site number 14 here (10.14.x.x)
- A tunnel to head office and the data centre (10.1.0.0/16)
- Payments VLAN with Internet only, using point-to-point encrypted card terminals
- Card payments keep working when the fibre fails
- Head office security staff can view the store NVR over the VPN
- No more than four SSIDs

### Why this design

- The whole point is repeatability: every store gets the same VLAN IDs, SSIDs and rules, and only the site number changes (10.<store>.<vlan>.0/24).
- Point-to-point encrypted card terminals and cloud tills talk straight to the payment provider, so the Payments VLAN needs Internet only and nothing at head office is in its path.
- A 4G backup on every store keeps payments running through line faults, which are routine across 25 sites.
- Central management means a store can be replaced from the template by someone with no network knowledge.
- Signage and music are managed by an agency, so they get their own VLAN with Internet only.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| Meraki MX68 | MX68 | 1 | Meraki licence required (1, 3, 5 or 10 years) |
| Meraki MS130-48P | MS130-48P | 1 | Meraki licence required |
| Meraki CW9172I | CW9172I | 3 | Meraki licence required |
| Meraki licence (per device) | LIC | 5 | Required, choose 1, 3, 5 or 10 years |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 30 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.14.10.0/24 | 10.14.10.1 | 10.14.10.100 to 10.14.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.14.20.0/24 | 10.14.20.1 | 10.14.20.100 to 10.14.20.250 | Stock-check handhelds (6), Back office PCs (2), Manager laptops (2), Printers (2) |
| 40 | Guest | 10.14.40.0/24 | 10.14.40.1 | 10.14.40.100 to 10.14.40.250 | Customer Wi-Fi (60) |
| 50 | IoT / AV | 10.14.50.0/24 | 10.14.50.1 | 10.14.50.100 to 10.14.50.250 | Digital signage (6), Music and footfall counters (4) |
| 60 | CCTV | 10.14.60.0/24 | 10.14.60.1 | 10.14.60.100 to 10.14.60.250 | CCTV cameras (10), NVR |
| 80 | Payments | 10.14.80.0/24 | 10.14.80.1 | 10.14.80.100 to 10.14.80.250 | Tills (6), Mobile tills and card readers (6) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Harbour-Store | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Harbour-POS | 80 Payments | WPA3-Personal | Off | None |
| Harbour-Devices | 50 IoT / AV | WPA2-Personal | Off | None |
| Harbour-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: FTTP 300 Mbps. Backup: 4G backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.
- Head office and data centre (10.1.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VPN sites | HTTPS (443) | Store staff to head office (HTTPS) |
| 3 | Allow | VPN sites | VLAN 60 CCTV | HTTPS (443) | Head office security to store NVR (HTTPS) |
| 4 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Back office to NVR (HTTPS) |
| 5 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 6 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 7 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block IoT to private networks |
| 8 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| One store compromised and used to reach the other 24 | Stores reach head office only on HTTPS; payments never cross the VPN |
| PCI scope spreading to every system in the chain | Payments VLAN isolated from every private network, including the VPN, with P2PE terminals |
| An agency-managed signage player used as a way in | IoT VLAN with Internet only |
| Configuration drift between stores | One template, central management, changes made once and pushed everywhere |

### As the business grows

At 100 or more stores, add a second data centre tunnel for resilience and use the platform's monitoring to spot failing lines before staff notice.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## St Aldhelm's Private Hospital

*Large business: Private hospital with theatres and imaging. 450 staff, 9,000 m² over 4 floors. Internet: Two diverse 1 Gbps leased lines. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

St Aldhelm's is a 60-bed private hospital with four operating theatres, an imaging department and outpatient clinics. Clinicians use workstations on wheels, the electronic patient record and a PACS system for scans. Patient monitors and infusion pump docks connect to the network, and the building management system controls heating, ventilation and medical gas alarms. Patients and visitors expect Wi-Fi and TV in every room.

### What the client needs

- Routing on a Layer 3 core with ACLs between VLANs
- Medical devices reach the clinical servers only
- Building management and medical gas alarms isolated from everything
- Imaging workstations send scans to PACS over DICOM
- Patients and visitors on isolated, filtered Wi-Fi
- A firewall pair and two diverse leased lines

### Why this design

- At this size, routing between VLANs moves to a Layer 3 core pair with ACLs, so clinical traffic between departments does not have to pass through the firewall.
- Medical devices are permitted to the clinical servers and denied everything else, because many cannot run security software or be patched quickly.
- Building management and medical gas alarms cannot start connections to any other VLAN and have no Internet access.
- Imaging workstations send scans to PACS over DICOM across the core, and staff Wi-Fi uses Enterprise sign-in.
- A firewall pair and two diverse leased lines keep the Internet edge up through a single failure.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (mid-range class) | NGFW-HA-M | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 11 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 75 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 402 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/23 | 10.1.20.1 | 10.1.20.100 to 10.1.21.250 | Ground floor and outpatient PCs (30), Ward 1 PCs (30), Ward 2 PCs (30), Theatre and admin PCs (30), Imaging workstations (6), Workstations on wheels and staff laptops (100), Printers (8) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Ward and ground floor phones (40), Theatre and office phones (40) |
| 40 | Guest | 10.1.40.0/23 | 10.1.40.1 | 10.1.40.100 to 10.1.41.250 | Patients and visitors (300) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Patient room TVs (60) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Ground floor and car park cameras (20), Ward and corridor cameras (20), Recorders (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Patient record, PACS and application servers (8) |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Café and shop tills (3), Card readers (2) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Building management and medical gas alarms (20) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Ward patient monitors and pump docks (20), Theatre and recovery devices (20) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| StAldhelms | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| StAldhelms-Pay | 80 Payments | WPA3-Personal | Off | None |
| StAldhelms-TV | 50 IoT / AV | WPA2-Personal | Off | None |
| StAldhelms-Patients | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 1 Gbps. Backup: Diverse leased line 1 Gbps. Automatic failover between the lines.
- Core switch pair routes between VLANs, with 7 ACL entries; the firewall handles the Internet edge and the VPNs, with return routes to every VLAN.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 3 | Block | VLAN 100 OT / machines | Internet | Any service | Block building systems to the Internet |
| 4 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Ransomware stopping clinical systems | Segmentation by core ACLs, IPS at the edge and tested offline backups of the patient record |
| A medical device compromised and used to move around | Medical devices permitted to the clinical servers only |
| Building systems tampered with | Building systems VLAN denied everywhere, with no Internet access |
| Patient privacy breached over the patient Wi-Fi | Isolated patient Wi-Fi with client isolation and DNS filtering |

### As the business grows

A second hospital or clinic joins over SD-WAN; at that point a second core in another building and a disaster recovery site for the patient record come next.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## Fairfield Academy

*Large business: Secondary school and sixth form (1,400 pupils). 160 staff, 9,000 m² over 3 floors. Internet: Two 1 Gbps lines. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

Fairfield is an 11 to 18 academy with 1,400 pupils and 160 staff. Pupils in years 7 to 11 use school Chromebooks, sixth formers bring their own devices, and three IT suites are busy all day. Teachers cast to classroom displays, the canteen is cashless, and the site has door access throughout. The academy must meet the Department for Education's filtering and monitoring standards, and the safeguarding lead wants reports that name the pupil, not just a device.

### What the client needs

- Pupils sign in to Wi-Fi with their school accounts (Enterprise sign-in)
- Pupils reach the Internet and the school servers only, never staff, phones or cameras
- Web filtering on for every pupil device
- Teachers cast to classroom displays
- A pupil network big enough for 800 devices at once
- Routing on a Layer 3 core with ACLs

### Why this design

- Pupils sign in with their own school accounts (WPA2/WPA3-Enterprise), so filtering and monitoring reports name the pupil, not just a device.
- The pupil network is a /22 with room for 800 devices at once; core ACLs permit pupils to the school servers and deny everything else.
- Filtering is on for every network, and the DfE filtering and monitoring standards also expect monitoring and regular checks, which the safeguarding lead owns.
- Teachers cast to classroom displays, while pupils cannot reach them.
- Routing on a Layer 3 core keeps traffic between IT suites and servers off the firewall.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (mid-range class) | NGFW-HA-M | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 9 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 75 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 335 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/23 | 10.1.20.1 | 10.1.20.100 to 10.1.21.250 | Staff office PCs (40), Classroom teacher PCs (30), Staff laptops (120), Printers and copiers (10) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (40) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Visitors and contractors (60) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Classroom displays (70) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (30), Recorders (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Print, file and sync servers (4) |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Canteen tills (4) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Door access controllers (10) |
| 120 | Students / pupils | 10.1.120.0/22 | 10.1.120.1 | 10.1.120.100 to 10.1.123.250 | IT suite 1 PCs (30), IT suite 2 PCs (30), Library and sixth form PCs (30), Pupil Chromebooks (400), Sixth formers' own devices (300) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Fairfield-Pupils | 120 Students / pupils | WPA3-Enterprise (802.1X) | Off | None |
| Fairfield-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Fairfield-Displays | 50 IoT / AV | WPA2-Personal | Off | None |
| Fairfield-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: 1 Gbps line. Backup: 1 Gbps backup line. Automatic failover between the lines.
- Core switch pair routes between VLANs, with 7 ACL entries; the firewall handles the Internet edge and the VPNs, with return routes to every VLAN.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 3 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 4 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Pupils reaching staff systems or exam papers | Core ACLs that permit pupils to the school servers only |
| Harmful content reaching pupils | Filtering on every pupil device, with named sign-in and reports reviewed by the safeguarding lead |
| Sixth formers' own devices bringing malware | Personal devices on the pupil network, denied everything except the servers and the Internet |
| Canteen card data exposed | Canteen tills on a Payments VLAN denied from every other VLAN |

### As the business grows

A multi-academy trust connects each school to a shared hub over SD-WAN, with central filtering and one identity system for every pupil and member of staff.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## Harbourside Conference Centre

*Large business: Conference and exhibition centre. 120 staff, 8,000 m² over 2 floors. Internet: Two 10 Gbps leased lines. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

Harbourside hosts conferences, exhibitions and award dinners for up to 2,500 people. At a busy event, 1,500 delegate devices join the Wi-Fi at once, 40 exhibitor stands need wired connections, and the AV team streams keynotes to remote audiences. The catering and bars take cards across the building, and organisers judge the venue on how well the Wi-Fi copes during the keynote.

### What the client needs

- Delegate Wi-Fi for 1,500 devices at once, isolated and filtered
- Exhibitor stands on their own network with Internet access only
- AV and streaming kit kept away from the office
- Catering and bar payments on one Payments VLAN
- Two 10 Gbps lines and a firewall pair sized for the load

### Why this design

- Delegate Wi-Fi is designed for capacity, not just coverage: 1,500 devices need many access points, a /21 address pool and short DHCP leases.
- Exhibitor stands get their own VLAN with Internet access only, denied from every other network on the core.
- AV kit and streaming encoders sit on the IoT VLAN, away from the office.
- Catering and bars share a Payments VLAN denied from every other VLAN.
- Two 10 Gbps lines and a firewall pair sized for thousands of sessions keep a keynote livestream running.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (campus class) | NGFW-HA-L | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 7 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 67 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 243 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Staff and event team laptops (60), Office PCs (20), Printers (4) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Phones (20) |
| 40 | Guest | 10.1.40.0/21 | 10.1.40.1 | 10.1.40.100 to 10.1.47.250 | Delegates (1500) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Room displays and signage (30), Projectors and streaming encoders (12) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (30), Recorders (2) |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Catering and bar tills (8), Card readers (10) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Exhibitor stand connections (40), Registration kiosks (10) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Harbourside-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Harbourside-Pay | 80 Payments | WPA3-Personal | Off | None |
| Harbourside-Events | 40 Guest | WPA2/WPA3-Personal | On | 10 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 10 Gbps. Backup: Diverse leased line 10 Gbps. Automatic failover between the lines.
- Core switch pair routes between VLANs, with 5 ACL entries; the firewall handles the Internet edge and the VPNs, with return routes to every VLAN.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 3 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 4 | Block | VLAN 110 Operations devices | Private networks | Any service | Block exhibitors to private networks |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| The Wi-Fi collapsing during the keynote | Capacity planning, enough access points in each room and per-device speed limits |
| Exhibitors attacking each other or the venue | Exhibitor VLAN denied from every other network |
| A fake "free conference Wi-Fi" hotspot (evil twin) | Publish the official network name and watch for rogue access points |
| Card data stolen at the bars | Payments VLAN denied from every other VLAN |

### As the business grows

Big events often want their own branded network and reserved bandwidth: plan a per-event SSID template and a booking process for exhibitors' connections.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## Glenmore Hotel and Spa

*Large business: Resort hotel with spa, restaurants and events. 300 staff, 9,000 m² over 4 floors. Internet: Leased line 1 Gbps + FTTP backup. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

Glenmore is a 180-room resort hotel with a spa, two restaurants, a bar, conference rooms and a leisure pool. Guests expect fast Wi-Fi in every room and stream to the room TVs, housekeeping and service staff use handsets, and the building management system runs the heating and pool plant. Restaurants, the bar and the spa all take cards, and door locks are managed through lock gateways.

### What the client needs

- Guest Wi-Fi for 480 devices at once, isolated and filtered
- Room TVs on their own network
- Door lock gateways reachable only from staff devices
- Building management with no Internet access
- Restaurant, bar and spa payments on one Payments VLAN
- A firewall pair and a backup line

### Why this design

- Guests treat the Wi-Fi as essential, so it gets its own /22, client isolation, filtering and a generous speed limit.
- Room TVs are on their own VLAN, sized as a /23 for 180 rooms.
- Door lock gateways sit on an Operations VLAN that only staff devices reach.
- Building management for the heating and pool plant has no Internet access and no route to anything else.
- A core switch pair links the access switches on each floor, and a firewall pair with a backup line keeps the hotel online.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (mid-range class) | NGFW-HA-M | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 11 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 75 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 417 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/24 | 10.1.20.1 | 10.1.20.100 to 10.1.20.250 | Front desk, office and spa PCs (30), Staff laptops (40), Housekeeping and service handsets (30), Printers (6) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Staff phones (40) |
| 40 | Guest | 10.1.40.0/22 | 10.1.40.1 | 10.1.40.100 to 10.1.43.250 | Hotel guests (180 rooms) (360), Spa, restaurant and event guests (120) |
| 50 | IoT / AV | 10.1.50.0/23 | 10.1.50.1 | 10.1.50.100 to 10.1.51.250 | Room TVs, floor 1 (45), Room TVs, floor 2 (45), Room TVs, floor 3 (45), Room TVs, floor 4 (45) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (40), Recorders (2) |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Restaurant, bar and spa tills (12), Card readers (10) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Building management (heating and pool plant) (20) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Door lock gateways (12) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Glenmore-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Glenmore-Pay | 80 Payments | WPA3-Personal | Off | None |
| Glenmore-Guest | 40 Guest | WPA2/WPA3-Personal | On | 20 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 1 Gbps. Backup: FTTP 900 Mbps backup. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Front desk to door lock gateways (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Security office to recorders (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 100 OT / machines | Internet | Any service | Block building management to the Internet |
| 6 | Block | VLAN 100 OT / machines | Private networks | Any service | Block building management to private networks |
| 7 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 8 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block room TVs to private networks |
| 9 | Block | VLAN 110 Operations devices | Private networks | Any service | Block lock gateways to private networks |
| 10 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Card data stolen from a restaurant or spa till | Payments VLAN blocked from private networks |
| A guest device attacking other guests | Client isolation and DNS filtering on the guest network |
| Door locks tampered with through the network | Lock gateways reachable only from staff devices |
| Pool plant or heating tampered with | Building management on a machine VLAN with no Internet access |

### As the business grows

A hotel group standardises this design and adds central management, with guest Wi-Fi sign-in tied to the booking system at every property.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## Northgate University

*Enterprise business: University campus (one faculty and the library). 180 staff, 12,000 m² over 4 floors. Internet: Janet 10 Gbps + resilient link. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

Northgate University is redesigning its network building by building. This brief covers the Faculty of Science and the library: 1,100 student devices at peak, 180 staff, teaching labs, lab instruments, staff phones and library gates. Students and visiting academics use eduroam. The campus connects to Janet, the UK research and education network, and to a city centre campus over a VPN. East-west traffic between buildings is heavy, so routing moves to a Layer 3 core.

### What the client needs

- Routing on a Layer 3 core switch pair, with ACLs between VLANs and the firewall at the Internet edge
- Students on eduroam (WPA2/WPA3-Enterprise) in a large student VLAN
- Students reach the research and print servers only, never staff, voice, CCTV or lab instruments
- Lab instruments and building sensors cannot start connections to anything
- Enough access points for about 1,300 wireless devices
- A tunnel to the city centre campus

### Why this design

- At this scale, routing between VLANs moves to a Layer 3 core pair, because thousands of devices moving files between buildings would swamp a firewall. ACLs on the core enforce who can talk to whom.
- The firewall pair sits at the Internet edge and the VPN, inspecting everything that leaves or enters the campus.
- eduroam uses WPA2/WPA3-Enterprise, so students and visiting academics sign in with their own institution's account.
- The student VLAN is a /21 (over 2,000 addresses). Real campuses split students by building to keep broadcast domains smaller; the lab models one large VLAN to keep the canvas readable.
- AP groups of 20 and 18 keep about 35 devices per access point at peak, the upper limit for good performance.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (campus class) | NGFW-HA-L | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| Server and data centre switch (10G class) | DC-10G | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 3 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 38 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 123 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/23 | 10.1.20.1 | 10.1.20.100 to 10.1.21.250 | Staff PCs (10), Staff printers (2), Staff laptops (120) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Staff desk phones (16) |
| 40 | Guest | 10.1.40.0/24 | 10.1.40.1 | 10.1.40.100 to 10.1.40.250 | Visitors and events (60) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Lab instruments (8), Library gates (4), Building sensors (30) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | NVR, Science block cameras (6), Library cameras (6) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Research and print servers (4) |
| 120 | Students / pupils | 10.1.120.0/21 | 10.1.120.1 | 10.1.120.100 to 10.1.127.250 | Teaching lab PCs (16), Library PCs (12), Students in the science block (600), Students in the library (500) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| eduroam | 120 Students / pupils | WPA3-Enterprise (802.1X) | Off | None |
| Northgate-Staff | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Northgate-Guest | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |
| Northgate-IoT | 50 IoT / AV | WPA2-Personal | Off | None |

### Internet, routing and other sites

- Primary: Janet 10 Gbps. Backup: Janet resilient link. Automatic failover between the lines.
- Core switch pair routes between VLANs, with 5 ACL entries; the firewall handles the Internet edge and the VPNs, with return routes to every VLAN.
- City centre campus (10.2.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VPN sites | Any service | Staff to city centre campus |
| 3 | Allow | VPN sites | VLAN 70 Servers | HTTPS (443) | City centre campus to research servers (HTTPS) |
| 4 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 5 | Block | VLAN 40 Guest | Private networks | Any service | Block Guest to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Students reaching staff systems or exam papers | Core ACLs: students permitted to the research and print servers only, denied everything else |
| Lab instruments running old software being compromised | IoT VLAN denied from starting connections to any other VLAN |
| Inter-VLAN traffic never inspected | Deny ACLs on the core for untrusted VLANs, and the firewall inspects everything at the edge |
| Rogue access points in student areas | Wireless intrusion prevention on the enterprise Wi-Fi platform, and unused ports disabled |

### As the business grows

The full campus repeats this building block per faculty, with a distribution layer per building and a second core in another building for resilience.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

## Brackenford Borough Council

*Enterprise business: Local council: civic centre and six sites. 1200 staff, 10,000 m² over 4 floors. Internet: Two diverse 1 Gbps leased lines. Kit: Enterprise reference (vendor-neutral). Mission level: Advanced.*

Brackenford Borough Council runs its services from a four-floor civic centre with 700 desks, plus two libraries, two depots, a leisure centre and a register office. Most staff work hybrid on laptops. The civic centre has a customer service hall with public access PCs, public Wi-Fi and payment terminals, and the council hosts some public web services itself. Its auditors and insurer expect strong segmentation and a tested recovery plan.

### What the client needs

- Six sites connected to the civic centre over site-to-site VPN
- Public web services in a DMZ, reachable from the Internet on HTTPS only and able to reach only their database
- Public access PCs and public Wi-Fi isolated from council systems
- Building management and door access on their own networks
- Staff Wi-Fi with Enterprise sign-in
- A firewall pair and two diverse leased lines

### Why this design

- Each of the six sites has its own /16 and a VPN tunnel to the civic centre, where the firewall pair inspects traffic between sites.
- Public web services sit in a DMZ: reachable from the Internet on HTTPS, able to reach only their database over SQL, and blocked from everything else.
- Public access PCs and public Wi-Fi share the guest network, isolated and filtered, so a member of the public can never reach a council system.
- Building management and door access have their own VLANs, reachable only from staff devices.
- A core switch pair connects the floor switches, the staff network is a /22 for 700 desks and 500 laptops, and staff Wi-Fi uses Enterprise sign-in.

### Recommended kit

| Item | Code | Qty | Notes |
| --- | --- | --- | --- |
| NGFW high-availability pair (mid-range class) | NGFW-HA-M | 1 | Security subscription for each unit in the pair |
| Layer 3 core switch pair (aggregation class) | CORE-L3 | 1 |  |
| 48-port PoE+ access switch (enterprise class) | ACC-48P | 12 |  |
| Enterprise Wi-Fi 7 access point (tri-band class) | AP-W7-ENT | 84 |  |
| NGFW security subscription (each unit of the HA pair) | SEC | 2 | Vendor-specific, annual |
| Line-interactive UPS for network kit | UPS | 1 | Size to firewall, switches and PoE load |

Plus about 440 Cat6 cable runs, patch leads and a UPS.

### Networks (VLANs) and addressing

| VLAN | Name | Subnet | Gateway | DHCP range | What is on it |
| --- | --- | --- | --- | --- | --- |
| 10 | Management | 10.1.10.0/24 | 10.1.10.1 | 10.1.10.100 to 10.1.10.250 | Firewall, switches and access points |
| 20 | Corporate | 10.1.20.0/22 | 10.1.20.1 | 10.1.20.100 to 10.1.23.250 | Ground floor PCs (40), First floor PCs (40), Second floor PCs (40), Third floor PCs (40), Staff laptops (hybrid) (500), Printers (12) |
| 30 | Voice | 10.1.30.0/24 | 10.1.30.1 | 10.1.30.100 to 10.1.30.250 | Customer service phones (40), Office phones (40) |
| 40 | Guest | 10.1.40.0/23 | 10.1.40.1 | 10.1.40.100 to 10.1.41.250 | Public access PCs (20), Public and visitor Wi-Fi (150) |
| 50 | IoT / AV | 10.1.50.0/24 | 10.1.50.1 | 10.1.50.100 to 10.1.50.250 | Meeting room displays (20) |
| 60 | CCTV | 10.1.60.0/24 | 10.1.60.1 | 10.1.60.100 to 10.1.60.250 | Cameras (30), Recorders (2) |
| 70 | Servers | 10.1.70.0/24 | 10.1.70.1 | 10.1.70.100 to 10.1.70.250 | Application, file and print servers (10) |
| 80 | Payments | 10.1.80.0/24 | 10.1.80.1 | 10.1.80.100 to 10.1.80.250 | Customer service payment terminals (4) |
| 90 | DMZ (public servers) | 10.1.90.0/24 | 10.1.90.1 | 10.1.90.100 to 10.1.90.250 | Public web services (2) |
| 100 | OT / machines | 10.1.100.0/24 | 10.1.100.1 | 10.1.100.100 to 10.1.100.250 | Building management (20) |
| 110 | Operations devices | 10.1.110.0/24 | 10.1.110.1 | 10.1.110.100 to 10.1.110.250 | Door access controllers (16) |

### Wi-Fi

| SSID | VLAN | Security | Client isolation | Speed limit |
| --- | --- | --- | --- | --- |
| Brackenford | 20 Corporate | WPA3-Enterprise (802.1X) | Off | None |
| Brackenford-Rooms | 50 IoT / AV | WPA2-Personal | Off | None |
| Brackenford-Public | 40 Guest | WPA2/WPA3-Personal | On | 5 Mbps per device |

### Internet, routing and other sites

- Primary: Leased line 1 Gbps. Backup: Diverse leased line 1 Gbps. Automatic failover between the lines.
- The firewall routes between every VLAN, so all traffic between networks is inspected.
- Central Library (10.2.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Northfield Library (10.3.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Highways Depot (10.4.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Waste and Recycling Depot (10.5.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Brackenford Leisure Centre (10.6.0.0/16) over a site-to-site VPN, with a static route through the tunnel.
- Register Office (10.7.0.0/16) over a site-to-site VPN, with a static route through the tunnel.

### Firewall rules (read from the top, first match wins)

| # | Action | From | To | Service | Rule |
| --- | --- | --- | --- | --- | --- |
| 1 | Allow | VLAN 10 Management | Any | Any service | Admin access from Management |
| 2 | Allow | VLAN 20 Corporate | VLAN 70 Servers | HTTPS (443) | Staff to application servers (HTTPS) |
| 3 | Allow | VLAN 20 Corporate | VLAN 70 Servers | File sharing, SMB (445) | Staff to file shares (SMB) |
| 4 | Allow | VLAN 20 Corporate | VLAN 50 IoT / AV | Screen casting (7000) | Staff cast to meeting room displays |
| 5 | Allow | VLAN 20 Corporate | VLAN 60 CCTV | HTTPS (443) | Security office to recorders (HTTPS) |
| 6 | Allow | VLAN 20 Corporate | VLAN 100 OT / machines | HTTPS (443) | Facilities to building management (HTTPS) |
| 7 | Allow | VLAN 20 Corporate | VLAN 110 Operations devices | HTTPS (443) | Facilities to door access (HTTPS) |
| 8 | Allow | Internet | VLAN 90 DMZ (public servers) | HTTPS (443) | Internet to public web services (HTTPS) |
| 9 | Allow | VLAN 90 DMZ (public servers) | VLAN 70 Servers | SQL Server (1433) | Public web services to their database (SQL) |
| 10 | Allow | VLAN 20 Corporate | VPN sites | Any service | Staff to other council sites |
| 11 | Allow | VPN sites | VLAN 70 Servers | HTTPS (443) | Sites to application servers (HTTPS) |
| 12 | Allow | VPN sites | VLAN 70 Servers | File sharing, SMB (445) | Sites to file shares (SMB) |
| 13 | Block | VLAN 90 DMZ (public servers) | Private networks | Any service | Block DMZ to private networks |
| 14 | Block | VLAN 60 CCTV | Internet | Any service | Block CCTV to Internet |
| 15 | Block | VLAN 100 OT / machines | Internet | Any service | Block building management to the Internet |
| 16 | Block | VLAN 100 OT / machines | Private networks | Any service | Block building management to private networks |
| 17 | Block | VLAN 110 Operations devices | Private networks | Any service | Block door access to private networks |
| 18 | Block | VLAN 80 Payments | Private networks | Any service | Block Payments to private networks |
| 19 | Block | VLAN 50 IoT / AV | Private networks | Any service | Block displays to private networks |
| 20 | Block | VLAN 40 Guest | Private networks | Any service | Block public network to private networks |

Default between VLANs: block. Firewall admin: Management VLAN only. IPS: prevent. DNS filtering: on. Anything not allowed above is blocked.

### Security risks and how this design handles them

| Risk | How this design handles it |
| --- | --- |
| Ransomware spreading from one site to all of them | Sites reach only the servers they need, and the firewall inspects traffic between sites |
| A public web service compromised and used as a way in | DMZ blocked from private networks except its database over SQL |
| Members of the public reaching council systems | Public PCs and Wi-Fi on the guest network, blocked from private networks |
| Phishing leading to stolen staff accounts | MFA, DNS filtering and IPS, with Enterprise sign-in on staff Wi-Fi |

### As the business grows

Moving the public web services to a hosted platform removes the DMZ; more sites would justify SD-WAN and central firewall management.

The usual next steps for a business of this size (250 people or more, or many sites):

- **Standards:** Agree one design for each type of site (office, store, warehouse) and roll it out from templates.
- **WAN:** Move multi-site connections to SD-WAN, and connect cloud networks (VPCs and VNets) over private links or VPNs.
- **Security:** Adopt zero trust: ZTNA instead of broad VPNs, micro-segmentation, network access control and a security operations function.

More in [As you grow](growing-your-network.md#large-and-multi-site).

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
