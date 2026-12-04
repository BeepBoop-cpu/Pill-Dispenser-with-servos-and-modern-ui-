"use client"

import { useState } from "react"
import Link from "next/link"
import { useDoseStore } from "@/lib/store"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import {
  PillIcon,
  BellIcon,
  MenuIcon,
  WifiIcon,
  WifiOffIcon,
} from "@/components/icons"
import { SidebarNav } from "./sidebar-nav"
import { cn } from "@/lib/utils"

import { useRouter } from "next/navigation"

export function Header() {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const notifications = useDoseStore((state) => state.notifications)
  const device = useDoseStore((state) => state.device)
  const user = useDoseStore((state) => state.user)
  const logout = useDoseStore((state) => state.logout)
  const markAsRead = useDoseStore((state) => state.markAsRead)

  const unreadNotifications = notifications.filter((n) => !n.read)
  const recentNotifications = notifications.slice(0, 5)

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/50 bg-card/40 backdrop-blur-xl shadow-[0_4px_24px_-12px_rgba(0,0,0,0.1)] pt-12 md:pt-0">
      <div className="flex h-16 items-center gap-4 px-4 md:px-6">
        {/* Mobile menu */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden">
              <MenuIcon className="h-5 w-5" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0 pt-12 flex flex-col">
            <div className="flex shrink-0 h-16 items-center gap-2 border-b px-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
                <PillIcon className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">DoseGenie</span>
            </div>
            <SidebarNav />
          </SheetContent>
        </Sheet>

        {/* Logo - mobile only */}
        <Link href="/dashboard" className="flex items-center gap-2 md:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <PillIcon className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="font-semibold">DoseGenie</span>
        </Link>

        <div className="flex-1" />

        {/* Device status */}
        <div className="hidden items-center gap-2 md:flex">
          {device ? (
            <div className="flex items-center gap-2 rounded-full bg-success/10 px-3 py-1.5 text-sm text-success">
              <WifiIcon className="h-4 w-4" />
              <span className="hidden lg:inline">{device.name} ({device.ipAddress})</span>
              <span className="font-medium">{device.batteryLevel}%</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm text-muted-foreground">
              <WifiOffIcon className="h-4 w-4" />
              <span className="hidden lg:inline">No device</span>
            </div>
          )}
        </div>

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <BellIcon className="h-5 w-5" />
              {unreadNotifications.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground">
                  {unreadNotifications.length}
                </span>
              )}
              <span className="sr-only">Notifications</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifications</span>
              {unreadNotifications.length > 0 && (
                <Badge variant="secondary">{unreadNotifications.length} new</Badge>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {recentNotifications.length === 0 ? (
              <div className="p-4 text-center text-sm text-muted-foreground">
                No notifications
              </div>
            ) : (
              recentNotifications.map((notification) => (
                <DropdownMenuItem
                  key={notification.id}
                  className={cn(
                    "flex flex-col items-start gap-1 p-3",
                    !notification.read && "bg-primary/5"
                  )}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex w-full items-start justify-between gap-2">
                    <span className="font-medium">{notification.title}</span>
                    {!notification.read && (
                      <span className="h-2 w-2 rounded-full bg-primary" />
                    )}
                  </div>
                  <span className="text-sm text-muted-foreground line-clamp-2">
                    {notification.message}
                  </span>
                </DropdownMenuItem>
              ))
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link
                href="/dashboard/notifications"
                className="w-full justify-center text-primary"
              >
                View all notifications
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-full">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                <span className="text-sm font-medium text-primary">
                  {user?.name?.[0] || "U"}
                </span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled>{user?.email}</DropdownMenuItem>
            <DropdownMenuItem onClick={handleLogout}>Log out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
