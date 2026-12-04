/*
 * Copyright (c) 2026 DoseGenie. All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietary and confidential.
 */

import Link from "next/link"
import { SignupForm } from "@/components/auth/signup-form"
import { PillIcon } from "@/components/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function SignupPage() {
    return (
        <>
            <div className="flex flex-col space-y-2 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                    <PillIcon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your details below to create your account
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Sign Up</CardTitle>
                    <CardDescription>
                        Get started with DoseGenie today
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <SignupForm />
                </CardContent>
                <CardFooter className="flex justify-center">
                    <div className="text-sm text-muted-foreground">
                        <span className="mr-1">Already have an account?</span>
                        <Link href="/login" className="text-primary hover:underline">
                            Sign in
                        </Link>
                    </div>
                </CardFooter>
            </Card>
        </>
    )
}
