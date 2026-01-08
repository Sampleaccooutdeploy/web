import Link from "next/link";
import { FaBuilding, FaUserFriends, FaHistory, FaUniversity, FaLayerGroup } from "react-icons/fa";
import { SignOutButton } from "@/components/admin/sign-out-button";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen bg-neutral-50">
            {/* Sidebar - Admin Only */}
            <aside className="w-64 bg-white border-r border-neutral-200 hidden md:block shrink-0 sticky top-0 h-screen">
                <div className="p-6 border-b border-neutral-100 flex flex-col gap-1">
                    <h2 className="font-serif font-bold text-lg text-primary tracking-wide">Lead Management System</h2>
                    <p className="text-xs text-neutral-500">Central Control System</p>
                </div>

                <nav className="p-4 space-y-1">
                    <div className="px-3 py-2 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 mt-2">
                        Lead Management
                    </div>
                    <Link href="/dashboard/admin" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-neutral-700 hover:text-primary hover:bg-primary/5 rounded-md transition-colors">
                        <FaUserFriends className="text-neutral-500" /> Visitor Entries
                    </Link>
                    <Link href="/dashboard/admin/preferred-persons" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-neutral-700 hover:text-primary hover:bg-primary/5 rounded-md transition-colors">
                        <FaUserFriends className="text-neutral-500" /> Preferred Persons
                    </Link>



                    <div className="px-3 py-2 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2 mt-6">
                        Compliance
                    </div>
                    <Link href="/dashboard/admin/audit" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-neutral-700 hover:text-primary hover:bg-primary/5 rounded-md transition-colors">
                        <FaHistory className="text-neutral-500" /> Audit Logs
                    </Link>
                </nav>

                <div className="absolute bottom-0 w-64 p-4 border-t border-neutral-100 bg-neutral-50/50">
                    <SignOutButton />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-6 md:p-8 overflow-y-auto w-full">
                {children}
            </main>
        </div>
    );
}
