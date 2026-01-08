"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FaSearch, FaFilter, FaEye, FaShare, FaSort } from "react-icons/fa"
import { ForwardModal } from "@/components/modals/forward-modal"

const MOCK_ENTRIES = [
    { id: 1, date: "2024-10-24", name: "Dr. A. Sharma", company: "Tech Solutions Ltd", purpose: "Hiring", status: "New", staff: "Pending" },
    { id: 2, date: "2024-10-23", name: "Ms. Priya R.", company: "Global Research Inst.", purpose: "Collaboration", status: "Forwarded", staff: "JeevanKumar" },
    { id: 3, date: "2024-10-22", name: "Mr. John Doe", company: "StartUp Inc", purpose: "Mentorship", status: "Contacted", staff: "Arun Subramani" },
    { id: 4, date: "2024-10-21", name: "Prof. K. Iyer", company: "Veda Pathashala", purpose: "Other", status: "New", staff: "Pending" },
    { id: 5, date: "2024-10-20", name: "Smt. L. Reddy", company: "BioGen Systems", purpose: "Funding", status: "Forwarded", staff: "Vasanth Meheta" },
]

export default function OrgDashboard() {
    const [searchTerm, setSearchTerm] = useState("")
    const [statusFilter, setStatusFilter] = useState("all")
    const [isForwardModalOpen, setIsForwardModalOpen] = useState(false)
    const [selectedEntry, setSelectedEntry] = useState<{ id: number | string, name: string } | null>(null)

    // Filter logic
    const filteredEntries = MOCK_ENTRIES.filter(entry => {
        const matchesSearch = entry.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            entry.company.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesStatus = statusFilter === "all" || entry.status.toLowerCase() === statusFilter.toLowerCase()

        return matchesSearch && matchesStatus
    })

    const handleForwardClick = (entry: typeof MOCK_ENTRIES[0]) => {
        setSelectedEntry({ id: entry.id, name: entry.name })
        setIsForwardModalOpen(true)
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Visitor Entries</h1>
                    <p className="text-neutral-500">Manage and forward incoming leads from industry visitors.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" className="gap-2">
                        <FaShare className="text-secondary" /> Export Report
                    </Button>
                    <Button className="bg-primary hover:bg-primary/90 gap-2">
                        <FaEye /> View Analytics
                    </Button>
                </div>
            </div>

            <Card>
                <CardHeader className="pb-3 border-b border-neutral-100">
                    <div className="flex flex-col md:flex-row gap-4 justify-between">
                        <div className="relative w-full md:w-96">
                            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                            <Input
                                placeholder="Search visitor, company..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <FaFilter className="text-neutral-400" />
                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-full md:w-[180px]">
                                    <SelectValue placeholder="All Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    <SelectItem value="new">New</SelectItem>
                                    <SelectItem value="forwarded">Forwarded</SelectItem>
                                    <SelectItem value="contacted">Contacted</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-neutral-50 text-neutral-600 font-medium border-b border-neutral-200">
                                <tr>
                                    <th className="px-6 py-4 text-left font-serif">Date <FaSort className="inline ml-1 text-neutral-300" /></th>
                                    <th className="px-6 py-4 text-left font-serif">Visitor Name</th>
                                    <th className="px-6 py-4 text-left font-serif">Company</th>
                                    <th className="px-6 py-4 text-left font-serif">Purpose</th>
                                    <th className="px-6 py-4 text-left font-serif">Status</th>
                                    <th className="px-6 py-4 text-left font-serif">Assigned Staff</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-100">
                                {filteredEntries.map((entry) => (
                                    <tr key={entry.id} className="hover:bg-neutral-50/50 transition-colors">
                                        <td className="px-6 py-4 text-neutral-500">{entry.date}</td>
                                        <td className="px-6 py-4 font-medium text-neutral-900">{entry.name}</td>
                                        <td className="px-6 py-4 text-neutral-600">{entry.company}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-neutral-100 text-neutral-800 border border-neutral-200">
                                                {entry.purpose}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${entry.status === 'New' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                                entry.status === 'Forwarded' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                                    'bg-green-50 text-green-700 border-green-200'
                                                }`}>
                                                {entry.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-neutral-500 text-xs">{entry.staff}</td>
                                        <td className="px-6 py-4 text-right">
                                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                                <span className="sr-only">Open menu</span>
                                                <FaEye className="h-4 w-4 text-neutral-500 hover:text-primary" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 w-8 p-0 text-neutral-500 hover:text-primary ml-1"
                                                onClick={() => handleForwardClick(entry)}
                                            >
                                                <FaShare className="h-4 w-4" />
                                                <span className="sr-only">Forward</span>
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredEntries.length === 0 && (
                            <div className="text-center py-12 text-neutral-500">
                                No entries found matching your filters.
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>

            {selectedEntry && (
                <ForwardModal
                    isOpen={isForwardModalOpen}
                    onClose={() => setIsForwardModalOpen(false)}
                    visitorName={selectedEntry.name}
                    entryId={selectedEntry.id}
                />
            )}
        </div>
    )
}
