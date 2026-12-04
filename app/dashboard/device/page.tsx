/*
 * Copyright (c) 2026 DoseGenie. All rights reserved.
 * Proprietary and confidential.
 */

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useDoseStore } from "@/lib/store"
import { useWifiDevice } from "@/hooks/useWifiDevice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  WifiIcon,
  WifiOffIcon,
  BatteryIcon,
  RefreshIcon,
  SettingsIcon,
  CheckIcon,
} from "@/components/icons"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { DispenseControl } from "@/components/device/dispense-control"
import { AlertCircle, Cpu, Info, Loader2, Sparkles, HelpCircle } from "lucide-react"

export default function DevicePage() {
  const device = useDoseStore((state) => state.device)
  const connectDeviceStore = useDoseStore((state) => state.connectDevice)
  const disconnectDeviceStore = useDoseStore((state) => state.disconnectDevice)
  const updateDeviceStatus = useDoseStore((state) => state.updateDeviceStatus)
  const addNotification = useDoseStore((state) => state.addNotification)

  const [ipAddress, setIpAddress] = useState("192.168.4.1")

  const {
    isConnected: isWifiConnected,
    isConnecting: isWifiConnecting,
    isDemoMode,
    error: wifiError,
    device: wifiDevice,
    connectToDevice,
    connectDemoDevice,
    disconnectFromDevice,
  } = useWifiDevice();

  // Sync Wi-Fi state with Store
  useEffect(() => {
    if (isWifiConnected && wifiDevice) {
      if (!device || device.id !== wifiDevice.id) {
        connectDeviceStore({
          id: wifiDevice.id,
          name: wifiDevice.name || 'Unknown Device',
          connected: true,
          batteryLevel: wifiDevice.batteryLevel || 100,
          lastSync: new Date().toISOString(),
          status: "online",
          ipAddress: wifiDevice.ipAddress,
        })

        addNotification({
          type: "device",
          title: wifiDevice.isDemo ? "Virtual Dispenser Connected" : "Hardware Connected",
          message: `Successfully connected to ${wifiDevice.name} at ${wifiDevice.ipAddress}`,
        })

        toast.success(`Connected to ${wifiDevice.name}`)
      }
    }
  }, [isWifiConnected, wifiDevice, connectDeviceStore, addNotification, device]);

  // Handle Wi-Fi Errors with clear feedback
  useEffect(() => {
    if (wifiError) {
      toast.error(wifiError, {
        duration: 5000,
      });
    }
  }, [wifiError]);

  // Periodic sync update simulation
  useEffect(() => {
    if (!device) return
    const interval = setInterval(() => {
      updateDeviceStatus({
        lastSync: new Date().toISOString(),
      })
    }, 60000)
    return () => clearInterval(interval)
  }, [device, updateDeviceStatus])

  const handleConnect = () => {
    if (!ipAddress) {
      toast.error("Please enter a valid IP address or connect in Demo mode");
      return;
    }
    connectToDevice(ipAddress);
  }

  const handleDisconnect = () => {
    disconnectFromDevice();
    disconnectDeviceStore();
    toast.info("Device disconnected");
  }

  const handleSync = () => {
    if (!device) return
    toast.promise(
      new Promise((resolve) => setTimeout(resolve, 1500)),
      {
        loading: "Syncing with dispenser...",
        success: () => {
          updateDeviceStatus({ lastSync: new Date().toISOString() })
          return "Dispenser status updated successfully"
        },
        error: "Failed to sync device",
      }
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Device</h1>
        <p className="text-muted-foreground">
          Connect and manage your PillZen smart pill dispenser hardware.
        </p>
      </div>

      {device ? (
        <div className="space-y-6">
          {/* Connected Device Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <WifiIcon className="h-7 w-7 text-success" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle>{device.name}</CardTitle>
                      {isDemoMode && (
                        <Badge variant="outline" className="bg-amber-500/10 text-amber-600 border-amber-500/20 text-xs">
                          <Sparkles className="h-3 w-3 mr-1" /> Demo Mode
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                      Connected ({device.ipAddress})
                    </CardDescription>
                  </div>
                </div>
                <Badge variant="secondary" className="text-success bg-success/10">
                  Online
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Device Stats */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-lg border p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BatteryIcon className="h-4 w-4" level={device.batteryLevel} />
                    <span>Battery Level</span>
                  </div>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">
                        {device.batteryLevel}%
                      </span>
                      {device.batteryLevel < 20 && (
                        <Badge variant="destructive">Low</Badge>
                      )}
                    </div>
                    <Progress
                      value={device.batteryLevel}
                      className={cn(
                        "h-2",
                        device.batteryLevel < 20
                          ? "[&>div]:bg-destructive"
                          : device.batteryLevel < 50
                            ? "[&>div]:bg-warning"
                            : "[&>div]:bg-success"
                      )}
                    />
                  </div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <RefreshIcon className="h-4 w-4" />
                    <span>Last Synced</span>
                  </div>
                  <p className="mt-2 text-2xl font-bold">
                    {new Date(device.lastSync).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(device.lastSync).toLocaleDateString()}
                  </p>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <SettingsIcon className="h-4 w-4" />
                    <span>Hardware Info</span>
                  </div>
                  <p className="mt-2 font-mono text-lg font-bold">
                    ESP8266-v3.3
                  </p>
                  <p className="text-sm text-muted-foreground">GPIO5 / Servo active</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap gap-3">
                <Button onClick={handleSync}>
                  <RefreshIcon className="mr-2 h-4 w-4" />
                  Sync Status
                </Button>
                <Link href="/dashboard/device/setup">
                  <Button variant="outline">
                    <SettingsIcon className="mr-2 h-4 w-4" />
                    Wi-Fi Setup Wizard
                  </Button>
                </Link>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" className="text-destructive hover:text-destructive bg-transparent">
                      <WifiOffIcon className="mr-2 h-4 w-4" />
                      Disconnect
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Disconnect device?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will disconnect your pill dispenser. You can
                        reconnect it anytime.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        onClick={handleDisconnect}
                      >
                        Disconnect
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </CardContent>
          </Card>

          {/* Device Features */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Auto Dispensing</CardTitle>
                <CardDescription>
                  Device automatically dispenses medications based on scheduled times
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckIcon className="h-5 w-5 text-success" />
                  <span className="font-medium text-success">Active</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Hardware Servo Control</CardTitle>
                <CardDescription>
                  Servo motor on GPIO5 rotates 90° to dispense pills on trigger
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CheckIcon className="h-5 w-5 text-success" />
                  <span className="font-medium text-success">Calibrated & Ready</span>
                </div>
              </CardContent>
            </Card>

            {/* Medication-Based Dispense Control */}
            <div className="sm:col-span-2">
              <DispenseControl />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Connection Card */}
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12 px-6">
              <div className="relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                  <WifiIcon className="h-10 w-10 text-muted-foreground" />
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-background bg-amber-500/20 text-amber-600">
                  <WifiOffIcon className="h-3.5 w-3.5" />
                </div>
              </div>

              <h2 className="mt-5 text-xl font-semibold text-center">No Device Connected</h2>
              <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
                Connect your PillZen ESP8266 dispenser via Wi-Fi IP address, or launch in Demo Mode to simulate dispense actions.
              </p>

              {/* Wi-Fi Error Banner if fetch failed */}
              {wifiError && (
                <div className="mt-4 w-full max-w-md rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold block">Connection Error</span>
                    <span>{wifiError}</span>
                  </div>
                </div>
              )}

              {/* Connection Actions Form */}
              <div className="mt-6 w-full max-w-sm space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-muted-foreground flex items-center justify-between">
                    <span>ESP8266 IP Address</span>
                    <button
                      type="button"
                      onClick={() => setIpAddress("192.168.4.1")}
                      className="text-xs text-primary hover:underline"
                    >
                      Reset to 192.168.4.1
                    </button>
                  </label>
                  <Input
                    placeholder="192.168.4.1 or router IP"
                    value={ipAddress}
                    onChange={(e) => setIpAddress(e.target.value)}
                  />
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleConnect}
                  disabled={isWifiConnecting || !ipAddress}
                >
                  {isWifiConnecting ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Connecting to Hardware...
                    </>
                  ) : (
                    <>
                      <WifiIcon className="mr-2 h-5 w-5" />
                      Connect Hardware Device
                    </>
                  )}
                </Button>

                <div className="relative py-2 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <span className="relative bg-card px-2 text-xs text-muted-foreground uppercase tracking-wider">
                    Or Test Without Hardware
                  </span>
                </div>

                <Button
                  variant="outline"
                  className="w-full border-dashed border-primary/40 text-primary hover:bg-primary/5"
                  onClick={connectDemoDevice}
                  disabled={isWifiConnecting}
                >
                  <Sparkles className="mr-2 h-4 w-4 text-amber-500" />
                  Connect Virtual / Demo Dispenser
                </Button>
              </div>

              {/* Wi-Fi Setup Wizard Hint */}
              <div className="mt-8 w-full max-w-md rounded-xl border bg-muted/40 p-4 text-center space-y-3">
                <h3 className="font-medium text-sm flex items-center justify-center gap-1.5">
                  <Cpu className="h-4 w-4 text-primary" />
                  Need to configure device Wi-Fi?
                </h3>
                <p className="text-xs text-muted-foreground">
                  Connect to <code className="bg-muted px-1.5 py-0.5 rounded font-mono font-semibold">PillZen-Setup</code> AP network to send your home Wi-Fi SSID and password to the ESP8266 module.
                </p>
                <Link href="/dashboard/device/setup" className="inline-block pt-1">
                  <Button variant="outline" size="sm">
                    <WifiIcon className="mr-2 h-4 w-4" />
                    Open Wi-Fi Setup Wizard
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
