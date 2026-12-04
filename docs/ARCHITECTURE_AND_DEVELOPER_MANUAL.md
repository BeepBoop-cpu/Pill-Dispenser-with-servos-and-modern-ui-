# PillZen Automated Pill Dispenser — Complete System Architecture & Developer Manual

> **Version:** 4.0 (Enterprise Security & Micro-Architecture Release)  
> **Target Board:** NodeMCU v2 (ESP8266EX)  
> **Frontend Framework:** Next.js 14+ (App Router) + Zustand + Tailwind CSS + Shadcn UI  
> **Security Protocol:** HMAC-SHA256 Cryptographic Challenge-Response & Hardware Mutex Locking  

---

## 1. Executive Summary & System Overview

**PillZen** is a smart, automated medication dispenser and schedule management application. It bridges a modern Next.js web/mobile application with an embedded ESP8266 IoT hardware controller equipped with an SG90 micro-servo motor.

### Primary System Objectives
1. **Zero-Touch Wi-Fi Provisioning:** Devices ship without hardcoded Wi-Fi credentials. On initial boot or after reset, the ESP8266 spawns an access point (`PillZen-Setup`) with a cross-platform captive portal.
2. **Cryptographic Security:** Dispense commands are signed using HMAC-SHA256. Unauthenticated requests sent over local Wi-Fi without a valid signature are rejected (`403 Forbidden`).
3. **Hardware & Operational Safety:** Implements hardware-level mutex locks (`isDispensingLock`), anti-replay nonces, and motor cooldown timers to prevent double-dispensing, jam failures, or motor burnout.
4. **Resilient Communication:** Direct browser-to-ESP fetch requests suffer from CORS, mixed-content HTTP/HTTPS blocks, and IP changes. A Next.js API server proxy (`/api/device/proxy`) routes all telemetry and signed commands safely.

---

## 2. End-to-End System Architecture

### 2.1 System Component Overview

- **Client Layer:** Next.js Dashboard / Mobile App + Zustand local store for state persistence.
- **Server Proxy Layer:** Next.js API route (`/api/device/proxy`) handles user auth validation, generates nonces, and computes HMAC-SHA256 signatures.
- **IoT Hardware Layer:** ESP8266 WebServer running firmware v4.0. Checks HMAC signatures, manages hardware mutex locks, and drives the SG90 servo motor.

### 2.2 Secure Dispense Workflow

1. User clicks **"Secure Dispense Now"** on the dashboard.
2. App triggers pre-flight check via `/api/device/proxy?ip=192.168.x.x&endpoint=/api/status`.
3. Proxy validates pre-flight status and sends `POST /api/device/proxy`.
4. Proxy generates `timestamp` + `nonce` and computes HMAC-SHA256 signature.
5. ESP8266 receives request, verifies signature with BearSSL, verifies nonce, and acquires `isDispensingLock`.
6. ESP8266 returns HTTP 200 `ACK_DISPENSED_CONFIRMED` response.
7. Servo rotates to 90°, holds for 1500ms, returns to 0°, releases mutex lock, and starts 3-second cooldown timer.

---

## 3. Design Choices & Trade-off Analysis

| Architecture Area | Chosen Solution | Alternative Evaluated | Why the Alternative Was Rejected |
| :--- | :--- | :--- | :--- |
| **Device Relay** | **Next.js Server API Proxy (`/api/device/proxy`)** | Direct Browser Fetch to `http://<ESP_IP>/api/command` | Direct fetch causes **CORS failures**, fails under HTTPS deployment (Mixed Content error), and exposes ESP IP details to client DOM. |
| **Authentication** | **HMAC-SHA256 Challenge-Response Headers** | Static Bearer Token / Plaintext Requests | Static tokens can be sniffed over unencrypted local HTTP network. Plaintext allows anyone on the Wi-Fi network to trigger medication dispensing. |
| **Provisioning** | **EEPROM Storage + Captive Portal (`PillZen-Setup`)** | Hardcoding SSID/Password in Arduino C++ Header | Requiring code modification to change Wi-Fi credentials makes the device non-deployable to end consumers. |
| **Concurrency Control** | **Hardware Mutex Lock + Cooldown Guard (`isDispensingLock`)** | Fire-and-Forget Asynchronous Handling | Simultaneous user clicks or network retry logic caused duplicate dispensing or motor jam. |
| **RAM Optimization** | **`PROGMEM` Flash Strings + Streamed Responses** | Dynamic C++ `String` Concatenation | Dynamic string construction causes severe heap fragmentation on ESP8266, crashing the microcontroller within hours of operation. |
| **Servo Control** | **Direct Microsecond PWM (`writeMicroseconds`)** | Standard Servo `write(angle)` | `write()` relies on coarse integer angles (0-180°), causing jitter. `writeMicroseconds(544-2400)` provides precise positioning and smoother motion. |

---

## 4. Step-by-Step Operational Walkthrough

### 4.1 Initial Provisioning (First Boot or BOOT Button Reset)
1. **EEPROM Check:** On startup, `loadConfig()` reads address `0` in EEPROM.
2. **Credential Validation:** If `wifiCfg.initialized != 0x42` (or if the **BOOT/FLASH (D3)** button is held down during power-up), stored Wi-Fi credentials are wiped.
3. **Captive Portal Launch:** ESP8266 enters `WIFI_AP` mode, establishing hotspot **`PillZen-Setup`** (IP: `192.168.4.1`) and launching a `DNSServer`.
4. **Device Pairing:** When a user connects to `PillZen-Setup`, the OS captive portal automatically pops up. The user submits their home Wi-Fi credentials.
5. **Live Connection Test:** The ESP tests the credentials live. Upon successful connection, it saves them to EEPROM and reboots into normal **STA mode**.

### 4.2 Normal Operation (STA Mode)
1. The ESP joins the home Wi-Fi network and obtains a local IP (e.g. `192.168.1.105`).
2. It starts an `ESP8266WebServer` on Port `80` listening for incoming HTTP requests.
3. It performs a boot self-test: sweeps servo $0^\circ \to 90^\circ \to 0^\circ$ to confirm mechanical integrity.

### 4.3 Secure Dispense Execution
1. **User Request:** User clicks "Secure Dispense Now" on the dashboard.
2. **Proxy Processing:** The Next.js proxy route creates a single-use random 16-byte hex nonce and timestamp, then computes `HMAC_SHA256(Secret, timestamp:nonce:payload)`.
3. **Hardware Authentication:** ESP8266 receives `POST /api/command`. `verifySecuritySignature()` computes the expected signature using its internal **BearSSL** library.
4. **Mutex Acquisition:** ESP checks `isDispensingLock`. If `true`, returns HTTP `409 Conflict`. If `false`, sets lock to `true`.
5. **Acknowledgement & Actuation:** ESP returns HTTP `200 ACK_DISPENSED_CONFIRMED`, actuates the servo motor to $90^\circ$, holds for 1.5 seconds, returns to $0^\circ$, releases the mutex lock, and starts a 3-second cooldown timer.

---

## 5. Developer & Maintenance Manual

### 5.1 Hardware Wiring Specifications

| Component | ESP8266 NodeMCU Pin | GPIO | Function |
| :--- | :--- | :--- | :--- |
| **SG90 Servo Signal (Yellow/Orange)** | **D1** | GPIO5 | Hardware PWM Signal |
| **SG90 Servo VCC (Red)** | **VIN / 5V** | 5V Power | Motor Power Supply |
| **SG90 Servo GND (Brown/Black)** | **GND** | GND | Common Ground |
| **BOOT/FLASH Button (Onboard)** | **D3** | GPIO0 | Active-LOW Hardware Reset |

> [!IMPORTANT]
> Always supply the SG90 servo motor from **VIN (5V)**, not the 3.3V pin. Operating the servo on 3.3V causes voltage drops that trigger micro-controller brownout resets (`wdt reset`).

---

### 5.2 Compiling & Flashing Firmware via CLI

If you modify `firmware/ESP8266_PillZen/ESP8266_PillZen.ino`, follow these commands to compile and flash:

#### Step 1: Compile Code
```powershell
.\arduino-cli-bin\arduino-cli.exe compile --fqbn esp8266:esp8266:nodemcuv2 --output-dir .\firmware\build-esp8266 .\firmware\ESP8266_PillZen
```

#### Step 2: Upload Firmware to Hardware
*(Ensure Arduino IDE Serial Monitor is closed before flashing)*

```powershell
python -m esptool --chip esp8266 --port COM5 --baud 460800 --before default-reset --after hard-reset write-flash 0x0 .\firmware\build-esp8266\ESP8266_PillZen.ino.bin
```

---

### 5.3 How to Extend: Adding Multi-Slot Support

To expand the dispenser from 1 compartment to $N$ compartments (e.g. 4-slot carousel):

1. **Hardware Update:** Add additional servo instances in `ESP8266_PillZen.ino`:
   ```cpp
   Servo slotServos[4];
   const int SERVO_PINS[4] = {5, 4, 14, 12}; // GPIO5(D1), GPIO4(D2), GPIO14(D5), GPIO12(D6)
   ```
2. **Payload Parsing:** In `handlePostCommand()`, extract the requested slot number from JSON:
   ```cpp
   int requestedSlot = 1;
   int slotIdx = body.indexOf("\"slot\"");
   if (slotIdx != -1) {
     requestedSlot = body.substring(slotIdx + 7).toInt();
   }
   actuateSlot(requestedSlot);
   ```

---

### 5.4 Capacitor / Android Mobile App Deployment Notes

When building the PillZen Next.js codebase for Android/iOS via Capacitor:
1. Static exports (`output: 'export'` in `next.config.mjs`) **disable serverless API routes**.
2. For production mobile builds, host the Next.js API proxy on a cloud server (e.g. Vercel, AWS Lambda, or DigitalOcean) and point the mobile app's API base URL to the hosted domain.
3. This maintains full cryptographic HMAC protection and proxy reliability on mobile devices.
