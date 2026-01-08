import { toast } from "sonner"

type NotificationType = 'success' | 'error' | 'info' | 'warning'

interface NotificationOptions {
    id?: string
    duration?: number
    action?: {
        label: string
        onClick: () => void
    }
}

// Rate Limiting Configuration
const RATE_LIMIT_WINDOW = 3000 // 3 seconds
const MAX_NOTIFICATIONS_PER_WINDOW = 3
let notificationCount = 0
let resetTimer: NodeJS.Timeout | null = null

// Deduplication Cache
const recentMessages = new Set<string>()
const DEDUPE_TIME = 2000 // 2 seconds

function checkRateLimit(): boolean {
    if (notificationCount >= MAX_NOTIFICATIONS_PER_WINDOW) {
        return false
    }
    notificationCount++

    if (!resetTimer) {
        resetTimer = setTimeout(() => {
            notificationCount = 0
            resetTimer = null
        }, RATE_LIMIT_WINDOW)
    }
    return true
}

function isDuplicate(message: string): boolean {
    if (recentMessages.has(message)) return true
    recentMessages.add(message)
    setTimeout(() => {
        recentMessages.delete(message)
    }, DEDUPE_TIME)
    return false
}

export const notify = {
    success: (message: string, options?: NotificationOptions) => {
        if (!checkRateLimit() || isDuplicate(message)) return
        toast.success(message, {
            duration: options?.duration || 4000,
            id: options?.id,
            action: options?.action,
            style: { border: '1px solid #10b981', color: '#065f46', background: '#ecfdf5' } // Custom enterprise style
        })
    },

    error: (message: string, options?: NotificationOptions) => {
        // Critical errors can bypass rate limit usually, but for spam prevention we keep check
        // However, we allow "different" errors to pass through
        if (!checkRateLimit() || isDuplicate(message)) return
        toast.error(message, {
            duration: options?.duration || 5000,
            id: options?.id,
            action: options?.action,
            style: { border: '1px solid #ef4444', color: '#7f1d1d', background: '#fef2f2' }
        })
    },

    info: (message: string, options?: NotificationOptions) => {
        if (!checkRateLimit() || isDuplicate(message)) return
        toast.info(message, {
            duration: options?.duration || 3000,
            id: options?.id,
            style: { border: '1px solid #3b82f6', color: '#1e40af', background: '#eff6ff' }
        })
    },

    warning: (message: string, options?: NotificationOptions) => {
        if (!checkRateLimit() || isDuplicate(message)) return
        toast.warning(message, {
            duration: options?.duration || 4000,
            id: options?.id,
            style: { border: '1px solid #f59e0b', color: '#92400e', background: '#fffbeb' }
        })
    }
}
