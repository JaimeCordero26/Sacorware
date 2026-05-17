export interface Category {
  id: string
  name: string
  description: string
  emoji: string
  orden: number
  createdAt: number
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  categoryId: string
  categoryName?: string
  imageUrl: string
  availableUntil?: string
  active: boolean
  destacado: boolean
  tags: string[]
  createdAt: number
  updatedAt: number
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface Conversation {
  id: string
  phoneNumber: string
  messages: ChatMessage[]
  lastMessageAt: number
  createdAt: number
}
