"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, Label } from "@/components/ui/card"
import { FaUserShield, FaLock, FaEye, FaEyeSlash } from "react-icons/fa"
import { createClient } from "@/lib/supabase/client"
import { notify } from "@/lib/notifications"

export default function LoginPage() {
    const router = useRouter()
    const supabase = createClient()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)

        try {
            const { error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) {
                notify.error("Login Failed: " + error.message)
            } else {
                notify.success("Login Successful. Welcome back, Admin.")
                router.push("/dashboard/admin")
            }
        } catch (error: any) {
            console.error("Login error:", error)
            notify.error("System Error: An unexpected error occurred during login.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-[calc(100vh-200px)] flex items-center justify-center bg-background px-4 py-12">
            <Card className="w-full max-w-md border-t-4 border-t-primary shadow-2xl">
                <CardHeader className="text-center space-y-4 pb-6">
                    <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                        <FaUserShield className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-serif text-primary uppercase tracking-wide">Admin Login</CardTitle>
                        <p className="text-sm text-neutral-500 mt-2">
                            Authorised Personnel Only
                        </p>
                    </div>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="email">Admin Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="Enter admin email"
                                required
                                className="h-12"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                            </div>
                            <div className="relative">
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Enter secure password"
                                    required
                                    className="h-12 pr-10"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 transition-colors"
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                                </button>
                            </div>
                        </div>
                        <Button type="submit" className="w-full h-12 text-lg bg-primary hover:bg-primary/90 text-white font-bold tracking-wide shadow-md" disabled={isLoading}>
                            {isLoading ? "Verifying..." : (
                                <>
                                    <FaLock className="mr-2" /> Login
                                </>
                            )}
                        </Button>

                        <div className="text-center text-xs text-neutral-400 mt-4 px-8">
                            System access is monitored. All actions are logged for compliance.
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
