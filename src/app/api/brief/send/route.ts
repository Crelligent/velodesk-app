import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { sendBriefForUser } from '@/lib/weekly-brief'

export async function POST() {
    try {
        const supabase = await createClient()
        const {
            data: { user },
        } = await supabase.auth.getUser()

        if (!user?.email) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const displayName =
            (user.user_metadata?.full_name as string) ||
            (user.user_metadata?.name as string) ||
            user.email.split('@')[0]

        const res = await sendBriefForUser(createAdminClient(), user.id, user.email, displayName)
        if (!res.sent) {
            return NextResponse.json(
                { error: res.error || 'Could not send CEO Brief right now.' },
                { status: 400 }
            )
        }

        return NextResponse.json({ ok: true })
    } catch (error) {
        console.error('Weekly brief send error:', error)
        return NextResponse.json({ error: 'Failed to send brief' }, { status: 500 })
    }
}
