import { useCallback, useSyncExternalStore } from 'react';

export interface WifiState {
    isConnected: boolean;
    isConnecting: boolean;
    isDemoMode: boolean;
    error: string | null;
    device: WifiDevice | null;
    ipAddress: string;
}

export interface WifiDevice {
    id: string;
    name: string;
    connected: boolean;
    batteryLevel: number;
    lastSync: string;
    status: "online" | "offline" | "error";
    ipAddress: string;
    isDemo?: boolean;
}

const DEVICE_API_KEY = "DoseGenieSecur3T0k3n2026!";

// ── Global shared state so all components see the same connection ──
let globalState: WifiState = {
    isConnected: false,
    isConnecting: false,
    isDemoMode: false,
    error: null,
    device: null,
    ipAddress: "",
};

const listeners = new Set<() => void>();

function getSnapshot(): WifiState {
    return globalState;
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function setGlobalState(updater: (prev: WifiState) => WifiState) {
    globalState = updater(globalState);
    globalState = { ...globalState };
    listeners.forEach((l) => l());
}

export const useWifiDevice = () => {
    const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

    const connectToDevice = useCallback(async (ipAddress: string) => {
        setGlobalState((prev) => ({ ...prev, isConnecting: true, error: null, ipAddress }));

        // Check if user requested Demo/Simulated mode explicitly
        if (ipAddress.toLowerCase().includes("demo") || ipAddress.toLowerCase().includes("simulated")) {
            connectDemoDevice();
            return;
        }

        // Format clean URL
        const cleanIp = ipAddress.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");

        try {
            let deviceData: any = null;

            // Strategy 1: Try direct browser fetch (with fast timeout)
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 2000);

                const response = await fetch(`http://${cleanIp}/api/status`, {
                    method: "GET",
                    headers: {
                        'Accept': 'application/json',
                        'Authorization': `Bearer ${DEVICE_API_KEY}`
                    },
                    signal: controller.signal,
                });
                clearTimeout(timeoutId);

                if (response.ok) {
                    deviceData = await response.json();
                }
            } catch (directErr) {
                console.warn('Direct fetch failed. Trying Next.js server proxy...', directErr);
            }

            // Strategy 2: Try Next.js server proxy
            if (!deviceData) {
                const proxyRes = await fetch(`/api/device/proxy?ip=${encodeURIComponent(cleanIp)}&endpoint=/api/status`);
                const proxyData = await proxyRes.json().catch(() => ({}));
                if (proxyData.error) {
                    throw new Error(proxyData.error);
                }
                deviceData = proxyData;
            }

            const device: WifiDevice = {
                id: deviceData.id || "esp8266-pillzen",
                name: deviceData.name || "PillZen Dispenser",
                connected: true,
                batteryLevel: deviceData.batteryLevel ?? 100,
                lastSync: new Date().toISOString(),
                status: "online",
                ipAddress: cleanIp,
                isDemo: false,
            };

            setGlobalState(() => ({
                isConnected: true,
                isConnecting: false,
                isDemoMode: false,
                error: null,
                device: device,
                ipAddress: cleanIp,
            }));

        } catch (error: any) {
            console.error('Wi-Fi connection failed:', error);
            
            let userFriendlyMsg = error.message || "Failed to reach device.";
            if (userFriendlyMsg.includes("Failed to fetch") || userFriendlyMsg.includes("unreachable") || userFriendlyMsg.includes("timed out")) {
                userFriendlyMsg = `Unable to connect to ${cleanIp}. Check that your ESP8266 is turned on and connected to the same network (or PillZen-Setup Wi-Fi), or use Demo Mode.`;
            }

            setGlobalState((prev) => ({
                ...prev,
                isConnecting: false,
                error: userFriendlyMsg,
            }));
        }
    }, []);

    // Connect in Demo / Virtual Hardware Mode
    const connectDemoDevice = useCallback(() => {
        setGlobalState((prev) => ({ ...prev, isConnecting: true, error: null }));

        setTimeout(() => {
            const demoDevice: WifiDevice = {
                id: "demo-pillzen-esp8266",
                name: "PillZen Dispenser (Demo Hardware)",
                connected: true,
                batteryLevel: 98,
                lastSync: new Date().toISOString(),
                status: "online",
                ipAddress: "192.168.4.1 (Simulated)",
                isDemo: true,
            };

            setGlobalState(() => ({
                isConnected: true,
                isConnecting: false,
                isDemoMode: true,
                error: null,
                device: demoDevice,
                ipAddress: "192.168.4.1 (Simulated)",
            }));
        }, 300);
    }, []);

    const disconnectFromDevice = useCallback(() => {
        setGlobalState(() => ({
            isConnected: false,
            isConnecting: false,
            isDemoMode: false,
            error: null,
            device: null,
            ipAddress: "",
        }));
    }, []);

    const sendCommand = useCallback(async (command: string) => {
        const current = getSnapshot();

        // Check if device is in Demo mode or IP is simulated
        const isDemo = current.isDemoMode || 
                       current.device?.isDemo || 
                       current.ipAddress?.toLowerCase().includes("simulated") ||
                       current.ipAddress?.toLowerCase().includes("demo");

        if (isDemo) {
            console.log('[Demo Hardware] Dispense command received:', command);
            await new Promise((resolve) => setTimeout(resolve, 800));
            return { status: "success", message: "Demo dispense executed successfully", slot: 1 };
        }

        if (!current.device || !current.isConnected) {
            throw new Error('Not connected to a dispenser device.');
        }

        try {
            let payloadObj: any;
            try {
                payloadObj = JSON.parse(command);
            } catch {
                payloadObj = { action: command };
            }

            const cleanIp = current.ipAddress.replace(/^https?:\/\//, "").replace(/\/.*$/, "");

            // Send command via Next.js proxy route
            const response = await fetch('/api/device/proxy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    targetIp: cleanIp,
                    endpoint: '/api/command',
                    payload: payloadObj,
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (data.error) {
                throw new Error(data.error);
            }

            return data;

        } catch (error: any) {
            console.error('Failed to send command:', error);
            const msg = error.message || 'Unknown network error';
            setGlobalState((prev) => ({ ...prev, error: msg }));
            throw new Error(msg);
        }
    }, []);

    return {
        ...state,
        connectToDevice,
        connectDemoDevice,
        disconnectFromDevice,
        sendCommand,
    };
};
