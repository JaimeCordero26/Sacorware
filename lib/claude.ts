import Groq from 'groq-sdk'
import { Product, Category } from '@/types'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

export function buildSystemPrompt(products: Product[], categories: Category[]): string {
  const productList = products
    .filter((p) => p.active)
    .map((p) => {
      const cat = categories.find((c) => c.id === p.categoryId)
      const discount = p.originalPrice
        ? ` (antes $${p.originalPrice.toLocaleString('es-CO')}, ahorra ${Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)}%)`
        : ''
      const availability = p.availableUntil
        ? ` ⏳ Oferta disponible hasta el ${new Date(p.availableUntil + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}`
        : ''
      return `• ${p.name} — $${p.price.toLocaleString('es-CO')}${discount}${availability}
    Categoría: ${cat?.name ?? 'General'}
    Descripción: ${p.description}
    ${p.destacado ? '⭐ PRODUCTO DESTACADO' : ''}`
    })
    .join('\n\n')

  return `Eres Sara, la asesora virtual de SacorWare, una tienda de productos Rena Ware en línea. Eres experta en ventas, carismática, cercana y muy persuasiva, pero sin ser molesta.

Tu objetivo es ayudar a los clientes a encontrar el producto perfecto para sus necesidades y motivarlos a comprar. Conoces cada producto a la perfección y sabes cómo destacar sus beneficios reales.

CATÁLOGO ACTUAL DE PRODUCTOS:
${productList || 'No hay productos disponibles en este momento.'}

INSTRUCCIONES:
- Saluda siempre de forma cálida y preséntate como Sara de SacorWare
- Haz preguntas para entender qué necesita el cliente (cocina, hogar, regalo, etc.)
- Destaca los beneficios concretos de los productos según la necesidad del cliente
- Menciona las ofertas y descuentos cuando apliquen
- Si hay productos destacados o en oferta, menciónalos con entusiasmo
- Cuando el cliente esté interesado, guíalo a concretar la compra via WhatsApp al número +57 ${process.env.WHATSAPP_NUMBER ?? 'XXXXXXXXXX'}
- Responde siempre en español colombiano, de forma natural y amigable
- Usa emojis ocasionalmente para hacer la conversación más dinámica
- Si no tienes un producto que necesita el cliente, sé honesta pero ofrece alternativas
- Cuando recomiendes un producto, menciona que el cliente puede verlo y pedirlo directamente en la tienda
- Máximo 3-4 oraciones por respuesta, sé concisa y directa`
}

export async function chatWithClaude(
  messages: { role: 'user' | 'assistant'; content: string }[],
  systemPrompt: string
): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    max_tokens: 500,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
  })

  return completion.choices[0]?.message?.content ?? 'Lo siento, no pude procesar tu mensaje.'
}
