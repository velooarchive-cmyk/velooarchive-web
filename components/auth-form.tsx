'use client'

import { useState } from 'react'
import { AlertCircle, ArrowRight, KeyRound, Loader2, Lock, Mail, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/lib/auth-context'
import { useAppConfig } from '@/lib/use-app-config'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

interface AuthFormProps {
  onSuccess?: () => void
}

export function AuthForm({ onSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { signIn, signUp } = useAuth()
  const { config } = useAppConfig()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!email || !password) {
      toast.error('Please fill in all fields')
      return
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }

    setIsSubmitting(true)

    try {
      if (mode === 'signup') {
        const success = await signUp(email, password)

        if (success) {
          toast.success('Account created. Credits: 0')
          onSuccess?.()
        } else {
          toast.error('Email already exists. Try signing in.')
        }
      } else {
        const success = await signIn(email, password)

        if (success) {
          toast.success('Welcome back.')
          onSuccess?.()
        } else {
          toast.error('Invalid email or password')
        }
      }
    } catch {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleProvider = (provider: string) => {
    toast.info(`${provider} sign-in needs Supabase OAuth configuration.`)
  }

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-10 rounded-full bg-primary/10 blur-3xl" />

      <div className="glass-card relative overflow-hidden rounded-[2rem] p-8 shadow-2xl">
        <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <p className="mb-2 text-xs uppercase tracking-[0.28em] text-primary/80">VELOOARCHIVE</p>
          <h1 className="text-3xl font-semibold text-foreground">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Open your premium AI workspace. New accounts start with Credits: 0.
          </p>
        </div>

        {!config.supabase.configured && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-300/20 bg-amber-400/5 p-4">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-200" />
            <p className="text-xs leading-relaxed text-amber-50/80">{config.supabase.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-12 rounded-2xl border-white/10 bg-white/[0.04] pl-11 text-foreground placeholder:text-muted-foreground focus:border-primary/50"
              disabled={isSubmitting}
            />
          </div>

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-12 rounded-2xl border-white/10 bg-white/[0.04] pl-11 text-foreground placeholder:text-muted-foreground focus:border-primary/50"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => handleProvider('Magic link')}
              className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <KeyRound className="h-3.5 w-3.5" />
              Magic link
            </button>
            <button
              type="button"
              onClick={() => toast.info('Password reset needs Supabase configuration.')}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              Forgot password?
            </button>
          </div>

          <Button
            type="submit"
            className="magnetic-button h-12 w-full rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                {mode === 'signin' ? 'Sign in' : 'Create account'}
                <ArrowRight className="ml-2 h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <div className="grid gap-2">
          {['Continue with Google', 'Continue with Apple', 'Continue with Discord'].map((label) => (
            <Button
              key={label}
              type="button"
              variant="secondary"
              onClick={() => handleProvider(label.replace('Continue with ', ''))}
              className="h-11 rounded-2xl border border-white/10 bg-white/[0.04] text-foreground hover:bg-white/[0.07]"
            >
              {label}
            </Button>
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            {mode === 'signin' ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
              className="font-medium text-primary hover:underline"
              disabled={isSubmitting}
            >
              {mode === 'signin' ? 'Sign up' : 'Sign in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
