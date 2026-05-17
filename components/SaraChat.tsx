'use client'

import { useState, useRef, useEffect } from 'react'
import { ChatMessage, Product } from '@/types'

interface Message extends ChatMessage {
  suggestedProducts?: Product[]
}

export default function SaraChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        role: 'assistant',
        content: '¡Hola! Soy Sara, tu asesora de SacorWare 😊 ¿En qué te puedo ayudar hoy? Tenemos increíbles productos Rena Ware para tu hogar.',
        suggestedProducts: [],
      }])
    }
  }, [open, messages.length])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function sendMessage() {
    const text = input.trim()
    if (!text || loading) return

    const newMessages: Message[] = [...messages, { role: 'user', content: text }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages.map(({ role, content }) => ({ role, content })) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
      setMessages([...newMessages, { role: 'assistant', content: data.reply, suggestedProducts: data.suggestedProducts ?? [] }])
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error desconocido'
      setMessages([...newMessages, { role: 'assistant', content: `Error: ${msg}`, suggestedProducts: [] }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {/* Botón flotante */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-teal-600 hover:bg-teal-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl transition-all hover:scale-110"
        aria-label="Chatear con Sara"
      >
        {open ? '✕' : '💬'}
      </button>

      {/* Ventana del chat */}
      {open && (
        <div className="fixed bottom-24 right-6 z-50 w-[340px] h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-100 flex flex-col animate-slide-up">
          {/* Header */}
          <div className="bg-teal-600 rounded-t-2xl p-4 flex items-center gap-3">
            <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-lg">🤖</div>
            <div>
              <div className="text-white font-semibold text-sm">Sara</div>
              <div className="text-teal-100 text-xs">Asesora virtual · En línea</div>
            </div>
          </div>

          {/* Mensajes */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
            {messages.map((m, i) => (
              <div key={i} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-teal-600 text-white rounded-br-sm'
                    : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                }`}>
                  {m.content}
                </div>
                {m.suggestedProducts && m.suggestedProducts.length > 0 && (
                  <div className="mt-2 flex flex-col gap-2 w-full max-w-[90%]">
                    {m.suggestedProducts.map((p) => (
                      <a key={p.id} href={`/productos/${p.id}`}
                        className="flex items-center gap-3 bg-white border border-teal-200 rounded-xl p-2.5 hover:border-teal-400 hover:shadow-sm transition-all">
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-contain rounded-lg bg-gray-50 shrink-0" />
                          : <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-xl shrink-0">📦</div>
                        }
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-semibold text-gray-900 truncate">{p.name}</div>
                          <div className="text-teal-700 text-xs font-bold">${p.price.toLocaleString('es-CO')}</div>
                        </div>
                        <span className="text-teal-600 text-xs font-semibold shrink-0">Ver →</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 flex gap-1.5">
                  <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full" />
                  <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full" />
                  <span className="typing-dot w-2 h-2 bg-gray-400 rounded-full" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-100 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Escribe tu mensaje..."
              className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-9 h-9 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-full flex items-center justify-center text-base transition-colors"
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  )
}
