'use client'

import { useAuth } from '@/lib/auth-context'
import { useChats } from '@/lib/chat-context'
import { Category, VINTED_TOOLS, BRAND_TOOLS } from '@/lib/types'
import { CreditBalance, SupportCard } from '@/components/credits'
import { RecentChatsPreview } from '@/components/chat-history'
import Link from 'next/link'
import { 
  Coins, 
  ShoppingBag, 
  Palette, 
  Sparkles, 
  ArrowRight,
  LogOut,
  History,
  ExternalLink
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface DashboardProps {
  onStartWorkspace: (category?: Category) => void
  onViewHistory?: () => void
}

export function Dashboard({ onStartWorkspace, onViewHistory }: DashboardProps) {
  const { user, signOut } = useAuth()
  const { chats } = useChats()

  if (!user) return null

  const totalCreditsSpent = chats.reduce((sum, chat) => sum + chat.creditsSpent, 0)

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground mb-1">
            Welcome back
          </h1>
          <p className="text-muted-foreground text-sm">
            {user.email}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CreditBalance />
          <Button 
            variant="ghost" 
            size="sm"
            onClick={signOut}
            className="rounded-xl text-muted-foreground hover:text-foreground"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3">
            <Coins className="w-5 h-5 text-primary" />
          </div>
          <p className="text-2xl font-semibold text-foreground">{user.credits}</p>
          <p className="text-sm text-muted-foreground">Credits available</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-3">
            <History className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold text-foreground">{chats.length}</p>
          <p className="text-sm text-muted-foreground">Saved chats</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-3">
            <Sparkles className="w-5 h-5 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold text-foreground">{totalCreditsSpent}</p>
          <p className="text-sm text-muted-foreground">Credits used</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-lg font-medium text-foreground">Quick actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <QuickActionCard
            title="VintedHelp"
            description="Create listings, reply to buyers, optimize your profile"
            icon={ShoppingBag}
            toolCount={VINTED_TOOLS.length}
            color="blue"
            onClick={() => onStartWorkspace('vintedhelp')}
          />
          <QuickActionCard
            title="BrandBuilder"
            description="Build your brand identity with AI assistance"
            icon={Palette}
            toolCount={BRAND_TOOLS.length}
            color="purple"
            onClick={() => onStartWorkspace('brandbuilder')}
          />
        </div>
      </div>

      {/* Recent Chats */}
      <RecentChatsPreview
        limit={3}
        onViewAll={onViewHistory}
      />

      {/* Buy Credits CTA */}
      <div className="glass-card rounded-2xl p-6 glow-accent">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-1">
              Need more credits?
            </h3>
            <p className="text-sm text-muted-foreground">
              Purchase credit packs to unlock unlimited AI generations
            </p>
          </div>
          <Link href="/credits">
            <Button className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground whitespace-nowrap">
              Buy Credits
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Support Card */}
      <SupportCard />
    </div>
  )
}

interface QuickActionCardProps {
  title: string
  description: string
  icon: React.ComponentType<{ className?: string }>
  toolCount: number
  color: 'blue' | 'purple'
  onClick: () => void
}

function QuickActionCard({ title, description, icon: Icon, toolCount, color, onClick }: QuickActionCardProps) {
  return (
    <button
      onClick={onClick}
      className="glass-card glass-card-hover rounded-2xl p-6 text-left w-full group"
    >
      <div className={cn(
        'w-12 h-12 rounded-xl flex items-center justify-center mb-4',
        color === 'blue' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
      )}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
        {title}
      </h3>
      <p className="text-sm text-muted-foreground mb-3">
        {description}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          {toolCount} tools available
        </span>
        <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
      </div>
    </button>
  )
}
