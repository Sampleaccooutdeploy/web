"use client"

import * as React from "react"
import { FaTimes } from "react-icons/fa"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface TagInputProps extends React.HTMLAttributes<HTMLDivElement> {
    placeholder?: string
    tags: string[]
    setTags: (tags: string[]) => void
}

export function TagInput({ placeholder, tags, setTags, className, ...props }: TagInputProps) {
    const [inputValue, setInputValue] = React.useState("")

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            addTag()
        } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
            removeTag(tags.length - 1)
        }
    }

    const addTag = () => {
        const trimmed = inputValue.trim().replace(/,/g, "")
        if (trimmed && !tags.includes(trimmed)) {
            // Basic email validation could go here if selected
            setTags([...tags, trimmed])
        }
        setInputValue("")
    }

    const removeTag = (index: number) => {
        setTags(tags.filter((_, i) => i !== index))
    }

    return (
        <div className={cn("flex flex-wrap items-center gap-2 p-2 border border-neutral-200 rounded-md bg-white focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2", className)} {...props}>
            {tags.map((tag, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1 bg-neutral-100 text-neutral-800 hover:bg-neutral-200">
                    {tag}
                    <button onClick={() => removeTag(index)} className="outline-none focus:text-red-500">
                        <FaTimes className="w-3 h-3 text-neutral-500 hover:text-red-500" />
                    </button>
                </Badge>
            ))}
            <input
                className="flex-1 bg-transparent outline-none min-w-[120px] text-sm"
                placeholder={tags.length === 0 ? placeholder : ""}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={addTag}
            />
        </div>
    )
}
