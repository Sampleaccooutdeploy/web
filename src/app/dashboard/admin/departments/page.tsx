"use client"

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Modal } from "@/components/ui/modal"
import { Label } from "@/components/ui/label"
import { FaPlus, FaFileUpload, FaTrash, FaChevronDown, FaChevronRight, FaUserPlus, FaBuilding, FaUser } from "react-icons/fa"
import { createClient } from "@/lib/supabase/client"
import { notify } from "@/lib/notifications"
import { useConfirm } from "@/components/providers/dialog-provider"
import { useDebounce } from "@/hooks/use-debounce"

// --- Types ---
interface College {
    id: string
    name: string
}

interface Department {
    id: string
    name: string
    college_id: string
    contact_person: string
    email: string
    created_at?: string
    colleges?: College
}

interface DepartmentGroup {
    key: string // college_id + dept_name
    name: string
    college_name: string
    college_id: string
    contacts: Department[]
}

// --- Utils ---
const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export default function DepartmentsPage() {
    const [departments, setDepartments] = useState<Department[]>([])
    const [colleges, setColleges] = useState<College[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false)
    const [isAddGroupModalOpen, setIsAddGroupModalOpen] = useState(false)

    // Global filter
    const [searchTerm, setSearchTerm] = useState("")
    const debouncedSearchTerm = useDebounce(searchTerm, 300)

    const supabase = createClient()
    const { confirm } = useConfirm()

    useEffect(() => { fetchData() }, [])

    const fetchData = async () => {
        setIsLoading(true)
        try {
            const { data: deptData } = await supabase
                .from('departments')
                .select(`*, colleges(id, name)`)
                .order('created_at', { ascending: false })

            const { data: colData } = await supabase
                .from('colleges')
                .select('id, name')
                .order('name')

            setDepartments(deptData || [])
            setColleges(colData || [])
        } catch (error) {
            console.error("Fetch error", error)
            notify.error("Failed to fetch data")
        } finally {
            setIsLoading(false)
        }
    }

    // --- Grouping Logic ---
    const groupedDepartments = useMemo(() => {
        const groups = new Map<string, DepartmentGroup>()

        departments.forEach(dept => {
            const collegeName = dept.colleges?.name || "Unknown"
            // Key using name and college to distinguish same dept name in diff colleges
            const key = `${dept.college_id}_${dept.name.trim().toLowerCase()}`

            if (!groups.has(key)) {
                groups.set(key, {
                    key,
                    name: dept.name,
                    college_name: collegeName,
                    college_id: dept.college_id,
                    contacts: []
                })
            }
            groups.get(key)!.contacts.push(dept) // Add this row as a contact person
        })

        // Apply Search Filter
        const result = Array.from(groups.values())
        if (!debouncedSearchTerm) return result

        const lowerSearch = debouncedSearchTerm.toLowerCase()
        return result.filter(g =>
            g.name.toLowerCase().includes(lowerSearch) ||
            g.college_name.toLowerCase().includes(lowerSearch)
        )
    }, [departments, debouncedSearchTerm])


    // --- Actions ---
    const handleAddPerson = async (collegeId: string, deptName: string, person: { name: string, email: string }) => {
        if (!isValidEmail(person.email)) {
            notify.warning("Invalid email format.")
            return false
        }

        try {
            const { data, error } = await supabase.from('departments').insert({
                college_id: collegeId,
                name: deptName, // Maintains the grouping
                contact_person: person.name,
                email: person.email
            }).select(`*, colleges(id, name)`).single()

            if (error) throw error

            // Audit
            await supabase.from('audit_logs').insert({
                action_type: 'add_contact_person',
                details: { name: person.name, dept: deptName, email: person.email },
                admin_id: (await supabase.auth.getUser()).data.user?.id
            })

            setDepartments(prev => [data, ...prev])
            notify.success("Contact person added successfully")
            return true
        } catch (error: any) {
            notify.error(error.message || "Failed to add person")
            return false
        }
    }

    const handleDeletePerson = async (id: string) => {
        if (!await confirm({
            title: "Remove Contact Person?",
            description: "Are you sure you want to remove this contact person? This action cannot be undone.",
            variant: "destructive",
            confirmText: "Remove"
        })) return

        try {
            const { error } = await supabase.from('departments').delete().eq('id', id)
            if (error) throw error

            // Audit
            await supabase.from('audit_logs').insert({
                action_type: 'remove_contact_person',
                details: { dept_id: id },
                admin_id: (await supabase.auth.getUser()).data.user?.id
            })

            setDepartments(prev => prev.filter(d => d.id !== id))
            notify.success("Contact person removed")
        } catch (error: any) {
            notify.error(error.message || "Failed to remove person")
        }
    }

    const handleCreateGroup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const fd = new FormData(e.currentTarget)
        const name = fd.get('name') as string
        const collegeId = fd.get('collegeId') as string
        const contactName = fd.get('contactName') as string
        const email = fd.get('email') as string

        const success = await handleAddPerson(collegeId, name, { name: contactName || "TBD", email: email })
        if (success) setIsAddGroupModalOpen(false)
    }

    // --- CSV (Enhanced) ---
    const handleDownloadTemplate = () => {
        const headers = "College Name,Department Name,Contact Person,Email ID"
        const rows = [
            "Example College,Computer Science,Dr. Smith,cs@example.edu",
            "Example College,Mathematics,Prof. Doe,math@example.edu",
            "Another University,Physics,Dr. Jane,physics@univ.edu"
        ]
        const csvContent = [headers, ...rows].join("\n")

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
        const url = URL.createObjectURL(blob)

        const link = document.createElement("a")
        link.href = url
        link.download = "departments_template.csv"
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
    }

    // Enhanced CSV Handler
    const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]; if (!file) return
        // Keep modal open to show status if we want, but for now let's use alerts/logging
        setIsLoading(true)

        const reader = new FileReader()
        reader.onload = async (evt) => {
            try {
                const text = evt.target?.result as string
                const parseCSVLine = (line: string) => {
                    const values: string[] = []; let current = ''; let inQuote = false
                    for (let i = 0; i < line.length; i++) {
                        const char = line[i]
                        if (char === '"') inQuote = !inQuote
                        else if (char === ',' && !inQuote) { values.push(current.trim().replace(/^"|"$/g, '')); current = '' }
                        else current += char
                    }
                    values.push(current.trim().replace(/^"|"$/g, '')); return values
                }

                // Split lines and parse
                const allRows = text.split(/\r?\n/).filter(r => r.trim())
                const parsedRows = allRows.map(parseCSVLine).filter(r => r.length >= 4 && r[0])

                // Remove header if present
                if (parsedRows.length > 0 &&
                    (parsedRows[0][0].toLowerCase().includes('college name') || parsedRows[0][0].toLowerCase() === 'college')) {
                    parsedRows.shift()
                }

                if (parsedRows.length === 0) {
                    notify.error("No valid data found in CSV.")
                    setIsUploadModalOpen(false)
                    setIsLoading(false)
                    return
                }

                // Map Colleges for ID lookup
                const colMap = new Map(); colleges.forEach(c => colMap.set(c.name.toLowerCase().trim(), c.id))

                const inserts = []
                const errors = []

                for (let i = 0; i < parsedRows.length; i++) {
                    const [cName, dName, pName, email] = parsedRows[i]
                    const cleanCName = cName.trim()
                    const cleanEmail = email.trim()

                    const cid = colMap.get(cleanCName.toLowerCase())

                    if (!cid) {
                        errors.push(`Row ${i + 1}: College '${cleanCName}' not found.`)
                        continue
                    }
                    if (!isValidEmail(cleanEmail)) {
                        errors.push(`Row ${i + 1}: Invalid email '${cleanEmail}'.`)
                        continue
                    }

                    inserts.push({
                        college_id: cid,
                        name: dName.trim(),
                        contact_person: pName?.trim() || "TBD",
                        email: cleanEmail
                    })
                }

                if (inserts.length > 0) {
                    const { error } = await supabase.from('departments').insert(inserts)
                    if (error) throw error

                    // Audit Log for Bulk Import
                    const { data: { user } } = await supabase.auth.getUser()
                    await supabase.from('audit_logs').insert({
                        action_type: 'bulk_import_departments',
                        admin_id: user?.id,
                        details: { count: inserts.length, colleges: [...new Set(inserts.map(i => i.college_id))].length }
                    })
                }

                if (errors.length > 0) {
                    notify.warning(`Imported ${inserts.length} departments. ${errors.length} rows failed.`)
                    console.warn("CSV Errors:", errors)
                } else {
                    notify.success(`Successfully imported ${inserts.length} departments.`)
                }

                if (inserts.length > 0) fetchData() // Refresh data

            } catch (err: any) {
                console.error("Upload Error", err)
                notify.error("Upload failed: " + err.message)
            } finally {
                setIsLoading(false)
                setIsUploadModalOpen(false)
            }
        }
        reader.readAsText(file) // IMPORTANT: Use readAsText for CSV
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">Department Management</h1>
                    <p className="text-neutral-500">Structured view of departments and contacts.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsUploadModalOpen(true)} className="gap-2"><FaFileUpload /> Bulk CSV</Button>
                    <Button onClick={() => setIsAddGroupModalOpen(true)} className="gap-2"><FaPlus /> Create Department</Button>
                </div>
            </div>

            <div className="max-w-md">
                <Input placeholder="Search departments..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            </div>

            <div className="space-y-4">
                {isLoading ? <p>Loading hierarchical view...</p> :
                    groupedDepartments.length === 0 ? <p className="text-neutral-500">No departments found.</p> :
                        groupedDepartments.map(group => (
                            <DepartmentRow
                                key={group.key}
                                group={group}
                                onAddPerson={(p) => handleAddPerson(group.college_id, group.name, p)}
                                onDeletePerson={handleDeletePerson}
                            />
                        ))}
            </div>

            {/* Upload Modal (Simplified) */}
            <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Bulk Upload">
                <div className="space-y-4 text-center">
                    <Button variant="outline" onClick={handleDownloadTemplate}>Download Template</Button>
                    <Input type="file" accept=".csv" onChange={handleCsvUpload} />
                </div>
            </Modal>

            {/* Create Group Modal */}
            <Modal isOpen={isAddGroupModalOpen} onClose={() => setIsAddGroupModalOpen(false)} title="New Department">
                <form onSubmit={handleCreateGroup} className="space-y-3">
                    <div className="space-y-1"><Label>College</Label>
                        <select name="collegeId" className="w-full border rounded p-2" required>
                            <option value="">Select College</option>
                            {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select></div>
                    <div className="space-y-1"><Label>Department Name</Label><Input name="name" required placeholder="e.g. Physics" /></div>
                    <div className="space-y-1"><Label>Initial Contact Person</Label><Input name="contactName" placeholder="Name" /></div>
                    <div className="space-y-1"><Label>Email</Label><Input name="email" type="email" required placeholder="Email" /></div>
                    <Button type="submit" className="w-full">Create</Button>
                </form>
            </Modal>
        </div>
    )
}

// --- Sub-Component: Accordion Row ---
function DepartmentRow({ group, onAddPerson, onDeletePerson }: { group: DepartmentGroup, onAddPerson: (p: any) => Promise<boolean>, onDeletePerson: (id: string) => void }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isAdding, setIsAdding] = useState(false)
    const [newPerson, setNewPerson] = useState({ name: "", email: "" })

    const handleSave = async () => {
        if (!newPerson.name || !newPerson.email) return
        const success = await onAddPerson(newPerson)
        if (success) { setIsAdding(false); setNewPerson({ name: "", email: "" }) }
    }

    return (
        <Card className="border border-neutral-200 shadow-sm overflow-hidden">
            <div
                className="flex items-center justify-between p-4 bg-white cursor-pointer hover:bg-neutral-50 transition-colors"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="flex items-center gap-3">
                    <div className="bg-primary/10 text-primary p-2 rounded-full">
                        <FaBuilding />
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg text-neutral-800">{group.name}</h3>
                        <p className="text-xs text-neutral-500 uppercase tracking-wide">{group.college_name}</p>
                    </div>
                </div>
                <div className="text-neutral-400">
                    {isOpen ? <FaChevronDown /> : <FaChevronRight />}
                </div>
            </div>

            {isOpen && (
                <div className="bg-neutral-50/50 border-t border-neutral-100 p-4 animate-in slide-in-from-top-2 duration-200">
                    <div className="space-y-3 pl-4 border-l-2 border-neutral-200 ml-4">
                        {group.contacts.map(contact => (
                            <div key={contact.id} className="flex items-center justify-between group p-2 rounded hover:bg-white hover:shadow-sm">
                                <div className="flex items-center gap-2">
                                    <FaUser className="text-neutral-300" />
                                    <div>
                                        <p className="text-sm font-medium">{contact.contact_person || "(No Name)"}</p>
                                        <p className="text-xs text-neutral-500">{contact.email}</p>
                                    </div>
                                </div>
                                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 text-red-500" onClick={() => onDeletePerson(contact.id)}>
                                    <FaTrash />
                                </Button>
                            </div>
                        ))}

                        {/* Inline Add */}
                        {isAdding ? (
                            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center mt-4 bg-white p-3 rounded border border-blue-100 shadow-sm">
                                <Input placeholder="Name" value={newPerson.name} onChange={e => setNewPerson({ ...newPerson, name: e.target.value })} className="h-8" />
                                <Input placeholder="Email" value={newPerson.email} onChange={e => setNewPerson({ ...newPerson, email: e.target.value })} className="h-8" />
                                <div className="flex gap-2">
                                    <Button size="sm" onClick={handleSave}>Save</Button>
                                    <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>Cancel</Button>
                                </div>
                            </div>
                        ) : (
                            <Button variant="ghost" size="sm" className="mt-2 text-primary" onClick={() => setIsAdding(true)}>
                                <FaPlus className="mr-2" /> Add Person
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </Card>
    )
}
