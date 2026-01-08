import { createClient, checkAuth } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// PUT: Update a preferred person
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient()

    // Check authentication
    const user = await checkAuth()
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { name, email, status } = await request.json()

    const { data, error } = await supabase
        .from('preferred_persons')
        .update({ name, email, status })
        .eq('id', id)
        .select()
        .single()

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}

// DELETE: Delete a preferred person
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient()

    // Check authentication
    const user = await checkAuth()
    if (!user) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const { error } = await supabase
        .from('preferred_persons')
        .delete()
        .eq('id', id)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })
}
