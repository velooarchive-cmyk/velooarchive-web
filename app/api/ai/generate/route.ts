import { NextRequest, NextResponse } from 'next/server'
import { checkAppConfig, generateAIResponse } from '@/lib/api'
import { Category } from '@/lib/types'

export async function POST(request: NextRequest) {
  const config = checkAppConfig()

  if (!config.openai.configured) {
    return NextResponse.json({ error: config.openai.message }, { status: 503 })
  }

  try {
    const body = await request.json()
    const category = body.category as Category
    const toolId = String(body.toolId || 'short-message')
    const input = String(body.input || '').trim()
    const userCredits = Number(body.userCredits || 0)
    const creditCost = Number(body.creditCost || 0)

    if (!body.userId) {
      return NextResponse.json({ error: 'Login required.' }, { status: 401 })
    }

    if (!input) {
      return NextResponse.json({ error: 'Please enter a request.' }, { status: 400 })
    }

    if (category !== 'vintedhelp' && category !== 'brandbuilder') {
      return NextResponse.json({ error: 'Choose VintedHelp or BrandBuilder first.' }, { status: 400 })
    }

    if (userCredits < creditCost) {
      return NextResponse.json({ error: 'Buy credits to start generating.' }, { status: 402 })
    }

    const output = await generateAIResponse(category, toolId, input)

    return NextResponse.json({ output })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'AI generation failed.'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
