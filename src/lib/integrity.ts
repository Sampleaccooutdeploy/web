import { APP_IDENTITY } from "@/lib/constants/identity"
import { notify } from "@/lib/notifications"

// Internal state to track tampering
let isTampered = false

export function checkIntegrity() {
    if (!APP_IDENTITY.VERIFICATION_ENABLED) return true

    // Check 1: Verify Watermark DOM Existence
    const watermarkElement = document.getElementById("sys-identity-watermark")

    // Check 2: Verify Branding Class
    const brandingGuard = document.querySelector("._sys_id_verification")

    if (!watermarkElement || !brandingGuard) {
        handleTamper("Identity elements missing")
        return false
    }

    // Check 3: Verify Visibility (Computed Style)
    // We wrapped these in a try/catch to avoid strict mode issues in some environments
    try {
        const style = window.getComputedStyle(watermarkElement)
        if (style.display === "none" || style.visibility === "hidden" || style.opacity === "0") {
            handleTamper("Identity elements hidden")
            return false
        }
    } catch (e) {
        console.warn("Integrity check skipped due to environment", e)
    }

    return true
}

function handleTamper(reason: string) {
    if (isTampered) return // Avoid spamming

    console.warn(`System Integrity Violation: ${reason}`)
    isTampered = true

    // 1. Notify User
    notify.error("Security Warning: System Identity Tampered", {
        duration: 8000
    })

    // 2. Log to console for authorized developers
    console.error(`
        CRITICAL: The system branding has been tampered with.
        Code: ${APP_IDENTITY._INTERNAL_HASH}
        Reason: ${reason}
        
        To remove branding legitimately, please follow the instructions in BRANDING_REMOVAL.md
    `)
}

export function resetIntegrityState() {
    isTampered = false
}
