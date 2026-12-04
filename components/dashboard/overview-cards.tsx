"use client"

import { useDoseStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  PillIcon,
  CalendarClockIcon,
  AlertTriangleIcon,
  CheckIcon,
} from "@/components/icons"

export function OverviewCards() {
  const medications = useDoseStore((state) => state.medications)
  const schedules = useDoseStore((state) => state.schedules)

  const totalMedications = medications.length
  const activeSchedules = schedules.filter((s) => s.enabled).length
  const lowStockMeds = medications.filter(
    (m) => m.currentQuantity <= m.lowStockThreshold
  ).length
  const adherenceRate = 95 // Mock data for demo

  const cards = [
    {
      title: "Total Medications",
      value: totalMedications,
      description: "Active medications in your plan",
      icon: PillIcon,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Active Schedules",
      value: activeSchedules,
      description: "Daily dispensing schedules",
      icon: CalendarClockIcon,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      title: "Low Stock Alerts",
      value: lowStockMeds,
      description: lowStockMeds > 0 ? "Medications need refill" : "All stocked up",
      icon: AlertTriangleIcon,
      color: lowStockMeds > 0 ? "text-destructive" : "text-success",
      bgColor: lowStockMeds > 0 ? "bg-destructive/10" : "bg-success/10",
    },
    {
      title: "Adherence Rate",
      value: `${adherenceRate}%`,
      description: "This month",
      icon: CheckIcon,
      color: "text-success",
      bgColor: "bg-success/10",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.title}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`rounded-lg p-2 ${card.bgColor}`}>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <p className="text-xs text-muted-foreground">{card.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
