"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

export interface Medication {
  id: string
  name: string
  dosage: string
  unit: string
  color: string
  currentQuantity: number
  totalQuantity: number
  lowStockThreshold: number
  prescriptionImage?: string
  prescriptionNotes?: string
  prescribedBy?: string
  prescribedDate?: string
  refillDate?: string
}

export interface Schedule {
  id: string
  medicationId: string
  time: string // HH:mm format
  days: string[] // ['monday', 'tuesday', etc.]
  quantity: number
  enabled: boolean
  lastDispensed?: string
}

export interface Notification {
  id: string
  type: "low_stock" | "schedule_reminder" | "device" | "refill"
  title: string
  message: string
  timestamp: string
  read: boolean
  medicationId?: string
}

export interface SmartDevice {
  id: string
  name: string
  connected: boolean
  batteryLevel: number
  lastSync: string
  status: "online" | "offline" | "error"
  ipAddress: string
}

interface DoseStore {
  medications: Medication[]
  schedules: Schedule[]
  notifications: Notification[]
  device: SmartDevice | null
  user: User | null
  isAuthenticated: boolean

  // Medication actions
  addMedication: (medication: Omit<Medication, "id">) => void
  updateMedication: (id: string, updates: Partial<Medication>) => void
  deleteMedication: (id: string) => void

  // Schedule actions
  addSchedule: (schedule: Omit<Schedule, "id">) => void
  updateSchedule: (id: string, updates: Partial<Schedule>) => void
  deleteSchedule: (id: string) => void
  toggleSchedule: (id: string) => void

  // Notification actions
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void
  markAsRead: (id: string) => void
  markAllAsRead: () => void
  clearNotifications: () => void

  // Device actions
  connectDevice: (device: SmartDevice) => void
  disconnectDevice: () => void
  updateDeviceStatus: (updates: Partial<SmartDevice>) => void

  // Auth actions
  login: (user: User) => void
  signup: (user: User) => void
  logout: () => void

  // Dispensing
  dispense: (scheduleId: string) => void
}

export interface User {
  name: string
  email: string
}

const generateId = () => Math.random().toString(36).substring(2, 15)

// Demo medications
const demoMedications: Medication[] = [
  {
    id: "med-1",
    name: "Lisinopril",
    dosage: "10",
    unit: "mg",
    color: "#0891b2",
    currentQuantity: 45,
    totalQuantity: 90,
    lowStockThreshold: 15,
    prescribedBy: "Dr. Sarah Johnson",
    prescribedDate: "2025-12-15",
    refillDate: "2026-03-15",
    prescriptionNotes: "Take once daily for blood pressure management"
  },
  {
    id: "med-2",
    name: "Metformin",
    dosage: "500",
    unit: "mg",
    color: "#10b981",
    currentQuantity: 12,
    totalQuantity: 60,
    lowStockThreshold: 14,
    prescribedBy: "Dr. Michael Chen",
    prescribedDate: "2025-11-20",
    refillDate: "2026-02-20",
    prescriptionNotes: "Take with meals, twice daily"
  },
  {
    id: "med-3",
    name: "Vitamin D3",
    dosage: "2000",
    unit: "IU",
    color: "#f59e0b",
    currentQuantity: 78,
    totalQuantity: 90,
    lowStockThreshold: 20,
    prescribedBy: "Dr. Sarah Johnson",
    prescribedDate: "2026-01-05",
    prescriptionNotes: "Daily supplement"
  },
]

const demoSchedules: Schedule[] = [
  {
    id: "sched-1",
    medicationId: "med-1",
    time: "08:00",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    quantity: 1,
    enabled: true,
  },
  {
    id: "sched-2",
    medicationId: "med-2",
    time: "08:00",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    quantity: 1,
    enabled: true,
  },
  {
    id: "sched-3",
    medicationId: "med-2",
    time: "18:00",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    quantity: 1,
    enabled: true,
  },
  {
    id: "sched-4",
    medicationId: "med-3",
    time: "09:00",
    days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    quantity: 1,
    enabled: true,
  },
]

const demoNotifications: Notification[] = [
  {
    id: "notif-1",
    type: "low_stock",
    title: "Low Stock Alert",
    message: "Metformin is running low. Only 12 pills remaining.",
    timestamp: new Date().toISOString(),
    read: false,
    medicationId: "med-2",
  },
  {
    id: "notif-2",
    type: "schedule_reminder",
    title: "Upcoming Dose",
    message: "Lisinopril 10mg scheduled for 8:00 AM",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: true,
    medicationId: "med-1",
  },
]

export const useDoseStore = create<DoseStore>()(
  persist(
    (set, get) => ({
      medications: demoMedications,
      schedules: demoSchedules,
      notifications: demoNotifications,
      device: null,

      addMedication: (medication) => {
        const newMed = { ...medication, id: generateId() }
        set((state) => ({ medications: [...state.medications, newMed] }))

        // Check if below threshold
        if (medication.currentQuantity <= medication.lowStockThreshold) {
          get().addNotification({
            type: "low_stock",
            title: "Low Stock Alert",
            message: `${medication.name} is running low. Only ${medication.currentQuantity} ${medication.unit} remaining.`,
            medicationId: newMed.id,
          })
        }
      },

      updateMedication: (id, updates) =>
        set((state) => ({
          medications: state.medications.map((m) =>
            m.id === id ? { ...m, ...updates } : m
          ),
        })),

      deleteMedication: (id) =>
        set((state) => ({
          medications: state.medications.filter((m) => m.id !== id),
          schedules: state.schedules.filter((s) => s.medicationId !== id),
        })),

      addSchedule: (schedule) =>
        set((state) => ({
          schedules: [...state.schedules, { ...schedule, id: generateId() }],
        })),

      updateSchedule: (id, updates) =>
        set((state) => ({
          schedules: state.schedules.map((s) =>
            s.id === id ? { ...s, ...updates } : s
          ),
        })),

      deleteSchedule: (id) =>
        set((state) => ({
          schedules: state.schedules.filter((s) => s.id !== id),
        })),

      toggleSchedule: (id) =>
        set((state) => ({
          schedules: state.schedules.map((s) =>
            s.id === id ? { ...s, enabled: !s.enabled } : s
          ),
        })),

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: generateId(),
              timestamp: new Date().toISOString(),
              read: false,
            },
            ...state.notifications,
          ],
        })),

      markAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllAsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      clearNotifications: () => set({ notifications: [] }),

      connectDevice: (device) => set({ device }),

      disconnectDevice: () => set({ device: null }),

      updateDeviceStatus: (updates) =>
        set((state) => ({
          device: state.device ? { ...state.device, ...updates } : null,
        })),

      dispense: (scheduleId) => {
        const state = get()
        const schedule = state.schedules.find((s) => s.id === scheduleId)
        if (!schedule) return

        const medication = state.medications.find(
          (m) => m.id === schedule.medicationId
        )
        if (!medication) return

        const newQuantity = Math.max(
          0,
          medication.currentQuantity - schedule.quantity
        )

        set((state) => ({
          medications: state.medications.map((m) =>
            m.id === medication.id ? { ...m, currentQuantity: newQuantity } : m
          ),
          schedules: state.schedules.map((s) =>
            s.id === scheduleId
              ? { ...s, lastDispensed: new Date().toISOString() }
              : s
          ),
        }))

        // Check low stock after dispensing
        if (newQuantity <= medication.lowStockThreshold) {
          get().addNotification({
            type: "low_stock",
            title: "Low Stock Alert",
            message: `${medication.name} is running low. Only ${newQuantity} pills remaining.`,
            medicationId: medication.id,
          })
        }
      },

      // Auth implementation
      user: null,
      isAuthenticated: false,
      login: (user) => set({ user, isAuthenticated: true }),
      signup: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: "dosegenie-storage",
    }
  )
)
