"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  HomeIcon,
  PillIcon,
  CalendarClockIcon,
  PackageIcon,
  FileTextIcon,
  WifiIcon,
  BellIcon,
  SettingsIcon,
} from "@/components/icons"
import { useDoseStore } from "@/lib/store"
import { Badge } from "@/components/ui/badge"

const navItems = [
  { href: "/dashboard", label: "Overview", icon: HomeIcon },
  { href: "/dashboard/medications", label: "Medications", icon: PillIcon },
  { href: "/dashboard/schedule", label: "Schedule", icon: CalendarClockIcon },
  { href: "/dashboard/inventory", label: "Inventory", icon: PackageIcon },
  { href: "/dashboard/prescriptions", label: "Prescriptions", icon: FileTextIcon },
  { href: "/dashboard/device", label: "Device", icon: WifiIcon },
  { href: "/dashboard/notifications", label: "Notifications", icon: BellIcon },
]

export function SidebarNav() {
  const pathname = usePathname()
  const notifications = useDoseStore((state) => state.notifications)
  const unreadCount = notifications.filter((n) => !n.read).length

  return (
    <nav className="flex flex-col gap-1 p-2">
      {navItems.map((item) => {
        const isActive =
          pathname === item.href ||
          (item.href !== "/dashboard" && pathname.startsWith(item.href))
        const Icon = item.icon

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            <span className="flex-1">{item.label}</span>
            {item.href === "/dashboard/notifications" && unreadCount > 0 && (
              <Badge
                variant={isActive ? "secondary" : "default"}
                className="h-5 min-w-5 justify-center px-1.5"
              >
                {unreadCount}
              </Badge>
            )}
          </Link>
        )
      })}
    </nav>
  )
}
