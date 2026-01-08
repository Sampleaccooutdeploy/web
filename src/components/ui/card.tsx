import * as React from "react"
import { cn } from "@/lib/utils"

export function Card({ className, children }: { className?: string, children: React.ReactNode }) {
    return (
        <div className={cn("rounded-xl border border-neutral-200 bg-white text-neutral-950 shadow-sm", className)}>
            {children}
        </div>
    )
}

export function CardHeader({ className, children }: { className?: string, children: React.ReactNode }) {
    return <div className={cn("flex flex-col space-y-1.5 p-6", className)}>{children}</div>
}

export function CardTitle({ className, children }: { className?: string, children: React.ReactNode }) {
    return <h3 className={cn("text-2xl font-serif font-semibold leading-none tracking-tight text-primary", className)}>{children}</h3>
}

export function CardContent({ className, children }: { className?: string, children: React.ReactNode }) {
    return <div className={cn("p-6 pt-0", className)}>{children}</div>
}

export function Label({ className, children, htmlFor }: { className?: string, children: React.ReactNode, htmlFor?: string }) {
    return <label htmlFor={htmlFor} className={cn("text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-neutral-700", className)}>{children}</label>
}
