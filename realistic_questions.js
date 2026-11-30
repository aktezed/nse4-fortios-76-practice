// Original scenario-based questions calibrated to Fortinet NSE 4 - FortiOS 7.6 Administrator (NSE4_FGT_AD-7.6) difficulty
// Covers all 16 curriculum domains (4 questions per domain = 64 questions total)
const REALISTIC_EXAM_QUESTIONS = [
  {
    "id": "RQ1",
    "number": 1,
    "displayIndex": 1,
    "domain": "14 - Diagnostics & Troubleshooting",
    "prompt": "An administrator runs `diagnose debug flow` while troubleshooting why a host (10.20.1.50) cannot reach 172.16.10.20 on TCP port 443. The FortiGate outputs the following trace:\n\n```text\nid=65308 trace_id=12 func=print_pkt_detail line=5904 msg=\"vd-root:0 received a packet(proto=6, 10.20.1.50:54122->172.16.10.20:443) tun_id=0.0.0.0 from port2. flag [S], seq 1928371, ack 0, win 64240\"\nid=65308 trace_id=12 func=init_ip_session_common line=6093 msg=\"allocate a new session-0004a1b2\"\nid=65308 trace_id=12 func=vf_ip_route_input_common line=2611 msg=\"find a route: flag=80000000 gw-172.16.10.20 via root\"\nid=65308 trace_id=12 func=fw_local_in_handler line=615 msg=\"iprope_in_check() check failed on policy 0, drop\"\n```\n\nWhat is the cause of the packet drop?",
    "options": [
      {
        "id": "A",
        "text": "No forward firewall policy matches traffic from port2 to the destination interface, so it hits the implicit deny rule (Policy ID 0)."
      },
      {
        "id": "B",
        "text": "Reverse Path Forwarding (RPF) failed on port2 for source IP 10.20.1.50."
      },
      {
        "id": "C",
        "text": "The destination IP 172.16.10.20 belongs to the FortiGate itself, and the traffic is rejected during local-in processing (such as interface allowaccess or a local-in policy)."
      },
      {
        "id": "D",
        "text": "FortiGate does not have a route to 172.16.10.20 in the FIB, causing a routing lookup failure."
      }
    ],
    "correct": ["C"],
    "explanation": "The route line 'flag=80000000 gw-172.16.10.20 via root' and function 'fw_local_in_handler' show that the destination IP is local to the FortiGate (local-in traffic), not forwarded transit traffic. The message 'iprope_in_check() check failed on policy 0, drop' means local-in access (interface allowaccess, management services, or a local-in policy) denied the connection.",
    "learnMore": "FortiOS 7.6 Administration Guide - Debugging the packet flow (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/54688/debugging-the-packet-flow)",
    "images": []
  },
  {
    "id": "RQ2",
    "number": 2,
    "displayIndex": 2,
    "domain": "04 - Routing",
    "prompt": "Refer to the following output from `get router info routing-table database` on a FortiGate:\n\n```text\nS *> 0.0.0.0/0 [10/0] via 203.0.113.1, port1\nS *> 10.50.0.0/16 [10/0] via 192.168.10.1, port2\nS    10.50.0.0/16 [20/0] via 192.168.20.1, port3\nS *> 10.50.20.0/24 [10/0] via 192.168.30.1, port4\n```\n\nWhich two statements about Reverse Path Forwarding (RPF) are correct? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "A packet with source IP 10.50.20.5 arriving on port2 is allowed when strict RPF is disabled (feasible-path RPF)."
      },
      {
        "id": "B",
        "text": "A packet with source IP 10.50.1.5 arriving on port3 is allowed when strict RPF is disabled (feasible-path RPF)."
      },
      {
        "id": "C",
        "text": "A packet with source IP 10.50.20.5 arriving on port2 is allowed when strict RPF is enabled."
      },
      {
        "id": "D",
        "text": "A packet with source IP 10.50.1.5 arriving on port1 is dropped when strict RPF is enabled."
      }
    ],
    "correct": ["A", "D"],
    "explanation": "Feasible-path RPF (strict RPF disabled) accepts a packet if at least one active route ('*>') in the routing table matches the source IP via the receiving interface: 10.50.0.0/16 via port2 is active, so 10.50.20.5 on port2 passes. The route via port3 has AD 20 and is NOT active in the FIB, so 10.50.1.5 on port3 fails. Strict RPF requires the single best (longest-prefix) active route to match the receiving interface: for 10.50.20.5 the best route is 10.50.20.0/24 via port4 (so port2 fails strict RPF), and for 10.50.1.5 the best route is 10.50.0.0/16 via port2 (so port1 is dropped under strict RPF).",
    "learnMore": "FortiOS 7.6 Administration Guide - Reverse Path Forwarding (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/139692/routing-concepts)",
    "images": []
  },
  {
    "id": "RQ3",
    "number": 3,
    "displayIndex": 3,
    "domain": "03 - Firewall Policies & NAT",
    "prompt": "An administrator enables Central NAT (`set central-nat enable` under `config system settings`) on a FortiGate. The configuration includes:\n\n```text\nFirewall Policy ID 1: Incoming port1 (LAN) -> Outgoing port2 (WAN), Source 10.10.1.0/24, Destination all, Service ALL, Action ACCEPT\nCentral SNAT Rule ID 1: Incoming port1 -> Outgoing port2, Source 10.10.2.0/24, NAT IP Pool 203.0.113.100\n```\n\nNo other Central SNAT rules exist. What happens when a workstation with IP `10.10.1.25` sends HTTPS traffic to `8.8.8.8`?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate drops the traffic because no Central SNAT rule matches 10.10.1.0/24."
      },
      {
        "id": "B",
        "text": "FortiGate forwards the traffic out of port2 with its original private source IP 10.10.1.25 (un-NATted)."
      },
      {
        "id": "C",
        "text": "FortiGate automatically falls back to masquerading the source IP using the port2 outgoing interface IP address."
      },
      {
        "id": "D",
        "text": "FortiGate rejects the firewall policy configuration until a matching Central SNAT rule is created."
      }
    ],
    "correct": ["B"],
    "explanation": "When Central NAT is enabled, NAT is decoupled from firewall policies. If a packet is permitted by a firewall policy but does not match any rule in the Central SNAT table, FortiGate still forwards the traffic using its original source IP address without performing SNAT.",
    "learnMore": "FortiOS 7.6 Administration Guide - Central SNAT (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/614873/central-snat)",
    "images": []
  },
  {
    "id": "RQ4",
    "number": 4,
    "displayIndex": 4,
    "domain": "07 - Certificate Operations",
    "prompt": "A firewall policy is configured in **Flow-based** inspection mode with the following security profiles:\n- SSL/SSH Inspection: `certificate-inspection`\n- Web Filter (Flow-based): FortiGuard Category `Social Networking` = **Block**; Static URL Filter `*.example-social.com/games/*` (Wildcard) = **Exempt**\n\nWhen a user navigates to `https://www.example-social.com/games/play.html`, FortiGate displays a FortiGuard block page. What is the root cause?",
    "options": [
      {
        "id": "A",
        "text": "The Static URL Filter action must be changed from Exempt to Allow so that it overrides FortiGuard category filtering."
      },
      {
        "id": "B",
        "text": "With certificate-inspection, FortiGate inspects only the TLS handshake (SNI/certificate domain) and cannot read the encrypted HTTPS URI path /games/play.html."
      },
      {
        "id": "C",
        "text": "Wildcard URL filter entries are ignored unless the firewall policy uses Proxy-based inspection mode."
      },
      {
        "id": "D",
        "text": "FortiGuard Category Based Filters are always evaluated before Static URL Filters in Flow-based mode."
      }
    ],
    "correct": ["B"],
    "explanation": "Static URL Filters are evaluated before FortiGuard categories, and Exempt bypasses category blocking. However, with Certificate Inspection, FortiGate only sees the domain/FQDN in the TLS SNI and server certificate—the HTTP URI path (/games/play.html) remains encrypted. Because the wildcard rule requires matching '/games/*', it never matches, and FortiGate blocks 'www.example-social.com' under Social Networking. Full Deep SSL Inspection is required to filter HTTPS sub-paths.",
    "learnMore": "FortiOS 7.6 Administration Guide - SSL & SSH Inspection (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/47888/ssl-ssh-inspection)",
    "images": []
  },
  {
    "id": "RQ5",
    "number": 5,
    "displayIndex": 5,
    "domain": "06 - Fortinet Single Sign-On (FSSO)",
    "prompt": "An administrator deploys FSSO in **DC Agent Mode**. The Collector Agent logs show active user logon sessions from all Domain Controllers, **but** `diagnose debug authd fsso list` on the FortiGate returns empty output.\n\nWhich two troubleshooting steps directly address this symptom? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "Verify that TCP port 8000 is allowed between the Collector Agent server and the FortiGate."
      },
      {
        "id": "B",
        "text": "Verify that UDP ports 139 and 445 are open directly from the FortiGate to the Domain Controllers."
      },
      {
        "id": "C",
        "text": "Verify that the Group Filter configuration includes the AD groups referenced in FortiGate firewall policies."
      },
      {
        "id": "D",
        "text": "Verify that dcagent.dll is installed on the Collector Agent server rather than on the Domain Controllers."
      }
    ],
    "correct": ["A", "C"],
    "explanation": "If the Collector Agent already sees user logon sessions, DC Agent-to-Collector communication is working (dcagent.dll runs on Domain Controllers, not the Collector Agent). For FortiGate to receive those sessions, TCP port 8000 (default Collector-to-FortiGate communication port) must be open, and the AD groups referenced in FortiGate policies must be included in the FSSO Group Filter.",
    "learnMore": "FortiOS 7.6 Administration Guide - FSSO (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/450337/fsso)",
    "images": []
  },
  {
    "id": "RQ6",
    "number": 6,
    "displayIndex": 6,
    "domain": "13 - High Availability (HA)",
    "prompt": "Two FortiGate units (`FGT-A` and `FGT-B`) are configured in an **Active-Passive FGCP HA cluster** with default timers (`ha-uptime-diff-margin` = 300 seconds):\n\n```text\nFGT-A: monitored port1=UP, port2=UP | override=disable | uptime=45,200s | priority=150 | serial=FG100FTK20001001\nFGT-B: monitored port1=UP, port2=UP | override=disable | uptime=45,000s | priority=200 | serial=FG100FTK20000900\n```\n\nAssuming both units join the cluster simultaneously, which unit is elected as **Primary**, and why?",
    "options": [
      {
        "id": "A",
        "text": "FGT-A, because override is disabled and FGT-A has a higher system uptime."
      },
      {
        "id": "B",
        "text": "FGT-A, because override is disabled, priority is ignored, and FGT-A has the higher serial number."
      },
      {
        "id": "C",
        "text": "FGT-B, because the uptime difference (200 seconds) is less than the 300-second ha-uptime-diff-margin, so election proceeds to priority (200 > 150)."
      },
      {
        "id": "D",
        "text": "FGT-B, because FGCP always evaluates priority before system uptime."
      }
    ],
    "correct": ["C"],
    "explanation": "With override disabled, FGCP evaluates: (1) connected monitored interfaces (tied: 2 vs 2), (2) system uptime, (3) priority, (4) serial number. However, uptime only wins if one unit's uptime exceeds the other by more than ha-uptime-diff-margin (default 300 seconds). Since 45,200 - 45,000 = 200 seconds (< 300s), uptime is considered tied, so election moves to priority where FGT-B (200) beats FGT-A (150).",
    "learnMore": "FortiOS 7.6 Administration Guide - FGCP Primary unit selection (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/942388/ha-failover)",
    "images": []
  },
  {
    "id": "RQ7",
    "number": 7,
    "displayIndex": 7,
    "domain": "12 - SD-WAN Configuration",
    "prompt": "An administrator configures an SD-WAN rule using the **Lowest Cost (SLA)** strategy (`mode sla`) with a Performance SLA target of:\n- Latency <= 20 ms\n- Jitter <= 4 ms\n- Packet Loss <= 1%\n\nCurrent live measurements for the three SD-WAN members are:\n\n```text\nport1: cost=10 | latency=15 ms | jitter=3 ms | loss=0%\nport2: cost=5  | latency=25 ms | jitter=2 ms | loss=0%\nport3: cost=1  | latency=18 ms | jitter=6 ms | loss=0%\n```\n\nWhich SD-WAN member will FortiGate select for traffic matching this rule?",
    "options": [
      {
        "id": "A",
        "text": "port3, because it has the lowest administrative cost (1) and meets two of the three SLA metrics."
      },
      {
        "id": "B",
        "text": "port2, because cost 5 is lower than port1's cost 10 and packet loss is 0%."
      },
      {
        "id": "C",
        "text": "port1, because it is the only member meeting all configured SLA thresholds."
      },
      {
        "id": "D",
        "text": "Traffic will be load-balanced across port1 and port3 because port2 exceeds the latency threshold."
      }
    ],
    "correct": ["C"],
    "explanation": "In Lowest Cost (SLA) mode, an SD-WAN member is eligible only if ALL enabled SLA metrics stay within their thresholds. port2 fails latency (25 ms > 20 ms) and port3 fails jitter (6 ms > 4 ms). Only port1 meets all three thresholds, so FortiGate selects port1 despite its higher cost.",
    "learnMore": "FortiOS 7.6 Administration Guide - SD-WAN Lowest Cost (SLA) (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/213939/lowest-cost-sla)",
    "images": []
  },
  {
    "id": "RQ8",
    "number": 8,
    "displayIndex": 8,
    "domain": "11 - IPsec VPN",
    "prompt": "A route-based IPsec VPN is configured between `HQ-FGT` and `Branch-FGT`. On `HQ-FGT`, `diagnose vpn ike gateway list` shows Phase 1 is **established**, but Phase 2 fails to come up. Review of the Phase 2 configuration shows:\n\n```text\nHQ-FGT Phase 2:     Local 10.10.0.0/16  | Remote 10.20.0.0/16\nBranch-FGT Phase 2: Local 10.20.1.0/24  | Remote 10.10.0.0/16\n```\n\nAll Phase 2 encryption, authentication, and PFS settings match. What is the cause and valid resolution?",
    "options": [
      {
        "id": "A",
        "text": "Phase 2 Quick Mode traffic selectors must match symmetrically; align the subnets on both peers (or use 0.0.0.0/0 selectors on both sides and enforce allowed subnets via firewall policies and static routes)."
      },
      {
        "id": "B",
        "text": "Phase 1 must be changed from Main Mode to Aggressive Mode to allow asymmetric subnet masks."
      },
      {
        "id": "C",
        "text": "Branch-FGT must disable net-device on the tunnel interface so FortiGate auto-summarizes 10.20.1.0/24 into 10.20.0.0/16."
      },
      {
        "id": "D",
        "text": "Dead Peer Detection (DPD) is set to on-demand, preventing Phase 2 SAs from negotiating until bidirectional traffic triggers them."
      }
    ],
    "correct": ["A"],
    "explanation": "Phase 2 Quick Mode traffic selectors (local/remote subnets) must be exact mirror images between peers unless using wildcard 0.0.0.0/0 selectors (best practice for route-based VPNs, where routing and firewall policies control allowed traffic). Here, HQ expects 10.20.0.0/16 while Branch proposes 10.20.1.0/24.",
    "learnMore": "FortiOS 7.6 Administration Guide - IPsec VPN troubleshooting (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/284266/troubleshooting-ipsec-vpn)",
    "images": []
  },
  {
    "id": "RQ9",
    "number": 9,
    "displayIndex": 9,
    "domain": "08 - Antivirus",
    "prompt": "A FortiGate appliance reaches **88% memory utilization** (crossing the default red conserve mode threshold) while running with default global settings (`set av-failopen pass`). Two sessions exist at that moment:\n1. **Session 1:** An already-established HTTP file download currently being scanned by a **proxy-based** Antivirus profile.\n2. **Session 2:** A newly initiated HTTP download matching a firewall policy with a **proxy-based** Antivirus profile.\n\nHow does FortiGate handle both sessions?",
    "options": [
      {
        "id": "A",
        "text": "Both Session 1 and Session 2 are immediately dropped to reclaim memory."
      },
      {
        "id": "B",
        "text": "Session 1 continues to be processed, while Session 2 bypasses the Antivirus proxy without scanning and is allowed to pass."
      },
      {
        "id": "C",
        "text": "Session 1 bypasses remaining Antivirus scanning, while Session 2 is blocked by av-failopen."
      },
      {
        "id": "D",
        "text": "FortiGate automatically converts both Session 1 and Session 2 from proxy-based scanning to flow-based scanning."
      }
    ],
    "correct": ["B"],
    "explanation": "When FortiGate enters memory conserve mode (red threshold, default 88%), existing active sessions continue to be processed. For NEW sessions requiring proxy-based AV scanning, default 'set av-failopen pass' causes FortiGate to bypass the AV proxy and allow the traffic through un-scanned (whereas 'off' would drop new proxy-scanned sessions).",
    "learnMore": "FortiOS 7.6 Administration Guide - Conserve mode (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/142862/memory-conserve-mode)",
    "images": []
  },
  {
    "id": "RQ10",
    "number": 10,
    "displayIndex": 10,
    "domain": "11 - IPsec VPN",
    "prompt": "An organization plans to upgrade its FortiGate firewalls from **FortiOS 7.4.5** to **FortiOS 7.6.4** following the official upgrade path. Remote employees currently connect using **FortiClient SSL VPN tunnel mode**.\n\nWhat should the administrator expect after upgrading to FortiOS 7.6.4, and what migration plan is required?",
    "options": [
      {
        "id": "A",
        "text": "SSL VPN tunnel mode remains supported on all FortiGate models in 7.6.4, requiring only a FortiClient update."
      },
      {
        "id": "B",
        "text": "Starting in FortiOS 7.6.3, SSL VPN tunnel mode is removed and its configuration is dropped on upgrade; remote-access users must migrate to IPsec VPN (or ZTNA/FortiSASE)."
      },
      {
        "id": "C",
        "text": "The upgrade parser automatically converts SSL VPN tunnel mode policies into IKEv2 IPsec dial-up tunnels."
      },
      {
        "id": "D",
        "text": "SSL VPN web mode is removed in FortiOS 7.6.4, while SSL VPN tunnel mode remains enabled by default."
      }
    ],
    "correct": ["B"],
    "explanation": "Beginning in FortiOS 7.6.3, Fortinet removed SSL VPN tunnel mode completely (while keeping SSL VPN web mode available in agentless browser scenarios). Upgrading to 7.6.3+ drops SSL VPN tunnel mode settings, so administrators must migrate remote users to IPsec VPN dial-up, ZTNA, or FortiSASE before upgrading.",
    "learnMore": "FortiOS 7.6 Release Notes - SSL VPN tunnel mode removal (https://docs.fortinet.com/document/fortigate/7.6.3/fortios-release-notes/178161/ssl-vpn-tunnel-mode-replaced-with-ipsec-vpn)",
    "images": []
  },
  {
    "id": "RQ11",
    "number": 11,
    "displayIndex": 11,
    "domain": "03 - Firewall Policies & NAT",
    "prompt": "An administrator configures a static 1-to-1 Virtual IP (`WEB_VIP`: external `203.0.113.50` -> mapped `10.10.1.50`) and two firewall policies on a FortiGate running FortiOS 7.6 in Policy-based NAT mode:\n\n```text\nPolicy 1 (Top):    port2 (WAN) -> port1 (LAN), src=Blocklist_IPs, dst=all, action=DENY, set match-vip disable\nPolicy 2 (Bottom): port2 (WAN) -> port1 (LAN), src=all, dst=WEB_VIP, action=ACCEPT\n```\n\nWhen a host in `Blocklist_IPs` sends HTTP traffic to `203.0.113.50`, which policy matches and why?",
    "options": [
      {
        "id": "A",
        "text": "Policy 1 matches and drops the packet because top-down evaluation always evaluates dst=all before VIP policies."
      },
      {
        "id": "B",
        "text": "Policy 2 matches and allows the packet because Policy 1 has match-vip disabled and dst=all does not match VIP-translated destinations."
      },
      {
        "id": "C",
        "text": "Policy 1 drops the packet only if Central NAT is enabled."
      },
      {
        "id": "D",
        "text": "Implicit Policy ID 0 drops the packet because WEB_VIP cannot be combined with a DENY policy."
      }
    ],
    "correct": ["B"],
    "explanation": "In Policy-based NAT, a policy with dst=all does not match traffic destined to a VIP unless 'match-vip' is enabled on that deny policy (in FortiOS 7.6, match-vip is enabled by default on newly created deny policies, but here it was explicitly set to 'disable'). Consequently, Policy 1 is skipped and traffic hits Policy 2 (dst=WEB_VIP) and is allowed.",
    "learnMore": "FortiOS 7.6 CLI Reference - firewall policy match-vip (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/155333/virtual-ips)",
    "images": []
  },
  {
    "id": "RQ12",
    "number": 12,
    "displayIndex": 12,
    "domain": "03 - Firewall Policies & NAT",
    "prompt": "An internal web server (`10.10.1.50`) has a static 1-to-1 VIP configured (`external 203.0.113.50` -> `mapped 10.10.1.50`). The WAN interface (`port2`) has IP `203.0.113.10/24`. The outbound firewall policy (`port1 -> port2`) for `10.10.1.0/24` has **NAT enabled** using **Use Outgoing Interface Address** (no IP Pool is configured).\n\nWhen `10.10.1.50` initiates an outbound connection to an external update server on the internet, which source IP address does FortiGate use for SNAT?",
    "options": [
      {
        "id": "A",
        "text": "203.0.113.10 (the port2 interface IP address)"
      },
      {
        "id": "B",
        "text": "203.0.113.50 (the external IP of the matching static VIP)"
      },
      {
        "id": "C",
        "text": "10.10.1.50 (no SNAT is applied when a VIP exists)"
      },
      {
        "id": "D",
        "text": "Traffic is dropped because a VIP cannot be used for outbound connections without an IP Pool."
      }
    ],
    "correct": ["B"],
    "explanation": "When a server has a static 1-to-1 VIP and its outbound firewall policy has NAT enabled with 'Use Outgoing Interface Address' (no IP Pool), FortiGate automatically translates the server's outbound source IP to the VIP's external IP (203.0.113.50) rather than the outgoing interface IP (203.0.113.10). If an explicit IP Pool is attached to the outbound policy, the IP Pool takes precedence over the VIP.",
    "learnMore": "FortiOS 7.6 Administration Guide - Static SNAT with VIPs (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/155333/virtual-ips)",
    "images": []
  },
  {
    "id": "RQ13",
    "number": 13,
    "displayIndex": 13,
    "domain": "04 - Routing",
    "prompt": "An administrator configures a Policy Route (PBR) to force all TCP port 443 traffic from `10.10.1.0/24` (on `port1`) out through `port3` (`gateway 192.168.30.1`). However, when a user at `10.10.1.15` accesses an external HTTPS server `198.51.100.25`, `diagnose debug flow` shows the traffic is still routed out `port2` via the default static route.\n\nLooking at `get router info routing-table all`, there is **no** active route toward `198.51.100.25` (not even a default route) associated with `port3`. Why is the Policy Route ignored?",
    "options": [
      {
        "id": "A",
        "text": "Policy Routes are always evaluated after the standard static routing table (FIB)."
      },
      {
        "id": "B",
        "text": "A Policy Route requires an active matching route in the routing table that uses the specified outgoing interface (port3); otherwise FortiGate skips the PBR and falls back to the FIB."
      },
      {
        "id": "C",
        "text": "Policy Routes only match UDP traffic unless protocol number 6 is configured in hexadecimal."
      },
      {
        "id": "D",
        "text": "The PBR gateway 192.168.30.1 must also be configured as a Virtual IP before outbound routing works."
      }
    ],
    "correct": ["B"],
    "explanation": "Although Policy Routes are evaluated before the FIB, FortiOS still checks the active routing table to validate that an active route to the destination exists via the PBR's outgoing interface (e.g., a backup default route via port3 with a higher AD or same AD). If no active route exists on port3 for that destination, the PBR is skipped and normal FIB routing via port2 is used.",
    "learnMore": "FortiOS 7.6 Administration Guide - Policy routes (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/144042/policy-routes)",
    "images": []
  },
  {
    "id": "RQ14",
    "number": 14,
    "displayIndex": 14,
    "domain": "14 - Diagnostics & Troubleshooting",
    "prompt": "An administrator wants to verify in real time whether ICMP echo requests from `10.0.5.10` arrive on `port1` and leave on `port3`, **and** needs each captured packet line to explicitly display the **interface name** and **direction** (`in`/`out`) without flooding the console with full hex payload dumps.\n\nWhich CLI command should the administrator run?",
    "options": [
      {
        "id": "A",
        "text": "diagnose sniffer packet any \"host 10.0.5.10 and icmp\" 1"
      },
      {
        "id": "B",
        "text": "diagnose sniffer packet any \"host 10.0.5.10 and icmp\" 4"
      },
      {
        "id": "C",
        "text": "diagnose sniffer packet any \"host 10.0.5.10 and icmp\" 6"
      },
      {
        "id": "D",
        "text": "diagnose debug flow filter addr 10.0.5.10"
      }
    ],
    "correct": ["B"],
    "explanation": "In 'diagnose sniffer packet', verbosity level 4 prints packet headers along with the interface name and direction (e.g., 'port1 in', 'port3 out'). Level 1 omits the interface name, and level 6 prints Ethernet headers plus full hex/ASCII payloads.",
    "learnMore": "FortiOS 7.6 Administration Guide - Packet capture / Sniffer (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/317025/performing-a-sniffer-trace-cli-and-packet-capture-gui)",
    "images": []
  },
  {
    "id": "RQ15",
    "number": 15,
    "displayIndex": 15,
    "domain": "01 - System & Network Settings",
    "prompt": "A FortiGate has two administrator accounts:\n- `netops` (`super_admin`): `trusthost1 10.10.5.0/24` (no other trusthosts)\n- `audit` (`read_only`): `trusthost1 0.0.0.0/0` (default)\n\nAn administrator attempts to SSH to the FortiGate from an untrusted IP `192.168.99.5` and enters username `netops`. What happens?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate silently drops the TCP handshake at the socket layer without displaying a login prompt."
      },
      {
        "id": "B",
        "text": "FortiGate presents the SSH login prompt (because the audit account permits 0.0.0.0/0), and then rejects the netops login attempt as an authentication failure."
      },
      {
        "id": "C",
        "text": "FortiGate allows netops to log in with read-only permissions inherited from the audit account."
      },
      {
        "id": "D",
        "text": "FortiGate locks out the netops account globally across all trusted subnets for 60 minutes."
      }
    ],
    "correct": ["B"],
    "explanation": "FortiGate drops TCP management connections at the socket layer ONLY when NO administrator account has a matching trusthost for the source IP. Because the 'audit' account has 0.0.0.0/0, FortiGate accepts the TCP connection and shows a login prompt; however, logging in as 'netops' fails because 192.168.99.5 is outside netops's trusthost range.",
    "learnMore": "FortiOS 7.6 Administration Guide - Trusted hosts (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/474411/trusted-hosts)",
    "images": []
  },
  {
    "id": "RQ16",
    "number": 16,
    "displayIndex": 16,
    "domain": "08 - Antivirus",
    "prompt": "Which two security requirements require configuring a firewall policy in **Proxy-based** inspection mode rather than **Flow-based** inspection mode in FortiOS 7.6? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "Using hardware acceleration (CP9/NP7) for lowest-latency single-pass IPS and Antivirus scanning."
      },
      {
        "id": "B",
        "text": "Offloading HTTP/HTTPS file scanning to an external ICAP server."
      },
      {
        "id": "C",
        "text": "Inspecting multi-level nested archive files and holding the entire payload until scanning finishes so a clean replacement block page is sent before delivery."
      },
      {
        "id": "D",
        "text": "Applying FortiGuard Category Based Web Filtering with Certificate Inspection."
      }
    ],
    "correct": ["B", "C"],
    "explanation": "Proxy-based inspection buffers payloads in memory before forwarding, enabling ICAP offloading, full nested archive inspection, full DLP, and clean HTTP replacement pages before the client receives the file. Flow-based inspection uses single-pass streaming optimized for hardware-accelerated low latency and already supports FortiGuard category web filtering and IPS.",
    "learnMore": "FortiOS 7.6 Administration Guide - Inspection modes (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/694156/inspection-modes)",
    "images": []
  },
  {
    "id": "RQ17",
    "number": 17,
    "displayIndex": 17,
    "domain": "07 - Certificate Operations",
    "prompt": "An administrator enables **Deep SSL Inspection** (`deep-inspection`) on an outbound LAN-to-WAN firewall policy using FortiGate's built-in `Fortinet_CA_SSL` certificate. Users immediately report browser security warnings (`Your connection is not private / Untrusted Certificate Authority`) on **every** HTTPS website, including valid sites like `https://www.google.com`.\n\nWhat is the cause and proper remediation?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate's CA certificate is not trusted by client endpoints; export and install the Fortinet_CA_SSL root certificate into the Trusted Root Certification Authorities store on client devices."
      },
      {
        "id": "B",
        "text": "The SSL/SSH inspection profile has 'Allow invalid server certificates' disabled; enabling it removes all browser warnings."
      },
      {
        "id": "C",
        "text": "FortiGate must switch from Proxy-based inspection to Flow-based inspection so Deep SSL Inspection does not re-sign certificates."
      },
      {
        "id": "D",
        "text": "Deep SSL Inspection requires uploading Google's private key onto the FortiGate."
      }
    ],
    "correct": ["A"],
    "explanation": "In Deep SSL Inspection, FortiGate terminates the client TLS connection and dynamically re-signs server certificates using its own CA (such as Fortinet_CA_SSL). If client browsers do not have that FortiGate CA installed in their Trusted Root CA store, every HTTPS site triggers an untrusted issuer warning.",
    "learnMore": "FortiOS 7.6 Administration Guide - Deep inspection (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/47888/ssl-ssh-inspection)",
    "images": []
  },
  {
    "id": "RQ18",
    "number": 18,
    "displayIndex": 18,
    "domain": "05 - Firewall Authentication",
    "prompt": "A FortiGate uses a RADIUS server (`RADIUS-CORP`) for firewall user authentication. The user group `VPN_Users` on FortiGate is configured to match the remote group name `Remote_Staff` on `RADIUS-CORP`. When a user authenticates, `diagnose test authserver radius` confirms the credentials are accepted by the RADIUS server, **but** the user is denied access by the firewall policy referencing `VPN_Users`.\n\nWhat is the most likely cause?",
    "options": [
      {
        "id": "A",
        "text": "The RADIUS server is not returning the Fortinet-Group-Name Vendor-Specific Attribute (VSA) with the exact value 'Remote_Staff' in the Access-Accept packet."
      },
      {
        "id": "B",
        "text": "RADIUS authentication only supports PAP on UDP port 1813 and cannot perform group matching."
      },
      {
        "id": "C",
        "text": "FortiGate requires an FSSO Collector Agent whenever RADIUS group matching is enabled."
      },
      {
        "id": "D",
        "text": "The firewall policy must use local-in authentication instead of a user group."
      }
    ],
    "correct": ["A"],
    "explanation": "When a FortiGate remote user group specifies a RADIUS server and a group name match ('Remote_Staff'), the RADIUS server must return the 'Fortinet-Group-Name' VSA (Vendor ID 12356, Attribute 1) matching 'Remote_Staff' in its Access-Accept response. Without that VSA, authentication succeeds on the server, but FortiGate cannot map the user to the 'VPN_Users' group.",
    "learnMore": "FortiOS 7.6 Administration Guide - Restricting RADIUS group membership (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/462004/configuring-a-radius-server)",
    "images": []
  },
  {
    "id": "RQ19",
    "number": 19,
    "displayIndex": 19,
    "domain": "13 - High Availability (HA)",
    "prompt": "An organization deploys two identical FortiGates in an **Active-Active (A-A) FGCP HA cluster**. Which two statements accurately describe how traffic and inspection are handled in this mode? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "All incoming client packets are first received by the Primary unit via the cluster virtual MAC addresses."
      },
      {
        "id": "B",
        "text": "Secondary units independently receive half of all incoming packets directly from upstream switches using separate active MAC addresses."
      },
      {
        "id": "C",
        "text": "The Primary unit performs routing and firewall policy lookups, then distributes CPU-intensive security profile (UTM/content) inspection to secondary units."
      },
      {
        "id": "D",
        "text": "Active-Active HA doubles the raw Layer 3 routing throughput of the cluster regardless of whether UTM inspection is enabled."
      }
    ],
    "correct": ["A", "C"],
    "explanation": "In FGCP Active-Active HA, the Primary unit owns the virtual MAC addresses and receives all traffic, handles routing/NAT/policy decisions, and load-balances security profile inspection (AV, IPS, Web Filter, etc.) across cluster members. Pure Layer 3 routing throughput without UTM inspection remains bounded by the Primary unit.",
    "learnMore": "FortiOS 7.6 Administration Guide - Active-Active HA (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/664667/high-availability)",
    "images": []
  },
  {
    "id": "RQ20",
    "number": 20,
    "displayIndex": 20,
    "domain": "12 - SD-WAN Configuration",
    "prompt": "An SD-WAN rule uses the **Best Quality** strategy measuring **Latency** with the default `link-cost-threshold` of `10` (10%). `port1` is currently selected for active traffic with a measured latency of `20 ms`. Subsequently, `port2` improves from `30 ms` to `19 ms`, while `port1` remains at `20 ms`.\n\nDoes FortiGate immediately switch new sessions from `port1` to `port2`?",
    "options": [
      {
        "id": "A",
        "text": "Yes, because Best Quality always switches immediately to whichever member has the lowest raw latency."
      },
      {
        "id": "B",
        "text": "No, because port2's latency improvement (5%) does not exceed the 10% link-cost-threshold over port1."
      },
      {
        "id": "C",
        "text": "Yes, because Best Quality switches automatically whenever any standby link drops below 20 ms."
      },
      {
        "id": "D",
        "text": "No, because Best Quality only switches links when the currently active member goes completely down."
      }
    ],
    "correct": ["B"],
    "explanation": "In Best Quality mode, FortiOS applies 'link-cost-threshold' (default 10%) as hysteresis to prevent constant route flapping. A challenger link must outperform the current active link by at least 10% (here port2 would need <= 18 ms to beat 20 ms by >= 10%). At 19 ms (only 5% better), traffic stays on port1.",
    "learnMore": "FortiOS 7.6 Administration Guide - SD-WAN Best Quality (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/218498/best-quality)",
    "images": []
  },
  {
    "id": "RQ21",
    "number": 21,
    "displayIndex": 21,
    "domain": "11 - IPsec VPN",
    "prompt": "An administrator configures Dead Peer Detection (DPD) on a Phase 1 IPsec gateway. The organization requires FortiGate to detect a dead remote peer **as quickly as possible even when no user traffic is currently traversing the tunnel**, so dynamic failover routes react promptly.\n\nWhich DPD mode should be configured?",
    "options": [
      {
        "id": "A",
        "text": "set dpd on-demand (sends probes continuously regardless of traffic)"
      },
      {
        "id": "B",
        "text": "set dpd on-idle (sends periodic DPD probes whenever no inbound IPsec traffic is received within the idle interval)"
      },
      {
        "id": "C",
        "text": "set dpd disable (relies on Phase 2 lifetime expiration)"
      },
      {
        "id": "D",
        "text": "set nattraversal forced (replaces DPD with TCP keepalives)"
      }
    ],
    "correct": ["B"],
    "explanation": "With 'dpd on-demand' (the default), FortiGate sends DPD probes only when outbound traffic is queued and no inbound traffic was recently received. With 'dpd on-idle', FortiGate sends DPD probes periodically whenever the tunnel is idle, detecting dead peers proactively even with zero user traffic.",
    "learnMore": "FortiOS 7.6 Administration Guide - Dead Peer Detection (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/697543/phase-1-configuration)",
    "images": []
  },
  {
    "id": "RQ22",
    "number": 22,
    "displayIndex": 22,
    "domain": "04 - Routing",
    "prompt": "An administrator wants to enable **Equal-Cost Multi-Path (ECMP)** load balancing across two static routes for destination `10.99.0.0/16`:\n\n```text\nRoute 1: dst 10.99.0.0/16, gateway 172.16.1.1, device port1, distance 10, priority 1\nRoute 2: dst 10.99.0.0/16, gateway 172.16.2.1, device port2, distance 10, priority 5\n```\n\nWhy does `diagnose ip route list` show **both** routes in the routing table, yet all traffic to `10.99.0.0/16` uses only `port1`?",
    "options": [
      {
        "id": "A",
        "text": "Both routes share distance 10 so both are installed in the RIB/FIB, but because their priorities differ (1 vs 5), FortiGate forwards strictly through the lowest priority value (1) without ECMP."
      },
      {
        "id": "B",
        "text": "Priority 5 takes precedence over priority 1, so port2 should carry all traffic unless ECMP is forced."
      },
      {
        "id": "C",
        "text": "ECMP on static routes requires different Administrative Distances (10 and 20) to trigger source-IP hashing."
      },
      {
        "id": "D",
        "text": "Static routes only support ECMP when both gateways reside on the same physical interface."
      }
    ],
    "correct": ["A"],
    "explanation": "For ECMP load balancing between static routes, both routes must share the same destination prefix, the same Administrative Distance, AND the same Priority. When distance matches (10) but priority differs (1 vs 5), both routes appear in the routing table, but FortiGate only uses the route with the lowest numeric priority (1) for forwarding.",
    "learnMore": "FortiOS 7.6 Administration Guide - ECMP (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/317087/equal-cost-multi-path)",
    "images": []
  },
  {
    "id": "RQ23",
    "number": 23,
    "displayIndex": 23,
    "domain": "10 - IPS & Application Control",
    "prompt": "Under `config ips global`, an administrator leaves `set fail-open disable` (default). During a massive DDoS/traffic spike, the IPS engine's packet buffer becomes completely full.\n\nHow does FortiGate handle **new packets** matching a firewall policy with an IPS sensor applied while the buffer is full?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate bypasses IPS inspection and forwards the packets immediately."
      },
      {
        "id": "B",
        "text": "FortiGate drops the new packets until the IPS socket buffer has available space."
      },
      {
        "id": "C",
        "text": "FortiGate automatically switches the IPS sensor action to Monitor until memory usage drops below 70%."
      },
      {
        "id": "D",
        "text": "FortiGate restarts the IPS engine daemon and passes all traffic uninspected for 5 minutes."
      }
    ],
    "correct": ["B"],
    "explanation": "With 'ips fail-open disable' (default), FortiGate fails closed when the IPS engine's packet buffer fills up, dropping new IPS-inspected packets to preserve security. Setting 'fail-open enable' allows packets to bypass IPS inspection un-scanned when the buffer is exhausted.",
    "learnMore": "FortiOS 7.6 Administration Guide - IPS global settings (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/794895/intrusion-prevention)",
    "images": []
  },
  {
    "id": "RQ24",
    "number": 24,
    "displayIndex": 24,
    "domain": "10 - IPS & Application Control",
    "prompt": "An administrator configures an **Application Control** profile to allow `Google.Drive` overall, but block `Google.Drive_File.Upload` using an Application Override. Users report they can still upload files to Google Drive over HTTPS.\n\nReviewing the firewall policy shows `certificate-inspection` is selected for SSL/SSH Inspection. Why does `Google.Drive_File.Upload` fail to be blocked?",
    "options": [
      {
        "id": "A",
        "text": "Application Overrides cannot block sub-applications when the parent category is set to Allow."
      },
      {
        "id": "B",
        "text": "Granular sub-application actions inside encrypted HTTPS sessions (such as upload vs download) require Deep SSL Inspection to inspect encrypted HTTP headers and payloads."
      },
      {
        "id": "C",
        "text": "Application Control only works when the firewall policy is configured in Proxy-based inspection mode."
      },
      {
        "id": "D",
        "text": "FortiGate requires a separate DNS Filter profile to block Google Drive uploads."
      }
    ],
    "correct": ["B"],
    "explanation": "With Certificate Inspection, FortiGate only sees the TLS SNI (drive.google.com) and can identify the general application (Google.Drive), but cannot see the encrypted HTTP API calls inside the TLS tunnel that distinguish a file download from a file upload. Deep SSL Inspection is required for granular action-level Application Control.",
    "learnMore": "FortiOS 7.6 Administration Guide - Application Control (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/474272/application-control)",
    "images": []
  },
  {
    "id": "RQ25",
    "number": 25,
    "displayIndex": 25,
    "domain": "02 - Logging & Monitoring",
    "prompt": "A FortiGate is configured to send logs in real time to a **FortiAnalyzer** unit. Due to a temporary WAN outage, the FortiGate loses connectivity to FortiAnalyzer for 30 minutes.\n\nWhich two statements accurately describe FortiGate's logging behavior during and after this outage? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "FortiGate communicates with FortiAnalyzer using the encrypted OFTP protocol over TCP port 514."
      },
      {
        "id": "B",
        "text": "Because TCP port 514 is connectionless like Syslog, all logs generated during the 30-minute outage are permanently lost."
      },
      {
        "id": "C",
        "text": "FortiGate buffers pending logs locally (on disk/memory queue, depending on model) and automatically uploads them once connectivity to FortiAnalyzer resumes."
      },
      {
        "id": "D",
        "text": "FortiGate automatically converts OFTP logs into unencrypted UDP Syslog packets and broadcasts them to port1."
      }
    ],
    "correct": ["A", "C"],
    "explanation": "FortiGate-to-FortiAnalyzer log transmission uses OFTP over TCP port 514 (with TLS encryption). Unlike UDP Syslog, when connectivity to FortiAnalyzer is interrupted, FortiGate caches logs locally (using local disk/memory buffer) and transmits the backlog once the connection is restored.",
    "learnMore": "FortiOS 7.6 Administration Guide - FortiAnalyzer logging (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/612093/logging-to-fortianalyzer)",
    "images": []
  },
  {
    "id": "RQ26",
    "number": 26,
    "displayIndex": 26,
    "domain": "01 - System & Network Settings",
    "prompt": "An administrator creates a **password-encrypted** configuration backup (`.conf`) from a **FortiGate-100F** running **FortiOS 7.6.2**. Which two statements about restoring this backup file are true? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "The administrator must enter the exact encryption password used during backup creation to restore the file."
      },
      {
        "id": "B",
        "text": "The encrypted backup can be opened in a text editor to modify interface names before restoring onto a FortiGate-200F."
      },
      {
        "id": "C",
        "text": "The backup is intended to be restored onto the same FortiGate model (FortiGate-100F) running the same FortiOS firmware version/build."
      },
      {
        "id": "D",
        "text": "Restoring an encrypted backup preserves existing administrator passwords without rebooting the FortiGate."
      }
    ],
    "correct": ["A", "C"],
    "explanation": "An encrypted FortiGate configuration backup cannot be edited in plaintext, requires the original encryption password at restore time, and should be restored onto the matching hardware model and firmware version (restoring triggers a unit reboot).",
    "learnMore": "FortiOS 7.6 Administration Guide - Configuration backups (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/474390/configuration-backups)",
    "images": []
  },
  {
    "id": "RQ27",
    "number": 27,
    "displayIndex": 27,
    "domain": "01 - System & Network Settings",
    "prompt": "A physical interface `port1` is configured with IP `10.1.1.1/24` and two 802.1Q VLAN subinterfaces:\n- `VLAN10` (`vlanid 10`, IP `10.1.10.1/24`)\n- `VLAN20` (`vlanid 20`, IP `10.1.20.1/24`)\n\nHow does FortiGate process incoming frames on `port1`?",
    "options": [
      {
        "id": "A",
        "text": "Untagged frames are handled by the physical interface port1 (10.1.1.1/24), frames tagged with VLAN ID 10 go to VLAN10, and frames tagged with VLAN ID 30 are dropped."
      },
      {
        "id": "B",
        "text": "Untagged frames are automatically assigned to VLAN10 because it is the lowest configured VLAN ID."
      },
      {
        "id": "C",
        "text": "Once VLAN subinterfaces exist on port1, the physical interface port1 stops processing untagged traffic."
      },
      {
        "id": "D",
        "text": "Frames tagged with VLAN ID 30 are routed through port1's native IP 10.1.1.1/24 by default."
      }
    ],
    "correct": ["A"],
    "explanation": "On a FortiGate physical interface with 802.1Q VLAN subinterfaces, untagged (native) frames are processed by the parent physical interface (port1). Tagged frames are matched to the subinterface with the corresponding VLAN ID, and frames carrying an unconfigured VLAN tag (such as VLAN 30) are dropped.",
    "learnMore": "FortiOS 7.6 Administration Guide - VLANs (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/465422/vlans)",
    "images": []
  },
  {
    "id": "RQ28",
    "number": 28,
    "displayIndex": 28,
    "domain": "15 - FortiGate in the Cloud",
    "prompt": "An organization deploys **FortiGate Cloud-Native Firewall (CNF)** in AWS to inspect outbound internet traffic from EC2 instances in a customer VPC. Which packet flow correctly describes how outbound traffic is inspected?",
    "options": [
      {
        "id": "A",
        "text": "EC2 instance -> Internet Gateway (IGW) -> Gateway Load Balancer (GWLB) -> FortiGate CNF -> Internet"
      },
      {
        "id": "B",
        "text": "EC2 instance -> GWLB Endpoint (GWLBe) -> FortiGate CNF (via GWLB) -> same GWLBe -> Internet Gateway (IGW) -> Internet"
      },
      {
        "id": "C",
        "text": "EC2 instance -> FortiGate CNF directly -> NAT Gateway -> Internet (no GWLBe needed in customer VPC)"
      },
      {
        "id": "D",
        "text": "EC2 instance -> Transit Gateway -> FortiGate CNF -> Customer VPC IGW -> Internet"
      }
    ],
    "correct": ["B"],
    "explanation": "In AWS, FortiGate CNF connects to a protected customer VPC via a Gateway Load Balancer Endpoint (GWLBe) deployed inside the customer VPC. Outbound EC2 traffic routes to the GWLBe, is sent over GENEVE via GWLB to FortiGate CNF for inspection, and returns symmetrically through the GWLBe before routing out the customer VPC's IGW/NAT Gateway.",
    "learnMore": "FortiGate CNF Documentation - AWS Deployment Architecture (https://docs.fortinet.com/document/fortigate-cnf/latest/administration-guide/856309/aws-deployment)",
    "images": []
  },
  {
    "id": "RQ29",
    "number": 29,
    "displayIndex": 29,
    "domain": "16 - FortiSASE",
    "prompt": "A remote branch office has legacy IoT devices and printers that **cannot install FortiClient**, yet the administrator wants **all** branch outbound traffic—including both web and non-web protocols (DNS, SSH, SMB)—inspected by **FortiSASE Secure Internet Access (SIA)**.\n\nWhich FortiSASE SIA deployment method meets this requirement?",
    "options": [
      {
        "id": "A",
        "text": "Agentless SIA using an explicit Secure Web Gateway (SWG) PAC file"
      },
      {
        "id": "B",
        "text": "Agent-based SIA with SSL VPN split tunneling"
      },
      {
        "id": "C",
        "text": "Site-based SIA using FortiExtender connected to FortiSASE via a VXLAN-over-IPsec tunnel"
      },
      {
        "id": "D",
        "text": "Enabling Certificate Inspection on the local branch switch without a FortiSASE tunnel"
      }
    ],
    "correct": ["C"],
    "explanation": "Agentless SIA (SWG + PAC file) only proxies browser HTTP/HTTPS web traffic—non-web traffic bypasses FortiSASE. Agent-based SIA requires FortiClient on endpoints. Site-based SIA uses FortiExtender (via VXLAN-over-IPsec) or an SD-WAN/IPsec FortiGate edge to tunnel all branch web and non-web traffic to FortiSASE without endpoint agents.",
    "learnMore": "FortiSASE Architecture Guide - Site-based SIA (https://docs.fortinet.com/document/fortisase/latest/architecture-guide/834810/sia-for-agentless-remote-users)",
    "images": []
  },
  {
    "id": "RQ30",
    "number": 30,
    "displayIndex": 30,
    "domain": "05 - Firewall Authentication",
    "prompt": "A FortiGate firewall policy (`Policy 5`) is configured with a Source user group containing only an **FSSO group** (`Corp_Users`), and active authentication (HTTP/HTTPS captive portal) is **disabled** on the policy and interface. Below `Policy 5` is `Policy 6` permitting `any` user to access basic DNS/NTP, followed by the implicit deny (`Policy 0`).\n\nA workstation at `10.10.1.80` has **no** active entry in the FSSO user list and sends HTTPS traffic toward `198.51.100.10`. How does FortiGate process this packet?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate redirects the user's browser to a built-in captive portal login page on Policy 5."
      },
      {
        "id": "B",
        "text": "Policy 5 does not match because 10.10.1.80 has no FSSO entry and active fallback is disabled; FortiGate continues top-down evaluation to Policy 6 and then implicit Policy 0."
      },
      {
        "id": "C",
        "text": "FortiGate sends an NTLM authentication challenge to the workstation regardless of active authentication settings."
      },
      {
        "id": "D",
        "text": "Policy 5 matches by IP subnet and temporarily grants Corp_Users access for 5 minutes while querying the Collector Agent."
      }
    ],
    "correct": ["B"],
    "explanation": "FSSO is a passive authentication method. If a user group has only passive authentication (FSSO) without an active authentication fallback (captive portal), an unauthenticated source IP simply fails to match Policy 5, and FortiGate continues evaluating subsequent policies in top-down order (Policy 6 -> implicit Policy 0).",
    "learnMore": "FortiOS 7.6 Administration Guide - Passive vs Active Authentication (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/790497/firewall-authentication)",
    "images": []
  },
  {
    "id": "RQ31",
    "number": 31,
    "displayIndex": 31,
    "domain": "01 - System & Network Settings",
    "prompt": "An administrator needs to bridge two physical ports (`port4` and `port5`) with a wireless virtual access point (`vap-corp`) in the same Layer 2 broadcast domain, while also keeping two other physical ports (`port2` and `port3`) bridged strictly at wire speed via the ASIC switch fabric.\n\nWhich interface configurations should be used?",
    "options": [
      {
        "id": "A",
        "text": "Use a Software Switch for port4, port5, and vap-corp; use a Hardware Switch for port2 and port3."
      },
      {
        "id": "B",
        "text": "Use a Hardware Switch for port4, port5, and vap-corp; use an 802.3ad Aggregate for port2 and port3."
      },
      {
        "id": "C",
        "text": "Use a Software Switch for both groups because Hardware Switches do not support DHCP."
      },
      {
        "id": "D",
        "text": "Use a Zone to bridge port4, port5, and vap-corp into a single Layer 2 broadcast domain."
      }
    ],
    "correct": ["A"],
    "explanation": "A Hardware Switch uses the Integrated Switch Fabric (ISF) ASIC to forward Layer 2 frames between physical ports at wire speed without CPU overhead, but cannot include virtual interfaces like Wi-Fi VAP/SSIDs. A Software Switch runs in CPU memory and is required when bridging physical ports with virtual interfaces. Zones only group Layer 3 interfaces for policies—they do not bridge Layer 2.",
    "learnMore": "FortiOS 7.6 Administration Guide - Hardware vs Software Switch (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/426466/interface-types)",
    "images": []
  },
  {
    "id": "RQ32",
    "number": 32,
    "displayIndex": 32,
    "domain": "02 - Logging & Monitoring",
    "prompt": "A branch FortiGate-60F (without an internal SSD/hard disk) is configured to log **only** to **System Memory**. The firewall processes heavy traffic overnight and experiences a brief power loss.\n\nWhat happens to the traffic and event logs stored on the FortiGate?",
    "options": [
      {
        "id": "A",
        "text": "All memory logs are automatically backed up to flash storage every 5 minutes and persist across reboots."
      },
      {
        "id": "B",
        "text": "Logs stored in volatile memory are lost upon reboot, and when the memory buffer fills, the oldest logs are overwritten."
      },
      {
        "id": "C",
        "text": "FortiGate stops passing all network traffic when the memory log buffer reaches 100%."
      },
      {
        "id": "D",
        "text": "Memory logging includes all forward traffic logs by default with zero impact on RAM."
      }
    ],
    "correct": ["B"],
    "explanation": "System memory logging is volatile—all logs in RAM are lost after a reboot or power outage, and older entries are overwritten circularly when the allocated memory limit is reached. To retain logs permanently on diskless models, forward logs to FortiAnalyzer, FortiGate Cloud, or a Syslog server.",
    "learnMore": "FortiOS 7.6 Administration Guide - Log storage (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/206608/log-storage)",
    "images": []
  },
  {
    "id": "RQ33",
    "number": 33,
    "displayIndex": 33,
    "domain": "02 - Logging & Monitoring",
    "prompt": "An administrator wants to see **allowed** sessions that do **not** have any security profiles (UTM) attached in Forward Traffic logs, while troubleshooting connectivity on `Policy 12`. Currently, `Policy 12` has default logging settings (`set logtraffic utm`) and no security profiles attached.\n\nWhy do permitted sessions hitting `Policy 12` fail to appear in Forward Traffic logs?",
    "options": [
      {
        "id": "A",
        "text": "Because 'logtraffic utm' only logs sessions when a security profile event/inspection occurs; changing Policy 12 to 'logtraffic all' is required to log all allowed sessions."
      },
      {
        "id": "B",
        "text": "FortiGate never logs allowed sessions—only denied traffic on Policy 0 can be logged."
      },
      {
        "id": "C",
        "text": "Forward Traffic logs require severity level 'Emergency (0)' under log settings."
      },
      {
        "id": "D",
        "text": "Local disk logging must be replaced with SNMP traps to record allowed policy matches."
      }
    ],
    "correct": ["A"],
    "explanation": "By default, firewall policies use 'logtraffic utm', which logs traffic only if security profiles trigger or inspect the session. If a policy has no UTM security profiles attached, no traffic logs are generated unless 'logtraffic all' (All Sessions) is selected on the policy.",
    "learnMore": "FortiOS 7.6 Administration Guide - Logging firewall policies (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/845420/configuring-logging)",
    "images": []
  },
  {
    "id": "RQ34",
    "number": 34,
    "displayIndex": 34,
    "domain": "02 - Logging & Monitoring",
    "prompt": "An administrator configures local log filtering on a FortiGate with minimum severity set to **Warning (level 4)** (`set severity warning`). Which log severities will be recorded by FortiGate?",
    "options": [
      {
        "id": "A",
        "text": "Only Warning (4), Notification (5), Information (6), and Debug (7)"
      },
      {
        "id": "B",
        "text": "Emergency (0), Alert (1), Critical (2), Error (3), and Warning (4)"
      },
      {
        "id": "C",
        "text": "Only Warning (4) events; Critical and Error logs must be enabled separately."
      },
      {
        "id": "D",
        "text": "All severities 0 through 7, with Warning highlighted."
      }
    ],
    "correct": ["B"],
    "explanation": "Syslog/FortiGate severity levels run from 0 (Emergency, highest urgency) down to 7 (Debug, lowest urgency). Setting the minimum log severity to Warning (4) captures level 4 and all higher-urgency levels (0, 1, 2, 3, and 4).",
    "learnMore": "FortiOS 7.6 Administration Guide - Log severity levels (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/981260/log-severity-levels)",
    "images": []
  },
  {
    "id": "RQ35",
    "number": 35,
    "displayIndex": 35,
    "domain": "03 - Firewall Policies & NAT",
    "prompt": "An ISP assigns a FortiGate a small block of 4 public IPv4 addresses (`203.0.113.16 - 203.0.113.19`) to serve 2,500 internal clients, **and** compliance requires deterministic source-port range logging so auditors can trace a client IP without logging every single NAT session.\n\nWhich IP Pool type should the administrator configure?",
    "options": [
      {
        "id": "A",
        "text": "Overload"
      },
      {
        "id": "B",
        "text": "One-to-One"
      },
      {
        "id": "C",
        "text": "Port Block Allocation (PBA)"
      },
      {
        "id": "D",
        "text": "Fixed Port Range (with source-port preservation)"
      }
    ],
    "correct": ["C"],
    "explanation": "Port Block Allocation (PBA) allocates a fixed block of TCP/UDP ports on a public IP to each internal client and logs only the block assignment/release rather than every individual NAT session—ideal for CGNAT compliance and reduced log volume. Overload logs per-session PAT, One-to-One limits you to 4 concurrent clients here, and Fixed Port Range maps internal IP ranges 1:1 to external ranges while preserving source ports.",
    "learnMore": "FortiOS 7.6 Administration Guide - Dynamic SNAT IP Pools (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/203121/ip-pools)",
    "images": []
  },
  {
    "id": "RQ36",
    "number": 36,
    "displayIndex": 36,
    "domain": "04 - Routing",
    "prompt": "An enterprise network routes private subnets `10.0.0.0/8` across an internal MPLS/VPN link and also has a default static route `0.0.0.0/0` pointing to the internet WAN interface (`port1`). When the internal MPLS link goes down, internal users accidentally send private `10.x.x.x` packets out the internet default route.\n\nWhat is the Fortinet-recommended route configuration to prevent private `10.0.0.0/8` traffic from leaking to the internet during link failure?",
    "options": [
      {
        "id": "A",
        "text": "Configure a blackhole static route for 10.0.0.0/8 with a higher Administrative Distance (such as 254) than the MPLS routes."
      },
      {
        "id": "B",
        "text": "Disable strict RPF on port1 so the internet gateway drops the packets."
      },
      {
        "id": "C",
        "text": "Configure a blackhole static route for 10.0.0.0/8 with Administrative Distance 1 so it overrides all MPLS routes."
      },
      {
        "id": "D",
        "text": "Add a Policy Route pointing 10.0.0.0/8 to 0.0.0.0/0."
      }
    ],
    "correct": ["A"],
    "explanation": "A floating blackhole static route for 10.0.0.0/8 with a higher Administrative Distance (e.g., 254) stays inactive while more specific or lower-AD MPLS routes are up. If the MPLS routes disappear, the 10.0.0.0/8 blackhole route becomes active and silently drops private traffic instead of matching the 0.0.0.0/0 internet default route.",
    "learnMore": "FortiOS 7.6 Administration Guide - Blackhole routes (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/317087/static-routing)",
    "images": []
  },
  {
    "id": "RQ37",
    "number": 37,
    "displayIndex": 37,
    "domain": "05 - Firewall Authentication",
    "prompt": "An administrator configures an LDAP server on FortiGate to authenticate Active Directory users and query their group memberships. When testing connectivity, the administrator enters the service account Distinguished Name (`cn=fgt_bind,ou=Service,dc=corp,dc=local`) and password.\n\nWhich LDAP **Bind Type** must be selected on the FortiGate?",
    "options": [
      {
        "id": "A",
        "text": "Simple"
      },
      {
        "id": "B",
        "text": "Anonymous"
      },
      {
        "id": "C",
        "text": "Regular"
      },
      {
        "id": "D",
        "text": "NTLM-Only"
      }
    ],
    "correct": ["C"],
    "explanation": "In FortiOS, 'Regular' bind type uses a dedicated service account DN and password so FortiGate can search the entire AD tree across multiple OUs and retrieve user DNs and group memberships. 'Simple' binds directly using the user's own CN/OU without searching, and 'Anonymous' binds without credentials (usually blocked by AD).",
    "learnMore": "FortiOS 7.6 Administration Guide - LDAP server configuration (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/465429/ldap-servers)",
    "images": []
  },
  {
    "id": "RQ38",
    "number": 38,
    "displayIndex": 38,
    "domain": "05 - Firewall Authentication",
    "prompt": "Users behind `port1` authenticate via an HTTP/HTTPS **Captive Portal** before accessing the internet. An administrator wants to enforce **FortiToken Mobile** two-factor authentication (2FA) for a local user `jdoe` and ensure users are re-prompted after 30 minutes of inactivity.\n\nWhich two configurations are required? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "Assign the FortiToken Mobile serial number and enable two-factor authentication on user jdoe's account configuration."
      },
      {
        "id": "B",
        "text": "Set the global authentication timeout (`auth-timeout`) to 30 minutes and `auth-timeout-type` to `idle-timeout`."
      },
      {
        "id": "C",
        "text": "Disable Captive Portal on port1 so FortiToken prompts appear via ICMP."
      },
      {
        "id": "D",
        "text": "Change `auth-timeout-type` to `new-session` so idle users stay authenticated indefinitely."
      }
    ],
    "correct": ["A", "B"],
    "explanation": "FortiToken MFA is enabled per user by assigning a token and toggling two-factor authentication. Under 'config user setting', setting 'auth-timeout 30' with 'auth-timeout-type idle-timeout' forces re-authentication after 30 minutes of user inactivity.",
    "learnMore": "FortiOS 7.6 Administration Guide - Two-factor authentication & timers (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/790497/firewall-authentication)",
    "images": []
  },
  {
    "id": "RQ39",
    "number": 39,
    "displayIndex": 39,
    "domain": "06 - Fortinet Single Sign-On (FSSO)",
    "prompt": "An administrator is comparing **Collector Agent-based Polling Mode** (`WinSecLog` vs `NetAPI`) against **DC Agent Mode** for an Active Directory environment with 8,000 users and strict Domain Controller security policies that prohibit installing third-party `.dll` software on Domain Controllers.\n\nWhich statement accurately describes the trade-off?",
    "options": [
      {
        "id": "A",
        "text": "WinSecLog polling requires installing dcagent.dll on every Domain Controller, whereas DC Agent mode is completely agentless."
      },
      {
        "id": "B",
        "text": "Collector Agent polling (WinSecLog/NetAPI) avoids installing dcagent.dll on Domain Controllers, with WinSecLog offering better reliability for catching logon events (Event IDs 4624/4768) than NetAPI, though with slightly higher network/DC polling load than DC Agent Mode."
      },
      {
        "id": "C",
        "text": "NetAPI polling automatically records logoff events even when users shut down their workstations."
      },
      {
        "id": "D",
        "text": "FortiGate agentless polling supports up to 50 Domain Controllers with zero CPU impact on the FortiGate."
      }
    ],
    "correct": ["B"],
    "explanation": "When third-party agents (dcagent.dll) cannot be installed on Domain Controllers, Collector Agent polling (WinSecLog or NetAPI) is used. WinSecLog reads Windows Security Event Logs (such as 4624/4768) and does not miss rapid logons the way NetAPI session polling can, while still avoiding DLL installation on DCs. Neither polling mode detects logoffs directly—FSSO relies on Workstation Check / Dead Entry Timers.",
    "learnMore": "FortiOS 7.6 Administration Guide - FSSO Polling Modes (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/450337/fsso)",
    "images": []
  },
  {
    "id": "RQ40",
    "number": 40,
    "displayIndex": 40,
    "domain": "06 - Fortinet Single Sign-On (FSSO)",
    "prompt": "A user (`jsmith`) logs off their workstation at `10.10.5.42` and goes home, and another user immediately receives `10.10.5.42` via DHCP and inherits `jsmith`'s firewall privileges because the Collector Agent has not removed the old FSSO entry.\n\nWhich FSSO Collector Agent feature prevents stale logon entries from lingering after a user logs off or shuts down?",
    "options": [
      {
        "id": "A",
        "text": "Workstation Check (verifies logged-on user on the workstation via WMI/remote registry) combined with an appropriately tuned Dead Entry Timeout"
      },
      {
        "id": "B",
        "text": "Adding jsmith to the Ignore User List on the Collector Agent"
      },
      {
        "id": "C",
        "text": "Enabling NTLM fallback on the Collector Agent"
      },
      {
        "id": "D",
        "text": "Disabling Group Filter synchronization on FortiGate"
      }
    ],
    "correct": ["A"],
    "explanation": "Windows AD does not reliably push user logoff events to FSSO. Instead, the Collector Agent uses 'Workstation Check' (periodically querying the client workstation to confirm the user is still logged in) and removes stale entries when unreachable or expired by the Dead Entry Timeout. Adding a user to the Ignore User List prevents FSSO from tracking that user at all (often used for service accounts).",
    "learnMore": "FortiOS 7.6 Administration Guide - FSSO Collector Agent settings (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/450337/fsso)",
    "images": []
  },
  {
    "id": "RQ41",
    "number": 41,
    "displayIndex": 41,
    "domain": "06 - Fortinet Single Sign-On (FSSO)",
    "prompt": "An administrator notices that whenever a service account (`svc_backup`) runs scheduled scripts on an application server, it overwrites the interactive administrator's FSSO IP-to-user mapping on the FortiGate (`10.10.20.15`), causing the administrator to lose internet access.\n\nWhat is the best practice to fix this without disabling FSSO on the subnet?",
    "options": [
      {
        "id": "A",
        "text": "Add svc_backup to the Collector Agent's Ignore User List so service account logon events do not overwrite interactive user sessions."
      },
      {
        "id": "B",
        "text": "Change the FSSO Collector port from TCP 8000 to UDP 8000."
      },
      {
        "id": "C",
        "text": "Set Dead Entry Timeout to 0 minutes."
      },
      {
        "id": "D",
        "text": "Enable strict RPF on the Domain Controller interface."
      }
    ],
    "correct": ["A"],
    "explanation": "FSSO tracks one primary user per IP address (except in TS Agent setups). Service accounts frequently generate network logon events that overwrite legitimate user mappings. Adding service accounts to the Collector Agent's 'Ignore User List' prevents them from altering FSSO user-to-IP mappings.",
    "learnMore": "FortiOS 7.6 Administration Guide - FSSO Ignore User List (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/450337/fsso)",
    "images": []
  },
  {
    "id": "RQ42",
    "number": 42,
    "displayIndex": 42,
    "domain": "07 - Certificate Operations",
    "prompt": "An organization deploys **Deep SSL Inspection** on outbound traffic and distributes the FortiGate CA root certificate to all corporate laptops. However, employees report that a corporate banking portal and an accounting desktop app (which uses **certificate pinning**) fail to connect.\n\nWhat is the standard FortiOS solution?",
    "options": [
      {
        "id": "A",
        "text": "Add the banking category and the pinned application's FQDN/IP to the SSL Inspection Exemptions list inside the SSL/SSH Inspection profile."
      },
      {
        "id": "B",
        "text": "Disable Antivirus and Web Filter profiles globally on the FortiGate."
      },
      {
        "id": "C",
        "text": "Switch the SSL/SSH Inspection profile's 'Invalid SSL Certificates' action from Block to Allow."
      },
      {
        "id": "D",
        "text": "Install the banking server's public certificate into the FortiGate local certificate store."
      }
    ],
    "correct": ["A"],
    "explanation": "Certificate-pinned applications expect the exact upstream server certificate and reject FortiGate's re-signed MITM certificate, while banking sites are often excluded for privacy/compliance. Adding those FQDNs, addresses, or FortiGuard categories (e.g., Finance and Banking) to the SSL Inspection Exemptions list bypasses deep decryption while still allowing SNI/certificate inspection.",
    "learnMore": "FortiOS 7.6 Administration Guide - SSL inspection exemptions (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/47888/ssl-ssh-inspection)",
    "images": []
  },
  {
    "id": "RQ43",
    "number": 43,
    "displayIndex": 43,
    "domain": "07 - Certificate Operations",
    "prompt": "In an SSL/SSH Inspection profile using **Deep Inspection**, an administrator sets **Untrusted SSL Certificates** (`untrusted-ssl-cert`) to **Allow**. A user visits an HTTPS site whose upstream server certificate has **expired**.\n\nHow does FortiGate handle the certificate when re-signing it for the client?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate re-signs the certificate using its trusted CA (e.g., Fortinet_CA_SSL), so the client sees a valid trusted certificate without an untrusted-CA warning."
      },
      {
        "id": "B",
        "text": "FortiGate re-signs the certificate using its Untrusted CA (Fortinet_CA_Untrusted) so the client browser still displays a security warning, while allowing the user to proceed if accepted."
      },
      {
        "id": "C",
        "text": "FortiGate drops the TLS handshake immediately with a replacement block page."
      },
      {
        "id": "D",
        "text": "FortiGate automatically disables Deep Inspection for the rest of the user's session and forwards the raw server certificate."
      }
    ],
    "correct": ["B"],
    "explanation": "When 'Untrusted SSL Certificates' is set to 'Allow' under Deep Inspection, FortiGate does NOT mask an invalid/expired upstream server certificate with its trusted CA; instead, it re-signs it with 'Fortinet_CA_Untrusted' so the user's browser still warns them while letting them click through. Setting it to 'Block' drops the connection.",
    "learnMore": "FortiOS 7.6 Administration Guide - Untrusted SSL certificates (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/47888/ssl-ssh-inspection)",
    "images": []
  },
  {
    "id": "RQ44",
    "number": 44,
    "displayIndex": 44,
    "domain": "08 - Antivirus",
    "prompt": "An administrator compares FortiGate's **Antivirus Signature Databases** (`Normal`, `Extended`, and `Extreme`) on a mid-range FortiGate appliance. Which statement is accurate?",
    "options": [
      {
        "id": "A",
        "text": "The Extreme database contains signatures for active threats plus older/legacy malware no longer seen in the wild, consuming the most memory and available only on eligible models."
      },
      {
        "id": "B",
        "text": "The Normal database includes AI/heuristic zero-day sandboxing while the Extreme database only scans HTTP traffic."
      },
      {
        "id": "C",
        "text": "The Extended database is smaller than Normal and disables zip archive scanning."
      },
      {
        "id": "D",
        "text": "All three databases contain identical signatures; they only differ in FortiGuard update frequency."
      }
    ],
    "correct": ["A"],
    "explanation": "FortiGuard Antivirus databases scale from Normal (latest active threats, lowest memory footprint) to Extended (adds older/less active threats) to Extreme (includes all historical/legacy malware signatures, requiring higher RAM and supported models).",
    "learnMore": "FortiOS 7.6 Administration Guide - Antivirus databases (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/832609/antivirus)",
    "images": []
  },
  {
    "id": "RQ45",
    "number": 45,
    "displayIndex": 45,
    "domain": "08 - Antivirus",
    "prompt": "An organization integrates **FortiSandbox** with a FortiGate Antivirus profile in **Proxy-based** inspection mode and enables **FortiSandbox Inline Scanning** (`Hold suspicious files until FortiSandbox verdict`).\n\nWhat trade-off does Inline Scanning introduce compared to standard asynchronous FortiSandbox submission?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate delivers the file immediately to the user without delay and only alerts the administrator afterward if malicious."
      },
      {
        "id": "B",
        "text": "FortiGate buffers/holds suspicious unknown files from reaching the endpoint until FortiSandbox returns a clean or malicious verdict, improving zero-day prevention at the cost of download latency."
      },
      {
        "id": "C",
        "text": "FortiGate disables all local AV signatures and sends 100% of traffic—including known clean files—to FortiSandbox."
      },
      {
        "id": "D",
        "text": "Inline scanning only works when Flow-based inspection mode is forced on the firewall policy."
      }
    ],
    "correct": ["B"],
    "explanation": "Standard FortiSandbox submission forwards the file to the client while scanning asynchronously (great for performance, but the user receives zero-day files before the verdict). Inline Scanning (available in Proxy-based AV) holds suspicious files until FortiSandbox finishes analyzing them, blocking malicious files before delivery at the expense of added latency.",
    "learnMore": "FortiOS 7.6 Administration Guide - FortiSandbox inline scanning (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/832609/antivirus)",
    "images": []
  },
  {
    "id": "RQ46",
    "number": 46,
    "displayIndex": 46,
    "domain": "09 - Web Filtering",
    "prompt": "An administrator configures a Web Filter profile to **Block** the `Streaming Media and Download` FortiGuard category, while allowing `youtube.com` to be logged without blocking.\n\nIf the administrator adds `*youtube.com*` to the **Static URL Filter**, which **Action** must be chosen?",
    "options": [
      {
        "id": "A",
        "text": "Allow — bypasses all remaining FortiGuard category checks immediately."
      },
      {
        "id": "B",
        "text": "Monitor — allows traffic past the Static URL Filter, continues evaluating FortiGuard categories (so YouTube still gets blocked), and logs the URL."
      },
      {
        "id": "C",
        "text": "Exempt — bypasses remaining FortiGuard category filtering for the matching URL while still letting other Streaming Media sites be blocked."
      },
      {
        "id": "D",
        "text": "Block — disables category lookup and redirects to SafeSearch."
      }
    ],
    "correct": ["C"],
    "explanation": "A classic NSE 4 trap: in FortiGate Static URL Filtering, 'Allow' and 'Monitor' still continue to the FortiGuard Category Based Filter (so 'Streaming Media' will still block youtube.com!). Only 'Exempt' (with logging enabled if desired) bypasses the remaining FortiGuard category filter and AV checks for that URL.",
    "learnMore": "FortiOS 7.6 Administration Guide - Static URL filter actions (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/371670/static-url-filter)",
    "images": []
  },
  {
    "id": "RQ47",
    "number": 47,
    "displayIndex": 47,
    "domain": "09 - Web Filtering",
    "prompt": "A company wants to reclassify `intranet-partner.org` from FortiGuard's `Newly Observed Domain` category (which is blocked) into a custom local category `Approved_Partners` (which is set to Allow) **without** exempting it from Antivirus or DLP inspection.\n\nWhich Web Filter feature accomplishes this?",
    "options": [
      {
        "id": "A",
        "text": "Web Rating Override"
      },
      {
        "id": "B",
        "text": "Static URL Filter with Action = Exempt"
      },
      {
        "id": "C",
        "text": "FortiGuard Quota Enforcement"
      },
      {
        "id": "D",
        "text": "Disable FortiGuard Category Based Filter"
      }
    ],
    "correct": ["A"],
    "explanation": "Web Rating Override reassigns a specific domain/URL to a different FortiGuard or custom local category so it follows that category's action while still receiving full Antivirus/DLP inspection (unlike Static URL Filter 'Exempt', which skips further AV/web-filter checks).",
    "learnMore": "FortiOS 7.6 Administration Guide - Web Rating Overrides (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/535613/web-rating-overrides)",
    "images": []
  },
  {
    "id": "RQ48",
    "number": 48,
    "displayIndex": 48,
    "domain": "09 - Web Filtering",
    "prompt": "During a WAN routing outage, a FortiGate loses connectivity to **FortiGuard Web Filtering servers** (`ftgd-wf`). By default, how does FortiGate treat HTTPS/HTTP web requests whose domain is not already in the local FortiGuard rating cache?",
    "options": [
      {
        "id": "A",
        "text": "FortiGate allows all uncached websites automatically until FortiGuard connectivity returns."
      },
      {
        "id": "B",
        "text": "FortiGate blocks uncached websites with a FortiGuard rating error unless 'Allow websites when a rating error occurs' (options error-allow) is enabled in the Web Filter profile."
      },
      {
        "id": "C",
        "text": "FortiGate automatically switches the firewall policy to Proxy-based inspection."
      },
      {
        "id": "D",
        "text": "FortiGate drops only HTTP traffic while allowing all HTTPS traffic by default."
      }
    ],
    "correct": ["B"],
    "explanation": "By default, FortiGuard Web Filtering fails closed: if FortiGate cannot reach FortiGuard rating servers and the URL is not in the local cache, requests are blocked with a rating error. Enabling 'Allow websites when a rating error occurs' ('set options error-allow' under 'config ftgd-wf') switches it to fail-open.",
    "learnMore": "FortiOS 7.6 Administration Guide - FortiGuard Web Filter rating errors (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/523390/web-filter)",
    "images": []
  },
  {
    "id": "RQ49",
    "number": 49,
    "displayIndex": 49,
    "domain": "09 - Web Filtering",
    "prompt": "Which two Web Filter capabilities require **Proxy-based** inspection mode (and Deep SSL Inspection for HTTPS) rather than Flow-based Certificate Inspection? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "Enforcing SafeSearch on search engines and restricting YouTube access to specific allowed channel IDs"
      },
      {
        "id": "B",
        "text": "Blocking a domain purely based on its FortiGuard category via TLS SNI"
      },
      {
        "id": "C",
        "text": "Using a Web Content Filter to block pages containing specific keywords inside HTTPS web page bodies"
      },
      {
        "id": "D",
        "text": "Applying the 'Monitor' action to a FortiGuard category"
      }
    ],
    "correct": ["A", "C"],
    "explanation": "Restricting YouTube by Channel ID / SafeSearch header injection and scanning HTTP/HTTPS body text with Web Content Filters require HTTP header/body modification or full payload inspection—requiring Proxy-based mode and Deep SSL Inspection for HTTPS. Category blocking/monitoring by domain works in Flow-based mode with Certificate Inspection.",
    "learnMore": "FortiOS 7.6 Administration Guide - Web Filter inspection modes (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/523390/web-filter)",
    "images": []
  },
  {
    "id": "RQ50",
    "number": 50,
    "displayIndex": 50,
    "domain": "10 - IPS & Application Control",
    "prompt": "An administrator creates an **IPS Sensor** with two entries in the IPS Signatures and Filters table:\n1. Top entry: **IPS Signature Override** for signature `Apache.Log4j.Error.Log.Remote.Code.Execution` -> Action: **Block**\n2. Bottom entry: **IPS Filter** matching `Severity: Critical, High`, `Target: Server` -> Action: **Monitor**\n\nWhen traffic triggers the `Apache.Log4j` signature (which has Severity Critical and Target Server), what action does FortiGate take?",
    "options": [
      {
        "id": "A",
        "text": "Monitor, because IPS Filters always take precedence over individual Signature Overrides."
      },
      {
        "id": "B",
        "text": "Block, because IPS evaluates entries top-down (and individual signature overrides take precedence over filters when ordered above)."
      },
      {
        "id": "C",
        "text": "Pass without logging, because conflicting actions cancel each other out."
      },
      {
        "id": "D",
        "text": "Quarantine the source IP permanently on the FortiGate."
      }
    ],
    "correct": ["B"],
    "explanation": "FortiGate evaluates IPS Signatures and Filters from top to bottom (first match wins, and specific signature overrides placed above broad filters override the filter's action). Here, the top entry matches the specific Log4j signature and executes 'Block'.",
    "learnMore": "FortiOS 7.6 Administration Guide - IPS signatures and filters (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/794895/intrusion-prevention)",
    "images": []
  },
  {
    "id": "RQ51",
    "number": 51,
    "displayIndex": 51,
    "domain": "10 - IPS & Application Control",
    "prompt": "An organization wants to limit **total** bandwidth consumed by all `Video/Audio` applications to `10 Mbps` across the entire office, while simultaneously ensuring **no single user** can consume more than `1 Mbps` of `BitTorrent` traffic.\n\nWhich Traffic Shaping policies should be configured?",
    "options": [
      {
        "id": "A",
        "text": "Apply a Shared Shaper (10 Mbps max) for Video/Audio and a Per-IP Shaper (1 Mbps max) for BitTorrent in Traffic Shaping Policies."
      },
      {
        "id": "B",
        "text": "Apply a Per-IP Shaper (10 Mbps) for Video/Audio and a Reverse Shaper (1 Mbps) for BitTorrent."
      },
      {
        "id": "C",
        "text": "Use two Shared Shapers with Priority Low; FortiGate automatically divides bandwidth equally per IP."
      },
      {
        "id": "D",
        "text": "Configure Guaranteed Bandwidth = 10 Mbps on the physical interface; Application Control cannot be referenced in Traffic Shaping Policies."
      }
    ],
    "correct": ["A"],
    "explanation": "A Shared Shaper enforces an aggregate maximum/guaranteed bandwidth shared across all sessions matching that Traffic Shaping Policy (10 Mbps total for Video/Audio). A Per-IP Shaper enforces a bandwidth cap independently for each source/destination IP address (1 Mbps per user for BitTorrent).",
    "learnMore": "FortiOS 7.6 Administration Guide - Application Traffic Shaping (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/205940/traffic-shaping)",
    "images": []
  },
  {
    "id": "RQ52",
    "number": 52,
    "displayIndex": 52,
    "domain": "11 - IPsec VPN",
    "prompt": "A branch FortiGate sits behind an ISP CPE router performing **Source NAT (PAT)** on all outbound traffic. The branch initiates an **IPsec VPN** tunnel to `HQ-FGT` (which has a static public IP). **NAT Traversal (NAT-T)** is enabled on both FortiGates.\n\nWhich two behaviors occur during tunnel negotiation and encrypted data transfer? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "During Phase 1 IKE negotiation, both peers exchange NAT-D (NAT Detection) payloads over UDP port 500 to detect the intermediate NAT device."
      },
      {
        "id": "B",
        "text": "Once NAT is detected, IKE and ESP packets are encapsulated inside UDP port 4500 so they can traverse the ISP NAT router."
      },
      {
        "id": "C",
        "text": "FortiGate automatically disables ESP encryption and sends traffic over TCP port 443."
      },
      {
        "id": "D",
        "text": "IKEv1 Main Mode with pre-shared keys supports dynamic branch IPs without Peer IDs when NAT-T is enabled."
      }
    ],
    "correct": ["A", "B"],
    "explanation": "NAT-T uses NAT-D payloads during IKE Phase 1 (UDP 500) to detect whether any NAT device sits between peers. If NAT is detected, peers float to UDP port 4500 and encapsulate ESP (IP protocol 50, which lacks ports and breaks PAT) inside UDP 4500.",
    "learnMore": "FortiOS 7.6 Administration Guide - NAT Traversal in IPsec (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/697543/phase-1-configuration)",
    "images": []
  },
  {
    "id": "RQ53",
    "number": 53,
    "displayIndex": 53,
    "domain": "12 - SD-WAN Configuration",
    "prompt": "An administrator configures an SD-WAN zone `Underlay_WAN` containing `port1` and `port2`. Now the administrator wants to delete the default `virtual-wan-link` zone **or** move `port1` into a newly created firewall policy.\n\nWhich two statements about SD-WAN zones and interfaces are true? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "The default SD-WAN zone 'virtual-wan-link' cannot be deleted."
      },
      {
        "id": "B",
        "text": "Once an interface (such as port1) is added as an SD-WAN member, firewall policies must reference the SD-WAN zone (e.g., Underlay_WAN) rather than the individual port1 interface directly."
      },
      {
        "id": "C",
        "text": "An interface that is already referenced in existing firewall policies can be added directly as an SD-WAN member without removing those policy references."
      },
      {
        "id": "D",
        "text": "Static routes must always point to individual member interfaces rather than the SD-WAN zone."
      }
    ],
    "correct": ["A", "B"],
    "explanation": "In FortiOS, the default 'virtual-wan-link' zone cannot be deleted (even if empty). Also, an interface must have zero references before joining SD-WAN, and once it becomes an SD-WAN member, firewall policies and default static routes reference the SD-WAN zone rather than the individual member interface.",
    "learnMore": "FortiOS 7.6 Administration Guide - SD-WAN Members and Zones (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/91745/members-and-zones)",
    "images": []
  },
  {
    "id": "RQ54",
    "number": 54,
    "displayIndex": 54,
    "domain": "12 - SD-WAN Configuration",
    "prompt": "An administrator configures an SD-WAN rule for bulk backup traffic (`Backup_Rule`) with strategy **Maximize Bandwidth (SLA)** (`mode load-balance`) across `port1` and `port2` (`sla-compare-method` / SLA target: Latency <= 50 ms), and an **Implicit SD-WAN Rule** sits at the bottom of the SD-WAN rule list.\n\nWhat happens if **both** `port1` and `port2` meet the SLA target for `Backup_Rule`, versus when a packet does **not** match any explicit SD-WAN rule?",
    "options": [
      {
        "id": "A",
        "text": "Maximize Bandwidth (SLA) load-balances sessions round-robin across all SLA-compliant members (port1 and port2); traffic matching no explicit SD-WAN rule falls through to the Implicit SD-WAN rule (and standard FIB lookup)."
      },
      {
        "id": "B",
        "text": "Maximize Bandwidth (SLA) sends 100% of traffic through port1 only; traffic matching no explicit rule is dropped by Policy 0."
      },
      {
        "id": "C",
        "text": "Maximize Bandwidth (SLA) bonds port1 and port2 at Layer 2 using LACP."
      },
      {
        "id": "D",
        "text": "Traffic matching no explicit SD-WAN rule bypasses the routing table completely."
      }
    ],
    "correct": ["A"],
    "explanation": "Maximize Bandwidth (SLA) distributes sessions across all SD-WAN members in the rule that meet the configured Performance SLA target (round-robin load balancing by default). Traffic that does not match any user-defined SD-WAN rule hits the Implicit SD-WAN rule at the bottom, which load-balances according to its configured algorithm and active FIB routes.",
    "learnMore": "FortiOS 7.6 Administration Guide - SD-WAN Maximize Bandwidth (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/235969/maximize-bandwidth-sla)",
    "images": []
  },
  {
    "id": "RQ55",
    "number": 55,
    "displayIndex": 55,
    "domain": "13 - High Availability (HA)",
    "prompt": "An Active-Passive FGCP HA cluster fails over from `FGT-A` to `FGT-B`. Upstream switches still have `FGT-A`'s old port MAC mappings in their CAM tables, and users have active **TCP** and **UDP** sessions traversing the firewall.\n\nWhich two HA settings ensure minimal packet loss during failover? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "FGCP assigns shared Virtual MAC addresses to cluster interfaces and sends Gratuitous ARP packets from the new Primary (FGT-B) so upstream switches immediately update their MAC tables."
      },
      {
        "id": "B",
        "text": "Enabling 'session-pickup' (and 'session-pickup-connectionless' for UDP/ICMP) synchronizes active session state tables so established sessions survive failover without resetting."
      },
      {
        "id": "C",
        "text": "Enabling 'override' forces switches to flush ARP caches every 5 seconds even without failover."
      },
      {
        "id": "D",
        "text": "Disabling heartbeat interfaces prevents split-brain ARP broadcasts."
      }
    ],
    "correct": ["A", "B"],
    "explanation": "FGCP uses Virtual MAC addresses on data interfaces and sends Gratuitous ARP upon failover so switches immediately redirect frames to the new Primary. Enabling 'session-pickup' synchronizes TCP sessions (with 'session-pickup-connectionless' adding UDP/ICMP session sync) so active flows fail over seamlessly.",
    "learnMore": "FortiOS 7.6 Administration Guide - HA Session Pickup & Virtual MAC (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/664667/high-availability)",
    "images": []
  },
  {
    "id": "RQ56",
    "number": 56,
    "displayIndex": 56,
    "domain": "13 - High Availability (HA)",
    "prompt": "An administrator configures an HA cluster (`group-id 1`) and wants to manage **each cluster member individually** over `mgmt` using unique IP addresses (e.g., `10.255.1.11` for Primary and `10.255.1.12` for Secondary) without those IPs synchronizing between units.\n\nWhich HA feature must be configured?",
    "options": [
      {
        "id": "A",
        "text": "HA Dedicated Management Interface (`set ha-mgmt-status enable`)"
      },
      {
        "id": "B",
        "text": "Port Monitoring (`set monitor mgmt`)"
      },
      {
        "id": "C",
        "text": "Link Failover Threshold (`set link-failed-signal enable`)"
      },
      {
        "id": "D",
        "text": "Heartbeat Interface Priority (`set hbdev mgmt 100`)"
      }
    ],
    "correct": ["A"],
    "explanation": "Enabling 'ha-mgmt-status' (In-band / Out-of-band Dedicated Management Interface) reserves a management interface whose IP address and gateway are excluded from HA configuration sync, allowing administrators to reach both the Primary and Secondary units directly on distinct management IPs.",
    "learnMore": "FortiOS 7.6 Administration Guide - Out-of-band HA management (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/478791/out-of-band-management-with-reserved-management-interfaces)",
    "images": []
  },
  {
    "id": "RQ57",
    "number": 57,
    "displayIndex": 57,
    "domain": "14 - Diagnostics & Troubleshooting",
    "prompt": "An administrator updates a firewall policy to **block** a previously allowed server (`198.51.100.55`), **and** notices in `diagnose sys session list` that an existing long-lived session to `198.51.100.55` still remains active and displays `state=may_dirty npu`.\n\nWhy is traffic for that existing session still passing, and how should the administrator handle it?",
    "options": [
      {
        "id": "A",
        "text": "The 'may_dirty' flag indicates the session is flagged for re-evaluation, or it remains offloaded on the NPU; clearing the matching session via 'diagnose sys session filter' and 'diagnose sys session clear' immediately terminates the old flow."
      },
      {
        "id": "B",
        "text": "The 'may_dirty' flag means the session is corrupted and FortiGate will reboot automatically in 60 seconds."
      },
      {
        "id": "C",
        "text": "FortiGate never re-evaluates existing sessions after a policy change unless 'execute factoryreset' is run."
      },
      {
        "id": "D",
        "text": "The 'npu' flag means the session is exempt from all firewall policies permanently."
      }
    ],
    "correct": ["A"],
    "explanation": "Existing offloaded/long-lived sessions can continue until re-evaluated or cleared. Using 'diagnose sys session filter ...' followed by 'diagnose sys session clear' removes matching active sessions from both the kernel and NPU session tables so new packets must undergo fresh policy/route lookup.",
    "learnMore": "FortiOS 7.6 Administration Guide - Session table diagnostics (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/54688/debugging-the-packet-flow)",
    "images": []
  },
  {
    "id": "RQ58",
    "number": 58,
    "displayIndex": 58,
    "domain": "14 - Diagnostics & Troubleshooting",
    "prompt": "Running `diagnose hardware sysinfo conserve` shows the FortiGate is in **Extreme** conserve mode (`memory-use-threshold-extreme` = `95%` reached). What are the default Green, Red, and Extreme memory thresholds in FortiOS 7.6, and what happens at **95%**?",
    "options": [
      {
        "id": "A",
        "text": "Green 70%, Red 80%, Extreme 90%; at 90% FortiGate only disables logging."
      },
      {
        "id": "B",
        "text": "Green 82%, Red 88%, Extreme 95%; at 95% (Extreme), FortiGate begins actively dropping all new sessions until memory drops."
      },
      {
        "id": "C",
        "text": "Green 82%, Red 88%, Extreme 95%; at 95% FortiGate passes all new sessions un-inspected."
      },
      {
        "id": "D",
        "text": "Green 85%, Red 90%, Extreme 98%; at 98% FortiGate fails over HA."
      }
    ],
    "correct": ["B"],
    "explanation": "Default FortiOS memory conserve mode thresholds are: Green = 82% (exit conserve mode), Red = 88% (enter conserve mode—fail-open/off proxy AV behavior applies), and Extreme = 95% (FortiGate actively drops all new sessions to prevent a kernel crash).",
    "learnMore": "FortiOS 7.6 Administration Guide - Memory conserve thresholds (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/142862/memory-conserve-mode)",
    "images": []
  },
  {
    "id": "RQ59",
    "number": 59,
    "displayIndex": 59,
    "domain": "15 - FortiGate in the Cloud",
    "prompt": "An architect is deploying **FortiGate-VM** instances in AWS and Azure and must choose between **BYOL (Bring Your Own License)** and **PAYG (Pay-As-You-Go / On-Demand)** licensing.\n\nWhich two statements accurately distinguish BYOL and PAYG? (Choose two.)",
    "options": [
      {
        "id": "A",
        "text": "BYOL requires purchasing a license upfront from Fortinet (or through FortiFlex) and uploading/activating the license token on the FortiGate-VM."
      },
      {
        "id": "B",
        "text": "PAYG bundles the FortiGate-VM license, FortiGuard services, and FortiCare support into hourly/annual cloud marketplace billing without manual license file activation."
      },
      {
        "id": "C",
        "text": "PAYG instances cannot be deployed inside an AWS VPC with multiple network interfaces."
      },
      {
        "id": "D",
        "text": "BYOL licenses automatically scale up vCPU capacity indefinitely at zero extra cost."
      }
    ],
    "correct": ["A", "B"],
    "explanation": "BYOL uses pre-purchased Fortinet licenses (or FortiFlex points) activated via license file/FortiCare token and tied to vCPU capacity. PAYG (On-Demand) is billed directly through the AWS/Azure Marketplace hourly/annually and includes FortiCare/FortiGuard bundles automatically.",
    "learnMore": "FortiOS Public Cloud Documentation - BYOL vs PAYG licensing (https://docs.fortinet.com/document/fortigate-public-cloud/7.6.0/aws-administration-guide/107269/licensing)",
    "images": []
  },
  {
    "id": "RQ60",
    "number": 60,
    "displayIndex": 60,
    "domain": "15 - FortiGate in the Cloud",
    "prompt": "An administrator deploys a **FortiGate-VM** as a centralized transit firewall in **AWS** with two Elastic Network Interfaces (`port1` on the Public/WAN subnet and `port2` on the Private/LAN subnet). Outbound EC2 traffic reaches `port2`, **but** AWS drops the forwarded packets before they exit or return to the EC2 subnet.\n\nWhich mandatory cloud NIC setting was likely forgotten on the FortiGate-VM's ENIs?",
    "options": [
      {
        "id": "A",
        "text": "Disabling AWS Source/Destination Check on the FortiGate-VM's network interfaces (and IP Forwarding on Azure NICs)."
      },
      {
        "id": "B",
        "text": "Enabling Jumbo Frames (MTU 9001) on the AWS Internet Gateway."
      },
      {
        "id": "C",
        "text": "Converting port1 and port2 into an 802.3ad LACP aggregate interface inside AWS."
      },
      {
        "id": "D",
        "text": "Enabling FGCP multicast heartbeat on AWS subnets."
      }
    ],
    "correct": ["A"],
    "explanation": "Public clouds (AWS Source/Destination Check, Azure IP Forwarding) block a VM from forwarding packets whose source or destination IP does not belong to the VM's own NIC unless Source/Destination Check is disabled on AWS ENIs (or IP Forwarding is enabled in Azure).",
    "learnMore": "FortiGate AWS Administration Guide - Source/Destination Check (https://docs.fortinet.com/document/fortigate-public-cloud/7.6.0/aws-administration-guide/478886/deploying-fortigate-vm-on-aws)",
    "images": []
  },
  {
    "id": "RQ61",
    "number": 61,
    "displayIndex": 61,
    "domain": "15 - FortiGate in the Cloud",
    "prompt": "An administrator manages dynamic auto-scaling web servers in **AWS / Azure** behind a FortiGate-VM and wants firewall policies to update automatically as new cloud VMs spin up with tag `Env=Production`.\n\nWhich FortiOS feature should be configured?",
    "options": [
      {
        "id": "A",
        "text": "An SDN Connector (AWS/Azure) paired with dynamic firewall Address Objects referencing cloud metadata tags"
      },
      {
        "id": "B",
        "text": "An FSSO DC Agent installed on the AWS EC2 metadata server"
      },
      {
        "id": "C",
        "text": "A wildcard FQDN address object set to *.amazonaws.com"
      },
      {
        "id": "D",
        "text": "Static ARP entries configured manually per Auto Scaling group"
      }
    ],
    "correct": ["A"],
    "explanation": "FortiGate SDN Connectors integrate with cloud APIs (AWS, Azure, GCP, Kubernetes) to dynamically query instance IPs based on tags, VPCs, or security groups and populate dynamic firewall address objects automatically without manual IP updates.",
    "learnMore": "FortiOS 7.6 Administration Guide - SDN Connectors (https://docs.fortinet.com/document/fortigate/7.6.0/administration-guide/317014/sdn-connectors)",
    "images": []
  },
  {
    "id": "RQ62",
    "number": 62,
    "displayIndex": 62,
    "domain": "16 - FortiSASE",
    "prompt": "An enterprise compares **FortiSASE Agent-based SIA** (using FortiClient) with **FortiSASE Agentless SIA** (using a PAC file and explicit SWG).\n\nWhich statement accurately contrasts these two onboarding methods?",
    "options": [
      {
        "id": "A",
        "text": "Agent-based SIA uses FortiClient to tunnel all endpoint traffic to FortiSASE Firewall-as-a-Service (FWaaS) via VPN policies, whereas Agentless SIA proxies only HTTP/HTTPS web traffic via SWG and lets non-web traffic bypass FortiSASE."
      },
      {
        "id": "B",
        "text": "Agentless SIA inspects all non-web TCP/UDP traffic (SSH, RDP, SMB) using the PAC file."
      },
      {
        "id": "C",
        "text": "Agent-based SIA cannot enforce Web Filtering or Antivirus profiles."
      },
      {
        "id": "D",
        "text": "Agentless SIA requires deploying a FortiExtender at every remote employee's home."
      }
    ],
    "correct": ["A"],
    "explanation": "Agent-based SIA uses FortiClient to establish a full-tunnel connection to FortiSASE FWaaS, securing all web and non-web traffic under VPN policies. Agentless SIA uses an explicit SWG with a PAC file, which handles browser HTTP/HTTPS traffic only—non-web traffic goes directly to the internet bypassing FortiSASE.",
    "learnMore": "FortiSASE Architecture Guide - Agent-based vs Agentless SIA (https://docs.fortinet.com/document/fortisase/latest/architecture-guide/710519/sia-for-agent-based-remote-users)",
    "images": []
  },
  {
    "id": "RQ63",
    "number": 63,
    "displayIndex": 63,
    "domain": "16 - FortiSASE",
    "prompt": "An administrator needs to eliminate **Shadow IT** visibility blind spots and prevent employees from uploading confidential documents to unsanctioned cloud storage apps (e.g., personal Dropbox/WeTransfer).\n\nWhich FortiSASE solution component directly provides CASB visibility and data protection for cloud apps?",
    "options": [
      {
        "id": "A",
        "text": "Secure SaaS Access (SSA)"
      },
      {
        "id": "B",
        "text": "Secure Private Access (SPA) ZTNA only"
      },
      {
        "id": "C",
        "text": "VXLAN-over-IPsec LAN Extension"
      },
      {
        "id": "D",
        "text": "HA Dedicated Management Interface"
      }
    ],
    "correct": ["A"],
    "explanation": "FortiSASE Secure SaaS Access (SSA) delivers inline/API CASB visibility for Shadow IT discovery and integrates DLP inspection to block unauthorized uploads of sensitive files to SaaS applications.",
    "learnMore": "FortiSASE Architecture Guide - Secure SaaS Access (SSA) (https://docs.fortinet.com/document/fortisase/latest/concept-guide/317016/ssa)",
    "images": []
  },
  {
    "id": "RQ64",
    "number": 64,
    "displayIndex": 64,
    "domain": "16 - FortiSASE",
    "prompt": "Remote employees connected to **FortiSASE** need granular, per-application access to internal corporate web and TCP applications hosted behind a headquarters **FortiGate** without exposing the entire internal LAN subnet.\n\nWhich FortiSASE **Secure Private Access (SPA)** architecture achieves this?",
    "options": [
      {
        "id": "A",
        "text": "ZTNA application gateway / access proxy on the corporate FortiGate paired with FortiClient ZTNA tags and FortiSASE posture checks"
      },
      {
        "id": "B",
        "text": "Configuring an explicit SWG PAC file pointing directly to the internal LAN private IP"
      },
      {
        "id": "C",
        "text": "Exposing all corporate internal subnets via 1-to-1 public VIPs without authentication"
      },
      {
        "id": "D",
        "text": "Disabling Security Fabric synchronization between FortiSASE and the headquarters FortiGate"
      }
    ],
    "correct": ["A"],
    "explanation": "FortiSASE Secure Private Access (SPA) supports ZTNA application access proxies on the corporate FortiGate (as well as SD-WAN SPA hubs), authenticating users, verifying device posture via ZTNA tags, and granting least-privilege access per application rather than exposing full network subnets.",
    "learnMore": "FortiSASE Architecture Guide - Secure Private Access (SPA) (https://docs.fortinet.com/document/fortisase/latest/architecture-guide/317017/spa)",
    "images": []
  }
];
