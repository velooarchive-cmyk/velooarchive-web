import { NextRequest, NextResponse } from 'next/server'
import { checkAppConfig, createStripeCheckoutSession } from '@/lib/api'

export async function POST(request: NextRequest) {
  const config = checkAppConfig()

  if (!config.stripe.configured) {
    return NextResponse.json({ error: config.stripe.message }, { status: 503 })
  }

  try {
    const body = await request.json()
    const packId = String(body.packId || '')
    const userId = String(body.userId || '')
    const origin = request.headers.get('origin') || undefined

    if (!userId) {
      return NextResponse.json({ error: 'Login required.' }, { status: 401 })
    }

    const url = await createStripeCheckoutSession(packId, userId, origin)

    return NextResponse.json({ url })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Stripe checkout failed.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
