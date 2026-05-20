import { NextRequest, NextResponse } from 'next/server'
import { checkAppConfig } from '@/lib/api'

export async function POST(_request: NextRequest) {
  const config = checkAppConfig()

  if (!config.stripe.configured) {
    return NextResponse.json({ error: config.stripe.message }, { status: 503 })
  }

  return NextResponse.json({
    received: true,
    note: 'Stripe webhook placeholder. Connect signature verification and Supabase credit updates before production.',
  })
}
