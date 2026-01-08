"use client"

import React from 'react'
import { PhoneInput as ReactInternationalPhone, type PhoneInputProps as BaseProps } from 'react-international-phone'
import 'react-international-phone/style.css'
import { cn } from "@/lib/utils"
import { Label } from "@/components/ui/label"
import { FaPhoneAlt } from "react-icons/fa"

interface PhoneInputProps extends BaseProps {
    label?: string
    error?: string
    id?: string
    required?: boolean
    className?: string
}

export function PhoneInput({ label, error, required, className, id, ...props }: PhoneInputProps) {
    return (
        <div className={cn("space-y-2", className)}>
            {label && (
                <Label htmlFor={id} className="flex items-center gap-2 text-neutral-600">
                    <FaPhoneAlt className="w-3.5 h-3.5" />
                    {label}
                    {required && <span className="text-red-500">*</span>}
                </Label>
            )}

            <div className={cn(
                "relative flex w-full rounded-md border border-neutral-200 bg-neutral-50 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/20",
                error ? "border-red-500 focus-within:ring-red-500" : ""
            )}>
                <ReactInternationalPhone
                    defaultCountry="in"
                    className="flex w-full"
                    inputClassName="flex-1 !w-full !h-10 border-none bg-transparent px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus:ring-0"
                    countrySelectorStyleProps={{
                        buttonClassName: "!h-10 !border-0 !border-r !border-neutral-200 !bg-transparent rounded-l-md hover:!bg-neutral-100 transition-colors px-3",
                        dropdownStyleProps: {
                            className: "rounded-md border border-neutral-200 shadow-lg bg-white z-50",
                            listItemClassName: "hover:bg-neutral-50 cursor-pointer px-4 py-2 text-sm"
                        }
                    }}
                    {...props}
                />
            </div>

            {error && <p className="text-xs text-red-500 font-medium animate-in slide-in-from-top-1">{error}</p>}
        </div>
    )
}
