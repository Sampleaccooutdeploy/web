import { VisitorForm } from "@/components/visitor-form";
import Link from "next/link";
import { FaChevronLeft } from "react-icons/fa";

export default function NewVisitorPage() {
    return (
        <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto mb-8">
                <Link
                    href="/"
                    className="inline-flex items-center text-sm font-medium text-neutral-500 hover:text-primary transition-colors"
                >
                    <FaChevronLeft className="mr-1 w-3 h-3" /> Back to Home
                </Link>
            </div>

            <div className="flex justify-center w-full">
                <VisitorForm />
            </div>
        </div>
    )
}
