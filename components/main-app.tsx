'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'
import {
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Coins,
  CreditCard,
  ExternalLink,
  History,
  LifeBuoy,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Palette,
  Plus,
  Search,
  Send,
  Settings,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { AuthForm } from '@/components/auth-form'
import { CreditBalance, CreditShop, SupportCard } from '@/components/credits'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAuth } from '@/lib/auth-context'
import { groupChatsByDate, useChats } from '@/lib/chat-context'
import { useAppConfig } from '@/lib/use-app-config'
import {
  ALL_TOOLS,
  BRAND_TOOLS,
  CATEGORY_LABELS,
  CATEGORY_PLACEHOLDERS,
  Category,
  ChatMessage,
  SavedChat,
  SHORT_MESSAGE_COST,
  SUPPORT_URL,
  Tool,
  VINTED_TOOLS,
} from '@/lib/types'
import { cn } from '@/lib/utils'

type View = 'workspace' | 'saved' | 'shop' | 'settings'

const viewTitles: Record<View, string> = {
  workspace: 'New Chat',
  saved: 'Saved Chats',
  shop: 'Credit Shop',
  settings: 'Settings',
}

export function MainApp() {
  const { user, isLoading, signOut, deductCredits } = useAuth()
  const { chats, upsertChat, deleteChat } = useChats()
  const { config, routeAvailable } = useAppConfig()
  const [view, setView] = useState<View>('workspace')
  const [category, setCategory] = useState<Category | null>(null)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [activeChat, setActiveChat] = useState<SavedChat | null>(null)
  const [input, setInput] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [showTools, setShowTools] = useState(true)
  const [savedDrawerOpen, setSavedDrawerOpen] = useState(false)

  if (isLoading) {
    return <LoadingScreen />
  }

  if (!user) {
    return (
      <PremiumFrame>
        <div className="flex min-h-screen flex-col">
          <header className="relative z-10 flex h-20 items-center justify-center px-6 sm:justify-start">
            <BrandMark />
          </header>
          <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8">
            <AuthForm />
          </main>
          <Footer />
        </div>
      </PremiumFrame>
    )
  }

  const currentMessages = activeChat?.messages || []
  const lockedCategory = currentMessages.length > 0
  const availableTools = category === 'vintedhelp' ? VINTED_TOOLS : category === 'brandbuilder' ? BRAND_TOOLS : []
  const currentCost = selectedTool?.creditCost ?? SHORT_MESSAGE_COST
  const canGenerate =
    Boolean(input.trim()) &&
    Boolean(category) &&
    !isGenerating &&
    routeAvailable &&
    config.openai.configured &&
    user.credits >= currentCost

  const startNewChat = (nextCategory?: Category) => {
    setActiveChat(null)
    setCategory(nextCategory || null)
    setSelectedTool(null)
    setInput('')
    setShowTools(true)
    setView('workspace')
    setSavedDrawerOpen(false)
  }

  const continueChat = (chat: SavedChat) => {
    setActiveChat(chat)
    setCategory(chat.category)
    setSelectedTool(ALL_TOOLS.find((tool) => tool.id === chat.toolId) || null)
    setInput('')
    setView('workspace')
    setSavedDrawerOpen(false)
  }

  const handleCategorySelect = (nextCategory: Category) => {
    if (lockedCategory) {
      toast.info('Start a new chat to change category.')
      return
    }

    setCategory(nextCategory)
    setSelectedTool(null)
    setShowTools(true)
  }

  const handleGenerate = async () => {
    if (!user) {
      toast.error('Login required.')
      return
    }

    if (!category) {
      toast.error('Choose VintedHelp or BrandBuilder first.')
      return
    }

    if (!routeAvailable) {
      toast.error('Backend API route is not available yet.')
      return
    }

    if (!config.openai.configured) {
      toast.error(config.openai.message)
      return
    }

    if (user.credits < currentCost) {
      toast.error('Buy credits to start generating.')
      setView('shop')
      return
    }

    const cleanInput = input.trim()

    if (!cleanInput) {
      toast.error('Please enter your request.')
      return
    }

    setIsGenerating(true)

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          userCredits: user.credits,
          category,
          toolId: selectedTool?.id || 'short-message',
          creditCost: currentCost,
          input: cleanInput,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data?.error || 'Generation failed.')
      }

      const now = new Date()
      const userMessage: ChatMessage = {
        role: 'user',
        content: cleanInput,
        timestamp: now,
      }
      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.output,
        timestamp: new Date(),
      }
      const nextMessages = [...currentMessages, userMessage, assistantMessage]
      const title =
        activeChat?.title ||
        selectedTool?.name ||
        cleanInput
          .split(/\s+/)
          .slice(0, 6)
          .join(' ')
      const nextChat: SavedChat = {
        id: activeChat?.id || crypto.randomUUID(),
        userId: user.id,
        title,
        category,
        toolId: selectedTool?.id || 'short-message',
        toolName: selectedTool?.name || 'Short message',
        creditsSpent: Number(((activeChat?.creditsSpent || 0) + currentCost).toFixed(2)),
        messages: nextMessages,
        createdAt: activeChat?.createdAt || now,
        updatedAt: new Date(),
      }

      const deducted = deductCredits(currentCost)

      if (!deducted) {
        throw new Error('Could not deduct credits.')
      }

      upsertChat(nextChat)
      setActiveChat(nextChat)
      setInput('')
      toast.success(`${currentCost} credit${currentCost === 1 ? '' : 's'} used.`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Generation failed.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <PremiumFrame>
      <div className="relative z-10 min-h-screen">
        <DesktopSidebar
          activeView={view}
          onViewChange={setView}
          onNewChat={() => startNewChat()}
          onCategoryStart={startNewChat}
        />

        <main className="min-h-screen pb-24 md:pl-72 md:pb-0">
          <TopBar
            title={viewTitles[view]}
            userName={user.name}
            onSignOut={signOut}
            onOpenShop={() => setView('shop')}
            onOpenSaved={() => setSavedDrawerOpen(true)}
          />

          <div className="mx-auto max-w-6xl px-4 pb-10 pt-4 sm:px-6 lg:px-8">
            <SetupWarnings routeAvailable={routeAvailable} config={config} />

            <AnimatePresence mode="wait">
              {view === 'workspace' && (
                <motion.div
                  key="workspace"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <WorkspaceView
                    userName={user.name}
                    credits={user.credits}
                    category={category}
                    lockedCategory={lockedCategory}
                    selectedTool={selectedTool}
                    availableTools={availableTools}
                    messages={currentMessages}
                    input={input}
                    showTools={showTools}
                    currentCost={currentCost}
                    canGenerate={canGenerate}
                    isGenerating={isGenerating}
                    configMessage={!config.openai.configured ? config.openai.message : undefined}
                    onCategorySelect={handleCategorySelect}
                    onToolSelect={setSelectedTool}
                    onInputChange={setInput}
                    onToggleTools={() => setShowTools((current) => !current)}
                    onGenerate={handleGenerate}
                    onOpenShop={() => setView('shop')}
                    onNewChat={() => startNewChat()}
                  />
                </motion.div>
              )}

              {view === 'saved' && (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <SavedChatsPanel chats={chats} onSelect={continueChat} onDelete={deleteChat} />
                </motion.div>
              )}

              {view === 'shop' && (
                <motion.div
                  key="shop"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="space-y-6">
                    <div className="glass-card rounded-2xl p-5">
                      <CreditBalance />
                    </div>
                    <CreditShop />
                  </div>
                </motion.div>
              )}

              {view === 'settings' && (
                <motion.div
                  key="settings"
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  <SettingsPanel onSignOut={signOut} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>

        <MobileBottomNav activeView={view} onViewChange={setView} onNewChat={() => startNewChat()} />

        <AnimatePresence>
          {savedDrawerOpen && (
            <MobileSavedDrawer
              chats={chats}
              onClose={() => setSavedDrawerOpen(false)}
              onSelect={continueChat}
              onDelete={deleteChat}
            />
          )}
        </AnimatePresence>

        <Footer />
      </div>
    </PremiumFrame>
  )
}

function PremiumFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="premium-shell min-h-screen bg-background text-foreground">
      <div className="liquid-field liquid-field-a" />
      <div className="liquid-field liquid-field-b" />
      <div className="noise-overlay" />
      {children}
    </div>
  )
}

function LoadingScreen() {
  return (
    <PremiumFrame>
      <div className="relative z-10 flex min-h-screen items-center justify-center">
        <div className="glass-card flex h-16 w-16 items-center justify-center rounded-3xl">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      </div>
    </PremiumFrame>
  )
}

function BrandMark() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
        <Sparkles className="h-4 w-4 text-primary" />
      </div>
      <span className="text-sm font-semibold tracking-[0.24em] text-foreground">VELOOARCHIVE</span>
    </Link>
  )
}

function DesktopSidebar({
  activeView,
  onViewChange,
  onNewChat,
  onCategoryStart,
}: {
  activeView: View
  onViewChange: (view: View) => void
  onNewChat: () => void
  onCategoryStart: (category: Category) => void
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 bg-black/20 p-4 backdrop-blur-2xl md:flex md:flex-col">
      <BrandMark />

      <Button onClick={onNewChat} className="magnetic-button mt-8 h-12 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90">
        <Plus className="mr-2 h-4 w-4" />
        New Chat
      </Button>

      <nav className="mt-6 space-y-2">
        <SidebarButton active={activeView === 'saved'} icon={History} label="Saved Chats" onClick={() => onViewChange('saved')} />
        <SidebarButton icon={ShoppingBag} label="VintedHelp" onClick={() => onCategoryStart('vintedhelp')} />
        <SidebarButton icon={Palette} label="BrandBuilder" onClick={() => onCategoryStart('brandbuilder')} />
        <SidebarButton active={activeView === 'shop'} icon={CreditCard} label="Credit Shop" onClick={() => onViewChange('shop')} />
        <SidebarButton active={activeView === 'settings'} icon={Settings} label="Settings" onClick={() => onViewChange('settings')} />
      </nav>

      <div className="mt-auto space-y-3">
        <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
          <SidebarButton icon={LifeBuoy} label="Support" onClick={() => undefined} />
        </a>
        <p className="px-2 text-[11px] leading-relaxed text-muted-foreground">
          VELOOARCHIVE is independent and not affiliated with Vinted.
        </p>
      </div>
    </aside>
  )
}

function SidebarButton({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active?: boolean
  icon: React.ComponentType<{ className?: string }>
  label: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm transition-all',
        active
          ? 'border border-primary/30 bg-primary/10 text-primary shadow-[0_0_32px_rgba(145,199,255,0.13)]'
          : 'text-muted-foreground hover:bg-white/[0.04] hover:text-foreground'
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  )
}

function TopBar({
  title,
  userName,
  onSignOut,
  onOpenShop,
  onOpenSaved,
}: {
  title: string
  userName: string
  onSignOut: () => void
  onOpenShop: () => void
  onOpenSaved: () => void
}) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-background/65 px-4 backdrop-blur-2xl sm:px-6 lg:px-8">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-muted-foreground">{title}</p>
          <h1 className="mt-1 max-w-[210px] text-lg font-semibold text-foreground sm:max-w-none sm:text-2xl">
            Herzlich Willkommen, {userName}
          </h1>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <CreditBalance />
          <Button onClick={onOpenShop} className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
            Buy Credits
          </Button>
          <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" className="rounded-xl border-white/10 bg-white/[0.03]">
              Support
              <ExternalLink className="ml-2 h-4 w-4" />
            </Button>
          </a>
          <Button variant="ghost" size="icon" onClick={onSignOut} className="rounded-xl text-muted-foreground hover:text-foreground">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <CreditBalance />
          <Button variant="ghost" size="icon" onClick={onOpenSaved} className="rounded-xl">
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}

function SetupWarnings({
  routeAvailable,
  config,
}: {
  routeAvailable: boolean
  config: ReturnType<typeof useAppConfig>['config']
}) {
  const warnings = [
    !routeAvailable ? 'Backend API route is not available yet. Check the app/api routes before generating.' : undefined,
    config.openai.configured ? undefined : config.openai.message,
    config.stripe.configured ? undefined : config.stripe.message,
    config.supabase.configured ? undefined : config.supabase.message,
  ].filter(Boolean) as string[]

  if (!warnings.length) return null

  return (
    <div className="mb-5 grid gap-3">
      {warnings.map((warning) => (
        <div key={warning} className="glass-card flex items-start gap-3 rounded-2xl border-amber-300/20 bg-amber-400/5 p-4">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-200" />
          <p className="text-sm text-amber-50/80">{warning}</p>
        </div>
      ))}
    </div>
  )
}

function WorkspaceView({
  userName,
  credits,
  category,
  lockedCategory,
  selectedTool,
  availableTools,
  messages,
  input,
  showTools,
  currentCost,
  canGenerate,
  isGenerating,
  configMessage,
  onCategorySelect,
  onToolSelect,
  onInputChange,
  onToggleTools,
  onGenerate,
  onOpenShop,
  onNewChat,
}: {
  userName: string
  credits: number
  category: Category | null
  lockedCategory: boolean
  selectedTool: Tool | null
  availableTools: Tool[]
  messages: ChatMessage[]
  input: string
  showTools: boolean
  currentCost: number
  canGenerate: boolean
  isGenerating: boolean
  configMessage?: string
  onCategorySelect: (category: Category) => void
  onToolSelect: (tool: Tool | null) => void
  onInputChange: (value: string) => void
  onToggleTools: () => void
  onGenerate: () => void
  onOpenShop: () => void
  onNewChat: () => void
}) {
  const placeholder = category ? selectedTool?.placeholder || CATEGORY_PLACEHOLDERS[category] : 'Choose VintedHelp or BrandBuilder...'
  const insufficientCredits = credits < currentCost

  return (
    <div className="mx-auto flex min-h-[calc(100vh-7rem)] max-w-4xl flex-col justify-start gap-5 md:justify-center md:gap-6">
      {messages.length === 0 ? (
        <div className="pt-4 text-center md:pt-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <p className="mb-3 text-xs uppercase tracking-[0.3em] text-primary/80">AI Workspace</p>
            <h2 className="text-balance text-3xl font-semibold tracking-normal text-foreground sm:text-5xl">
              Herzlich Willkommen, {userName}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
              Write better listings, reply faster and build a sharper brand voice.
            </p>
          </motion.div>
        </div>
      ) : (
        <ChatMessages messages={messages} />
      )}

      <div className="glass-card composer-glow sticky bottom-24 z-10 rounded-[2rem] p-4 md:static sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CategoryPills category={category} locked={lockedCategory} onSelect={onCategorySelect} />
          <Button
            type="button"
            variant="outline"
            onClick={onToggleTools}
            disabled={!category}
            className="rounded-2xl border-white/10 bg-white/[0.03]"
          >
            Choose help
            <ChevronDown className={cn('ml-2 h-4 w-4 transition-transform', showTools && 'rotate-180')} />
          </Button>
        </div>

        <AnimatePresence initial={false}>
          {showTools && category && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4 overflow-hidden"
            >
              <div className="flex gap-2 overflow-x-auto pb-2">
                <ToolChip
                  active={!selectedTool}
                  label="Free text"
                  cost={SHORT_MESSAGE_COST}
                  onClick={() => onToolSelect(null)}
                />
                {availableTools.map((tool) => (
                  <ToolChip
                    key={tool.id}
                    active={selectedTool?.id === tool.id}
                    label={tool.name}
                    cost={tool.creditCost}
                    onClick={() => onToolSelect(tool)}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Textarea
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder={placeholder}
          disabled={isGenerating || !category}
          className="min-h-[150px] resize-none rounded-[1.5rem] border-white/10 bg-black/20 p-4 text-base leading-7 text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:ring-primary/30"
        />

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
              Cost: {currentCost} credit{currentCost === 1 ? '' : 's'}
            </span>
            <span className={cn('rounded-full border px-3 py-1', insufficientCredits ? 'border-destructive/30 text-destructive' : 'border-white/10 bg-white/[0.03]')}>
              Credits: {credits}
            </span>
            {lockedCategory && category && (
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-primary">
                {CATEGORY_LABELS[category]} locked
              </span>
            )}
          </div>

          <div className="flex gap-2">
            {insufficientCredits && (
              <Button type="button" variant="outline" onClick={onOpenShop} className="rounded-2xl border-white/10 bg-white/[0.03]">
                Buy credits to start generating
              </Button>
            )}
            {messages.length > 0 && (
              <Button type="button" variant="outline" onClick={onNewChat} className="rounded-2xl border-white/10 bg-white/[0.03]">
                <Plus className="mr-2 h-4 w-4" />
                New Chat
              </Button>
            )}
            <Button
              type="button"
              onClick={onGenerate}
              disabled={!canGenerate}
              className="magnetic-button h-11 rounded-2xl bg-primary px-5 text-primary-foreground hover:bg-primary/90"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send
                </>
              )}
            </Button>
          </div>
        </div>

        {configMessage && (
          <p className="mt-3 text-xs text-muted-foreground">{configMessage}</p>
        )}
      </div>
    </div>
  )
}

function CategoryPills({
  category,
  locked,
  onSelect,
}: {
  category: Category | null
  locked: boolean
  onSelect: (category: Category) => void
}) {
  const categories = [
    { id: 'vintedhelp' as Category, label: 'VintedHelp', icon: ShoppingBag },
    { id: 'brandbuilder' as Category, label: 'BrandBuilder', icon: Palette },
  ]

  return (
    <div className="grid grid-cols-2 gap-2 sm:inline-grid">
      {categories.map((item) => {
        const Icon = item.icon
        const active = category === item.id

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            disabled={locked && !active}
            className={cn(
              'flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-4 text-sm transition-all',
              active
                ? 'border-primary/40 bg-primary/10 text-primary shadow-[0_0_34px_rgba(145,199,255,0.14)]'
                : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground',
              locked && !active && 'cursor-not-allowed opacity-40'
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

function ToolChip({
  active,
  label,
  cost,
  onClick,
}: {
  active: boolean
  label: string
  cost: number
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-xs transition-all',
        active
          ? 'border-primary/40 bg-primary/10 text-primary'
          : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:text-foreground'
      )}
    >
      {label}
      <span className="rounded-full bg-white/10 px-2 py-0.5">{cost}</span>
    </button>
  )
}

function ChatMessages({ messages }: { messages: ChatMessage[] }) {
  return (
    <div className="space-y-4 pt-4">
      {messages.map((message, index) => (
        <motion.div
          key={`${message.timestamp.toString()}-${index}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn('flex', message.role === 'user' ? 'justify-end' : 'justify-start')}
        >
          <div
            className={cn(
              'max-w-[88%] rounded-[1.5rem] px-4 py-3 text-sm leading-7 sm:max-w-[75%]',
              message.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : 'glass-card text-foreground'
            )}
          >
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

function SavedChatsPanel({
  chats,
  onSelect,
  onDelete,
}: {
  chats: SavedChat[]
  onSelect: (chat: SavedChat) => void
  onDelete: (chatId: string) => void
}) {
  const [query, setQuery] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const filteredChats = useMemo(() => {
    if (!query.trim()) return chats
    const normalized = query.toLowerCase()

    return chats.filter(
      (chat) =>
        chat.title.toLowerCase().includes(normalized) ||
        chat.toolName.toLowerCase().includes(normalized) ||
        chat.messages.some((message) => message.content.toLowerCase().includes(normalized))
    )
  }, [chats, query])
  const groupedChats = groupChatsByDate(filteredChats)

  return (
    <div className="space-y-5">
      <div className="glass-card rounded-2xl p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search saved chats..."
            className="h-12 w-full rounded-2xl border border-white/10 bg-black/20 pl-11 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary/50"
          />
        </div>
      </div>

      {filteredChats.length === 0 ? (
        <div className="glass-card rounded-3xl p-10 text-center">
          <MessageSquare className="mx-auto mb-4 h-8 w-8 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">No saved chats yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">Chats save automatically after generation.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedChats).map(([group, groupChats]) => (
            <div key={group} className="space-y-3">
              <p className="text-xs uppercase tracking-[0.22em] text-muted-foreground">{group}</p>
              {groupChats.map((chat) => {
                const expanded = expandedId === chat.id
                const preview = chat.messages[chat.messages.length - 1]?.content || 'No messages yet'

                return (
                  <div key={chat.id} className="glass-card overflow-hidden rounded-2xl">
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : chat.id)}
                      className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-white/[0.03]"
                    >
                      <CategoryIcon category={chat.category} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate text-sm font-semibold text-foreground">{chat.title}</h3>
                          <span className="rounded-full bg-white/[0.05] px-2 py-0.5 text-[11px] text-muted-foreground">
                            {CATEGORY_LABELS[chat.category]}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{preview}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Coins className="h-3.5 w-3.5" />
                        {chat.creditsSpent}
                        <ChevronRight className={cn('h-4 w-4 transition-transform', expanded && 'rotate-90')} />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {expanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="space-y-3 border-t border-white/10 p-4">
                            <p className="text-xs text-muted-foreground">{chat.toolName}</p>
                            <div className="max-h-52 space-y-2 overflow-y-auto">
                              {chat.messages.slice(-4).map((message, index) => (
                                <div key={index} className="rounded-2xl bg-white/[0.035] p-3 text-xs leading-6 text-foreground">
                                  <p className="mb-1 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                                    {message.role === 'user' ? 'You' : 'VELOOARCHIVE'}
                                  </p>
                                  <p className="line-clamp-3 whitespace-pre-wrap">{message.content}</p>
                                </div>
                              ))}
                            </div>
                            <div className="flex gap-2">
                              <Button onClick={() => onSelect(chat)} className="flex-1 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90">
                                Continue chat
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => onDelete(chat.id)}
                                className="rounded-2xl border-destructive/20 text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CategoryIcon({ category }: { category: Category }) {
  const Icon = category === 'vintedhelp' ? ShoppingBag : Palette

  return (
    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-primary">
      <Icon className="h-4 w-4" />
    </div>
  )
}

function SettingsPanel({ onSignOut }: { onSignOut: () => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="glass-card rounded-3xl p-6">
        <h2 className="text-xl font-semibold text-foreground">Workspace</h2>
        <div className="mt-5 space-y-3 text-sm text-muted-foreground">
          <p>Credits start at 0. AI generation is available only after credits are purchased and OpenAI is configured.</p>
          <p>Saved chats and production authentication are ready for Supabase wiring.</p>
        </div>
        <Button onClick={onSignOut} variant="outline" className="mt-6 rounded-2xl border-white/10 bg-white/[0.03]">
          <LogOut className="mr-2 h-4 w-4" />
          Sign out
        </Button>
      </div>
      <SupportCard />
    </div>
  )
}

function MobileBottomNav({
  activeView,
  onViewChange,
  onNewChat,
}: {
  activeView: View
  onViewChange: (view: View) => void
  onNewChat: () => void
}) {
  const items = [
    { view: 'workspace' as View, label: 'Chat', icon: MessageSquare, onClick: () => onViewChange('workspace') },
    { view: 'saved' as View, label: 'Saved', icon: History, onClick: () => onViewChange('saved') },
    { view: 'shop' as View, label: 'Credits', icon: CreditCard, onClick: () => onViewChange('shop') },
    { view: 'settings' as View, label: 'Settings', icon: Settings, onClick: () => onViewChange('settings') },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/10 bg-background/85 px-3 pb-3 pt-2 backdrop-blur-2xl md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
        <button
          onClick={onNewChat}
          className="flex flex-col items-center justify-center gap-1 rounded-2xl bg-primary px-2 py-2 text-primary-foreground"
        >
          <Plus className="h-5 w-5" />
          <span className="text-[11px]">New</span>
        </button>
        {items.map((item) => {
          const Icon = item.icon
          const active = activeView === item.view

          return (
            <button
              key={item.view}
              onClick={item.onClick}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-2xl px-2 py-2 text-[11px] transition-colors',
                active ? 'text-primary' : 'text-muted-foreground'
              )}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

function MobileSavedDrawer({
  chats,
  onClose,
  onSelect,
  onDelete,
}: {
  chats: SavedChat[]
  onClose: () => void
  onSelect: (chat: SavedChat) => void
  onDelete: (chatId: string) => void
}) {
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm md:hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="absolute inset-x-0 bottom-0 max-h-[84vh] overflow-y-auto rounded-t-[2rem] border border-white/10 bg-background p-4"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Saved Chats</h2>
          <Button variant="ghost" size="icon" onClick={onClose} className="rounded-xl">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <SavedChatsPanel chats={chats} onSelect={onSelect} onDelete={onDelete} />
      </motion.div>
    </motion.div>
  )
}

function Footer() {
  return (
    <footer className="relative z-10 hidden border-t border-white/10 px-6 py-5 text-xs text-muted-foreground md:block md:pl-72">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <p>VELOOARCHIVE is independent and not affiliated with Vinted.</p>
        <a href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground">
          Support / Discord
        </a>
      </div>
    </footer>
  )
}
