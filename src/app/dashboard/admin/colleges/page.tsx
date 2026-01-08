"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FaPlus, FaUniversity, FaMapMarkerAlt, FaEnvelope, FaGlobe, FaEdit, FaTrash } from "react-icons/fa"
import { createClient } from "@/lib/supabase/client"
import { notify } from "@/lib/notifications"
import { useConfirm } from "@/components/providers/dialog-provider"

interface College {
    id: string
    name: string
    location: string
    email: string
    website: string
    created_at?: string
}

export default function CollegesPage() {
    const [colleges, setColleges] = useState<College[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const supabase = createClient()

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        location: "",
        email: "",
        website: ""
    })

    const { confirm } = useConfirm()

    useEffect(() => {
        fetchColleges()
    }, [])

    const fetchColleges = async () => {
        try {
            const { data, error } = await supabase
                .from('colleges')
                .select('*')
                .order('created_at', { ascending: false })

            if (error) throw error
            setColleges(data || [])
        } catch (error) {
            console.error("Error fetching colleges:", error)
            notify.error("Failed to fetch colleges")
        } finally {
            setIsLoading(false)
        }
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleAddCollege = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        try {
            // 1. Insert into Supabase
            const { data, error } = await supabase
                .from('colleges')
                .insert({
                    name: formData.name,
                    location: formData.location,
                    email: formData.email,
                    website: formData.website
                })
                .select()
                .single()

            if (error) throw error

            // 2. Send Welcome Email via API
            await fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: formData.email,
                    subject: 'Welcome to Kanchi Lead Management System',
                    html: `
                    <div style="font-family: Arial, sans-serif; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 6px; overflow: hidden;">
                        <div style="background-color: #FF9933; padding: 20px; text-align: center;">
                            <h1 style="color: white; margin: 0; font-size: 24px;">Welcome, ${formData.name}</h1>
                        </div>
                        <div style="padding: 30px; background-color: #FFF1E0;">
                            <p style="font-size: 16px; line-height: 1.6;">Your institution has been successfully registered in the <strong>Kanchi Kamakoti Lead Management System</strong>.</p>
                            <p style="font-size: 16px; line-height: 1.6;">You will now start receiving visitor leads relevant to your departments directly to this email address.</p>
                            
                            <hr style="border: none; border-top: 1px solid #FFCF99; margin: 30px 0;" />
                            
                            <p style="font-size: 12px; color: #E67E22; text-align: center;">
                                Developed by IT Students SCSVMV
                            </p>
                        </div>
                    </div>
                `
                })
            })

            // 3. Update UI
            setColleges([data, ...colleges])
            setFormData({ name: "", location: "", email: "", website: "" })
            notify.success("College added successfully", { duration: 5000 })

        } catch (error: any) {
            console.error("Error adding college:", error)
            notify.error(error.message || "Failed to add college")
        } finally {
            setIsSubmitting(false)
        }
    }

    // --- Edit State ---
    const [editingCollege, setEditingCollege] = useState<College | null>(null)
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)

    // --- Actions ---

    // Delete College
    const handleDeleteCollege = async (collegeId: string, collegeName: string) => {
        if (!await confirm({
            title: `Delete ${collegeName}?`,
            description: "Are you sure you want to delete this college? This action cannot be undone.",
            variant: "destructive",
            confirmText: "Delete"
        })) return

        try {
            // Get Admin ID
            const { data: { user } } = await supabase.auth.getUser()

            // Delete from DB
            const { error } = await supabase.from('colleges').delete().eq('id', collegeId)
            if (error) throw error

            // Log Action
            await supabase.from('audit_logs').insert({
                action_type: 'delete_college',
                admin_id: user?.id,
                details: { college_name: collegeName, college_id: collegeId }
            })

            // Update UI
            setColleges(prev => prev.filter(c => c.id !== collegeId))
            notify.success("College deleted successfully")

        } catch (error: any) {
            console.error("Error deleting college:", error)
            notify.error(error.message || "Failed to delete college")
        }
    }

    // Open Edit Modal
    const openEditModal = (college: College) => {
        setEditingCollege(college)
        setFormData({
            name: college.name,
            location: college.location,
            email: college.email,
            website: college.website
        })
        setIsEditModalOpen(true)
    }

    // Submit Edit
    const handleUpdateCollege = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingCollege) return
        setIsSubmitting(true)

        try {
            // Get Admin ID
            const { data: { user } } = await supabase.auth.getUser()

            // Update DB
            const { data, error } = await supabase
                .from('colleges')
                .update({
                    name: formData.name,
                    location: formData.location,
                    email: formData.email,
                    website: formData.website
                })
                .eq('id', editingCollege.id)
                .select()
                .single()

            if (error) throw error

            // Log Action
            await supabase.from('audit_logs').insert({
                action_type: 'update_college',
                admin_id: user?.id,
                details: {
                    college_id: editingCollege.id,
                    old_name: editingCollege.name,
                    new_name: formData.name
                }
            })

            // Update UI
            setEditingCollege(null)
            setIsEditModalOpen(false)
            setFormData({ name: "", location: "", email: "", website: "" }) // Reset form
            notify.success("College updated successfully")

        } catch (error: any) {
            console.error("Error updating college:", error)
            notify.error(error.message || "Failed to update college")
        } finally {
            setIsSubmitting(false)
        }
    }


    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-primary">College Management</h1>
                    <p className="text-neutral-500 mt-1">Add, edit, and manage constituent colleges.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Add College Form */}
                <Card className="lg:col-span-1 border-t-4 border-t-saffron h-fit sticky top-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <FaPlus className="w-4 h-4 text-saffron" /> Add New College
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddCollege} className="space-y-4">
                            {/* ... (Reuse Input fields for Add - kept same as reused functions below if needed, but here simple inline) */}
                            <div className="space-y-2">
                                <Label>College Name *</Label>
                                <Input
                                    name="name"
                                    placeholder="e.g. Kanchi University"
                                    required
                                    value={formData.name}
                                    onChange={handleInputChange}
                                    disabled={isEditModalOpen}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Location</Label>
                                <Input
                                    name="location"
                                    placeholder="e.g. Enathur, Kanchipuram"
                                    value={formData.location}
                                    onChange={handleInputChange}
                                    disabled={isEditModalOpen}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Official Email *</Label>
                                <Input
                                    name="email"
                                    type="email"
                                    placeholder="registrar@university.edu"
                                    required
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    disabled={isEditModalOpen}
                                />
                                <p className="text-xs text-neutral-400">Leads will be forwarded here by default.</p>
                            </div>
                            <div className="space-y-2">
                                <Label>Website</Label>
                                <Input
                                    name="website"
                                    placeholder="https://..."
                                    value={formData.website}
                                    onChange={handleInputChange}
                                    disabled={isEditModalOpen}
                                />
                            </div>

                            <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white" disabled={isSubmitting || isEditModalOpen}>
                                {isSubmitting ? "Processing..." : "Add College"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Colleges List */}
                <div className="lg:col-span-2 space-y-4">
                    {isLoading ? (
                        <p className="text-center text-neutral-500 py-10">Loading colleges...</p>
                    ) : colleges.length === 0 ? (
                        <Card>
                            <CardContent className="py-10 text-center text-neutral-500">No colleges found.</CardContent>
                        </Card>
                    ) : (
                        colleges.map(college => (
                            <Card key={college.id} className="hover:shadow-md transition-shadow group relative">
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row justify-between items-start gap-4">
                                        <div className="space-y-2 w-full">
                                            <div className="flex justify-between items-start w-full">
                                                <h3 className="text-xl font-bold text-neutral-800 flex items-center gap-2">
                                                    <FaUniversity className="text-neutral-400" />
                                                    {college.name}
                                                </h3>
                                                {/* Action Buttons */}
                                                <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                                    <Button variant="outline" size="sm" onClick={() => openEditModal(college)}>
                                                        <FaEdit className="w-4 h-4 text-blue-600" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDeleteCollege(college.id, college.name)}>
                                                        <FaTrash className="w-4 h-4 text-red-600" />
                                                    </Button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-neutral-600">
                                                <div className="flex items-center gap-2">
                                                    <FaMapMarkerAlt className="w-3.5 h-3.5 text-neutral-400" />
                                                    {college.location || "N/A"}
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <FaEnvelope className="w-3.5 h-3.5 text-neutral-400" />
                                                    {college.email}
                                                </div>
                                                {college.website && (
                                                    <div className="flex items-center gap-2 col-span-2">
                                                        <FaGlobe className="w-3.5 h-3.5 text-neutral-400" />
                                                        <a href={college.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                                            {college.website}
                                                        </a>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            {/* Edit Modal Overlay */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-in fade-in">
                    <Card className="w-full max-w-md shadow-2xl">
                        <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
                            <CardTitle>Edit College</CardTitle>
                            <Button variant="ghost" size="sm" onClick={() => { setIsEditModalOpen(false); setFormData({ name: "", location: "", email: "", website: "" }) }}>✕</Button>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <form onSubmit={handleUpdateCollege} className="space-y-4">
                                <div className="space-y-2">
                                    <Label>College Name *</Label>
                                    <Input name="name" required value={formData.name} onChange={handleInputChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Location</Label>
                                    <Input name="location" value={formData.location} onChange={handleInputChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Official Email *</Label>
                                    <Input name="email" type="email" required value={formData.email} onChange={handleInputChange} />
                                </div>
                                <div className="space-y-2">
                                    <Label>Website</Label>
                                    <Input name="website" value={formData.website} onChange={handleInputChange} />
                                </div>
                                <div className="flex justify-end gap-3 pt-4">
                                    <Button type="button" variant="outline" onClick={() => { setIsEditModalOpen(false); setFormData({ name: "", location: "", email: "", website: "" }) }}>Cancel</Button>
                                    <Button type="submit" disabled={isSubmitting}>
                                        {isSubmitting ? "Saving..." : "Save Changes"}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}

