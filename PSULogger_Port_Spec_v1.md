# PSULogger (Model PL-NET-1.0) — Hardware Port & Enclosure Spec v1.1

**Prepared for:** Faseen (OEM / R&D Partner)  
**Date:** December 2026  
**Architecture:** Non-Invasive Network Power-Supply Monitor (FCC Part 15 Only · Non-Life-Safety)

![PSULogger — Model PL-NET-1.0 Industrial Enclosure](Gemini_Generated_Image_a8f2bbcd951f65f4.jpeg)

---

## 1. Connector & Port Matrix (11 Field Terminal Pins + LAN + USB-C)

All field wiring blocks are **pluggable terminal blocks, 5.0 mm pitch** (confirm `5.0 mm` vs `5.08 mm` exact part number before PCB layout). **Zero high-voltage (110/220V AC) terminals exist on the PCB.**

| Enclosure Edge | Port Label | Connector / Color | Pinout (Left → Right) | Electrical Role & Connection Type |
| :--- | :--- | :--- | :--- | :--- |
| **Top** | **`PWR IN`** | Orange · 2-pin Pluggable TB (5.0 mm) | `VDC`, `GND` | `5–48V DC` power input + **bus voltage monitor (`V_BUS`)** tapped *before* reverse-polarity diode |
| **Top** | **`BAT MON`** | Green · 2-pin Pluggable TB (5.0 mm) | `B+`, `GND` | **Parallel** high-Z voltage tap across SLA backup battery (float/sag/SOH — never cuts battery circuit) |
| **Top** | **`LOCK SENSE`** | Yellow · 2-pin Pluggable TB (5.0 mm) | `LOCK+`, `LOCK-` | **Parallel differential `0–30V AC/DC`** lock power rail monitor (`V_LOCK`, isolated from `PWR IN GND` to prevent ground loops; auto-detects `12/24V DC` vs `24V AC RMS`; catches `ACM8 PTC` trips, `FACP` disconnects & lock strike sags without sitting in series) |
| **Top** | **`AC MON CT`** | Blue · 2-pin Pluggable TB (5.0 mm) | `CT+`, `CT-` | Low-voltage input for external **split-core CT clamp** snapped around 110/220V AC supply feed (keeps PCB strictly low-voltage / FCC-only) |
| **Bottom** | **`LAN 10/100`** | Recessed RJ45 Magjack | Standard Ethernet | `W5500` 10/100 Wired LAN (non-PoE) |
| **Bottom** | **`USB-C BACKUP / PWR`** | Recessed USB Type-C | 5V PWR / Data | Backup power (power bank / UPS rail for *last-gasp* alert) + bench setup / firmware |
| **Bottom** | **`RELAY IN`** | Black · 3-pin Pluggable TB (5.0 mm) | `AC`, `BAT`, `COM` | **Dry-contact inputs** reading Form-C supervision relays (`AC Fail`, `Battery Fail`) from `EAP-3D4 / EAP-5D5Q` (compatible with optional `2.2 kΩ` EOL) |

**Total field terminal pins:** `2 + 2 + 3 + 2 + 2 = 11 pins`.

---

## 2. Front Panel Indicators & Controls

- **5× Status LEDs:**
  - `PWR` *(Green + Power icon)* — DC or USB-C power rail status
  - `LAN` *(Green + Network icon)* — `W5500` Ethernet link/activity
  - `Wi-Fi` *(Amber + Wi-Fi icon)* — wireless commissioning/station status
  - `MQTT` *(Blue/Cyan + Cloud icon)* — broker / optional Mini-SaaS tunnel state
  - `FAULT` *(Red + Warning triangle)* — active power, battery, relay, or CT anomaly
- **Buzzer:** Recessed grille slots for local cabinet alerts
- **Button:** Tactile push button `SETUP` (Wi-Fi AP provisioning / factory reset)
- **Enclosure:** Matte-black rugged housing, side mounting ears with keyhole slots for steel cabinets (`EAP-3D4 / EAP-5D5Q`), 4 corner hex/Torx screws
- **Silkscreen:** `MODEL PL-NET-1.0 | DESIGNED FOR FASEEN` · `INPUT: 5-48V DC | BACKUP: USB-C` · `MONITOR • LOG • ALERT`

---

## 3. Target PSU Relay Compatibility (`EAP-3D4` / `EAP-5D5Q`)

- `SECO-LARM ENFORCER EAP-3D4` & `EAP-5D5Q` expose **Form-C (`NO / NC / C`) dry-contact supervision relay outputs** (3A @ 24 VDC): `AC Fail` and `Battery Fail / Low Battery` (plus `DC Fail` on `EAP-5D5Q`).
- Optional built-in **`2.2 kΩ` EOL** resistor can be enabled via DIP switch on the PSU.
- Therefore, `PSULogger` `RELAY IN` terminals are **inputs** (`PSU relay output → PSULogger input`).

---

## 4. Open Engineering TBDs to Freeze with Faseen

- [ ] **Exact TB Pitch:** Confirm `5.0 mm` vs `5.08 mm` (US/TW Phoenix/Degson standard) and mating plug part numbers.
- [ ] **CT Clamp Specification:** Standardize supported external split-core CT output (`0–50 mA` current output with onboard burden resistor vs `0–1V AC` voltage output) and max Amps (e.g., 10A / 20A / 30A).
- [ ] **EOL Compatibility:** Confirm pull-up/threshold circuit on `RELAY IN` cleanly handles both dry `0 Ω` closure and `2.2 kΩ` EOL supervision mode.
- [ ] **Tamper & NTC Temperature:** Confirm onboard NTC vs external 2-pin header inside enclosure for `Tamper` switch and battery-mounted NTC probe.
- [ ] **DC Load Current (`INA226`):** Confirm whether optional DC current sensing uses an external shunt/Hall header or remains a Phase 2 / separate SKU option.
- [ ] **Lock Sense Differential Input (`LOCK SENSE`):** Confirm high-Z differential `0–30V AC/DC` divider (with `48V` surge protection and `LOCK-` isolated from `PWR IN GND`) + `24V AC 50/60 Hz RMS` vs `DC` auto-detection on `10 Hz` RAM polling.
- [ ] **Phase 2 Expansion Header:** Reserve internal `I2C / GPIO` header for optional external Remote Reboot Relay Board or Automated Battery Load Test module.
