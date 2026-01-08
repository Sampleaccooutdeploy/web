"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function clearAuditLogs() {
    const supabase = await createClient();

    try {
        const {
            data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
            return { success: false, error: "Unauthorized" };
        }

        // Verify Admin Status
        const { data: adminData, error: adminError } = await supabase
            .from("admins")
            .select("id")
            .eq("id", user.id)
            .single();

        if (adminError || !adminData) {
            return { success: false, error: "Unauthorized: Admin access required" };
        }

        // Perform Deletion
        const { error } = await supabase
            .from("audit_logs")
            .delete()
            .neq("id", "00000000-0000-0000-0000-000000000000"); // Deletes all rows (safer to use a condition that is always true but not empty)

        if (error) {
            console.error("Error clearing logs:", error);
            return { success: false, error: error.message };
        }

        // Revalidate the audit page to reflect changes immediately
        revalidatePath("/dashboard/admin/audit");

        return { success: true };
    } catch (error: any) {
        console.error("Unexpected error clearing logs:", error);
        return { success: false, error: error.message || "An unexpected error occurred" };
    }
}
