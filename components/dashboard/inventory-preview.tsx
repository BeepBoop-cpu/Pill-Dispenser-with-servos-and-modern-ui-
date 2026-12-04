"use client"

import { useDoseStore } from "@/lib/store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { AlertTriangleIcon, PillIcon } from "@/components/icons"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function InventoryPreview() {
  const medications = useDoseStore((state) => state.medications)

  // Sort by stock level (lowest first)
  const sortedMeds = [...medications].sort((a, b) => {
    const aPercent = (a.currentQuantity / a.totalQuantity) * 100
    const bPercent = (b.currentQuantity / b.totalQuantity) * 100
    return aPercent - bPercent
  })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Inventory Status</CardTitle>
        <Link href="/dashboard/inventory">
          <Button variant="ghost" size="sm">
            Manage
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {medications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="rounded-full bg-muted p-3">
              <PillIcon className="h-6 w-6 text-muted-foreground" />
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              No medications added yet
            </p>
            <Link href="/dashboard/medications">
              <Button variant="link" className="mt-2">
                Add medication
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedMeds.slice(0, 4).map((med) => {
              const percent = Math.round(
                (med.currentQuantity / med.totalQuantity) * 100
              )
              const isLow = med.currentQuantity <= med.lowStockThreshold
              const isCritical = med.currentQuantity <= med.lowStockThreshold / 2

              return (
                <div key={med.id} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: med.color }}
                      />
                      <span className="font-medium">{med.name}</span>
                      {isLow && (
                        <AlertTriangleIcon
                          className={cn(
                            "h-4 w-4",
                            isCritical ? "text-destructive" : "text-warning"
                          )}
                        />
                      )}
                    </div>
                    <span
                      className={cn(
                        "text-sm",
                        isLow ? "font-medium text-destructive" : "text-muted-foreground"
                      )}
                    >
                      {med.currentQuantity} / {med.totalQuantity}
                    </span>
                  </div>
                  <Progress
                    value={percent}
                    className={cn(
                      "h-2",
                      isCritical
                        ? "[&>div]:bg-destructive"
                        : isLow
                        ? "[&>div]:bg-warning"
                        : "[&>div]:bg-success"
                    )}
                  />
                </div>
              )
            })}
            {medications.length > 4 && (
              <p className="text-center text-sm text-muted-foreground">
                +{medications.length - 4} more medications
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
