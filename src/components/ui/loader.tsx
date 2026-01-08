"use client"

import { cn } from "@/lib/utils"
import { FaSpinner } from "react-icons/fa"

export function LoadingSpinner({ className }: { className?: string }) {
    return (
        <FaSpinner className={cn("animate-spin text-primary", className)} />
    )
}

export function PageLoader() {
    return (
        <div className="flex h-full w-full items-center justify-center min-h-[50vh]">
            <div className="flex flex-col items-center gap-2">
                <LoadingSpinner className="w-8 h-8" />
                <span className="text-sm text-neutral-500 font-medium animate-pulse">Loading data...</span>
            </div>
        </div>
    )
}
