"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button" // Added Button import
import { FaSearch, FaHistory, FaCheckCircle, FaTimesCircle, FaFilter, FaTrash, FaSpinner } from "react-icons/fa"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { notify } from "@/lib/notifications"
import { useConfirm } from "@/components/providers/dialog-provider"
import { useDebounce } from "@/hooks/use-debounce"
import { clearAuditLogs } from "@/app/actions/clearLogs"
import Swal from 'sweetalert2'

interface AuditLog {
    id: string
    timestamp: string // DB timestamp
    admin_id: string
    visitor_entry_id?: string
    action_type: string
    details: any
    college_name?: string
    department_name?: string
    recipient?: string      // Fixed: matches DB
    status?: string         // Fixed: matches DB
    context?: string        // Fixed: matches DB
    action?: string         // Compatibility
}

export default function AuditLogsPage() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const debouncedSearchTerm = useDebounce(searchTerm, 300)
    const [isClearing, setIsClearing] = useState(false)
    const supabase = createClient()
    const router = useRouter()

    useEffect(() => {
        fetchLogs()

        // Realtime Subscription
        const channel = supabase
            .channel('audit_logs_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'audit_logs'
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setLogs((prev) => [payload.new as AuditLog, ...prev])
                    } else if (payload.eventType === 'DELETE') {
                        if (payload.old.id) {
                            setLogs((prev) => prev.filter(log => log.id !== payload.old.id))
                        }
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const [error, setError] = useState<string | null>(null)
    const { confirm } = useConfirm()

    const fetchLogs = async () => {
        setIsLoading(true)
        setError(null)
        const { data, error } = await supabase
            .from('audit_logs')
            .select('*')
            .order('timestamp', { ascending: false })

        if (error) {
            console.error("Error fetching logs:", error)
            setError(error.message)
            notify.error("Failed to fetch logs")
        } else {
            console.log("Fetched Logs:", data) // Debug log
            setLogs(data || [])
        }
        setIsLoading(false)
    }

    const handleClearLogs = async () => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this! All audit logs will be permanently deleted.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete logs!'
        })

        if (result.isConfirmed) {
            setIsClearing(true)
            try {
                const { success, error } = await clearAuditLogs()

                if (!success) throw new Error(error)

                setLogs([]) // Optimistic update
                // notify.success("Audit logs cleared successfully") // Optional if Swal handles success
                Swal.fire(
                    'Deleted!',
                    'Your audit logs have been deleted.',
                    'success'
                )
            } catch (error: any) {
                console.error("Error clearing logs:", error)
                notify.error(error.message || "Failed to clear logs")
                Swal.fire(
                    'Error!',
                    'Failed to clear logs: ' + (error.message || 'Unknown error'),
                    'error'
                )
            } finally {
                setIsClearing(false)
            }
        }
    }

    const filteredLogs = logs.filter(log =>
        (log.action_type || "").toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        (log.recipient || "").toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        (log.context || "").toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        (log.college_name || "").toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">System Audit Logs</h1>
                    <p className="text-neutral-500">Real-time record of all system actions.</p>
                </div>
                <div>
                    <Button
                        variant="destructive"
                        onClick={handleClearLogs}
                        disabled={isClearing || logs.length === 0}
                        className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200"
                    >
                        {isClearing ? <FaSpinner className="animate-spin mr-2" /> : <FaTrash className="mr-2" />}
                        Clear History
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader className="pb-3 border-b border-neutral-100">
                    <div className="flex flex-col md:flex-row gap-4 justify-between">
                        <div className="relative w-full md:w-96">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <Input
                                placeholder="Search logs (action, recipient, context)..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 text-sm text-neutral-500">
                            <FaFilter />
                            <span>Showing {filteredLogs.length} events</span>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 text-sm border-b border-red-100 flex items-center gap-2">
                            <FaTimesCircle /> Failed to load logs: {error}
                        </div>
                    )}
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-neutral-50 text-neutral-600 font-medium border-b border-neutral-200">
                                <tr>
                                    <th className="px-6 py-4 text-left font-serif whitespace-nowrap">Timestamp</th>
                                    <th className="px-6 py-4 text-left font-serif">Action</th>
                                    <th className="px-6 py-4 text-left font-serif hidden md:table-cell">Details</th>
                                    <th className="px-6 py-4 text-left font-serif hidden lg:table-cell">Visitor Name</th>
                                    <th className="px-6 py-4 text-left font-serif">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-8 text-neutral-500">
                                            <FaSpinner className="animate-spin inline mr-2" /> Loading logs...
                                        </td>
                                    </tr>
                                ) : filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-12 text-neutral-500">
                                            No logs found.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-neutral-50/50 transition-colors">
                                            <td className="px-6 py-4 text-neutral-500 whitespace-nowrap">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
                                                    {log.action_type || log.action || 'Unknown'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-neutral-600 text-xs hidden md:table-cell">
                                                {/* Logic to show Note/Recipients nicely from details */}
                                                {log.action_type === 'FORWARD' && log.details ? (
                                                    <div className="flex flex-col gap-1">
                                                        {log.details.recipients && Array.isArray(log.details.recipients) && (
                                                            <div className="flex flex-wrap gap-1">
                                                                <span className="font-semibold text-neutral-500">To:</span>
                                                                {log.details.recipients.map((r: any, idx: number) => (
                                                                    <span key={idx} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded border border-primary/20">
                                                                        {r.name || r.email}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {log.details.note && (
                                                            <div className="bg-yellow-50 text-yellow-800 px-2 py-1 rounded border border-yellow-100 italic">
                                                                "{log.details.note}"
                                                            </div>
                                                        )}
                                                        {!log.details.recipients && !log.details.note && (
                                                            <span>{JSON.stringify(log.details).slice(0, 50)}</span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="font-medium text-neutral-800">
                                                        {log.college_name || JSON.stringify(log.details || '').slice(0, 50)}
                                                    </div>
                                                )}
                                                {log.department_name && <div>{log.department_name}</div>}
                                            </td>
                                            <td className="px-6 py-4 hidden lg:table-cell text-neutral-700 font-medium">
                                                {/* Extract visitor name from context 'Visitor: Name' */}
                                                {(log.context || '').replace('Visitor: ', '') || '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                {(log.status || '').toLowerCase() === 'sent' ? (
                                                    <span className="text-green-600 flex items-center gap-1 text-xs font-bold"><FaCheckCircle /> SENT</span>
                                                ) : (log.status || '').toLowerCase() === 'failed' ? (
                                                    <span className="text-red-500 flex items-center gap-1 text-xs font-bold"><FaTimesCircle /> FAIL</span>
                                                ) : (
                                                    <span className="text-neutral-400 text-xs">{log.status || '-'}</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>

            <div className="text-center text-xs text-neutral-400 bg-neutral-50 p-4 rounded border border-neutral-100 flex items-center justify-center gap-2">
                <FaHistory /> Real-time log monitoring enabled.
            </div>
        </div>
    )
}
