/*
 * Copyright (c) 2026 DoseGenie. All rights reserved.
 * Unauthorized copying of this file, via any medium is strictly prohibited.
 * Proprietary and confidential.
 */

import Link from "next/link"
import { LoginForm } from "@/components/auth/login-form"
import { PillIcon } from "@/components/icons"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function LoginPage() {
    return (
        <>
            <div className="flex flex-col space-y-2 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
                    <PillIcon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
                <p className="text-sm text-muted-foreground">
                    Enter your email to sign in to your account
                </p>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Sign In</CardTitle>
                    <CardDescription>
                        Enter your email below to login to your account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <LoginForm />
                </CardContent>
                <CardFooter className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm text-muted-foreground">
                        <span className="mr-1">Don&apos;t have an account?</span>
                        <Link href="/signup" className="text-primary hover:underline">
                            Sign up
                        </Link>
                    </div>
                    <Link href="#" className="text-sm text-muted-foreground hover:underline">
                        Forgot password?
                    </Link>
                </CardFooter>
            </Card>
        </>
    )
}
