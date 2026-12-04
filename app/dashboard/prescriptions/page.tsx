"use client"

import React from "react"

import { useState, useRef } from "react"
import { useDoseStore } from "@/lib/store"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import {
  FileTextIcon,
  UploadIcon,
  PillIcon,
  XIcon,
  PlusIcon,
} from "@/components/icons"
import { toast } from "sonner"
import Image from "next/image"
import { cn } from "@/lib/utils"

export default function PrescriptionsPage() {
  const medications = useDoseStore((state) => state.medications)
  const updateMedication = useDoseStore((state) => state.updateMedication)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedMedId, setSelectedMedId] = useState<string>("")
  const [previewImage, setPreviewImage] = useState<string | null>(null)
  const [prescriptionNotes, setPrescriptionNotes] = useState("")
  const [prescribedBy, setPrescribedBy] = useState("")
  const [prescribedDate, setPrescribedDate] = useState("")
  const [refillDate, setRefillDate] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const selectedMed = medications.find((m) => m.id === selectedMedId)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error("Please upload an image or PDF file")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB")
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setPreviewImage(event.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    if (!selectedMedId) {
      toast.error("Please select a medication")
      return
    }

    updateMedication(selectedMedId, {
      prescriptionImage: previewImage || undefined,
      prescriptionNotes,
      prescribedBy,
      prescribedDate,
      refillDate,
    })

    toast.success("Prescription details saved")
    handleClose()
  }

  const handleClose = () => {
    setDialogOpen(false)
    setSelectedMedId("")
    setPreviewImage(null)
    setPrescriptionNotes("")
    setPrescribedBy("")
    setPrescribedDate("")
    setRefillDate("")
  }

  const openEditDialog = (medId: string) => {
    const med = medications.find((m) => m.id === medId)
    if (!med) return

    setSelectedMedId(medId)
    setPreviewImage(med.prescriptionImage || null)
    setPrescriptionNotes(med.prescriptionNotes || "")
    setPrescribedBy(med.prescribedBy || "")
    setPrescribedDate(med.prescribedDate || "")
    setRefillDate(med.refillDate || "")
    setDialogOpen(true)
  }

  const medicationsWithPrescriptions = medications.filter(
    (m) => m.prescriptionImage || m.prescriptionNotes || m.prescribedBy
  )
  const medicationsWithoutPrescriptions = medications.filter(
    (m) => !m.prescriptionImage && !m.prescriptionNotes && !m.prescribedBy
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Prescriptions</h1>
          <p className="text-muted-foreground">
            Upload and manage your prescription documents.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => !open && handleClose()}>
          <DialogTrigger asChild>
            <Button disabled={medications.length === 0}>
              <UploadIcon className="mr-2 h-4 w-4" />
              Upload Prescription
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {selectedMed
                  ? `Prescription for ${selectedMed.name}`
                  : "Upload Prescription"}
              </DialogTitle>
              <DialogDescription>
                Upload prescription images and add relevant details.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Medication</Label>
                <Select
                  value={selectedMedId}
                  onValueChange={setSelectedMedId}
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

              <div className="grid gap-2">
                <Label>Prescription Image</Label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={handleFileSelect}
                />
                {previewImage ? (
                  <div className="relative">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-lg border">
                      {previewImage.startsWith("data:image") ? (
                        <Image
                          src={previewImage || "/placeholder.svg"}
                          alt="Prescription preview"
                          fill
                          className="object-contain"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-muted">
                          <FileTextIcon className="h-12 w-12 text-muted-foreground" />
                          <span className="ml-2 text-muted-foreground">
                            PDF Document
                          </span>
                        </div>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -right-2 -top-2 h-8 w-8"
                      onClick={() => setPreviewImage(null)}
                    >
                      <XIcon className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex aspect-[4/3] flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 transition-colors hover:border-primary hover:bg-muted"
                  >
                    <UploadIcon className="h-10 w-10 text-muted-foreground" />
                    <span className="mt-2 text-sm font-medium">
                      Click to upload
                    </span>
                    <span className="mt-1 text-xs text-muted-foreground">
                      PNG, JPG, or PDF up to 5MB
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="prescribedBy">Prescribed By</Label>
                  <Input
                    id="prescribedBy"
                    placeholder="Doctor's name"
                    value={prescribedBy}
                    onChange={(e) => setPrescribedBy(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="prescribedDate">Prescribed Date</Label>
                  <Input
                    id="prescribedDate"
                    type="date"
                    value={prescribedDate}
                    onChange={(e) => setPrescribedDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="refillDate">Next Refill Date</Label>
                <Input
                  id="refillDate"
                  type="date"
                  value={refillDate}
                  onChange={(e) => setRefillDate(e.target.value)}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="notes">Notes / Instructions</Label>
                <Textarea
                  id="notes"
                  placeholder="Any special instructions or notes..."
                  value={prescriptionNotes}
                  onChange={(e) => setPrescriptionNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Prescription</Button>
            </DialogFooter>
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
              Add medications first to upload prescriptions.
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
      ) : (
        <div className="space-y-6">
          {medicationsWithPrescriptions.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">
                Medications with Prescriptions
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {medicationsWithPrescriptions.map((med) => (
                  <Card
                    key={med.id}
                    className="cursor-pointer transition-shadow hover:shadow-md"
                    onClick={() => openEditDialog(med.id)}
                  >
                    <CardHeader className="pb-3">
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
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {med.prescriptionImage && (
                        <div className="relative aspect-[16/9] overflow-hidden rounded-lg border">
                          <Image
                            src={med.prescriptionImage || "/placeholder.svg"}
                            alt={`Prescription for ${med.name}`}
                            fill
                            className="object-cover"
                          />
                        </div>
                      )}
                      {med.prescribedBy && (
                        <div className="text-sm">
                          <span className="text-muted-foreground">
                            Prescribed by:{" "}
                          </span>
                          <span className="font-medium">{med.prescribedBy}</span>
                        </div>
                      )}
                      {med.refillDate && (
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              new Date(med.refillDate) < new Date()
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            Refill:{" "}
                            {new Date(med.refillDate).toLocaleDateString()}
                          </Badge>
                        </div>
                      )}
                      {med.prescriptionNotes && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {med.prescriptionNotes}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {medicationsWithoutPrescriptions.length > 0 && (
            <div>
              <h2 className="mb-4 text-lg font-semibold">
                Medications without Prescriptions
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {medicationsWithoutPrescriptions.map((med) => (
                  <Card
                    key={med.id}
                    className="cursor-pointer border-dashed transition-shadow hover:shadow-md"
                    onClick={() => openEditDialog(med.id)}
                  >
                    <CardContent className="flex items-center gap-4 p-4">
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-full"
                        style={{ backgroundColor: `${med.color}20` }}
                      >
                        <PillIcon
                          className="h-5 w-5"
                          style={{ color: med.color }}
                        />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {med.dosage} {med.unit}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        <UploadIcon className="mr-2 h-4 w-4" />
                        Add
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
