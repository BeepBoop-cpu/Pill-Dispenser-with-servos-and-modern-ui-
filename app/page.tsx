"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useDoseStore } from "@/lib/store"
import {
  PillIcon,
  CalendarClockIcon,
  WifiIcon,
  BellIcon,
  FileTextIcon,
  CheckIcon,
} from "@/components/icons"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-transparent">
      {/* Hero */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/40 backdrop-blur-xl shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <PillIcon className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold">DoseGenie</span>
          </div>
          <div className="flex items-center gap-4">
            {useDoseStore((state) => state.isAuthenticated) ? (
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">Log In</Button>
                </Link>
                <Link href="/signup">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden py-20 md:py-32">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
          <div className="mx-auto max-w-6xl px-4 text-center">
            <div className="mx-auto max-w-3xl">
              <h1 className="text-balance text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
                Smart Medication Management for{" "}
                <span className="text-primary">Better Health</span>
              </h1>
              <p className="mt-6 text-pretty text-lg text-muted-foreground md:text-xl">
                Automatically dispense your medications on schedule, track
                inventory, upload prescriptions, and never miss a dose again
                with DoseGenie.
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link href={useDoseStore((state) => state.isAuthenticated) ? "/dashboard" : "/signup"}>
                  <Button size="lg" className="w-full sm:w-auto">
                    {useDoseStore((state) => state.isAuthenticated) ? "Go to Dashboard" : "Get Started"}
                  </Button>
                </Link>
                <Link href="/dashboard/device">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto bg-transparent"
                  >
                    <WifiIcon className="mr-2 h-4 w-4" />
                    Connect Device
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="border-t border-border/50 bg-card/20 py-20 backdrop-blur-sm relative z-10">
          <div className="mx-auto max-w-6xl px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold">Everything you need</h2>
              <p className="mt-4 text-muted-foreground">
                Comprehensive medication management at your fingertips
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border bg-background p-6 transition-shadow hover:shadow-lg"
                >
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-lg"
                    style={{ backgroundColor: `${feature.color}15` }}
                  >
                    <feature.icon
                      className="h-6 w-6"
                    />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-20">
          <div className="mx-auto max-w-6xl px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold">How it works</h2>
              <p className="mt-4 text-muted-foreground">
                Get started in three simple steps
              </p>
            </div>
            <div className="mt-12 grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} className="relative text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-primary-foreground">
                    {index + 1}
                  </div>
                  <h3 className="mt-6 text-lg font-semibold">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t bg-primary py-16">
          <div className="mx-auto max-w-3xl px-4 text-center">
            <h2 className="text-3xl font-bold text-primary-foreground">
              Ready to take control of your medication?
            </h2>
            <p className="mt-4 text-primary-foreground/80">
              Start managing your medications smarter today.
            </p>
            <Link href="/dashboard">
              <Button
                size="lg"
                variant="secondary"
                className="mt-8"
              >
                Open Dashboard
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="mx-auto max-w-6xl px-4 text-center text-sm text-muted-foreground">
          <p>DoseGenie - Smart Medication Management</p>
          <p className="mt-1">Demo application - No real medical advice</p>
        </div>
      </footer>
    </div>
  )
}

const features = [
  {
    title: "Automatic Dispensing",
    description:
      "Set schedules and let your connected dispenser automatically release medications at the right time.",
    icon: CalendarClockIcon,
    color: "#0891b2",
  },
  {
    title: "Smart Reminders",
    description:
      "Get notified when it's time to take your medication and when supplies are running low.",
    icon: BellIcon,
    color: "#10b981",
  },
  {
    title: "Wi-Fi Connection",
    description:
      "Connect seamlessly to your smart pill dispenser via your local Wi-Fi for reliable synchronization.",
    icon: WifiIcon,
    color: "#6366f1",
  },
  {
    title: "Prescription Upload",
    description:
      "Upload and store your prescriptions digitally for easy reference and refill tracking.",
    icon: FileTextIcon,
    color: "#f59e0b",
  },
  {
    title: "Inventory Tracking",
    description:
      "Monitor your medication supply levels and get alerts before you run out.",
    icon: PillIcon,
    color: "#ec4899",
  },
  {
    title: "Adherence Tracking",
    description:
      "Track your medication adherence over time to ensure optimal health outcomes.",
    icon: CheckIcon,
    color: "#8b5cf6",
  },
]

const steps = [
  {
    title: "Add Your Medications",
    description:
      "Enter your medications, dosages, and upload prescriptions to get started.",
  },
  {
    title: "Set Your Schedule",
    description:
      "Create personalized dispensing schedules for each medication based on your needs.",
  },
  {
    title: "Connect & Go",
    description:
      "Connect your smart dispenser via Wi-Fi and let DoseGenie handle the rest.",
  },
]
