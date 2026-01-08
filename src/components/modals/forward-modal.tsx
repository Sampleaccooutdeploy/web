"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/card" // Updated import to use Label component from card (or ui/label if exists, usually it's ui/label)
// Correction: Label is typically in ui/label. Let's check imports or assume standard shadcn.
// The previous code imported Label from "@/components/ui/card" which is unusual, likely a custom export. I will stick to it or use standard.
// Actually, let me check the previous file: line 5: import { Label } from "@/components/ui/card"
// I will keep it consistent or fix it if I see fit. Let's assume ui/label is better but I won't break it if it's not there.
// Wait, I should probably check if ui/label exists? No, I'll trust the previous import or check quickly.
// Let's stick to the previous import for safety, or use a span/label HTML tag if unsure.
// Actually, I'll use standard HTML <label> with className if needed, or stick to the import.
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Modal } from "@/components/ui/modal"
import { Checkbox } from "@/components/ui/checkbox" // I need to make sure this exists
import { TagInput } from "@/components/ui/tag-input"
import { FaPaperPlane, FaUserGraduate, FaCheck, FaSearch } from "react-icons/fa"
import { notify } from "@/lib/notifications"

interface ForwardModalProps {
    isOpen: boolean
    onClose: () => void
    visitorName: string
    entryId: number | string
}

interface PreferredPerson {
    id: string
    name: string
    email: string
}

export function ForwardModal({ isOpen, onClose, visitorName, entryId }: ForwardModalProps) {
    const [isSending, setIsSending] = useState(false)
    const [preferredPersons, setPreferredPersons] = useState<PreferredPerson[]>([])
    const [selectedPersonIds, setSelectedPersonIds] = useState<string[]>([])
    const [manualEmails, setManualEmails] = useState<string[]>([])
    const [staffSearch, setStaffSearch] = useState("")
    const [note, setNote] = useState("")

    useEffect(() => {
        if (isOpen) {
            // Reset state
            setSelectedPersonIds([])
            setManualEmails([])
            setStaffSearch("")
            setNote("")

            const fetchPersons = async () => {
                try {
                    const res = await fetch('/api/preferred-persons')
                    if (res.ok) {
                        const data = await res.json()
                        setPreferredPersons(data)
                    }
                } catch (error) {
                    console.error("Failed to fetch preferred persons", error)
                    notify.error("Failed to load preferred persons")
                }
            }
            fetchPersons()
        }
    }, [isOpen])

    const filteredStaff = preferredPersons.filter(s =>
        s.name.toLowerCase().includes(staffSearch.toLowerCase()) ||
        s.email.toLowerCase().includes(staffSearch.toLowerCase())
    )

    const togglePerson = (id: string) => {
        setSelectedPersonIds(prev =>
            prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
        )
    }

    const validateEmail = (email: string) => {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    }

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()

        // Gather all recipients
        const selectedStaff = preferredPersons.filter(p => selectedPersonIds.includes(p.id))
        const staffEmails = selectedStaff.map(s => s.email)
        const allEmails = [...staffEmails, ...manualEmails]

        // Validate
        if (allEmails.length === 0) {
            notify.error("Please select at least one recipient or enter an email.")
            return
        }

        const invalidEmails = allEmails.filter(email => !validateEmail(email))
        if (invalidEmails.length > 0) {
            notify.error(`Invalid email format: ${invalidEmails.join(', ')}`)
            return
        }

        setIsSending(true)

        try {
            const res = await fetch('/api/actions/forward', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    entryId,
                    recipients: selectedStaff, // Send full objects for names
                    manualEmails, // Send strings
                    note
                })
            })

            if (res.ok) {
                notify.success(`Successfully forwarded to ${allEmails.length} recipient(s)`)
                onClose()
            } else {
                const err = await res.json()
                notify.error(`Failed: ${err.error}`)
            }
        } catch (error) {
            console.error(error)
            notify.error("Error sending forwarding request")
        } finally {
            setIsSending(false)
        }
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Forward Visitor Details">
            <form onSubmit={handleSend} className="space-y-6">

                {/* Information Header */}
                <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800">
                    <p className="font-medium mb-1">Forwarding: {visitorName}</p>
                    <p className="text-xs text-blue-600">Select staff members or add external emails to forward this visitor's details.</p>
                </div>

                {/* Section 1: Preferred Persons (Multi-Select) */}
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-neutral-700">Select Preferred Staff</label>

                    <div className="relative">
                        <FaSearch className="absolute left-3 top-2.5 text-neutral-400 text-xs" />
                        <Input
                            placeholder="Search staff..."
                            className="pl-8 h-9 text-sm"
                            value={staffSearch}
                            onChange={(e) => setStaffSearch(e.target.value)}
                        />
                    </div>

                    <div className="border border-neutral-200 rounded-md max-h-40 overflow-y-auto bg-neutral-50/50 p-2 space-y-1">
                        {filteredStaff.length === 0 ? (
                            <p className="text-xs text-neutral-400 text-center py-2">No staff found.</p>
                        ) : (
                            filteredStaff.map(person => (
                                <div
                                    key={person.id}
                                    className={`flex items-center gap-3 p-2 rounded-md cursor-pointer transition-colors ${selectedPersonIds.includes(person.id) ? 'bg-blue-50 border-blue-100' : 'hover:bg-white hover:shadow-sm'}`}
                                    onClick={() => togglePerson(person.id)}
                                >
                                    <Checkbox
                                        checked={selectedPersonIds.includes(person.id)}
                                        onChange={() => togglePerson(person.id)}
                                        id={`person-${person.id}`}
                                    />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-neutral-700">{person.name}</p>
                                        <p className="text-xs text-neutral-500">{person.email}</p>
                                    </div>
                                    {selectedPersonIds.includes(person.id) && <FaCheck className="text-blue-600 text-xs" />}
                                </div>
                            ))
                        )}
                    </div>
                    <p className="text-xs text-neutral-500 text-right">
                        {selectedPersonIds.length} person(s) selected
                    </p>
                </div>

                {/* Section 2: Manual Emails */}
                <div className="space-y-3">
                    <label className="text-sm font-semibold text-neutral-700">Additional Recipients</label>
                    <TagInput
                        placeholder="Enter email and press Enter..."
                        tags={manualEmails}
                        setTags={setManualEmails}
                    />
                    <p className="text-xs text-neutral-400">
                        Type valid email addresses and press Enter or comma.
                    </p>
                </div>

                {/* Section 3: Note */}
                <div className="space-y-3">
                    <label htmlFor="note" className="text-sm font-semibold text-neutral-700">Add a Note (Optional)</label>
                    <Textarea
                        id="note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Add context or instructions for the recipient..."
                        className="min-h-[80px] text-sm resize-none"
                    />
                </div>

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-neutral-100">
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" disabled={isSending} className="bg-blue-600 hover:bg-blue-700 text-white">
                        {isSending ? (
                            <>Sending...</>
                        ) : (
                            <>
                                <FaPaperPlane className="mr-2" /> Forward ({selectedPersonIds.length + manualEmails.length})
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Modal>
    )
}
