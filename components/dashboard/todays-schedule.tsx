"use client"

import { useDoseStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ClockIcon, CheckIcon, PillIcon } from "@/components/icons"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function TodaysSchedule() {
  const medications = useDoseStore((state) => state.medications)
  const schedules = useDoseStore((state) => state.schedules)
  const dispense = useDoseStore((state) => state.dispense)

  const now = new Date()
  const currentDay = now
    .toLocaleDateString("en-US", { weekday: "long" })
    .toLowerCase()
  const currentTime = now.toTimeString().slice(0, 5)

  // Get today's schedules sorted by time
  const todaysSchedules = schedules
    .filter((s) => s.enabled && s.days.includes(currentDay))
    .map((schedule) => {
      const medication = medications.find((m) => m.id === schedule.medicationId)
      const isPast = schedule.time < currentTime
      const isNow =
        schedule.time <= currentTime &&
        schedule.time > now.toTimeString().slice(0, 5).replace(/\d{2}$/, "00")
      return { ...schedule, medication, isPast, isNow }
    })
    .sort((a, b) => a.time.localeCompare(b.time))

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":")
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">
          {"Today's Schedule"}
        </CardTitle>
        <Link href="/dashboard/schedule">
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {todaysSchedules.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="rounded-full bg-muted p-3">
              <ClockIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              No medications scheduled for today
            </p>
            <Link href="/dashboard/schedule">
              <Button variant="link" className="mt-2">
                Add a schedule
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {todaysSchedules.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className={cn(
                  "flex items-center gap-4 rounded-lg border p-3 transition-colors",
                  item.isPast && "bg-muted/50 opacity-60",
                  item.isNow && "border-primary bg-primary/5"
                )}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: item.medication?.color
                      ? `${item.medication.color}20`
                      : undefined,
                  }}
                >
                  <PillIcon
                    className="h-5 w-5"
                    style={{ color: item.medication?.color }}
                  />
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {item.medication?.name || "Unknown"}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {item.medication?.dosage} {item.medication?.unit}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ClockIcon className="h-3.5 w-3.5" />
                    <span>{formatTime(item.time)}</span>
                    <span>-</span>
                    <span>
                      {item.quantity} pill{item.quantity > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>
                {item.isPast ? (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-success/10">
                    <CheckIcon className="h-4 w-4 text-success" />
                  </div>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => dispense(item.id)}
                    disabled={!item.medication}
                  >
                    Dispense
                  </Button>
                )}
              </div>
            ))}
            {todaysSchedules.length > 5 && (
              <p className="text-center text-sm text-muted-foreground">
                +{todaysSchedules.length - 5} more scheduled today
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
