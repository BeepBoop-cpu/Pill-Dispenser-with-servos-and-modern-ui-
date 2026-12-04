/*
 * Copyright (c) 2026 DoseGenie / PillZen. All rights reserved.
 * Wi-Fi Provisioning & Device Setup Page
 */

"use client"

import { useState } from "react"
import Link from "next/link"
import { useDoseStore } from "@/lib/store"
import { useWifiDevice } from "@/hooks/useWifiDevice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import {
  WifiIcon,
  CheckIcon,
  RefreshIcon,
} from "@/components/icons"
import { toast } from "sonner"
import { Loader2, Signal, Lock, Radio, Server, ArrowLeft } from "lucide-react"

export default function WifiSetupPage() {
  const device = useDoseStore((state) => state.device)
  const { connectToDevice } = useWifiDevice()

  // Form states
  const [deviceIp, setDeviceIp] = useState(device?.ipAddress?.replace(/^https?:\/\//, "") || "192.168.4.1")
  const [wifiSsid, setWifiSsid] = useState("")
  const [wifiPassword, setWifiPassword] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [scannedNetworks, setScannedNetworks] = useState<Array<{ ssid: string; rssi: number }>>([])

  // Scan networks from ESP8266 (with proxy fallback)
  const handleScanNetworks = async () => {
    if (!deviceIp) {
      toast.error("Please enter device IP address")
      return
    }
    setIsScanning(true)
    const cleanIp = deviceIp.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "")

    try {
      let data: any = null;

      // Strategy 1: Direct fetch
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch(`http://${cleanIp}/api/wifi/scan`, {
          method: "GET",
          headers: { "Accept": "application/json" },
          signal: controller.signal,
        })
        clearTimeout(timeoutId);
        if (res.ok) data = await res.json()
      } catch (directErr) {
        console.warn("Direct scan failed, falling back to server proxy...", directErr)
      }

      // Strategy 2: Next.js server proxy
      if (!data) {
        const proxyRes = await fetch(`/api/device/proxy?ip=${encodeURIComponent(cleanIp)}&endpoint=/api/wifi/scan`)
        if (proxyRes.ok) {
          data = await proxyRes.json()
        } else {
          const errData = await proxyRes.json().catch(() => ({}))
          throw new Error(errData.error || `Could not reach ESP8266 at ${cleanIp}`)
        }
      }

      if (Array.isArray(data.networks)) {
        setScannedNetworks(data.networks)
        toast.success(`Found ${data.networks.length} Wi-Fi networks`)
      } else {
        toast.error("No Wi-Fi networks returned from dispenser")
      }
    } catch (err: any) {
      toast.error("Wi-Fi Scan failed: " + (err.message || "Device unreachable"))
    } finally {
      setIsScanning(false)
    }
  }

  // Save new Wi-Fi credentials to ESP8266
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!wifiSsid) {
      toast.error("Please enter a Wi-Fi network name (SSID)")
      return
    }
    if (!deviceIp) {
      toast.error("Please enter device IP address")
      return
    }

    setIsSaving(true)
    const cleanIp = deviceIp.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "")

    try {
      // Send config payload via server proxy
      const proxyRes = await fetch('/api/device/proxy', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetIp: cleanIp,
          endpoint: "/api/wifi/config",
          payload: {
            ssid: wifiSsid,
            password: wifiPassword,
          }
        })
      })

      const data = await proxyRes.json().catch(() => ({}))

      if (!proxyRes.ok) {
        throw new Error(data.error || `Save failed with HTTP ${proxyRes.status}`)
      }

      toast.success(data.message || "Wi-Fi credentials saved! PillZen dispenser is rebooting...")

      // Attempt reconnect after reboot
      setTimeout(() => {
        connectToDevice(cleanIp)
      }, 4500)

    } catch (err: any) {
      console.error("Wi-Fi Setup error:", err)
      toast.error("Failed to send Wi-Fi settings: " + (err.message || "Device unreachable"))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard/device">
          <Button variant="outline" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Wi-Fi Setup & Provisioning</h1>
          <p className="text-muted-foreground">
            Configure your PillZen dispenser's network settings to connect it to the app.
          </p>
        </div>
      </div>

      <Tabs defaultValue="setup-form" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="setup-form">Configure Wi-Fi Network</TabsTrigger>
          <TabsTrigger value="ap-instructions">Hotspot Setup Guide (192.168.4.1)</TabsTrigger>
        </TabsList>

        {/* Tab 1: Config Form */}
        <TabsContent value="setup-form" className="space-y-6 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="h-5 w-5 text-primary" />
                Target Wi-Fi Network Settings
              </CardTitle>
              <CardDescription>
                Enter the Wi-Fi router name and password for your PillZen hardware dispenser.
              </CardDescription>
            </CardHeader>
            <form onSubmit={handleSaveConfig}>
              <CardContent className="space-y-4">
                {/* Device Address */}
                <div className="grid gap-2">
                  <Label htmlFor="deviceIp" className="flex items-center gap-2">
                    <Server className="h-4 w-4 text-muted-foreground" />
                    Device IP Address / Setup AP IP
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="deviceIp"
                      placeholder="192.168.4.1 (Setup AP) or 192.168.x.x"
                      value={deviceIp}
                      onChange={(e) => setDeviceIp(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDeviceIp("192.168.4.1")}
                    >
                      Use 192.168.4.1
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    If connected to <code className="bg-muted px-1 py-0.5 rounded">PillZen-Setup</code> AP, use <code className="bg-muted px-1 py-0.5 rounded">192.168.4.1</code>.
                  </p>
                </div>

                {/* Wi-Fi SSID */}
                <div className="grid gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="ssid" className="flex items-center gap-2">
                      <Signal className="h-4 w-4 text-muted-foreground" />
                      Wi-Fi Name (SSID)
                    </Label>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleScanNetworks}
                      disabled={isScanning}
                      className="h-7 text-xs"
                    >
                      {isScanning ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : <RefreshIcon className="h-3.5 w-3.5 mr-1" />}
                      Scan Available
                    </Button>
                  </div>
                  <Input
                    id="ssid"
                    placeholder="e.g. Home_WiFi or iPhone"
                    value={wifiSsid}
                    onChange={(e) => setWifiSsid(e.target.value)}
                    required
                  />

                  {/* Scanned networks list */}
                  {scannedNetworks.length > 0 && (
                    <div className="rounded-md border p-2 bg-muted/30 space-y-1 max-h-40 overflow-y-auto">
                      <p className="text-xs font-semibold text-muted-foreground px-2">Detected Nearby Networks:</p>
                      {scannedNetworks.map((net, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setWifiSsid(net.ssid)}
                          className="w-full text-left px-2 py-1.5 text-xs rounded hover:bg-accent flex items-center justify-between transition-colors"
                        >
                          <span className="font-medium">{net.ssid}</span>
                          <span className="text-muted-foreground">{net.rssi} dBm</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Wi-Fi Password */}
                <div className="grid gap-2">
                  <Label htmlFor="password" className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-muted-foreground" />
                    Wi-Fi Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter Wi-Fi password"
                    value={wifiPassword}
                    onChange={(e) => setWifiPassword(e.target.value)}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between border-t pt-4">
                <Button variant="ghost" type="button" onClick={() => { setWifiSsid(""); setWifiPassword(""); }}>
                  Clear
                </Button>
                <Button type="submit" disabled={isSaving || !wifiSsid}>
                  {isSaving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving to Device...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="mr-2 h-4 w-4" />
                      Save & Connect Device
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>

        {/* Tab 2: AP Setup Instructions */}
        <TabsContent value="ap-instructions" className="space-y-6 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <WifiIcon className="h-5 w-5 text-primary" />
                First-Time Setup (Access Point Mode)
              </CardTitle>
              <CardDescription>
                If your ESP8266 device is not yet connected to your home Wi-Fi, use these steps.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="flex gap-4 items-start p-4 rounded-lg border bg-muted/40">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                    1
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm">Power on the PillZen Dispenser</h4>
                    <p className="text-xs text-muted-foreground">
                      Plug in your ESP8266 NodeMCU. The device will create an open Wi-Fi network called <code className="font-bold text-foreground bg-muted px-1 py-0.5 rounded">PillZen-Setup</code>.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 items-start p-4 rounded-lg border bg-muted/40">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                    2
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm">Connect your phone/laptop Wi-Fi</h4>
                    <p className="text-xs text-muted-foreground">
                      Open your phone or computer Wi-Fi settings and connect to the <code className="font-bold text-foreground bg-muted px-1 py-0.5 rounded">PillZen-Setup</code> Wi-Fi network (No password required).
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 items-start p-4 rounded-lg border bg-muted/40">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                    3
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm">Open the Setup Page</h4>
                    <p className="text-xs text-muted-foreground">
                      Once connected, either use the <strong>Configure Wi-Fi Network</strong> tab above with IP <code className="font-bold text-foreground bg-muted px-1 py-0.5 rounded">192.168.4.1</code>, or open <code className="font-bold text-foreground bg-muted px-1 py-0.5 rounded">http://192.168.4.1</code> directly in your browser.
                    </p>
                    <div className="pt-2">
                      <a href="http://192.168.4.1" target="_blank" rel="noreferrer">
                        <Button size="sm" variant="outline">
                          Open http://192.168.4.1 in Browser
                        </Button>
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 items-start p-4 rounded-lg border bg-muted/40">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold text-sm">
                    4
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-semibold text-sm">Save & Reboot</h4>
                    <p className="text-xs text-muted-foreground">
                      After submitting your home Wi-Fi details, the dispenser will reboot, connect to your router, and display its new local IP address on the Serial Monitor / web portal.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
