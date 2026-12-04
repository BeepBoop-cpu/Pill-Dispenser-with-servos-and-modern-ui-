"use client"

import React from "react"

import { useState } from "react"
import { useDoseStore, type Schedule } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import {
  PlusIcon,
  CalendarClockIcon,
  ClockIcon,
  PillIcon,
  EditIcon,
  TrashIcon,
} from "@/components/icons"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

const DAYS = [
  { value: "monday", label: "Mon" },
  { value: "tuesday", label: "Tue" },
  { value: "wednesday", label: "Wed" },
  { value: "thursday", label: "Thu" },
  { value: "friday", label: "Fri" },
  { value: "saturday", label: "Sat" },
  { value: "sunday", label: "Sun" },
]

export default function SchedulePage() {
  const medications = useDoseStore((state) => state.medications)
  const schedules = useDoseStore((state) => state.schedules)
  const addSchedule = useDoseStore((state) => state.addSchedule)
  const updateSchedule = useDoseStore((state) => state.updateSchedule)
  const deleteSchedule = useDoseStore((state) => state.deleteSchedule)
  const toggleSchedule = useDoseStore((state) => state.toggleSchedule)
  const dispense = useDoseStore((state) => state.dispense)
  const device = useDoseStore((state) => state.device)

  const sendDirectCommand = async (payload: object) => {
    const ip = device?.ipAddress
    if (!ip) return
    const url = ip.startsWith("http") ? ip : `http://${ip}`
    try {
      await fetch(`${url}/api/command`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer DoseGenieSecur3T0k3n2026!"
        },
        body: JSON.stringify(payload)
      })
    } catch (e) {
      console.error("[PillZen] Schedule dispense error:", e)
    }
  }

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)

  const [form, setForm] = useState({
    medicationId: "",
    time: "08:00",
    days: DAYS.map((d) => d.value),
    quantity: 1,
    enabled: true,
  })

  const resetForm = () => {
    setForm({
      medicationId: medications[0]?.id || "",
      time: "08:00",
      days: DAYS.map((d) => d.value),
      quantity: 1,
      enabled: true,
    })
    setEditingSchedule(null)
  }

  const openEditDialog = (schedule: Schedule) => {
    setEditingSchedule(schedule)
    setForm({
      medicationId: schedule.medicationId,
      time: schedule.time,
      days: schedule.days,
      quantity: schedule.quantity,
      enabled: schedule.enabled,
    })
    setDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.medicationId || form.days.length === 0) {
      toast.error("Please select a medication and at least one day")
      return
    }

    if (editingSchedule) {
      updateSchedule(editingSchedule.id, form)
      toast.success("Schedule updated successfully")
    } else {
      addSchedule(form)
      toast.success("Schedule added successfully")
    }

    setDialogOpen(false)
    resetForm()
  }

  const handleDelete = (id: string) => {
    deleteSchedule(id)
    toast.success("Schedule removed")
  }

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(":")
    const hour = parseInt(hours)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  const toggleDay = (day: string) => {
    setForm((prev) => ({
      ...prev,
      days: prev.days.includes(day)
        ? prev.days.filter((d) => d !== day)
        : [...prev.days, day],
    }))
  }

  // Group schedules by time
  const groupedSchedules = schedules.reduce(
    (acc, schedule) => {
      const time = schedule.time
      if (!acc[time]) {
        acc[time] = []
      }
      acc[time].push(schedule)
      return acc
    },
    {} as Record<string, Schedule[]>
  )

  const sortedTimes = Object.keys(groupedSchedules).sort()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Schedule</h1>
          <p className="text-muted-foreground">
            Set up your medication dispensing times.
          </p>
        </div>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open)
            if (!open) resetForm()
          }}
        >
          <DialogTrigger asChild>
            <Button disabled={medications.length === 0}>
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Schedule
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingSchedule ? "Edit Schedule" : "Add New Schedule"}
                </DialogTitle>
                <DialogDescription>
                  {editingSchedule
                    ? "Update the schedule details below."
                    : "Set when your medication should be dispensed."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label>Medication</Label>
                  <Select
                    value={form.medicationId}
                    onValueChange={(value) =>
                      setForm({ ...form, medicationId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select medication" />
                    </SelectTrigger>
                    <SelectContent>
                      {medications.map((med) => (
                        <SelectItem key={med.id} value={med.id}>
                          <div className="flex items-center gap-2">
                            <div
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: med.color }}
                            />
                            {med.name} - {med.dosage} {med.unit}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={form.time}
                      onChange={(e) => setForm({ ...form, time: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="quantity">Quantity</Label>
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={form.quantity}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          quantity: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Days</Label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map((day) => (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleDay(day.value)}
                        className={cn(
                          "flex h-10 w-10 items-center justify-center rounded-full border text-sm font-medium transition-colors",
                          form.days.includes(day.value)
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background hover:bg-accent"
                        )}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setForm({ ...form, days: DAYS.map((d) => d.value) })
                      }
                    >
                      Every day
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setForm({
                          ...form,
                          days: ["monday", "tuesday", "wednesday", "thursday", "friday"],
                        })
                      }
                    >
                      Weekdays
                    </Button>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setDialogOpen(false)
                    resetForm()
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingSchedule ? "Save Changes" : "Add Schedule"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {medications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-muted p-4">
              <PillIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No medications yet</h3>
            <p className="mt-2 text-center text-muted-foreground">
              Add medications first before creating schedules.
            </p>
            <Button
              className="mt-4"
              onClick={() => (window.location.href = "/dashboard/medications")}
            >
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </CardContent>
        </Card>
      ) : schedules.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-muted p-4">
              <CalendarClockIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No schedules yet</h3>
            <p className="mt-2 text-center text-muted-foreground">
              Create your first schedule to automate dispensing.
            </p>
            <Button className="mt-4" onClick={() => setDialogOpen(true)}>
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Schedule
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {sortedTimes.map((time) => (
            <div key={time}>
              <div className="mb-3 flex items-center gap-2">
                <ClockIcon className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">{formatTime(time)}</h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {groupedSchedules[time].map((schedule) => {
                  const medication = medications.find(
                    (m) => m.id === schedule.medicationId
                  )
                  if (!medication) return null

                  return (
                    <Card
                      key={schedule.id}
                      className={cn(
                        "transition-opacity",
                        !schedule.enabled && "opacity-50"
                      )}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-10 w-10 items-center justify-center rounded-full"
                              style={{
                                backgroundColor: `${medication.color}20`,
                              }}
                            >
                              <PillIcon
                                className="h-5 w-5"
                                style={{ color: medication.color }}
                              />
                            </div>
                            <div>
                              <CardTitle className="text-base">
                                {medication.name}
                              </CardTitle>
                              <p className="text-sm text-muted-foreground">
                                {schedule.quantity} pill
                                {schedule.quantity > 1 ? "s" : ""}
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={schedule.enabled}
                            onCheckedChange={() => toggleSchedule(schedule.id)}
                          />
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex flex-wrap gap-1">
                          {DAYS.map((day) => (
                            <Badge
                              key={day.value}
                              variant={
                                schedule.days.includes(day.value)
                                  ? "default"
                                  : "outline"
                              }
                              className={cn(
                                "text-xs",
                                !schedule.days.includes(day.value) &&
                                  "opacity-40"
                              )}
                            >
                              {day.label}
                            </Badge>
                          ))}
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => openEditDialog(schedule)}
                            >
                              <EditIcon className="h-4 w-4" />
                              <span className="sr-only">Edit</span>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-destructive hover:text-destructive"
                                >
                                  <TrashIcon className="h-4 w-4" />
                                  <span className="sr-only">Delete</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>
                                    Delete this schedule?
                                  </AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This will remove the schedule for{" "}
                                    {medication.name} at {formatTime(time)}.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    onClick={() => handleDelete(schedule.id)}
                                  >
                                    Delete
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              dispense(schedule.id)
                              sendDirectCommand({ action: "DISPENSE", slot: 1 })
                              toast.success(
                                `Dispensed ${schedule.quantity} ${medication.name}`
                              )
                            }}
                            disabled={!schedule.enabled}
                          >
                            Dispense Now
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
