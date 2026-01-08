"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, Label } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { FaPaperPlane, FaUser, FaBuilding, FaPhone, FaEnvelope, FaInfoCircle, FaLightbulb, FaUserTie } from "react-icons/fa"
import { createClient } from "@/lib/supabase/client"
import { notify } from "@/lib/notifications"
import { PhoneInput } from "@/components/ui/phone-input"
import { isValidPhoneNumber } from 'libphonenumber-js'

interface PreferredMember {
    id: string
    name: string
}

export function VisitorForm() {
    const router = useRouter()
    const supabase = createClient()
    const [isLoading, setIsLoading] = useState(false)
    const [isSubmitted, setIsSubmitted] = useState(false)
    const [preferredMembers, setPreferredMembers] = useState<PreferredMember[]>([])

    // State for secondary phone logic
    const [hasSecondaryPhone, setHasSecondaryPhone] = useState(false)

    // Form data
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        primary_phone: "",
        secondary_phone: "",
        organization: "",
        purpose: "", // Now a simple text input for "Purpose / Expected Outcome"
        detailed_motivation: "",
        preferred_person_id: "", // UUID
    })

    // Validation Errors
    const [errors, setErrors] = useState<{ [key: string]: string }>({})
    const [autosaved, setAutosaved] = useState(false)

    // Load Preferred Members
    useEffect(() => {
        const fetchMembers = async () => {
            const { data, error } = await supabase
                .from('preferred_persons')
                .select('id, name')
                .eq('status', 'active')
                .limit(100)

            if (error) {
                console.error("Error fetching members:", error.message || error)
            } else {
                setPreferredMembers(data || [])
            }
        }
        fetchMembers()
    }, [])

    // Load from Autosave
    useEffect(() => {
        const saved = localStorage.getItem("visitor_form_draft")
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                // Filter out obsolete fields from old drafts
                const { expected_outcome, previous_visit, person_to_visit, ...validData } = parsed

                setFormData(prev => ({ ...prev, ...validData }))

                // Restore secondary phone visibility if data exists
                if (validData.secondary_phone && validData.secondary_phone.trim() !== "") {
                    setHasSecondaryPhone(true)
                }

                setAutosaved(true)
                setTimeout(() => setAutosaved(false), 3000)
            } catch (e) {
                console.error("Failed to load draft", e)
            }
        }
    }, [])

    // Autosave on change
    useEffect(() => {
        const timeout = setTimeout(() => {
            localStorage.setItem("visitor_form_draft", JSON.stringify(formData))
        }, 1000)
        return () => clearTimeout(timeout)
    }, [formData])

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        // Clear error when user types
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }))
        }
    }

    const handleSelectChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }))
    }

    const handlePhoneChange = (name: string, value: string) => {
        setFormData(prev => ({ ...prev, [name]: value }))
        // Simple real-time cleaning or basic check if needed, but robust validation on submit
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: "" }))
        }
    }

    const validatePhone = (phone: string, required: boolean = false): boolean => {
        if (!required && (!phone || phone.length < 4)) return true // Allow empty if optional (phone usually has +Code at least)
        if (required && (!phone || phone.length < 4)) return false

        try {
            return isValidPhoneNumber(phone)
        } catch (error) {
            return false
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setErrors({})

        // Validate Inputs
        const newErrors: { [key: string]: string } = {}

        if (!validatePhone(formData.primary_phone, true)) {
            newErrors.primary_phone = "Please enter a valid primary phone number."
        }

        if (hasSecondaryPhone && !validatePhone(formData.secondary_phone, true)) {
            newErrors.secondary_phone = "Please enter a valid secondary phone number."
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            notify.error("Please fix the errors in the form.")
            return
        }

        setIsLoading(true)

        try {
            // If "No" was selected for secondary phone, ensure we send null/empty string
            const finalSecondaryPhone = hasSecondaryPhone ? formData.secondary_phone : null

            // If "Referred By" is empty string, make it null
            const finalReferredBy = formData.preferred_person_id || null

            const { error } = await supabase.from('visitor_entries').insert({
                visitor_name: formData.name,
                visitor_email: formData.email,
                visitor_phone: formData.primary_phone,
                secondary_phone: finalSecondaryPhone,
                organization: formData.organization,
                purpose: formData.purpose, // Text input
                detailed_motivation: formData.detailed_motivation,
                preferred_person_id: finalReferredBy,
                status: 'pending',

                // Explicitly nullify removed fields if schema still has them (optional safety)
                expected_outcome: null,
                details: {}
            })

            if (error) throw error

            localStorage.removeItem("visitor_form_draft")
            setIsSubmitted(true)

            setTimeout(() => {
                router.push("/")
            }, 3000)

        } catch (error: any) {
            console.error("Submission error:", error)
            notify.error("Failed to submit: " + error.message)
        } finally {
            setIsLoading(false)
        }
    }

    if (isSubmitted) {
        return (
            <Card className="w-full max-w-2xl border-t-4 border-t-saffron shadow-lg animate-in fade-in zoom-in duration-500">
                <CardContent className="pt-12 pb-12 text-center space-y-6">
                    <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                    </div>
                    <h2 className="text-3xl font-serif font-bold text-neutral-800">Submission Successful</h2>
                    <p className="text-neutral-600 max-w-md mx-auto">
                        Thank you, {formData.name}. Your details have been recorded. Our team will review your request and get back to you shortly.
                    </p>
                    <Button onClick={() => router.push("/")} className="mt-8 bg-neutral-800 hover:bg-neutral-900 text-white">
                        Return to Home
                    </Button>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="w-full max-w-2xl border-t-4 border-t-primary shadow-xl">
            <CardHeader className="space-y-2 border-b border-neutral-100 bg-neutral-50/50 pb-8">
                <CardTitle className="text-2xl font-serif font-bold text-primary flex items-center gap-2">
                    <FaInfoCircle className="w-6 h-6 text-saffron" />
                    Visitor Details
                </CardTitle>
                <p className="text-neutral-500 text-sm">
                    Please fill out the form below to register your visit or inquiry.
                    {autosaved && <span className="ml-2 text-green-600 text-xs font-medium animate-pulse">• Draft Restored</span>}
                </p>
            </CardHeader>
            <CardContent className="pt-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="name" className="flex items-center gap-2 text-neutral-600">
                                <FaUser className="w-3.5 h-3.5" /> Full Name
                            </Label>
                            <Input
                                id="name"
                                name="name"
                                placeholder="Enter your full name"
                                required
                                value={formData.name}
                                onChange={handleInputChange}
                                className="bg-neutral-50 border-neutral-200 focus:border-primary focus:ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="organization" className="flex items-center gap-2 text-neutral-600">
                                <FaBuilding className="w-3.5 h-3.5" /> Organization / Institution
                            </Label>
                            <Input
                                id="organization"
                                name="organization"
                                placeholder="Enter your organization / institution"
                                value={formData.organization}
                                onChange={handleInputChange}
                                className="bg-neutral-50 border-neutral-200 focus:border-primary focus:ring-primary/20 transition-all"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-2 text-neutral-600">
                                <FaEnvelope className="w-3.5 h-3.5" /> Email Address
                            </Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="Enter your email address"
                                required
                                value={formData.email}
                                onChange={handleInputChange}
                                className="bg-neutral-50 border-neutral-200 focus:border-primary focus:ring-primary/20 transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <PhoneInput
                                id="primary_phone"
                                label="Primary Phone Number"
                                required
                                value={formData.primary_phone}
                                onChange={(value) => handlePhoneChange('primary_phone', value)}
                                error={errors.primary_phone}
                            />
                        </div>
                    </div>

                    {/* Secondary Phone Logic */}
                    <div className="space-y-4 bg-neutral-50 p-4 rounded-lg border border-neutral-100">
                        <div className="space-y-2">
                            <Label className="text-neutral-700">Do you have a secondary mobile number?</Label>
                            <RadioGroup
                                className="flex gap-4"
                                value={hasSecondaryPhone ? "yes" : "no"}
                                onValueChange={(val) => setHasSecondaryPhone(val === "yes")}
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="yes" id="sec-yes" />
                                    <Label htmlFor="sec-yes" className="font-normal cursor-pointer">Yes</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="no" id="sec-no" />
                                    <Label htmlFor="sec-no" className="font-normal cursor-pointer">No</Label>
                                </div>
                            </RadioGroup>
                        </div>

                        {hasSecondaryPhone && (
                            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                <div className="space-y-2">
                                    <PhoneInput
                                        id="secondary_phone"
                                        label="Secondary Phone Number"
                                        value={formData.secondary_phone}
                                        onChange={(value) => handlePhoneChange('secondary_phone', value)}
                                        error={errors.secondary_phone}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Purpose and Reference */}
                    <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                            <Label htmlFor="purpose" className="flex items-center gap-2 text-neutral-600">
                                <FaInfoCircle className="w-3.5 h-3.5" /> Purpose / Expected Outcome
                            </Label>
                            <Input
                                id="purpose"
                                name="purpose"
                                placeholder="Enter purpose or expected outcome"
                                value={formData.purpose}
                                onChange={handleInputChange}
                                maxLength={250}
                                className="bg-neutral-50 border-neutral-200 focus:border-primary focus:ring-primary/20 transition-all"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="preferred_person_id" className="flex items-center gap-2 text-neutral-600">
                                <FaUserTie className="w-3.5 h-3.5" /> Referred By / Trusted Resource
                            </Label>
                            <Select
                                name="preferred_person_id"
                                value={formData.preferred_person_id}
                                onValueChange={(val) => handleSelectChange('preferred_person_id', val)}
                                disabled={preferredMembers.length === 0}
                            >
                                <SelectTrigger className="bg-neutral-50 border-neutral-200">
                                    <SelectValue placeholder={preferredMembers.length === 0 ? "No trusted resources available" : "Select Reference"} />
                                </SelectTrigger>
                                <SelectContent>
                                    {preferredMembers.map(member => (
                                        <SelectItem key={member.id} value={member.id}>{member.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="detailed_motivation" className="flex items-center gap-2 text-neutral-600">
                            <FaLightbulb className="w-3.5 h-3.5" /> Detailed Idea / Motivation
                        </Label>
                        <Textarea
                            id="detailed_motivation"
                            name="detailed_motivation"
                            placeholder="Enter detailed idea or motivation here..."
                            required
                            className="min-h-[120px] bg-neutral-50 border-neutral-200 focus:border-primary focus:ring-primary/20 transition-all resize-y"
                            value={formData.detailed_motivation}
                            onChange={handleInputChange}
                        />
                    </div>

                    <div className="pt-4">
                        <Button
                            type="submit"
                            className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-white font-bold tracking-wide shadow-md transition-all hover:scale-[1.01] active:scale-[0.99]"
                            disabled={isLoading}
                        >
                            {isLoading ? "Submitting..." : (
                                <span className="flex items-center justify-center gap-2">
                                    <FaPaperPlane /> Submit Entry
                                </span>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
