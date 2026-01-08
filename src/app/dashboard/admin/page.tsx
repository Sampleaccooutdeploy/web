"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { TagInput } from "@/components/ui/tag-input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Modal } from "@/components/ui/modal"
import { FaSearch, FaFilter, FaShareSquare, FaCheck, FaTimes, FaHistory, FaPaperPlane, FaSpinner, FaInfoCircle, FaUserTie } from "react-icons/fa"
import { createClient } from "@/lib/supabase/client"
import { notify } from "@/lib/notifications"
import { ForwardModal } from "@/components/modals/forward-modal"
import { useConfirm } from "@/components/providers/dialog-provider"
import { useDebounce } from "@/hooks/use-debounce"
import { PageLoader } from "@/components/ui/loader"

interface VisitorEntry {
    id: string
    visitor_name: string
    visitor_email: string
    visitor_phone: string
    secondary_phone?: string
    organization: string
    purpose: string
    status: 'pending' | 'forwarded' | 'rejected' | 'completed'
    created_at: string
    details?: {
        person_to_visit?: string
        previous_visit?: boolean
    }
    detailed_motivation?: string
    preferred_person_id?: string
    preferred_persons?: {
        name: string
    } | null
}

export default function AdminDashboard() {
    const supabase = createClient()
    const [entries, setEntries] = useState<VisitorEntry[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")
    const debouncedSearchQuery = useDebounce(searchQuery, 300)
    const { confirm } = useConfirm()

    // Forward Modal State
    const [isForwardModalOpen, setIsForwardModalOpen] = useState(false)
    const [selectedEntry, setSelectedEntry] = useState<VisitorEntry | null>(null)

    // Detail Modal State
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
    const [detailEntry, setDetailEntry] = useState<VisitorEntry | null>(null)

    useEffect(() => {
        fetchEntries()

        // Realtime subscription
        const channel = supabase
            .channel('visitor_entries_changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'visitor_entries'
                },
                (payload) => {
                    console.log('Realtime update:', payload)
                    fetchEntries()
                    if (payload.eventType === 'INSERT') {
                        notify.info("New visitor entry received!")
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [])

    const fetchEntries = async () => {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('visitor_entries')
                .select('*, preferred_persons(name)')
                .order('created_at', { ascending: false })

            if (error) throw error
            setEntries(data || [])
        } catch (error) {
            console.error("Error fetching entries:", error)
            notify.error("Failed to fetch entries")
        } finally {
            setIsLoading(false)
        }
    }

    const openForwardModal = (entry: VisitorEntry) => {
        setSelectedEntry(entry)
        setIsForwardModalOpen(true)
    }

    const openDetailModal = (entry: VisitorEntry) => {
        setDetailEntry(entry)
        setIsDetailModalOpen(true)
    }

    const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: "", end: "" })
    const [statusFilter, setStatusFilter] = useState("all")

    const filteredEntries = useMemo(() => {
        return entries.filter(e => {
            const matchesSearch = (
                e.visitor_name.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
                e.organization.toLowerCase().includes(debouncedSearchQuery.toLowerCase()) ||
                (e.preferred_persons?.name || "").toLowerCase().includes(debouncedSearchQuery.toLowerCase())
            )

            const matchesStatus = statusFilter === "all" || e.status === statusFilter

            const entryDate = new Date(e.created_at)
            const matchesDate = (
                (!dateRange.start || new Date(dateRange.start) <= entryDate) &&
                (!dateRange.end || new Date(dateRange.end + "T23:59:59") >= entryDate)
            )

            return matchesSearch && matchesStatus && matchesDate
        })
    }, [entries, debouncedSearchQuery, statusFilter, dateRange])

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Visitor Leads</h1>
                    <p className="text-neutral-500 mt-1">Manage and track visitor entries.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={fetchEntries} disabled={isLoading}>
                        <FaHistory className={isLoading ? "animate-spin" : ""} /> Refresh
                    </Button>
                </div>
            </div>

            <CardContent>
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex items-center gap-2 flex-1">
                        <div className="relative flex-1">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <Input
                                placeholder="Search visitors..."
                                className="pl-9 bg-white"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 bg-neutral-50 p-1 rounded-md border border-neutral-200">
                            <span className="text-xs font-semibold text-neutral-500 pl-2 uppercase tracking-wide">Date:</span>
                            <Input
                                type="date"
                                className="w-auto h-8 text-xs border-0 bg-transparent focus-visible:ring-0 px-2"
                                value={dateRange.start}
                                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                            />
                            <span className="text-neutral-400 text-xs">-</span>
                            <Input
                                type="date"
                                className="w-auto h-8 text-xs border-0 bg-transparent focus-visible:ring-0 px-2"
                                value={dateRange.end}
                                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                            />
                            {(dateRange.start || dateRange.end) && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-6 w-6 p-0 text-neutral-400 hover:text-red-500"
                                    onClick={() => setDateRange({ start: "", end: "" })}
                                >
                                    <FaTimes size={10} />
                                </Button>
                            )}
                        </div>

                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-[140px] h-10 bg-white">
                                <div className="flex items-center gap-2">
                                    <FaFilter className="text-neutral-400 w-3 h-3" />
                                    <SelectValue placeholder="Status" />
                                </div>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="forwarded">Forwarded</SelectItem>
                                <SelectItem value="completed">Completed</SelectItem>
                                <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                        </Select>

                        {(statusFilter !== "all" || dateRange.start || dateRange.end || searchQuery) && (
                            <Button
                                variant="outline"
                                className="h-10 text-neutral-500 hover:text-neutral-900 border-dashed"
                                onClick={() => {
                                    setSearchQuery("")
                                    setStatusFilter("all")
                                    setDateRange({ start: "", end: "" })
                                }}
                            >
                                Reset
                            </Button>
                        )}
                    </div>
                </div>

                {isLoading ? (
                    <PageLoader />
                ) : filteredEntries.length === 0 ? (
                    <div className="text-center py-16 text-neutral-500 bg-neutral-50/50 rounded-lg border border-dashed border-neutral-200">
                        <div className="mx-auto w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mb-3">
                            <FaSearch className="text-neutral-400" />
                        </div>
                        <h3 className="text-sm font-medium text-neutral-900">No visitors found</h3>
                        <p className="text-xs text-neutral-500 mt-1">Try adjusting your filters or search query.</p>
                        <Button
                            variant="link"
                            className="mt-2 text-primary"
                            onClick={() => {
                                setSearchQuery("")
                                setStatusFilter("all")
                                setDateRange({ start: "", end: "" })
                            }}
                        >
                            Clear all filters
                        </Button>
                    </div>
                ) : (
                    <div className="overflow-hidden rounded-lg border border-neutral-200">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-neutral-50 text-neutral-600 font-medium">
                                <tr>
                                    <th className="px-4 py-3 border-b border-neutral-200">Visitor</th>
                                    <th className="px-4 py-3 border-b border-neutral-200">Referred By</th>
                                    <th className="px-4 py-3 border-b border-neutral-200">Organization</th>
                                    <th className="px-4 py-3 border-b border-neutral-200">Purpose / Outcome</th>
                                    <th className="px-4 py-3 border-b border-neutral-200">Date</th>
                                    <th className="px-4 py-3 border-b border-neutral-200">Status</th>
                                    <th className="px-4 py-3 border-b border-neutral-200 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100 bg-white">
                                {filteredEntries.map((entry) => (
                                    <tr key={entry.id} className="hover:bg-neutral-50/80 transition-colors">
                                        <td className="px-4 py-4 font-medium text-neutral-900">
                                            {entry.visitor_name}
                                            <div className="text-xs text-neutral-500 font-normal mt-0.5">{entry.visitor_phone}</div>
                                        </td>
                                        <td className="px-4 py-4 text-neutral-600">
                                            {entry.preferred_persons?.name ? (
                                                <div className="flex items-center gap-1.5 p-1 bg-saffron/5 text-saffron-dark rounded px-2 w-fit border border-saffron/10">
                                                    <FaUserTie className="w-3 h-3" />
                                                    <span className="text-xs font-semibold">{entry.preferred_persons.name}</span>
                                                </div>
                                            ) : (
                                                <span className="text-neutral-400 text-xs">Direct Walk-in</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4 text-neutral-600">
                                            <span className="inline-block max-w-[150px] truncate" title={entry.organization}>
                                                {entry.organization}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-neutral-600">
                                            <span className="inline-block max-w-[180px] truncate" title={entry.purpose}>
                                                {entry.purpose}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-neutral-500 whitespace-nowrap text-xs">
                                            <div className="font-medium text-neutral-700">{new Date(entry.created_at).toLocaleDateString()}</div>
                                            <div className="text-neutral-400">{new Date(entry.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide border ${entry.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                entry.status === 'forwarded' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                    entry.status === 'completed' ? 'bg-green-50 text-green-700 border-green-200' :
                                                        'bg-red-50 text-red-700 border-red-200'
                                                }`}>
                                                {entry.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 p-0 text-neutral-400 hover:text-primary hover:bg-neutral-100"
                                                    onClick={() => openDetailModal(entry)}
                                                    title="View Details"
                                                >
                                                    <FaInfoCircle />
                                                </Button>

                                                {entry.status === 'pending' && (
                                                    <Button
                                                        size="sm"
                                                        className="h-8 bg-saffron hover:bg-saffron/90 text-white shadow-sm px-3 text-xs"
                                                        onClick={() => openForwardModal(entry)}
                                                    >
                                                        <FaShareSquare className="mr-1.5 w-3 h-3" /> Forward
                                                    </Button>
                                                )}

                                                {entry.status === 'forwarded' && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-8 text-blue-600 border-blue-200 hover:bg-blue-50 text-xs px-3"
                                                        onClick={() => openForwardModal(entry)}
                                                    >
                                                        <FaShareSquare className="mr-1.5 w-3 h-3" /> Re-forward
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </CardContent>


            {/* Forward Modal */}
            {selectedEntry && (
                <ForwardModal
                    isOpen={isForwardModalOpen}
                    onClose={() => {
                        setIsForwardModalOpen(false)
                        fetchEntries() // Refresh after close
                    }}
                    visitorName={selectedEntry.visitor_name}
                    entryId={selectedEntry.id}
                />
            )}

            {/* Detail Modal Refined */}
            <Modal
                isOpen={isDetailModalOpen}
                onClose={() => setIsDetailModalOpen(false)}
                title="Visitor Information"
            >
                {detailEntry && (
                    <div className="space-y-6">
                        {/* Header with Status and Date */}
                        <div className="flex justify-between items-center bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                            <div className="flex flex-col">
                                <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wide">Submission Date</span>
                                <span className="text-sm font-medium text-neutral-700">{new Date(detailEntry.created_at).toLocaleString()}</span>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wide mb-1">Status</span>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${detailEntry.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    detailEntry.status === 'forwarded' ? 'bg-blue-100 text-blue-800' :
                                        'bg-green-100 text-green-800'
                                    }`}>
                                    {detailEntry.status}
                                </span>
                            </div>
                        </div>

                        {/* Main Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 gap-x-4">
                            <div className="col-span-2">
                                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-1">Visitor Name</label>
                                <div className="text-lg font-medium text-neutral-900">{detailEntry.visitor_name}</div>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-1">Email Address</label>
                                <div className="text-sm text-neutral-700 font-medium">{detailEntry.visitor_email}</div>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-1">Phone Number</label>
                                <div className="text-sm text-neutral-700 font-medium">
                                    {detailEntry.visitor_phone}
                                    {detailEntry.secondary_phone && (
                                        <div className="text-xs text-neutral-500 mt-1">
                                            Alt: {detailEntry.secondary_phone}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="col-span-2">
                                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-1">Organization / Institution</label>
                                <div className="text-sm text-neutral-700">{detailEntry.organization || 'Not provided'}</div>
                            </div>

                            {/* Referred By Section */}
                            <div className="col-span-2">
                                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-1">Referred By / Trusted Resource</label>
                                <div className="text-sm text-neutral-700 font-medium">
                                    {detailEntry.preferred_persons?.name ? (
                                        <span className="flex items-center gap-2 text-saffron-dark font-bold">
                                            <FaUserTie /> {detailEntry.preferred_persons.name}
                                        </span>
                                    ) : (
                                        <span className="text-neutral-400 italic">No reference provided</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Divider */}
                        <hr className="border-neutral-100" />

                        {/* Purpose Section */}
                        <div>
                            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-2">Purpose / Expected Outcome</label>
                            <div className="bg-white p-3 rounded border border-neutral-200 text-sm text-neutral-700 leading-relaxed">
                                {detailEntry.purpose}
                            </div>
                        </div>

                        {/* Detailed Motivation */}
                        {detailEntry.detailed_motivation && (
                            <div>
                                <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wide block mb-2">Additional Motivation</label>
                                <div className="bg-neutral-50 p-4 rounded-md border border-neutral-100 text-sm text-neutral-600 italic">
                                    "{detailEntry.detailed_motivation}"
                                </div>
                            </div>
                        )}

                        <div className="pt-4 flex justify-end">
                            <Button variant="outline" onClick={() => setIsDetailModalOpen(false)}>Close</Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div >
    )
}
