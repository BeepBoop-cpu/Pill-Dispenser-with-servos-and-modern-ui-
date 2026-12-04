"use client"

import { OverviewCards } from "@/components/dashboard/overview-cards"
import { TodaysSchedule } from "@/components/dashboard/todays-schedule"
import { InventoryPreview } from "@/components/dashboard/inventory-preview"
import { DeviceStatus } from "@/components/dashboard/device-status"
import { DispenseControl } from "@/components/device/dispense-control"

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Manage your medications and dispensing schedule.
        </p>
      </div>

      <OverviewCards />

      <div className="grid gap-6 lg:grid-cols-2">
        <TodaysSchedule />
        <div className="space-y-6">
          <DispenseControl />
          <InventoryPreview />
          <DeviceStatus />
        </div>
      </div>
    </div>
  )
}
