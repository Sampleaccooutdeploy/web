"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FaCircle, FaReply } from "react-icons/fa"

const COLLEGE_ENTRIES = [
    { id: 2, date: "2024-10-23", name: "Ms. Priya R.", company: "Global Research Inst.", purpose: "Collaboration", forwardedBy: "Admin", note: "Priority check for physics dept." },
    { id: 5, date: "2024-10-20", name: "Smt. L. Reddy", company: "BioGen Systems", purpose: "Funding", forwardedBy: "Admin", note: "Potential sponsorship opportunity." },
]

export default function CollegeDashboard() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-serif font-bold text-primary">College Portal</h1>
                <p className="text-neutral-500">View and respond to forwarded industry leads.</p>
            </div>

            <div className="grid gap-6">
                {COLLEGE_ENTRIES.map((entry) => (
                    <Card key={entry.id} className="border-l-4 border-l-saffron">
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-xs font-bold text-saffron uppercase tracking-wider">New Lead</span>
                                        <span className="text-xs text-neutral-400">• {entry.date}</span>
                                    </div>
                                    <CardTitle className="text-xl">{entry.name}</CardTitle>
                                    <p className="text-neutral-600 font-medium">{entry.company}</p>
                                </div>
                                <Button size="sm" variant="outline" className="gap-2">
                                    <FaReply /> Respond
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-neutral-50 p-4 rounded-md space-y-3">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-neutral-500 block text-xs uppercase tracking-wide">Purpose</span>
                                        <span className="font-medium text-neutral-800">{entry.purpose}</span>
                                    </div>
                                    <div>
                                        <span className="text-neutral-500 block text-xs uppercase tracking-wide">Forwarded By</span>
                                        <span className="font-medium text-neutral-800">{entry.forwardedBy}</span>
                                    </div>
                                </div>
                                {entry.note && (
                                    <div className="pt-2 border-t border-neutral-200">
                                        <span className="text-neutral-500 block text-xs uppercase tracking-wide mb-1">Internal Note</span>
                                        <p className="text-neutral-700 italic">"{entry.note}"</p>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    )
}
