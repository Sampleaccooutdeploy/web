"use client"

import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { FaSignOutAlt } from "react-icons/fa"
import { notify } from "@/lib/notifications"

export function SignOutButton() {
    const router = useRouter()
    const supabase = createClient()

    const handleSignOut = async () => {
        try {
            const { error } = await supabase.auth.signOut()
            if (error) {
                notify.error("Error signing out: " + error.message)
            } else {
                notify.success("Signed out successfully")
                router.push("/auth/login")
                router.refresh()
            }
        } catch (error: any) {
            console.error("Sign out error:", error)
        }
    }

    return (
        <button
            onClick={handleSignOut}
            className="flex w-full items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors text-left"
        >
            <FaSignOutAlt /> Sign Out
        </button>
    )
}
