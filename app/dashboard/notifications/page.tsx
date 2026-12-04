"use client"

import { useDoseStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BellIcon,
  AlertTriangleIcon,
  ClockIcon,
  BluetoothIcon,
  RefreshIcon,
  CheckIcon,
  TrashIcon,
  PillIcon,
} from "@/components/icons"
import { cn } from "@/lib/utils"
import Link from "next/link"

export default function NotificationsPage() {
  const notifications = useDoseStore((state) => state.notifications)
  const medications = useDoseStore((state) => state.medications)
  const markAsRead = useDoseStore((state) => state.markAsRead)
  const markAllAsRead = useDoseStore((state) => state.markAllAsRead)
  const clearNotifications = useDoseStore((state) => state.clearNotifications)

  const unreadCount = notifications.filter((n) => !n.read).length

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "low_stock":
        return AlertTriangleIcon
      case "schedule_reminder":
        return ClockIcon
      case "device":
        return BluetoothIcon
      case "refill":
        return RefreshIcon
      default:
        return BellIcon
    }
  }

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "low_stock":
        return "text-warning bg-warning/10"
      case "schedule_reminder":
        return "text-primary bg-primary/10"
      case "device":
        return "text-accent bg-accent/10"
      case "refill":
        return "text-success bg-success/10"
      default:
        return "text-muted-foreground bg-muted"
    }
  }

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString()
  }

  const lowStockNotifications = notifications.filter(
    (n) => n.type === "low_stock"
  )
  const scheduleNotifications = notifications.filter(
    (n) => n.type === "schedule_reminder"
  )
  const deviceNotifications = notifications.filter((n) => n.type === "device")
  const otherNotifications = notifications.filter(
    (n) => !["low_stock", "schedule_reminder", "device"].includes(n.type)
  )

  const NotificationList = ({
    items,
    emptyMessage,
  }: {
    items: typeof notifications
    emptyMessage: string
  }) => (
    <div className="space-y-2">
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-3">
            <BellIcon className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      ) : (
        items.map((notification) => {
          const Icon = getNotificationIcon(notification.type)
          const colorClass = getNotificationColor(notification.type)
          const medication = notification.medicationId
            ? medications.find((m) => m.id === notification.medicationId)
            : null

          return (
            <div
              key={notification.id}
              className={cn(
                "flex gap-4 rounded-lg border p-4 transition-colors",
                !notification.read && "bg-primary/5 border-primary/20"
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                  colorClass
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{notification.title}</p>
                    {!notification.read && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatTimestamp(notification.timestamp)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">
                  {notification.message}
                </p>
                {medication && (
                  <div className="flex items-center gap-2 pt-1">
                    <div
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: medication.color }}
                    />
                    <span className="text-xs text-muted-foreground">
                      {medication.name}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 pt-2">
                  {!notification.read && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => markAsRead(notification.id)}
                    >
                      <CheckIcon className="mr-1 h-3 w-3" />
                      Mark as read
                    </Button>
                  )}
                  {notification.type === "low_stock" && medication && (
                    <Link href="/dashboard/inventory">
                      <Button variant="outline" size="sm" className="h-7 text-xs bg-transparent">
                        <RefreshIcon className="mr-1 h-3 w-3" />
                        Refill Now
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )
        })
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground">
            Stay updated on your medication and device status.
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={markAllAsRead}>
              <CheckIcon className="mr-2 h-4 w-4" />
              Mark all as read
            </Button>
          )}
          {notifications.length > 0 && (
            <Button variant="outline" onClick={clearNotifications}>
              <TrashIcon className="mr-2 h-4 w-4" />
              Clear all
            </Button>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <BellIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{notifications.length}</p>
              <p className="text-sm text-muted-foreground">Total</p>
            </div>
          </CardContent>
        </Card>
        <Card className={cn(unreadCount > 0 && "border-primary")}>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <BellIcon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{unreadCount}</p>
              <p className="text-sm text-muted-foreground">Unread</p>
            </div>
          </CardContent>
        </Card>
        <Card
          className={cn(lowStockNotifications.length > 0 && "border-warning")}
        >
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-warning/10">
              <AlertTriangleIcon className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{lowStockNotifications.length}</p>
              <p className="text-sm text-muted-foreground">Low Stock</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10">
              <ClockIcon className="h-5 w-5 text-accent" />
            </div>
            <div>
              <p className="text-2xl font-bold">{scheduleNotifications.length}</p>
              <p className="text-sm text-muted-foreground">Reminders</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Notifications Tabs */}
      <Card>
        <Tabs defaultValue="all">
          <CardHeader className="pb-0">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="all" className="flex-1 sm:flex-none">
                All
                {notifications.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {notifications.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="low_stock" className="flex-1 sm:flex-none">
                Low Stock
                {lowStockNotifications.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {lowStockNotifications.length}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="reminders" className="flex-1 sm:flex-none">
                Reminders
              </TabsTrigger>
              <TabsTrigger value="device" className="flex-1 sm:flex-none">
                Device
              </TabsTrigger>
            </TabsList>
          </CardHeader>
          <CardContent className="pt-6">
            <TabsContent value="all" className="m-0">
              <NotificationList
                items={notifications}
                emptyMessage="No notifications yet"
              />
            </TabsContent>
            <TabsContent value="low_stock" className="m-0">
              <NotificationList
                items={lowStockNotifications}
                emptyMessage="No low stock alerts"
              />
            </TabsContent>
            <TabsContent value="reminders" className="m-0">
              <NotificationList
                items={scheduleNotifications}
                emptyMessage="No schedule reminders"
              />
            </TabsContent>
            <TabsContent value="device" className="m-0">
              <NotificationList
                items={deviceNotifications}
                emptyMessage="No device notifications"
              />
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>

      {/* Email Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Email Notifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-dashed p-6 text-center">
            <PillIcon className="mx-auto h-10 w-10 text-muted-foreground" />
            <h3 className="mt-4 font-medium">Email notifications coming soon</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Connect to Supabase to enable email notifications for low stock
              alerts and medication reminders.
            </p>
            <Badge variant="secondary" className="mt-4">
              Requires Database Integration
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
