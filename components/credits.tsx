'use client'

import Link from 'next/link'
import { toast } from 'sonner'
import { AlertCircle, Check, Coins, ExternalLink, Sparkles } from 'lucide-react'
import { useAuth } from '@/lib/auth-context'
import { useAppConfig } from '@/lib/use-app-config'
import { CREDIT_PACKS, CreditPack, SUPPORT_URL } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function CreditBalance() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="glass-card flex items-center gap-2 rounded-xl px-3 py-2">
      <Coins className="h-4 w-4 text-primary" />
      <span className="text-sm font-medium text-foreground">
        Credits: <span className="text-primary">{user.credits}</span>
      </span>
    </div>
  )
}

interface CreditHeaderProps {
  showBuyButton?: boolean
}

export function CreditHeader({ showBuyButton = true }: CreditHeaderProps) {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="glass-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Coins className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-lg font-semibold text-foreground">Credits: {user.credits}</p>
          <p className="text-xs text-muted-foreground">Buy credits to start generating.</p>
        </div>
      </div>
      {showBuyButton && (
        <Link href="/credits">
          <Button className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
            <Sparkles className="mr-2 h-4 w-4" />
            Buy Credits
          </Button>
        </Link>
      )}
    </div>
  )
}

interface CreditPackCardProps {
  pack: CreditPack
  isPopular?: boolean
  disabled?: boolean
  onPurchase: (pack: CreditPack) => void
}

export function CreditPackCard({ pack, isPopular, disabled, onPurchase }: CreditPackCardProps) {
  const features = getPackFeatures(pack.id)

  return (
    <div
      className={cn(
        'glass-card glass-card-hover relative flex min-h-[310px] flex-col rounded-2xl p-6',
        isPopular && 'glow-accent ring-1 ring-primary/50'
      )}
    >
      {isPopular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
          Most Popular
        </div>
      )}

      <div className="mb-4">
        <h3 className="text-xl font-semibold text-foreground">{pack.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{pack.credits} credits</p>
      </div>

      <div className="mb-6">
        <span className="text-3xl font-semibold text-foreground">{pack.priceDisplay}</span>
        <span className="ml-1 text-sm text-muted-foreground">one-time</span>
      </div>

      <ul className="mb-6 flex-grow space-y-3">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
            <span className="text-sm text-muted-foreground">{feature}</span>
          </li>
        ))}
      </ul>

      <Button
        onClick={() => onPurchase(pack)}
        disabled={disabled}
        className={cn(
          'h-11 w-full rounded-xl',
          isPopular
            ? 'bg-primary text-primary-foreground hover:bg-primary/90'
            : 'bg-secondary text-foreground hover:bg-secondary/80'
        )}
      >
        Buy credits
      </Button>
    </div>
  )
}

function getPackFeatures(packId: string): string[] {
  switch (packId) {
    case 'starter':
      return ['10 credits', 'Good for first listings', 'One-time purchase', 'Credits never expire']
    case 'seller':
      return ['35 credits', 'Best for active sellers', 'VintedHelp and quick replies', 'Credits never expire']
    case 'brand':
      return ['100 credits', 'Best value', 'BrandBuilder and content plans', 'Credits never expire']
    default:
      return []
  }
}

interface CreditShopProps {
  onClose?: () => void
}

export function CreditShop({ onClose }: CreditShopProps) {
  const { user } = useAuth()
  const { config, routeAvailable } = useAppConfig()
  const stripeReady = routeAvailable && config.stripe.configured

  const handlePurchase = async (pack: CreditPack) => {
    if (!user) {
      toast.error('Please sign in to purchase credits')
      return
    }

    if (!stripeReady) {
      toast.error(config.stripe.message)
      return
    }

    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packId: pack.id, userId: user.id }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || 'Unable to start checkout')
      }

      window.location.href = data.url
      onClose?.()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Unable to start checkout')
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <p className="mb-2 text-xs uppercase tracking-[0.26em] text-primary/80">Credit Shop</p>
        <h2 className="text-2xl font-semibold text-foreground">Buy Credits</h2>
        <p className="mt-2 text-sm text-muted-foreground">Choose a pack to unlock AI generation.</p>
      </div>

      {!stripeReady && (
        <SetupWarning message={config.stripe.message || 'Payments are not active yet.'} />
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {CREDIT_PACKS.map((pack, index) => (
          <CreditPackCard
            key={pack.id}
            pack={pack}
            isPopular={index === 1}
            disabled={!stripeReady}
            onPurchase={handlePurchase}
          />
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Secure payment powered by Stripe. Credits are added after successful webhook processing.
      </p>
    </div>
  )
}

function SetupWarning({ message }: { message: string }) {
  return (
    <div className="glass-card flex items-start gap-3 rounded-2xl border-amber-300/20 bg-amber-400/5 p-4">
      <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-200" />
      <p className="text-sm text-amber-50/80">{message}</p>
    </div>
  )
}

export function SupportCard() {
  return (
    <div className="glass-card rounded-2xl p-6">
      <h3 className="mb-2 text-lg font-semibold text-foreground">Need help?</h3>
      <p className="mb-4 text-sm text-muted-foreground">
        Join our Discord for questions, support and updates.
      </p>
      <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
        <Button variant="outline" className="w-full rounded-xl border-border/50">
          Join Discord
          <ExternalLink className="ml-2 h-4 w-4" />
        </Button>
      </a>
    </div>
  )
}
