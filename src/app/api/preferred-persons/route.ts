import { createClient, checkAuth } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET: List all preferred persons (Admin view - includes status)
export async function GET() {
    const supabase = await createClient()

    // Check authentication
    const user = await checkAuth()
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { data, error } = await supabase
        .from('preferred_persons')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}

// POST: Add a new preferred person
export async function POST(request: Request) {
    const supabase = await createClient()

    // Check authentication
    const user = await checkAuth()
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, email } = await request.json()

    if (!name || !email) {
        return NextResponse.json({ error: "Name and email are required" }, { status: 400 })
    }

    const { data, error } = await supabase
        .from('preferred_persons')
        .insert([{ name, email }])
        .select()
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}
