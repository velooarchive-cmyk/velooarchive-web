import {
  AppConfigStatus,
  CATEGORY_LABELS,
  Category,
  CREDIT_PACKS,
  SavedChat,
} from './types'

const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'

function sectionStatus(keys: string[], env: NodeJS.ProcessEnv): { configured: boolean; missing: string[] } {
  const missing = keys.filter((key) => !env[key])
  return {
    configured: missing.length === 0,
    missing,
  }
}

export function checkAppConfig(env: NodeJS.ProcessEnv = process.env): AppConfigStatus {
  const openai = sectionStatus(['OPENAI_API_KEY'], env)
  const stripe = sectionStatus(['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'], env)
  const supabase = sectionStatus(
    ['NEXT_PUBLIC_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
    env
  )

  return {
    openai: {
      ...openai,
      message: openai.configured
        ? undefined
        : 'AI generation is not active yet. Add your OpenAI API key in environment variables.',
    },
    stripe: {
      ...stripe,
      message: stripe.configured
        ? undefined
        : 'Payments are not active yet. Add your Stripe keys in environment variables.',
    },
    supabase: {
      ...supabase,
      message: supabase.configured
        ? undefined
        : 'Authentication and saved chats are not active yet. Add Supabase environment variables.',
    },
  }
}

export function getUserFromEmail(email: string) {
  const [localPart] = email.split('@')
  const firstSegment = localPart.split(/[._-]/).filter(Boolean)[0] || 'User'
  const name = firstSegment.charAt(0).toUpperCase() + firstSegment.slice(1).toLowerCase()

  return {
    id: `local-${email.toLowerCase()}`,
    email: email.toLowerCase(),
    name,
    credits: 0,
  }
}

export async function getUserCredits(_userId: string): Promise<number> {
  return 0
}

export async function deductCredits(_userId: string, currentCredits: number, amount: number): Promise<number> {
  if (currentCredits < amount) {
    throw new Error('Not enough credits')
  }

  return Number((currentCredits - amount).toFixed(2))
}

export async function createNewChat(userId: string, category: Category): Promise<SavedChat> {
  const now = new Date()

  return {
    id: crypto.randomUUID(),
    userId,
    title: `New ${CATEGORY_LABELS[category]} chat`,
    category,
    toolId: 'short-message',
    toolName: 'Short message',
    creditsSpent: 0,
    messages: [],
    createdAt: now,
    updatedAt: now,
  }
}

export async function saveChatMessage(chat: SavedChat): Promise<SavedChat> {
  return {
    ...chat,
    updatedAt: new Date(),
  }
}

export async function getSavedChats(_userId: string): Promise<SavedChat[]> {
  return []
}

export async function deleteChat(_chatId: string): Promise<boolean> {
  return true
}

export async function generateAIResponse(
  category: Category,
  toolType: string,
  userInput: string
): Promise<string> {
  const config = checkAppConfig()

  if (!config.openai.configured) {
    throw new Error(config.openai.message)
  }

  const systemPrompt =
    category === 'vintedhelp'
      ? 'You are VELOOARCHIVE VintedHelp. Create concise, useful, polished Vinted selling help. Keep replies practical and ready to copy.'
      : 'You are VELOOARCHIVE BrandBuilder. Create premium, modern brand strategy and content for small brands and creators. Keep replies elegant and actionable.'

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Tool or intent: ${toolType}\n\nUser request:\n${userInput}`,
        },
      ],
      temperature: 0.75,
    }),
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || 'AI generation failed')
  }

  const data = await response.json()
  const content = data?.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('AI returned an empty response')
  }

  return content
}

export async function createStripeCheckoutSession(
  packId: string,
  userId: string,
  origin = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
): Promise<string> {
  const config = checkAppConfig()

  if (!config.stripe.configured) {
    throw new Error(config.stripe.message)
  }

  const pack = CREDIT_PACKS.find((item) => item.id === packId)

  if (!pack) {
    throw new Error('Unknown credit pack')
  }

  const body = new URLSearchParams({
    mode: 'payment',
    success_url: `${origin}/credits?success=true`,
    cancel_url: `${origin}/credits?canceled=true`,
    'metadata[userId]': userId,
    'metadata[packId]': pack.id,
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'eur',
    'line_items[0][price_data][unit_amount]': String(pack.price),
    'line_items[0][price_data][product_data][name]': `${pack.name} - ${pack.credits} VELOOARCHIVE credits`,
  })

  const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  })

  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || 'Stripe checkout failed')
  }

  const session = await response.json()

  if (!session?.url) {
    throw new Error('Stripe did not return a checkout URL')
  }

  return session.url
}
