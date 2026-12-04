"use client"

import { useState } from "react"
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
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  PackageIcon,
  AlertTriangleIcon,
  PillIcon,
  PlusIcon,
  RefreshIcon,
} from "@/components/icons"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export default function InventoryPage() {
  const medications = useDoseStore((state) => state.medications)
  const updateMedication = useDoseStore((state) => state.updateMedication)
  const addNotification = useDoseStore((state) => state.addNotification)

  const [refillDialogOpen, setRefillDialogOpen] = useState(false)
  const [selectedMedId, setSelectedMedId] = useState<string | null>(null)
  const [refillAmount, setRefillAmount] = useState(0)

  const selectedMed = medications.find((m) => m.id === selectedMedId)

  const lowStockMeds = medications.filter(
    (m) => m.currentQuantity <= m.lowStockThreshold
  )
  const criticalMeds = medications.filter(
    (m) => m.currentQuantity <= m.lowStockThreshold / 2
  )

  const openRefillDialog = (medId: string) => {
    const med = medications.find((m) => m.id === medId)
    if (!med) return
    setSelectedMedId(medId)
    setRefillAmount(med.totalQuantity - med.currentQuantity)
    setRefillDialogOpen(true)
  }

  const handleRefill = () => {
    if (!selectedMed || refillAmount <= 0) return

    const newQuantity = Math.min(
      selectedMed.currentQuantity + refillAmount,
      selectedMed.totalQuantity
    )

    updateMedication(selectedMed.id, { currentQuantity: newQuantity })
    toast.success(`${selectedMed.name} refilled with ${refillAmount} pills`)

    setRefillDialogOpen(false)
    setSelectedMedId(null)
  }

  const getStockStatus = (current: number, threshold: number, total: number) => {
    const percent = (current / total) * 100
    if (current <= threshold / 2) {
      return { label: "Critical", variant: "destructive" as const, color: "text-destructive" }
    }
    if (current <= threshold) {
      return { label: "Low", variant: "warning" as const, color: "text-warning" }
    }
    if (percent >= 70) {
      return { label: "Good", variant: "default" as const, color: "text-success" }
    }
    return { label: "OK", variant: "secondary" as const, color: "text-muted-foreground" }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Inventory</h1>
        <p className="text-muted-foreground">
          Track your medication stock levels and manage refills.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Medications
            </CardTitle>
            <PackageIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{medications.length}</div>
          </CardContent>
        </Card>
        <Card className={cn(lowStockMeds.length > 0 && "border-warning")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Stock
            </CardTitle>
            <AlertTriangleIcon
              className={cn(
                "h-4 w-4",
                lowStockMeds.length > 0 ? "text-warning" : "text-muted-foreground"
              )}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{lowStockMeds.length}</div>
          </CardContent>
        </Card>
        <Card className={cn(criticalMeds.length > 0 && "border-destructive")}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Critical
            </CardTitle>
            <AlertTriangleIcon
              className={cn(
                "h-4 w-4",
                criticalMeds.length > 0
                  ? "text-destructive"
                  : "text-muted-foreground"
              )}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{criticalMeds.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {lowStockMeds.length > 0 && (
        <Card className="border-warning bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-warning">
              <AlertTriangleIcon className="h-5 w-5" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {lowStockMeds.map((med) => {
                const isCritical = med.currentQuantity <= med.lowStockThreshold / 2
                return (
                  <div
                    key={med.id}
                    className="flex items-center justify-between rounded-lg border bg-card p-3"
                  >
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
                        <p className="font-medium">{med.name}</p>
                        <p
                          className={cn(
                            "text-sm",
                            isCritical ? "text-destructive" : "text-warning"
                          )}
                        >
                          Only {med.currentQuantity} pills remaining
                          {isCritical && " - CRITICAL"}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={isCritical ? "destructive" : "default"}
                      onClick={() => openRefillDialog(med.id)}
                    >
                      <RefreshIcon className="mr-2 h-4 w-4" />
                      Refill
                    </Button>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Inventory Table */}
      {medications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <div className="rounded-full bg-muted p-4">
              <PackageIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No inventory yet</h3>
            <p className="mt-2 text-center text-muted-foreground">
              Add medications to start tracking inventory.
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
        <Card>
          <CardHeader>
            <CardTitle>All Medications</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Medication</TableHead>
                  <TableHead>Stock Level</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Low Stock Alert
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {medications.map((med) => {
                  const percent = Math.round(
                    (med.currentQuantity / med.totalQuantity) * 100
                  )
                  const status = getStockStatus(
                    med.currentQuantity,
                    med.lowStockThreshold,
                    med.totalQuantity
                  )

                  return (
                    <TableRow key={med.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{ backgroundColor: med.color }}
                          />
                          <div>
                            <p className="font-medium">{med.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {med.dosage} {med.unit}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span>
                              {med.currentQuantity} / {med.totalQuantity}
                            </span>
                            <span className="text-muted-foreground">
                              {percent}%
                            </span>
                          </div>
                          <Progress
                            value={percent}
                            className={cn(
                              "h-2",
                              status.label === "Critical"
                                ? "[&>div]:bg-destructive"
                                : status.label === "Low"
                                  ? "[&>div]:bg-warning"
                                  : "[&>div]:bg-success"
                            )}
                          />
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge
                          variant={
                            status.variant === "warning"
                              ? "secondary"
                              : status.variant
                          }
                          className={cn(
                            status.label === "Low" && "bg-warning text-warning-foreground",
                            status.label === "Good" && "bg-success text-success-foreground"
                          )}
                        >
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {"<"} {med.lowStockThreshold} pills
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openRefillDialog(med.id)}
                        >
                          <RefreshIcon className="mr-2 h-4 w-4" />
                          Refill
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Refill Dialog */}
      <Dialog open={refillDialogOpen} onOpenChange={setRefillDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Refill {selectedMed?.name}</DialogTitle>
            <DialogDescription>
              Current stock: {selectedMed?.currentQuantity} /{" "}
              {selectedMed?.totalQuantity} pills
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="refillAmount">Amount to Add</Label>
              <Input
                id="refillAmount"
                type="number"
                min="1"
                max={
                  selectedMed
                    ? selectedMed.totalQuantity - selectedMed.currentQuantity
                    : 100
                }
                value={refillAmount}
                onChange={(e) => setRefillAmount(parseInt(e.target.value) || 0)}
              />
              <p className="text-sm text-muted-foreground">
                Maximum:{" "}
                {selectedMed
                  ? selectedMed.totalQuantity - selectedMed.currentQuantity
                  : 0}{" "}
                pills
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  selectedMed &&
                  setRefillAmount(
                    Math.floor(
                      (selectedMed.totalQuantity - selectedMed.currentQuantity) / 2
                    )
                  )
                }
              >
                Half
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  selectedMed &&
                  setRefillAmount(
                    selectedMed.totalQuantity - selectedMed.currentQuantity
                  )
                }
              >
                Full
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefillDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleRefill} disabled={refillAmount <= 0}>
              <RefreshIcon className="mr-2 h-4 w-4" />
              Refill {refillAmount} pills
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
