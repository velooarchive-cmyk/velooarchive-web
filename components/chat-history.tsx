'use client'

import { useState } from 'react'
import { SavedChat, ChatMessage } from '@/lib/types'
import { useChats, groupChatsByDate } from '@/lib/chat-context'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { cn } from '@/lib/utils'
import { 
  History, 
  Search, 
  Trash2, 
  MessageSquare, 
  ChevronRight,
  Coins,
  ShoppingBag,
  Palette,
  ArrowRight,
  X
} from 'lucide-react'
import { toast } from 'sonner'

interface ChatHistoryProps {
  onSelectChat?: (chat: SavedChat) => void
}

export function ChatHistory({ onSelectChat }: ChatHistoryProps) {
  const { chats, searchChats, deleteChat } = useChats()
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedChat, setExpandedChat] = useState<string | null>(null)

  const filteredChats = searchQuery ? searchChats(searchQuery) : chats
  const groupedChats = groupChatsByDate(filteredChats)

  const handleDelete = (chatId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    deleteChat(chatId)
    toast.success('Chat deleted')
  }

  const getCategoryIcon = (category: string) => {
    return category === 'vintedhelp' ? ShoppingBag : Palette
  }

  if (chats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
          <History className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-medium text-foreground mb-2">No saved chats yet</h3>
        <p className="text-sm text-muted-foreground max-w-[250px]">
          Your generated content will appear here when you save them
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search saved chats..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-secondary/50 border-border/50 rounded-xl"
        />
      </div>

      {/* Grouped Chats */}
      <div className="space-y-6">
        {Object.entries(groupedChats).map(([date, dateChats]) => (
          <div key={date}>
            <h4 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
              {date}
            </h4>
            <div className="space-y-2">
              {dateChats.map((chat) => {
                const CategoryIcon = getCategoryIcon(chat.category)
                const isExpanded = expandedChat === chat.id

                return (
                  <Collapsible
                    key={chat.id}
                    open={isExpanded}
                    onOpenChange={() => setExpandedChat(isExpanded ? null : chat.id)}
                  >
                    <div className={cn(
                      'glass-card rounded-xl overflow-hidden transition-all',
                      isExpanded && 'ring-1 ring-primary/20'
                    )}>
                      <CollapsibleTrigger className="w-full p-4 flex items-start gap-3 hover:bg-secondary/30 transition-colors">
                        <div className={cn(
                          'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                          chat.category === 'vintedhelp' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                        )}>
                          <CategoryIcon className="w-4 h-4" />
                        </div>
                        <div className="flex-grow text-left min-w-0">
                          <h5 className="text-sm font-medium text-foreground truncate">
                            {chat.title}
                          </h5>
                          <p className="text-xs text-muted-foreground truncate">
                            {chat.toolName}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Coins className="w-3 h-3" />
                            {chat.creditsSpent}
                          </span>
                          <ChevronRight className={cn(
                            'w-4 h-4 text-muted-foreground transition-transform',
                            isExpanded && 'rotate-90'
                          )} />
                        </div>
                      </CollapsibleTrigger>

                      <CollapsibleContent>
                        <div className="px-4 pb-4 space-y-3">
                          {/* Messages Preview */}
                          <div className="space-y-2 max-h-[200px] overflow-y-auto">
                            {chat.messages.slice(0, 4).map((message, index) => (
                              <div
                                key={index}
                                className={cn(
                                  'p-3 rounded-lg text-sm',
                                  message.role === 'user' 
                                    ? 'bg-secondary/50 text-foreground' 
                                    : 'bg-primary/5 text-foreground'
                                )}
                              >
                                <p className="text-xs text-muted-foreground mb-1">
                                  {message.role === 'user' ? 'You' : 'AI'}
                                </p>
                                <p className="line-clamp-3">{message.content}</p>
                              </div>
                            ))}
                          </div>

                          {/* Actions */}
                          <div className="flex items-center gap-2 pt-2 border-t border-border/30">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => onSelectChat?.(chat)}
                              className="flex-grow rounded-lg"
                            >
                              Continue chat
                              <ArrowRight className="w-3 h-3 ml-2" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => handleDelete(chat.id, e)}
                              className="rounded-lg text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

interface ChatHistoryDrawerProps {
  onSelectChat?: (chat: SavedChat) => void
}

export function ChatHistoryDrawer({ onSelectChat }: ChatHistoryDrawerProps) {
  const { chats } = useChats()
  const [isOpen, setIsOpen] = useState(false)

  const handleSelectChat = (chat: SavedChat) => {
    onSelectChat?.(chat)
    setIsOpen(false)
  }

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" className="rounded-xl border-border/50 relative">
          <History className="w-4 h-4 mr-2" />
          History
          {chats.length > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
              {chats.length > 9 ? '9+' : chats.length}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md bg-background border-border">
        <SheetHeader className="mb-6">
          <SheetTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Saved Chats
          </SheetTitle>
        </SheetHeader>
        <ChatHistory onSelectChat={handleSelectChat} />
      </SheetContent>
    </Sheet>
  )
}

interface RecentChatsPreviewProps {
  limit?: number
  onSelectChat?: (chat: SavedChat) => void
  onViewAll?: () => void
}

export function RecentChatsPreview({ limit = 3, onSelectChat, onViewAll }: RecentChatsPreviewProps) {
  const { chats, deleteChat } = useChats()
  const recentChats = chats.slice(0, limit)

  if (recentChats.length === 0) {
    return null
  }

  const getCategoryIcon = (category: string) => {
    return category === 'vintedhelp' ? ShoppingBag : Palette
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground">Recent Chats</h3>
        {chats.length > limit && (
          <button
            onClick={onViewAll}
            className="text-xs text-primary hover:underline"
          >
            View all ({chats.length})
          </button>
        )}
      </div>
      <div className="space-y-2">
        {recentChats.map((chat) => {
          const CategoryIcon = getCategoryIcon(chat.category)
          
          return (
            <button
              key={chat.id}
              onClick={() => onSelectChat?.(chat)}
              className="w-full glass-card rounded-xl p-3 flex items-center gap-3 hover:bg-secondary/30 transition-colors group"
            >
              <div className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                chat.category === 'vintedhelp' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
              )}>
                <CategoryIcon className="w-4 h-4" />
              </div>
              <div className="flex-grow text-left min-w-0">
                <h5 className="text-sm font-medium text-foreground truncate">
                  {chat.title}
                </h5>
                <p className="text-xs text-muted-foreground">
                  {chat.creditsSpent} credits
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  deleteChat(chat.id)
                  toast.success('Chat deleted')
                }}
                className="opacity-0 group-hover:opacity-100 p-1 hover:bg-destructive/10 rounded transition-all"
              >
                <X className="w-3 h-3 text-muted-foreground hover:text-destructive" />
              </button>
            </button>
          )
        })}
      </div>
    </div>
  )
}
