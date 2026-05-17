'use client'

import { useState, useEffect } from 'react'
import { Product } from '@/types'

const WHATSAPP_NUMBER = '50660722762'

export default function ProductModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const [form, setForm] = useState({ nombre: '', cedula: '', telefono: '', ciudad: '', direccion: '', comentarios: '' })
  const [ordering, setOrdering] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  function set(key: string, val: string) { setForm((f) => ({ ...f, [key]: val })) }

  const valid = form.nombre && form.cedula && form.telefono && form.ciudad && form.direccion

  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const waMsg = [
    `🛍️ *PEDIDO - SacorWare*`,
    ``,
    `*Producto:* ${product.name}`,
    `*Precio:* $${product.price.toLocaleString('es-CO')}`,
    product.imageUrl ? `*Imagen:* ${product.imageUrl}` : '',
    ``,
    `*Datos del cliente:*`,
    `• Nombre: ${form.nombre}`,
    `• Cédula: ${form.cedula}`,
    `• Teléfono: ${form.telefono}`,
    `• Ciudad: ${form.ciudad}`,
    `• Dirección: ${form.direccion}`,
    form.comentarios ? `• Comentarios: ${form.comentarios}` : '',
  ].filter(Boolean).join('\n')

  function confirmar() {
    setConfirmed(true)
  }

  function abrirWhatsApp() {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMsg)}`, '_blank')
  }

  // Cerrar con Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <span className="text-xs text-teal-600 font-semibold uppercase tracking-wide">Vista previa</span>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors text-lg">✕</button>
        </div>

        <div className="grid sm:grid-cols-2 gap-0">
          {/* Imagen */}
          <div className="relative bg-gray-50 aspect-square flex items-center justify-center p-8">
            {product.imageUrl
              ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
              : <div className="text-7xl text-gray-200">📦</div>
            }
            {product.destacado && (
              <span className="absolute top-3 left-3 bg-amber-400 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">⭐ DESTACADO</span>
            )}
            {discount && (
              <span className="absolute top-3 right-3 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">-{discount}%</span>
            )}
          </div>

          {/* Info + formulario */}
          <div className="p-6 flex flex-col">
            <h2 className="text-lg font-bold text-gray-900 leading-snug mb-2">{product.name}</h2>
            <p className="text-gray-500 text-xs leading-relaxed mb-4">{product.description}</p>

            <div className="mb-4">
              <div className="text-2xl font-bold text-teal-700">${product.price.toLocaleString('es-CO')}</div>
              {product.originalPrice && (
                <div className="text-gray-400 text-xs line-through">${product.originalPrice.toLocaleString('es-CO')}</div>
              )}
              {product.availableUntil && (
                <div className="text-orange-600 text-xs font-semibold mt-1">
                  ⏳ Hasta el {new Date(product.availableUntil + 'T00:00:00').toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}
                </div>
              )}
            </div>

            {confirmed ? (
              <div className="mt-auto flex flex-col gap-4">
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col items-center text-center gap-2">
                  <span className="text-3xl">📸</span>
                  <p className="text-sm font-bold text-amber-800">¡Un paso más!</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    Cuando WhatsApp se abra, <strong>envía también una foto de tu cédula</strong> para completar el pedido. Sin esa foto no podemos procesarlo.
                  </p>
                </div>
                <button
                  onClick={abrirWhatsApp}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2"
                >
                  <span>📲</span> Abrir WhatsApp y enviar pedido
                </button>
                <button
                  onClick={() => setConfirmed(false)}
                  className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                >
                  ← Volver al formulario
                </button>
              </div>
            ) : !ordering ? (
              <button onClick={() => setOrdering(true)}
                className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl text-sm transition-colors flex items-center justify-center gap-2 mt-auto">
                <span>📲</span> Pedir por WhatsApp
              </button>
            ) : (
              <div className="space-y-2.5 mt-auto">
                <p className="text-xs font-semibold text-gray-700 mb-1">Datos del pedido</p>
                {[
                  { key: 'nombre', label: 'Nombre completo *', placeholder: 'Juan Pérez García' },
                  { key: 'cedula', label: 'Cédula *', placeholder: '12345678', type: 'number' },
                  { key: 'telefono', label: 'Teléfono *', placeholder: '3001234567', type: 'tel' },
                  { key: 'ciudad', label: 'Ciudad *', placeholder: 'Bogotá' },
                  { key: 'direccion', label: 'Dirección *', placeholder: 'Calle 123 # 45-67' },
                  { key: 'comentarios', label: 'Comentarios', placeholder: 'Opcional...' },
                ].map(({ key, label, placeholder, type }) => (
                  <div key={key}>
                    <label className="block text-[10px] font-semibold text-gray-600 mb-0.5">{label}</label>
                    <input
                      value={form[key as keyof typeof form]}
                      onChange={(e) => set(key, e.target.value)}
                      placeholder={placeholder}
                      type={type ?? 'text'}
                      className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                ))}
                <div className="flex gap-2 pt-1">
                  <button onClick={() => setOrdering(false)}
                    className="flex-1 border border-gray-300 text-gray-600 font-medium py-2 rounded-lg text-xs hover:bg-gray-50 transition-colors">
                    Atrás
                  </button>
                  <button onClick={confirmar} disabled={!valid}
                    className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-2 rounded-lg text-xs transition-colors">
                    Confirmar pedido
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
