

# Pitch Deck: ENFORCER PSULogger

**Complete 12-Slide Executive Presentation for SECO-LARM (Lawrence)**

## Slide 1: Title Slide

**Headline:** ENFORCER PSULogger
**Subheadline:** Network Power-Supply Monitoring Module for EAP-3D4 / EAP-5D5Q
**Tagline:** Bringing Altronix LINQ-Class Visibility, Open MQTT API & Optional Cloud Mini-SaaS to the ENFORCER Installed Base — at 1/3 the Price
**Key Highlights (Bottom Bar):**

* Drop-in daughterboard for new & existing EAP enclosures (Model `PL-NET-1.0`, 11-pin pluggable TB 5.0 mm)
* Wired LAN (Ethernet 10/100, non-PoE) + Wi-Fi + `5–48V DC` + `USB-C` backup power
* External low-voltage split-core CT input (`AC MON CT`) for non-invasive 110/220V AC monitoring
* Open MQTT API (Zero Lock-In) + Optional SECO-LARM Mini-SaaS (mTLS Reverse-Tunnel Bridge)
* Monitoring-only (Non-Life-Safety) — FCC Part 15 Only
**Product Render:** `Gemini_Generated_Image_a8f2bbcd951f65f4.jpeg` | **Port Spec:** `PSULogger_Port_Spec_v1.md`
**Footer:** Prepared for Lawrence, SECO-LARM (ENFORCER) | December 2026

---

## Slide 2: The Problem (Silent Power Supplies & Expensive Truck Rolls)

**Headline:** Hundreds of Thousands of EAP Units in the Field — Zero Network Visibility

* **Current hardware gap:** ENFORCER `EAP-3D4` and `EAP-5D5Q` power supplies only provide **dry-contact supervision relays** (`AC Fail` / `Battery Fail` → alarm panel). There is no IP telemetry, no remote fault alerting, no current-draw anomaly detection, and no historical voltage/temperature logging.
* **Top 4 operational headaches for US integrators:**
1. **Expensive blind truck rolls:** Technicians drive across town only to discover a tripped breaker, momentary brownout, or aged backup battery.
2. **Silent lock & fuse failures:** Rising current draw (jammed maglock / shorted strike) or sudden drops (blown fuse / open circuit) go undetected until a customer loses access.
3. **Hidden battery degradation:** Elevated temperatures inside sealed metal cabinets silently destroy SLA batteries months before a real power outage hits.
4. **Zero post-incident forensics:** When a reader or access controller reboots randomly, installers have no proof whether the cause was a utility sag, a lock inrush spike, or faulty wiring.


* **Market pricing gap:** Altronix locks basic network monitoring behind a heavy price moat (**$129–$349** per module), which is nearly the cost of an entire SECO-LARM `EAP-5D5Q` (**$179–$215**).

---

## Slide 3: The Solution (Drop-In Network Daughterboard)

**Headline:** Universal Power. Wired LAN + Wi-Fi. USB-C Backup. Zero Life-Safety Risk.
**Core Message:** A compact, non-invasive monitoring module that mounts inside any existing or new ENFORCER EAP enclosure — instantly turning a "dumb" power supply into a networked, diagnostic-ready asset without modifying lock-power wiring.

**Key Hardware & Design Choices:**

* **Wired Ethernet (10/100 LAN via W5500, non-PoE) + Wi-Fi (ESP32-S3):** Commercial access-control closets often prohibit Wi-Fi on corporate security policies. Built-in Ethernet ensures immediate IT acceptance, while Wi-Fi supports rapid commissioning and remote gate/retrofit sites.
* **Universal DC Power Input (`PWR IN`: `5–48V DC`):** Runs directly off the controller or power supply DC bus (12V/24V/48V) with full surge, transient, and reverse-polarity protection — and simultaneously monitors `V_BUS` voltage (tapped *before* the input diode).
* **Parallel Battery Tap (`BAT MON`: `B+`, `GND`):** High-Z parallel connection across SLA backup batteries (float/load voltage & SOH trend) without interrupting the battery circuit.
* **PSU Supervision Relay Inputs (`RELAY IN`: `AC`, `BAT`, `COM`):** Reads Form-C dry-contact outputs (`AC Fail`, `Battery Fail`, incl. optional `2.2 kΩ` EOL) from `EAP-3D4` / `EAP-5D5Q`.
* **Low-Voltage CT Clamp Port (`AC MON CT`: `CT+`, `CT-`):** Accepts an external split-core CT clamp snapped around the 110/220V AC supply wire — zero high voltage on the PCB, keeping compliance strictly **FCC Part 15 only**.
* **Isolated Lock Rail Monitor (`LOCK SENSE`: `LOCK+`, `LOCK-`, Yellow 2-pin TB):** Non-invasive parallel differential `0–30V AC/DC` input (48V protection, isolated from `PWR IN GND` to prevent ground loops). Auto-detects `12/24V DC` (polarity-agnostic) vs `24V AC RMS` — monitoring US split-power lock rails (e.g., Altronix `AL600ULACM/ACM8`, LifeSafety Power `FlexPower`, `24VAC` strikes) in the same **$69** box without sitting in series with lock power.
* **USB-C Port (`USB-C BACKUP / PWR`):** Can power the module from any standard USB-C power bank or UPS rail during deep brownouts or complete AC/battery collapse — **guaranteeing the final "power-lost" alert is transmitted** — while also serving for effortless local configuration and firmware diagnostics.
* **Non-Invasive Monitoring-Only Architecture:** Never sits in series to interrupt lock or battery power → **strictly non-life-safety**, **FCC Part 15 only** (no UL 294 re-certification required, cutting compliance time and cost dramatically).
* **Built-In Status Indicators & Mounting:** 5 high-visibility LEDs (`PWR`, `LAN`, `Wi-Fi`, `MQTT`, `FAULT`), buzzer grille, `SETUP` button, and keyhole mounting ears for steel cabinets.

---

## Slide 4: Product Roadmap (Phase 1 MVP vs Phase 2)

**Headline:** Fast 2–4 Month Launch with Built-In Hardware Longevity & SaaS Upside

| Domain | Phase 1 — MVP (2–4 Months) | Phase 2 — Firmware / Add-On / Cloud (v2) |
| --- | --- | --- |
| **Hardware** | ESP32-S3 + **Ethernet LAN (W5500)** + Wi-Fi + **5–48V AC/DC** + **USB-C backup power** + DC/Batt/Current/Temp sense + 2 dry-contact inputs (EAP relays) + Tamper input | **Remote Output Reboot Module:** Optional separate add-on relay board for hard-resetting locked panels/switches (kept separate to protect MVP non-life-safety / FCC-only scope) |
| **Local Interface & Open APIs** | **Local Web-UI** (live V/I/T, 24h / 7d / 30d charts, CSV log export, threshold setup) + **Open Onboard MQTT API** + **SNMP v2c Traps** | **Enterprise VMS / Access Connectors:** Native plugins for Genetec, Milestone, Avigilon, and extended REST API webhooks |
| **Optional SECO-LARM Mini-SaaS** | Lightweight cloud service priced by monitoring points: **Email alerts**, **Webhooks**, and **cloud mTLS Reverse-Tunnel Bridge** (remote Web-UI access behind NAT) | **White-Label Multi-Tenant Fleet Map:** Regional dealer dashboards, SLA uptime reports, and automated client PDF summaries |
| **Logging & Diagnostics** | 5-min ring buffer (**6–8 months** local LittleFS) + **30-sec pre-fault black-box dump** + reset-reason tracking | **Automated Battery Load Test:** Scheduled capacity check via optional external load resistor accessory |
| **Security & Maintenance** | Signed OTA firmware updates with automatic rollback + encrypted local config backup/restore | **Same core PCB — zero hardware redesign required** |

---

## Slide 5: Open Architecture — MQTT API, SNMP & Zero Vendor Lock-In

**Headline:** Self-Host Free Forever — Built to Win Over US Integrators & IT Teams
**Core Message:** Most access-control brands force integrators into expensive, proprietary cloud ecosystems. ENFORCER PSULogger takes the opposite approach: **complete openness out of the box.**

* **Open Onboard MQTT API (Included Free):**
* Publishes clean, documented JSON payloads for voltage, current, battery status, temperature, relay states, tamper, and fault events.
* Integrators can connect PSULogger directly to their own **Mosquitto / EMQX broker, Home Assistant, Node-RED, Zabbix, Grafana, or custom BMS/PSIM** — zero recurring fees, zero vendor lock-in.
* Supports **TLS encryption**, custom topic prefixes, LWT (Last Will & Testament) offline detection, and configurable publish intervals (event-driven + heartbeat).


* **SNMP v2c Traps & Polling:**
* Drops straight into existing enterprise IT monitoring tools (**PRTG, Zabbix, SolarWinds, Datadog, Nagios**) alongside network switches and NVRs.


* **Local Web-UI (Zero Cloud Dependency):**
* Accessible directly on the local LAN IP for commissioning, threshold calibration, real-time graphs, and one-click CSV log export.


* **Why Distributors & Installers Love This:**
* Removes the #1 objection at the distributor counter: *"Will my customer be forced to pay a monthly fee just to read voltage?"* — **No.**



---

## Slide 6: Optional SECO-LARM Mini-SaaS (Turnkey Recurring Revenue)

**Headline:** Turn Open Hardware into Predictable Recurring Revenue — Without Forcing It
**Core Message:** For small and mid-size integrators who do *not* want to deploy servers, configure SMTP app passwords, or set up VPNs, SECO-LARM can offer an optional, ultra-light **Mini-SaaS** for a **symbolic subscription fee scaled by the number of monitoring points**.

**What the Mini-SaaS Delivers (3 Core Capabilities):**

1. **Managed Email Notifications:** Reliable, deliverability-tuned Email alerts (no fighting blocked ports 465/587 or Gmail/Outlook SMTP credentials on customer networks). Includes anti-spam cooldowns and optional daily health digests.
2. **Outgoing Webhooks:** Push structured JSON fault and recovery events directly into Slack, Microsoft Teams, Discord, PagerDuty, ConnectWise, ServiceNow, or Zapier/Make ticketing workflows.
3. **Cloud mTLS Reverse-Tunnel Bridge:**
* The module establishes an outbound, mutually authenticated TLS (**mTLS**) tunnel to SECO-LARM's lightweight cloud bridge.
* Support engineers can securely open the unit's full **local Web-UI** remotely from a browser — **through strict customer NAT and firewalls, with zero port forwarding and zero VPN setup**.



**Symbolic Tiered Pricing (By Active Monitoring Points):**

* **Self-Hosted (Open MQTT / SNMP / Local Web-UI):** **$0 / month** (Free Forever)
* **Starter Pack (up to 10 points):** **~$9 – $15 / month** *(~$1.00–$1.50 per point)*
* **Integrator Pack (up to 50 points):** **~$39 – $49 / month** *(~$0.80–$1.00 per point)*
* **Fleet Pack (up to 250 points):** **~$149 – $199 / month** *(~$0.60–$0.80 per point)*

*(Low infrastructure cost: stateless MQTT/Webhook relay + lightweight mTLS proxy runs on minimal cloud CPU, generating 80%+ software gross margin.)*

---

## Slide 7: Key Parameters Measured, Logged & Alerted

**Headline:** Real Engineering Data — 6–8 Months Stored Locally, Instant Fault Forensics
**Subheadline:** Dual-loop sampling polls at 10 Hz in RAM to catch millisecond sags without wearing out Flash memory.

| Category | Measured in Real Time | Stored Locally / Published (MQTT, SNMP, Email, Webhook) |
| --- | --- | --- |
| **AC & DC Power** | AC Fail / Restore (via EAP dry-contact relay), DC bus voltage (`PWR IN`), isolated differential lock rail `V_LOCK` (`LOCK SENSE` `0–30V AC/DC`, auto-detects `12/24V DC` vs `24V AC`), min/max ripple & sag capture (**100 ms / 10 Hz RAM polling**) | Timestamped voltage sags (`50–200 ms` lock strike sags), brownout events, `FACP` fire-alarm disconnects, tripped `ACM8 PTC` fuses, AC loss/restore alerts (with 60s debounce) |
| **Load Current** | Total DC load current (non-invasive `INA226` shunt or Hall sensor) | High-current alerts (jammed/shorted lock) & sudden drops (blown fuse / disconnected lock) |
| **Battery & Enclosure** | Battery float/load voltage, Battery Fail relay, enclosure internal temperature (NTC / onboard sensor), cabinet **Tamper** contact | Low/dead battery alerts, light **SOH voltage-drop rate** during real AC outages, overheat warnings, door-open events |
| **Module Health** | Uptime, network link status (LAN/Wi-Fi), exact **Reset Reason** (Brownout / Watchdog / Power-On / OTA) | Post-reboot notification with exact reset reason, pre-crash uptime & firmware version |

**Smart Local Storage & Anti-Spam Engineering:**

* **6–8 Months Continuous History on 2 MB LittleFS:** Compact ~24-byte telemetry records saved every 5 minutes (~6.9 KB/day ≈ ~210 KB/month). RAM write-buffering flushes in batches to guarantee decades of Flash endurance.
* **30-Second Pre-Fault "Black Box" Snapshot:** Whenever AC fails, voltage sags below threshold, or current spikes, the module freezes and writes the preceding **30 seconds at 1-second resolution** — instant root-cause proof.
* **Notification Cooldown & Daily Digest:** Built-in rate limiting prevents email/webhook storms during flickering utility power, plus an optional daily *"All OK / 2 minor sags"* summary.

---

## Slide 8: Competitive Landscape (US Market)

**Headline:** Altronix LINQ-Class Monitoring at Less Than Half the Price — With Open APIs

| Feature / Price | Altronix LINQT2 | Altronix LINQ2 | Altronix LINQ8ACM | LifeSafety Power NL4 | ENFORCER PSULogger |
| --- | --- | --- | --- | --- | --- |
| **US Street Price** | **$129.00** | **$167.21** *(reg. $222.39)* | **$349.00** *(reg. $382.00)* | **$654.00** *(new)* | **$69 Street / $79 MSRP** |
| **Wired LAN (Ethernet)** | Yes | Yes | Yes | Yes | **Yes (W5500)** |
| **Wi-Fi + USB-C Backup** | No | No | No | No | **Yes** |
| **5–48V Universal Power** | Dedicated | Dedicated | Dedicated | Dedicated | **Yes** |
| **Open MQTT API (Free)** | No | No | No | No | **Yes (Zero Lock-In)** |
| **SNMP v2c Traps** | Yes | Yes | Yes | Yes | **Yes** |
| **mTLS Tunnel + Webhooks** | No | No | No | Enterprise only | **Optional Mini-SaaS** |
| **Local 6–8 Mo. Ring Log** | Limited | Limited | Limited | Enterprise | **Yes + 30s Pre-Fault Dump** |
| **Compliance Scope** | UL Listed | UL Listed | UL Listed | Enterprise / UL | **FCC Part 15 Only** *(Non-Life-Safety)* |

**Key Insight:** For an integrator buying a **$179–$215 SECO-LARM EAP-5D5Q**, paying **$167–$222** for an Altronix `LINQ2` makes no economic sense. At **$69 Street ($79 MSRP)** with a free **MQTT API** — plus an optional symbolic **Mini-SaaS** — PSULogger removes Altronix's primary competitive moat and becomes an automatic attach-rate upsell on every job.

---

## Slide 9: Unit Economics & US Channel Margin

**Headline:** High-Margin Upsell Designed for US Two-Tier Distribution
*(Estimated at 1,000–3,000 unit run, Taiwan manufacturing)*

* **Estimated Landed Cost (Taiwan → US):** **~$24 – $26** *(ESP32-S3, W5500 Ethernet + RJ45 magjack, 5–48V AC/DC PSU, USB-C backup rail, INA226 current/voltage/temp sense, protection circuitry, compact enclosure)*
* **Ongoing Royalty:** **$4 / unit** *(during recoupment: flexible $2–$3 credited or straight $4/unit after NRE)*
* **SECO-LARM Total Cost:** **~$28 – $30**
* **Wholesale (to Distributor — ADI / Wesco / JMAC):** **$55** → **SECO-LARM Gross Profit: ~$25 – $27 / unit (~46–49% margin)**
* **Dealer / Street Price:** **$69** *(~20% distributor margin)*
* **MSRP (List Price):** **$79** *(room for EAP-5D5Q + PSULogger bundle promotions)*

---

## Slide 10: Financial Scenarios & Break-Even

**Headline:** Self-Funding Hardware + Symbolic Recurring SaaS Engine

* **Upfront Investment:** **$20,000 – $40,000 NRE** *(core hardware + firmware + MQTT/SNMP/Web-UI at $20k; up to $40k including hosted Mini-SaaS backend with Email, Webhooks & mTLS Reverse-Tunnel Bridge)* + **~$5–7k FCC Part 15**
* **Hardware Cash Break-Even (including FCC, on $20k NRE):** **~1,000 units** *(a tiny fraction of SECO-LARM's existing EAP installed base)*

| Annual Hardware Volume | SECO-LARM Revenue (@$55) | Gross Profit (after ~$30 cost) | Strategic Value |
| --- | --- | --- | --- |
| **1,000 units** *(pilot attach)* | $55,000 | ~$25,000 | Covers core NRE + FCC in Year 1 |
| **3,000 units** *(catalog standard)* | $165,000 | ~$75,000 | Neutralizes Altronix LINQ2 gap |
| **10,000 units** *(standard EAP upsell)* | $550,000 | ~$250,000+ | Drives pull-through sales of EAP-5D5Q |

**Bonus Upside — Optional Mini-SaaS (Priced by Monitoring Points):**

* Even if **80–85% of integrators self-host for free** via MQTT/SNMP, just **15–20% opt-in** for turnkey Email alerts, Webhooks & mTLS Reverse-Tunnel Bridge creates high-margin recurring revenue:
* **At 5,000 deployed units** (~750–1,000 active cloud points @ ~$1.00–$1.50/mo avg): **$9,000 – $18,000 / year**
* **At 15,000 deployed units** (~2,250–3,000 active cloud points @ ~$1.00–$1.50/mo avg): **$27,000 – $54,000 / year**



---

## Slide 11: Partnership Structure & Commercial Terms

**Headline:** Flexible, Low-Risk Turnkey Module — Built for Long-Term Win-Win

**Proposed Terms:**

* **Development Advance (NRE):** **$20,000 – $40,000** (3 milestones):
* *Milestone 1:* Schematic, BOM & working bench prototype (ESP32-S3 + W5500 LAN + 5–48V + USB-C + sensors)
* *Milestone 2:* Firmware, Local Web-UI, **Open MQTT API**, SNMP v2c, LittleFS 6–8 mo. logging & pre-fault black-box dump
* *Milestone 3:* Factory production pack (DFM/Gerbers/test jig) + optional **Mini-SaaS backend** (Email relay, Webhooks & mTLS Reverse-Tunnel Bridge)


* **Ongoing Royalty:** **$3 – $5 / unit** *(with optional Recoupable NRE structure if preferred to align risk)*
* **Manufacturing:** SECO-LARM produces in **Taiwan** under the **ENFORCER** brand (full supply-chain & quality control).
* **Optional Mini-SaaS — Wholesale Per-Point Fee (Recommended for US Channel):** Our team operates the lightweight cloud relay & mTLS Reverse-Tunnel Bridge. SECO-LARM pays a flat wholesale fee of **$0.45–$0.55 / active monitoring point / month** and sets retail pricing freely (suggested $1.25–$2.00/pt/mo, keeping **65–75% software margin**) — or bundles Year 1 free with hardware promos.
* **Optional Exclusivity:** 12–24 months available in the US market with an agreed annual minimum volume commitment.

---

## Slide 12: Why Now & Next Steps

**Headline:** Eliminate Altronix's Biggest Moat — Without Touching Life-Safety Certification

**Why This Works Immediately for SECO-LARM:**

1. **Retroactive upsell:** Installs into hundreds of thousands of `EAP-3D4` / `EAP-5D5Q` units *already hanging on walls* across the US.
2. **Instant competitive parity:** Delivers LINQ-class monitoring at **$69 Street** vs. **$129–$349** for Altronix.
3. **Zero lock-in + recurring upside:** Open **MQTT API** removes distributor friction, while the optional **Mini-SaaS** (Email, Webhooks, mTLS Reverse-Tunnel Bridge) builds recurring software margin.
4. **Minimal regulatory friction:** Monitoring-only architecture = **FCC Part 15 only**, **2–4 months** to pilot production.

**Concrete Next Steps:**

1. **15-Minute Alignment Call** — confirm target MSRP ($79), LAN + 5–48V + USB-C hardware spec, and Phase 1 scope (Hardware + MQTT only vs. bundled Mini-SaaS).
2. **Working Bench Demo** — ship a live ESP32-S3 + Ethernet + 5–48V + USB-C prototype connected to a real `EAP-5D5Q` streaming telemetry over MQTT.
3. **Kickoff & Taiwan DFM** — 2–4 months from kickoff to pilot production run.