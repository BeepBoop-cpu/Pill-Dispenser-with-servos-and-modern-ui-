"use client"

import { useDoseStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { WifiIcon, BatteryIcon, RefreshIcon } from "@/components/icons"
import Link from "next/link"

export function DeviceStatus() {
  const device = useDoseStore((state) => state.device)

  if (!device) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Device Connection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-4 text-center">
            <div className="rounded-full bg-muted p-4">
              <WifiIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="mt-4 font-medium">No device connected</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Connect your pill dispenser to enable automatic dispensing
            </p>
            <Link href="/dashboard/device">
              <Button className="mt-4">
                <WifiIcon className="mr-2 h-4 w-4" />
                Connect Device
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Device Status</CardTitle>
        <Link href="/dashboard/device">
          <Button variant="ghost" size="sm">
            Manage
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
            <WifiIcon className="h-7 w-7 text-success" />
          </div>
          <div className="flex-1">
            <p className="font-medium">{device.name}</p>
            <p className="text-sm text-muted-foreground">
              Connected - Last synced{" "}
              {new Date(device.lastSync).toLocaleTimeString()}
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="rounded-lg border p-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <BatteryIcon className="h-4 w-4" level={device.batteryLevel} />
              <span>Battery</span>
            </div>
            <p className="mt-1 text-lg font-semibold">{device.batteryLevel}%</p>
          </div>
          <div className="rounded-lg border p-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <RefreshIcon className="h-4 w-4" />
              <span>Status</span>
            </div>
            <p className="mt-1 text-lg font-semibold capitalize">{device.status}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
