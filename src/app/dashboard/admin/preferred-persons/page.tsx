"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Modal } from "@/components/ui/modal"
import { FaTrash, FaPen, FaPlus, FaSearch } from "react-icons/fa"
import { notify } from "@/lib/notifications"
import { useConfirm } from "@/components/providers/dialog-provider"

interface PreferredPerson {
    id: string
    name: string
    email: string
    status: string
    created_at: string
}

export default function PreferredPersonsPage() {
    const [persons, setPersons] = useState<PreferredPerson[]>([])
    const [search, setSearch] = useState("")
    const [isLoading, setIsLoading] = useState(true)
    const [isEdit, setIsEdit] = useState(false)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [currentPerson, setCurrentPerson] = useState<Partial<PreferredPerson>>({ name: "", email: "" })
    const { confirm } = useConfirm()

    const fetchPersons = async () => {
        setIsLoading(true)
        try {
            const res = await fetch('/api/preferred-persons')
            if (res.ok) {
                const data = await res.json()
                setPersons(data)
            } else {
                notify.error("Failed to load preferred persons")
            }
        } catch (error) {
            console.error(error)
            notify.error("Error loading data")
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchPersons()
    }, [])

    const handleDelete = async (id: string) => {
        if (!await confirm({
            title: "Delete Person?",
            description: "Are you sure you want to remove this person from the preferred list?",
            variant: "destructive",
            confirmText: "Delete Person"
        })) return

        try {
            const res = await fetch(`/api/preferred-persons/${id}`, { method: 'DELETE' })
            if (res.ok) {
                notify.success("Person deleted successfully")
                fetchPersons()
            } else {
                notify.error("Failed to delete person")
            }
        } catch (error) {
            notify.error("Network error deleting person")
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const url = isEdit ? `/api/preferred-persons/${currentPerson.id}` : '/api/preferred-persons'
        const method = isEdit ? 'PUT' : 'POST'

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentPerson)
            })

            if (res.ok) {
                notify.success(isEdit ? "Updated successfully" : "Added successfully")
                setIsModalOpen(false)
                fetchPersons()
                setCurrentPerson({ name: "", email: "" })
            } else {
                notify.error("Operation failed")
            }
        } catch (error) {
            notify.error("Error submitting form")
        }
    }

    const startEdit = (person: PreferredPerson) => {
        setCurrentPerson(person)
        setIsEdit(true)
        setIsModalOpen(true)
    }

    const startAdd = () => {
        setCurrentPerson({ name: "", email: "" })
        setIsEdit(false)
        setIsModalOpen(true)
    }

    const filteredPersons = persons.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.email.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight text-neutral-800">Preferred Persons</h2>
                <Button onClick={startAdd} className="bg-primary text-white hover:bg-primary/90">
                    <FaPlus className="mr-2 h-3.5 w-3.5" /> Add Person
                </Button>
            </div>

            <div className="flex items-center space-x-2">
                <div className="relative flex-1 max-w-sm">
                    <FaSearch className="absolute left-3 top-3 h-4 w-4 text-neutral-400" />
                    <Input
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9 bg-white border-neutral-200"
                    />
                </div>
            </div>

            <div className="border border-neutral-200 rounded-md bg-white shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-neutral-50 border-b border-neutral-200 uppercase text-xs text-neutral-500 font-semibold tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-8 text-neutral-500">Loading...</td>
                                </tr>
                            ) : filteredPersons.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-8 text-neutral-500">No persons found</td>
                                </tr>
                            ) : (
                                filteredPersons.map((person) => (
                                    <tr key={person.id} className="hover:bg-neutral-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-neutral-800">{person.name}</td>
                                        <td className="px-6 py-4 text-neutral-600">{person.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${person.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                {person.status || 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <Button variant="ghost" className="p-2 h-auto" onClick={() => startEdit(person)}>
                                                <FaPen className="h-4 w-4 text-blue-600" />
                                            </Button>
                                            <Button variant="ghost" className="p-2 h-auto" onClick={() => handleDelete(person.id)}>
                                                <FaTrash className="h-4 w-4 text-red-600" />
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={isEdit ? "Edit Person" : "Add Preferred Person"}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                            id="name"
                            value={currentPerson.name}
                            onChange={(e) => setCurrentPerson(prev => ({ ...prev, name: e.target.value }))}
                            required
                            className="bg-white"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            value={currentPerson.email}
                            onChange={(e) => setCurrentPerson(prev => ({ ...prev, email: e.target.value }))}
                            required
                            className="bg-white"
                        />
                    </div>
                    {isEdit && (
                        <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <select
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={currentPerson.status || 'active'}
                                onChange={(e) => setCurrentPerson(prev => ({ ...prev, status: e.target.value }))}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    )}
                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" className="bg-primary text-white">Save Changes</Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}
