"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/dashboard/header"
import { SidebarNav } from "@/components/dashboard/sidebar-nav"
import { PillIcon } from "@/components/icons"
import Link from "next/link"
import { useDoseStore } from "@/lib/store"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const isAuthenticated = useDoseStore((state) => state.isAuthenticated)
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted && !isAuthenticated) {
      router.push("/login")
    }
  }, [isMounted, isAuthenticated, router])

  // Prevent flash of content logic:
  // If not mounted yet, return null (SSR/hydration mismatch prevention)
  if (!isMounted) {
    return null
  }

  // If mounted but not authenticated, return null (while redirecting)
  if (!isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-transparent">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 border-r border-border/50 bg-card/40 backdrop-blur-xl md:block shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)]">
        <div className="flex h-16 items-center gap-2 border-b px-4">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <PillIcon className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">DoseGenie</span>
          </Link>
        </div>
        <SidebarNav />
      </aside>

      {/* Main content */}
      <div className="md:pl-64">
        <Header />
        <main className="p-4 md:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  )
}
