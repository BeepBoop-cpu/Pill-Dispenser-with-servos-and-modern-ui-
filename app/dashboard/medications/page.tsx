"use client"

import React from "react"

import { useState } from "react"
import { useDoseStore, type Medication } from "@/lib/store"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { PlusIcon, PillIcon, EditIcon, TrashIcon } from "@/components/icons"
import { toast } from "sonner"

const COLORS = [
  "#0891b2",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#6366f1",
  "#8b5cf6",
  "#ef4444",
  "#14b8a6",
]

export default function MedicationsPage() {
  const medications = useDoseStore((state) => state.medications)
  const addMedication = useDoseStore((state) => state.addMedication)
  const updateMedication = useDoseStore((state) => state.updateMedication)
  const deleteMedication = useDoseStore((state) => state.deleteMedication)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingMed, setEditingMed] = useState<Medication | null>(null)

  const [form, setForm] = useState({
    name: "",
    dosage: "",
    unit: "mg",
    color: COLORS[0],
    currentQuantity: 30,
    totalQuantity: 30,
    lowStockThreshold: 10,
    prescribedBy: "",
    prescriptionNotes: "",
  })

  const resetForm = () => {
    setForm({
      name: "",
      dosage: "",
      unit: "mg",
      color: COLORS[0],
      currentQuantity: 30,
      totalQuantity: 30,
      lowStockThreshold: 10,
      prescribedBy: "",
      prescriptionNotes: "",
    })
    setEditingMed(null)
  }

  const openEditDialog = (med: Medication) => {
    setEditingMed(med)
    setForm({
      name: med.name,
      dosage: med.dosage,
      unit: med.unit,
      color: med.color,
      currentQuantity: med.currentQuantity,
      totalQuantity: med.totalQuantity,
      lowStockThreshold: med.lowStockThreshold,
      prescribedBy: med.prescribedBy || "",
      prescriptionNotes: med.prescriptionNotes || "",
    })
    setDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.dosage) {
      toast.error("Please fill in all required fields")
      return
    }

    if (editingMed) {
      updateMedication(editingMed.id, form)
      toast.success(`${form.name} updated successfully`)
    } else {
      addMedication(form)
      toast.success(`${form.name} added to your medications`)
    }

    setDialogOpen(false)
    resetForm()
  }

  const handleDelete = (id: string, name: string) => {
    deleteMedication(id)
    toast.success(`${name} removed from your medications`)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Medications</h1>
          <p className="text-muted-foreground">
            Manage your medication list and details.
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
            <Button>
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <form onSubmit={handleSubmit}>
              <DialogHeader>
                <DialogTitle>
                  {editingMed ? "Edit Medication" : "Add New Medication"}
                </DialogTitle>
                <DialogDescription>
                  {editingMed
                    ? "Update the medication details below."
                    : "Enter the details of your medication."}
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">
                    Medication Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="e.g., Lisinopril"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="dosage">
                      Dosage <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="dosage"
                      placeholder="e.g., 10"
                      value={form.dosage}
                      onChange={(e) =>
                        setForm({ ...form, dosage: e.target.value })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="unit">Unit</Label>
                    <Input
                      id="unit"
                      placeholder="mg, ml, etc."
                      value={form.unit}
                      onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label>Color</Label>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setForm({ ...form, color })}
                        className={`h-8 w-8 rounded-full transition-transform ${
                          form.color === color
                            ? "scale-110 ring-2 ring-offset-2"
                            : ""
                        }`}
                        style={{
                          backgroundColor: color,
                          ringColor: color,
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="currentQuantity">Current Quantity</Label>
                    <Input
                      id="currentQuantity"
                      type="number"
                      min="0"
                      value={form.currentQuantity}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          currentQuantity: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="totalQuantity">Total Capacity</Label>
                    <Input
                      id="totalQuantity"
                      type="number"
                      min="1"
                      value={form.totalQuantity}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          totalQuantity: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="lowStockThreshold">Low Stock Alert When Below</Label>
                  <Input
                    id="lowStockThreshold"
                    type="number"
                    min="1"
                    value={form.lowStockThreshold}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        lowStockThreshold: parseInt(e.target.value) || 1,
                      })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="prescribedBy">Prescribed By</Label>
                  <Input
                    id="prescribedBy"
                    placeholder="Doctor's name"
                    value={form.prescribedBy}
                    onChange={(e) =>
                      setForm({ ...form, prescribedBy: e.target.value })
                    }
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="prescriptionNotes">Notes</Label>
                  <Input
                    id="prescriptionNotes"
                    placeholder="Any special instructions"
                    value={form.prescriptionNotes}
                    onChange={(e) =>
                      setForm({ ...form, prescriptionNotes: e.target.value })
                    }
                  />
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
                  {editingMed ? "Save Changes" : "Add Medication"}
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
              Add your first medication to start managing your health.
            </p>
            <Button className="mt-4" onClick={() => setDialogOpen(true)}>
              <PlusIcon className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {medications.map((med) => {
            const stockPercent = Math.round(
              (med.currentQuantity / med.totalQuantity) * 100
            )
            const isLow = med.currentQuantity <= med.lowStockThreshold

            return (
              <Card key={med.id} className="relative overflow-hidden">
                <div
                  className="absolute left-0 top-0 h-1 w-full"
                  style={{ backgroundColor: med.color }}
                />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${med.color}20` }}
                      >
                        <PillIcon
                          className="h-5 w-5"
                          style={{ color: med.color }}
                        />
                      </div>
                      <div>
                        <CardTitle className="text-base">{med.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {med.dosage} {med.unit}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEditDialog(med)}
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
                            <AlertDialogTitle>Delete {med.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will remove the medication and all associated
                              schedules. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => handleDelete(med.id, med.name)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Stock Level</span>
                    <div className="flex items-center gap-2">
                      {isLow && (
                        <Badge variant="destructive" className="text-xs">
                          Low
                        </Badge>
                      )}
                      <span className="font-medium">
                        {med.currentQuantity} / {med.totalQuantity}
                      </span>
                    </div>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${stockPercent}%`,
                        backgroundColor: isLow ? "#ef4444" : med.color,
                      }}
                    />
                  </div>
                  {med.prescribedBy && (
                    <p className="text-xs text-muted-foreground">
                      Prescribed by {med.prescribedBy}
                    </p>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
