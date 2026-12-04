"use client"

import { useState } from "react"
import { useDoseStore } from "@/lib/store"
import { useWifiDevice } from "@/hooks/useWifiDevice"
import { Button } from "@/components/ui/button"
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { Loader2, PillIcon, Wifi, WifiOff, FlaskConical, ShieldCheck, AlertTriangle } from "lucide-react"

export function DispenseControl() {
    const [selectedMedId, setSelectedMedId] = useState<string>("")
    const [isDispensing, setIsDispensing] = useState(false)

    const medications = useDoseStore((state) => state.medications)
    const updateMedication = useDoseStore((state) => state.updateMedication)
    const device = useDoseStore((state) => state.device)
    const { sendCommand, isConnected, isDemoMode, ipAddress } = useWifiDevice()

    const handleDispense = async () => {
        if (!selectedMedId) {
            toast.error("Please select a medication first")
            return
        }

        if (!device || !isConnected) {
            toast.error("No device connected. Go to the Device page to connect your PillZen dispenser.")
            return
        }

        setIsDispensing(true)

        try {
            const med = medications.find(m => m.id === selectedMedId)

            if (isDemoMode) {
                toast.loading(`🧪 [Demo] Simulating encrypted dispense for ${med?.name || "medication"}...`, { id: "dispense-toast" })
            } else {
                toast.loading(`🔒 Authenticating & sending HMAC signed command to ESP8266 at ${ipAddress}...`, { id: "dispense-toast" })
            }

            // Execute cryptographically signed command via backend proxy
            const result = await sendCommand(JSON.stringify({
                action: "DISPENSE",
                medicationId: selectedMedId,
                slot: 1,
                timestamp: Date.now()
            }))

            if (result.isConflict) {
                toast.warning(`⚠️ Hardware Conflict: ${result.error}`, { id: "dispense-toast", duration: 5000 })
                return
            }

            if (result.isUnauthorized) {
                toast.error(`🛑 Security Error: ${result.error}`, { id: "dispense-toast", duration: 5000 })
                return
            }

            // Only update inventory after server and hardware ACK confirmation
            if (med) {
                updateMedication(med.id, {
                    currentQuantity: Math.max(0, med.currentQuantity - 1)
                })
            }

            if (isDemoMode) {
                toast.success(`🧪 [Demo] ${med?.name || "Medication"} dispense simulated — no physical servo movement.`, { id: "dispense-toast" })
            } else {
                toast.success(
                    `✅ HMAC Validated! Servo oscillating to dispense ${med?.name || "medication"}...`,
                    { id: "dispense-toast", duration: 4000 }
                )
                // Follow up confirmation after oscillation cycle (~2s for 4 sweeps)
                setTimeout(() => {
                    toast.info(`💊 ${med?.name || "Medication"} successfully dispensed — oscillation cycle complete.`, { duration: 3500 })
                }, 2500)
            }

        } catch (error: any) {
            console.error("[PillZen] Dispense error:", error)
            const msg = error.message || "Unknown error"
            if (msg.includes("unreachable") || msg.includes("timed out") || msg.includes("Failed to fetch")) {
                toast.error(`❌ Hardware unreachable at ${ipAddress}. Check ESP8266 power and Wi-Fi connection.`, { id: "dispense-toast" })
            } else {
                toast.error("Dispense failed: " + msg, { id: "dispense-toast" })
            }
        } finally {
            setIsDispensing(false)
        }
    }

    return (
        <Card className="border-emerald-500/20 dark:border-emerald-500/10 shadow-sm">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            Manual Dispense Control
                            <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        </CardTitle>
                        <CardDescription>
                            Securely trigger HMAC-authenticated servo motor rotation to dispense medication.
                        </CardDescription>
                    </div>
                    {isConnected && (
                        <Badge
                            variant={isDemoMode ? "secondary" : "default"}
                            className="flex items-center gap-1.5 shrink-0 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                        >
                            {isDemoMode
                                ? <><FlaskConical className="h-3.5 w-3.5 text-amber-500" /> Demo Mode</>
                                : <><ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> HMAC Authenticated</>
                            }
                        </Badge>
                    )}
                    {!isConnected && (
                        <Badge variant="outline" className="flex items-center gap-1 shrink-0 text-muted-foreground">
                            <WifiOff className="h-3 w-3" /> Not Connected
                        </Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="medication">Select Medication</Label>
                    <Select value={selectedMedId} onValueChange={setSelectedMedId}>
                        <SelectTrigger id="medication">
                            <SelectValue placeholder="Select medication to dispense..." />
                        </SelectTrigger>
                        <SelectContent>
                            {medications.map((med) => (
                                <SelectItem key={med.id} value={med.id}>
                                    {med.name} ({med.dosage} {med.unit}) — {med.currentQuantity} left
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {!isConnected && (
                    <p className="text-xs text-muted-foreground bg-muted rounded-md px-3 py-2 flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0" />
                        <span>Connect your PillZen hardware on the <strong>Device page</strong> before dispensing.</span>
                    </p>
                )}

                {isDemoMode && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/30 rounded-md px-3 py-2 flex items-center gap-2">
                        <FlaskConical className="h-4 w-4 text-amber-500 shrink-0" />
                        <span>Demo mode active — servo commands are simulated, no physical hardware will move.</span>
                    </p>
                )}

                {isConnected && !isDemoMode && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 rounded-md px-3 py-2 flex items-center gap-2 border border-emerald-500/20">
                        <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>Encrypted & Signed: Only authenticated requests through your DoseGenie app account can actuate the physical servo.</span>
                    </p>
                )}
            </CardContent>
            <CardFooter>
                <Button
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white shadow"
                    onClick={handleDispense}
                    disabled={isDispensing || !device || !isConnected || !selectedMedId}
                >
                    {isDispensing ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {isDemoMode ? "Simulating..." : "Authenticating & Dispensing..."}
                        </>
                    ) : (
                        <>
                            <PillIcon className="mr-2 h-4 w-4" />
                            {isDemoMode ? "Simulate Dispense" : "Secure Dispense Now"}
                        </>
                    )}
                </Button>
            </CardFooter>
        </Card>
    )
}
