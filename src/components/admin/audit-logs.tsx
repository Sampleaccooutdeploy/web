"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { FaHistory } from "react-icons/fa"

interface AuditLog {
    id: string
    timestamp: string
    action_type: string
    details: any
    recipient_email: string
    email_status: string
    context?: string
}

export function AuditLogs() {
    const [logs, setLogs] = useState<AuditLog[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const supabase = createClient()

    const fetchLogs = async () => {
        try {
            const { data, error } = await supabase
                .from('audit_logs')
                .select('*')
                .order('timestamp', { ascending: false })
                .limit(50)

            if (data) {
                // Map existing columns to new interface if needed, or rely on schema update
                // Schema update added action, context, recipient, status
                setLogs(data as any[])
            }
        } catch (error) {
            console.error("Error fetching audit logs", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchLogs()

        const channel = supabase
            .channel('audit_logs_realtime')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'audit_logs'
                },
                (payload) => {
                    const newLog = payload.new as any
                    setLogs(prev => [newLog, ...prev])
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    return (
        <Card className="shadow-sm border-neutral-200">
            <CardHeader className="pb-3 border-b border-neutral-100 flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-semibold text-neutral-800 flex items-center">
                    <FaHistory className="mr-2 text-neutral-500" /> Audit Logs (Real-Time)
                </CardTitle>
                <div className="text-xs text-neutral-400 font-normal">
                    Live updates enabled
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="max-h-[400px] overflow-y-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-neutral-50 text-neutral-500 font-medium sticky top-0">
                            <tr>
                                <th className="px-4 py-3">Timestamp</th>
                                <th className="px-4 py-3">Action</th>
                                <th className="px-4 py-3">Context</th>
                                <th className="px-4 py-3">Visitor Name</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-neutral-400">Loading history...</td>
                                </tr>
                            ) : logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-neutral-400">No activity recorded yet.</td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-neutral-50/50 transition-colors">
                                        <td className="px-4 py-3 text-neutral-500 whitespace-nowrap">
                                            {new Date(log.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-neutral-700">
                                            {log.action_type}
                                        </td>
                                        <td className="px-4 py-3 text-neutral-600">
                                            {log.action_type === 'FORWARD' && log.details ? (
                                                <div className="flex flex-col gap-1 text-xs">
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
                                                        <span className="text-neutral-400 font-mono text-[10px]">{JSON.stringify(log.details).slice(0, 50)}...</span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-neutral-500 text-xs truncate max-w-[200px] block" title={JSON.stringify(log.details)}>
                                                    {JSON.stringify(log.details).slice(0, 50)}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-neutral-700 font-medium">
                                            {(log.context || '').replace('Visitor: ', '')}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${log.email_status === 'sent' ? 'bg-green-100 text-green-700' :
                                                log.email_status === 'failed' ? 'bg-red-100 text-red-700' :
                                                    'bg-neutral-100 text-neutral-600'
                                                }`}>
                                                {log.email_status}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    )
}
