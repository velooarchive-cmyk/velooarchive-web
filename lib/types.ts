// VELOOARCHIVE shared types and product configuration.

export type Category = 'vintedhelp' | 'brandbuilder'

export interface Tool {
  id: string
  name: string
  category: Category
  creditCost: number
  placeholder: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface SavedChat {
  id: string
  userId: string
  title: string
  category: Category
  toolId: string
  toolName: string
  creditsSpent: number
  messages: ChatMessage[]
  createdAt: Date
  updatedAt: Date
}

export interface User {
  id: string
  email: string
  name?: string
  credits: number
  createdAt?: Date
}

export interface CreditPack {
  id: string
  name: string
  credits: number
  price: number
  priceDisplay: string
}

export interface ConfigSection {
  configured: boolean
  missing: string[]
  message?: string
}

export interface AppConfigStatus {
  openai: ConfigSection
  stripe: ConfigSection
  supabase: ConfigSection
}

export const SUPPORT_URL = 'https://discord.gg/XNcHFseA7'

export const DEFAULT_CREDITS = 0
export const WELCOME_CREDITS = 0

export const SHORT_MESSAGE_COST = 0.5

export const CATEGORY_LABELS: Record<Category, string> = {
  vintedhelp: 'VintedHelp',
  brandbuilder: 'BrandBuilder',
}

export const CATEGORY_PLACEHOLDERS: Record<Category, string> = {
  vintedhelp: 'Describe your item, buyer question or Vinted problem...',
  brandbuilder: 'Describe your brand idea, product, target audience or content goal...',
}

export const VINTED_TOOLS: Tool[] = [
  {
    id: 'vinted-description',
    name: 'Create Vinted description',
    category: 'vintedhelp',
    creditCost: 1,
    placeholder: 'Example: Nike Air Force 1, size 42, white, good condition, small signs of wear.',
  },
  {
    id: 'product-title',
    name: 'Create product title',
    category: 'vintedhelp',
    creditCost: 0.5,
    placeholder: 'Example: Vintage Nike windbreaker, blue and white, size L, 90s style.',
  },
  {
    id: 'improve-listing',
    name: 'Improve my listing',
    category: 'vintedhelp',
    creditCost: 1,
    placeholder: 'Paste your current listing description here and I will improve it.',
  },
  {
    id: 'suggest-price',
    name: 'Suggest a price',
    category: 'vintedhelp',
    creditCost: 1,
    placeholder: "Example: Levi's 501 jeans, size 32, vintage, good condition, no flaws.",
  },
  {
    id: 'buyer-reply',
    name: 'Write buyer reply',
    category: 'vintedhelp',
    creditCost: 1,
    placeholder: 'Example: A buyer asked if I can sell it for EUR 20 including shipping.',
  },
  {
    id: 'low-offer-reply',
    name: 'Reply to low offer',
    category: 'vintedhelp',
    creditCost: 1,
    placeholder: 'Example: Someone offered EUR 5 for my EUR 25 jacket. How should I respond politely?',
  },
  {
    id: 'shipping-message',
    name: 'Shipping message',
    category: 'vintedhelp',
    creditCost: 0.5,
    placeholder: 'Example: I need to tell the buyer their item shipped and will arrive in 3-5 days.',
  },
  {
    id: 'profile-bio',
    name: 'Profile bio optimizer',
    category: 'vintedhelp',
    creditCost: 1,
    placeholder: 'Example: I sell vintage streetwear and sneakers. Based in Amsterdam. Fast shipping.',
  },
  {
    id: 'photo-checklist',
    name: 'Photo checklist',
    category: 'vintedhelp',
    creditCost: 0.5,
    placeholder: "Example: I'm selling a leather jacket. What photos should I take?",
  },
  {
    id: 'beginner-guide',
    name: 'Beginner Vinted guide',
    category: 'vintedhelp',
    creditCost: 0.5,
    placeholder: "Example: I'm new to Vinted and want to start selling my old clothes.",
  },
]

export const BRAND_TOOLS: Tool[] = [
  {
    id: 'brand-name',
    name: 'Brand name ideas',
    category: 'brandbuilder',
    creditCost: 2,
    placeholder: 'Example: I want to create a clean streetwear brand with a premium archive aesthetic.',
  },
  {
    id: 'brand-slogan',
    name: 'Brand slogan',
    category: 'brandbuilder',
    creditCost: 2,
    placeholder: 'Example: My brand is called VELOOARCHIVE and sells curated vintage pieces.',
  },
  {
    id: 'brand-voice',
    name: 'Brand voice',
    category: 'brandbuilder',
    creditCost: 4,
    placeholder: 'Example: My brand should feel minimal, mysterious, premium and modern.',
  },
  {
    id: 'brand-positioning',
    name: 'Brand positioning',
    category: 'brandbuilder',
    creditCost: 5,
    placeholder: 'Example: I want to position my brand as a premium archive for rare vintage pieces.',
  },
  {
    id: 'instagram-caption',
    name: 'Instagram caption',
    category: 'brandbuilder',
    creditCost: 1,
    placeholder: "Example: I'm posting a photo of a rare vintage Nike jacket from the 90s.",
  },
  {
    id: 'tiktok-caption',
    name: 'TikTok caption',
    category: 'brandbuilder',
    creditCost: 1,
    placeholder: "Example: I'm posting a video showing my latest vintage finds.",
  },
  {
    id: 'product-description',
    name: 'Product description',
    category: 'brandbuilder',
    creditCost: 1,
    placeholder: 'Example: Vintage Adidas track jacket, size M, excellent condition, rare colorway.',
  },
  {
    id: 'launch-announcement',
    name: 'Launch announcement',
    category: 'brandbuilder',
    creditCost: 2,
    placeholder: "Example: I'm launching my vintage archive brand next week. Need an announcement.",
  },
  {
    id: 'content-ideas',
    name: 'Content ideas',
    category: 'brandbuilder',
    creditCost: 2,
    placeholder: 'Example: I need content ideas for my vintage streetwear Instagram page.',
  },
  {
    id: 'content-plan',
    name: '7-day content plan',
    category: 'brandbuilder',
    creditCost: 10,
    placeholder: 'Example: Create a 7-day content plan for my vintage archive brand on Instagram.',
  },
  {
    id: 'target-audience',
    name: 'Target audience',
    category: 'brandbuilder',
    creditCost: 2,
    placeholder: 'Example: I sell premium vintage Nike and Adidas. Who is my target audience?',
  },
  {
    id: 'premium-story',
    name: 'Premium product story',
    category: 'brandbuilder',
    creditCost: 2,
    placeholder: 'Example: I found a rare 1992 Nike Air jacket. Help me tell its story.',
  },
]

export const ALL_TOOLS = [...VINTED_TOOLS, ...BRAND_TOOLS]

export const CREDIT_PACKS: CreditPack[] = [
  { id: 'starter', name: 'Starter', credits: 10, price: 499, priceDisplay: '€4.99' },
  { id: 'seller', name: 'Seller', credits: 35, price: 1499, priceDisplay: '€14.99' },
  { id: 'brand', name: 'Brand', credits: 100, price: 2999, priceDisplay: '€29.99' },
]
