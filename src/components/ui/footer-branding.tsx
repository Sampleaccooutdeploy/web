"use client"

import { useEffect, useRef } from "react"
import { APP_IDENTITY } from "@/lib/constants/identity"
import { checkIntegrity } from "@/lib/integrity"

export function FooterBranding() {
    const footerRef = useRef<HTMLElement>(null)

    useEffect(() => {
        // Initial integrity check
        checkIntegrity()

        // Persistent check via MutationObserver
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.type === "attributes" || mutation.type === "childList") {
                    // If footer is modified, re-check integrity immediately
                    checkIntegrity()

                    // Force re-render if text content tampered
                    if (footerRef.current && !footerRef.current.textContent?.includes(APP_IDENTITY.DEVELOPER)) {
                        footerRef.current.innerHTML = `&copy; ${new Date().getFullYear()} ${APP_IDENTITY.NAME} | Developed by <span class="text-saffron font-bold">${APP_IDENTITY.DEVELOPER}</span>`
                    }
                }
            })
        })

        if (footerRef.current) {
            observer.observe(footerRef.current, {
                attributes: true,
                childList: true,
                subtree: true,
                characterData: true
            })
        }

        return () => observer.disconnect()
    }, [])

    return (
        <footer
            ref={footerRef}
            id="sys-identity-watermark"
            className="_sys_id_verification w-full py-4 text-center text-xs text-neutral-400 border-t border-neutral-100 bg-white mt-auto select-none"
        >
            &copy; {new Date().getFullYear()} {APP_IDENTITY.NAME} | Developed by <span className="text-saffron font-bold">{APP_IDENTITY.DEVELOPER}</span>
        </footer>
    )
}
