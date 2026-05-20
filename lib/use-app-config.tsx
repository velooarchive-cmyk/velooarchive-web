'use client'

import { useEffect, useState } from 'react'
import { AppConfigStatus } from './types'

const fallbackConfig: AppConfigStatus = {
  openai: {
    configured: false,
    missing: ['OPENAI_API_KEY'],
    message: 'AI generation is not active yet. Add your OpenAI API key in environment variables.',
  },
  stripe: {
    configured: false,
    missing: ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET'],
    message: 'Payments are not active yet. Add your Stripe keys in environment variables.',
  },
  supabase: {
    configured: false,
    missing: [
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'SUPABASE_SERVICE_ROLE_KEY',
    ],
    message: 'Authentication and saved chats are not active yet. Add Supabase environment variables.',
  },
}

export function useAppConfig() {
  const [config, setConfig] = useState<AppConfigStatus>(fallbackConfig)
  const [isLoading, setIsLoading] = useState(true)
  const [routeAvailable, setRouteAvailable] = useState(true)

  useEffect(() => {
    let active = true

    async function loadConfig() {
      try {
        const response = await fetch('/api/config', { cache: 'no-store' })

        if (!response.ok) {
          throw new Error('Config route unavailable')
        }

        const data = (await response.json()) as AppConfigStatus

        if (active) {
          setConfig(data)
          setRouteAvailable(true)
        }
      } catch {
        if (active) {
          setRouteAvailable(false)
          setConfig(fallbackConfig)
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadConfig()

    return () => {
      active = false
    }
  }, [])

  return { config, isLoading, routeAvailable }
}
