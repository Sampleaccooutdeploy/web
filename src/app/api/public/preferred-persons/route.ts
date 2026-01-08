import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET: List active preferred persons (Public view)
export async function GET() {
    const supabase = await createClient()

    const { data, error } = await supabase
        .from('preferred_persons')
        .select('id, name, email')
        .eq('status', 'active')
        .order('name', { ascending: true })

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
}
