import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import http from "http";

const DEFAULT_DEVICE_SECRET = "DoseGenieSecur3T0k3n2026!";

function sendNativeHttpRequest(
  targetIp: string,
  path: string,
  method: string,
  headers: Record<string, string>,
  bodyData?: string,
  timeoutMs: number = 5000
): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const cleanIp = targetIp.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    const options: http.RequestOptions = {
      hostname: cleanIp,
      port: 80,
      path: path,
      method: method,
      headers: {
        ...headers,
        ...(bodyData ? { "Content-Length": Buffer.byteLength(bodyData).toString() } : {}),
      },
      timeout: timeoutMs,
    };

    const req = http.request(options, (res) => {
      let data = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => { data += chunk; });
      res.on("end", () => {
        resolve({ status: res.statusCode || 200, text: data });
      });
    });

    req.on("timeout", () => {
      req.destroy();
      reject(new Error("Timeout"));
    });

    req.on("error", (err) => {
      reject(err);
    });

    if (bodyData) {
      req.write(bodyData);
    }
    req.end();
  });
}

function createSecurityHeaders(bodyPayloadStr: string, secretKey: string = DEFAULT_DEVICE_SECRET) {
  const timestamp = Date.now().toString();
  const nonce = crypto.randomBytes(16).toString("hex");
  const payloadToSign = `${timestamp}:${nonce}:${bodyPayloadStr}`;
  const signature = crypto.createHmac("sha256", secretKey).update(payloadToSign).digest("hex");

  return {
    "X-PillZen-Signature": signature,
    "X-PillZen-Timestamp": timestamp,
    "X-PillZen-Nonce": nonce,
    "Authorization": `Bearer ${secretKey}`,
  };
}

export async function GET(req: NextRequest) {
  let targetIp = "";
  try {
    const { searchParams } = new URL(req.url);
    targetIp = searchParams.get("ip") || "";
    const endpoint = searchParams.get("endpoint") || "/api/status";

    if (!targetIp) {
      return NextResponse.json({ error: "Missing target IP address" }, { status: 400 });
    }

    // Demo Mode Handshake
    if (targetIp.toLowerCase().includes("simulated") || targetIp.toLowerCase().includes("demo")) {
      return NextResponse.json({
        id: "demo-pillzen-esp8266",
        name: "PillZen Secure Dispenser (Demo Mode)",
        connected: true,
        batteryLevel: 98,
        status: "online",
        firmware: "4.0.0",
        hardwareLock: false,
        servoAngle: 0,
        rssi: -42,
        ipAddress: "192.168.4.1 (Simulated)",
        isDemo: true,
      });
    }

    const securityHeaders = createSecurityHeaders("");
    const res = await sendNativeHttpRequest(targetIp, endpoint, "GET", {
      Accept: "application/json",
      ...securityHeaders,
    }, undefined, 5000);

    if (res.status === 401 || res.status === 403) {
      return NextResponse.json(
        { error: "Authentication Failed: Hardware rejected connection. Invalid device security secret." },
        { status: 200 }
      );
    }

    if (res.status < 200 || res.status >= 300) {
      return NextResponse.json(
        { error: `Device status check failed (HTTP ${res.status})` },
        { status: 200 }
      );
    }

    let json = {};
    try {
      json = JSON.parse(res.text);
    } catch {
      json = { raw: res.text };
    }

    return NextResponse.json(json);

  } catch (err: any) {
    const cleanIp = targetIp.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    console.error("[Proxy GET Error]", err);
    return NextResponse.json(
      {
        error: err.message === "Timeout"
          ? `Pre-flight check timed out. ESP8266 hardware at ${cleanIp || "IP"} is unresponsive.`
          : `Device unreachable at ${cleanIp || "IP"}. Please verify device power and Wi-Fi connection: ${err.message}`,
      },
      { status: 200 }
    );
  }
}

export async function POST(req: NextRequest) {
  let targetIp = "";
  try {
    const body = await req.json().catch(() => ({}));
    targetIp = body.targetIp || "";
    const endpoint = body.endpoint || "/api/command";
    const payload = body.payload || {};

    if (!targetIp) {
      return NextResponse.json({ error: "Missing target IP address" }, { status: 400 });
    }

    // Demo Mode Dispense Execution
    if (targetIp.toLowerCase().includes("simulated") || targetIp.toLowerCase().includes("demo")) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      return NextResponse.json({
        status: "success",
        code: "ACK_DISPENSED_CONFIRMED",
        message: "Demo dispense executed successfully",
        slot: 1,
        pillsRemaining: 98,
      });
    }

    // ── STEP 1: Pre-Flight Ping Handshake ────────────────────────────
    try {
      const pingRes = await sendNativeHttpRequest(targetIp, "/api/status", "GET", createSecurityHeaders(""), undefined, 3000);
      if (pingRes.status === 200) {
        let statusData: any = {};
        try { statusData = JSON.parse(pingRes.text); } catch {}
        if (statusData.hardwareLock || statusData.status === "busy") {
          return NextResponse.json({
            error: "Conflict Protection: Hardware is currently dispensing medication. Please wait for the motor to finish.",
            isConflict: true
          }, { status: 200 });
        }
      }
    } catch (pingErr) {
      console.warn("[Proxy] Pre-flight ping warning (proceeding with command):", pingErr);
    }

    // ── STEP 2: Signed Command Execution ────────────────────────────
    const bodyData = typeof payload === "string" ? payload : JSON.stringify(payload);
    const securityHeaders = createSecurityHeaders(bodyData);

    const res = await sendNativeHttpRequest(targetIp, endpoint, "POST", {
      "Content-Type": "application/json",
      ...securityHeaders,
    }, bodyData, 6000);

    let resJson: any = {};
    try {
      resJson = JSON.parse(res.text);
    } catch {
      resJson = { message: res.text };
    }

    // Handle Hardware Mutex Conflict (409)
    if (res.status === 409 || resJson.code === 409) {
      return NextResponse.json({
        error: resJson.error || "Conflict: Device is currently busy or motor cooldown is active.",
        isConflict: true
      }, { status: 200 });
    }

    // Handle Authentication Failure (403/401)
    if (res.status === 401 || res.status === 403) {
      return NextResponse.json({
        error: "Unauthorized: Signature validation failed. Only authenticated app users can trigger physical dispensing.",
        isUnauthorized: true
      }, { status: 200 });
    }

    if (res.status < 200 || res.status >= 300) {
      return NextResponse.json({
        error: resJson.error || resJson.message || `Device command failed with HTTP status ${res.status}`
      }, { status: 200 });
    }

    return NextResponse.json(resJson);

  } catch (err: any) {
    const cleanIp = targetIp.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    console.error("[Proxy POST Error]", err);
    return NextResponse.json({
      error: err.message === "Timeout"
        ? `Command timed out. Hardware at ${cleanIp || "IP"} did not respond within 6s.`
        : `Hardware unreachable at ${cleanIp || "IP"}. Please verify device power and Wi-Fi network: ${err.message}`,
    }, { status: 200 });
  }
}
