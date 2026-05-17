import { NextRequest, NextResponse } from 'next/server'
import { adminDb } from '@/lib/firebase-admin'
import { buildSystemPrompt, chatWithClaude } from '@/lib/claude'
import { Product, Category } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json()

    if (!messages?.length) {
      return NextResponse.json({ error: 'Mensajes requeridos' }, { status: 400 })
    }

    const [productsSnap, categoriesSnap] = await Promise.all([
      adminDb.collection('products').where('active', '==', true).get(),
      adminDb.collection('categories').get(),
    ])

    const products = productsSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Product[]
    const categories = categoriesSnap.docs.map((d) => ({ id: d.id, ...d.data() })) as Category[]

    const systemPrompt = buildSystemPrompt(products, categories)
    const reply = await chatWithClaude(messages, systemPrompt)

    // Detectar productos mencionados en la respuesta
    const replyLower = reply.toLowerCase()
    const mentioned = products.filter((p) =>
      p.name.split(' ').slice(0, 3).join(' ').length > 4 &&
      replyLower.includes(p.name.split(' ').slice(0, 3).join(' ').toLowerCase())
    ).slice(0, 3)

    return NextResponse.json({ reply, suggestedProducts: mentioned })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[/api/chat]', msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
