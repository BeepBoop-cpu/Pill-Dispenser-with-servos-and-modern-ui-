/*
 * Copyright (c) 2026 DoseGenie. All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietary and confidential.
 */

import type { Metadata } from "next"

export const metadata: Metadata = {
    title: "Authentication - DoseGenie",
    description: "Login or Sign Up to DoseGenie",
}

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-900 p-4">
            <div className="w-full max-w-md space-y-8">
                {children}
            </div>
        </div>
    )
}
