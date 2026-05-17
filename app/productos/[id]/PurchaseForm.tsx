'use client'

import { useState } from 'react'
import { Product } from '@/types'

const WHATSAPP_NUMBER = '50660722762'

export default function PurchaseForm({ product }: { product: Product }) {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    nombre: '', cedula: '', telefono: '', ciudad: '', direccion: '', comentarios: '',
  })

  function set(key: string, val: string) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  const valid = form.nombre && form.cedula && form.telefono && form.ciudad && form.direccion

  function confirmar() {
    const msg = [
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

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3.5 rounded-xl text-base transition-colors flex items-center justify-center gap-2"
      >
        <span>📲</span> Pedir por WhatsApp
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-gray-900 text-lg">Datos del pedido</h2>
              <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
            </div>

            <div className="bg-teal-50 rounded-xl p-3 mb-5 flex items-center gap-3">
              {product.imageUrl && <img src={product.imageUrl} alt="" className="w-12 h-12 object-contain rounded-lg bg-white" />}
              <div>
                <div className="font-semibold text-gray-900 text-sm">{product.name}</div>
                <div className="text-teal-700 font-bold">${product.price.toLocaleString('es-CO')}</div>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nombre completo *</label>
                <input value={form.nombre} onChange={(e) => set('nombre', e.target.value)}
                  placeholder="Ej: Juan Pérez García"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Cédula de ciudadanía *</label>
                <input value={form.cedula} onChange={(e) => set('cedula', e.target.value)}
                  placeholder="Ej: 12345678"
                  type="number"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Teléfono de contacto *</label>
                <input value={form.telefono} onChange={(e) => set('telefono', e.target.value)}
                  placeholder="Ej: 3001234567"
                  type="tel"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Ciudad *</label>
                <input value={form.ciudad} onChange={(e) => set('ciudad', e.target.value)}
                  placeholder="Ej: Bogotá"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Dirección de entrega *</label>
                <input value={form.direccion} onChange={(e) => set('direccion', e.target.value)}
                  placeholder="Ej: Calle 123 # 45-67, Apto 8"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Comentarios <span className="text-gray-400 font-normal">(opcional)</span></label>
                <textarea value={form.comentarios} onChange={(e) => set('comentarios', e.target.value)}
                  placeholder="Color, talla, instrucciones especiales..."
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 resize-none" />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={() => setOpen(false)}
                className="flex-1 border border-gray-300 text-gray-700 font-medium py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
                Cancelar
              </button>
              <button onClick={confirmar} disabled={!valid}
                className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-2.5 rounded-xl text-sm transition-colors flex items-center justify-center gap-2">
                <span>📲</span> Confirmar pedido
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
