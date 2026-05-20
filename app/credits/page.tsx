'use client'

import { AuthProvider } from '@/lib/auth-context'
import { useAuth } from '@/lib/auth-context'
import { CreditShop, SupportCard } from '@/components/credits'
import Link from 'next/link'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'

function CreditsPageContent() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold text-foreground tracking-tight">VELOOARCHIVE</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" className="rounded-xl">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Workspace
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {!user && (
            <div className="glass-card rounded-2xl p-6 text-center">
              <h2 className="text-xl font-semibold text-foreground mb-2">Sign in required</h2>
              <p className="text-muted-foreground mb-4">Please sign in to purchase credits</p>
              <Link href="/">
                <Button className="rounded-xl bg-primary hover:bg-primary/90">
                  Sign In
                </Button>
              </Link>
            </div>
          )}

          {user && (
            <>
              <div className="glass-card rounded-2xl p-6 text-center">
                <p className="text-muted-foreground mb-1">Your current balance</p>
                <p className="text-4xl font-bold text-foreground">Credits: {user.credits}</p>
              </div>

              <CreditShop />

              <div className="max-w-sm mx-auto">
                <SupportCard />
              </div>
            </>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/30 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-muted-foreground">
            VELOOARCHIVE is independent and not affiliated with Vinted.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function CreditsPage() {
  return (
    <AuthProvider>
      <CreditsPageContent />
    </AuthProvider>
  )
}
