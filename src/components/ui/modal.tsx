"use client"

import * as React from "react"
import { FaTimes } from "react-icons/fa"
import { cn } from "@/lib/utils"

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    children: React.ReactNode
    className?: string
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div
                className={cn(
                    "relative w-full max-w-lg rounded-xl bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200",
                    className
                )}
            >
                <div className="flex items-center justify-between border-b border-neutral-100 p-4 md:p-6">
                    <h3 className="text-xl font-serif font-bold text-primary">{title}</h3>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 transition-colors"
                    >
                        <FaTimes />
                    </button>
                </div>
                <div className="p-4 md:p-6">
                    {children}
                </div>
            </div>
        </div>
    )
}
