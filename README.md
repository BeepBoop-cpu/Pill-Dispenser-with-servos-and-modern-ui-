# PillZen (DoseGenie) — Smart Automated Pill Dispenser

An IoT-enabled medication management and automated pill dispensing system combining a **Next.js** web/mobile dashboard (with Capacitor Android/iOS support) and **ESP8266 / ESP32** microcontroller firmware.

## Features

- **Medication & Schedule Management:** Track medications, dosages, inventory quantities, prescriptions, and daily schedules.
- **HMAC-SHA256 Authenticated Hardware Control:** Dispense commands from the dashboard are routed through `/api/device/proxy` and signed with a timestamp, single-use nonce, and HMAC-SHA256 signature verified on the ESP8266 via BearSSL.
- **Hardware Mutex & Cooldown Protection:** Prevents double-dispensing and concurrent actuation conflicts (`409 Conflict`) with a 4-second motor cooldown.
- **Captive Portal Wi-Fi Provisioning:** Unpaired ESP8266 units broadcast the `PillZen-Setup` access point (`192.168.4.1`) for zero-hardcode Wi-Fi configuration stored in EEPROM.
- **Demo Mode:** Simulate device pairing and dispensing without physical hardware attached.
- **Mobile Packaging:** Configured for Android and iOS builds via Capacitor (`capacitor.config.ts`).

## Project Structure

```text
├── app/                     # Next.js App Router pages & /api/device/proxy
├── components/              # UI and device control components
├── hooks/                   # Wi-Fi device communication hook (useWifiDevice)
├── lib/                     # Zustand state store & utilities
├── firmware/
│   ├── ESP8266_PillZen/     # Primary ESP8266 NodeMCU firmware (HMAC + Servo)
│   └── ESP32_PillZen/       # Alternate ESP32 firmware
├── android/ & ios/          # Capacitor native mobile wrappers
└── docs/                    # Architecture & developer manual
```

## Hardware Wiring (ESP8266 NodeMCU)

| Component | ESP8266 Pin | GPIO | Notes |
|---|---|---|---|
| Servo Signal (Orange/Yellow) | `D1` | `GPIO5` | PWM signal (`544–2400 µs`) |
| Servo VCC (Red) | `VIN` / `5V` | — | Use 5V / external 5V (do not power from 3.3V) |
| Servo GND (Brown/Black) | `GND` | — | Common ground with ESP8266 |
| Factory Reset Button | `D3` | `GPIO0` | Active LOW; hold on boot to clear EEPROM credentials |

## Getting Started

### 1. Web Dashboard

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Flashing ESP8266 Firmware

Open `firmware/ESP8266_PillZen/ESP8266_PillZen.ino` in Arduino IDE (or compile with `arduino-cli` targeting `esp8266:esp8266:nodemcuv2`) and flash to your NodeMCU board. See [docs/ARCHITECTURE_AND_DEVELOPER_MANUAL.md](docs/ARCHITECTURE_AND_DEVELOPER_MANUAL.md) for detailed architecture and flashing instructions.

> **Security Note:** Before deploying publicly or in production, replace the default secret key in `firmware/ESP8266_PillZen/ESP8266_PillZen.ino`, `firmware/ESP32_PillZen/ESP32_PillZen.ino`, `app/api/device/proxy/route.ts`, and `hooks/useWifiDevice.ts`.

## License

Licensed under the [Apache License, Version 2.0](LICENSE).  
See [NOTICE](NOTICE) for third-party attribution notices (including `firmware/ESP8266_PillZen/Servo.h`, which is LGPL-2.1).
