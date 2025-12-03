'use client'

import { Button } from "@/components/ui/button"

export default function GlobalError({
    error, reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    return (
        <html>
            <body className="h-screen w-screen flex items-center justify-center text-center">
                <div>
                    <h1>An error occurred</h1>
                    <Button onClick={() => reset()}>Try Again</Button>
                </div>
            </body>
        </html>
    )
}