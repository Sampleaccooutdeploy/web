"use client"

import * as React from "react"
import { Modal } from "@/components/ui/modal"
import { Button } from "@/components/ui/button"

interface ConfirmOptions {
    title?: string
    description?: string
    confirmText?: string
    cancelText?: string
    variant?: "default" | "destructive"
}

interface DialogContextType {
    confirm: (options: ConfirmOptions) => Promise<boolean>
}

const DialogContext = React.createContext<DialogContextType | undefined>(undefined)

export function useConfirm() {
    const context = React.useContext(DialogContext)
    if (!context) {
        throw new Error("useConfirm must be used within a ConfirmDialogProvider")
    }
    return context
}

export function ConfirmDialogProvider({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = React.useState(false)
    const [options, setOptions] = React.useState<ConfirmOptions>({})
    const [resolver, setResolver] = React.useState<((value: boolean) => void) | null>(null)

    const confirm = React.useCallback((options: ConfirmOptions) => {
        setOptions(options)
        setOpen(true)
        return new Promise<boolean>((resolve) => {
            setResolver(() => resolve)
        })
    }, [])

    const handleConfirm = () => {
        if (resolver) resolver(true)
        setOpen(false)
    }

    const handleCancel = () => {
        if (resolver) resolver(false)
        setOpen(false)
    }

    return (
        <DialogContext.Provider value={{ confirm }}>
            {children}
            <Modal
                isOpen={open}
                onClose={handleCancel}
                title={options.title || "Are you sure?"}
                className="max-w-md"
            >
                <div className="space-y-4">
                    <p className="text-neutral-600">
                        {options.description || "This action cannot be undone."}
                    </p>
                    <div className="flex justify-end space-x-2 pt-2">
                        <Button variant="outline" onClick={handleCancel}>
                            {options.cancelText || "Cancel"}
                        </Button>
                        <Button
                            variant={options.variant === "destructive" ? "destructive" : "default"}
                            onClick={handleConfirm}
                        >
                            {options.confirmText || "Confirm"}
                        </Button>
                    </div>
                </div>
            </Modal>
        </DialogContext.Provider>
    )
}
